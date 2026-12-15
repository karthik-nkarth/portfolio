import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { ALL_PLAYERS, ALL_KNOWN_PLAYERS } from './players.js';
import { fetchPlayerFromWikipedia } from './wikipedia.js';
import { fetchCricinfoStats } from './cricinfo.js';

const execFileAsync = promisify(execFile);
const REFRESH_STATS = process.argv.includes('--refresh-stats');
const TARGET_IDS = new Set(
  process.argv
    .slice(2)
    .filter((a) => !a.startsWith('--'))
);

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
        w, h = im.size
        if w != h:
            side = min(w, h)
            left = max(0, (w - side) // 2)
            top = 0 if h > w else max(0, (h - side) // 2)
            im = im.crop((left, top, left + side, top + side))
        im = im.resize((140, 140), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format="WEBP", quality=76, method=6)
        if buf.tell() > 16000:
            buf = io.BytesIO()
            im.save(buf, format="WEBP", quality=62, method=6)
        out[it["id"]] = base64.b64encode(buf.getvalue()).decode("ascii")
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
  const list = TARGET_IDS.size > 0
    ? ALL_KNOWN_PLAYERS.filter((p) => TARGET_IDS.has(p.id))
    : ALL_KNOWN_PLAYERS;

  console.log(`Syncing ${list.length} static player portraits (refreshStats=${REFRESH_STATS})...`);

  const rawPhotos = [];
  const CONCURRENCY = 6;

  for (let i = 0; i < list.length; i += CONCURRENCY) {
    const slice = list.slice(i, i + CONCURRENCY);
    await Promise.all(
      slice.map(async (pl) => {
        const clone = { ...pl, stats: { ...pl.stats }, ratings: { ...pl.ratings } };
        if (REFRESH_STATS) {
          try {
            await fetchCricinfoStats(clone);
          } catch {}
        }
        try {
          const wiki = await fetchPlayerFromWikipedia(clone);
          if (wiki?.imageBuffer) {
            rawPhotos.push({ id: clone.id, imageBuffer: wiki.imageBuffer, contentType: wiki.contentType });
          }
        } catch {}
      })
    );
    process.stdout.write(`\rFetched photos: ${Math.min(i + CONCURRENCY, list.length)}/${list.length}`);
  }
  console.log('\nCompressing portraits cleanly to 140x140 WebP...');
  const compressedMap = await compressBatchWithPillow(rawPhotos);

  const outDir = path.join(process.cwd(), 'public', 'auction-players');
  fs.mkdirSync(outDir, { recursive: true });

  let totalBytes = 0;
  let withPhotos = 0;
  for (const pl of list) {
    const b64 = compressedMap[pl.id];
    if (b64) {
      const buf = Buffer.from(b64, 'base64');
      fs.writeFileSync(path.join(outDir, `${pl.id}.webp`), buf);
      totalBytes += buf.length;
      withPhotos += 1;
    }
  }

  console.log(`Saved ${withPhotos}/${list.length} WebP portraits to public/auction-players/ (pool size ${ALL_PLAYERS.length}).`);
  console.log(`Total size: ${(totalBytes / 1024).toFixed(1)} KB (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error('syncCards failed:', err);
  process.exit(1);
});
