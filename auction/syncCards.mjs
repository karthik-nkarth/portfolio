import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import dotenv from 'dotenv';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { ALL_PLAYERS, ALL_KNOWN_PLAYERS } from './players.js';
import { buildPlayerScoutingProfile } from './engine.js';
import { fetchPlayerFromWikipedia } from './wikipedia.js';
import { fetchCricinfoStats } from './cricinfo.js';

const execFileAsync = promisify(execFile);
dotenv.config();

const CARDS_COLLECTION = 'auction_cards';
const META_COLLECTION = 'auction_cards_meta';
const REFRESH_STATS = process.argv.includes('--refresh-stats');
const TARGET_IDS = new Set(
  process.argv
    .slice(2)
    .filter((a) => !a.startsWith('--'))
);

function initDb() {
  let serviceAccount = null;
  if (fs.existsSync('./firebase-service-account.json')) {
    serviceAccount = JSON.parse(fs.readFileSync('./firebase-service-account.json', 'utf8'));
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  }
  if (!serviceAccount) {
    throw new Error('Firebase credentials not found (.env or firebase-service-account.json)');
  }
  initializeApp({ credential: cert(serviceAccount) });
  const db = getFirestore();
  db.settings({ preferRest: true, ignoreUndefinedProperties: true });
  return db;
}

async function compressBatchWithPillow(items) {
  if (items.length === 0) return {};
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-webp-'));
  const inputManifest = [];
  for (const item of items) {
    const ext = item.contentType?.includes('png') ? '.png' : item.contentType?.includes('webp') ? '.webp' : '.jpg';
    const rawPath = path.join(tmpDir, `${item.id}${ext}`);
    fs.writeFileSync(rawPath, item.imageBuffer);
    inputManifest.push({ id: item.id, path: rawPath });
  }
  const manifestPath = path.join(tmpDir, 'manifest.json');
  const outPath = path.join(tmpDir, 'out.json');
  fs.writeFileSync(manifestPath, JSON.stringify(inputManifest));

  const pyScript = `
import json, base64, io
from PIL import Image

with open(r"${manifestPath.replace(/\\/g, '\\\\')}", "r", encoding="utf-8") as f:
    items = json.load(f)

out = {}
for it in items:
    try:
        im = Image.open(it["path"])
        if im.mode in ("P", "LA"):
            im = im.convert("RGBA")
        elif im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGB")
        # Smart top-biased square crop so faces/heads stay centered clearly
        w, h = im.size
        if w != h:
            side = min(w, h)
            left = max(0, (w - side) // 2)
            top = 0 if h > w else max(0, (h - side) // 2)
            im = im.crop((left, top, left + side, top + side))
        im = im.resize((140, 140), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format="WEBP", quality=76, method=6)
        # Keep under 16KB raw (~21KB base64); step down slightly if larger
        if buf.tell() > 16000:
            buf = io.BytesIO()
            im.save(buf, format="WEBP", quality=62, method=6)
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        out[it["id"]] = f"data:image/webp;base64,{b64}"
    except Exception:
        pass

with open(r"${outPath.replace(/\\/g, '\\\\')}", "w", encoding="utf-8") as f:
    json.dump(out, f)
`;
  const pyPath = path.join(tmpDir, 'compress.py');
  fs.writeFileSync(pyPath, pyScript);

  try {
    await execFileAsync('python', [pyPath], { maxBuffer: 20 * 1024 * 1024 });
    return JSON.parse(fs.readFileSync(outPath, 'utf8'));
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  }
}

async function main() {
  const db = initDb();
  const list = TARGET_IDS.size > 0
    ? ALL_KNOWN_PLAYERS.filter((p) => TARGET_IDS.has(p.id))
    : ALL_KNOWN_PLAYERS;

  console.log(`Syncing ${list.length} cards (refreshStats=${REFRESH_STATS})...`);

  const rawPhotos = [];
  const hydrated = [];
  const CONCURRENCY = 6;

  for (let i = 0; i < list.length; i += CONCURRENCY) {
    const slice = list.slice(i, i + CONCURRENCY);
    await Promise.all(
      slice.map(async (pl) => {
        const clone = { ...pl, stats: { ...pl.stats }, ratings: { ...pl.ratings } };
        if (REFRESH_STATS) {
          try {
            const st = await fetchCricinfoStats(clone);
            if (st?.stats) clone.stats = st.stats;
          } catch {}
        }
        try {
          const wiki = await fetchPlayerFromWikipedia(clone);
          if (wiki?.imageBuffer) {
            rawPhotos.push({ id: clone.id, imageBuffer: wiki.imageBuffer, contentType: wiki.contentType });
          }
        } catch {}
        hydrated.push(clone);
      })
    );
    process.stdout.write(`\rFetched metadata/photos: ${Math.min(i + CONCURRENCY, list.length)}/${list.length}`);
  }
  console.log('\nCompressing portraits cleanly to 140x140 WebP...');
  const compressedMap = await compressBatchWithPillow(rawPhotos);

  const nowIso = new Date().toISOString();
  let totalBytes = 0;
  let withPhotos = 0;
  const BATCH_LIMIT = 40;

  for (let i = 0; i < hydrated.length; i += BATCH_LIMIT) {
    const chunk = hydrated.slice(i, i + BATCH_LIMIT);
    const batch = db.batch();
    for (const pl of chunk) {
      const scouting = buildPlayerScoutingProfile(pl);
      const imageDataUri = compressedMap[pl.id] || null;
      if (imageDataUri) withPhotos += 1;
      const cardDoc = {
        id: pl.id,
        name: pl.name,
        country: pl.country,
        isOverseas: pl.isOverseas,
        era: pl.era,
        role: pl.role,
        displayRole: scouting.displayRole,
        battingStyle: pl.battingStyle,
        bowlingStyle: pl.bowlingStyle,
        battingPosition: pl.battingPosition,
        bowlingType: pl.bowlingType,
        roleTag: scouting.roleTag,
        specialtyTag: scouting.specialtyTag,
        partTimerTag: scouting.partTimerTag,
        countsAsBatter: scouting.countsAsBatter,
        countsAsBowler: scouting.countsAsBowler,
        isPartTimeBatter: scouting.isPartTimeBatter,
        isPartTimeBowler: scouting.isPartTimeBowler,
        scoutSpotlight: scouting.scoutSpotlight,
        stats: pl.stats,
        basePrice: pl.basePrice,
        imageDataUri,
        updatedAt: nowIso
      };
      totalBytes += Buffer.byteLength(JSON.stringify(cardDoc), 'utf8');
      batch.set(db.collection(CARDS_COLLECTION).doc(pl.id), cardDoc);
    }
    await batch.commit();
  }

  const avgBytes = hydrated.length > 0 ? Math.round(totalBytes / hydrated.length) : 0;
  await db.collection(META_COLLECTION).doc('summary').set({
    version: Date.now(),
    totalCards: ALL_PLAYERS.length,
    knownCards: ALL_KNOWN_PLAYERS.length,
    syncedCount: hydrated.length,
    withPhotos,
    totalBytes,
    avgBytes,
    updatedAt: nowIso
  });

  console.log(`Uploaded ${hydrated.length} cards (${withPhotos} with WebP photos) to Firestore.`);
  console.log(`Total auction_cards size: ${(totalBytes / 1024).toFixed(1)} KB (${(totalBytes / (1024 * 1024)).toFixed(2)} MB) | Avg per card: ${(avgBytes / 1024).toFixed(2)} KB`);
}

main().catch((err) => {
  console.error('syncCards failed:', err);
  process.exit(1);
});
