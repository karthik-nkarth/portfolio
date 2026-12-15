import express from 'express';
import { AUCTION_APP_VERSION } from './version.js';
import { ALL_PLAYERS, ALL_KNOWN_PLAYERS } from './players.js';
import { buildPlayerScoutingProfile, createAuctionService, serializeRoom } from './engine.js';
import { buildFallbackSvg } from './wikipedia.js';

const PLAYER_MAP = new Map(ALL_KNOWN_PLAYERS.map((p) => [p.id, p]));
const CARDS_COLLECTION = 'auction_cards';
const cardMemoryCache = new Map();
const CARD_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

function buildLocalFallbackCard(player) {
  const scouting = buildPlayerScoutingProfile(player);
  return {
    id: player.id,
    name: player.name,
    country: player.country,
    isOverseas: player.isOverseas,
    era: player.era,
    role: player.role,
    displayRole: scouting.displayRole,
    battingStyle: player.battingStyle,
    bowlingStyle: player.bowlingStyle,
    battingPosition: player.battingPosition,
    bowlingType: player.bowlingType,
    roleTag: scouting.roleTag,
    specialtyTag: scouting.specialtyTag,
    partTimerTag: scouting.partTimerTag,
    countsAsBatter: scouting.countsAsBatter,
    countsAsBowler: scouting.countsAsBowler,
    isPartTimeBatter: scouting.isPartTimeBatter,
    isPartTimeBowler: scouting.isPartTimeBowler,
    scoutSpotlight: scouting.scoutSpotlight,
    stats: player.stats,
    basePrice: player.basePrice,
    imageDataUri: null
  };
}

function overlayLiveScoutingOnCard(card, player) {
  if (!card || !player) return card;
  const scouting = buildPlayerScoutingProfile(player);
  return {
    ...card,
    displayRole: scouting.displayRole,
    roleTag: scouting.roleTag,
    specialtyTag: scouting.specialtyTag,
    partTimerTag: scouting.partTimerTag,
    countsAsBatter: scouting.countsAsBatter,
    countsAsBowler: scouting.countsAsBowler,
    isPartTimeBatter: scouting.isPartTimeBatter,
    isPartTimeBowler: scouting.isPartTimeBowler,
    scoutSpotlight: scouting.scoutSpotlight
  };
}

async function getCachedMasterCard(getDb, player) {
  if (!player?.id) return null;
  const cached = cardMemoryCache.get(player.id);
  if (cached && Date.now() - cached.fetchedAt < CARD_CACHE_TTL_MS) {
    return overlayLiveScoutingOnCard(cached.card, player);
  }
  const db = typeof getDb === 'function' ? getDb() : null;
  if (db) {
    try {
      const snap = await db.collection(CARDS_COLLECTION).doc(player.id).get();
      if (snap.exists) {
        const card = overlayLiveScoutingOnCard(snap.data(), player);
        cardMemoryCache.set(player.id, { card, fetchedAt: Date.now() });
        return card;
      }
    } catch {}
  }
  const fallback = buildLocalFallbackCard(player);
  cardMemoryCache.set(player.id, { card: fallback, fetchedAt: Date.now() - CARD_CACHE_TTL_MS + 60000 });
  return fallback;
}

let cachedClientConfig = null;
let clientConfigChecked = false;

async function getPublicClientConfig(getDb) {
  if (clientConfigChecked) return cachedClientConfig;
  const rtdbUrl = String(process.env.FIREBASE_DATABASE_URL || process.env.VITE_FIREBASE_DATABASE_URL || '').trim().replace(/\/+$/, '') || null;
  if ((process.env.VITE_FIREBASE_API_KEY && process.env.VITE_FIREBASE_PROJECT_ID) || rtdbUrl) {
    cachedClientConfig = {
      apiKey: process.env.VITE_FIREBASE_API_KEY || 'AIzaSyCt0a0CbEXG1rbfBhDZ_Jhi5ZNdJG5ne6o',
      authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || 'knaray-portfolio.firebaseapp.com',
      projectId: process.env.VITE_FIREBASE_PROJECT_ID || 'knaray-portfolio',
      storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || 'knaray-portfolio.firebasestorage.app',
      messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '719383775586',
      appId: process.env.VITE_FIREBASE_APP_ID || '1:719383775586:web:d0f6bcdb30cc9c48d1043b',
      ...(rtdbUrl ? { databaseURL: rtdbUrl } : {})
    };
    clientConfigChecked = true;
    return cachedClientConfig;
  }
  const db = typeof getDb === 'function' ? getDb() : null;
  if (db) {
    try {
      const snap = await db.collection('auction_cards_meta').doc('client_config').get();
      clientConfigChecked = true;
      if (snap.exists) {
        const d = snap.data();
        if (d?.apiKey && d?.projectId) {
          cachedClientConfig = {
            apiKey: d.apiKey,
            authDomain: d.authDomain,
            projectId: d.projectId,
            storageBucket: d.storageBucket,
            messagingSenderId: d.messagingSenderId,
            appId: d.appId,
            ...(d.databaseURL ? { databaseURL: d.databaseURL } : {})
          };
          return cachedClientConfig;
        }
      }
    } catch {}
  }
  return null;
}

export function createAuctionRouter(getDb, getRtdb = () => null) {
  const router = express.Router();
  const service = createAuctionService(getDb, { getRtdb });

  router.get('/health', (_req, res) => {
    res.json({ ok: true, databasePlayers: ALL_PLAYERS.length });
  });

  router.get('/client-config', async (_req, res) => {
    const config = await getPublicClientConfig(getDb);
    if (!config) {
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
      return res.status(404).json({ ok: false, config: null });
    }
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=86400');
    res.json({ ok: true, config });
  });

  // Single lightweight Firebase-backed card endpoint (imageDataUri + stats + bio + scouting in ~10-18KB)
  router.get('/card/:id', async (req, res) => {
    const player = PLAYER_MAP.get(req.params.id);
    if (!player) return res.status(404).json({ ok: false, error: 'Player card not found' });
    const card = await getCachedMasterCard(getDb, player);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
    res.json({ ok: true, card });
  });

  router.get('/player-image/:id', async (req, res) => {
    const player = PLAYER_MAP.get(req.params.id);
    if (!player) {
      res.setHeader('Content-Type', 'image/svg+xml');
      return res.status(404).send(buildFallbackSvg({ name: 'IPL', role: 'Batsman', country: 'INDIA' }));
    }
    try {
      const card = await getCachedMasterCard(getDb, player);
      const dataUri = card?.imageDataUri;
      if (dataUri && dataUri.startsWith('data:')) {
        const commaIdx = dataUri.indexOf(',');
        if (commaIdx > 0) {
          const meta = dataUri.slice(5, commaIdx);
          const mime = meta.split(';')[0] || 'image/webp';
          const buf = Buffer.from(dataUri.slice(commaIdx + 1), 'base64');
          res.setHeader('Content-Type', mime);
          res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
          return res.send(buf);
        }
      }
    } catch {}
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    return res.send(buildFallbackSvg(player));
  });

  router.get('/player-stats/:id', async (req, res) => {
    const player = PLAYER_MAP.get(req.params.id);
    if (!player) return res.status(404).json({ ok: false, error: 'Player not found' });
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
    res.json({ ok: true, id: player.id, source: 'database', stats: player.stats });
  });

  router.post('/create', async (req, res) => {
    try {
      const result = await service.createRoom({ hostName: req.body?.hostName, clientVersion: req.body?.clientVersion });
      if (result.error) return res.status(result.status || 400).json({ ok: false, error: result.error, quotaExceeded: Boolean(result.quotaExceeded) });
      res.json({ ok: true, teamId: result.teamId, secretToken: result.secretToken, state: serializeRoom(result.room, result.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to create room.' });
    }
  });

  router.post('/join', async (req, res) => {
    try {
      const result = await service.joinRoom(req.body || {});
      if (result.error) return res.status(result.status || 400).json({ ok: false, error: result.error, quotaExceeded: Boolean(result.quotaExceeded) });
      res.json({ ok: true, teamId: result.teamId, secretToken: result.secretToken, state: serializeRoom(result.room, result.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to join room.' });
    }
  });

  const clientMeta = (req) => ({
    ip: String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim().slice(0, 45),
    ua: String(req.headers['user-agent'] || '').slice(0, 80)
  });

  router.post('/leave', async (req, res) => {
    try {
      const result = await service.leaveRoom({ ...(req.body || {}), meta: clientMeta(req) });
      if (result?.error) return res.status(result.status || 403).json({ ok: false, error: result.error });
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false });
    }
  });

  router.post('/rejoin', async (req, res) => {
    try {
      const result = await service.rejoinRoom({ ...(req.body || {}), meta: clientMeta(req) });
      if (result.error) return res.status(result.status || 400).json({ ok: false, error: result.error });
      res.json({ ok: true, secretToken: result.secretToken, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to rejoin seat.' });
    }
  });

  router.get('/version', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, appVersion: AUCTION_APP_VERSION });
  });

  router.get('/state', async (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const { roomId, teamId, v, fresh, delta, kl, kp, cv } = req.query;
      const result = await service.getState({ roomId, clientVersion: v, fresh: fresh === '1', teamId, clientAppVersion: cv });
      if (result.error) return res.status(result.status || 404).json({ ok: false, error: result.error, appVersion: AUCTION_APP_VERSION, quotaExceeded: Boolean(result.quotaExceeded), expired: Boolean(result.expired) });
      if (result.unchanged) return res.json({ ok: true, unchanged: true, appVersion: AUCTION_APP_VERSION });
      const serOpts = delta === '1' ? { delta: true, knownLot: kl, knownPhase: kp } : {};
      res.json({ ok: true, state: serializeRoom(result.room, teamId || null, serOpts) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to load room state.' });
    }
  });

  router.get('/stream', async (req, res) => {
    const { roomId, teamId, cv } = req.query;
    if (!roomId) return res.status(400).end();
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let closed = false;
    let lastSentVer = -1;
    const pushRoom = (room) => {
      if (closed || !room) return;
      if (room._expired) {
        closed = true;
        try {
          res.write(`event: room_error\ndata: ${JSON.stringify({ error: room.error, expired: true })}\n\n`);
        } catch {}
        clearInterval(heartbeat);
        unsub();
        res.end();
        return;
      }
      const ver = room.version || 0;
      if (ver <= lastSentVer) return;
      lastSentVer = ver;
      try {
        const payload = JSON.stringify({ ok: true, state: serializeRoom(room, teamId || null) });
        res.write(`data: ${payload}\n\n`);
      } catch {}
    };

    const unsub = service.subscribeRoom(roomId, pushRoom);
    try {
      if (teamId && teamId !== 'SPECTATOR') {
        await service.syncTeamVersion({ roomId, teamId, clientAppVersion: cv }).catch(() => {});
      }
      const init = await service.getState({ roomId, teamId, clientAppVersion: cv });
      if (init?.room) pushRoom(init.room);
      else if (init?.error) {
        res.write(`event: room_error\ndata: ${JSON.stringify({ error: init.error, expired: Boolean(init.expired) })}\n\n`);
      }
    } catch {}

    const heartbeat = setInterval(() => {
      if (!closed) {
        try { res.write(': ping\n\n'); } catch {}
      }
    }, 20000);

    req.on('close', () => {
      closed = true;
      clearInterval(heartbeat);
      unsub();
    });
  });

  router.post('/start', async (req, res) => {
    try {
      const result = await service.startGame(req.body || {});
      if (result.error) return res.status(result.status || 400).json({ ok: false, error: result.error, quotaExceeded: Boolean(result.quotaExceeded) });

      res.setHeader('Cache-Control', 'no-store');
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to start auction.' });
    }
  });

  router.post('/ready', async (req, res) => {
    try {
      const result = await service.markReady(req.body || {});
      if (result.error) return res.status(400).json({ ok: false, error: result.error });
      res.setHeader('Cache-Control', 'no-store');
      res.json({ ok: true, state: result.room ? serializeRoom(result.room, req.body?.teamId) : undefined });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to mark player ready.' });
    }
  });

  router.post('/bid', async (req, res) => {
    try {
      const result = await service.placeBid(req.body || {});
      if (result.error) {
        return res.status(result.status || 400).json({
          ok: false,
          error: result.error,
          concurrentReject: Boolean(result.concurrentReject),
          state: result.latestRoom ? serializeRoom(result.latestRoom, req.body?.teamId) : undefined
        });
      }
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to place bid.' });
    }
  });

  router.post('/skip', async (req, res) => {
    try {
      const result = await service.skipLot(req.body || {});
      if (result.error) return res.status(400).json({ ok: false, error: result.error, state: result.latestRoom ? serializeRoom(result.latestRoom, req.body?.teamId) : undefined });
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to skip lot.' });
    }
  });

  router.post('/pause', async (req, res) => {
    try {
      const result = await service.togglePause(req.body || {});
      if (result.error) return res.status(400).json({ ok: false, error: result.error });
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to update pause state.' });
    }
  });

  router.get('/analytics/unsold', async (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const report = await service.getUnsoldAnalytics();
      if (req.query?.format === 'text') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.send(report.list.length > 0 ? report.list.join('\n') : 'No unsold players recorded yet.');
      }
      res.json({ ok: true, ...report });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to load unsold player analytics.' });
    }
  });

  router.post('/roles/submit', async (req, res) => {
    try {
      const result = await service.submitRoles(req.body || {});
      if (result.error) return res.status(400).json({ ok: false, error: result.error });
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to save roles.' });
    }
  });

  router.post('/analyze', async (req, res) => {
    try {
      const result = await service.analyzeTeams(req.body || {});
      if (result.error) return res.status(400).json({ ok: false, error: result.error });
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to analyze teams.' });
    }
  });

  return router;
}
