import crypto from 'crypto';
import { AUCTION_APP_VERSION } from './version.js';
import { ALL_KNOWN_PLAYERS, ALL_PLAYERS, buildGameAuctionPool, computeBowlingStrikeRate, getLotSizeForTeamCount } from './players.js';
import { getPlayerFunFact } from './facts.js';
import { evaluateCaptainChemistry } from './captainChemistry.js';
import { simulateIplSeason } from './tournamentSim.js';
import { computeMatchCoinBreakdown } from './accounts.js';

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 10;
const STARTING_PURSE = 50000;
const MAX_SQUAD_SIZE = 12;
const MAX_OVERSEAS = 4;
const MIN_RESERVE_PER_SLOT = 500;
const IDLE_TIMER_MS = 15000;
const BID_TIMER_MS = 10000;
const ROUND2_IDLE_TIMER_MS = 10000;
const ROUND2_BID_TIMER_MS = 6000;
const getIdleTimerMs = (room) => (Number(room?.round) >= 2 ? ROUND2_IDLE_TIMER_MS : IDLE_TIMER_MS);
const getBidTimerMs = (room) => (Number(room?.round) >= 2 ? ROUND2_BID_TIMER_MS : BID_TIMER_MS);
const BID_GRACE_MS = 800;
const AUTO_PAUSE_PHASES = new Set(['PRE_START', 'AUCTION', 'LOT_RESULT', 'ROLE_SELECTION']);

function sanitizeClientVersion(cv) {
  if (cv === undefined || cv === null) return null;
  const s = String(cv).trim().slice(0, 16);
  return s || null;
}

function getTeamSeniorityScore(team) {
  const stats = team?.accountStats || {};
  const games = Number(stats.gamesPlayed || 0);
  const wins = Number(stats.wins || 0);
  const winPct = Number(stats.winPct || 0);
  return games * 5 + (games >= 3 ? winPct * 0.5 : 0) + wins * 2;
}

function pickSeniorNextHost(candidates = []) {
  if (!Array.isArray(candidates) || candidates.length === 0) return null;
  return [...candidates].sort((a, b) => {
    const scoreDiff = getTeamSeniorityScore(b) - getTeamSeniorityScore(a);
    if (scoreDiff !== 0) return scoreDiff;
    const gameDiff = Number(b?.accountStats?.gamesPlayed || 0) - Number(a?.accountStats?.gamesPlayed || 0);
    if (gameDiff !== 0) return gameDiff;
    const winPctDiff = Number(b?.accountStats?.winPct || 0) - Number(a?.accountStats?.winPct || 0);
    if (winPctDiff !== 0) return winPctDiff;
    return Number(a?.joinedAt || 0) - Number(b?.joinedAt || 0);
  })[0];
}

function getOutdatedActiveTeams(room) {
  return (room?.teams || []).filter(
    (t) => !t.quit && t.clientVersion && t.clientVersion !== AUCTION_APP_VERSION
  );
}

function freezeRoomTimers(room, now, reason = 'HOST', byTeamName = 'Host', extra = {}) {
  const rem = (dl, minFloor) => (dl ? Math.max(minFloor, dl - now) : null);
  room.pauseInfo = {
    reason,
    byTeamName,
    pausedAt: now,
    remainingStartMs: rem(room.startingEndsAt, 1000),
    remainingIdleMs: rem(room.idleEndsAt, 1000),
    remainingBidMs: rem(room.timerEndsAt, 2000),
    remainingLotResultMs: rem(room.lotResultEndsAt, 800),
    remainingRoleMs: rem(room.roleSelectionEndsAt, 2000),
    ...extra
  };
  room.startingEndsAt = null;
  room.idleEndsAt = null;
  room.timerEndsAt = null;
  room.lotResultEndsAt = null;
  room.roleSelectionEndsAt = null;
  room.paused = true;
}

function restoreRoomTimers(room, now) {
  const p = room.pauseInfo || {};
  room.startingEndsAt = p.remainingStartMs != null ? now + p.remainingStartMs : null;
  room.idleEndsAt = p.remainingIdleMs != null ? now + p.remainingIdleMs : null;
  room.timerEndsAt = p.remainingBidMs != null ? now + p.remainingBidMs : null;
  room.lotResultEndsAt = p.remainingLotResultMs != null ? now + p.remainingLotResultMs : null;
  room.roleSelectionEndsAt = p.remainingRoleMs != null ? now + p.remainingRoleMs : null;
  room.pauseInfo = null;
  room.paused = false;
}

function syncTeamClientVersion(room, teamId, reportedVer) {
  if (!teamId || teamId === 'SPECTATOR' || !reportedVer) return false;
  const team = (room?.teams || []).find((t) => t.id === teamId);
  if (!team || team.quit) return false;
  if (team.clientVersion === reportedVer) return false;
  team.clientVersion = reportedVer;
  return true;
}

function reconcileVersionPause(room) {
  if (room?.paused && room.pauseInfo?.reason === 'VERSION_UPDATE') {
    if (AUTO_PAUSE_PHASES.has(room.phase)) {
      restoreRoomTimers(room, Date.now());
    } else {
      room.pauseInfo = null;
      room.paused = false;
    }
    return true;
  }
  return false;
}

function needsVersionSyncCheck(room) {
  return Boolean(room?.paused && room.pauseInfo?.reason === 'VERSION_UPDATE');
}

function getPausedErrorMessage(room) {
  const isVersionUpdate = room?.pauseInfo?.reason === 'VERSION_UPDATE';
  if (isVersionUpdate) {
    const names = (room.pauseInfo.outdatedNames || []).join(', ');
    return names
      ? `Game paused for update - waiting for ${names} to refresh.`
      : 'Game paused while players refresh to the latest update.';
  }
  return 'Auction is currently paused by the host.';
}
const PRE_START_COUNTDOWN_MS = 3000;
const LOT_RESULT_PAUSE_MS = 4300;
const ROLE_SELECTION_TIMER_MS = 90000;
const IDLE_EXPIRE_ACTIVE_MS = 4 * 60 * 60 * 1000;
const IDLE_EXPIRE_FINISHED_MS = 15 * 60 * 1000;
const SWEEP_INTERVAL_MS = 5 * 60 * 1000;
const COLLECTION = 'auction_rooms';
const LIVE_COLLECTION = 'auction_live';
const ANALYTICS_COLLECTION = 'auction_analytics';
const ANALYTICS_DOC_ID = 'unsold_players_r2';

const PLAYER_MAP = new Map(ALL_KNOWN_PLAYERS.map((p) => [p.id, p]));
const memoryUnsoldAnalytics = { games: 0, counts: {} };

const TEAM_THEMES = [
  { color: '#f59e0b', label: 'Royal Gold' },
  { color: '#38bdf8', label: 'Electric Blue' },
  { color: '#a855f7', label: 'Imperial Purple' },
  { color: '#ef4444', label: 'Crimson Flame' },
  { color: '#10b981', label: 'Emerald Strike' },
  { color: '#f97316', label: 'Blaze Orange' },
  { color: '#ec4899', label: 'Neon Magenta' },
  { color: '#14b8a6', label: 'Teal Viper' },
  { color: '#eab308', label: 'Solar Amber' },
  { color: '#84cc16', label: 'Lime Surge' }
];

const memoryRooms = new Map();

function getPlayerById(idOrObj) {
  if (!idOrObj) return null;
  if (typeof idOrObj === 'string') return PLAYER_MAP.get(idOrObj) || null;
  return PLAYER_MAP.get(idOrObj.id) || idOrObj;
}

function hydrateSquadEntry(entry) {
  const base = getPlayerById(entry.id || entry);
  if (!base) return null;
  return {
    ...base,
    boughtPrice: entry.boughtPrice ?? 0,
    boughtRound: entry.boughtRound ?? 1
  };
}

function makeTeamBadge(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return words.slice(0, 3).map((w) => w[0].toUpperCase()).join('');
  return (words[0] || 'TM').slice(0, 3).toUpperCase();
}

function generateFourDigitCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function generateToken() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function generateSecretToken() {
  return crypto.randomBytes(16).toString('hex');
}

function appendRoomAudit(room, event) {
  if (!room) return;
  const cleanEvent = {
    ts: Date.now(),
    type: event.type || 'EVENT',
    phase: room.phase || '',
    round: room.round || 1,
    lot: (room.lotIndex ?? -1) + 1,
    teamId: event.teamId || '',
    teamName: event.teamName || '',
    meta: event.meta || null
  };
  room.auditLog = [cleanEvent, ...(Array.isArray(room.auditLog) ? room.auditLog : [])].slice(0, 30);
}

function verifyTeamSecret(team, secretToken) {
  if (!team) return false;
  if (!team.secret) return true; // Backward compat for rooms created before v1.41
  return Boolean(secretToken && secretToken === team.secret);
}

function checkSeatAccess(team, secretToken, reqSession = undefined) {
  if (!team) return { ok: false, status: 404, error: 'Team not found in this room.' };
  if (team.activeSessionId && reqSession !== undefined && reqSession?.sid !== team.activeSessionId) {
    return {
      ok: false,
      status: 401,
      authRequired: true,
      sessionReplaced: true,
      error: 'You were signed out because your game continued on another device.'
    };
  }
  if (!verifyTeamSecret(team, secretToken)) {
    if (team.activeSessionId) {
      return {
        ok: false,
        status: 401,
        authRequired: true,
        sessionReplaced: true,
        error: 'You were signed out because your game continued on another device.'
      };
    }
    return { ok: false, status: 403, error: 'Unauthorized action for this team seat.' };
  }
  return { ok: true };
}

function getMinIncrementForBidCount(bidCount) {
  if (bidCount >= 12) return 1000;
  if (bidCount >= 8) return 500;
  if (bidCount >= 4) return 200;
  return 100;
}

function getMaxBidAllowed(team) {
  const remainingSlotsAfterThis = Math.max(0, MAX_SQUAD_SIZE - (team.squad?.length || 0) - 1);
  return Math.max(0, team.purse - remainingSlotsAfterThis * MIN_RESERVE_PER_SLOT);
}

function isTeamEligibleForCurrentLot(room, team) {
  const cp = getPlayerById(room.currentPlayerId);
  if (!cp) return false;
  if (team.quit) return false;
  if ((team.squad?.length || 0) >= MAX_SQUAD_SIZE) return false;
  if (cp.isOverseas && team.overseasCount >= MAX_OVERSEAS) return false;
  if (getMaxBidAllowed(team) < cp.basePrice) return false;
  return true;
}

function getEligibleTeams(room) {
  return room.teams.filter((t) => isTeamEligibleForCurrentLot(room, t));
}

function pickRandomRolesForTeam(team) {
  const pool = [...(team?.squad || [])];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const idAt = (idx) => {
    const item = pool[idx];
    return item ? (item.id || item) : '';
  };
  return {
    captainId: idAt(0),
    wicketkeeperId: idAt(1) || idAt(0),
    impactPlayerId: idAt(2) || idAt(1) || idAt(0),
    confirmed: true,
    autoAssigned: true
  };
}

function enterRoleSelection(room, roleSelectionTimerMs = ROLE_SELECTION_TIMER_MS) {
  room.phase = 'ROLE_SELECTION';
  room.paused = false;
  room.pauseInfo = null;
  room.currentPlayerId = null;
  room.idleEndsAt = null;
  room.timerEndsAt = null;
  room.lotResultEndsAt = null;
  room.highestBid = null;
  room.highestBidderId = null;

  let hasEligible = false;
  for (const team of room.teams) {
    team.currentLotBid = null;
    team.currentLotStep = null;
    team.currentLotBidSeq = 0;
    if (team.quit || (team.squad?.length || 0) < MAX_SQUAD_SIZE) {
      team.disqualified = true;
      team.roles = { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: true, autoAssigned: false };
    } else {
      hasEligible = true;
      team.disqualified = false;
      team.roles = { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: false, autoAssigned: false };
    }
  }
  room.roleSelectionEndsAt = hasEligible ? Date.now() + roleSelectionTimerMs : null;
}

function resolveCurrentLot(room, reason = 'Timer expired') {
  const player = getPlayerById(room.currentPlayerId);
  if (room.phase !== 'AUCTION' || !player) return false;
  room.phase = 'LOT_RESULT';
  room.idleEndsAt = null;
  room.timerEndsAt = null;
  room.lotResultEndsAt = Date.now() + LOT_RESULT_PAUSE_MS;

  if (room.highestBidderId && room.highestBid !== null) {
    const winner = room.teams.find((t) => t.id === room.highestBidderId);
    if (winner) {
      winner.squad.push({ id: player.id, boughtPrice: room.highestBid, boughtRound: room.round });
      winner.purse -= room.highestBid;
      if (player.isOverseas) winner.overseasCount += 1;
      room.lastLotOutcome = {
        status: 'SOLD',
        playerId: player.id,
        price: room.highestBid,
        winnerTeamId: winner.id,
        winnerTeamName: winner.name,
        winnerBadge: winner.theme.badge,
        winnerColor: winner.theme.color,
        winnerMallet: winner.equippedMallet || 'default',
        reason
      };
    }
  } else {
    if (room.round === 1) {
      room.unsoldIds.push(player.id);
    } else if (room.round >= 2) {
      if (!Array.isArray(room.round2UnsoldIds)) room.round2UnsoldIds = [];
      if (!room.round2UnsoldIds.includes(player.id)) room.round2UnsoldIds.push(player.id);
    }
    room.lastLotOutcome = {
      status: 'UNSOLD',
      playerId: player.id,
      price: 0,
      winnerTeamId: null,
      winnerTeamName: null,
      reason: room.round === 1 ? 'Moves to Round 2 (Final Chance)' : 'Remains Unsold'
    };
  }
  const o = room.lastLotOutcome;
  room.recentOutcomes = [
    {
      lotNumber: room.lotIndex >= 0 ? room.lotIndex + 1 : 0,
      round: room.round,
      playerId: player.id,
      playerName: player.name,
      era: player.era,
      basePrice: player.basePrice,
      status: o.status,
      price: o.price,
      winnerTeamId: o.winnerTeamId,
      winnerTeamName: o.winnerTeamName
    },
    ...(room.recentOutcomes || [])
  ].slice(0, 4);
  return true;
}

function advanceToNextLot(room, roleSelectionTimerMs = ROLE_SELECTION_TIMER_MS) {
  const activeTeams = room.teams.filter((t) => !t.quit);
  const allTeamsFull = activeTeams.length === 0 || activeTeams.every((t) => (t.squad?.length || 0) >= MAX_SQUAD_SIZE);
  if (allTeamsFull) {
    enterRoleSelection(room, roleSelectionTimerMs);
    return;
  }

  let cpId = null;
  let cp = null;
  while (true) {
    room.lotIndex += 1;
    if (room.lotIndex >= (room.poolIds?.length || 0)) {
      if (room.round === 1 && (room.unsoldIds?.length || 0) > 0) {
        room.round = 2;
        room.poolIds = [...room.unsoldIds];
        room.unsoldIds = [];
        room.lotIndex = -1;
        continue;
      }
      enterRoleSelection(room, roleSelectionTimerMs);
      return;
    }
    cpId = room.poolIds[room.lotIndex];
    cp = getPlayerById(cpId);
    if (cp) break;
  }
  if (cpId) {
    if (!Array.isArray(room.presentedIds)) room.presentedIds = [];
    if (!room.presentedIds.includes(cpId)) room.presentedIds.push(cpId);
  }
  room.phase = 'AUCTION';
  room.currentPlayerId = cpId;
  room.highestBid = null;
  room.highestBidderId = null;
  room.bidCount = 0;
  room.idleEndsAt = Date.now() + getIdleTimerMs(room);
  room.timerEndsAt = null;
  room.lotResultEndsAt = null;
  room.skippedTeamIds = room.teams
    .filter((t) =>
      t.quit ||
      (t.squad?.length || 0) >= MAX_SQUAD_SIZE ||
      (cp?.isOverseas && t.overseasCount >= MAX_OVERSEAS)
    )
    .map((t) => t.id);
  room.bidHistory = [];
  room.lastLotOutcome = null;
  for (const t of room.teams) {
    t.currentLotBid = null;
    t.currentLotStep = null;
    t.currentLotBidSeq = 0;
  }

  if (getEligibleTeams(room).length === 0) {
    resolveCurrentLot(room, 'No eligible bidder');
  }
}

function advanceTimeIfNeeded(room, roleSelectionTimerMs = ROLE_SELECTION_TIMER_MS) {
  if (room.paused) return false;
  const now = Date.now();
  let changed = false;
  if (room.phase === 'PRE_START' && room.startingEndsAt && now >= room.startingEndsAt) {
    room.phase = 'AUCTION';
    room.startingEndsAt = null;
    room.idleEndsAt = now + getIdleTimerMs(room);
    room.timerEndsAt = null;
    if (getEligibleTeams(room).length === 0) {
      resolveCurrentLot(room, 'No eligible bidder');
    }
    changed = true;
  }
  if (room.phase === 'AUCTION') {
    if (!getPlayerById(room.currentPlayerId)) {
      advanceToNextLot(room, roleSelectionTimerMs);
      changed = true;
    } else {
      const bidSec = Math.round(getBidTimerMs(room) / 1000);
      const idleSec = Math.round(getIdleTimerMs(room) / 1000);
      if (room.timerEndsAt && now >= room.timerEndsAt + BID_GRACE_MS) {
        if (resolveCurrentLot(room, `${bidSec}-second countdown completed`)) changed = true;
      } else if (!room.timerEndsAt && room.highestBid === null && room.idleEndsAt && now >= room.idleEndsAt + BID_GRACE_MS) {
        if (resolveCurrentLot(room, `${idleSec}-second display limit expired (no bids)`)) changed = true;
      }
    }
  }
  if (room.phase === 'LOT_RESULT' && room.lotResultEndsAt && now >= room.lotResultEndsAt) {
    advanceToNextLot(room, roleSelectionTimerMs);
    changed = true;
  }
  if (room.phase === 'ROLE_SELECTION' && room.roleSelectionEndsAt && now >= room.roleSelectionEndsAt) {
    for (const team of room.teams) {
      if (!team.quit && !team.disqualified && (team.squad?.length || 0) >= MAX_SQUAD_SIZE && !team.roles?.confirmed) {
        team.roles = pickRandomRolesForTeam(team);
      }
    }
    room.roleSelectionEndsAt = null;
    changed = true;
  }
  if (changed) room.version = (room.version || 0) + 1;
  return changed;
}

function assignBattingSlots(battingContributors, partTimeBatters = []) {
  const isLeftBat = (p) => {
    const c = classifyPlayerCapabilities(p);
    return (c.countsAsBatter || c.isPartTimeBatter) && p.battingStyle === 'LHB';
  };
  const isRightBat = (p) => {
    const c = classifyPlayerCapabilities(p);
    return (c.countsAsBatter || c.isPartTimeBatter) && p.battingStyle === 'RHB';
  };

  const fitFactor = (p, targetZone) => {
    const nat = p.battingPosition || 'Middle Order';
    if (nat === targetZone) return 1.0;
    const ratingKey = targetZone === 'Top Order' ? 'topOrder' : targetZone === 'Middle Order' ? 'middleOrder' : 'lowerOrder';
    const r = p.ratings?.[ratingKey] || 0;
    const oneStepAway =
      (nat === 'Top Order' && targetZone === 'Middle Order') ||
      (nat === 'Middle Order' && targetZone === 'Top Order') ||
      (nat === 'Middle Order' && targetZone === 'Lower Order') ||
      (nat === 'Lower Order' && targetZone === 'Middle Order');
    if (oneStepAway) return r >= 86 ? 0.86 : 0.76;
    return r >= 82 ? 0.68 : 0.58;
  };

  const clamp = (min, max, val) => Math.max(min, Math.min(max, val));

  const effScore = (p, zone) => {
    const key = zone === 'Top Order' ? 'topOrder' : zone === 'Middle Order' ? 'middleOrder' : 'lowerOrder';
    const baseRating = p.ratings?.[key] || 0;
    const sr = Number(p.stats?.strikeRate || 0);
    const avg = Number(p.stats?.average || 0);
    const srScore = sr > 0 ? clamp(15, 100, 58 + (sr - 130) * 0.72) : 15;
    const avgScore = avg > 0 ? clamp(15, 100, 58 + (avg - 25) * 1.65) : 15;
    let blended = baseRating;
    if (zone === 'Top Order') {
      blended = baseRating * 0.68 + srScore * 0.16 + avgScore * 0.16;
    } else if (zone === 'Middle Order') {
      blended = baseRating * 0.70 + srScore * 0.14 + avgScore * 0.16;
    } else if (zone === 'Lower Order') {
      blended = baseRating * 0.68 + srScore * 0.22 + avgScore * 0.10;
    }
    return Math.round(blended * fitFactor(p, zone));
  };

  const usedIds = new Set();
  const pickNatural = (zone, limit, filterFn = () => true) => {
    const picks = battingContributors
      .filter((p) => !usedIds.has(p.id) && p.battingPosition === zone && filterFn(p))
      .sort((a, b) => effScore(b, zone) - effScore(a, zone))
      .slice(0, limit);
    picks.forEach((p) => usedIds.add(p.id));
    return picks;
  };

  // Pass 1: Lock natural specialists into each zone (max 3 per zone, zero double-counting)
  const topSlots = pickNatural('Top Order', 3);
  const midSlots = pickNatural('Middle Order', 3);
  const lowSlots = pickNatural('Lower Order', 3, (p) => p.role !== 'Bowler' || (p.ratings?.lowerOrder || 0) >= 55);

  const naturalTopCount = battingContributors.filter((p) => p.battingPosition === 'Top Order' && (p.ratings?.batting || 0) >= 65).length;
  const naturalMidCount = battingContributors.filter((p) => p.battingPosition === 'Middle Order' && (p.ratings?.batting || 0) >= 65).length;
  const naturalLowCount = battingContributors.filter((p) => p.battingPosition === 'Lower Order' && ((p.ratings?.lowerOrder || 0) >= 68 || (p.role === 'All-Rounder' && (p.ratings?.batting || 0) >= 60))).length;

  const pushedOutOfPosition = [];
  const fillRemaining = (slots, zone) => {
    while (slots.length < 3) {
      const rem = battingContributors
        .filter((p) => !usedIds.has(p.id))
        .sort((a, b) => effScore(b, zone) - effScore(a, zone));
      if (rem.length === 0) break;
      const chosen = rem[0];
      usedIds.add(chosen.id);
      slots.push(chosen);
      if (chosen.battingPosition !== zone && (chosen.ratings?.batting || 0) >= 65) {
        pushedOutOfPosition.push({ name: chosen.name, natural: chosen.battingPosition, forcedInto: zone });
      }
    }
  };

  fillRemaining(topSlots, 'Top Order');
  fillRemaining(midSlots, 'Middle Order');
  fillRemaining(lowSlots, 'Lower Order');

  // If Lower Order still has open slots after all full batters, fill using Part-Timer: Batsman players at 50% weight
  const ptLowUsed = [];
  const sortedPtBatters = [...partTimeBatters]
    .filter((p) => !usedIds.has(p.id))
    .sort((a, b) => effScore(b, 'Lower Order') - effScore(a, 'Lower Order'));
  for (const pt of sortedPtBatters) {
    if (lowSlots.length >= 3) break;
    usedIds.add(pt.id);
    lowSlots.push(pt);
    ptLowUsed.push(pt);
  }
  const ptUsedIdSet = new Set(ptLowUsed.map((x) => x.id));

  // Unslotted lower-order part-time batters still add a light 25% batting-depth cushion to Lower Order
  const unusedPtBatters = sortedPtBatters.filter((p) => !ptUsedIdSet.has(p.id));
  const bestUnusedPt = unusedPtBatters[0];
  const ptLowDepthBonus = bestUnusedPt && (bestUnusedPt.ratings?.lowerOrder || 0) >= 52 && Number(bestUnusedPt.stats?.strikeRate || 0) >= 115 ? 1 : 0;

  const topHasLR = topSlots.some(isLeftBat) && topSlots.some(isRightBat);
  const midLowPool = [...midSlots, ...lowSlots, ...partTimeBatters];
  const midLowHasLR = midLowPool.some(isLeftBat) && midLowPool.some(isRightBat);

  // L/R hand count includes BOTH full batters AND Part-Timer: Batsman players equally (1/1)
  const batHandById = new Map();
  for (const p of [...battingContributors, ...partTimeBatters]) {
    if (p?.id && !batHandById.has(p.id)) batHandById.set(p.id, p);
  }
  const allBatHandPlayers = Array.from(batHandById.values());
  const lhbCount = allBatHandPlayers.filter((p) => isLeftBat(p)).length;
  const rhbCount = allBatHandPlayers.filter((p) => isRightBat(p)).length;

  const avgField = (arr, fn) => arr.length ? arr.reduce((s, x) => s + fn(x), 0) / arr.length : 0;
  const topAvgSR = avgField(topSlots, (p) => Number(p.stats?.strikeRate || 0));
  const topAvgBatAvg = avgField(topSlots, (p) => Number(p.stats?.average || 0));
  const midAvgSR = avgField(midSlots, (p) => Number(p.stats?.strikeRate || 0));
  const midAvgBatAvg = avgField(midSlots, (p) => Number(p.stats?.average || 0));
  const fullLowSlots = lowSlots.filter((p) => !ptUsedIdSet.has(p.id));
  const lowHitters = fullLowSlots.filter((p) => p.role !== 'Bowler' || (p.ratings?.lowerOrder || 0) >= 55);
  const lowEvalPool = lowHitters.length > 0 ? lowHitters : (fullLowSlots.length > 0 ? fullLowSlots : lowSlots.slice(0, 2));
  const lowAvgSR = avgField(lowEvalPool, (p) => Number(p.stats?.strikeRate || 0));
  const lowAvgBatAvg = avgField(lowEvalPool, (p) => Number(p.stats?.average || 0));

  const topBatAvgAdj = topAvgBatAvg > 0 ? Math.round(clamp(-6, 5, (topAvgBatAvg - 33) * 0.35)) : 0;
  const midBatAvgAdj = midAvgBatAvg > 0 ? Math.round(clamp(-6, 5, (midAvgBatAvg - 30) * 0.36)) : 0;
  const lowBatAvgAdj = lowAvgBatAvg > 0 ? Math.round(clamp(-4, 4, (lowAvgBatAvg - 27) * 0.28)) : 0;

  const topSRAdj = Math.round(clamp(-6, 4, (topAvgSR - 144) * 0.14)) + topBatAvgAdj;
  const midSRAdj = (midAvgSR >= 148 ? 3 : midAvgSR >= 139 ? 1 : midAvgSR < 128 ? -4 : 0) + midBatAvgAdj;
  const lowSRAdj = Math.round(clamp(-7, 6, (lowAvgSR - 142) * 0.20)) + lowBatAvgAdj;

  const lowRatings = lowSlots.map((p) =>
    ptUsedIdSet.has(p.id) ? Math.round(effScore(p, 'Lower Order') * 0.25) : effScore(p, 'Lower Order')
  );

  return {
    topSlots,
    midSlots,
    lowSlots,
    lowEvalPool,
    topRatings: topSlots.map((p) => effScore(p, 'Top Order')),
    midRatings: midSlots.map((p) => effScore(p, 'Middle Order')),
    lowRatings,
    ptLowUsed,
    ptLowUsedIds: Array.from(ptUsedIdSet),
    ptLowDepthBonus,
    ptBatDepthContributors: unusedPtBatters.slice(0, 2),
    topSRAdj,
    midSRAdj,
    lowSRAdj,
    topAvgSR: Math.round(topAvgSR * 10) / 10,
    midAvgSR: Math.round(midAvgSR * 10) / 10,
    lowAvgSR: Math.round(lowAvgSR * 10) / 10,
    topAvgBatAvg: Math.round(topAvgBatAvg * 10) / 10,
    midAvgBatAvg: Math.round(midAvgBatAvg * 10) / 10,
    lowAvgBatAvg: Math.round(lowAvgBatAvg * 10) / 10,
    topSynergy: topHasLR ? 3 : 0,
    midSynergy: midLowHasLR ? 3 : 0,
    topHasLR,
    midLowHasLR,
    lhbCount,
    rhbCount,
    naturalTopCount,
    naturalMidCount,
    naturalLowCount,
    pushedOutOfPosition,
    topCrowdingPenalty: naturalTopCount > 3 ? Math.min(8, (naturalTopCount - 3) * 4) : 0
  };
}

const isLeftArmStyle = (p) => /left-arm|slow left/i.test(p?.bowlingStyle || '');
const isRightArmStyle = (p) => Boolean(p?.bowlingStyle && p.bowlingStyle !== 'None' && !isLeftArmStyle(p));

function isFullPaceRole(p) {
  return p?.role === 'Bowler' || (p?.role === 'All-Rounder' && p?.bowlingType === 'Pace');
}

function isFullSpinRole(p) {
  return p?.role === 'Bowler' || (p?.role === 'All-Rounder' && p?.bowlingType === 'Spin');
}

function getBowlingStrikeRate(p) {
  const stored = Number(p?.stats?.bowlingStrikeRate || 0);
  if (stored > 0) return stored;
  const bowlSkill = Math.max(p?.ratings?.paceBowling || 0, p?.ratings?.spinBowling || 0);
  return computeBowlingStrikeRate({
    matches: p?.stats?.matches || 0,
    wickets: p?.stats?.wickets || 0,
    bowlingType: p?.bowlingType || 'None',
    role: p?.role || '',
    bowlSkill
  });
}

function isPPPacer(p) {
  return (p?.ratings?.paceBowling || 0) >= 78 &&
    ((p?.stats?.economy || 99) <= 8.15 || (/fast/i.test(p?.bowlingStyle || '') && isFullPaceRole(p)));
}

function isDeathPacer(p) {
  const bsr = getBowlingStrikeRate(p);
  return (isFullPaceRole(p) || (p?.ratings?.paceBowling || 0) >= 85) &&
    (((p?.ratings?.paceBowling || 0) >= 86 && (p?.stats?.economy || 99) <= 8.55) ||
      /death|yorker|slower/i.test(`${p?.primeNote || ''} ${p?.era || ''}`) ||
      ((p?.ratings?.paceBowling || 0) >= 82 && bsr > 0 && bsr <= 19.2 && (p?.stats?.economy || 99) <= 9.15) ||
      ((p?.ratings?.paceBowling || 0) >= 80 && (p?.stats?.wickets || 0) >= 80 && (p?.stats?.economy || 99) <= 8.75));
}

export function classifyPlayerCapabilities(player) {
  if (!player) {
    return {
      countsAsBatter: true,
      countsAsBowler: false,
      isPartTimeBowler: false,
      isPartTimeBatter: false,
      bestBowl: 0
    };
  }
  const batRating = player.ratings?.batting || 0;
  const lowRating = player.ratings?.lowerOrder || 0;
  const paceRating = player.ratings?.paceBowling || 0;
  const spinRating = player.ratings?.spinBowling || 0;
  const bestBowl = Math.max(paceRating, spinRating);
  const st = player.stats || {};
  const wkts = Number(st.wickets || 0);
  const runs = Number(st.runs || 0);
  const sr = Number(st.strikeRate || 0);

  const countsAsBatter =
    player.role === 'Batsman' ||
    player.role === 'Wicketkeeper' ||
    batRating >= 60 ||
    (player.role === 'All-Rounder' && lowRating >= 65);

  const minBowlSkill = player.role === 'All-Rounder' ? 60 : 65;
  const countsAsBowler = player.role === 'Bowler' || bestBowl >= minBowlSkill;

  const isPartTimeBowler =
    !countsAsBowler &&
    player.role !== 'Wicketkeeper' &&
    player.role !== 'Bowler' &&
    Boolean(player.bowlingType && player.bowlingType !== 'None') &&
    wkts >= 3 &&
    bestBowl >= 35;

  const isPartTimeBatter =
    !countsAsBatter &&
    countsAsBowler &&
    ((batRating >= 38 && lowRating >= 48) ||
      (batRating >= 35 && lowRating >= 45 && runs >= 180 && sr >= 110));

  return { countsAsBatter, countsAsBowler, isPartTimeBowler, isPartTimeBatter, bestBowl };
}

export function buildPlayerScoutingProfile(player) {
  if (!player) {
    return {
      displayRole: '',
      roleTag: '',
      specialtyTag: null,
      partTimerTag: null,
      countsAsBatter: true,
      countsAsBowler: false,
      isPartTimeBatter: false,
      isPartTimeBowler: false,
      scoutSpotlight: null
    };
  }
  const pos = player.battingPosition || 'Middle Order';
  const caps = classifyPlayerCapabilities(player);
  const { countsAsBatter, countsAsBowler, isPartTimeBowler, isPartTimeBatter } = caps;

  const showBowlProfile = countsAsBowler || isPartTimeBowler;
  const showBatProfile = countsAsBatter || isPartTimeBatter;

  const isPP = countsAsBowler && isPPPacer(player);
  const isDeath = countsAsBowler && isDeathPacer(player);
  const isLeftArm = isLeftArmStyle(player);
  const isWristSpin = /legbreak|googly|wrist|mystery/i.test(player.bowlingStyle || '');

  const paceSpecialty =
    isPP && isDeath
      ? 'PP & Death Specialist'
      : isPP
      ? 'Powerplay Specialist'
      : isDeath
      ? 'Death Overs Specialist'
      : 'Middle-Overs Pacer';

  const spinSpecialty = isLeftArm
    ? 'Left-Arm Spin Specialist'
    : isWristSpin
    ? 'Wrist / Mystery Spin'
    : 'Off-Spin Specialist';

  let displayRole = player.role;
  let roleTag = '';
  let specialtyTag = null;
  let partTimerTag = null;

  if (isPartTimeBowler) {
    displayRole = 'Batsman';
    partTimerTag = 'Part-Timer: Bowler';
    roleTag =
      pos === 'Top Order'
        ? 'Opening Batsman'
        : pos === 'Middle Order'
        ? 'Middle Order Batsman'
        : 'Lower Order Batsman';
  } else if (isPartTimeBatter) {
    displayRole = 'Bowler';
    partTimerTag = `Part-Timer: ${pos} Bat`;
    roleTag = player.bowlingType === 'Pace' ? paceSpecialty : spinSpecialty;
  } else if (player.role === 'Batsman' || player.role === 'Wicketkeeper') {
    displayRole = player.role;
    roleTag =
      pos === 'Top Order'
        ? 'Opening Batsman'
        : pos === 'Middle Order'
        ? 'Middle Order Batsman'
        : 'Lower Order Batsman';
  } else if (player.role === 'Bowler') {
    displayRole = 'Bowler';
    roleTag = player.bowlingType === 'Pace' ? paceSpecialty : spinSpecialty;
  } else {
    displayRole = 'All-Rounder';
    roleTag =
      pos === 'Top Order'
        ? 'Opening All-Rounder'
        : pos === 'Middle Order'
        ? 'Middle Order AR'
        : 'Lower Order AR';
    if (countsAsBowler) {
      specialtyTag = player.bowlingType === 'Pace' ? paceSpecialty : player.bowlingType === 'Spin' ? spinSpecialty : null;
    }
  }

  const rawNote = String(player.primeNote || '').trim();
  const noteParts = rawNote.split('•').map((s) => s.trim()).filter(Boolean);
  const eraBadge = noteParts[0] || player.era || 'IPL Prime';
  const headlineRecord = noteParts.slice(1).join(' • ') || rawNote || 'Proven IPL Match-Winner';

  const handPrefix = isLeftArm ? 'LH' : 'RH';
  const variationTags = [];
  if (player.isOverseas) variationTags.push('OS');
  if (showBatProfile) {
    variationTags.push(`${player.battingStyle === 'LHB' ? 'LHB' : 'RHB'}${isPartTimeBatter ? ' (PT)' : ''}`);
  }
  if (player.role === 'Wicketkeeper') variationTags.push('WK');
  if (showBowlProfile && player.bowlingType === 'Pace') {
    variationTags.push(`${handPrefix}.PACE${isPartTimeBowler ? ' (PT)' : ''}`);
  } else if (showBowlProfile && player.bowlingType === 'Spin') {
    const isOffOrOrtho = /offbreak|orthodox/i.test(player.bowlingStyle || '') && !/legbreak|googly|wrist|mystery/i.test(player.bowlingStyle || '');
    variationTags.push(`${handPrefix}.${isOffOrOrtho ? 'OS' : 'LS'}${isPartTimeBowler ? ' (PT)' : ''}`);
  }

  const st = player.stats || {};
  const bsr = getBowlingStrikeRate(player);
  const srcLabel = player.statSource === 'T20I' ? 'T20I' : 'IPL';
  let careerLine = `${st.matches || 0} ${srcLabel} Matches`;
  if (countsAsBowler && isPartTimeBatter) {
    careerLine += ` • ${st.wickets || 0} Wkts • ${Number(st.economy || 0).toFixed(2)} Econ • ${Number(st.runs || 0).toLocaleString('en-IN')} Runs (PT)`;
  } else if (countsAsBowler && !countsAsBatter) {
    careerLine += ` • ${st.wickets || 0} Wkts • ${Number(st.economy || 0).toFixed(2)} Econ${bsr > 0 ? ` • ${bsr.toFixed(1)} B.SR` : ''}`;
  } else if (countsAsBowler && countsAsBatter) {
    careerLine += ` • ${Number(st.runs || 0).toLocaleString('en-IN')} Runs • ${st.wickets || 0} Wkts${(st.wickets || 0) >= 20 && bsr > 0 ? ` (${bsr.toFixed(1)} B.SR)` : ''}`;
  } else if (isPartTimeBowler) {
    careerLine += ` • ${Number(st.runs || 0).toLocaleString('en-IN')} Runs @ ${Number(st.strikeRate || 0).toFixed(1)} SR • ${st.wickets || 0} Wkts (PT)`;
  } else {
    careerLine += ` • ${Number(st.runs || 0).toLocaleString('en-IN')} Runs @ ${Number(st.strikeRate || 0).toFixed(1)} SR`;
  }

  return {
    displayRole,
    roleTag,
    specialtyTag,
    partTimerTag,
    countsAsBatter,
    countsAsBowler,
    isPartTimeBatter,
    isPartTimeBowler,
    scoutSpotlight: {
      eraBadge,
      headlineRecord,
      variationTags,
      careerLine,
      interestingFact: getPlayerFunFact(player, { ...caps, displayRole })
    }
  };
}

function evaluateBowlingBlueprint(paceContributors, spinContributors, weightedTopN) {
  const isLeftArm = isLeftArmStyle;
  const isRightArm = isRightArmStyle;

  const qualifiesPace = (p) => classifyPlayerCapabilities(p).countsAsBowler && (p.ratings?.paceBowling || 0) >= 60;
  const qualifiesSpin = (p) => classifyPlayerCapabilities(p).countsAsBowler && (p.ratings?.spinBowling || 0) >= 60;
  const qualifiesPtPace = (p) => classifyPlayerCapabilities(p).isPartTimeBowler && p.bowlingType === 'Pace';
  const qualifiesPtSpin = (p) => classifyPlayerCapabilities(p).isPartTimeBowler && p.bowlingType === 'Spin';

  const pacers = paceContributors
    .filter(qualifiesPace)
    .sort((a, b) => (b.ratings?.paceBowling || 0) - (a.ratings?.paceBowling || 0));
  const spinners = spinContributors
    .filter(qualifiesSpin)
    .sort((a, b) => (b.ratings?.spinBowling || 0) - (a.ratings?.spinBowling || 0));
  const ptPacers = paceContributors
    .filter(qualifiesPtPace)
    .sort((a, b) => (b.ratings?.paceBowling || 0) - (a.ratings?.paceBowling || 0));
  const ptSpinners = spinContributors
    .filter(qualifiesPtSpin)
    .sort((a, b) => (b.ratings?.spinBowling || 0) - (a.ratings?.spinBowling || 0));

  // Union of PRIMARY bowlers across Playing XII (part-timers NEVER count toward the 5-bowler requirement)
  const byId = new Map();
  for (const p of [...paceContributors, ...spinContributors]) {
    if (!classifyPlayerCapabilities(p).countsAsBowler) continue;
    const best = Math.max(p.ratings?.paceBowling || 0, p.ratings?.spinBowling || 0);
    if (!byId.has(p.id) || best > byId.get(p.id).best) {
      byId.set(p.id, { best, player: p });
    }
  }
  const capableBowlers = Array.from(byId.values()).map((x) => x.player);
  const capableCount = capableBowlers.length;

  // Part-time bowlers union (50% over relief only after primary bowler accounting)
  const ptById = new Map();
  for (const p of [...ptPacers, ...ptSpinners]) {
    if (!ptById.has(p.id)) ptById.set(p.id, p);
  }
  const ptBowlers = Array.from(ptById.values());
  const ptBowlersCount = ptBowlers.length;
  const coveredOvers = Math.min(20, capableCount * 4);
  const partTimerOvers = Math.max(0, 20 - coveredOvers);
  const hasSixthOption = capableCount >= 6;

  const avgEconOf = (arr) => {
    const valid = arr.map((p) => Number(p.stats?.economy || 0)).filter((e) => e > 0 && e < 18);
    return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
  };
  const avgBsrOf = (arr) => {
    const valid = arr
      .filter((p) => (p.stats?.wickets || 0) >= 8)
      .map((p) => getBowlingStrikeRate(p))
      .filter((b) => b > 0 && b < 55);
    return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
  };
  const avgPaceEcon = avgEconOf(pacers);
  const avgSpinEcon = avgEconOf(spinners);
  const avgAllEcon = avgEconOf(capableBowlers);
  const avgPaceBsr = avgBsrOf(pacers);
  const avgSpinBsr = avgBsrOf(spinners);
  const avgAllBsr = avgBsrOf(capableBowlers);

  const paceEconAdj = avgPaceEcon > 0 ? (avgPaceEcon <= 7.4 ? 4 : avgPaceEcon <= 7.85 ? 2 : avgPaceEcon <= 8.35 ? 0 : avgPaceEcon <= 8.8 ? -3 : -6) : 0;
  const spinEconAdj = avgSpinEcon > 0 ? (avgSpinEcon <= 6.95 ? 4 : avgSpinEcon <= 7.45 ? 2 : avgSpinEcon <= 7.95 ? 0 : avgSpinEcon <= 8.4 ? -3 : -6) : 0;
  const allEconAdj = avgAllEcon > 0 ? (avgAllEcon <= 7.45 ? 4 : avgAllEcon <= 7.85 ? 2 : avgAllEcon <= 8.25 ? 0 : avgAllEcon <= 8.65 ? -3 : -6) : 0;

  // Bowling strike rate (wicket-taking rate) rewarded nearly equally alongside economy
  const paceBsrAdj = avgPaceBsr > 0 ? (avgPaceBsr <= 17.8 ? 5 : avgPaceBsr <= 19.6 ? 3 : avgPaceBsr <= 22.0 ? 1 : avgPaceBsr <= 24.8 ? 0 : avgPaceBsr <= 28.0 ? -3 : -6) : 0;
  const spinBsrAdj = avgSpinBsr > 0 ? (avgSpinBsr <= 18.8 ? 5 : avgSpinBsr <= 21.0 ? 3 : avgSpinBsr <= 23.6 ? 1 : avgSpinBsr <= 26.5 ? 0 : avgSpinBsr <= 30.0 ? -3 : -6) : 0;
  const allBsrAdj = avgAllBsr > 0 ? (avgAllBsr <= 19.2 ? 4 : avgAllBsr <= 21.8 ? 2 : avgAllBsr <= 24.5 ? 0 : avgAllBsr <= 28.0 ? -2 : -5) : 0;

  // Powerplay & Death phase pace evaluation (significant impact on paceBowling)
  const ppPacersCount = pacers.filter(isPPPacer).length;
  const deathPacersCount = pacers.filter(isDeathPacer).length;
  const ppAdjustment = ppPacersCount >= 2 ? 5 : ppPacersCount === 1 ? 1 : pacers.length > 0 ? -8 : 0;
  const deathAdjustment = deathPacersCount >= 2 ? 6 : deathPacersCount === 1 ? 2 : pacers.length > 0 ? -9 : 0;

  // L/R bowling arm variety treats BOTH full bowlers & Part-Timer: Bowler equally (1/1)
  const allPaceArmPool = [...pacers, ...ptPacers];
  const allSpinArmPool = [...spinners, ...ptSpinners];
  const paceHasLR = allPaceArmPool.some(isLeftArm) && allPaceArmPool.some(isRightArm);
  const paceArmBonus = paceHasLR && pacers.length > 0 ? 5 : 0;
  const paceShortagePenalty = pacers.length === 1 ? -14 : pacers.length === 0 ? -25 : 0;
  const paceOversDeficitPenalty = partTimerOvers > 0 && pacers.length <= 2 ? -Math.min(6, partTimerOvers / 2) : 0;

  // Spin unit checks (L/R arm counts full + part-timer 1/1)
  const leadSpinControl = spinners.some((p) => {
    const bsr = getBowlingStrikeRate(p);
    return (p.ratings?.spinBowling || 0) >= 86 && (((p.stats?.economy || 99) <= 7.85 && (bsr === 0 || bsr <= 24.5)) || (bsr > 0 && bsr <= 19.5 && (p.stats?.economy || 99) <= 8.2));
  }) ? 3 : 0;
  const spinHasLR = allSpinArmPool.some(isLeftArm) && allSpinArmPool.some(isRightArm);
  const spinArmBonus = spinHasLR && spinners.length > 0 ? 5 : 0;
  const hasWristOrMystery = spinners.some((p) => /legbreak|wrist|mystery|googly/i.test(p.bowlingStyle || ''));
  const hasFingerOrOrtho = spinners.some((p) => /offbreak|orthodox/i.test(p.bowlingStyle || ''));
  const spinStyleBonus = hasWristOrMystery && hasFingerOrOrtho ? 3 : 0;
  const spinQuotaBonus = spinners.length >= 2 ? 2 : spinners.length === 1 ? -8 : 0;
  const spinOversPenalty = partTimerOvers > 0 && spinners.length <= 1 ? -4 : 0;

  // Shared 25%-weight part-timer unit contribution
  const scorePartTimeUnit = ({ mainList, ptList, slotWeights, scaleFactor, skillKey, hasLR, hasStyleBonus, isSpinUnit }) => {
    if (!ptList || ptList.length === 0) {
      return { totalAdj: 0, unitPtAdj: 0, styleQuarterBonus: 0, details: [] };
    }
    let unitPtAdj = 0;
    const details = [];
    let idx = 0;

    for (let slot = mainList.length; slot < slotWeights.length && idx < ptList.length; slot++, idx++) {
      const pt = ptList[idx];
      const skill = pt.ratings?.[skillKey] || 0;
      const econ = Number(pt.stats?.economy || 0);
      const baseSlotPts = Math.round(skill * 0.25 * slotWeights[slot] * scaleFactor);
      const econEdge = econ > 0 ? (econ <= 7.6 ? 1 : econ >= 9.7 && capableCount < 5 ? -1 : 0) : 0;
      const pts = Math.max(1, baseSlotPts + econEdge);
      unitPtAdj += pts;
      details.push(`${pt.name} (${skill}, ${econ > 0 ? econ.toFixed(2) + ' Econ' : '-'}, 25% fill +${pts})`);
    }

    let depthPts = 0;
    for (let k = idx; k < Math.min(ptList.length, idx + 2); k++) {
      const pt = ptList[k];
      const skill = pt.ratings?.[skillKey] || 0;
      const econ = Number(pt.stats?.economy || 0);
      let pts = 0;
      if (econ > 0 && econ <= 8.2) pts = 1;
      else if (skill >= 48 && econ > 0 && econ <= 9.0) pts = 1;
      else if (econ >= 9.7 && capableCount < 5) pts = -1;
      depthPts += pts;
      if (pts !== 0) {
        details.push(`${pt.name} (${skill}, ${econ.toFixed(2)} Econ, 25% depth ${pts > 0 ? '+' : ''}${pts})`);
      }
    }
    unitPtAdj += Math.max(-1, Math.min(1, depthPts));

    let styleQuarterBonus = 0;
    if (isSpinUnit && !hasStyleBonus && mainList.length > 0) {
      const ptHasWrist = ptList.some((p) => /legbreak|wrist|mystery|googly/i.test(p.bowlingStyle || ''));
      const ptHasFinger = ptList.some((p) => /offbreak|orthodox/i.test(p.bowlingStyle || ''));
      if ((hasWristOrMystery && ptHasFinger) || (hasFingerOrOrtho && ptHasWrist)) {
        styleQuarterBonus = 1;
      }
    }
    if (styleQuarterBonus > 0) details.push('25% Wrist+Finger spin variety (+1)');

    return {
      totalAdj: unitPtAdj + styleQuarterBonus,
      unitPtAdj,
      styleQuarterBonus,
      details
    };
  };

  const pacePt = scorePartTimeUnit({
    mainList: pacers,
    ptList: ptPacers,
    slotWeights: [0.45, 0.33, 0.22],
    scaleFactor: 0.82,
    skillKey: 'paceBowling',
    hasLR: paceHasLR,
    hasStyleBonus: true,
    isSpinUnit: false
  });
  const spinPt = scorePartTimeUnit({
    mainList: spinners,
    ptList: ptSpinners,
    slotWeights: [0.58, 0.42],
    scaleFactor: 0.84,
    skillKey: 'spinBowling',
    hasLR: spinHasLR,
    hasStyleBonus: spinStyleBonus > 0,
    isSpinUnit: true
  });

  const rawPaceBase = weightedTopN(pacers.map((p) => p.ratings?.paceBowling || 0), [0.45, 0.33, 0.22]);
  const paceBowling = pacers.length === 0
    ? (ptPacers.length > 0 ? Math.max(4, Math.min(20, pacePt.totalAdj)) : 0)
    : Math.max(15, Math.min(100, Math.round(rawPaceBase * 0.82 + ppAdjustment + deathAdjustment + paceArmBonus + paceEconAdj + paceBsrAdj + paceShortagePenalty + paceOversDeficitPenalty + pacePt.totalAdj)));

  const rawSpinBase = weightedTopN(spinners.map((p) => p.ratings?.spinBowling || 0), [0.58, 0.42]);
  const spinBowling = spinners.length === 0
    ? (ptSpinners.length > 0 ? Math.max(4, Math.min(20, spinPt.totalAdj)) : 0)
    : Math.max(15, Math.min(100, Math.round(rawSpinBase * 0.84 + leadSpinControl + spinArmBonus + spinEconAdj + spinBsrAdj + spinStyleBonus + spinQuotaBonus + spinOversPenalty + spinPt.totalAdj)));

  // Overcrowding / imbalance check across the 20-over mix
  const tooMuchPace = pacers.length >= 4 && spinners.length <= 1;
  const tooMuchSpin = spinners.length >= 4 && pacers.length <= 1;

  return {
    paceBowling,
    spinBowling,
    pacers,
    spinners,
    ptPacers,
    ptSpinners,
    pacePt,
    spinPt,
    nonQualifyingPace: paceContributors.filter((p) => p.bowlingType === 'Pace' && !qualifiesPace(p) && !qualifiesPtPace(p)),
    nonQualifyingSpin: spinContributors.filter((p) => p.bowlingType === 'Spin' && !qualifiesSpin(p) && !qualifiesPtSpin(p)),
    pacersCount: pacers.length,
    spinnersCount: spinners.length,
    capableCount,
    ptBowlersCount,
    coveredOvers,
    partTimerOvers,
    hasSixthOption,
    ppPacersCount,
    deathPacersCount,
    paceHasLR,
    spinHasLR,
    rawPaceBase,
    rawSpinBase,
    ppAdjustment,
    deathAdjustment,
    paceArmBonus,
    spinArmBonus,
    paceEconAdj,
    paceBsrAdj,
    spinEconAdj,
    spinBsrAdj,
    paceShortagePenalty,
    paceOversDeficitPenalty,
    leadSpinControl,
    hasWristOrMystery,
    hasFingerOrOrtho,
    spinStyleBonus,
    spinQuotaBonus,
    spinOversPenalty,
    tooMuchPace,
    tooMuchSpin,
    avgPaceEcon: Math.round(avgPaceEcon * 100) / 100,
    avgSpinEcon: Math.round(avgSpinEcon * 100) / 100,
    avgAllEcon: Math.round(avgAllEcon * 100) / 100,
    avgPaceStrikeRate: Math.round(avgPaceBsr * 10) / 10,
    avgSpinStrikeRate: Math.round(avgSpinBsr * 10) / 10,
    avgAllStrikeRate: Math.round(avgAllBsr * 10) / 10,
    allEconAdj,
    allBsrAdj
  };
}

export function scoreSingleTeam(team, options = { includeBreakdowns: true }) {
  const includeBreakdowns = options?.includeBreakdowns !== false;
  const squad = (team.squad || []).map(hydrateSquadEntry).filter(Boolean);
  if (team.quit || squad.length < MAX_SQUAD_SIZE) {
    return {
      teamId: team.id,
      teamName: team.name,
      badge: team.theme.badge,
      color: team.theme.color,
      squadCount: squad.length,
      overseasCount: team.overseasCount,
      remainingPurse: team.purse,
      disqualified: true,
      avgOverall: 0,
      roles: { captain: null, wicketkeeper: null, impactPlayer: null },
      scores: {
        topOrderBatting: 0, middleOrderBatting: 0, lowerOrderBatting: 0,
        paceBowling: 0, spinBowling: 0, lrCombination: 0,
        overallBalance: 0, captaincy: 0, wicketkeeping: 0, impactPlayer: 0, fieldingQuality: 0
      },
      scoreBreakdowns: null,
      totalScore: 0,
      averageScore: 0,
      verdict: team.quit
        ? 'QUIT - Left the auction early.'
        : `DISQUALIFIED - Incomplete squad (${squad.length}/${MAX_SQUAD_SIZE} players drafted; full 12 required).`
    };
  }

  // Direct weighted summation of unreduced player skill ratings (missing required slots count as 0)
  const weightedTopN = (arr, weights) => {
    const sorted = [...arr].sort((a, b) => b - a);
    let total = 0;
    for (let i = 0; i < weights.length; i++) {
      total += (sorted[i] ?? 0) * weights[i];
    }
    return Math.round(total);
  };

  const captain = squad.find((p) => p.id === team.roles.captainId) || squad[0];
  const keeper = squad.find((p) => p.id === team.roles.wicketkeeperId) || squad[0];
  const impactPl = squad.find((p) => p.id === team.roles.impactPlayerId) || squad[0];

  // Separate Playing XI and route Impact Player strictly into their matching skill units (full or 50% part-time)
  const playingXI = squad.filter((p) => p.id !== impactPl.id);
  const impCaps = classifyPlayerCapabilities(impactPl);
  const impBat = impCaps.countsAsBatter;
  const impPtBat = impCaps.isPartTimeBatter;
  const impFullBowl = impCaps.countsAsBowler;
  const impPtBowl = impCaps.isPartTimeBowler;
  const impPace = (impFullBowl || impPtBowl) && impactPl.bowlingType === 'Pace';
  const impSpin = (impFullBowl || impPtBowl) && impactPl.bowlingType === 'Spin';

  const xiBatters = playingXI.filter((p) => classifyPlayerCapabilities(p).countsAsBatter);
  const xiPtBatters = playingXI.filter((p) => classifyPlayerCapabilities(p).isPartTimeBatter);
  const xiPaceContributors = playingXI.filter((p) => {
    const c = classifyPlayerCapabilities(p);
    return (c.countsAsBowler || c.isPartTimeBowler) && p.bowlingType === 'Pace';
  });
  const xiSpinContributors = playingXI.filter((p) => {
    const c = classifyPlayerCapabilities(p);
    return (c.countsAsBowler || c.isPartTimeBowler) && p.bowlingType === 'Spin';
  });

  const battingContributors = impBat ? [...xiBatters, impactPl] : xiBatters;
  const partTimeBatters = impPtBat ? [...xiPtBatters, impactPl] : xiPtBatters;
  const paceContributors = impPace ? [...xiPaceContributors, impactPl] : xiPaceContributors;
  const spinContributors = impSpin ? [...xiSpinContributors, impactPl] : xiSpinContributors;

  const batFit = assignBattingSlots(battingContributors, partTimeBatters);
  const bowlFit = evaluateBowlingBlueprint(paceContributors, spinContributors, weightedTopN);

  const topOrderBatting = Math.max(
    10,
    Math.min(100, weightedTopN(batFit.topRatings, [0.4, 0.32, 0.28]) + batFit.topSynergy + batFit.topSRAdj - (batFit.naturalTopCount > 3 ? 2 : 0))
  );
  const middleOrderBatting = Math.max(
    10,
    Math.min(100, weightedTopN(batFit.midRatings, [0.4, 0.32, 0.28]) + batFit.midSynergy + batFit.midSRAdj - (batFit.naturalMidCount === 0 ? 4 : 0))
  );
  const lowerOrderBatting = Math.max(
    10,
    Math.min(100, weightedTopN(batFit.lowRatings, [0.4, 0.32, 0.28]) + batFit.lowSRAdj + batFit.ptLowDepthBonus - (batFit.naturalLowCount === 0 ? 4 : 0))
  );

  const paceBowling = bowlFit.paceBowling;
  const spinBowling = bowlFit.spinBowling;

  // Deep L/R combo: 50 pts for Batting LHB/RHB across zones + 50 pts for Bowling Left/Right arm within Pace & Spin
  const batComboMin = Math.min(batFit.lhbCount, batFit.rhbCount);
  let batComboPts = batComboMin >= 3 ? 42 : batComboMin === 2 ? 34 : batComboMin === 1 ? 22 : 8;
  if (batFit.topHasLR) batComboPts += 4;
  if (batFit.midLowHasLR) batComboPts += 4;
  batComboPts = Math.min(50, batComboPts);

  // L/R Combo counts BOTH full-timers & part-timers equally (1/1) for batting & bowling hand balance
  const paceArmPts = bowlFit.paceHasLR ? 25 : (bowlFit.pacersCount + bowlFit.ptPacers.length) > 0 ? 10 : 0;
  const spinArmPts = bowlFit.spinHasLR ? 25 : (bowlFit.spinnersCount + bowlFit.ptSpinners.length) > 0 ? 10 : 0;
  const lrCombination = Math.min(100, batComboPts + paceArmPts + spinArmPts);

  // 20-Over Team Balance (100 pts max): strictly primary bowlers & full batting positional structure
  const oversScore = (bowlFit.coveredOvers / 20) * 17 + (bowlFit.hasSixthOption ? 3 : 0);
  const mixScore =
    bowlFit.pacersCount >= 2 && bowlFit.spinnersCount >= 2
      ? 10
      : bowlFit.pacersCount >= 1 && bowlFit.spinnersCount >= 1
      ? 4
      : 0;
  const phaseCoveragePenalty =
    (bowlFit.ppPacersCount === 0 ? 3 : 0) +
    (bowlFit.deathPacersCount === 0 ? 4 : 0);
  const crowdingTax = batFit.naturalTopCount > 3 ? Math.min(12, (batFit.naturalTopCount - 3) * 6) : 0;
  const missingZonePenalty = (batFit.naturalMidCount === 0 ? 5 : 0) + (batFit.naturalLowCount === 0 ? 5 : 0);
  const positionCoverageScore =
    (batFit.naturalTopCount >= 2 ? 6 : 3) +
    (batFit.naturalMidCount >= 2 ? 6 : batFit.naturalMidCount === 1 ? 3 : 0) +
    (batFit.naturalLowCount >= 2 ? 6 : batFit.naturalLowCount === 1 ? 3 : 0) -
    crowdingTax -
    missingZonePenalty -
    phaseCoveragePenalty -
    (bowlFit.tooMuchPace || bowlFit.tooMuchSpin ? 6 : 0);

  const batAvgUnit = ((topOrderBatting + middleOrderBatting + lowerOrderBatting) / 3) * 0.24;
  const bowlAvgUnit = (paceBowling * 0.1) + (spinBowling * 0.08);
  const wkUnitSkill = (keeper?.ratings?.wicketkeeping || 0) * 0.05;
  const lrBonus = lrCombination * 0.05;
  const overallBalance = Math.max(
    12,
    Math.min(100, Math.round(oversScore + mixScore + positionCoverageScore + bowlFit.allEconAdj + bowlFit.allBsrAdj + batAvgUnit + bowlAvgUnit + wkUnitSkill + lrBonus))
  );

  const captaincy = Math.min(100, Math.round(captain.ratings.captaincy || 0));
  const wicketkeeping = Math.min(100, Math.round(keeper.ratings.wicketkeeping || 0));

  // Context-aware Impact Player valuation across 1st Innings Batting, 2nd Innings Bowling, and Fielding Usage
  const xiBowlCount = playingXI.filter((p) => classifyPlayerCapabilities(p).countsAsBowler).length;
  const xiTopCount = playingXI.filter((p) => p.battingPosition === 'Top Order' && (p.ratings?.batting || 0) >= 65).length;
  const impBestBowl = Math.max(impactPl.ratings?.paceBowling || 0, impactPl.ratings?.spinBowling || 0);
  const impBatSkill = impactPl.ratings?.batting || 0;
  const impSR = Number(impactPl.stats?.strikeRate || 0);
  const impBsr = getBowlingStrikeRate(impactPl);
  const impBowlBsrEdge = impFullBowl && impBsr > 0
    ? (impBsr <= 18.8 ? 3 : impBsr <= 21.5 ? 2 : impBsr >= 29.0 ? -2 : 0)
    : 0;
  const impRescuesOvers = impFullBowl && xiBowlCount < 5;
  const impIsDualInnings = impBat && impFullBowl && impBestBowl >= 68 && impBatSkill >= 68;
  const impIsPureBatSub = impBat && !impFullBowl && !impPtBowl;
  const impPtBowlEdge = impBat && impPtBowl ? 1 : 0;
  const impPtBatEdge = impFullBowl && impPtBat ? 1 : 0;

  let impactScoreRaw = (impactPl.ratings?.impact || 0) * 0.56;
  let impactUsageNote = '';
  if (impIsDualInnings) {
    impactScoreRaw += impBatSkill * 0.2 + impBestBowl * 0.2 + 7 + impBowlBsrEdge + ((impactPl.ratings?.fielding || 0) >= 82 ? 3 : 0);
    impactUsageNote = `2-Innings All-Round Impact (${impactPl.name}) lifted batting, bowling strike power, & on-field agility`;
  } else if (impBat && !impFullBowl) {
    const redundantTopPen = impactPl.battingPosition === 'Top Order' && xiTopCount >= 3 ? -8 : 0;
    const srEdge = Math.round(Math.max(-5, Math.min(7, (impSR - 138) * 0.16)));
    const missingBowlPen = xiBowlCount < 5 ? -10 : 0;
    impactScoreRaw += impBatSkill * 0.4 + srEdge + redundantTopPen + missingBowlPen + impPtBowlEdge;
    impactUsageNote = missingBowlPen < 0
      ? `Batting-only sub (${impactPl.name}) left the Playing XI short of 5 frontline bowlers (2nd-innings gap)`
      : redundantTopPen < 0
      ? `Batting sub (${impactPl.name}) doubled up on an already full Top Order instead of filling finisher/bowling needs`
      : impPtBowl
      ? `Batting Sub (${impactPl.name}) maximized power & chipped in 25% part-time bowling option`
      : `1st-Innings Batting Sub (${impactPl.name}) maximized finishing power while sitting out the fielding innings`;
  } else if (impFullBowl) {
    const bowlPhaseEdge = (isPPPacer(impactPl) || isDeathPacer(impactPl) || isLeftArmStyle(impactPl)) ? 4 : 0;
    const fieldAdj = (impactPl.ratings?.fielding || 0) >= 80 ? 2 : (impactPl.ratings?.fielding || 0) < 62 ? -2 : 0;
    impactScoreRaw += impBestBowl * 0.36 + (impRescuesOvers ? 10 : 3) + bowlPhaseEdge + impBowlBsrEdge + fieldAdj + impPtBatEdge;
    impactUsageNote = impRescuesOvers
      ? `2nd-Innings Bowling Sub (${impactPl.name}) completed the 20-over attack & fielded cleanly`
      : impPtBat
      ? `2nd-Innings Bowling Sub (${impactPl.name}) added specialist overs + 25% lower-order bat depth`
      : `2nd-Innings Bowling Sub (${impactPl.name}) added specialist overs & fielding depth`;
  } else {
    impactScoreRaw += Math.max(impBatSkill, impBestBowl) * 0.25 - 6;
    impactUsageNote = `${impactPl.name} offered limited specialist uplift in the 12th-man Impact slot`;
  }
  const impactPlayer = Math.max(20, Math.min(100, Math.round(impactScoreRaw)));

  // Active 11 Fielders: Pure batting sub sits out defense, while bowling/AR sub fields across 20 overs
  const fieldingPool = impIsPureBatSub
    ? playingXI
    : [...playingXI, impactPl]
        .sort((a, b) => ((b.id === keeper?.id ? 120 : b.ratings?.fielding || 0) - (a.id === keeper?.id ? 120 : a.ratings?.fielding || 0)))
        .slice(0, 11);

  const squadFieldSum = fieldingPool.reduce((sum, p) => {
    const playerField =
      p.id === keeper?.id
        ? Math.max(p.ratings.fielding || 0, Math.round(((p.ratings.fielding || 0) + (p.ratings.wicketkeeping || 0)) / 2))
        : (p.ratings.fielding || 0);
    return sum + playerField;
  }, 0);
  const fieldingQuality = Math.min(100, Math.round(squadFieldSum / Math.max(11, fieldingPool.length)));

  const chem = evaluateCaptainChemistry(captain, squad);
  const applyChem = (key, raw, minFloor = 10) =>
    Math.max(minFloor, Math.min(100, raw + (chem.deltas[key] || 0)));

  const scores = {
    topOrderBatting: applyChem('topOrderBatting', topOrderBatting),
    middleOrderBatting: applyChem('middleOrderBatting', middleOrderBatting),
    lowerOrderBatting: applyChem('lowerOrderBatting', lowerOrderBatting),
    paceBowling: applyChem('paceBowling', paceBowling, 0),
    spinBowling: applyChem('spinBowling', spinBowling, 0),
    lrCombination,
    overallBalance: applyChem('overallBalance', overallBalance, 12),
    captaincy,
    wicketkeeping: applyChem('wicketkeeping', wicketkeeping),
    impactPlayer: applyChem('impactPlayer', impactPlayer, 20),
    fieldingQuality: applyChem('fieldingQuality', fieldingQuality)
  };

  const rawTotalScore = Object.values(scores).reduce((sum, val) => sum + val, 0);
  const capableBowlersCount = bowlFit.capableCount;
  const penaltyPts = capableBowlersCount < 5 ? -100 : 0;
  const totalScore = Math.max(0, rawTotalScore + penaltyPts);
  const averageScore = Number((totalScore / 11).toFixed(1));
  const avgOverall = Math.round(squad.reduce((sum, p) => sum + p.ratings.overall, 0) / squad.length);

  const entries = [
    ['Top Order', scores.topOrderBatting], ['Middle Order', scores.middleOrderBatting], ['Lower Order', scores.lowerOrderBatting],
    ['Pace Attack', scores.paceBowling], ['Spin Attack', scores.spinBowling],
    ['L/R Combo', scores.lrCombination], ['Balance', scores.overallBalance], ['Captaincy', scores.captaincy],
    ['Wicketkeeping', scores.wicketkeeping], ['Impact Sub', scores.impactPlayer], ['Fielding', scores.fieldingQuality]
  ].sort((a, b) => b[1] - a[1]);

  let scoreBreakdowns = null;
  if (includeBreakdowns) {
    const signedPts = (n) => {
      const v = Number(n || 0);
      return v > 0 ? `+${v}` : `${v}`;
    };
    const chemFor = (key) => (chem.deltas[key] || 0);
    const chemEffectsFor = (key) =>
      (chem.effects || [])
        .map((ef) => {
          const hit = ef.adjustments.find((a) => a.key === key);
          return hit ? `${ef.playerName} (${hit.pts >= 0 ? '+' : ''}${hit.pts})` : null;
        })
        .filter(Boolean);

    const buildBatZoneBreakdown = (key, label, zoneName, slots, ratings, srAdj, synergy, avgSR, avgBatAvg, naturalCnt, missOrCrowdPenalty, missOrCrowdLabel) => {
      const basePts = weightedTopN(ratings, [0.4, 0.32, 0.28]);
      const chemDelta = chemFor(key);
      const chemList = chemEffectsFor(key);
      const forced = slots.filter((s) => s.battingPosition !== zoneName);
      const ptLowSet = new Set(zoneName === 'Lower Order' ? (batFit.ptLowUsedIds || []) : []);
      const namesList = slots.map((s, i) => `${s.name} (${ratings[i] ?? 0}${ptLowSet.has(s.id) ? ', 25% PT bat' : s.battingPosition !== zoneName ? ', out-of-pos' : ''})`).join(', ');
      const rows = [
        { label: 'Top 3 Slotted Unit (40% / 32% / 28%)', value: `${basePts}`, detail: namesList || 'No qualified batters slotted' },
        { label: 'Tempo & Average (SR + AVG)', value: signedPts(srAdj), detail: `Unit Avg ${avgSR || '-'} SR, ${avgBatAvg || '-'} AVG` }
      ];
      if (zoneName === 'Lower Order' && batFit.ptLowDepthBonus > 0) {
        rows.push({
          label: 'Part-Time Tail Batting Depth (25%)',
          value: signedPts(batFit.ptLowDepthBonus),
          detail: (batFit.ptBatDepthContributors || []).map((x) => `${x.name} (${x.stats?.runs || 0}R @ ${x.stats?.strikeRate || 0} SR)`).join(', ')
        });
      }
      if (synergy !== null) {
        rows.push({
          label: zoneName === 'Top Order' ? 'Top-Order LHB/RHB Combo' : 'Mid/Lower LHB/RHB Combo',
          value: signedPts(synergy),
          detail: synergy > 0 ? 'Both LHB and RHB present' : 'Single batting hand only (misses +3)'
        });
      }
      if (missOrCrowdPenalty !== 0) {
        rows.push({ label: missOrCrowdLabel, value: `-${Math.abs(missOrCrowdPenalty)}`, detail: `Natural ${zoneName} batters in XII: ${naturalCnt}` });
      }
      if (chemDelta !== 0) {
        rows.push({ label: `Captain Chemistry (${captain.name})`, value: signedPts(chemDelta), detail: chemList.join(', ') });
      }
      let summary = `Scored ${scores[key]}/100 from ${namesList || 'no batters'}, averaging ${avgSR || '-'} SR and ${avgBatAvg || '-'} AVG.`;
      let tip = '';
      if (forced.length > 0) {
        tip = `${forced.map((x) => `${x.name} (${x.battingPosition})`).join(', ')} had to fill out-of-position here (fit penalty applied). Dedicated ${zoneName} specialists lift this sharply.`;
      } else if (synergy === 0 && (zoneName === 'Top Order' || zoneName === 'Middle Order')) {
        tip = `Adding a ${batFit.lhbCount <= batFit.rhbCount ? 'left-handed' : 'right-handed'} batter in this zone adds +3 L/R synergy points.`;
      } else if (scores[key] >= 90) {
        tip = `Elite ${label} unit with strong natural positional fit, tempo, and average.`;
      } else {
        tip = `Higher career average and strike rate ${zoneName.toLowerCase()} batters directly boost the weighted unit score.`;
      }
      return { summary, rows, tip };
    };

    // Pace breakdown
    const paceBaseWeighted = Math.round(bowlFit.rawPaceBase * 0.82);
    const paceChem = chemFor('paceBowling');
    const paceListStr = bowlFit.pacers.map((p) => `${p.name} (${p.ratings.paceBowling}, ${Number(p.stats.economy || 0).toFixed(2)} Econ, ${getBowlingStrikeRate(p)} B.SR)`).join(', ');
    const paceRows = bowlFit.pacers.length === 0
      ? [{ label: 'Qualifying Pacers', value: '0', detail: 'No frontline pacers (>=65 Bowler or >=60 Pace All-Rounder) drafted' }]
      : [
          { label: 'Top 3 Pacers Base (45% / 33% / 22% x 0.82)', value: `${paceBaseWeighted}`, detail: paceListStr },
          { label: 'Powerplay Specialists', value: signedPts(bowlFit.ppAdjustment), detail: `${bowlFit.ppPacersCount} Powerplay pacer${bowlFit.ppPacersCount === 1 ? '' : 's'} (2+ gives +5, 0 gives -8)` },
          { label: 'Death-Overs Specialists', value: signedPts(bowlFit.deathAdjustment), detail: `${bowlFit.deathPacersCount} Death pacer${bowlFit.deathPacersCount === 1 ? '' : 's'} (2+ gives +6, 0 gives -9)` },
          { label: 'Left/Right-Arm Pace Combo', value: signedPts(bowlFit.paceArmBonus), detail: bowlFit.paceHasLR ? 'Left-arm + Right-arm pacers present (+5)' : 'Single-arm pace attack only (misses +5)' },
          { label: 'Avg Pace Economy', value: signedPts(bowlFit.paceEconAdj), detail: `${bowlFit.avgPaceEcon} avg economy (<=7.40 +4, <=7.85 +2, >8.35 penalty)` },
          { label: 'Avg Pace Strike Rate', value: signedPts(bowlFit.paceBsrAdj), detail: `${bowlFit.avgPaceStrikeRate || '-'} avg B.SR (<=17.8 +5, <=19.6 +3, <=22.0 +1)` }
        ];
    if (bowlFit.ptPacers.length > 0 && bowlFit.pacePt.totalAdj !== 0) {
      paceRows.push({
        label: 'Part-Time Pace Support (25% Effect)',
        value: signedPts(bowlFit.pacePt.totalAdj),
        detail: bowlFit.pacePt.details.join('; ') || `${bowlFit.ptPacers.map((p) => p.name).join(', ')} (excluded from primary 5-bowler quota)`
      });
    }
    if (bowlFit.paceShortagePenalty + bowlFit.paceOversDeficitPenalty !== 0) {
      paceRows.push({
        label: 'Pacer Shortage / Over Deficit',
        value: `${bowlFit.paceShortagePenalty + bowlFit.paceOversDeficitPenalty}`,
        detail: `${bowlFit.pacersCount} qualifying pacer(s)`
      });
    }
    if (paceChem !== 0) {
      paceRows.push({ label: `Captain Chemistry (${captain.name})`, value: signedPts(paceChem), detail: chemEffectsFor('paceBowling').join(', ') });
    }
    const paceNonQNote = bowlFit.ptPacers.length > 0
      ? `${bowlFit.ptPacers.map((x) => `${x.name} (${x.ratings.paceBowling})`).join(', ')} contributed as Part-Time Bowler(s) at 25% effect (excluded from primary 5-bowler quota). `
      : bowlFit.nonQualifyingPace.length > 0
      ? `${bowlFit.nonQualifyingPace.map((x) => `${x.name} (${x.ratings.paceBowling})`).join(', ')} did not meet pace bowler/part-timer thresholds. `
      : '';
    const paceTipParts = [];
    if (bowlFit.ppPacersCount < 2) paceTipParts.push('more Powerplay strike bowlers');
    if (bowlFit.deathPacersCount < 2) paceTipParts.push('specialist Death yorker bowlers');
    if (!bowlFit.paceHasLR) paceTipParts.push('a Left-Arm pacer (+5 bonus)');
    if (bowlFit.pacersCount > 3) paceTipParts.push('note: only your top 3 pacers form the base (extra pacers only affect averages)');
    const paceBreakdown = {
      summary: bowlFit.pacersCount === 0
        ? 'No qualifying pacers in your Playing XII.'
        : `Scored ${scores.paceBowling}/100 across ${bowlFit.pacersCount} qualifying pacer${bowlFit.pacersCount > 1 ? 's' : ''} (${bowlFit.avgPaceEcon} Econ, ${bowlFit.avgPaceStrikeRate || '-'} B.SR).`,
      rows: paceRows,
      tip: `${paceNonQNote}${paceTipParts.length > 0 ? `To push Pace higher: target ${paceTipParts.join(', ')}.` : 'Well-rounded Powerplay, Death, and L/R pace unit.'}`.trim()
    };

    // Spin breakdown
    const spinBaseWeighted = Math.round(bowlFit.rawSpinBase * 0.84);
    const spinChem = chemFor('spinBowling');
    const spinListStr = bowlFit.spinners.map((p) => `${p.name} (${p.ratings.spinBowling}, ${Number(p.stats.economy || 0).toFixed(2)} Econ, ${getBowlingStrikeRate(p)} B.SR)`).join(', ');
    const styleDetail = bowlFit.hasWristOrMystery && bowlFit.hasFingerOrOrtho
      ? 'Wrist/Mystery spin paired with Off-spin/LA Orthodox (+3)'
      : bowlFit.hasWristOrMystery
      ? 'All wrist/leg-spinners - missing an off-spinner or LA orthodox for +3'
      : bowlFit.hasFingerOrOrtho
      ? 'All finger/orthodox spinners - missing a wrist/leg-spinner for +3'
      : 'No spin style variety bonus';
    const spinRows = bowlFit.spinnersCount === 0
      ? [{ label: 'Qualifying Spinners', value: '0', detail: 'No frontline spinners (>=65 Bowler or >=60 Spin All-Rounder) drafted' }]
      : [
          { label: 'Top 2 Spinners Base (58% / 42% x 0.84)', value: `${spinBaseWeighted}`, detail: spinListStr + (bowlFit.spinnersCount > 2 ? ' (3rd+ spinner does not lift base)' : '') },
          { label: 'Lead Spinner Control', value: signedPts(bowlFit.leadSpinControl), detail: bowlFit.leadSpinControl > 0 ? 'Lead spinner >=86 met elite control/strike mark (+3)' : 'Requires top spinner >=86 with strong econ/B.SR (+3)' },
          { label: 'Left/Right-Arm Spin Variety', value: signedPts(bowlFit.spinArmBonus), detail: bowlFit.spinHasLR ? 'Both Left-arm and Right-arm spin covered (+5)' : 'Single-arm spin only (misses +5)' },
          { label: 'Wrist + Finger Spin Variety', value: signedPts(bowlFit.spinStyleBonus), detail: styleDetail },
          { label: 'Spin Quota / Overs Check', value: signedPts(bowlFit.spinQuotaBonus + bowlFit.spinOversPenalty), detail: `${bowlFit.spinnersCount} qualifying spinner${bowlFit.spinnersCount === 1 ? '' : 's'} (2+ gives +2, 1 gives -8)` },
          { label: 'Avg Spin Economy', value: signedPts(bowlFit.spinEconAdj), detail: `${bowlFit.avgSpinEcon} avg econ (<=6.95 +4, <=7.45 +2, <=7.95 0, <=8.40 -3, >8.40 -6)` },
          { label: 'Avg Spin Strike Rate', value: signedPts(bowlFit.spinBsrAdj), detail: `${bowlFit.avgSpinStrikeRate || '-'} avg B.SR (<=18.8 +5, <=21.0 +3, <=23.6 +1)` }
        ];
    if (bowlFit.ptSpinners.length > 0 && bowlFit.spinPt.totalAdj !== 0) {
      spinRows.push({
        label: 'Part-Time Spin Support (25% Effect)',
        value: signedPts(bowlFit.spinPt.totalAdj),
        detail: bowlFit.spinPt.details.join('; ') || `${bowlFit.ptSpinners.map((p) => p.name).join(', ')} (excluded from primary 5-bowler quota)`
      });
    }
    if (spinChem !== 0) {
      spinRows.push({ label: `Captain Chemistry (${captain.name})`, value: signedPts(spinChem), detail: chemEffectsFor('spinBowling').join(', ') });
    }
    const spinNonQNote = bowlFit.ptSpinners.length > 0
      ? `${bowlFit.ptSpinners.map((x) => `${x.name} (${x.ratings.spinBowling})`).join(', ')} contributed as Part-Time Bowler(s) at 25% effect (excluded from primary 5-bowler quota). `
      : bowlFit.nonQualifyingSpin.length > 0
      ? `${bowlFit.nonQualifyingSpin.map((x) => `${x.name} (${x.ratings.spinBowling})`).join(', ')} did not meet spin bowler/part-timer thresholds. `
      : '';
    const spinTips = [];
    if (!bowlFit.hasWristOrMystery || !bowlFit.hasFingerOrOrtho) {
      spinTips.push(bowlFit.hasWristOrMystery ? 'pair wrist spin with a sub-7.5 econ finger/off-spinner (+3 style)' : 'pair finger spin with a wrist/mystery spinner (+3 style)');
    }
    if (!bowlFit.spinHasLR) spinTips.push('add both Left-arm and Right-arm spin (+5)');
    if (bowlFit.avgSpinEcon > 7.95) spinTips.push(`lower avg spin economy below 7.95 (currently ${bowlFit.avgSpinEcon}, costing ${Math.abs(bowlFit.spinEconAdj)} pts)`);
    if (bowlFit.spinnersCount > 2) spinTips.push('avoid stacking 3+ high-econ spinners since only Top 2 build base score');
    const spinBreakdown = {
      summary: bowlFit.spinnersCount === 0
        ? 'No qualifying spinners in your Playing XII.'
        : `Scored ${scores.spinBowling}/100 across ${bowlFit.spinnersCount} qualifying spinner${bowlFit.spinnersCount > 1 ? 's' : ''} (${bowlFit.avgSpinEcon} Econ, ${bowlFit.avgSpinStrikeRate || '-'} B.SR).`,
      rows: spinRows,
      tip: `${spinNonQNote}${spinTips.length > 0 ? `To lift Spin: ${spinTips.join('; ')}.` : 'Balanced economy, strike rate, arm angle, and spin style.'}`.trim()
    };

    // L/R Combo breakdown
    const lrRows = [
      { label: 'Batting LHB/RHB Balance', value: `${batComboPts - (batFit.topHasLR ? 4 : 0) - (batFit.midLowHasLR ? 4 : 0)}/42`, detail: `${batFit.lhbCount} LHB / ${batFit.rhbCount} RHB (>=3 of each earns max 42)` },
      { label: 'Top-Order L/R Pairing', value: batFit.topHasLR ? '+4' : '0', detail: batFit.topHasLR ? 'Both LHB and RHB in Top Order' : 'Single hand in Top Order (misses +4)' },
      { label: 'Middle/Lower L/R Pairing', value: batFit.midLowHasLR ? '+4' : '0', detail: batFit.midLowHasLR ? 'Both LHB and RHB in Mid/Lower' : 'Single hand in Mid/Lower (misses +4)' },
      { label: 'Pace L/R Arm Variation', value: `${paceArmPts}/25`, detail: bowlFit.paceHasLR ? 'Left-arm + Right-arm pace present (Full + PT counted equally)' : 'Missing Left/Right pace pair (25 max)' },
      { label: 'Spin L/R Arm Variation', value: `${spinArmPts}/25`, detail: bowlFit.spinHasLR ? 'Left-arm + Right-arm spin present (Full + PT counted equally)' : 'Missing Left/Right spin pair (25 max)' }
    ];
    const lrMissing = [];
    if (Math.min(batFit.lhbCount, batFit.rhbCount) < 3) lrMissing.push('more balanced LHB/RHB batting');
    if (!bowlFit.paceHasLR) lrMissing.push('Left+Right pace');
    if (!bowlFit.spinHasLR) lrMissing.push('Left+Right spin');
    const lrBreakdown = {
      summary: `Scored ${scores.lrCombination}/100 from ${batFit.lhbCount} LHB/${batFit.rhbCount} RHB batters and L/R angles in ${[bowlFit.paceHasLR && 'Pace', bowlFit.spinHasLR && 'Spin'].filter(Boolean).join(' & ') || 'neither bowling unit'}.`,
      rows: lrRows,
      tip: lrMissing.length > 0 ? `Add ${lrMissing.join(', ')} to push L/R Combo toward 100.` : 'Maximum left/right hand balance across batting and bowling.'
    };

    // Overall Balance breakdown
    const balChem = chemFor('overallBalance');
    const balRows = [
      { label: '20-Over Bowling Coverage', value: `${Math.round(oversScore)}/20`, detail: `${bowlFit.capableCount} capable bowlers covering ${bowlFit.coveredOvers}/20 overs${bowlFit.hasSixthOption ? ' (+3 6th option)' : ''}` },
      { label: 'Pace + Spin Mix', value: `${mixScore}/10`, detail: `${bowlFit.pacersCount} Pacers + ${bowlFit.spinnersCount} Spinners (2+ of each = 10)` },
      { label: 'Batting Slot & Phase Fit', value: signedPts(positionCoverageScore), detail: `Natural ${batFit.naturalTopCount} Top / ${batFit.naturalMidCount} Mid / ${batFit.naturalLowCount} Low; PP=${bowlFit.ppPacersCount}, Death=${bowlFit.deathPacersCount}` },
      { label: 'All-Bowler Econ & Strike Rate', value: signedPts(bowlFit.allEconAdj + bowlFit.allBsrAdj), detail: `All ${bowlFit.capableCount} bowlers avg ${bowlFit.avgAllEcon} Econ (${signedPts(bowlFit.allEconAdj)}), ${bowlFit.avgAllStrikeRate || '-'} B.SR (${signedPts(bowlFit.allBsrAdj)})` },
      { label: 'Unit Quality Blend', value: `${Math.round(batAvgUnit + bowlAvgUnit + wkUnitSkill + lrBonus)}`, detail: `Combined blend of Batting, Bowling, WK, and L/R scores` }
    ];
    if (balChem !== 0) {
      balRows.push({ label: `Captain Chemistry (${captain.name})`, value: signedPts(balChem), detail: chemEffectsFor('overallBalance').join(', ') });
    }
    if (penaltyPts < 0) {
      balRows.push({
        label: 'Incomplete 5-Bowler Attack Penalty',
        value: `${penaltyPts}`,
        detail: `Only ${capableBowlersCount}/5 qualifying bowlers (Main Bowlers + Bowling All-Rounders) - team cannot complete 20 overs cleanly`
      });
    }
    const balIssues = [];
    if (penaltyPts < 0) balIssues.push(`-100 pts penalty (only ${capableBowlersCount}/5 capable bowlers)`);
    if (bowlFit.partTimerOvers > 0) balIssues.push(`${bowlFit.partTimerOvers} overs left to weak part-timers`);
    if (crowdingTax > 0) balIssues.push(`too many natural openers (${batFit.naturalTopCount} Top)`);
    if (missingZonePenalty > 0) balIssues.push('missing natural Mid or Lower specialist');
    if (phaseCoveragePenalty > 0) balIssues.push('missing Powerplay or Death pace coverage');
    if (bowlFit.tooMuchPace || bowlFit.tooMuchSpin) balIssues.push('pace/spin attack skewed (>3 vs <=1)');
    const balanceBreakdown = {
      summary: `Scored ${scores.overallBalance}/100 with ${bowlFit.capableCount} capable bowlers (${bowlFit.coveredOvers}/20 overs) and ${batFit.naturalTopCount}/${batFit.naturalMidCount}/${batFit.naturalLowCount} batting spread.`,
      rows: balRows,
      tip: balIssues.length > 0 ? `Key drags: ${balIssues.join(', ')}.` : 'Well-balanced 20-over squad structure across phases and positions.'
    };

    // Counterfactual helper for Captain, Wicketkeeper, Impact Player
    const evalSwap = (nextCapId, nextWkId, nextImpId) =>
      scoreSingleTeam(
        { ...team, roles: { ...team.roles, captainId: nextCapId, wicketkeeperId: nextWkId, impactPlayerId: nextImpId } },
        { includeBreakdowns: false }
      );

    // Captaincy counterfactual
    let bestCapAlt = null;
    for (const cand of squad) {
      if (cand.id === captain.id) continue;
      let nextWk = keeper.id;
      let nextImp = impactPl.id;
      if (cand.id === nextWk) {
        const altWk = squad.find((x) => x.id !== cand.id && x.id !== nextImp && (x.ratings?.wicketkeeping || 0) >= 70)
          || squad.find((x) => x.id !== cand.id && x.id !== nextImp);
        if (!altWk) continue;
        nextWk = altWk.id;
      }
      if (cand.id === nextImp) {
        const altImp = squad.find((x) => x.id !== cand.id && x.id !== nextWk);
        if (!altImp) continue;
        nextImp = altImp.id;
      }
      const res = evalSwap(cand.id, nextWk, nextImp);
      if (
        !bestCapAlt ||
        res.totalScore > bestCapAlt.totalScore ||
        (res.totalScore === bestCapAlt.totalScore && res.scores.captaincy > bestCapAlt.capScore)
      ) {
        bestCapAlt = {
          capName: cand.name,
          capScore: res.scores.captaincy,
          totalScore: res.totalScore,
          switchedOther: nextWk !== keeper.id || nextImp !== impactPl.id
        };
      }
    }
    const capChemNote = chem.effects.length > 0
      ? chem.effects.map((e) => `${e.playerName} (${e.deltaTotal >= 0 ? '+' : ''}${e.deltaTotal})`).join(', ')
      : 'No franchise/national chemistry triggers in this XII';
    const capRows = [
      { label: `Selected Captain: ${captain.name}`, value: `${captaincy}`, detail: `Base Captaincy rating ${captaincy}/100` },
      { label: 'Captain Chemistry Impact', value: `${chem.effects.length} trigger${chem.effects.length === 1 ? '' : 's'}`, detail: capChemNote }
    ];
    let capTip = `Peak captain option on this roster: ${captain.name} (${scores.captaincy}).`;
    if (bestCapAlt && (bestCapAlt.capScore > scores.captaincy || bestCapAlt.totalScore > totalScore)) {
      const capDiff = bestCapAlt.capScore - scores.captaincy;
      const totDiff = bestCapAlt.totalScore - totalScore;
      capTip = `Note: Choosing ${bestCapAlt.capName} as Captain instead of ${captain.name} would have scored ${bestCapAlt.capScore} Captaincy (${signedPts(capDiff)} pts) and ${bestCapAlt.totalScore} total (${signedPts(totDiff)} overall with chemistry).`;
    }
    const captainBreakdown = {
      summary: `${captain.name} earned ${scores.captaincy}/100 Captaincy and triggered ${chem.effects.length} teammate chemistry link${chem.effects.length === 1 ? '' : 's'}.`,
      rows: capRows,
      tip: capTip
    };

    // Wicketkeeping counterfactual
    let bestWkAlt = null;
    for (const cand of squad) {
      if (cand.id === keeper.id || cand.id === captain.id) continue;
      if ((cand.ratings?.wicketkeeping || 0) <= 0) continue;
      let nextImp = impactPl.id;
      if (cand.id === nextImp) {
        const altImp = squad
          .filter((x) => x.id !== captain.id && x.id !== cand.id)
          .sort((a, b) => (b.ratings?.impact || 0) - (a.ratings?.impact || 0))[0];
        if (!altImp) continue;
        nextImp = altImp.id;
      }
      const res = evalSwap(captain.id, cand.id, nextImp);
      if (
        !bestWkAlt ||
        res.scores.wicketkeeping > bestWkAlt.wkScore ||
        (res.scores.wicketkeeping === bestWkAlt.wkScore && res.totalScore > bestWkAlt.totalScore)
      ) {
        bestWkAlt = {
          wkName: cand.name,
          wkScore: res.scores.wicketkeeping,
          totalScore: res.totalScore,
          impName: squad.find((x) => x.id === nextImp)?.name || ''
        };
      }
    }
    const wkChem = chemFor('wicketkeeping');
    const wkRows = [
      { label: `Selected Keeper: ${keeper.name}`, value: `${wicketkeeping}`, detail: wicketkeeping > 0 ? `Base Wicketkeeping rating ${wicketkeeping}/100` : 'Not a natural wicketkeeper (0 glove rating)' }
    ];
    if (wkChem !== 0) {
      wkRows.push({ label: `Captain Chemistry (${captain.name})`, value: signedPts(wkChem), detail: chemEffectsFor('wicketkeeping').join(', ') });
    }
    const squadKeepers = squad.filter((x) => (x.ratings?.wicketkeeping || 0) >= 65).sort((a, b) => (b.ratings?.wicketkeeping || 0) - (a.ratings?.wicketkeeping || 0));
    let wkTip = squadKeepers.length <= 1
      ? 'You had no higher-rated wicketkeeper on this roster.'
      : `${keeper.name} gave the highest Wicketkeeping rating available (${scores.wicketkeeping}/100).`;
    if (bestWkAlt && (bestWkAlt.wkScore > scores.wicketkeeping || bestWkAlt.totalScore > totalScore)) {
      const wkDiff = bestWkAlt.wkScore - scores.wicketkeeping;
      const totDiff = bestWkAlt.totalScore - totalScore;
      wkTip = `Note: You had ${squadKeepers.map((x) => `${x.name} (${x.ratings.wicketkeeping})`).join(', ')}. Making ${bestWkAlt.wkName} your Wicketkeeper instead of ${keeper.name} would have scored ${bestWkAlt.wkScore} WK (${signedPts(wkDiff)} pts) and ${bestWkAlt.totalScore} total (${signedPts(totDiff)} overall).`;
    }
    const wkBreakdown = {
      summary: `${keeper.name} scored ${scores.wicketkeeping}/100 behind the stumps${squadKeepers.length > 1 ? ` (among ${squadKeepers.length} keepers in squad)` : ''}.`,
      rows: wkRows,
      tip: wkTip
    };

    // Impact Player detailed breakdown + counterfactual
    const impChem = chemFor('impactPlayer');
    const impBase56 = Math.round((impactPl.ratings?.impact || 0) * 0.56);
    const impRows = [
      { label: `Selected 12th Man: ${impactPl.name}`, value: `${impBase56}`, detail: `56% of Impact rating (${impactPl.ratings?.impact || 0}/100)` }
    ];
    if (impIsDualInnings) {
      impRows.push({
        label: '2-Innings All-Round Uplift',
        value: `${Math.round(impBatSkill * 0.2 + impBestBowl * 0.2 + 7 + impBowlBsrEdge + ((impactPl.ratings?.fielding || 0) >= 82 ? 3 : 0))}`,
        detail: `20% Bat (${impBatSkill}) + 20% Bowl (${impBestBowl}) + 7 dual-role + B.SR/Fielding`
      });
    } else if (impIsPureBatSub) {
      const redTop = impactPl.battingPosition === 'Top Order' && xiTopCount >= 3 ? -8 : 0;
      const srE = Math.round(Math.max(-5, Math.min(7, (impSR - 138) * 0.16)));
      const missB = xiBowlCount < 5 ? -10 : 0;
      impRows.push({ label: '1st-Innings Batting Sub (40% Bat + SR)', value: `${Math.round(impBatSkill * 0.4 + srE)}`, detail: `40% of ${impBatSkill} batting, ${signedPts(srE)} SR edge (${impSR} SR)` });
      if (redTop < 0) impRows.push({ label: 'Redundant Top-Order Penalty', value: `${redTop}`, detail: `Playing XI already had ${xiTopCount} natural Top-Order batters` });
      if (missB < 0) impRows.push({ label: 'Unfilled 5th Bowler Penalty', value: `${missB}`, detail: `Playing XI only had ${xiBowlCount} frontline bowlers` });
    } else if (impPace || impSpin) {
      const bpe = (isPPPacer(impactPl) || isDeathPacer(impactPl) || isLeftArmStyle(impactPl)) ? 4 : 0;
      const fa = (impactPl.ratings?.fielding || 0) >= 80 ? 2 : (impactPl.ratings?.fielding || 0) < 62 ? -2 : 0;
      impRows.push({ label: '2nd-Innings Bowling Sub (36% Bowl)', value: `${Math.round(impBestBowl * 0.36 + (impRescuesOvers ? 10 : 3) + bpe + impBowlBsrEdge + fa)}`, detail: `36% of ${impBestBowl} bowl + ${impRescuesOvers ? '+10 rescues 5th bowler' : '+3 extra bowler'}${bpe ? ' +4 phase/left-arm' : ''}` });
    } else {
      impRows.push({ label: 'Sub Contribution', value: `${Math.round(Math.max(impBatSkill, impBestBowl) * 0.25 - 6)}`, detail: 'Limited specialist bat or bowl role in 12th slot' });
    }
    if (impChem !== 0) {
      impRows.push({ label: `Captain Chemistry (${captain.name})`, value: signedPts(impChem), detail: chemEffectsFor('impactPlayer').join(', ') });
    }

    let bestDirectImp = null;
    for (const cand of squad) {
      if (cand.id === impactPl.id || cand.id === captain.id || cand.id === keeper.id) continue;
      const res = evalSwap(captain.id, keeper.id, cand.id);
      if (
        !bestDirectImp ||
        res.totalScore > bestDirectImp.totalScore ||
        (res.totalScore === bestDirectImp.totalScore && res.scores.impactPlayer > bestDirectImp.impScore)
      ) {
        bestDirectImp = { impName: cand.name, impScore: res.scores.impactPlayer, totalScore: res.totalScore };
      }
    }
    // Check if freeing Keeper or Captain into Impact Player (when another strong WK/Cap exists) scores even higher overall
    let bestComboImp = null;
    for (const wkCand of squad) {
      if (wkCand.id === captain.id || (wkCand.ratings?.wicketkeeping || 0) < 65) continue;
      for (const impCand of squad) {
        if (impCand.id === captain.id || impCand.id === wkCand.id || impCand.id === impactPl.id) continue;
        const res = evalSwap(captain.id, wkCand.id, impCand.id);
        if (!bestComboImp || res.totalScore > bestComboImp.totalScore) {
          bestComboImp = { wkName: wkCand.name, impName: impCand.name, impScore: res.scores.impactPlayer, totalScore: res.totalScore };
        }
      }
    }
    let impTip = impactUsageNote;
    if (bestDirectImp && (bestDirectImp.totalScore > totalScore || bestDirectImp.impScore > scores.impactPlayer + 1)) {
      const iDiff = bestDirectImp.impScore - scores.impactPlayer;
      const tDiff = bestDirectImp.totalScore - totalScore;
      impTip = `Note: Using ${bestDirectImp.impName} as Impact Player instead of ${impactPl.name} would have scored ${bestDirectImp.impScore} Impact (${signedPts(iDiff)} pts) and ${bestDirectImp.totalScore} total (${signedPts(tDiff)} overall).`;
    }
    if (bestComboImp && bestComboImp.totalScore > Math.max(totalScore, bestDirectImp?.totalScore || 0)) {
      const tDiff = bestComboImp.totalScore - totalScore;
      impTip = `Better role combo: Making ${bestComboImp.wkName} Wicketkeeper and using ${bestComboImp.impName} as Impact Player would have raised Impact to ${bestComboImp.impScore} and Total to ${bestComboImp.totalScore} (${signedPts(tDiff)} overall).`;
    }
    const impactBreakdown = {
      summary: `${impactUsageNote} (${scores.impactPlayer}/100).`,
      rows: impRows,
      tip: impTip
    };

    // Fielding breakdown
    const fldChem = chemFor('fieldingQuality');
    const sortedFielders = [...fieldingPool].sort((a, b) => (b.ratings?.fielding || 0) - (a.ratings?.fielding || 0));
    const topF = sortedFielders.slice(0, 3).map((x) => `${x.name} (${x.ratings.fielding})`).join(', ');
    const lowF = sortedFielders.slice(-2).map((x) => `${x.name} (${x.ratings.fielding})`).join(', ');
    const fldRows = [
      { label: 'Active 11 Fielders Avg', value: `${fieldingQuality}`, detail: impIsPureBatSub ? 'Pure batting sub sat out fielding; Playing XI 11 fielders scored' : 'Best 11 fielders across Playing XI + Bowling/All-Round Impact Sub' },
      { label: 'Top Hands / Ground Fielders', value: 'Leaders', detail: topF },
      { label: 'Lowest Fielding Marks in 11', value: 'Watch', detail: lowF }
    ];
    if (fldChem !== 0) {
      fldRows.push({ label: `Captain Chemistry (${captain.name})`, value: signedPts(fldChem), detail: chemEffectsFor('fieldingQuality').join(', ') });
    }
    const fieldingBreakdown = {
      summary: `Averaged ${scores.fieldingQuality}/100 across the 11 active fielders (with ${keeper.name}'s keeper glove credit factored in).`,
      rows: fldRows,
      tip: impIsPureBatSub ? `${impactPl.name} is a pure batting Impact Sub so weaker fielders in the XI could not be hidden off-field.` : `Strong athletic fielders and a safe wicketkeeper kept the 11-fielder average high.`
    };

    scoreBreakdowns = {
      topOrderBatting: buildBatZoneBreakdown('topOrderBatting', 'Top-Order Batting', 'Top Order', batFit.topSlots, batFit.topRatings, batFit.topSRAdj, batFit.topSynergy, batFit.topAvgSR, batFit.topAvgBatAvg, batFit.naturalTopCount, batFit.naturalTopCount > 3 ? 2 : 0, 'Overloaded Openers (>3)'),
      middleOrderBatting: buildBatZoneBreakdown('middleOrderBatting', 'Middle-Order Batting', 'Middle Order', batFit.midSlots, batFit.midRatings, batFit.midSRAdj, batFit.midSynergy, batFit.midAvgSR, batFit.midAvgBatAvg, batFit.naturalMidCount, batFit.naturalMidCount === 0 ? 4 : 0, 'No Natural Mid Batters'),
      lowerOrderBatting: buildBatZoneBreakdown('lowerOrderBatting', 'Lower-Order Batting', 'Lower Order', batFit.lowSlots, batFit.lowRatings, batFit.lowSRAdj, null, batFit.lowAvgSR, batFit.lowAvgBatAvg, batFit.naturalLowCount, batFit.naturalLowCount === 0 ? 4 : 0, 'No Natural Finishers'),
      paceBowling: paceBreakdown,
      spinBowling: spinBreakdown,
      lrCombination: lrBreakdown,
      overallBalance: balanceBreakdown,
      captaincy: captainBreakdown,
      wicketkeeping: wkBreakdown,
      impactPlayer: impactBreakdown,
      fieldingQuality: fieldingBreakdown
    };
  }

  return {
    teamId: team.id,
    teamName: team.name,
    badge: team.theme.badge,
    color: team.theme.color,
    squadCount: squad.length,
    overseasCount: team.overseasCount,
    remainingPurse: team.purse,
    disqualified: false,
    avgOverall,
    roles: {
      captain: captain ? { id: captain.id, name: captain.name } : null,
      wicketkeeper: keeper ? { id: keeper.id, name: keeper.name } : null,
      impactPlayer: impactPl ? { id: impactPl.id, name: impactPl.name } : null
    },
    scores,
    scoreBreakdowns,
    captainEffects: chem.effects,
    capableBowlersCount,
    penaltyPts,
    totalScore,
    averageScore,
    verdict: `${penaltyPts < 0 ? `Penalty: ${penaltyPts} pts (only ${capableBowlersCount}/5 bowlers to complete 20 overs). ` : ''}Strengths: ${entries[0][0]} (${entries[0][1]}) & ${entries[1][0]} (${entries[1][1]}). Watch out: ${entries[entries.length - 1][0]} (${entries[entries.length - 1][1]}).`
  };
}

function compareSerializedSquadPlayers(a, b) {
  const rankOf = (p) => {
    if (!p || ((p.displayRole || p.role) === 'Bowler' && !p.isPartTimeBatter)) return 4;
    if (p.battingPosition === 'Top Order') return 1;
    if (p.battingPosition === 'Middle Order') return 2;
    return 3;
  };
  const ra = rankOf(a);
  const rb = rankOf(b);
  if (ra !== rb) return ra - rb;
  if (ra === 4) {
    const typeDiff = (a?.bowlingType === 'Pace' ? 0 : 1) - (b?.bowlingType === 'Pace' ? 0 : 1);
    if (typeDiff !== 0) return typeDiff;
    const econDiff = Number(a?.stats?.economy || 99) - Number(b?.stats?.economy || 99);
    if (econDiff !== 0) return econDiff;
  } else {
    const srDiff = Number(b?.stats?.strikeRate || 0) - Number(a?.stats?.strikeRate || 0);
    if (srDiff !== 0) return srDiff;
  }
  return String(a?.name || '').localeCompare(String(b?.name || ''));
}

const SCOUTING_CACHE = new Map();

function getCachedScouting(player) {
  if (!player?.id) return buildPlayerScoutingProfile(player);
  let entry = SCOUTING_CACHE.get(player.id);
  if (!entry || entry.statsRef !== player.stats) {
    entry = { statsRef: player.stats, profile: buildPlayerScoutingProfile(player) };
    SCOUTING_CACHE.set(player.id, entry);
  }
  return entry.profile;
}

function serializePlayerPublic(player, includeRatings = false, includeSpotlight = true) {
  if (!player) return null;
  const scouting = getCachedScouting(player);
  const base = {
    id: player.id, name: player.name, country: player.country, isOverseas: player.isOverseas,
    era: player.era, statSource: player.statSource || 'IPL', role: player.role, displayRole: scouting.displayRole,
    battingStyle: player.battingStyle, bowlingStyle: player.bowlingStyle,
    battingPosition: player.battingPosition, bowlingType: player.bowlingType,
    roleTag: scouting.roleTag, specialtyTag: scouting.specialtyTag, partTimerTag: scouting.partTimerTag,
    countsAsBatter: scouting.countsAsBatter, countsAsBowler: scouting.countsAsBowler,
    isPartTimeBatter: scouting.isPartTimeBatter, isPartTimeBowler: scouting.isPartTimeBowler,
    stats: player.stats, basePrice: player.basePrice, boughtPrice: player.boughtPrice ?? null, boughtRound: player.boughtRound ?? null
  };
  if (includeSpotlight) {
    base.scoutSpotlight = scouting.scoutSpotlight;
  }
  if (includeRatings) {
    base.ratings = player.ratings;
  }
  return base;
}

export function serializeRoom(room, viewerTeamId = null, options = {}) {
  const now = Date.now();
  const revealRatings = room.phase === 'ANALYZED';
  const skippedSet = new Set(room.skippedTeamIds || []);
  const lotNumber = room.lotIndex >= 0 ? room.lotIndex + 1 : 0;

  const bidMs = getBidTimerMs(room);
  const idleMs = getIdleTimerMs(room);
  const capTimerLeft = (v) => (v == null ? null : Math.min(bidMs, Math.max(0, v)));
  const capIdleLeft = (v) => (v == null ? null : Math.min(idleMs, Math.max(0, v)));

  if (options.delta && Number(options.knownLot) === lotNumber && options.knownPhase === room.phase) {
    return {
      delta: true,
      appVersion: AUCTION_APP_VERSION,
      version: room.version || 1,
      serverNow: now,
      roomId: room.roomId,
      hostTeamId: room.hostTeamId || null,
      kickedTeamIds: room.kickedTeamIds || [],
      kickedEmailKeys: room.kickedEmailKeys || [],
      phase: room.phase,
      round: room.round,
      paused: Boolean(room.paused),
      pauseInfo: room.paused && room.pauseInfo
        ? {
            reason: room.pauseInfo.reason || 'HOST',
            byTeamName: room.pauseInfo.byTeamName || 'Host',
            pausedAt: room.pauseInfo.pausedAt || now,
            requiredVersion: room.pauseInfo.requiredVersion || AUCTION_APP_VERSION,
            outdatedTeamIds: room.pauseInfo.outdatedTeamIds || [],
            outdatedNames: room.pauseInfo.outdatedNames || []
          }
        : null,
      lotNumber,
      highestBid: room.highestBid,
      highestBidderId: room.highestBidderId,
      highestBidderName: room.teams.find((t) => t.id === room.highestBidderId)?.name || null,
      bidCount: room.bidCount || 0,
      minIncrement: getMinIncrementForBidCount(room.bidCount || 0),
      startingEndsAt: room.startingEndsAt || null,
      startingMsLeft: room.paused ? (room.pauseInfo?.remainingStartMs ?? null) : (room.startingEndsAt ? Math.max(0, room.startingEndsAt - now) : null),
      idleEndsAt: room.idleEndsAt || null,
      idleMsLeft: room.paused ? (room.pauseInfo?.remainingIdleMs ?? null) : capIdleLeft(room.idleEndsAt ? room.idleEndsAt - now : null),
      timerEndsAt: room.timerEndsAt || null,
      timerMsLeft: room.paused ? (room.pauseInfo?.remainingBidMs ?? null) : capTimerLeft(room.timerEndsAt ? room.timerEndsAt - now : null),
      lotResultEndsAt: room.lotResultEndsAt || null,
      lotResultMsLeft: room.paused ? (room.pauseInfo?.remainingLotResultMs ?? null) : (room.lotResultEndsAt ? Math.max(0, room.lotResultEndsAt - now) : null),
      roleSelectionEndsAt: room.roleSelectionEndsAt || null,
      roleSelectionMsLeft: room.paused ? (room.pauseInfo?.remainingRoleMs ?? null) : (room.roleSelectionEndsAt ? Math.max(0, room.roleSelectionEndsAt - now) : null),
      readyTeamIds: room.readyTeamIds || [],
      skippedTeamIds: room.skippedTeamIds || [],
      bidHistory: room.bidHistory || [],
      recentOutcomes: room.recentOutcomes || [],
      teamUpdates: room.teams.map((t) => ({
        id: t.id, name: t.name, isHost: t.isHost, connected: !t.quit, quit: Boolean(t.quit),
        kicked: Boolean(t.kicked),
        accountEmailKey: t.accountEmailKey || null,
        badge: t.badge || null,
        avatarUrl: t.avatarUrl || null,
        equippedMallet: t.equippedMallet || 'default',
        clientVersion: t.clientVersion || null,
        isOutdated: false,
        purse: t.purse, maxBidAllowed: getMaxBidAllowed(t),
        squadCount: t.squad?.length || 0, overseasCount: t.overseasCount,
        roles: t.roles, currentLotBid: t.currentLotBid, currentLotStep: t.currentLotStep || null,
        currentLotBidSeq: t.currentLotBidSeq || 0, disqualified: Boolean(t.disqualified),
        skippedCurrent: skippedSet.has(t.id), eligibleForCurrent: isTeamEligibleForCurrentLot(room, t)
      }))
    };
  }

  const cp = getPlayerById(room.currentPlayerId);
  const outcomePlayer = room.lastLotOutcome ? getPlayerById(room.lastLotOutcome.playerId) : null;

  const nextPlayerIds = [];
  if ((room.phase === 'PRE_START' || room.phase === 'AUCTION' || room.phase === 'LOT_RESULT') && Array.isArray(room.poolIds)) {
    for (let offset = 1; offset <= 2; offset++) {
      if (room.lotIndex + offset < room.poolIds.length) {
        nextPlayerIds.push(room.poolIds[room.lotIndex + offset]);
      } else if (room.round === 1 && Array.isArray(room.unsoldIds)) {
        const uIdx = room.lotIndex + offset - room.poolIds.length;
        if (uIdx >= 0 && uIdx < room.unsoldIds.length) nextPlayerIds.push(room.unsoldIds[uIdx]);
      }
    }
  }
  const nextPlayerId = nextPlayerIds[0] || null;

  return {
    appVersion: AUCTION_APP_VERSION,
    version: room.version || 1,
    serverNow: now,
    roomId: room.roomId,
    hostTeamId: room.hostTeamId || null,
    kickedTeamIds: room.kickedTeamIds || [],
    kickedEmailKeys: room.kickedEmailKeys || [],
    password: room.password,
    phase: room.phase,
    round: room.round,
    paused: Boolean(room.paused),
    pauseInfo: room.paused && room.pauseInfo
      ? {
          reason: room.pauseInfo.reason || 'HOST',
          byTeamName: room.pauseInfo.byTeamName || 'Host',
          pausedAt: room.pauseInfo.pausedAt || now,
          requiredVersion: room.pauseInfo.requiredVersion || AUCTION_APP_VERSION,
          outdatedTeamIds: room.pauseInfo.outdatedTeamIds || [],
          outdatedNames: room.pauseInfo.outdatedNames || []
        }
      : null,
    lotNumber,
    totalLotsInRound: room.poolIds?.length || 0,
    unsoldCount: room.unsoldIds?.length || 0,
    totalDatabasePlayers: ALL_PLAYERS.length,
    currentPlayer: serializePlayerPublic(cp, revealRatings, true),
    nextPlayerId,
    nextPlayerIds,
    nextPlayers: nextPlayerIds.map((id) => serializePlayerPublic(getPlayerById(id), revealRatings, true)).filter(Boolean),
    highestBid: room.highestBid,
    highestBidderId: room.highestBidderId,
    highestBidderName: room.teams.find((t) => t.id === room.highestBidderId)?.name || null,
    bidCount: room.bidCount || 0,
    minIncrement: getMinIncrementForBidCount(room.bidCount || 0),
    startingEndsAt: room.startingEndsAt || null,
    startingMsLeft: room.paused ? (room.pauseInfo?.remainingStartMs ?? null) : (room.startingEndsAt ? Math.max(0, room.startingEndsAt - now) : null),
    readyTeamIds: room.readyTeamIds || [],
    idleEndsAt: room.idleEndsAt || null,
    idleMsLeft: room.paused ? (room.pauseInfo?.remainingIdleMs ?? null) : capIdleLeft(room.idleEndsAt ? room.idleEndsAt - now : null),
    timerEndsAt: room.timerEndsAt || null,
    timerMsLeft: room.paused ? (room.pauseInfo?.remainingBidMs ?? null) : capTimerLeft(room.timerEndsAt ? room.timerEndsAt - now : null),
    lotResultEndsAt: room.lotResultEndsAt || null,
    lotResultMsLeft: room.paused ? (room.pauseInfo?.remainingLotResultMs ?? null) : (room.lotResultEndsAt ? Math.max(0, room.lotResultEndsAt - now) : null),
    roleSelectionEndsAt: room.roleSelectionEndsAt || null,
    roleSelectionMsLeft: room.paused ? (room.pauseInfo?.remainingRoleMs ?? null) : (room.roleSelectionEndsAt ? Math.max(0, room.roleSelectionEndsAt - now) : null),
    skippedTeamIds: room.skippedTeamIds || [],
    bidHistory: room.bidHistory || [],
    recentOutcomes: room.recentOutcomes || [],
    lastLotOutcome: room.lastLotOutcome
      ? { ...room.lastLotOutcome, player: serializePlayerPublic(outcomePlayer, revealRatings, false) }
      : null,
    analysis: room.analysis,
    finishedAt: room.finishedAt || null,
    expiresAt: room.expiresAt || null,
    expiresMsLeft: room.expiresAt ? Math.max(0, room.expiresAt - now) : null,
    viewerTeamId,
    isSpectator: viewerTeamId === 'SPECTATOR',
    recommendedLotSize: getLotSizeForTeamCount(room.teams.length),
    rules: {
      startingPurse: STARTING_PURSE, maxSquadSize: MAX_SQUAD_SIZE, maxOverseas: MAX_OVERSEAS,
      minReservePerSlot: MIN_RESERVE_PER_SLOT, bidTimerSeconds: getBidTimerMs(room) / 1000,
      idleTimerSeconds: getIdleTimerMs(room) / 1000, roleSelectionSeconds: ROLE_SELECTION_TIMER_MS / 1000,
      minPlayers: MIN_PLAYERS, maxPlayers: MAX_PLAYERS
    },
    teams: room.teams.map((t) => ({
      id: t.id, name: t.name, isHost: t.isHost, connected: !t.quit, quit: Boolean(t.quit), kicked: Boolean(t.kicked), theme: t.theme,
      accountEmailKey: t.accountEmailKey || null,
      badge: t.badge || null,
      avatarUrl: t.avatarUrl || null,
      clientVersion: t.clientVersion || null,
      isOutdated: false,
      purse: t.purse, maxBidAllowed: getMaxBidAllowed(t),
      squadCount: t.squad?.length || 0, overseasCount: t.overseasCount,
      squad: (t.squad || [])
        .map((e) => serializePlayerPublic(hydrateSquadEntry(e), revealRatings, false))
        .filter(Boolean)
        .sort(compareSerializedSquadPlayers),
      roles: t.roles, currentLotBid: t.currentLotBid, currentLotStep: t.currentLotStep || null,
      currentLotBidSeq: t.currentLotBidSeq || 0, disqualified: Boolean(t.disqualified),
      skippedCurrent: skippedSet.has(t.id), eligibleForCurrent: isTeamEligibleForCurrentLot(room, t)
    }))
  };
}

export function createAuctionService(getRtdb = () => null, options = {}) {
  const finishedExpireMs = options.finishedExpireMs ?? IDLE_EXPIRE_FINISHED_MS;
  const roleSelectionTimerMs = options.roleSelectionTimerMs ?? ROLE_SELECTION_TIMER_MS;
  const onMatchOutcome = typeof options.onMatchOutcome === 'function' ? options.onMatchOutcome : null;

  const toArr = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []);
  function normalizeRtdbRoom(raw) {
    if (!raw || typeof raw !== 'object') return raw;
    const teams = toArr(raw.teams).filter(Boolean).map((t) => ({
      ...t,
      isHost: Boolean(t.isHost),
      quit: Boolean(t.quit),
      disqualified: Boolean(t.disqualified),
      purse: t.purse ?? STARTING_PURSE,
      overseasCount: t.overseasCount ?? 0,
      currentLotBid: t.currentLotBid ?? null,
      currentLotStep: t.currentLotStep ?? null,
      currentLotBidSeq: t.currentLotBidSeq ?? 0,
      squad: toArr(t.squad),
      roles: t.roles
        ? { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: false, ...t.roles }
        : { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: false }
    }));
    const pauseInfo = raw.pauseInfo
      ? {
          ...raw.pauseInfo,
          remainingStartMs: raw.pauseInfo.remainingStartMs ?? null,
          remainingIdleMs: raw.pauseInfo.remainingIdleMs ?? null,
          remainingBidMs: raw.pauseInfo.remainingBidMs ?? null,
          remainingLotResultMs: raw.pauseInfo.remainingLotResultMs ?? null,
          remainingRoleMs: raw.pauseInfo.remainingRoleMs ?? null,
          outdatedTeamIds: toArr(raw.pauseInfo.outdatedTeamIds),
          outdatedNames: toArr(raw.pauseInfo.outdatedNames)
        }
      : null;
    return {
      ...raw,
      round: raw.round ?? 1,
      lotIndex: raw.lotIndex ?? -1,
      paused: Boolean(raw.paused),
      unsoldRecorded: Boolean(raw.unsoldRecorded),
      currentPlayerId: raw.currentPlayerId ?? null,
      highestBid: raw.highestBid ?? null,
      highestBidderId: raw.highestBidderId ?? null,
      bidCount: raw.bidCount ?? 0,
      idleEndsAt: raw.idleEndsAt ?? null,
      timerEndsAt: raw.timerEndsAt ?? null,
      lotResultEndsAt: raw.lotResultEndsAt ?? null,
      startingEndsAt: raw.startingEndsAt ?? null,
      roleSelectionEndsAt: raw.roleSelectionEndsAt ?? null,
      finishedAt: raw.finishedAt ?? null,
      expiresAt: raw.expiresAt ?? null,
      lastLotOutcome: raw.lastLotOutcome ?? null,
      analysis: raw.analysis ?? null,
      poolIds: toArr(raw.poolIds),
      unsoldIds: toArr(raw.unsoldIds),
      presentedIds: toArr(raw.presentedIds),
      round2UnsoldIds: toArr(raw.round2UnsoldIds),
      readyTeamIds: toArr(raw.readyTeamIds),
      skippedTeamIds: toArr(raw.skippedTeamIds),
      bidHistory: toArr(raw.bidHistory),
      recentActionIds: toArr(raw.recentActionIds),
      recentOutcomes: toArr(raw.recentOutcomes),
      pauseInfo,
      teams
    };
  }
  const roomCache = new Map();
  const roomStreams = new Map();
  const roomCleanupTimers = new Map();
  const roomMutationQueues = new Map();
  const timeAdvanceInFlight = new Map();
  let lastSweepAt = 0;

  function enqueueRoomWrite(roomId, task) {
    const prev = roomMutationQueues.get(roomId) || Promise.resolve();
    const run = prev.catch(() => {}).then(task);
    const tail = run.finally(() => {
      if (roomMutationQueues.get(roomId) === tail) roomMutationQueues.delete(roomId);
    });
    roomMutationQueues.set(roomId, tail);
    return run;
  }

  function subscribeRoom(roomId, listener) {
    if (!roomId || typeof listener !== 'function') return () => {};
    let subs = roomStreams.get(roomId);
    if (!subs) {
      subs = new Set();
      roomStreams.set(roomId, subs);
    }
    subs.add(listener);
    return () => {
      const set = roomStreams.get(roomId);
      if (!set) return;
      set.delete(listener);
      if (set.size === 0) roomStreams.delete(roomId);
    };
  }

  function refreshExpiry(room) {
    const now = Date.now();
    room.lastActivityAt = now;
    if (room.phase === 'ANALYZED') {
      if (!room.finishedAt) room.finishedAt = now;
      room.expiresAt = room.finishedAt + finishedExpireMs;
    } else {
      room.expiresAt = now + IDLE_EXPIRE_ACTIVE_MS;
    }
  }

  function clearCleanupTimer(roomId) {
    const t = roomCleanupTimers.get(roomId);
    if (t) {
      clearTimeout(t);
      roomCleanupTimers.delete(roomId);
    }
  }

  function notifyRoomExpired(roomId) {
    const subs = roomStreams.get(roomId);
    if (!subs || subs.size === 0) return;
    const msg = {
      _expired: true,
      error: 'Game ended - room and all RTDB data were automatically deleted 15 minutes after results.'
    };
    for (const cb of Array.from(subs)) {
      try { cb(msg); } catch {}
    }
    roomStreams.delete(roomId);
  }

  function scheduleFinishedCleanup(room) {
    if (!room?.roomId || room.phase !== 'ANALYZED' || !room.expiresAt) return;
    const roomId = room.roomId;
    clearCleanupTimer(roomId);
    const delayMs = Math.max(0, room.expiresAt - Date.now());
    const timer = setTimeout(async () => {
      roomCleanupTimers.delete(roomId);
      notifyRoomExpired(roomId);
      await deleteRoomCompletely(roomId);
    }, delayMs);
    if (typeof timer.unref === 'function') timer.unref();
    roomCleanupTimers.set(roomId, timer);
  }

  function evictLocalRoom(roomId) {
    clearCleanupTimer(roomId);
    memoryRooms.delete(roomId);
    roomCache.delete(roomId);
  }

  async function deleteRoomCompletely(roomId) {
    evictLocalRoom(roomId);
    const rtdb = getRtdb();
    if (rtdb) {
      await Promise.allSettled([
        rtdb.remove(`${COLLECTION}/${roomId}`),
        rtdb.remove(`${LIVE_COLLECTION}/${roomId}`)
      ]).catch(() => {});
    }
  }

  const lastLivePulseSig = new Map();

  function buildLivePulsePayload(room) {
    const now = Date.now();
    const lotNum = room.lotIndex >= 0 ? room.lotIndex + 1 : 0;
    const curLotBids = {};
    for (const t of room.teams || []) {
      if (t.currentLotBid != null || t.currentLotStep != null || t.currentLotBidSeq) {
        curLotBids[t.id] = [t.currentLotBid ?? null, t.currentLotStep ?? null, t.currentLotBidSeq || 0];
      }
    }
    const activeTeamsCount = (room.teams || []).filter((t) => !t.quit).length;
    const confirmedRolesCount = (room.teams || []).filter((t) => !t.quit && !t.disqualified && t.roles?.confirmed).length;
    const sessionSigs = {};
    for (const t of room.teams || []) {
      if (!t.quit && t.activeSessionId) {
        sessionSigs[t.id] = String(t.activeSessionId).slice(-10);
      }
    }
    return {
      v: room.version || 1,
      p: room.phase,
      l: lotNum,
      tc: activeTeamsCount,
      ht: room.hostTeamId || null,
      rc: confirmedRolesCount,
      ss: sessionSigs,
      hb: room.highestBid ?? null,
      hbi: room.highestBidderId || null,
      bc: room.bidCount || 0,
      mi: getMinIncrementForBidCount(room.bidCount || 0),
      pz: Boolean(room.paused),
      pi: room.paused && room.pauseInfo ? room.pauseInfo : null,
      se: room.startingEndsAt || null,
      sm: room.startingEndsAt ? Math.max(0, room.startingEndsAt - now) : null,
      ie: room.idleEndsAt || null,
      im: room.idleEndsAt ? Math.min(getIdleTimerMs(room), Math.max(0, room.idleEndsAt - now)) : null,
      te: room.timerEndsAt || null,
      tm: room.timerEndsAt ? Math.min(getBidTimerMs(room), Math.max(0, room.timerEndsAt - now)) : null,
      le: room.lotResultEndsAt || null,
      lm: room.lotResultEndsAt ? Math.max(0, room.lotResultEndsAt - now) : null,
      re: room.roleSelectionEndsAt || null,
      rm: room.roleSelectionEndsAt ? Math.max(0, room.roleSelectionEndsAt - now) : null,
      rd: room.readyTeamIds || [],
      sk: room.skippedTeamIds || [],
      bh: (room.bidHistory || []).slice(0, 8),
      cb: curLotBids,
      upd: now
    };
  }

  async function mirrorLivePulse(room) {
    if (!room?.roomId) return;
    const rtdb = getRtdb();
    if (!rtdb) return;
    const lotNum = room.lotIndex >= 0 ? room.lotIndex + 1 : 0;
    const activeTeamsCount = (room.teams || []).filter((t) => !t.quit).length;
    const confirmedRolesCount = (room.teams || []).filter((t) => !t.quit && !t.disqualified && t.roles?.confirmed).length;
    const sessionSigStr = (room.teams || [])
      .filter((t) => !t.quit && t.activeSessionId)
      .map((t) => `${t.id}:${String(t.activeSessionId).slice(-10)}`)
      .join(',');
    const sig = `${room.version || 1}|${room.phase}|${lotNum}|${room.highestBid ?? ''}|${room.highestBidderId || ''}|${room.bidCount || 0}|${room.paused ? 1 : 0}|${(room.skippedTeamIds || []).length}|${(room.readyTeamIds || []).length}|${activeTeamsCount}|${confirmedRolesCount}|${room.hostTeamId || ''}|${sessionSigStr}`;
    if (lastLivePulseSig.get(room.roomId) === sig) return;
    lastLivePulseSig.set(room.roomId, sig);
    try {
      await rtdb.set(`${LIVE_COLLECTION}/${room.roomId}`, buildLivePulsePayload(room));
    } catch {}
  }

  async function sweepExpiredRooms() {
    const now = Date.now();
    for (const [id, r] of memoryRooms.entries()) {
      if (r.expiresAt && now >= r.expiresAt) evictLocalRoom(id);
    }
    const rtdb = getRtdb();
    if (!rtdb || now - lastSweepAt < SWEEP_INTERVAL_MS) return;
    lastSweepAt = now;
    try {
      const expiredIds = await rtdb.queryExpiredKeys(COLLECTION, now, 20);
      if (!expiredIds || expiredIds.length === 0) return;
      await Promise.allSettled(
        expiredIds.map((id) => {
          evictLocalRoom(id);
          return Promise.allSettled([
            rtdb.remove(`${COLLECTION}/${id}`),
            rtdb.remove(`${LIVE_COLLECTION}/${id}`)
          ]);
        })
      );
    } catch {}
  }

  function cacheRoom(room) {
    if (!room?.roomId) return;
    const prevCached = roomCache.get(room.roomId)?.room;
    const copy = structuredClone(room);
    memoryRooms.set(room.roomId, copy);
    roomCache.set(room.roomId, { room: copy, cachedAt: Date.now() });
    if (copy.phase === 'ANALYZED') {
      scheduleFinishedCleanup(copy);
    }
    const subs = roomStreams.get(room.roomId);
    if (subs && subs.size > 0 && (!prevCached || (copy.version || 0) !== (prevCached.version || 0) || copy.phase !== prevCached.phase)) {
      for (const cb of Array.from(subs)) {
        try { cb(copy); } catch {}
      }
    }
  }

  async function persistUnsoldStats(room) {
    try {
      const boughtSet = new Set();
      for (const t of room.teams || []) {
        for (const entry of t.squad || []) {
          boughtSet.add(entry.id || entry);
        }
      }
      // Strictly track ONLY players who appeared in Round 2 AND still went completely unsold
      const round2Unsold = Array.from(new Set(Array.isArray(room.round2UnsoldIds) ? room.round2UnsoldIds : [])).filter(Boolean);

      const unpickedNames = [];
      for (const pid of round2Unsold) {
        if (!boughtSet.has(pid)) {
          const pl = PLAYER_MAP.get(pid);
          if (pl?.name) unpickedNames.push(pl.name);
        }
      }
      if (unpickedNames.length === 0) return;

      const applyIntoDoc = (docData) => {
        const nextCounts = { ...(docData?.counts || {}) };
        for (const name of unpickedNames) {
          nextCounts[name] = (nextCounts[name] || 0) + 1;
        }
        return {
          games: (docData?.games || docData?.totalCompletedGames || 0) + 1,
          counts: nextCounts
        };
      };

      const updatedMem = applyIntoDoc(memoryUnsoldAnalytics);
      memoryUnsoldAnalytics.games = updatedMem.games;
      memoryUnsoldAnalytics.counts = updatedMem.counts;

      const rtdb = getRtdb();
      if (!rtdb) return;
      const aPath = `${ANALYTICS_COLLECTION}/${ANALYTICS_DOC_ID}`;
      for (let i = 0; i < 2; i++) {
        const got = await rtdb.getWithEtag(aPath);
        const cur = got.exists ? got.data : { games: 0, counts: {} };
        const putRes = await rtdb.putWithEtag(aPath, applyIntoDoc(cur), got.etag);
        if (!putRes.preconditionFailed) break;
      }
    } catch {}
  }

  async function getUnsoldAnalytics() {
    const rtdb = getRtdb();
    let docData = memoryUnsoldAnalytics;
    if (rtdb) {
      try {
        const got = await rtdb.getWithEtag(`${ANALYTICS_COLLECTION}/${ANALYTICS_DOC_ID}`);
        if (got.exists && got.data) docData = got.data;
      } catch {}
    }
    const entries = Object.entries(docData?.counts || {})
      .filter(([, cnt]) => Number(cnt) > 0)
      .sort((a, b) => Number(b[1]) - Number(a[1]) || a[0].localeCompare(b[0]));

    return {
      games: docData?.games || 0,
      list: entries.map(([name, timesUnsold]) => `${name} - ${timesUnsold}`),
      counts: Object.fromEntries(entries)
    };
  }

  // Serialize intra-lambda writes with FIFO queue and use atomic RTDB ETag (If-Match) CAS
  // so multi-lambda serverless deployments (Vercel) always share live bids & 10s timer resets.
  async function runRoomTx(roomId, mutator, txOpts = {}) {
    return enqueueRoomWrite(roomId, async () => {
      const rtdb = getRtdb();
      const now = Date.now();
      if (!rtdb) {
        const room = memoryRooms.get(roomId);
        if (!room) return { error: 'Room not found.', status: 404 };
        if (room.expiresAt && now >= room.expiresAt) {
          evictLocalRoom(roomId);
          return {
            error: room.phase === 'ANALYZED' ? 'Game ended - room deleted 15 minutes after results.' : 'Room expired due to inactivity.',
            status: 404,
            expired: true
          };
        }
        advanceTimeIfNeeded(room, roleSelectionTimerMs);
        const res = mutator(room);
        if (res?.error) return res;
        if (res?.deleteRoom) {
          const outcomeSnap = room.phase !== 'LOBBY' && !room.statsRecorded && onMatchOutcome
            ? structuredClone({ roomTeams: room.teams, standings: room.analysis?.standings || [], season: room.analysis?.season || null })
            : null;
          room.statsRecorded = true;
          evictLocalRoom(roomId);
          if (outcomeSnap) {
            await onMatchOutcome(outcomeSnap).catch(() => {});
          }
          return { deleted: true };
        }
        let triggerRecord = false;
        if ((room.phase === 'ROLE_SELECTION' || room.phase === 'ANALYZED') && !room.unsoldRecorded) {
          room.unsoldRecorded = true;
          triggerRecord = true;
        }
        let triggerStats = false;
        if (room.phase === 'ANALYZED' && !room.statsRecorded && onMatchOutcome) {
          room.statsRecorded = true;
          triggerStats = true;
        }
        if (!res?.noBump) {
          room.version = (room.version || 0) + 1;
          refreshExpiry(room);
        }
        cacheRoom(room);
        if (triggerRecord) await persistUnsoldStats(room);
        if (triggerStats) {
          await onMatchOutcome({ roomTeams: room.teams, standings: room.analysis?.standings || [], season: room.analysis?.season || null }).catch(() => {});
        }
        return { room };
      }

      const path = `${COLLECTION}/${roomId}`;
      const runCasAttempt = async () => {
        const got = await rtdb.getWithEtag(path);
        if (!got.exists) return { error: 'Room not found.', status: 404 };
        const room = normalizeRtdbRoom(got.data);
        if (room.expiresAt && Date.now() >= room.expiresAt) {
          await Promise.allSettled([rtdb.remove(path), rtdb.remove(`${LIVE_COLLECTION}/${roomId}`)]);
          evictLocalRoom(roomId);
          return {
            error: room.phase === 'ANALYZED' ? 'Game ended - room deleted 15 minutes after results.' : 'Room expired due to inactivity.',
            status: 404,
            expired: true
          };
        }
        const timeChanged = advanceTimeIfNeeded(room, roleSelectionTimerMs);
        const res = mutator(room);
        if (res?.error) {
          if (timeChanged) {
            refreshExpiry(room);
            await rtdb.putWithEtag(path, room, got.etag).catch(() => {});
            cacheRoom(room);
            await mirrorLivePulse(room);
          }
          return res;
        }
        if (res?.deleteRoom) {
          const outcomeSnap = room.phase !== 'LOBBY' && !room.statsRecorded && onMatchOutcome
            ? structuredClone({ roomTeams: room.teams, standings: room.analysis?.standings || [], season: room.analysis?.season || null })
            : null;
          room.statsRecorded = true;
          await Promise.allSettled([rtdb.remove(path), rtdb.remove(`${LIVE_COLLECTION}/${roomId}`)]);
          evictLocalRoom(roomId);
          if (outcomeSnap) {
            await onMatchOutcome(outcomeSnap).catch(() => {});
          }
          return { deleted: true };
        }
        let triggerRecord = false;
        if ((room.phase === 'ROLE_SELECTION' || room.phase === 'ANALYZED') && !room.unsoldRecorded) {
          room.unsoldRecorded = true;
          triggerRecord = true;
        }
        let triggerStats = false;
        if (room.phase === 'ANALYZED' && !room.statsRecorded && onMatchOutcome) {
          room.statsRecorded = true;
          triggerStats = true;
        }
        if (!res?.noBump) {
          room.version = (room.version || 0) + 1;
          refreshExpiry(room);
        } else if (timeChanged || triggerRecord || triggerStats) {
          refreshExpiry(room);
        }
        if (!res?.noBump || timeChanged || triggerRecord || triggerStats) {
          const putRes = await rtdb.putWithEtag(path, room, got.etag);
          if (putRes.preconditionFailed) {
            return { _casConflict: true, latestData: putRes.latestData };
          }
        }
        return { room, _recordUnsold: triggerRecord, _recordStats: triggerStats };
      };

      let out = await runCasAttempt();
      if (out?._casConflict) {
        await new Promise((r) => setTimeout(r, 25 + Math.floor(Math.random() * 45)));
        out = await runCasAttempt();
        if (out?._casConflict) {
          const freshSnap = out.latestData
            ? { exists: true, data: out.latestData }
            : await rtdb.getWithEtag(path);
          if (!freshSnap.exists) return { error: 'Room not found.', status: 404 };
          const latestRoom = normalizeRtdbRoom(freshSnap.data);
          cacheRoom(latestRoom);
          if (txOpts.rejectOnContention) {
            return {
              error: latestRoom?.highestBid != null
                ? `⛔ Simultaneous bid rejected - price is now ₹${Number(latestRoom.highestBid).toLocaleString('en-IN')}. Tap again to bid higher.`
                : '⛔ Another bid arrived at the exact same moment. Tap again.',
              status: 409,
              concurrentReject: true,
              latestRoom
            };
          }
          return { room: latestRoom };
        }
      }
      if (out?.room) {
        cacheRoom(out.room);
        await mirrorLivePulse(out.room);
        if (out._recordUnsold) {
          await persistUnsoldStats(out.room);
          delete out._recordUnsold;
        }
        if (out._recordStats) {
          await onMatchOutcome({ roomTeams: out.room.teams, standings: out.room.analysis?.standings || [], season: out.room.analysis?.season || null }).catch(() => {});
          delete out._recordStats;
        }
        if (out.room.phase === 'ANALYZED') {
          sweepExpiredRooms().catch(() => {});
        }
      }
      return out;
    });
  }

  async function createRoom({ hostName, clientVersion, account = null }) {
    const cleanName = String(account?.teamName || hostName || '').trim().slice(0, 22);
    if (!cleanName) return { error: 'Please enter your team or manager name.' };
    const cleanClientVer = sanitizeClientVersion(clientVersion) || AUCTION_APP_VERSION;
    const accountAvatarUrl = account?.hasAvatar ? `/api/auction/avatar/${encodeURIComponent(account.emailKey)}?v=${account.avatarVersion || 0}` : null;

    const rtdb = getRtdb();
    const password = generateFourDigitCode();
    const teamId = generateToken();
    const hostSecret = generateSecretToken();
    const makeRoomObj = (roomId) => ({
      version: 1,
      roomId,
      password,
      hostTeamId: teamId,
      phase: 'LOBBY',
      round: 1,
      paused: false,
      pauseInfo: null,
      poolIds: [],
      unsoldIds: [],
      presentedIds: [],
      round2UnsoldIds: [],
      unsoldRecorded: false,
      statsRecorded: false,
      kickedTeamIds: [],
      kickedEmailKeys: [],
      lotIndex: -1,
      currentPlayerId: null,
      highestBid: null,
      highestBidderId: null,
      bidCount: 0,
      idleEndsAt: null,
      timerEndsAt: null,
      lotResultEndsAt: null,
      skippedTeamIds: [],
      bidHistory: [],
      recentActionIds: [],
      lastLotOutcome: null,
      analysis: null,
      createdAt: Date.now(),
      lastActivityAt: Date.now(),
      expiresAt: Date.now() + IDLE_EXPIRE_ACTIVE_MS,
      teams: [{
        id: teamId, secret: hostSecret, name: cleanName, isHost: true, quit: false, kicked: false,
        joinedAt: Date.now(),
        accountEmailKey: account?.emailKey || null,
        activeSessionId: account?.sessionId || null,
        accountStats: account?.stats
          ? { gamesPlayed: account.stats.gamesPlayed || 0, wins: account.stats.wins || 0, winPct: account.stats.winPct || 0 }
          : null,
        badge: account?.badge || null,
        avatarUrl: accountAvatarUrl,
        equippedMallet: account?.equippedMallet === 'thor_mallet' ? 'thor_mallet' : 'default',
        clientVersion: cleanClientVer,
        theme: { color: TEAM_THEMES[0].color, label: TEAM_THEMES[0].label, badge: makeTeamBadge(cleanName) },
        purse: STARTING_PURSE, squad: [], overseasCount: 0, currentLotBid: null, currentLotStep: null, currentLotBidSeq: 0, disqualified: false,
        roles: { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: false }
      }]
    });

    let room = null;
    if (rtdb) {
      for (let i = 0; i < 6; i++) {
        const candidateId = generateFourDigitCode();
        const candidate = makeRoomObj(candidateId);
        const putRes = await rtdb.putWithEtag(`${COLLECTION}/${candidateId}`, candidate, 'null_etag');
        if (putRes.preconditionFailed) continue;
        room = candidate;
        break;
      }
      if (room) await mirrorLivePulse(room);
    } else {
      let candidateId = generateFourDigitCode();
      while (memoryRooms.has(candidateId)) candidateId = generateFourDigitCode();
      room = makeRoomObj(candidateId);
    }

    if (!room) return { error: 'Could not allocate room ID. Please try again.', status: 503 };
    cacheRoom(room);
    sweepExpiredRooms().catch(() => {});
    return { room, teamId, secretToken: hostSecret };
  }

  async function joinRoom({ roomId, password, teamName, reconnectToken, secretToken, spectate, clientVersion, account = null }) {
    const cleanRoomId = String(roomId || '').trim();
    const cleanPass = String(password || '').trim();
    const cleanName = String(account?.teamName || teamName || '').trim().slice(0, 22);
    const cleanClientVer = sanitizeClientVersion(clientVersion) || 'older';
    const accountAvatarUrl = account?.hasAvatar ? `/api/auction/avatar/${encodeURIComponent(account.emailKey)}?v=${account.avatarVersion || 0}` : null;

    let assignedTeamId = null;
    let assignedSecret = null;
    const out = await runRoomTx(cleanRoomId, (room) => {
      if (room.password !== cleanPass) return { error: 'Incorrect 4-digit Room Password.' };
      if (account?.emailKey && Array.isArray(room.kickedEmailKeys) && room.kickedEmailKeys.includes(account.emailKey)) {
        return { error: 'You were kicked from this room by the host and cannot rejoin.', status: 403 };
      }
      if (spectate) {
        assignedTeamId = 'SPECTATOR';
        return { noBump: true };
      }
      let existing = reconnectToken ? room.teams.find((t) => t.id === reconnectToken) : null;
      if (!existing && account?.emailKey && account?.sessionId) {
        existing = room.teams.find(
          (t) =>
            t.accountEmailKey === account.emailKey &&
            t.activeSessionId === account.sessionId &&
            !t.quit &&
            !t.kicked
        ) || null;
      }
      if (existing) {
        if (existing.kicked) {
          return { error: 'You were kicked from this room by the host and cannot rejoin.', status: 403 };
        }
        if (!verifyTeamSecret(existing, secretToken) && !(account?.sessionId && existing.activeSessionId === account.sessionId)) {
          return { error: 'This team seat is protected by another active session.' };
        }
        if (account?.sessionId) existing.activeSessionId = account.sessionId;
        if (account?.stats) {
          existing.accountStats = { gamesPlayed: account.stats.gamesPlayed || 0, wins: account.stats.wins || 0, winPct: account.stats.winPct || 0 };
          existing.badge = account.badge || null;
        }
        const vChanged = syncTeamClientVersion(room, existing.id, cleanClientVer);
        if (existing.quit) {
          if (!['LOBBY', 'PRE_START', 'AUCTION', 'LOT_RESULT'].includes(room.phase)) {
            return { error: 'Cannot rejoin after role selection or final results.' };
          }
          existing.quit = false;
          existing.disqualified = false;
          existing.clientVersion = cleanClientVer;
          if (!existing.secret) existing.secret = generateSecretToken();
          reconcileVersionPause(room);
          assignedTeamId = existing.id;
          assignedSecret = existing.secret;
          return { checkpoint: true };
        }
        const pChanged = reconcileVersionPause(room);
        if (!existing.secret) existing.secret = generateSecretToken();
        assignedTeamId = existing.id;
        assignedSecret = existing.secret;
        return (vChanged || pChanged) ? { checkpoint: true } : { noBump: true };
      }
      if (cleanName && room.phase === 'LOBBY') {
        const lobbyMatch = room.teams.find((t) => t.name.toLowerCase() === cleanName.toLowerCase() && !t.quit);
        if (lobbyMatch) {
          return { error: 'A team with that name is already in the room.' };
        }
      }
      if (!cleanName) return { error: 'Please enter your team or manager name.' };
      if (room.phase !== 'LOBBY') {
        const activeNameMatch = room.teams.some((t) => t.name.toLowerCase() === cleanName.toLowerCase());
        return {
          error: activeNameMatch
            ? 'This team seat is protected during an active auction. Resume from your original device or enter as Spectator.'
            : 'Auction has already started in this room.'
        };
      }
      if (room.teams.length >= MAX_PLAYERS) return { error: `Room is full (maximum ${MAX_PLAYERS} teams allowed).` };
      if (room.teams.some((t) => t.name.toLowerCase() === cleanName.toLowerCase() && !t.quit)) {
        return { error: 'A team with that name is already in the room.' };
      }

      const themeBase = TEAM_THEMES[room.teams.length % TEAM_THEMES.length];
      assignedTeamId = generateToken();
      assignedSecret = generateSecretToken();
      room.teams.push({
        id: assignedTeamId, secret: assignedSecret, name: cleanName, isHost: false, quit: false, kicked: false,
        joinedAt: Date.now(),
        accountEmailKey: account?.emailKey || null,
        activeSessionId: account?.sessionId || null,
        accountStats: account?.stats
          ? { gamesPlayed: account.stats.gamesPlayed || 0, wins: account.stats.wins || 0, winPct: account.stats.winPct || 0 }
          : null,
        badge: account?.badge || null,
        avatarUrl: accountAvatarUrl,
        equippedMallet: account?.equippedMallet === 'thor_mallet' ? 'thor_mallet' : 'default',
        clientVersion: cleanClientVer,
        theme: { color: themeBase.color, label: themeBase.label, badge: makeTeamBadge(cleanName) },
        purse: STARTING_PURSE, squad: [], overseasCount: 0, currentLotBid: null, currentLotStep: null, currentLotBidSeq: 0, disqualified: false,
        roles: { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: false }
      });
      return { checkpoint: true };
    });

    if (out.error) return out;
    return { room: out.room, teamId: assignedTeamId, secretToken: assignedSecret };
  }

  async function leaveRoom({ roomId, teamId, secretToken, reqSession = undefined, meta = null }) {
    if (!teamId || teamId === 'SPECTATOR') return { ok: true };
    return runRoomTx(roomId, (room) => {
      const idx = room.teams.findIndex((t) => t.id === teamId);
      if (idx === -1) return { noBump: true };
      const team = room.teams[idx];
      const access = checkSeatAccess(team, secretToken, reqSession);
      if (!access.ok) {
        console.warn(`[AUCTION LEAVE BLOCKED] room=${roomId} team=${team.name} (${team.id})`);
        appendRoomAudit(room, { type: 'LEAVE_BLOCKED', teamId: team.id, teamName: team.name, meta });
        return { error: access.error, status: access.status, authRequired: Boolean(access.authRequired), sessionReplaced: Boolean(access.sessionReplaced) };
      }

      if (room.phase === 'ANALYZED') {
        return { noBump: true };
      }

      if (room.phase === 'LOBBY') {
        const wasHost = team.isHost;
        room.teams.splice(idx, 1);
        if (room.teams.length === 0) return { deleteRoom: true };
        if (wasHost) {
          const nextHost = pickSeniorNextHost(room.teams);
          if (nextHost) {
            nextHost.isHost = true;
            room.hostTeamId = nextHost.id;
            appendRoomAudit(room, { type: 'HOST_TRANSFERRED', newHostId: nextHost.id, newHostName: nextHost.name });
          }
        }
        appendRoomAudit(room, { type: 'LEAVE_LOBBY', teamId: team.id, teamName: team.name, meta });
        return { checkpoint: true };
      }

      console.warn(`[AUCTION LEAVE] room=${roomId} phase=${room.phase} team=${team.name} (${team.id})`);
      appendRoomAudit(room, { type: 'LEAVE_ACTIVE', teamId: team.id, teamName: team.name, meta });
      team.quit = true;
      team.disqualified = true;
      team.roles = { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: true };

      if (room.teams.every((t) => t.quit)) {
        return { deleteRoom: true };
      }

      if (team.isHost) {
        team.isHost = false;
        const nextHost = pickSeniorNextHost(room.teams.filter((t) => !t.quit));
        if (nextHost) {
          nextHost.isHost = true;
          room.hostTeamId = nextHost.id;
          appendRoomAudit(room, { type: 'HOST_TRANSFERRED', newHostId: nextHost.id, newHostName: nextHost.name });
        }
      }

      if (room.phase === 'PRE_START') {
        const active = room.teams.filter((t) => !t.quit);
        if (active.length > 0 && !room.startingEndsAt && active.every((t) => (room.readyTeamIds || []).includes(t.id))) {
          room.startingEndsAt = Date.now() + PRE_START_COUNTDOWN_MS;
        }
      }

      if (room.phase === 'AUCTION' && room.currentPlayerId) {
        const skipped = new Set(room.skippedTeamIds || []);
        skipped.add(team.id);
        room.skippedTeamIds = Array.from(skipped);
        const eligible = getEligibleTeams(room);
        if (room.highestBid === null) {
          if (!eligible.some((t) => !skipped.has(t.id))) resolveCurrentLot(room, 'Remaining teams skipped');
        } else if (room.highestBidderId !== team.id) {
          const nextMin = getMinIncrementForBidCount(room.bidCount || 0);
          const anyOther = eligible.some(
            (t) => t.id !== room.highestBidderId && !skipped.has(t.id) && getMaxBidAllowed(t) >= room.highestBid + nextMin
          );
          if (!anyOther) resolveCurrentLot(room, 'All remaining opponents passed');
        }
      }
      reconcileVersionPause(room);
      return { checkpoint: true };
    });
  }

  async function rejoinRoom({ roomId, teamId, secretToken, clientVersion, meta = null }) {
    if (!teamId || teamId === 'SPECTATOR') return { error: 'Invalid team session.' };
    const cleanClientVer = sanitizeClientVersion(clientVersion) || 'older';
    let nextSecret = null;
    const out = await runRoomTx(roomId, (room) => {
      if (!['LOBBY', 'PRE_START', 'AUCTION', 'LOT_RESULT'].includes(room.phase)) {
        return { error: 'Cannot rejoin once role selection or final analysis has started.' };
      }
      const team = room.teams.find((t) => t.id === teamId);
      if (!team) return { error: 'Team not found in this room.' };
      if (team.kicked || (team.accountEmailKey && Array.isArray(room.kickedEmailKeys) && room.kickedEmailKeys.includes(team.accountEmailKey))) {
        return { error: 'You were kicked from this room by the host and cannot rejoin.', status: 403 };
      }
      if (!verifyTeamSecret(team, secretToken)) {
        appendRoomAudit(room, { type: 'REJOIN_BLOCKED', teamId: team.id, teamName: team.name, meta });
        return { error: 'Unauthorized rejoin attempt.', status: 403 };
      }

      // Rotate seat secret on explicit rejoin so any stale tab/troll token loses access immediately
      team.secret = generateSecretToken();
      nextSecret = team.secret;
      team.quit = false;
      team.disqualified = false;
      team.clientVersion = cleanClientVer;
      appendRoomAudit(room, { type: 'REJOIN', teamId: team.id, teamName: team.name, meta });
      if (!room.teams.some((t) => !t.quit && t.isHost)) {
        team.isHost = true;
        room.hostTeamId = team.id;
      }
      const cp = getPlayerById(room.currentPlayerId);
      const keepSkipped = (team.squad?.length || 0) >= MAX_SQUAD_SIZE || Boolean(cp?.isOverseas && team.overseasCount >= MAX_OVERSEAS);
      if (!keepSkipped && Array.isArray(room.skippedTeamIds)) {
        room.skippedTeamIds = room.skippedTeamIds.filter((id) => id !== team.id);
      }
      reconcileVersionPause(room);
      return { checkpoint: true };
    });
    if (out.error) return out;
    return { room: out.room, secretToken: nextSecret };
  }

  async function startGame({ roomId, teamId, secretToken, clientVersion, reqSession = undefined }) {
    const cleanClientVer = sanitizeClientVersion(clientVersion);
    return runRoomTx(roomId, (room) => {
      const sender = room.teams.find((t) => t.id === teamId);
      const access = checkSeatAccess(sender, secretToken, reqSession);
      if (!access.ok) return { error: access.error, status: access.status, authRequired: Boolean(access.authRequired), sessionReplaced: Boolean(access.sessionReplaced) };
      if (!sender?.isHost) return { error: 'Only the room host can start the auction.' };
      if (cleanClientVer) syncTeamClientVersion(room, sender.id, cleanClientVer);
      if (room.phase !== 'LOBBY') return { error: 'Game has already started.' };
      if (room.teams.length < MIN_PLAYERS) return { error: `At least ${MIN_PLAYERS} teams are required to start.` };

      const sampled = buildGameAuctionPool(getLotSizeForTeamCount(room.teams.length), {
        teamCount: room.teams.length,
        maxSquadSize: MAX_SQUAD_SIZE,
        maxOverseas: MAX_OVERSEAS
      });
      room.poolIds = sampled.map((p) => p.id);
      room.unsoldIds = [];
      room.presentedIds = room.poolIds[0] ? [room.poolIds[0]] : [];
      room.round2UnsoldIds = [];
      room.unsoldRecorded = false;
      room.paused = false;
      room.pauseInfo = null;
      room.round = 1;
      room.lotIndex = 0;
      room.currentPlayerId = room.poolIds[0] || null;
      room.highestBid = null;
      room.highestBidderId = null;
      room.bidCount = 0;
      room.idleEndsAt = null;
      room.timerEndsAt = null;
      room.lotResultEndsAt = null;
      room.startingEndsAt = null;
      room.readyTeamIds = [];
      room.recentOutcomes = [];
      room.lastLotOutcome = null;
      room.bidHistory = [];
      room.analysis = null;
      const cp = getPlayerById(room.currentPlayerId);
      room.skippedTeamIds = room.teams
        .filter((t) => t.quit || (cp?.isOverseas && t.overseasCount >= MAX_OVERSEAS))
        .map((t) => t.id);
      for (const t of room.teams) {
        t.disqualified = false;
        t.currentLotBid = null;
        t.currentLotStep = null;
        t.currentLotBidSeq = 0;
      }
      room.phase = room.currentPlayerId ? 'PRE_START' : 'ROLE_SELECTION';
      return { checkpoint: true };
    });
  }

  async function markReady({ roomId, teamId, secretToken, forceCountdown = false, clientVersion, reqSession = undefined }) {
    const cleanClientVer = sanitizeClientVersion(clientVersion) || 'older';
    return runRoomTx(roomId, (room) => {
      if (room.phase !== 'PRE_START') return { noBump: true };
      const active = room.teams.filter((t) => !t.quit);
      const sender = room.teams.find((t) => t.id === teamId);
      if (sender) {
        const access = checkSeatAccess(sender, secretToken, reqSession);
        if (!access.ok) return { error: access.error, status: access.status, authRequired: Boolean(access.authRequired), sessionReplaced: Boolean(access.sessionReplaced) };
      }
      const ready = new Set(room.readyTeamIds || []);
      let changed = false;

      if (sender && syncTeamClientVersion(room, sender.id, cleanClientVer)) {
        changed = true;
      }

      if (sender && !sender.quit && !ready.has(sender.id)) {
        ready.add(sender.id);
        room.readyTeamIds = Array.from(ready);
        changed = true;
      }

      if (reconcileVersionPause(room)) {
        changed = true;
      }

      if (!room.paused) {
        const allReady = active.length > 0 && active.every((t) => ready.has(t.id));
        const hostForce = Boolean(forceCountdown && sender?.isHost);
        if ((allReady || hostForce) && !room.startingEndsAt) {
          room.startingEndsAt = Date.now() + PRE_START_COUNTDOWN_MS;
          changed = true;
        }
      }

      if (!changed) return { noBump: true };
      return { checkpoint: true };
    });
  }

  async function placeBid({ roomId, teamId, secretToken, amount, stepIncrement, expectedBid, expectedBidCount, actionId, playerId, clientVersion, reqSession = undefined }) {
    const cleanClientVer = sanitizeClientVersion(clientVersion) || 'older';
    return runRoomTx(roomId, (room) => {
      const teamCheck = room.teams.find((t) => t.id === teamId);
      const accessCheck = teamCheck ? checkSeatAccess(teamCheck, secretToken, reqSession) : null;
      if (accessCheck && !accessCheck.ok) {
        return { error: accessCheck.error, status: accessCheck.status, authRequired: Boolean(accessCheck.authRequired), sessionReplaced: Boolean(accessCheck.sessionReplaced) };
      }
      if (teamCheck && verifyTeamSecret(teamCheck, secretToken)) {
        syncTeamClientVersion(room, teamCheck.id, cleanClientVer);
        reconcileVersionPause(room);
      }
      if (room.paused) return { error: getPausedErrorMessage(room), latestRoom: structuredClone(room) };
      if (actionId && (room.recentActionIds || []).includes(actionId)) {
        return { noBump: true };
      }
      if (playerId && room.currentPlayerId !== playerId) {
        return { noBump: true };
      }
      const cp = getPlayerById(room.currentPlayerId);
      if (room.phase !== 'AUCTION' || !cp) return { error: 'Bidding is not active right now.', latestRoom: structuredClone(room) };
      const team = room.teams.find((t) => t.id === teamId);
      if (!team || team.quit) return { error: 'You are not active in this room.' };
      if (!verifyTeamSecret(team, secretToken)) return { error: 'Unauthorized bid for this team seat.', status: 403 };
      if ((room.skippedTeamIds || []).includes(team.id)) return { error: 'You already skipped this player.' };
      if ((team.squad?.length || 0) >= MAX_SQUAD_SIZE) return { error: 'Your 12-player squad is already full.' };
      if (cp.isOverseas && team.overseasCount >= MAX_OVERSEAS) {
        return { error: `Overseas limit reached (max ${MAX_OVERSEAS} overseas players).` };
      }
      if (room.highestBidderId === team.id) return { error: 'You already hold the highest bid!', latestRoom: structuredClone(room) };

      let val = Math.floor(Number(amount));
      if (!Number.isFinite(val) || val <= 0) return { error: 'Invalid bid amount.' };

      const minInc = getMinIncrementForBidCount(room.bidCount || 0);
      const hasExpected = expectedBid !== undefined;
      const clientExpectedBid = expectedBid === null ? null : Number(expectedBid);
      const liveBid = room.highestBid === null ? null : Number(room.highestBid);
      const clientBidCount = Number.isFinite(Number(expectedBidCount)) ? Number(expectedBidCount) : null;
      const liveBidCount = Number(room.bidCount || 0);

      // Strict atomic concurrency guard: never auto-bump someone's bid on top of a same-second opponent bid;
      // reject the second arrival cleanly so only one bid lands and the other manager can decide & bid again.
      if (hasExpected && (clientExpectedBid !== liveBid || (clientBidCount !== null && clientBidCount !== liveBidCount))) {
        const leaderName = room.teams.find((t) => t.id === room.highestBidderId)?.name || 'Another team';
        return {
          error: liveBid !== null
            ? `⛔ Bid not taken - ${leaderName} already placed ₹${liveBid.toLocaleString('en-IN')} at the same time! Bid again.`
            : '⛔ Price just updated - tap again to bid.',
          status: 409,
          concurrentReject: true,
          latestRoom: structuredClone(room)
        };
      }

      if (room.highestBid === null && val < cp.basePrice) {
        return { error: `Opening bid must be at least ₹${cp.basePrice.toLocaleString('en-IN')}.`, latestRoom: structuredClone(room) };
      }
      if (room.highestBid !== null) {
        if (val < room.highestBid + minInc) {
          return {
            error: `Price updated to ₹${room.highestBid.toLocaleString('en-IN')} (next min ₹${(room.highestBid + minInc).toLocaleString('en-IN')}).`,
            latestRoom: structuredClone(room)
          };
        }
      }

      const maxAllowed = getMaxBidAllowed(team);
      if (val > maxAllowed) {
        const remainingSlots = Math.max(0, MAX_SQUAD_SIZE - (team.squad?.length || 0) - 1);
        return {
          error: `Cannot buy! Max bid limit reached (₹${maxAllowed.toLocaleString('en-IN')}) - you still need ${remainingSlots + 1} player${remainingSlots + 1 > 1 ? 's' : ''} (₹${MIN_RESERVE_PER_SLOT} reserve × ${remainingSlots} slots).`,
          latestRoom: structuredClone(room)
        };
      }

      if (actionId) {
        room.recentActionIds = [actionId, ...(room.recentActionIds || [])].slice(0, 30);
      }

      const actualStep = room.highestBid === null ? val : Math.max(0, val - room.highestBid);
      team.currentLotBid = val;
      team.currentLotStep = actualStep;
      team.currentLotBidSeq = (team.currentLotBidSeq || 0) + 1;
      room.highestBid = val;
      room.highestBidderId = team.id;
      room.bidCount = (room.bidCount || 0) + 1;
      room.idleEndsAt = null;
      // Include 1200ms transit pad for RTDB write + live push so every player sees full 10s / 6s timer start together
      room.timerEndsAt = Date.now() + getBidTimerMs(room) + 1200;
      room.bidHistory = [
        { teamId: team.id, teamName: team.name, badge: team.theme.badge, color: team.theme.color, amount: val, step: actualStep, timestamp: Date.now() },
        ...(room.bidHistory || [])
      ].slice(0, 12);

      const skipped = new Set(room.skippedTeamIds || []);
      const nextMin = getMinIncrementForBidCount(room.bidCount);
      const otherActive = getEligibleTeams(room).filter(
        (t) => t.id !== team.id && !skipped.has(t.id) && getMaxBidAllowed(t) >= val + nextMin
      );
      if (otherActive.length === 0) resolveCurrentLot(room, 'All other teams passed');
      return {};
    }, { rejectOnContention: true });
  }

  async function skipLot({ roomId, teamId, secretToken, actionId, playerId, clientVersion, reqSession = undefined }) {
    const cleanClientVer = sanitizeClientVersion(clientVersion) || 'older';
    return runRoomTx(roomId, (room) => {
      const teamCheck = room.teams.find((t) => t.id === teamId);
      const accessCheck = teamCheck ? checkSeatAccess(teamCheck, secretToken, reqSession) : null;
      if (accessCheck && !accessCheck.ok) {
        return { error: accessCheck.error, status: accessCheck.status, authRequired: Boolean(accessCheck.authRequired), sessionReplaced: Boolean(accessCheck.sessionReplaced) };
      }
      if (teamCheck && verifyTeamSecret(teamCheck, secretToken)) {
        syncTeamClientVersion(room, teamCheck.id, cleanClientVer);
        reconcileVersionPause(room);
      }
      if (room.paused) return { error: getPausedErrorMessage(room), latestRoom: structuredClone(room) };
      if (actionId && (room.recentActionIds || []).includes(actionId)) {
        return { noBump: true };
      }
      if (playerId && room.currentPlayerId !== playerId) {
        return { noBump: true };
      }
      if (room.phase !== 'AUCTION' || !room.currentPlayerId) return { error: 'No active player to skip.' };
      const team = room.teams.find((t) => t.id === teamId);
      if (!team || team.quit) return { error: 'Team not found.' };
      if (!verifyTeamSecret(team, secretToken)) return { error: 'Unauthorized skip for this team seat.', status: 403 };
      if (room.highestBidderId === team.id) return { error: 'You cannot skip while you hold the highest bid!' };

      if (actionId) {
        room.recentActionIds = [actionId, ...(room.recentActionIds || [])].slice(0, 30);
      }

      const skipped = new Set(room.skippedTeamIds || []);
      if (skipped.has(team.id)) {
        return { noBump: true };
      }
      skipped.add(team.id);
      room.skippedTeamIds = Array.from(skipped);

      const eligible = getEligibleTeams(room);
      if (room.highestBid === null) {
        if (!eligible.some((t) => !skipped.has(t.id))) resolveCurrentLot(room, 'All teams skipped');
      } else {
        const nextMin = getMinIncrementForBidCount(room.bidCount || 0);
        const anyOther = eligible.some(
          (t) => t.id !== room.highestBidderId && !skipped.has(t.id) && getMaxBidAllowed(t) >= room.highestBid + nextMin
        );
        if (!anyOther) resolveCurrentLot(room, 'All opponents passed');
      }
      return {};
    });
  }

  async function submitRoles({ roomId, teamId, secretToken, captainId, wicketkeeperId, impactPlayerId, clientVersion, reqSession = undefined }) {
    const cleanClientVer = sanitizeClientVersion(clientVersion) || 'older';
    return runRoomTx(roomId, (room) => {
      const teamCheck = room.teams.find((t) => t.id === teamId);
      const accessCheck = teamCheck ? checkSeatAccess(teamCheck, secretToken, reqSession) : null;
      if (accessCheck && !accessCheck.ok) {
        return { error: accessCheck.error, status: accessCheck.status, authRequired: Boolean(accessCheck.authRequired), sessionReplaced: Boolean(accessCheck.sessionReplaced) };
      }
      if (teamCheck && verifyTeamSecret(teamCheck, secretToken)) {
        syncTeamClientVersion(room, teamCheck.id, cleanClientVer);
        reconcileVersionPause(room);
      }
      if (room.paused) return { error: getPausedErrorMessage(room) };
      if (room.phase !== 'ROLE_SELECTION') return { error: 'Role selection is not open.' };
      const team = room.teams.find((t) => t.id === teamId);
      if (!team) return { error: 'Team not found.' };
      if (!verifyTeamSecret(team, secretToken)) return { error: 'Unauthorized role submission.', status: 403 };
      if (team.roles?.confirmed && team.roles?.autoAssigned) {
        return { error: 'Time expired - random roles were already locked in for your team.' };
      }
      if ((team.squad?.length || 0) < MAX_SQUAD_SIZE) {
        team.disqualified = true;
        team.roles = { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: true };
        return { error: `Incomplete squad (${team.squad?.length || 0}/12). Teams without 12 players are disqualified.` };
      }
      const has = (id) => id && team.squad.some((p) => (p.id || p) === id);
      if (!has(captainId) || !has(wicketkeeperId) || !has(impactPlayerId)) {
        return { error: 'Please manually select Captain, Wicketkeeper, and Impact Player from your squad.' };
      }
      if (team.squad.length >= 3 && (impactPlayerId === captainId || impactPlayerId === wicketkeeperId)) {
        return { error: 'Impact Player (12th man) must be different from Captain and Wicketkeeper.' };
      }
      team.roles = { captainId, wicketkeeperId, impactPlayerId, confirmed: true, autoAssigned: false };
      const allDone = room.teams.every((t) => t.quit || t.disqualified || (t.squad?.length || 0) < MAX_SQUAD_SIZE || t.roles?.confirmed);
      if (allDone) room.roleSelectionEndsAt = null;
      return { checkpoint: true };
    });
  }

  async function togglePause({ roomId, teamId, secretToken, pause, clientVersion, reqSession = undefined }) {
    const cleanClientVer = sanitizeClientVersion(clientVersion);
    return runRoomTx(roomId, (room) => {
      const sender = room.teams.find((t) => t.id === teamId);
      const access = checkSeatAccess(sender, secretToken, reqSession);
      if (!access.ok) return { error: access.error, status: access.status, authRequired: Boolean(access.authRequired), sessionReplaced: Boolean(access.sessionReplaced) };
      if (!sender?.isHost) return { error: 'Only the room creator / host can pause or resume the game.' };
      if (cleanClientVer) syncTeamClientVersion(room, sender.id, cleanClientVer);
      if (!['PRE_START', 'AUCTION', 'LOT_RESULT', 'ROLE_SELECTION'].includes(room.phase)) {
        return { error: 'Pause is available during active auction or role selection.' };
      }

      const wantPause = pause !== undefined ? Boolean(pause) : !room.paused;
      const now = Date.now();

      if (wantPause) {
        if (room.paused) return { noBump: true };
        freezeRoomTimers(room, now, 'HOST', sender.name);
      } else {
        if (!room.paused) return { noBump: true };
        restoreRoomTimers(room, now);
      }
      return { checkpoint: true };
    });
  }

  async function analyzeTeams({ roomId, teamId, secretToken, reqSession = undefined }) {
    return runRoomTx(roomId, (room) => {
      if (room.paused) return { error: getPausedErrorMessage(room) };
      if (room.phase !== 'ROLE_SELECTION') return { error: 'Auction must finish before analyzing teams.' };
      const sender = room.teams.find((t) => t.id === teamId);
      const access = checkSeatAccess(sender, secretToken, reqSession);
      if (!access.ok) return { error: access.error, status: access.status, authRequired: Boolean(access.authRequired), sessionReplaced: Boolean(access.sessionReplaced) };

      const unconfirmed = room.teams.filter((t) => !t.quit && !t.disqualified && (t.squad?.length || 0) >= MAX_SQUAD_SIZE && !t.roles.confirmed);
      if (unconfirmed.length > 0) {
        return { error: `Waiting for ${unconfirmed.map((t) => t.name).join(', ')} to manually choose and lock in Captain, WK & Impact Player.` };
      }

      const evaluated = room.teams.map((tm) => scoreSingleTeam(tm));
      evaluated.sort((a, b) => {
        if (a.disqualified !== b.disqualified) return a.disqualified ? 1 : -1;
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        return b.avgOverall - a.avgOverall;
      });
      evaluated.forEach((entry, idx) => {
        entry.rank = idx + 1;
        entry.isWinner = idx === 0 && !entry.disqualified;
      });

      const criteriaLabels = [
        { key: 'topOrderBatting', label: 'Top-Order Batting' },
        { key: 'middleOrderBatting', label: 'Middle-Order Batting' },
        { key: 'lowerOrderBatting', label: 'Lower-Order Batting' },
        { key: 'paceBowling', label: 'Pace Bowling' },
        { key: 'spinBowling', label: 'Spin Bowling' },
        { key: 'lrCombination', label: 'L/R Bat & Bowl Combo' },
        { key: 'overallBalance', label: 'Team Balance' },
        { key: 'captaincy', label: 'Captaincy' },
        { key: 'wicketkeeping', label: 'Wicketkeeper' },
        { key: 'impactPlayer', label: 'Impact Player' },
        { key: 'fieldingQuality', label: 'Fielding Quality' }
      ];
      const winner = evaluated.find((e) => e.isWinner) || null;
      const hydratedTeamsForSim = room.teams.map((t) => ({
        ...t,
        squad: (t.squad || []).map(hydrateSquadEntry).filter(Boolean)
      }));
      const season = simulateIplSeason(evaluated, hydratedTeamsForSim);

      evaluated.forEach((entry) => {
        const coinBreakdown = computeMatchCoinBreakdown({
          teamId: entry.teamId,
          rank: entry.rank,
          totalScore: entry.totalScore,
          teamCount: room.teams.length,
          disqualified: entry.disqualified,
          season
        });
        entry.rankCoins = coinBreakdown.rankCoins;
        entry.tournamentCoins = coinBreakdown.tournamentCoins;
        entry.tournamentCoinReasons = coinBreakdown.tournamentCoinReasons;
        entry.coinsEarned = coinBreakdown.totalCoins;
      });

      room.analysis = {
        generatedAt: Date.now(),
        winnerTeamId: winner?.teamId || null,
        winnerTeamName: winner?.teamName || 'No Qualified Winner',
        criteriaLabels,
        standings: evaluated,
        season
      };
      room.finishedAt = Date.now();
      room.phase = 'ANALYZED';
      room.expiresAt = room.finishedAt + finishedExpireMs;
      return { checkpoint: true };
    });
  }

  async function syncTeamVersion({ roomId, teamId, clientAppVersion }) {
    if (!roomId || !teamId || teamId === 'SPECTATOR') return null;
    const reportedVer = sanitizeClientVersion(clientAppVersion) || 'older';
    return runRoomTx(roomId, (room) => {
      const vChanged = syncTeamClientVersion(room, teamId, reportedVer);
      const pChanged = reconcileVersionPause(room);
      return (vChanged || pChanged) ? { checkpoint: true } : { noBump: true };
    });
  }

  async function findActiveSeatForAccount(emailKey) {
    if (!emailKey) return null;
    const rtdb = getRtdb();
    const now = Date.now();
    let roomsList = [];
    if (!rtdb) {
      roomsList = Array.from(memoryRooms.values());
    } else {
      const got = await rtdb.getWithEtag(COLLECTION).catch(() => null);
      if (got?.exists && got.data && typeof got.data === 'object') {
        roomsList = Object.values(got.data).map((raw) => normalizeRtdbRoom(raw)).filter(Boolean);
      }
    }

    let best = null;
    for (const room of roomsList) {
      if (!room?.roomId) continue;
      if (room.expiresAt && now >= room.expiresAt) continue;
      if (Array.isArray(room.kickedEmailKeys) && room.kickedEmailKeys.includes(emailKey)) continue;
      const seat = (room.teams || []).find(
        (t) => t.accountEmailKey === emailKey && !t.quit && !t.kicked
      );
      if (!seat) continue;
      const actAt = Number(room.lastActivityAt || room.createdAt || 0);
      if (!best || actAt > best.actAt) {
        best = {
          actAt,
          roomId: room.roomId,
          phase: room.phase,
          teamId: seat.id,
          teamName: seat.name,
          round: room.round || 1,
          lotNumber: room.lotIndex >= 0 ? room.lotIndex + 1 : 0
        };
      }
    }
    if (!best) return null;
    const { actAt: _omit, ...summary } = best;
    return summary;
  }

  async function takeoverSeatForAccount({ emailKey, nextSessionId, clientVersion = null }) {
    if (!emailKey || !nextSessionId) return null;
    const active = await findActiveSeatForAccount(emailKey);
    if (!active?.roomId) return null;
    const cleanClientVer = clientVersion ? sanitizeClientVersion(clientVersion) : null;
    let rotatedSecret = null;
    let assignedTeamId = active.teamId;

    const out = await runRoomTx(active.roomId, (room) => {
      const seat = (room.teams || []).find(
        (t) => (t.id === active.teamId || t.accountEmailKey === emailKey) && !t.quit && !t.kicked
      );
      if (!seat) return { noBump: true };
      seat.secret = generateSecretToken();
      seat.activeSessionId = nextSessionId;
      if (cleanClientVer) {
        syncTeamClientVersion(room, seat.id, cleanClientVer);
        reconcileVersionPause(room);
      }
      rotatedSecret = seat.secret;
      assignedTeamId = seat.id;
      appendRoomAudit(room, { type: 'DEVICE_TAKEOVER', teamId: seat.id, teamName: seat.name });
      return { checkpoint: true };
    });

    if (!out?.room || !rotatedSecret) return null;
    return {
      roomId: out.room.roomId,
      teamId: assignedTeamId,
      secretToken: rotatedSecret,
      state: serializeRoom(out.room, assignedTeamId)
    };
  }

  async function getState({ roomId, clientVersion, fresh = false, teamId = null, clientAppVersion = null, reqSession = undefined }) {
    const rtdb = getRtdb();
    const now = Date.now();
    const reportedVer = (teamId && teamId !== 'SPECTATOR')
      ? (sanitizeClientVersion(clientAppVersion) || 'older')
      : null;

    const checkViewerSession = (r) => {
      if (!teamId || teamId === 'SPECTATOR' || reqSession === undefined) return null;
      const viewerTeam = (r.teams || []).find((t) => t.id === teamId);
      if (viewerTeam?.activeSessionId && reqSession?.sid !== viewerTeam.activeSessionId) {
        return {
          error: 'You were signed out because your game continued on another device.',
          status: 401,
          authRequired: true,
          sessionReplaced: true
        };
      }
      return null;
    };

    if (!rtdb) {
      const room = memoryRooms.get(roomId);
      if (!room) return { error: 'Room not found.', status: 404 };
      if (room.expiresAt && now >= room.expiresAt) {
        evictLocalRoom(roomId);
        return {
          error: room.phase === 'ANALYZED' ? 'Game ended - room deleted 15 minutes after results.' : 'Room expired due to inactivity.',
          status: 404,
          expired: true
        };
      }
      const sessErr = checkViewerSession(room);
      if (sessErr) return sessErr;
      const verChanged = syncTeamClientVersion(room, teamId, reportedVer);
      const pauseChanged = reconcileVersionPause(room);
      const timeChanged = advanceTimeIfNeeded(room, roleSelectionTimerMs);
      if (verChanged || pauseChanged) {
        room.version = (room.version || 0) + 1;
      }
      const changed = verChanged || pauseChanged || timeChanged;
      if (changed) {
        refreshExpiry(room);
        cacheRoom(room);
      }
      if (!fresh && !changed && clientVersion && Number(clientVersion) === room.version) return { unchanged: true };
      return { room };
    }

    if (now - lastSweepAt >= SWEEP_INTERVAL_MS) {
      sweepExpiredRooms().catch(() => {});
    }

    let room = null;
    const cached = roomCache.get(roomId);
    const hasDueDeadline = (r, t) => Boolean(
      r &&
      !r.paused &&
      ((r.phase === 'PRE_START' && r.startingEndsAt && t >= r.startingEndsAt) ||
      (r.phase === 'AUCTION' && ((r.timerEndsAt && t >= r.timerEndsAt + BID_GRACE_MS) || (!r.timerEndsAt && r.highestBid === null && r.idleEndsAt && t >= r.idleEndsAt + BID_GRACE_MS))) ||
      (r.phase === 'LOT_RESULT' && r.lotResultEndsAt && t >= r.lotResultEndsAt) ||
      (r.phase === 'ROLE_SELECTION' && r.roleSelectionEndsAt && t >= r.roleSelectionEndsAt))
    );
    // Warm cache lets staggered multi-player polls share 1 read; even fresh=1 reuses a sub-450ms warm read unless a timer deadline just fired
    const maxCacheAgeMs = fresh
      ? (cached && !hasDueDeadline(cached.room, now) ? 450 : 0)
      : 1100;
    const cacheFreshEnough = Boolean(
      cached &&
      now - cached.cachedAt < maxCacheAgeMs &&
      (!clientVersion || cached.room.version >= Number(clientVersion))
    );

    if (cacheFreshEnough) {
      room = cached.room;
    } else {
      const got = await rtdb.getWithEtag(`${COLLECTION}/${roomId}`);
      if (!got.exists) return { error: 'Room not found.', status: 404 };
      room = normalizeRtdbRoom(got.data);
      cacheRoom(room);
    }

    if (room.expiresAt && now >= room.expiresAt) {
      await deleteRoomCompletely(roomId);
      return {
        error: room.phase === 'ANALYZED' ? 'Game ended - room deleted 15 minutes after results.' : 'Room expired due to inactivity.',
        status: 404,
        expired: true
      };
    }
    const sessErr = checkViewerSession(room);
    if (sessErr) return sessErr;
    const needsVersionSync = needsVersionSyncCheck(room, teamId, reportedVer);
    const needsTimeAdvance = hasDueDeadline(room, now);

    if (needsTimeAdvance || needsVersionSync) {
      const txKey = needsVersionSync ? `${roomId}:${teamId || 'sync'}` : roomId;
      if (!timeAdvanceInFlight.has(txKey)) {
        const p = runRoomTx(roomId, (txRoom) => {
          const vChanged = syncTeamClientVersion(txRoom, teamId, reportedVer);
          const pChanged = reconcileVersionPause(txRoom);
          return (vChanged || pChanged) ? { checkpoint: true } : { noBump: true };
        }).finally(() => {
          timeAdvanceInFlight.delete(txKey);
        });
        timeAdvanceInFlight.set(txKey, p);
      }
      return timeAdvanceInFlight.get(txKey);
    }
    if (!fresh && clientVersion && Number(clientVersion) === room.version) {
      return { unchanged: true };
    }
    return { room };
  }

  async function kickTeam({ roomId, hostTeamId, targetTeamId, secretToken, actorEmailKey = null, meta = null }) {
    if (!roomId || !hostTeamId || !targetTeamId) {
      return { error: 'Invalid kick request.', status: 400 };
    }
    if (hostTeamId === targetTeamId) {
      return { error: 'Host cannot kick their own team. Use Quit instead.', status: 400 };
    }
    return runRoomTx(roomId, (room) => {
      if (room.phase === 'ANALYZED') {
        return { error: 'Cannot kick players after final results are locked.', status: 400 };
      }
      const host = room.teams.find((t) => t.id === hostTeamId);
      const isVerifiedHost = Boolean(
        host &&
        !host.quit &&
        host.isHost === true &&
        room.hostTeamId === host.id &&
        verifyTeamSecret(host, secretToken) &&
        (!host.accountEmailKey || actorEmailKey === host.accountEmailKey)
      );
      if (!isVerifiedHost) {
        appendRoomAudit(room, { type: 'KICK_BLOCKED', actorId: hostTeamId, targetTeamId, meta });
        return { error: 'Unauthorized: only the verified room admin can kick players.', status: 403 };
      }

      const idx = room.teams.findIndex((t) => t.id === targetTeamId);
      if (idx === -1) return { error: 'Player not found in this room.', status: 404 };
      const target = room.teams[idx];
      if (target.isHost) return { error: 'Cannot kick the room admin.', status: 400 };
      if (target.quit) return { error: 'This player has already left or been removed.', status: 400 };

      room.kickedTeamIds = Array.from(new Set([...(room.kickedTeamIds || []), target.id]));
      if (target.accountEmailKey) {
        room.kickedEmailKeys = Array.from(new Set([...(room.kickedEmailKeys || []), target.accountEmailKey]));
      }
      appendRoomAudit(room, { type: 'HOST_KICK', hostId: host.id, hostName: host.name, targetId: target.id, targetName: target.name, meta });

      if (room.phase === 'LOBBY') {
        room.teams.splice(idx, 1);
        return { checkpoint: true };
      }

      target.kicked = true;
      target.quit = true;
      target.disqualified = true;
      target.roles = { captainId: '', wicketkeeperId: '', impactPlayerId: '', confirmed: true };

      if (room.teams.every((t) => t.quit)) {
        return { deleteRoom: true };
      }

      if (room.phase === 'PRE_START') {
        const active = room.teams.filter((t) => !t.quit);
        if (active.length > 0 && !room.startingEndsAt && active.every((t) => (room.readyTeamIds || []).includes(t.id))) {
          room.startingEndsAt = Date.now() + PRE_START_COUNTDOWN_MS;
        }
      }

      if (room.phase === 'AUCTION' && room.currentPlayerId) {
        const skipped = new Set(room.skippedTeamIds || []);
        skipped.add(target.id);
        room.skippedTeamIds = Array.from(skipped);
        const eligible = getEligibleTeams(room);
        if (room.highestBid === null) {
          if (!eligible.some((t) => !skipped.has(t.id))) resolveCurrentLot(room, 'AFK player removed; remaining passed');
        } else if (room.highestBidderId !== target.id) {
          const nextMin = getMinIncrementForBidCount(room.bidCount || 0);
          const anyOther = eligible.some(
            (t) => t.id !== room.highestBidderId && !skipped.has(t.id) && getMaxBidAllowed(t) >= room.highestBid + nextMin
          );
          if (!anyOther) resolveCurrentLot(room, 'AFK player removed; lot resolved');
        }
      }

      if (room.phase === 'ROLE_SELECTION') {
        const allDone = room.teams.every((t) => t.quit || t.disqualified || (t.squad?.length || 0) < MAX_SQUAD_SIZE || t.roles?.confirmed);
        if (allDone) room.roleSelectionEndsAt = null;
      }

      reconcileVersionPause(room);
      return { checkpoint: true };
    });
  }

  async function syncTeamMallet({ roomId, emailKey, equippedMallet }) {
    if (!roomId || !emailKey) return { ok: false };
    return runRoomTx(roomId, (room) => {
      const target = room.teams.find((t) => t.accountEmailKey === emailKey);
      if (!target) return { noBump: true };
      const cleanMallet = equippedMallet === 'thor_mallet' ? 'thor_mallet' : 'default';
      if (target.equippedMallet === cleanMallet) return { noBump: true };
      target.equippedMallet = cleanMallet;
      return { checkpoint: true };
    }).catch(() => ({ ok: false }));
  }

  return { createRoom, joinRoom, leaveRoom, kickTeam, rejoinRoom, startGame, markReady, placeBid, skipLot, togglePause, submitRoles, analyzeTeams, getState, syncTeamVersion, syncTeamMallet, subscribeRoom, getUnsoldAnalytics, findActiveSeatForAccount, takeoverSeatForAccount };
}
