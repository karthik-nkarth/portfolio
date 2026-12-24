import fs from 'fs';
import path from 'path';
import express from 'express';
import { AUCTION_APP_VERSION } from './version.js';
import { ALL_PLAYERS, ALL_KNOWN_PLAYERS } from './players.js';
import { buildPlayerScoutingProfile, createAuctionService, serializeRoom } from './engine.js';
import { buildFallbackSvg } from './wikipedia.js';
import { buildPublicUser, createAccountService } from './accounts.js';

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
    statSource: player.statSource || 'IPL',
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

export function createAuctionRouter(getRtdb = () => null, { getTransporter = () => null } = {}) {
  const router = express.Router();
  const accounts = createAccountService(getRtdb, { getTransporter });
  const service = createAuctionService(getRtdb, {
    onMatchOutcome: (payload) => accounts.recordRoomOutcome(payload)
  });

  const resolveBaseUrl = (req) => {
    const rawHost = String(req.headers['x-forwarded-host'] || req.get('host') || 'localhost:5173');
    if (rawHost.includes('localhost') || rawHost.includes('127.0.0.1')) {
      return `http://${rawHost.replace(':3001', ':5173')}`;
    }
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
    return `${proto}://${rawHost}`;
  };

  const setSessionCookie = (res, token) => {
    res.cookie('auction_user_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });
  };

  router.post('/auth/register', async (req, res) => {
    try {
      const out = await accounts.registerStart(req.body || {});
      if (out.error) return res.status(out.status || 400).json({ ok: false, error: out.error });
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to start registration.' });
    }
  });

  router.post('/auth/verify-otp', async (req, res) => {
    try {
      const out = await accounts.verifyOtp({ ...(req.body || {}), baseUrl: resolveBaseUrl(req) });
      if (out.error) return res.status(out.status || 400).json({ ok: false, error: out.error });
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to verify OTP.' });
    }
  });

  router.get('/auth/admin-decision', async (req, res) => {
    try {
      const { emailKey, action, token } = req.query;
      const out = await accounts.processAdminDecision({ emailKey, action, token, baseUrl: resolveBaseUrl(req) });
      res.status(out.status || 200).setHeader('Content-Type', 'text/html; charset=utf-8').send(out.html);
    } catch {
      res.status(500).setHeader('Content-Type', 'text/html; charset=utf-8').send('<h2>Failed to process approval.</h2>');
    }
  });

  router.post('/auth/login', async (req, res) => {
    try {
      const out = await accounts.login({
        ...(req.body || {}),
        userAgent: req.headers['user-agent'] || '',
        findActiveRoom: (emailKey) => service.findActiveSeatForAccount(emailKey)
      });
      if (out.sessionConflict) {
        return res.status(200).json(out);
      }
      if (out.error) return res.status(out.status || 401).json({ ok: false, error: out.error, pendingApproval: Boolean(out.pendingApproval) });
      setSessionCookie(res, out.token);
      const resumeSession = await service.takeoverSeatForAccount({
        emailKey: out.user.emailKey,
        nextSessionId: out.nextSessionId,
        clientVersion: req.body?.clientVersion || null
      }).catch(() => null);
      res.json({
        ok: true,
        token: out.token,
        user: out.user,
        resumeSession: resumeSession || null
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to log in.' });
    }
  });

  router.post('/auth/logout', async (req, res) => {
    try {
      const sess = accounts.readSessionFromRequest(req);
      if (sess?.emailKey) await accounts.logout(sess);
    } catch {}
    res.clearCookie('auction_user_token');
    res.json({ ok: true });
  });

  router.post('/auth/forgot-password', async (req, res) => {
    try {
      const out = await accounts.forgotPassword({ ...(req.body || {}), baseUrl: resolveBaseUrl(req) });
      if (out.error) return res.status(out.status || 400).json({ ok: false, error: out.error });
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to send reset link.' });
    }
  });

  router.post('/auth/reset-password', async (req, res) => {
    try {
      const out = await accounts.resetPassword(req.body || {});
      if (out.error) return res.status(out.status || 400).json({ ok: false, error: out.error });
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to reset password.' });
    }
  });

  router.get('/auth/me', async (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const authRes = await accounts.authenticateRequestDetailed(req);
      if (!authRes.user) {
        return res.status(401).json({
          ok: false,
          authRequired: true,
          sessionReplaced: Boolean(authRes.sessionReplaced),
          ...(authRes.error ? { error: authRes.error } : {})
        });
      }
      res.json({ ok: true, user: buildPublicUser(authRes.user) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to verify session.' });
    }
  });

  router.post('/profile/update', async (req, res) => {
    try {
      const user = await accounts.authenticateRequest(req);
      if (!user) return res.status(401).json({ ok: false, authRequired: true, error: 'Session expired. Please log in again.' });
      const out = await accounts.updateProfile({
        emailKey: user.emailKey,
        firstName: req.body?.firstName,
        lastName: req.body?.lastName,
        teamName: req.body?.teamName
      });
      if (out.error) return res.status(out.status || 400).json({ ok: false, error: out.error, needsCoins: Boolean(out.needsCoins) });
      setSessionCookie(res, out.token);
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to update profile.' });
    }
  });

  router.post('/profile/avatar', async (req, res) => {
    try {
      const user = await accounts.authenticateRequest(req);
      if (!user) return res.status(401).json({ ok: false, authRequired: true, error: 'Session expired. Please log in again.' });
      const out = await accounts.saveAvatar({ emailKey: user.emailKey, dataUri: req.body?.dataUri });
      if (out.error) return res.status(out.status || 400).json({ ok: false, error: out.error });
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to upload profile photo.' });
    }
  });

  router.post('/store/buy', async (req, res) => {
    try {
      const user = await accounts.authenticateRequest(req);
      if (!user) return res.status(401).json({ ok: false, authRequired: true, error: 'Session expired. Please log in again.' });
      const out = await accounts.buyStoreItem({ emailKey: user.emailKey, itemId: req.body?.itemId });
      if (out.error) return res.status(out.status || 400).json({ ok: false, error: out.error, needsCoins: Boolean(out.needsCoins) });
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to complete purchase.' });
    }
  });

  router.post('/profile/equip-item', async (req, res) => {
    try {
      const user = await accounts.authenticateRequest(req);
      if (!user) return res.status(401).json({ ok: false, authRequired: true, error: 'Session expired. Please log in again.' });
      const out = await accounts.equipItem({ emailKey: user.emailKey, itemId: req.body?.itemId });
      if (out.error) return res.status(out.status || 400).json({ ok: false, error: out.error });
      if (req.body?.roomId) {
        await service.syncTeamMallet({
          roomId: String(req.body.roomId).trim(),
          emailKey: user.emailKey,
          equippedMallet: out.equippedMallet
        });
      }
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to equip item.' });
    }
  });

  router.get('/profile/public/:emailKey', async (req, res) => {
    try {
      const out = await accounts.getPublicProfile(req.params.emailKey);
      if (!out.ok) return res.status(404).json(out);
      res.json(out);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to load profile.' });
    }
  });

  router.get('/avatar/:emailKey', async (req, res) => {
    try {
      const dataUri = await accounts.getAvatar(req.params.emailKey);
      if (!dataUri) return res.status(404).end();
      const match = dataUri.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i);
      if (!match) return res.status(404).end();
      const buf = Buffer.from(match[2], 'base64');
      res.setHeader('Content-Type', match[1]);
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
      res.send(buf);
    } catch {
      res.status(404).end();
    }
  });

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
      const user = await accounts.authenticateRequest(req);
      if (!user) {
        return res.status(401).json({ ok: false, authRequired: true, error: 'Please log in with an admin-approved account to host a room.' });
      }
      const sess = accounts.readSessionFromRequest(req);
      const pubAccount = { ...buildPublicUser(user), sessionId: sess?.sid || user.activeSessionId || null };
      const result = await service.createRoom({
        hostName: pubAccount.teamName,
        clientVersion: req.body?.clientVersion,
        account: pubAccount
      });
      if (result.error) return res.status(result.status || 400).json({ ok: false, error: result.error, quotaExceeded: Boolean(result.quotaExceeded) });
      res.json({ ok: true, teamId: result.teamId, secretToken: result.secretToken, state: serializeRoom(result.room, result.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to create room.' });
    }
  });

  router.post('/join', async (req, res) => {
    try {
      const user = await accounts.authenticateRequest(req);
      if (!user) {
        return res.status(401).json({ ok: false, authRequired: true, error: 'Please log in with an admin-approved account to join a room.' });
      }
      const sess = accounts.readSessionFromRequest(req);
      const pubAccount = { ...buildPublicUser(user), sessionId: sess?.sid || user.activeSessionId || null };
      const result = await service.joinRoom({
        ...(req.body || {}),
        teamName: pubAccount.teamName,
        account: pubAccount
      });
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
      const result = await service.leaveRoom({ ...(req.body || {}), reqSession: accounts.readSessionFromRequest(req), meta: clientMeta(req) });
      if (result?.error) {
        return res.status(result.status || 403).json({ ok: false, error: result.error, authRequired: Boolean(result.authRequired), sessionReplaced: Boolean(result.sessionReplaced) });
      }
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

  router.post('/kick', async (req, res) => {
    try {
      const user = await accounts.authenticateRequest(req);
      if (!user) {
        return res.status(401).json({ ok: false, authRequired: true, error: 'Authentication required to remove a player.' });
      }
      const result = await service.kickTeam({
        roomId: req.body?.roomId,
        hostTeamId: req.body?.teamId,
        targetTeamId: req.body?.targetTeamId,
        secretToken: req.body?.secretToken,
        actorEmailKey: user.emailKey,
        meta: clientMeta(req)
      });
      if (result.error) return res.status(result.status || 403).json({ ok: false, error: result.error });
      res.json({ ok: true, state: result.room ? serializeRoom(result.room, req.body?.teamId) : null });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to kick player from room.' });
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
      const reqSession = accounts.readSessionFromRequest(req);
      const result = await service.getState({ roomId, clientVersion: v, fresh: fresh === '1', teamId, clientAppVersion: cv, reqSession });
      if (result.error) {
        return res.status(result.status || 404).json({
          ok: false,
          error: result.error,
          appVersion: AUCTION_APP_VERSION,
          quotaExceeded: Boolean(result.quotaExceeded),
          expired: Boolean(result.expired),
          authRequired: Boolean(result.authRequired),
          sessionReplaced: Boolean(result.sessionReplaced)
        });
      }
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
    const reqSession = accounts.readSessionFromRequest(req);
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
      if (teamId && teamId !== 'SPECTATOR') {
        const viewerTeam = (room.teams || []).find((t) => t.id === teamId);
        if (viewerTeam?.activeSessionId && reqSession?.sid !== viewerTeam.activeSessionId) {
          closed = true;
          try {
            res.write(`event: room_error\ndata: ${JSON.stringify({ error: 'You were signed out because your game continued on another device.', authRequired: true, sessionReplaced: true })}\n\n`);
          } catch {}
          clearInterval(heartbeat);
          unsub();
          res.end();
          return;
        }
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
      const init = await service.getState({ roomId, teamId, clientAppVersion: cv, reqSession });
      if (init?.room) {
        if (teamId && teamId !== 'SPECTATOR') {
          await service.syncTeamVersion({ roomId, teamId, clientAppVersion: cv }).catch(() => {});
        }
        pushRoom(init.room);
      } else if (init?.error) {
        res.write(`event: room_error\ndata: ${JSON.stringify({ error: init.error, expired: Boolean(init.expired), authRequired: Boolean(init.authRequired), sessionReplaced: Boolean(init.sessionReplaced) })}\n\n`);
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
      const result = await service.startGame({ ...(req.body || {}), reqSession: accounts.readSessionFromRequest(req) });
      if (result.error) {
        return res.status(result.status || 400).json({
          ok: false,
          error: result.error,
          quotaExceeded: Boolean(result.quotaExceeded),
          authRequired: Boolean(result.authRequired),
          sessionReplaced: Boolean(result.sessionReplaced)
        });
      }

      res.setHeader('Cache-Control', 'no-store');
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to start auction.' });
    }
  });

  router.post('/ready', async (req, res) => {
    try {
      const result = await service.markReady({ ...(req.body || {}), reqSession: accounts.readSessionFromRequest(req) });
      if (result.error) {
        return res.status(result.status || 400).json({
          ok: false,
          error: result.error,
          authRequired: Boolean(result.authRequired),
          sessionReplaced: Boolean(result.sessionReplaced)
        });
      }
      res.setHeader('Cache-Control', 'no-store');
      res.json({ ok: true, state: result.room ? serializeRoom(result.room, req.body?.teamId) : undefined });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to mark player ready.' });
    }
  });

  router.post('/bid', async (req, res) => {
    try {
      const result = await service.placeBid({ ...(req.body || {}), reqSession: accounts.readSessionFromRequest(req) });
      if (result.error) {
        const httpStatus = (result.status === 401 || result.status === 403 || result.status === 503) ? result.status : 200;
        return res.status(httpStatus).json({
          ok: false,
          appVersion: AUCTION_APP_VERSION,
          error: result.error,
          authRequired: Boolean(result.authRequired),
          sessionReplaced: Boolean(result.sessionReplaced),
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
      const result = await service.skipLot({ ...(req.body || {}), reqSession: accounts.readSessionFromRequest(req) });
      if (result.error) {
        return res.status(result.sessionReplaced ? 401 : 400).json({
          ok: false,
          error: result.error,
          authRequired: Boolean(result.authRequired),
          sessionReplaced: Boolean(result.sessionReplaced),
          state: result.latestRoom ? serializeRoom(result.latestRoom, req.body?.teamId) : undefined
        });
      }
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to skip lot.' });
    }
  });

  router.post('/pause', async (req, res) => {
    try {
      const result = await service.togglePause({ ...(req.body || {}), reqSession: accounts.readSessionFromRequest(req) });
      if (result.error) {
        return res.status(result.sessionReplaced ? 401 : 400).json({
          ok: false,
          error: result.error,
          authRequired: Boolean(result.authRequired),
          sessionReplaced: Boolean(result.sessionReplaced)
        });
      }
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
      const result = await service.submitRoles({ ...(req.body || {}), reqSession: accounts.readSessionFromRequest(req) });
      if (result.error) {
        return res.status(result.sessionReplaced ? 401 : 400).json({
          ok: false,
          error: result.error,
          authRequired: Boolean(result.authRequired),
          sessionReplaced: Boolean(result.sessionReplaced)
        });
      }
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to save roles.' });
    }
  });

  router.post('/analyze', async (req, res) => {
    try {
      const result = await service.analyzeTeams({ ...(req.body || {}), reqSession: accounts.readSessionFromRequest(req) });
      if (result.error) {
        return res.status(result.sessionReplaced ? 401 : 400).json({
          ok: false,
          error: result.error,
          authRequired: Boolean(result.authRequired),
          sessionReplaced: Boolean(result.sessionReplaced)
        });
      }
      res.json({ ok: true, state: serializeRoom(result.room, req.body?.teamId) });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to analyze teams.' });
    }
  });

  return router;
}
