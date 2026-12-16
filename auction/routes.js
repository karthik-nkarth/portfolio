import fs from 'fs';
import path from 'path';
import express from 'express';
import { AUCTION_APP_VERSION } from './version.js';
import { ALL_PLAYERS, ALL_KNOWN_PLAYERS } from './players.js';
import { buildPlayerScoutingProfile, createAuctionService, serializeRoom } from './engine.js';
import { buildFallbackSvg } from './wikipedia.js';

const PLAYER_MAP = new Map(ALL_KNOWN_PLAYERS.map((p) => [p.id, p]));
const PLAYER_IMG_DIR = path.join(process.cwd(), 'public', 'auction-players');
const cardMemoryCache = new Map();
const CARD_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

function readStaticPortraitDataUri(playerId) {
  try {
    const filePath = path.join(PLAYER_IMG_DIR, `${playerId}.webp`);
    if (fs.existsSync(filePath)) {
      const buf = fs.readFileSync(filePath);
      if (buf && buf.length > 0) {
        return { buf, dataUri: `data:image/webp;base64,${buf.toString('base64')}` };
      }
    }
  } catch {}
  return null;
}

function getCachedMasterCard(player) {
  if (!player?.id) return null;
  const cached = cardMemoryCache.get(player.id);
  if (cached && Date.now() - cached.fetchedAt < CARD_CACHE_TTL_MS) {
    return cached.card;
  }
  const scouting = buildPlayerScoutingProfile(player);
  const portrait = readStaticPortraitDataUri(player.id);
  const card = {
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
    imageDataUri: portrait?.dataUri || null
  };
  cardMemoryCache.set(player.id, { card, buf: portrait?.buf || null, fetchedAt: Date.now() });
  return card;
}

let cachedClientConfig = null;
let clientConfigChecked = false;

function getPublicClientConfig() {
  if (clientConfigChecked) return cachedClientConfig;
  const rtdbUrl = String(process.env.FIREBASE_DATABASE_URL || process.env.VITE_FIREBASE_DATABASE_URL || '').trim().replace(/\/+$/, '') || null;
  if (!rtdbUrl) return null;
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID || (() => {
    try {
      const m = rtdbUrl.match(/^https:\/\/([^-]+(?:-[^.-]+)*?)(?:-default-rtdb)?\./i);
      return m ? m[1] : undefined;
    } catch {
      return undefined;
    }
  })();
  cachedClientConfig = {
    ...(process.env.VITE_FIREBASE_API_KEY ? { apiKey: process.env.VITE_FIREBASE_API_KEY } : {}),
    ...(process.env.VITE_FIREBASE_AUTH_DOMAIN ? { authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN } : {}),
    ...(projectId ? { projectId } : {}),
    ...(process.env.VITE_FIREBASE_STORAGE_BUCKET ? { storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET } : {}),
    ...(process.env.VITE_FIREBASE_MESSAGING_SENDER_ID ? { messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID } : {}),
    ...(process.env.VITE_FIREBASE_APP_ID ? { appId: process.env.VITE_FIREBASE_APP_ID } : {}),
    databaseURL: rtdbUrl
  };
  clientConfigChecked = true;
  return cachedClientConfig;
}

export function createAuctionRouter(getRtdb = () => null) {
  const router = express.Router();
  const service = createAuctionService(getRtdb);

  router.get('/health', (_req, res) => {
    res.json({ ok: true, databasePlayers: ALL_PLAYERS.length });
  });

  router.get('/client-config', (_req, res) => {
    const config = getPublicClientConfig();
    if (!config) {
      res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
      return res.status(404).json({ ok: false, config: null });
    }
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=86400');
    res.json({ ok: true, config });
  });

  // Zero-DB lightweight player card endpoint backed by static portraits + in-memory database
  router.get('/card/:id', (req, res) => {
    const player = PLAYER_MAP.get(req.params.id);
    if (!player) return res.status(404).json({ ok: false, error: 'Player card not found' });
    const card = getCachedMasterCard(player);
    res.setHeader('X-Auction-Version', AUCTION_APP_VERSION);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
    res.json({ ok: true, appVersion: AUCTION_APP_VERSION, card });
  });

  router.get('/player-image/:id', (req, res) => {
    const player = PLAYER_MAP.get(req.params.id);
    if (!player) {
      res.setHeader('Content-Type', 'image/svg+xml');
      return res.status(404).send(buildFallbackSvg({ name: 'IPL', role: 'Batsman', country: 'INDIA' }));
    }
    getCachedMasterCard(player);
    const cached = cardMemoryCache.get(player.id);
    if (cached?.buf) {
      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Cache-Control', 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=604800');
      return res.send(cached.buf);
    }
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    return res.send(buildFallbackSvg(player));
  });

  router.get('/player-stats/:id', (req, res) => {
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
        const httpStatus = result.status === 403 || result.status === 503 ? result.status : 200;
        return res.status(httpStatus).json({
          ok: false,
          appVersion: AUCTION_APP_VERSION,
          error: result.error,
          concurrentReject: Boolean(result.concurrentReject),
          state: result.latestRoom ? serializeRoom(result.latestRoom, req.body?.teamId) : undefined
        });
      }
      res.json({ ok: true, appVersion: AUCTION_APP_VERSION, state: serializeRoom(result.room, req.body?.teamId) });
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
