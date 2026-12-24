import React, { useEffect, useRef, useState } from 'react';
import { AUCTION_APP_VERSION as APP_VERSION, AUCTION_APP_VERSION } from '../../auction/version.js';

export { AUCTION_APP_VERSION };
import { CollectorTriviaCard, MobileTeamsBench, RoundTablePodsColumn } from '../components/AuctionHorseshoe';
import TournamentSimModal from '../components/TournamentSimModal';
import {
  AuctionAuthView,
  AuctionProfileModal,
  AuctionProfilePill,
  AuctionRankBadge,
  AuctionStoreModal,
  PublicProfileModal
} from '../components/AuctionAccountUI';
import { ThorMalletSold } from '../components/ThorMallet';
import { subscribeLivePulse } from '../lib/firebaseAuction';
import './AuctionGame.css';

let gavelArrayBufferPromise = null;
let gavelDecodedBuffer = null;

function fetchGavelArrayBuffer() {
  if (typeof window === 'undefined') return null;
  if (!gavelArrayBufferPromise) {
    gavelArrayBufferPromise = fetch('/audio/gavel-1588.mp3')
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
  }
  return gavelArrayBufferPromise;
}

function trimAndNormalizeBuffer(ctx, decoded) {
  if (!decoded || decoded.length === 0) return decoded;
  const sr = decoded.sampleRate;
  const chData = decoded.getChannelData(0);
  // Trim leading silence so gavel crack hits cleanly on exact animation impact frames
  let startSample = 0;
  for (let i = 0; i < chData.length; i++) {
    if (Math.abs(chData[i]) > 0.035) {
      startSample = Math.max(0, i - Math.floor(sr * 0.002));
      break;
    }
  }
  const slicedLen = Math.max(1, decoded.length - startSample);
  let peak = 0;
  for (let i = startSample; i < decoded.length; i++) {
    const abs = Math.abs(chData[i]);
    if (abs > peak) peak = abs;
  }
  const scale = peak > 0.01 ? 0.94 / peak : 1;
  const out = ctx.createBuffer(1, slicedLen, sr);
  const outData = out.getChannelData(0);
  for (let i = 0; i < slicedLen; i++) {
    outData[i] = chData[startSample + i] * scale;
  }
  return out;
}

async function ensureGavelBuffer(ctx) {
  if (!ctx) return null;
  if (gavelDecodedBuffer) return gavelDecodedBuffer;
  try {
    const raw = await fetchGavelArrayBuffer();
    if (!raw) return null;
    const decoded = await ctx.decodeAudioData(raw.slice(0));
    gavelDecodedBuffer = trimAndNormalizeBuffer(ctx, decoded);
    return gavelDecodedBuffer;
  } catch {
    return null;
  }
}

function useIsDesktopArena() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width: 1025px)').matches : true
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1025px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return isDesktop;
}
const formatINR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

function getPlayerStatFlags(player, stats) {
  const st = stats || player?.stats || {};
  const wkts = Number(st.wickets || 0);
  const runs = Number(st.runs || 0);
  const isPartTimeBat = Boolean(player?.isPartTimeBatter);
  const isPartTimeBowl = Boolean(player?.isPartTimeBowler);
  const showBat = player?.countsAsBatter !== undefined
    ? Boolean(player.countsAsBatter || isPartTimeBat)
    : (player?.role !== 'Bowler' || runs >= 180);
  const showBowl = player?.countsAsBowler !== undefined
    ? Boolean(player.countsAsBowler || isPartTimeBowl)
    : (player?.role === 'Bowler' ||
      (player?.role === 'All-Rounder' && Boolean(player?.specialtyTag || (player?.bowlingType && player.bowlingType !== 'None' && wkts >= 3))));
  return { showBat, showBowl, isPartTimeBat, isPartTimeBowl };
}

function getPlayerStatBoxes(player, stats) {
  const st = stats || {};
  const wkts = Number(st.wickets || 0);
  const mats = Number(st.matches || 0);
  const rawBsr = Number(st.bowlingStrikeRate || 0);
  const bsr = rawBsr > 0
    ? rawBsr
    : (wkts > 0 && mats > 0 && player?.bowlingType && player.bowlingType !== 'None'
      ? Math.round(Math.min(60, Math.max(11.5, ((player.role === 'Bowler' ? 22.2 : 18.0) * mats) / wkts)) * 10) / 10
      : 0);
  const { showBat, showBowl } = getPlayerStatFlags(player, st);

  if (showBat && showBowl) {
    return [
      { label: 'MAT', value: st.matches || '-' },
      { label: 'RUNS', value: st.runs || '-' },
      { label: 'SR', value: st.strikeRate ? Number(st.strikeRate).toFixed(1) : '-' },
      { label: 'AVG', value: st.average ? Number(st.average).toFixed(1) : '-' },
      { label: 'WKTS', value: st.wickets || '-' },
      { label: 'ECON', value: st.economy ? Number(st.economy).toFixed(2) : '-' },
      { label: 'B.SR', value: bsr > 0 ? bsr.toFixed(1) : '-', title: 'Bowling Strike Rate (Balls per Wicket)' }
    ];
  }

  if (showBowl) {
    return [
      { label: 'MAT', value: st.matches || '-' },
      { label: 'WKTS', value: st.wickets || '-' },
      { label: 'ECON', value: st.economy ? Number(st.economy).toFixed(2) : '-' },
      { label: 'B.SR', value: bsr > 0 ? bsr.toFixed(1) : '-', title: 'Bowling Strike Rate (Balls per Wicket)' }
    ];
  }

  return [
    { label: 'MAT', value: st.matches || '-' },
    { label: 'RUNS', value: st.runs || '-' },
    { label: 'SR', value: st.strikeRate ? Number(st.strikeRate).toFixed(1) : '-' },
    { label: 'AVG', value: st.average ? Number(st.average).toFixed(1) : '-' }
  ];
}

function getBowlingArmBadge(player, stats) {
  const { showBowl, isPartTimeBowl } = getPlayerStatFlags(player, stats);
  const style = player?.bowlingStyle || '';
  if (!showBowl || !style || style === 'None') return null;
  const isLeft = /left-arm|slow left/i.test(style);
  const isWrist = player?.bowlingType === 'Spin' && /legbreak|wrist|mystery|googly/i.test(style);
  const isFinger = player?.bowlingType === 'Spin' && /offbreak|orthodox/i.test(style);
  const spinSub = player?.bowlingType === 'Spin'
    ? (isWrist && isFinger ? 'WRIST & FINGER' : isWrist ? 'WRIST SPIN' : isFinger ? 'FINGER SPIN' : null)
    : null;
  const spinSubClass = isWrist && isFinger ? 'ag-pill-spin-both' : isWrist ? 'ag-pill-spin-wrist' : 'ag-pill-spin-finger';
  const typeTag = player?.bowlingType === 'Pace' ? 'PACE' : player?.bowlingType === 'Spin' ? 'SPIN' : 'BOWL';
  return {
    isLeft,
    isPartTime: isPartTimeBowl,
    label: isLeft ? `🤚 LEFT-ARM ${typeTag}` : `RIGHT-ARM ${typeTag}`,
    shortLabel: isLeft ? `L-ARM ${typeTag}` : `R-ARM ${typeTag}`,
    spinSub,
    spinSubClass,
    title: isPartTimeBowl ? `Part-Time Bowler: ${style}` : style
  };
}

function renderPlayerStatGrid(player, stats, extraClass = '') {
  const boxes = getPlayerStatBoxes(player, stats);
  const colClass = boxes.length === 4 ? 'cols-4' : boxes.length === 7 ? 'cols-7' : '';
  return (
    <div className={`ag-stats-grid ${colClass} ${extraClass}`.trim()}>
      {boxes.map((box) => (
        <div key={box.label} className="ag-stat-box" title={box.title || undefined}>
          <span>{box.label}</span>
          <strong>{box.value}</strong>
        </div>
      ))}
    </div>
  );
}

const SQUAD_ORDER_GROUPS = [
  { key: 'open', title: '1. OPENING / TOP ORDER', badge: 'OPEN', rank: 1 },
  { key: 'mid', title: '2. MIDDLE ORDER', badge: 'MID', rank: 2 },
  { key: 'low', title: '3. LOWER ORDER / FINISHER', badge: 'LOW', rank: 3 },
  { key: 'bowl', title: '4. BOWLERS', badge: 'BOWL', rank: 4 }
];

function getSquadOrderKey(player) {
  if (!player) return 'mid';
  if ((player.displayRole || player.role) === 'Bowler' && !player.isPartTimeBatter) return 'bowl';
  if (player.battingPosition === 'Top Order') return 'open';
  if (player.battingPosition === 'Middle Order') return 'mid';
  return 'low';
}

function compareSquadPlayers(a, b) {
  const rankMap = { open: 1, mid: 2, low: 3, bowl: 4 };
  const ka = getSquadOrderKey(a);
  const kb = getSquadOrderKey(b);
  if (ka !== kb) return rankMap[ka] - rankMap[kb];
  if (ka === 'bowl') {
    const typeA = a?.bowlingType === 'Pace' ? 0 : 1;
    const typeB = b?.bowlingType === 'Pace' ? 0 : 1;
    if (typeA !== typeB) return typeA - typeB;
    const econDiff = Number(a?.stats?.economy || 99) - Number(b?.stats?.economy || 99);
    if (econDiff !== 0) return econDiff;
  } else {
    const srDiff = Number(b?.stats?.strikeRate || 0) - Number(a?.stats?.strikeRate || 0);
    if (srDiff !== 0) return srDiff;
  }
  return String(a?.name || '').localeCompare(String(b?.name || ''));
}

function groupSquadByOrder(squad = []) {
  const buckets = { open: [], mid: [], low: [], bowl: [] };
  for (const player of squad) {
    buckets[getSquadOrderKey(player)].push(player);
  }
  return SQUAD_ORDER_GROUPS
    .map((group) => ({
      ...group,
      players: buckets[group.key].sort(compareSquadPlayers)
    }))
    .filter((group) => group.players.length > 0);
}

function PlayerRoleIcons({ player }) {
  if (!player) return null;
  const { showBat: isBatCapable, showBowl, isPartTimeBat, isPartTimeBowl } = getPlayerStatFlags(player);
  const isLHB = player.battingStyle === 'LHB';
  const batCode = `${isLHB ? 'LHB' : 'RHB'}${isPartTimeBat ? ' (Part-Time)' : ''}`;
  const isPace = showBowl && player.bowlingType === 'Pace';
  const isSpin = showBowl && player.bowlingType === 'Spin';
  const isLeftArm = /left-arm|slow left/i.test(player.bowlingStyle || '');
  const armPrefix = isLeftArm ? 'LH' : 'RH';
  const isOffOrOrtho = /offbreak|orthodox/i.test(player.bowlingStyle || '') && !/legbreak|googly|wrist|mystery/i.test(player.bowlingStyle || '');
  const ptSuffix = isPartTimeBowl ? ' (Part-Time)' : '';
  const spinCode = `${armPrefix}.${isOffOrOrtho ? 'OS' : 'LS'}${ptSuffix}`;
  const paceCode = `${armPrefix}.PACE${ptSuffix}`;
  const isWK = player.role === 'Wicketkeeper';

  return (
    <span className="ag-role-icons">
      {player.isOverseas && (
        <span className="ag-role-sym" data-tip="OS" title="OS" aria-label="OS">
          ✈️
        </span>
      )}
      {isBatCapable && (
        <span className={`ag-role-sym ${isPartTimeBat ? 'is-parttime' : ''}`.trim()} data-tip={batCode} title={batCode} aria-label={batCode}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={{ transform: isLHB ? 'scaleX(-1)' : 'none' }}>
            {/* Realistic cricket bat handle + willow blade angled cleanly right (RHB) or flipped left (LHB) */}
            <path d="M4.2 19.8l3.6-3.6" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M5.4 18.6l1.3-1.3" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M8.5 14.2L17.4 5.3c.7-.7 1.8-.7 2.5 0l.8.8c.7.7.7 1.8 0 2.5l-8.9 8.9c-.6.6-1.4.8-2.2.4l-1.5-.8c-.5-.4-.6-1.2-.2-1.8l.6-1.1z" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M10.4 15.8l8-8" stroke="#b45309" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
          </svg>
        </span>
      )}
      {isWK && (
        <span className="ag-role-sym ag-sym-wk" data-tip="WK" title="WK" aria-label="WK">
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
            <path d="M7 11V7a1.5 1.5 0 0 1 3 0v3M10 10V5.5a1.5 1.5 0 0 1 3 0V10M13 10V6.5a1.5 1.5 0 0 1 3 0v4.5M16 12.5V9a1.5 1.5 0 0 1 3 0v4.5c0 4.2-2.8 7-6.5 7S6 17.7 6 13.5V11a1.5 1.5 0 0 1 3 0" fill="#10b981" fillOpacity="0.28" stroke="#34d399" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
      {isPace && (
        <span className={`ag-role-sym ${isPartTimeBowl ? 'is-parttime' : ''}`.trim()} data-tip={paceCode} title={paceCode} aria-label={paceCode}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M2 8.2h4.2M1.2 12h4.6M2.4 15.8h4" stroke="#cbd5e1" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="15.2" cy="12" r="6.4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.1" />
            <path d="M12.7 7.1c1.6 3.1 1.6 6.7 0 9.8" fill="none" stroke="#334155" strokeWidth="1.3" strokeDasharray="1.8 1.3" />
          </svg>
        </span>
      )}
      {isSpin && (
        <span className={`ag-role-sym ${isPartTimeBowl ? 'is-parttime' : ''}`.trim()} data-tip={spinCode} title={spinCode} aria-label={spinCode}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="12" cy="12" r="5.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.1" />
            <path d="M10.1 7.6c1.3 2.8 1.3 6 0 8.8" fill="none" stroke="#334155" strokeWidth="1.2" strokeDasharray="1.6 1.2" />
            <path d="M4.6 7.3C6.8 3.8 12.1 2.7 16.3 4.5" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M16.5 2.5l1.3 2.6-2.8.5" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M19.4 16.7C17.2 20.2 11.9 21.3 7.7 19.5" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      )}
    </span>
  );
}

function summarizeLR(squad = []) {
  const lhb = squad.filter((x) => getPlayerStatFlags(x).showBat && x.battingStyle === 'LHB').length;
  const rhb = squad.filter((x) => getPlayerStatFlags(x).showBat && x.battingStyle === 'RHB').length;
  const lArm = squad.filter((x) => getPlayerStatFlags(x).showBowl && /left-arm|slow left/i.test(x.bowlingStyle || '')).length;
  const rArm = squad.filter((x) => getPlayerStatFlags(x).showBowl && x.bowlingStyle && x.bowlingStyle !== 'None' && !/left-arm|slow left/i.test(x.bowlingStyle)).length;
  return { lhb, rhb, lArm, rArm };
}

function SquadRosterContent({
  team,
  myTeamId,
  liveStatsMap,
  onClose,
  onInspectPlayer,
  canKick = false,
  kickArmed = false,
  onArmKick = null,
  onCancelKick = null,
  onConfirmKick = null
}) {
  if (!team) return null;
  const lr = team.squad.length > 0 ? summarizeLR(team.squad) : null;
  return (
    <>
      <div className="ag-team-sheet-hdr">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <span style={{ width: 13, height: 13, borderRadius: '50%', background: team.theme?.color || '#38bdf8', flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: '1rem', lineHeight: 1.25 }}>
              {team.name}{team.id === myTeamId ? ' ★' : ''}{team.isHost ? ' 👑' : ''}
            </h3>
            <span className="ag-muted-xs">{team.squadCount}/12 Players • OS {team.overseasCount}/4 • {formatINR(team.purse)} left</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {canKick && (
            kickArmed ? (
              <span className="ag-kick-confirm-row">
                <button type="button" className="ag-btn ag-kick-btn is-armed" onClick={() => onConfirmKick?.(team.id)}>
                  Confirm Kick
                </button>
                <button type="button" className="ag-kick-cancel-btn" onClick={() => onCancelKick?.()} aria-label="Cancel kick">
                  ✕
                </button>
              </span>
            ) : (
              <button type="button" className="ag-btn ag-kick-btn" onClick={() => onArmKick?.(team.id)} title="Remove AFK player from room">
                Kick AFK
              </button>
            )
          )}
          <button type="button" className="ag-icon-btn" onClick={onClose} aria-label="Close squad table">✕</button>
        </div>
      </div>
      {lr && (
        <div className="ag-lr-summary" style={{ marginBottom: 10 }}>
          <span className="ag-lr-chip">LHB: {lr.lhb} • RHB: {lr.rhb}</span>
          <span className="ag-lr-chip">L-Arm: {lr.lArm} • R-Arm: {lr.rArm}</span>
        </div>
      )}
      {team.squad.length === 0 ? (
        <p className="ag-muted" style={{ margin: '8px 0 2px' }}>No players bought yet.</p>
      ) : (
        <div className="ag-roster-groups">
          {groupSquadByOrder(team.squad).map((group) => (
            <div key={group.key} className="ag-roster-group">
              <div className={`ag-roster-sec-hdr is-${group.key}`}>
                <span>{group.title} ({group.players.length})</span>
              </div>
              {group.players.map((sp) => {
                const st = liveStatsMap[sp.id]?.stats || sp.stats;
                const statText = group.key === 'bowl'
                  ? (st?.economy ? `${Number(st.economy).toFixed(2)} EC` : '')
                  : (st?.strikeRate ? `${Number(st.strikeRate).toFixed(1).replace(/\.0$/, '')} SR` : '');
                return (
                  <div key={sp.id} className="ag-squad-row">
                    <span className="ag-squad-name-wrap">
                      <span className={`ag-pos-badge is-${group.key}`}>{group.badge}</span>
                      <PlayerRoleIcons player={sp} />
                      <span className="ag-squad-name-txt">{sp.name}</span>
                    </span>
                    <div className="ag-squad-row-right">
                      {statText && <span className="ag-squad-stat">{statText}</span>}
                      <strong className="ag-squad-price">{formatINR(sp.boughtPrice)}</strong>
                      <button
                        type="button"
                        className="ag-plus-btn"
                        onClick={() => onInspectPlayer(sp)}
                        title={`View ${sp.name} stats & info`}
                        aria-label={`View ${sp.name} info`}
                      >
                        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <line x1="8" y1="7" x2="8" y2="11.5" />
                          <circle cx="8" cy="4.4" r="0.9" fill="currentColor" stroke="none" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function formatClock(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function AuctionCountdownBar({
  phase,
  paused,
  pauseReason = 'HOST',
  stagingNext,
  hasTimer,
  isSyncingBid,
  optActive,
  idleLimitMs,
  bidLimitMs = 10000,
  frozenTimerMs,
  frozenIdleMs,
  deadlinesRef,
  bidCount,
  onHeartbeat
}) {
  const [tickNow, setTickNow] = useState(() => Date.now());
  const lastBeepSecRef = useRef(null);

  useEffect(() => {
    lastBeepSecRef.current = null;
  }, [bidCount, hasTimer, phase]);

  useEffect(() => {
    if (paused || (phase !== 'AUCTION' && phase !== 'LOT_RESULT')) return;
    setTickNow(Date.now());
    const id = setInterval(() => {
      const nowMs = Date.now();
      setTickNow(nowMs);
      const d = deadlinesRef.current;
      if (phase === 'AUCTION' && hasTimer && d.bidDeadline && !isSyncingBid) {
        const left = Math.max(0, d.bidDeadline - nowMs);
        const ceil = Math.ceil(left / 1000);
        if (left <= 4000 && ceil > 0 && ceil <= 4 && ceil !== lastBeepSecRef.current) {
          lastBeepSecRef.current = ceil;
          const intensity = ceil === 1 ? 1.2 : ceil === 2 ? 1.05 : 0.88;
          onHeartbeat?.(intensity);
        }
      }
    }, 90);
    return () => clearInterval(id);
  }, [paused, phase, hasTimer, bidCount, isSyncingBid]);

  const d = deadlinesRef.current;
  const isBidClock = !stagingNext && (Boolean(hasTimer) || (!paused && (isSyncingBid || optActive)) || (paused && frozenTimerMs != null));
  const renderNow = Math.max(tickNow, Date.now());
  const msLeft = stagingNext
    ? idleLimitMs
    : paused
    ? (frozenTimerMs != null ? frozenTimerMs : frozenIdleMs != null ? frozenIdleMs : idleLimitMs)
    : isSyncingBid || optActive
    ? bidLimitMs
    : hasTimer && d.bidDeadline
    ? Math.min(bidLimitMs, Math.max(0, d.bidDeadline - renderNow))
    : d.idleDeadline
    ? Math.min(idleLimitMs, Math.max(0, d.idleDeadline - renderNow))
    : idleLimitMs;
  const timerPct = isBidClock
    ? Math.max(0, Math.min(100, (msLeft / bidLimitMs) * 100))
    : Math.max(0, Math.min(100, (msLeft / idleLimitMs) * 100));
  const urgent = !paused && !stagingNext && (isBidClock ? msLeft <= 3500 : msLeft <= 5000);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', marginBottom: 5 }}>
        <span className="ag-muted">
          {paused
            ? '⏸ Paused by host'
            : stagingNext
            ? 'Opening next lot...'
            : isSyncingBid
            ? 'Locking bid...'
            : isBidClock
            ? (msLeft === 0 ? 'Settling lot...' : 'Going once, going twice...')
            : 'Waiting for opening bid'}
        </span>
        <strong style={{ fontFamily: 'ui-monospace, monospace', color: paused ? '#7dd3fc' : urgent ? '#f87171' : '#fbbf24' }}>
          {isBidClock ? `${(msLeft / 1000).toFixed(1)}s` : formatClock(msLeft)}
        </strong>
      </div>
      <div className="ag-timer-track">
        <div className={`ag-timer-fill ${urgent ? 'urgent' : ''}`} style={{ width: `${timerPct}%` }} />
      </div>
    </>
  );
}

function RoleCountdownPill({ roleDeadline, paused, pauseReason = 'HOST', frozenRoleMs, onExpired }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const firedRef = useRef(false);

  useEffect(() => {
    firedRef.current = false;
    setNowMs(Date.now());
    if (paused || !roleDeadline) return;
    const id = setInterval(() => {
      const cur = Date.now();
      setNowMs(cur);
      if (!firedRef.current && cur >= roleDeadline + 200) {
        firedRef.current = true;
        onExpired?.();
      }
    }, 250);
    return () => clearInterval(id);
  }, [paused, roleDeadline]);

  if (paused) {
    return (
      <div className="ag-role-timer">
        <span>⏸ Paused</span>
        <strong>{frozenRoleMs != null ? formatClock(frozenRoleMs) : '--:--'}</strong>
      </div>
    );
  }
  if (!roleDeadline) {
    return (
      <div className="ag-role-timer is-done">
        <strong>✓ All Roles Locked</strong>
      </div>
    );
  }
  const roleMsLeft = Math.max(0, roleDeadline - nowMs);
  const roleUrgent = roleMsLeft <= 15000;
  return (
    <div className={`ag-role-timer ${roleUrgent ? 'is-urgent' : ''}`}>
      <span>⏱ Auto-Random in</span>
      <strong>{formatClock(roleMsLeft)}</strong>
    </div>
  );
}

function VerdictExpiryPill({ expiresDeadline }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!expiresDeadline) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [expiresDeadline]);
  if (!expiresDeadline) return null;
  return (
    <div className="ag-verdict-score-pill" style={{ background: 'rgba(15, 23, 42, 0.78)', borderColor: 'rgba(148, 163, 184, 0.3)', color: '#cbd5e1' }}>
      Auto-clears in {formatClock(Math.max(0, expiresDeadline - nowMs))}
    </div>
  );
}

function PreStartCountdownPill({ startingDeadline, readyCount, totalCount, paused = false, pauseReason = 'HOST', frozenStartMs = null }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    setNowMs(Date.now());
    if (paused || !startingDeadline) return;
    const id = setInterval(() => setNowMs(Date.now()), 80);
    return () => clearInterval(id);
  }, [paused, startingDeadline]);

  if (paused) {
    return (
      <div className="ag-prestart-clock is-waiting">
        <span>⏸ Game paused by host</span>
        {frozenStartMs != null && <strong>{Math.max(1, Math.ceil(frozenStartMs / 1000))}s frozen</strong>}
      </div>
    );
  }

  if (!startingDeadline) {
    return (
      <div className="ag-prestart-clock is-waiting">
        <span>⏳ Waiting for all players to load in ({readyCount}/{totalCount})</span>
      </div>
    );
  }
  const ms = Math.max(0, startingDeadline - nowMs);
  const sec = Math.max(1, Math.ceil(ms / 1000));
  return (
    <div className="ag-prestart-clock is-counting">
      <span>🚀 All Players Inside! Starting in</span>
      <strong>{ms <= 150 ? 'GO!' : `${sec}...`}</strong>
    </div>
  );
}

function AvatarIcon({ color, isHost, label }) {
  return (
    <div className="ag-avatar" style={{ background: color }}>
      {label ? (
        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8' }}>{label}</span>
      ) : (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          {isHost ? (
            <path d="M5 16L3 7l5.5 4L12 5l3.5 6L21 7l-2 9H5zm0 2h14v2H5v-2z" />
          ) : (
            <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z" />
          )}
        </svg>
      )}
    </div>
  );
}

function WoodMalletSvg() {
  return (
    <svg viewBox="0 -36 162 140" width="154" height="133" style={{ overflow: 'visible' }} aria-hidden="true">
      <defs>
        <linearGradient id="agWoodHead" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4e2309" />
          <stop offset="28%" stopColor="#9e5624" />
          <stop offset="55%" stopColor="#c47a3f" />
          <stop offset="82%" stopColor="#7c3e14" />
          <stop offset="100%" stopColor="#3d1b06" />
        </linearGradient>
        <linearGradient id="agWoodHandle" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#cc8b52" />
          <stop offset="50%" stopColor="#8a4b1f" />
          <stop offset="100%" stopColor="#472109" />
        </linearGradient>
        <linearGradient id="agWoodBlock" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3e1b08" />
          <stop offset="45%" stopColor="#7a3e17" />
          <stop offset="100%" stopColor="#301304" />
        </linearGradient>
        <linearGradient id="agBrass" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="45%" stopColor="#fef08a" />
          <stop offset="75%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>
      <ellipse cx="72" cy="96" rx="48" ry="6.5" fill="rgba(0,0,0,0.5)" />
      <g className="ag-gavel-block">
        <path d="M32 85 L112 85 L118 94 Q72 98 26 94 Z" fill="url(#agWoodBlock)" stroke="#240e03" strokeWidth="1.4" />
        <ellipse cx="72" cy="85" rx="40" ry="6.5" fill="#8b4a1e" stroke="#4e2409" strokeWidth="1.5" />
        <ellipse cx="72" cy="84.5" rx="28" ry="4" fill="none" stroke="#c07a42" strokeOpacity="0.55" strokeWidth="1" />
      </g>
      <circle className="ag-impact-ring" cx="72" cy="84" r="10" fill="none" stroke="#fde68a" strokeWidth="2.2" />
      <g className="ag-mallet-arm">
        <path
          d="M65 29.5 Q96 29 124 27.5 Q134 27 137 32 Q134 37 124 36.5 Q96 35 65 34.5 Z"
          fill="url(#agWoodHandle)"
          stroke="#331606"
          strokeWidth="1.1"
        />
        <rect x="68" y="28.2" width="6" height="7.6" rx="1.2" fill="url(#agBrass)" stroke="#451a03" strokeWidth="0.7" />
        <ellipse cx="135.5" cy="32" rx="3.4" ry="4.5" fill="url(#agBrass)" stroke="#451a03" strokeWidth="0.8" />
        <rect x="46" y="7.5" width="26" height="5.5" rx="2.5" fill="url(#agBrass)" stroke="#331606" strokeWidth="1" />
        <path
          d="M48 13 L70 13 C72 24, 72 40, 70 51 L48 51 C46 40, 46 24, 48 13 Z"
          fill="url(#agWoodHead)"
          stroke="#331606"
          strokeWidth="1.3"
        />
        <rect x="46.5" y="29" width="25" height="6" rx="1.5" fill="url(#agBrass)" opacity="0.92" />
        <path d="M45.5 50.5 L72.5 50.5 L74 56 Q59 58 44 56 Z" fill="url(#agBrass)" stroke="#331606" strokeWidth="1.1" />
        <line x1="45" y1="53.2" x2="73" y2="53.2" stroke="#451a03" strokeOpacity="0.45" strokeWidth="1" />
      </g>
    </svg>
  );
}

function loadSavedAuth() {
  try {
    const token = localStorage.getItem('ipl_auth_token') || '';
    const rawUser = localStorage.getItem('ipl_auth_user');
    const user = rawUser ? JSON.parse(rawUser) : null;
    if (token && user?.emailKey) return { token, user };
  } catch {}
  return { token: '', user: null };
}

function saveAuthStorage(user, token) {
  try {
    if (user) localStorage.setItem('ipl_auth_user', JSON.stringify(user));
    else localStorage.removeItem('ipl_auth_user');
    if (token !== undefined) {
      if (token) localStorage.setItem('ipl_auth_token', token);
      else localStorage.removeItem('ipl_auth_token');
    }
  } catch {}
}

function getResetTokenFromUrl() {
  try {
    return new URLSearchParams(window.location.search).get('resetToken') || '';
  } catch {
    return '';
  }
}

function loadSavedSnapshot() {
  try {
    const raw = localStorage.getItem('ipl_room_snapshot');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.roomId) return null;
    if (parsed.phase === 'ANALYZED' && parsed.expiresAt && Date.now() >= parsed.expiresAt) {
      localStorage.removeItem('ipl_room_snapshot');
      localStorage.removeItem('ipl_room_id');
      localStorage.removeItem('ipl_team_id');
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

class AuctionErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="ag-root" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="ag-card" style={{ maxWidth: 420, padding: 24, textAlign: 'center' }}>
            <h2 style={{ margin: '0 0 8px' }}>Recovering Auction View</h2>
            <p className="ag-muted" style={{ marginBottom: 16 }}>Your saved room and squad are still safe. Tap below to reload the view.</p>
            <button type="button" className="ag-btn ag-btn-gold ag-btn-lg" onClick={() => window.location.reload()}>
              Reload Auction Room
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AuctionGameInner({ initialBridge = null, readBridgeRef = null, onServerVersionSeen = null, onApplyUiUpdate = null }) {
  const sameSwappedVersion = Boolean(initialBridge?.swappedFromVersion && initialBridge.swappedFromVersion === APP_VERSION);
  const savedAuthInit = initialBridge ? { token: initialBridge.authToken || '', user: initialBridge.authUser || null } : loadSavedAuth();
  const [authToken, setAuthToken] = useState(() => savedAuthInit.token);
  const [authUser, setAuthUser] = useState(() => savedAuthInit.user);
  const [resetToken, setResetToken] = useState(() => initialBridge?.resetToken ?? getResetTokenFromUrl());
  const [showProfileModal, setShowProfileModal] = useState(() => Boolean(initialBridge?.showProfileModal));
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [state, setState] = useState(() => initialBridge?.state ?? loadSavedSnapshot());
  const [teamId, setTeamId] = useState(() => initialBridge?.teamId ?? (localStorage.getItem('ipl_team_id') || sessionStorage.getItem('ipl_team_id') || null));
  const [roomId, setRoomId] = useState(() => initialBridge?.roomId ?? (localStorage.getItem('ipl_room_id') || sessionStorage.getItem('ipl_room_id') || null));
  const [reconnecting, setReconnecting] = useState(false);
  const [quotaPaused, setQuotaPaused] = useState(false);
  const [lobbyErr, setLobbyErr] = useState('');
  const [hostName, setHostName] = useState(() => initialBridge?.hostName ?? '');
  const [joinRoomId, setJoinRoomId] = useState(() => initialBridge?.joinRoomId ?? '');
  const [joinPin, setJoinPin] = useState(() => initialBridge?.joinPin ?? '');
  const [joinName, setJoinName] = useState(() => initialBridge?.joinName ?? '');
  const [spectateMode, setSpectateMode] = useState(() => initialBridge?.spectateMode ?? false);
  const [landingErr, setLandingErr] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [bidErr, setBidErr] = useState('');
  const [roleErr, setRoleErr] = useState('');
  const [modalTeamId, setModalTeamId] = useState(() => initialBridge?.modalTeamId ?? null);
  const [profileModalTeam, setProfileModalTeam] = useState(null);
  const [inspectedPlayer, setInspectedPlayer] = useState(null);
  const [inspectedMetric, setInspectedMetric] = useState(null);
  const [pingMs, setPingMs] = useState(() => initialBridge?.rttMs || null);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [quitArmed, setQuitArmed] = useState(false);
  const [skipArmed, setSkipArmed] = useState(false);
  const [kickArmedTeamId, setKickArmedTeamId] = useState(null);
  const [soundOn, setSoundOn] = useState(() => initialBridge?.soundOn ?? true);
  const [copied, setCopied] = useState(false);
  const [verdictCopied, setVerdictCopied] = useState(false);
  const [expandedVerdictTeams, setExpandedVerdictTeams] = useState(() => initialBridge?.expandedVerdictTeams ?? {});
  const [tourneyModalTab, setTourneyModalTab] = useState(() => initialBridge?.tourneyModalTab ?? null);
  const [isSyncingBid, setIsSyncingBid] = useState(false);
  const [optimisticBid, setOptimisticBid] = useState(null);
  const [bidLockInfo, setBidLockInfo] = useState(null);
  const [missedHammerToast, setMissedHammerToast] = useState(null);
  const liveAppVersion = APP_VERSION;
  const [liveStatsMap, setLiveStatsMap] = useState(() => (sameSwappedVersion && initialBridge?.liveStatsMap ? initialBridge.liveStatsMap : {}));
  const [cardImgMap, setCardImgMap] = useState(() => initialBridge?.cardImgMap ?? {});
  const [rolesDraft, setRolesDraft] = useState(() => initialBridge?.rolesDraft ?? { captainId: '', wicketkeeperId: '', impactPlayerId: '' });

  const audioRef = useRef(null);
  const confettiRef = useRef(null);
  const confettiRafRef = useRef(null);
  const isDesktopArena = useIsDesktopArena();
  const liveVersionRef = useRef(APP_VERSION);
  const pendingVersionRef = useRef(null);
  const lastVerCheckLotRef = useRef(initialBridge?.lastVerCheckLot ?? 0);
  const roomIdRef = useRef(roomId);
  roomIdRef.current = roomId;
  const teamIdRef = useRef(teamId);
  teamIdRef.current = teamId;
  const authTokenRef = useRef(authToken);
  authTokenRef.current = authToken;
  const authUserRef = useRef(authUser);
  authUserRef.current = authUser;
  const uiSwapInProgressRef = useRef(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'IPL Auction Game | Game by Karthik Narayanan';
    return () => {
      document.title = prevTitle;
    };
  }, []);
  const cardStashRef = useRef(sameSwappedVersion && Array.isArray(initialBridge?.cardStashEntries) ? new Map(initialBridge.cardStashEntries) : new Map());
  const cardFetchInFlightRef = useRef(new Set());
  const preloadedImgRef = useRef(new Map());
  const readySentRef = useRef(Boolean(initialBridge?.readySent));
  const lastSeenOutcomeLotRef = useRef(initialBridge?.lastSeenOutcomeLot ?? 0);
  const stateRef = useRef(state);
  stateRef.current = state;
  const lastLotKeyRef = useRef(initialBridge?.lastLotKey ?? null);
  const lastBidCountRef = useRef(initialBridge?.lastBidCount ?? 0);
  const lastLeaderRef = useRef(initialBridge?.lastLeader ?? null);
  const lastOutcomeKeyRef = useRef(initialBridge?.lastOutcomeKey ?? null);
  const bidLockTimerRef = useRef(null);
  const malletLockRef = useRef(initialBridge?.malletLock ? { ...initialBridge.malletLock } : { key: null, minUntil: 0 });
  const pendingPostHammerRef = useRef({ timerId: null, state: null, teamId: null });
  const bidAnchorRef = useRef(initialBridge?.bidAnchor ? { ...initialBridge.bidAnchor } : { key: null, deadline: null });
  const versionRef = useRef(initialBridge?.roomVersion ?? state?.version ?? 0);
  const initialSyncDoneRef = useRef(Boolean(initialBridge?.initialSyncDone));
  const mutatingRef = useRef(false);
  const snapshotTimerRef = useRef(null);
  const serverOffsetRef = useRef(initialBridge?.serverOffsetMs ?? 0);
  const minRttRef = useRef(initialBridge?.minRttMs ?? 99999);
  const rttMsRef = useRef(initialBridge?.rttMs ?? 0);
  const guardActiveRef = useRef(false);
  const skipArmTimerRef = useRef(null);
  const teamSecretRef = useRef(
    initialBridge?.secretToken ||
    (typeof window !== 'undefined' && (localStorage.getItem('ipl_team_secret') || sessionStorage.getItem('ipl_team_secret'))) ||
    ''
  );
  const deadlinesRef = useRef(
    initialBridge?.deadlines
      ? { ...initialBridge.deadlines }
      : {
          startingDeadline: null,
          bidDeadline: null,
          idleDeadline: null,
          lotResultDeadline: null,
          roleDeadline: null,
          expiresDeadline: null
        }
  );

  if (readBridgeRef) {
    readBridgeRef.current = () => ({
      swappedFromVersion: APP_VERSION,
      authToken: authTokenRef.current,
      authUser: authUserRef.current,
      resetToken,
      showProfileModal,
      state: stateRef.current,
      roomId: roomIdRef.current,
      teamId: teamIdRef.current,
      secretToken: teamSecretRef.current,
      hostName,
      joinRoomId,
      joinPin,
      joinName,
      spectateMode,
      soundOn,
      modalTeamId,
      expandedVerdictTeams,
      tourneyModalTab,
      rolesDraft,
      liveStatsMap,
      cardImgMap,
      cardStashEntries: Array.from(cardStashRef.current.entries()),
      readySent: readySentRef.current,
      lastVerCheckLot: lastVerCheckLotRef.current,
      lastSeenOutcomeLot: lastSeenOutcomeLotRef.current,
      lastLotKey: lastLotKeyRef.current,
      lastBidCount: lastBidCountRef.current,
      lastLeader: lastLeaderRef.current,
      lastOutcomeKey: lastOutcomeKeyRef.current,
      malletLock: { ...malletLockRef.current },
      bidAnchor: { ...bidAnchorRef.current },
      deadlines: { ...deadlinesRef.current },
      roomVersion: versionRef.current,
      initialSyncDone: initialSyncDoneRef.current,
      serverOffsetMs: serverOffsetRef.current,
      minRttMs: minRttRef.current,
      rttMs: rttMsRef.current
    });
  }

  function syncClock(serverNow, reqStartMs, reqEndMs) {
    const rtt = Math.max(1, reqEndMs - reqStartMs);
    rttMsRef.current = rtt;
    setPingMs(rtt);
    if (!serverNow) return;
    const midpoint = (reqStartMs + reqEndMs) / 2;
    const sampleOffset = serverNow - midpoint;
    // Track minimum RTT observed; even on slow 2G/3G (>1500ms) never ignore clock calibration
    if (rtt <= minRttRef.current) {
      minRttRef.current = rtt;
      serverOffsetRef.current = sampleOffset;
    } else if (serverOffsetRef.current === 0) {
      serverOffsetRef.current = sampleOffset;
    } else {
      const weight = rtt <= minRttRef.current * 1.6 ? 0.35 : 0.12;
      serverOffsetRef.current = serverOffsetRef.current * (1 - weight) + sampleOffset * weight;
    }
  }

  function triggerHaptic(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {}
  }

  function getAudioCtx() {
    if (!soundOn) return null;
    try {
      if (!audioRef.current) audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function playTone(freq, dur, type = 'sine', vol = 0.07) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {}
  }

  // Synthesize realistic double-thump "lub-dub" heartbeat for the final 4 seconds
  function playHeartbeat(intensity = 1) {
    triggerHaptic([24, 95, 18]);
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const pulse = (offset, startFreq, endFreq, dur, peakGain) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + offset + dur);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(140, now + offset);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(peakGain * intensity, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.01);
      };
      pulse(0, 78, 38, 0.13, 0.45);     // Lub
      pulse(0.16, 94, 46, 0.10, 0.34);  // Dub
    } catch {}
  }

  function playOutbidAlert() {
    triggerHaptic([28, 45, 28]);
    playTone(540, 0.09, 'triangle', 0.08);
    setTimeout(() => playTone(380, 0.14, 'triangle', 0.07), 85);
  }

  function playWoodMallet(accent = 1) {
    if (!soundOn) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Physical modal wood knock fallback if MP3 buffer isn't decoded yet
      const modes = [[148, 0.022, 0.34], [265, 0.028, 0.42], [428, 0.032, 0.56], [695, 0.024, 0.4], [1090, 0.016, 0.3]];
      modes.forEach(([f, tau, amp]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(amp * accent * 0.55, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + tau * 3.5);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + tau * 4);
      });
      const crackLen = Math.floor(ctx.sampleRate * 0.016);
      const crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
      const cd = crackBuf.getChannelData(0);
      for (let i = 0; i < crackLen; i++) cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (crackLen * 0.24));
      const src = ctx.createBufferSource();
      src.buffer = crackBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.Q.setValueAtTime(2.6, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.75 * accent, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.017);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      src.start(now);
    } catch {}
  }

  function playCrowdCheerAndClaps() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // 1. Lightweight stadium crowd roar swell (capped sample count for mobile efficiency)
      const roarLen = Math.min(28000, Math.floor(ctx.sampleRate * 0.95));
      const roarBuf = ctx.createBuffer(1, roarLen, ctx.sampleRate);
      const roarData = roarBuf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < roarLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.96 * b0 + white * 0.08;
        const env = i < roarLen * 0.18 ? i / (roarLen * 0.18) : Math.pow(1 - (i - roarLen * 0.18) / (roarLen * 0.82), 1.35);
        roarData[i] = b0 * env;
      }
      const roarSrc = ctx.createBufferSource();
      roarSrc.buffer = roarBuf;
      const roarBp = ctx.createBiquadFilter();
      roarBp.type = 'bandpass';
      roarBp.frequency.setValueAtTime(680, now);
      roarBp.Q.setValueAtTime(0.85, now);
      const roarGain = ctx.createGain();
      roarGain.gain.setValueAtTime(0.42, now);
      roarSrc.connect(roarBp);
      roarBp.connect(roarGain);
      roarGain.connect(ctx.destination);
      roarSrc.start(now);

      // 2. Reuse one shared clap buffer across 6 crisp stadium claps
      const clapLen = Math.min(1800, Math.floor(ctx.sampleRate * 0.04));
      const sharedClapBuf = ctx.createBuffer(1, clapLen, ctx.sampleRate);
      const d = sharedClapBuf.getChannelData(0);
      for (let i = 0; i < clapLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clapLen * 0.25));
      for (let c = 0; c < 6; c++) {
        const delay = 0.05 + c * 0.12;
        const src = ctx.createBufferSource();
        src.buffer = sharedClapBuf;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.2 * (1 - c / 9), now + delay);
        src.connect(cg);
        cg.connect(ctx.destination);
        src.start(now + delay);
      }

      // 3. Triumphant stadium brass fanfare chord
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        setTimeout(() => playTone(freq, idx === 3 ? 0.36 : 0.2, 'triangle', 0.08), idx * 90);
      });
    } catch {}
  }

  // Preload & unlock CC0 courtroom gavel sample on first user tap so SOLD hammer audio starts with zero delay
  useEffect(() => {
    fetchGavelArrayBuffer();
    const unlockAndDecode = () => {
      try {
        if (!audioRef.current) audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
        if (audioRef.current.state === 'suspended') audioRef.current.resume().catch(() => {});
        ensureGavelBuffer(audioRef.current);
      } catch {}
    };
    window.addEventListener('pointerdown', unlockAndDecode, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', unlockAndDecode);
  }, []);

  async function playSoldSequence(isBigSale = false) {
    triggerHaptic(isBigSale ? [35, 90, 35, 90, 80, 45, 80] : [22, 120, 22, 120, 50]);
    const hits = [
      { delay: 0.27, gain: 0.85, rate: 1.03 },
      { delay: 0.86, gain: 0.96, rate: 0.99 },
      { delay: 1.44, gain: 1.15, rate: 0.93 }
    ];
    const ctx = getAudioCtx();
    const buf = ctx ? await ensureGavelBuffer(ctx) : null;

    if (ctx && buf) {
      try {
        // Studio-enhance the real wood recording: warm wood body + crisp strike crack + punchy compressor
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-14, ctx.currentTime);
        comp.knee.setValueAtTime(8, ctx.currentTime);
        comp.ratio.setValueAtTime(3.5, ctx.currentTime);
        comp.attack.setValueAtTime(0.002, ctx.currentTime);
        comp.release.setValueAtTime(0.12, ctx.currentTime);

        const presence = ctx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.setValueAtTime(1650, ctx.currentTime);
        presence.Q.setValueAtTime(1.1, ctx.currentTime);
        presence.gain.setValueAtTime(3.2, ctx.currentTime);

        presence.connect(comp);
        comp.connect(ctx.destination);

        const baseTime = ctx.currentTime;
        hits.forEach((h) => {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.playbackRate.setValueAtTime(h.rate, baseTime + h.delay);
          const g = ctx.createGain();
          g.gain.setValueAtTime(h.gain, baseTime + h.delay);
          src.connect(g);
          g.connect(presence);
          src.start(baseTime + h.delay);
        });
      } catch {
        hits.forEach((h) => setTimeout(() => playWoodMallet(h.gain), h.delay * 1000));
      }
    } else if (soundOn) {
      hits.forEach((h) => setTimeout(() => playWoodMallet(h.gain), h.delay * 1000));
    }

    setTimeout(() => {
      if (isBigSale) {
        playCrowdCheerAndClaps();
      } else {
        playTone(523.25, 0.14, 'triangle', 0.08);
        setTimeout(() => playTone(783.99, 0.24, 'triangle', 0.09), 110);
      }
    }, 1560);
  }

  function triggerUiHotSwap(ver) {
    if (!ver || ver === APP_VERSION || uiSwapInProgressRef.current) return;
    if (typeof onApplyUiUpdate !== 'function') return;
    uiSwapInProgressRef.current = true;
    onApplyUiUpdate(ver)
      .then((swapped) => {
        if (!swapped) uiSwapInProgressRef.current = false;
      })
      .catch(() => {
        uiSwapInProgressRef.current = false;
      });
  }

  function checkServerAppVersion(ver, applyImmediately = false) {
    if (!ver) return;
    if (ver === APP_VERSION) {
      if (pendingVersionRef.current === ver) pendingVersionRef.current = null;
      return;
    }
    pendingVersionRef.current = ver;
    if (typeof onServerVersionSeen === 'function') {
      onServerVersionSeen(ver);
    }
    const curPhase = stateRef.current?.phase;
    const canSwapNow = applyImmediately || !curPhase || ['LOBBY', 'PRE_START', 'ROLE_SELECTION', 'ANALYZED'].includes(curPhase);
    if (canSwapNow) {
      triggerUiHotSwap(ver);
    }
  }

  function handleSessionReplaced(message = '') {
    setShowProfileModal(false);
    setModalTeamId(null);
    setShowQuitModal(false);
    setInspectedPlayer(null);
    setInspectedMetric(null);
    setAuthUser(null);
    setAuthToken('');
    authTokenRef.current = '';
    saveAuthStorage(null, '');
    clearSavedGame();
    resetClientSyncRefs();
    setState(null);
    setRoomId(null);
    setTeamId(null);
    setLandingErr('');
    setAuthNotice(message || 'You were signed out because your account continued on another device.');
  }

  function handleAuthSuccess(nextUser, nextToken, resumeSession = null) {
    setAuthNotice('');
    setAuthUser(nextUser);
    if (nextToken) {
      setAuthToken(nextToken);
      authTokenRef.current = nextToken;
      saveAuthStorage(nextUser, nextToken);
    } else {
      saveAuthStorage(nextUser);
    }
    setLandingErr('');
    if (resumeSession?.state) {
      resetClientSyncRefs();
      applyNewState(resumeSession.state, resumeSession.teamId || null, true, resumeSession.secretToken || null);
    }
  }

  async function refreshAuthUser() {
    try {
      const hdrs = authTokenRef.current ? { Authorization: `Bearer ${authTokenRef.current}` } : {};
      const res = await fetch('/api/auction/auth/me', {
        cache: 'no-store',
        credentials: 'include',
        headers: hdrs
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok && data.user) {
        handleAuthSuccess(data.user, null);
      } else if (res.status === 401 || data?.authRequired) {
        if (data?.sessionReplaced) {
          handleSessionReplaced(data.error);
        } else {
          setAuthUser(null);
          setAuthToken('');
          authTokenRef.current = '';
          saveAuthStorage(null, '');
        }
      }
    } catch {}
  }

  async function handleLogout() {
    try {
      const hdrs = authTokenRef.current ? { Authorization: `Bearer ${authTokenRef.current}` } : {};
      await fetch('/api/auction/auth/logout', { method: 'POST', credentials: 'include', headers: hdrs });
    } catch {}
    setAuthNotice('');
    setShowProfileModal(false);
    setAuthUser(null);
    setAuthToken('');
    authTokenRef.current = '';
    saveAuthStorage(null, '');
    clearSavedGame();
    resetClientSyncRefs();
    setState(null);
    setRoomId(null);
    setTeamId(null);
  }

  useEffect(() => {
    if (!initialBridge) {
      refreshAuthUser();
    }
  }, []);

  // Keep Landing screen synced so if another device takes over this account, this screen returns to Login
  useEffect(() => {
    if (!authUser || state) return;
    const onCheck = () => {
      if (!document.hidden) refreshAuthUser();
    };
    document.addEventListener('visibilitychange', onCheck);
    window.addEventListener('focus', onCheck);
    const id = setInterval(onCheck, 60000);
    return () => {
      document.removeEventListener('visibilitychange', onCheck);
      window.removeEventListener('focus', onCheck);
      clearInterval(id);
    };
  }, [Boolean(authUser), Boolean(state)]);

  useEffect(() => {
    if (state?.phase !== 'ANALYZED' || !authTokenRef.current) return;
    const t = setTimeout(() => {
      refreshAuthUser();
    }, 550);
    return () => clearTimeout(t);
  }, [state?.phase === 'ANALYZED', state?.roomId]);

  async function apiPost(path, body) {
    const t0 = Date.now();
    const payload = { ...(body || {}) };
    if (payload.secretToken === undefined && teamSecretRef.current) {
      payload.secretToken = teamSecretRef.current;
    }
    if (payload.clientVersion === undefined) {
      payload.clientVersion = liveVersionRef.current;
    }
    const headers = { 'Content-Type': 'application/json' };
    if (authTokenRef.current) {
      headers.Authorization = `Bearer ${authTokenRef.current}`;
    }
    const res = await fetch(`/api/auction${path}`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    const t1 = Date.now();
    if (res.status === 401 || data?.authRequired || data?.sessionReplaced) {
      handleSessionReplaced(data?.error);
      return data;
    }
    checkServerAppVersion(data?.appVersion || data?.state?.appVersion);
    if (data?.state?.serverNow) syncClock(data.state.serverNow, t0, t1);
    return data;
  }

  function saveSnapshot(next) {
    if (snapshotTimerRef.current) clearTimeout(snapshotTimerRef.current);
    snapshotTimerRef.current = setTimeout(() => {
      try {
        localStorage.setItem('ipl_room_snapshot', JSON.stringify(next));
      } catch {}
    }, 320);
  }

  function clearSavedGame() {
    if (snapshotTimerRef.current) clearTimeout(snapshotTimerRef.current);
    try {
      localStorage.removeItem('ipl_room_id');
      localStorage.removeItem('ipl_team_id');
      localStorage.removeItem('ipl_team_secret');
      localStorage.removeItem('ipl_room_snapshot');
      sessionStorage.removeItem('ipl_room_id');
      sessionStorage.removeItem('ipl_team_id');
      sessionStorage.removeItem('ipl_team_secret');
      teamSecretRef.current = '';
    } catch {}
  }

  async function prefetchCardToRam(playerId, forceNewVer = false) {
    if (!playerId) return null;
    const cached = cardStashRef.current.get(playerId);
    if (cached && !forceNewVer) {
      if (cached.__failedAt) {
        if (Date.now() - cached.__failedAt < 60000) return null;
      } else {
        return cached;
      }
    }
    if (cardFetchInFlightRef.current.has(playerId)) return null;
    cardFetchInFlightRef.current.add(playerId);
    const staticUrl = `/auction-players/${encodeURIComponent(playerId)}.webp`;
    try {
      await new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(true);
        img.onerror = () => reject(new Error('missing-webp'));
        img.src = staticUrl;
      });
      cardStashRef.current.set(playerId, { id: playerId, imageUrl: staticUrl });
      setCardImgMap((prev) => (prev[playerId] === staticUrl ? prev : { ...prev, [playerId]: staticUrl }));
      return { id: playerId, imageUrl: staticUrl };
    } catch {
      const fallbackUrl = `/api/auction/player-image/${encodeURIComponent(playerId)}?v=9`;
      cardStashRef.current.set(playerId, { id: playerId, imageUrl: fallbackUrl });
      setCardImgMap((prev) => (prev[playerId] === fallbackUrl ? prev : { ...prev, [playerId]: fallbackUrl }));
      return { id: playerId, imageUrl: fallbackUrl };
    } finally {
      cardFetchInFlightRef.current.delete(playerId);
    }
  }

  function clearBidLock() {
    if (bidLockTimerRef.current) {
      clearTimeout(bidLockTimerRef.current);
      bidLockTimerRef.current = null;
    }
    setBidLockInfo(null);
  }

  function triggerBidLock(message, durationMs = 700, playRejectBeep = false) {
    if (bidLockTimerRef.current) clearTimeout(bidLockTimerRef.current);
    setBidLockInfo({ message: message || '⛔ Bid already placed - wait & bid again' });
    if (playRejectBeep) {
      triggerHaptic([35, 45, 35]);
      playTone(230, 0.11, 'sawtooth', 0.06);
    }
    bidLockTimerRef.current = setTimeout(() => {
      bidLockTimerRef.current = null;
      setBidLockInfo(null);
    }, durationMs);
  }

  function clearPendingHammerHold() {
    if (pendingPostHammerRef.current.timerId) {
      clearTimeout(pendingPostHammerRef.current.timerId);
      pendingPostHammerRef.current.timerId = null;
    }
    pendingPostHammerRef.current.state = null;
    pendingPostHammerRef.current.teamId = null;
  }

  function resetClientSyncRefs() {
    clearPendingHammerHold();
    clearBidLock();
    bidAnchorRef.current = { key: null, deadline: null };
    versionRef.current = 0;
    lastOutcomeKeyRef.current = null;
    lastSeenOutcomeLotRef.current = 0;
    malletLockRef.current = { key: null, minUntil: 0 };
  }

  function commitStateNow(next, nextTeamId = null, nextSecret = null) {
    if (!next) return;
    const prevState = stateRef.current;
    const activeTid = nextTeamId || teamIdRef.current;
    const myEmailKey = authUserRef.current?.emailKey || null;
    const meInNext = activeTid && activeTid !== 'SPECTATOR' ? (next.teams || []).find((t) => t.id === activeTid) : null;
    const wasKickedFromRoom = Boolean(
      (activeTid && Array.isArray(next.kickedTeamIds) && next.kickedTeamIds.includes(activeTid)) ||
      (myEmailKey && Array.isArray(next.kickedEmailKeys) && next.kickedEmailKeys.includes(myEmailKey)) ||
      meInNext?.kicked ||
      (activeTid && activeTid !== 'SPECTATOR' && !nextTeamId && next.phase === 'LOBBY' && prevState?.roomId === next.roomId && !meInNext)
    );
    if (wasKickedFromRoom) {
      clearSavedGame();
      resetClientSyncRefs();
      setKickArmedTeamId(null);
      setModalTeamId(null);
      setRolesDraft({ captainId: '', wicketkeeperId: '', impactPlayerId: '' });
      setState(null);
      setRoomId(null);
      setTeamId(null);
      setLandingErr('You were removed from the room by the room admin.');
      return;
    }
    const prevPlayerId = prevState?.currentPlayer?.id || null;
    const nextPlayerId = next.currentPlayer?.id || null;
    const playerSwitched = Boolean(nextPlayerId && nextPlayerId !== prevPlayerId);
    const phaseSwitched = Boolean(next.phase && next.phase !== prevState?.phase);
    const lotSwitched = Boolean(next.lotNumber && next.lotNumber !== prevState?.lotNumber);

    const swapPendingVer = (lotSwitched || playerSwitched || phaseSwitched) ? pendingVersionRef.current : null;

    versionRef.current = Math.max(versionRef.current, next.version || 0);

    // Anchor all deadlines from server remaining ms adjusted for elapsed hold time + bounded one-way transit
    const recvNow = Date.now();
    const holdElapsed = next._receivedAt ? Math.max(0, recvNow - next._receivedAt) : 0;
    const oneWayComp = rttMsRef.current > 0 ? Math.min(250, Math.round(rttMsRef.current * 0.45)) : 0;
    const calcDeadline = (msLeft, absEndsAt) => {
      if (msLeft != null) return recvNow + Math.max(0, msLeft - holdElapsed - oneWayComp);
      if (absEndsAt) return absEndsAt - serverOffsetRef.current;
      return null;
    };

    const roundBidMs = (next.rules?.bidTimerSeconds || (Number(next.round) >= 2 ? 6 : 10)) * 1000;
    const bidAdvanced = Boolean(
      prevState?.phase === 'AUCTION' &&
      next.phase === 'AUCTION' &&
      !lotSwitched &&
      !next.paused &&
      Number(next.bidCount || 0) > Number(prevState?.bidCount || 0) &&
      next.timerEndsAt
    );
    const bidKey = next.phase === 'AUCTION' && next.timerEndsAt && !next.paused
      ? `${next.round}-${next.lotNumber}-${next.bidCount || 0}`
      : null;

    let resolvedBidDeadline = null;
    if (bidKey) {
      if (bidAnchorRef.current.key === bidKey && bidAnchorRef.current.deadline) {
        const candidate = calcDeadline(next.timerMsLeft, next.timerEndsAt);
        // Only adjust an already-anchored deadline if drift > 1.5s (e.g. unpause or clock recovery)
        if (candidate && Math.abs(candidate - bidAnchorRef.current.deadline) > 1500) {
          resolvedBidDeadline = candidate;
          bidAnchorRef.current = { key: bidKey, deadline: resolvedBidDeadline };
        } else {
          resolvedBidDeadline = bidAnchorRef.current.deadline;
        }
      } else if (bidAdvanced) {
        const serverLeft = next.timerMsLeft;
        const freshBidLeft = serverLeft != null
          ? (serverLeft >= roundBidMs - 1500 ? roundBidMs : serverLeft)
          : roundBidMs;
        resolvedBidDeadline = recvNow + Math.max(0, freshBidLeft - holdElapsed);
        bidAnchorRef.current = { key: bidKey, deadline: resolvedBidDeadline };
      } else {
        resolvedBidDeadline = calcDeadline(next.timerMsLeft, next.timerEndsAt);
        bidAnchorRef.current = { key: bidKey, deadline: resolvedBidDeadline };
      }
    } else {
      bidAnchorRef.current = { key: null, deadline: null };
    }

    deadlinesRef.current = {
      startingDeadline: calcDeadline(next.startingMsLeft, next.startingEndsAt),
      bidDeadline: resolvedBidDeadline,
      idleDeadline: calcDeadline(next.idleMsLeft, next.idleEndsAt),
      lotResultDeadline: calcDeadline(next.lotResultMsLeft, next.lotResultEndsAt),
      roleDeadline: calcDeadline(next.roleSelectionMsLeft, next.roleSelectionEndsAt),
      expiresDeadline: calcDeadline(next.expiresMsLeft, next.expiresAt)
    };

    if (next.phase === 'LOT_RESULT' && next.lotNumber) {
      lastSeenOutcomeLotRef.current = Math.max(lastSeenOutcomeLotRef.current, next.lotNumber);
      if (next.lastLotOutcome) {
        const lockKey = `${next.round}-${next.lotNumber}-${next.lastLotOutcome.status}`;
        if (malletLockRef.current.key !== lockKey) {
          const winnerIsMe = Boolean(next.viewerTeamId && next.lastLotOutcome.winnerTeamId === next.viewerTeamId);
          const isThorWinner = next.lastLotOutcome.winnerMallet === 'thor_mallet' || (winnerIsMe && authUser?.equippedMallet === 'thor_mallet');
          const isThorBig = next.lastLotOutcome.status === 'SOLD' && isThorWinner;
          const animMs = next.lastLotOutcome.status === 'SOLD' ? (isThorBig ? 3900 : 2100) : 950;
          malletLockRef.current = { key: lockKey, minUntil: recvNow + animMs };
        }
      }
    } else if (next.phase === 'AUCTION' && Array.isArray(next.recentOutcomes) && next.recentOutcomes.length > 0) {
      const newestOut = next.recentOutcomes[0];
      if (newestOut?.lotNumber && newestOut.lotNumber > lastSeenOutcomeLotRef.current && newestOut.lotNumber < (next.lotNumber || 0)) {
        lastSeenOutcomeLotRef.current = newestOut.lotNumber;
        setMissedHammerToast(newestOut);
        playTone(newestOut.status === 'SOLD' ? 680 : 280, 0.14, 'triangle', 0.07);
        setTimeout(() => setMissedHammerToast(null), 3200);
      }
    }

    if (next.phase !== 'PRE_START') {
      readySentRef.current = false;
    }

    if (next.currentPlayer?.id) {
      cardStashRef.current.set(next.currentPlayer.id, next.currentPlayer);
    }
    if (Array.isArray(next.nextPlayers)) {
      for (const np of next.nextPlayers) {
        if (np?.id) cardStashRef.current.set(np.id, np);
      }
      if (cardStashRef.current.size > 12) {
        const keepIds = new Set([next.currentPlayer?.id, ...(next.nextPlayerIds || [])].filter(Boolean));
        for (const k of cardStashRef.current.keys()) {
          if (!keepIds.has(k) && cardStashRef.current.size > 6) cardStashRef.current.delete(k);
        }
      }
    }

    stateRef.current = next;
    setState(next);
    setOptimisticBid((prev) => {
      if (!prev) return null;
      if (next.phase !== 'AUCTION' || next.currentPlayer?.id !== prev.playerId) return null;
      if ((next.highestBid || 0) >= prev.amount || next.highestBidderId === prev.teamId) return null;
      return prev;
    });
    if (playerSwitched || phaseSwitched || lotSwitched) {
      setBidErr('');
      setSkipArmed(false);
      if (skipArmTimerRef.current) {
        clearTimeout(skipArmTimerRef.current);
        skipArmTimerRef.current = null;
      }
      if (next.phase !== 'AUCTION' || lotSwitched) clearBidLock();
    }
    setReconnecting(false);
    saveSnapshot(next);
    if (nextTeamId) {
      teamIdRef.current = nextTeamId;
      setTeamId(nextTeamId);
      localStorage.setItem('ipl_team_id', nextTeamId);
    }
    if (nextSecret) {
      teamSecretRef.current = nextSecret;
      try {
        localStorage.setItem('ipl_team_secret', nextSecret);
      } catch {}
    }
    if (next.roomId) {
      roomIdRef.current = next.roomId;
      setRoomId(next.roomId);
      localStorage.setItem('ipl_room_id', next.roomId);
    }
    if (swapPendingVer && next.phase !== 'LOT_RESULT') {
      triggerUiHotSwap(swapPendingVer);
    }
  }

  function applyNewState(rawNext, nextTeamId = null, force = false, nextSecret = null) {
    if (!rawNext) return;
    const prevState = pendingPostHammerRef.current.state || stateRef.current;
    if (rawNext.delta && !prevState) {
      fetchStateNow(true);
      return;
    }
    const next = rawNext.delta && prevState
      ? {
          ...prevState,
          ...rawNext,
          delta: false,
          teams: (prevState.teams || []).map((oldT) => {
            const upd = (rawNext.teamUpdates || []).find((u) => u.id === oldT.id);
            return upd ? { ...oldT, ...upd } : oldT;
          })
        }
      : rawNext;

    const sameRoom = Boolean(!prevState?.roomId || !next.roomId || prevState.roomId === next.roomId);
    const incomingVer = Number(next.version || 0);
    const knownVer = Number(versionRef.current || 0);

    // Strictly reject older versions or stale bid counts in the same room (prevents timer rewinds or Next Card -> Mallet rewinds)
    if (sameRoom && incomingVer > 0 && knownVer > 0 && incomingVer < knownVer) {
      return;
    }
    const prevBidCnt = Number(prevState?.bidCount || 0);
    const nextBidCnt = Number(next.bidCount || 0);
    if (
      sameRoom &&
      !force &&
      prevState?.phase === 'AUCTION' &&
      next.phase === 'AUCTION' &&
      Number(next.lotNumber || 0) === Number(prevState?.lotNumber || 0) &&
      nextBidCnt < prevBidCnt
    ) {
      return;
    }

    const prevPlayerId = prevState?.currentPlayer?.id || null;
    const nextPlayerId = next.currentPlayer?.id || null;
    const playerSwitched = Boolean(nextPlayerId && nextPlayerId !== prevPlayerId);
    const phaseSwitched = Boolean(next.phase && next.phase !== prevState?.phase);
    const lotSwitched = Boolean(next.lotNumber && next.lotNumber !== prevState?.lotNumber);
    const verAdvanced = Boolean(incomingVer && incomingVer > knownVer);
    const sameVerDiffBid = Boolean(incomingVer === knownVer && next.highestBid !== prevState?.highestBid);

    if (!force && !playerSwitched && !phaseSwitched && !lotSwitched && !verAdvanced && !sameVerDiffBid) return;

    if (!sameRoom) {
      clearPendingHammerHold();
      lastOutcomeKeyRef.current = null;
      lastSeenOutcomeLotRef.current = 0;
      malletLockRef.current = { key: null, minUntil: 0 };
      versionRef.current = 0;
    }

    // Hold post-hammer transition until the active mallet animation finishes playing cleanly
    const liveUiState = stateRef.current;
    const now = Date.now();
    const holdingHammer =
      sameRoom &&
      liveUiState?.phase === 'LOT_RESULT' &&
      !liveUiState?.paused &&
      !next.paused &&
      next.phase !== 'LOT_RESULT' &&
      next.phase !== 'ANALYZED' &&
      now < (malletLockRef.current.minUntil || 0);

    if (holdingHammer) {
      versionRef.current = Math.max(knownVer, incomingVer);
      pendingPostHammerRef.current.state = { ...next, _receivedAt: now };
      if (nextTeamId) pendingPostHammerRef.current.teamId = nextTeamId;
      if (!pendingPostHammerRef.current.timerId) {
        const waitMs = Math.max(20, malletLockRef.current.minUntil - now);
        pendingPostHammerRef.current.timerId = setTimeout(() => {
          const flushed = pendingPostHammerRef.current.state;
          const flushedTeamId = pendingPostHammerRef.current.teamId;
          pendingPostHammerRef.current.timerId = null;
          pendingPostHammerRef.current.state = null;
          pendingPostHammerRef.current.teamId = null;
          if (flushed) commitStateNow(flushed, flushedTeamId);
        }, waitMs);
      }
      return;
    }

    if (pendingPostHammerRef.current.timerId && (next.phase === 'LOT_RESULT' || next.phase === 'ANALYZED' || !sameRoom)) {
      if (next.phase !== 'LOT_RESULT') clearPendingHammerHold();
    }

    commitStateNow(next, nextTeamId, nextSecret);
  }

  useEffect(() => {
    if (!state) {
      guardActiveRef.current = false;
      return;
    }
    if (!guardActiveRef.current) {
      window.history.pushState({ agGuard: true }, '', window.location.href);
      guardActiveRef.current = true;
    }
    const onPopState = () => {
      window.history.pushState({ agGuard: true }, '', window.location.href);
      setShowQuitModal(true);
    };
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [Boolean(state)]);

  useEffect(() => {
    if (!showQuitModal) {
      setQuitArmed(false);
      return;
    }
    setQuitArmed(false);
    const t = setTimeout(() => setQuitArmed(true), 700);
    return () => clearTimeout(t);
  }, [showQuitModal]);

  // Check for newly deployed version seamlessly via static CDN manifest (0 ms serverless CPU!)
  useEffect(() => {
    let alive = true;
    const pingVersion = () => {
      fetch('/auction-manifest.json', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (alive && d?.appVersion) checkServerAppVersion(d.appVersion);
        })
        .catch(() => {});
    };
    pingVersion();
    const onVis = () => {
      if (document.visibilityState === 'visible') pingVersion();
    };
    document.addEventListener('visibilitychange', onVis);
    const shouldPollVersion = !state || state?.phase !== 'AUCTION';
    const id = shouldPollVersion ? setInterval(pingVersion, 45000) : null;
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVis);
      if (id) clearInterval(id);
    };
  }, [Boolean(state), state?.phase]);

  // Auto-quit finished results view strictly 15 minutes after results are shown & notify backend cleanup
  useEffect(() => {
    if (state?.phase !== 'ANALYZED' || !state?.expiresAt) return;
    const expireAt = deadlinesRef.current.expiresDeadline || state.expiresAt;
    const quitFinishedSession = () => {
      fetch(`/api/auction/state?roomId=${encodeURIComponent(roomId || state.roomId)}`).catch(() => {});
      clearSavedGame();
      resetClientSyncRefs();
      setShowQuitModal(false);
      setModalTeamId(null);
      setInspectedPlayer(null);
      setInspectedMetric(null);
      setRolesDraft({ captainId: '', wicketkeeperId: '', impactPlayerId: '' });
      setState(null);
      setRoomId(null);
      setTeamId(null);
      setLandingErr('Game ended - room and all RTDB data were automatically deleted 15 minutes after results.');
    };

    if (Date.now() >= expireAt) {
      quitFinishedSession();
      return;
    }

    const tick = setInterval(() => {
      if (Date.now() >= expireAt) {
        clearInterval(tick);
        quitFinishedSession();
      }
    }, 1000);

    const onWake = () => {
      if (Date.now() >= expireAt) quitFinishedSession();
    };
    document.addEventListener('visibilitychange', onWake);

    return () => {
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onWake);
    };
  }, [state?.phase, state?.expiresAt, roomId]);

  async function fetchStateNow(forceFresh = false, allowDelta = true) {
    if (!roomId || !teamId) return;
    const t0 = Date.now();
    const cur = stateRef.current;
    const queryV = forceFresh || !initialSyncDoneRef.current ? 0 : versionRef.current;
    const useDelta = Boolean(allowDelta && !forceFresh && cur?.lotNumber && cur?.phase);
    const deltaQs = useDelta ? `&delta=1&kl=${cur.lotNumber}&kp=${encodeURIComponent(cur.phase)}` : '';
    const controller = new AbortController();
    const abortT = setTimeout(() => controller.abort(), 5000);
    try {
      const hdrs = authTokenRef.current ? { Authorization: `Bearer ${authTokenRef.current}` } : {};
      const res = await fetch(
        `/api/auction/state?roomId=${encodeURIComponent(roomId)}&teamId=${encodeURIComponent(teamId)}&v=${queryV}&cv=${encodeURIComponent(liveVersionRef.current)}${deltaQs}${forceFresh ? `&fresh=1&_t=${t0}` : ''}`,
        { cache: 'no-store', credentials: 'include', headers: hdrs, signal: controller.signal }
      );
      clearTimeout(abortT);
      const data = await res.json().catch(() => ({}));
      const t1 = Date.now();
      if (res.status === 401 || data?.sessionReplaced || data?.authRequired) {
        handleSessionReplaced(data?.error);
        return { authRequired: true };
      }
      if (res.status === 404 && data?.expired) {
        clearSavedGame();
        setState(null);
        setRoomId(null);
        setTeamId(null);
        setLandingErr(data.error || 'Auction room expired.');
        return { expired: true };
      }
      if (res.status === 503 || data?.quotaExceeded) {
        setQuotaPaused(true);
        setReconnecting(false);
        return { ok: false, status: 503, quotaExceeded: true };
      }
      if (res.ok && data?.ok) {
        initialSyncDoneRef.current = true;
        setReconnecting(false);
        setQuotaPaused(false);
        checkServerAppVersion(data?.appVersion || data?.state?.appVersion);
        if (data.state?.serverNow) syncClock(data.state.serverNow, t0, t1);
        if (!data.unchanged && data.state) {
          applyNewState(data.state, null, forceFresh || queryV === 0);
        }
        return { ok: true };
      }
      return { ok: false, status: res.status };
    } catch {
      clearTimeout(abortT);
      return { ok: false };
    }
  }

  // Real-time SSE stream for near-0ms updates on persistent Node servers (skipped on serverless prod where it closes at 1.6s and wastes DB listeners)
  useEffect(() => {
    const isLocalNode = typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
    if (!isLocalNode || !roomId || !teamId || state?.phase === 'ANALYZED' || typeof EventSource === 'undefined') return;
    let alive = true;
    let receivedFirst = false;
    const es = new EventSource(`/api/auction/stream?roomId=${encodeURIComponent(roomId)}&teamId=${encodeURIComponent(teamId)}&cv=${encodeURIComponent(liveVersionRef.current)}`);
    const startupTimeout = setTimeout(() => {
      if (alive && !receivedFirst) {
        es.close();
      }
    }, 1600);
    es.onmessage = (ev) => {
      if (!alive) return;
      receivedFirst = true;
      clearTimeout(startupTimeout);
      try {
        const msg = JSON.parse(ev.data);
        if (msg?.ok && msg.state) {
          initialSyncDoneRef.current = true;
          checkServerAppVersion(msg.state.appVersion);
          if (msg.state.serverNow) {
            const now = Date.now();
            syncClock(msg.state.serverNow, now, now);
          }
          applyNewState(msg.state, null, false);
        }
      } catch {}
    };
    es.addEventListener('room_error', (ev) => {
      if (!alive) return;
      clearTimeout(startupTimeout);
      try {
        const d = JSON.parse(ev.data || '{}');
        if (d.sessionReplaced || d.authRequired) {
          handleSessionReplaced(d.error);
        } else if (d.expired) {
          clearSavedGame();
          setState(null);
          setRoomId(null);
          setTeamId(null);
          setLandingErr(d.error || 'Auction room expired.');
        }
      } catch {}
      es.close();
    });
    es.onerror = () => {
      clearTimeout(startupTimeout);
      es.close();
    };
    return () => {
      alive = false;
      clearTimeout(startupTimeout);
      es.close();
    };
  }, [roomId, teamId, state?.phase === 'ANALYZED']);

  // Primary WebSocket live push via Firebase auction_live (falls back seamlessly to HTTP delta polling if rules/network block)
  const [liveSocketActive, setLiveSocketActive] = useState(false);
  useEffect(() => {
    if (!roomId || !teamId || state?.phase === 'ANALYZED') {
      setLiveSocketActive(false);
      return;
    }
    let alive = true;
    let firstPulseSeen = false;
    const unsub = subscribeLivePulse(
      roomId,
      (pulse) => {
        if (!alive) return;
        if (!firstPulseSeen) {
          firstPulseSeen = true;
          setLiveSocketActive(true);
        }
        const mySig = authUserRef.current?.sessionSig;
        if (teamId && teamId !== 'SPECTATOR' && mySig && pulse?.ss?.[teamId] && pulse.ss[teamId] !== mySig) {
          handleSessionReplaced('You were signed out because your game continued on another device.');
          return;
        }
        const cur = stateRef.current;
        if (!pulse?.v || pulse.v <= versionRef.current) return;
        const curActiveCount = (cur?.teams || []).filter((t) => !t.quit).length;
        const teamCountChanged = pulse.tc != null && Number(pulse.tc) !== curActiveCount;
        const hostChanged = Boolean(pulse.ht && cur?.hostTeamId && pulse.ht !== cur.hostTeamId);
        if (
          pulse.p === 'AUCTION' &&
          cur?.phase === 'AUCTION' &&
          pulse.l === cur.lotNumber &&
          !teamCountChanged &&
          !hostChanged
        ) {
          const patchSkipped = Array.isArray(pulse.sk) ? pulse.sk : [];
          const patchSkippedSet = new Set(patchSkipped);
          const patchBidMap = pulse.cb && typeof pulse.cb === 'object' ? pulse.cb : {};
          const rawDelta = {
            delta: true,
            appVersion: liveVersionRef.current,
            version: pulse.v,
            roomId: cur.roomId,
            phase: pulse.p,
            lotNumber: pulse.l,
            paused: Boolean(pulse.pz),
            pauseInfo: pulse.pz && pulse.pi ? pulse.pi : null,
            highestBid: pulse.hb ?? null,
            highestBidderId: pulse.hbi || null,
            highestBidderName: (cur.teams || []).find((t) => t.id === pulse.hbi)?.name || null,
            bidCount: Number(pulse.bc || 0),
            minIncrement: Number(pulse.mi || cur.minIncrement || 100),
            startingEndsAt: pulse.se ?? null,
            startingMsLeft: pulse.sm ?? null,
            idleEndsAt: pulse.ie ?? null,
            idleMsLeft: pulse.im ?? null,
            timerEndsAt: pulse.te ?? null,
            timerMsLeft: pulse.tm ?? null,
            lotResultEndsAt: pulse.le ?? null,
            lotResultMsLeft: pulse.lm ?? null,
            roleSelectionEndsAt: pulse.re ?? null,
            roleSelectionMsLeft: pulse.rm ?? null,
            readyTeamIds: Array.isArray(pulse.rd) ? pulse.rd : [],
            skippedTeamIds: patchSkipped,
            bidHistory: Array.isArray(pulse.bh) ? pulse.bh : (cur.bidHistory || []),
            teamUpdates: (cur.teams || []).map((t) => {
              const row = Array.isArray(patchBidMap[t.id]) ? patchBidMap[t.id] : null;
              const nextBid = row ? row[0] : (pulse.bc ? t.currentLotBid : null);
              const nextStep = row ? row[1] : (pulse.bc ? t.currentLotStep : null);
              const nextSeq = row ? row[2] : (pulse.bc ? (t.currentLotBidSeq || 0) : 0);
              const nextSkipped = patchSkippedSet.has(t.id);
              return {
                id: t.id,
                currentLotBid: nextBid,
                currentLotStep: nextStep,
                currentLotBidSeq: nextSeq,
                skippedCurrent: nextSkipped,
                eligibleForCurrent: t.eligibleForCurrent
              };
            })
          };
          applyNewState(rawDelta, null, false);
          return;
        }
        const needFull = !cur || cur.phase !== pulse.p || cur.lotNumber !== pulse.l || teamCountChanged || hostChanged;
        fetchStateNow(needFull, !needFull);
      },
      () => {
        if (alive) setLiveSocketActive(false);
      }
    );
    return () => {
      alive = false;
      setLiveSocketActive(false);
      unsub();
    };
  }, [roomId, teamId, state?.phase === 'ANALYZED']);

  // Synchronized adaptive delta polling + mobile wake recovery + zero-lockout timer boundary trigger
  useEffect(() => {
    if (!roomId || !teamId || state?.phase === 'ANALYZED') return;
    let alive = true;
    let timerId = null;
    let boundaryId = null;
    let inFlightSeq = 0;
    let failCount = 0;
    let lastWakeAt = 0;
    let lastOverdueFreshAt = 0;

    function getActiveDeadlineMs() {
      const cur = stateRef.current;
      const d = deadlinesRef.current;
      if (!cur || cur.paused) return null;
      if (cur.phase === 'PRE_START') return d.startingDeadline;
      if (cur.phase === 'AUCTION') return cur.timerEndsAt ? d.bidDeadline : d.idleDeadline;
      if (cur.phase === 'LOT_RESULT') return d.lotResultDeadline;
      if (cur.phase === 'ROLE_SELECTION') return d.roleDeadline;
      return null;
    }

    function scheduleNext(customMs = null) {
      if (!alive) return;
      if (timerId) clearTimeout(timerId);
      if (document.hidden) {
        timerId = setTimeout(() => runPoll(false), 30000);
        return;
      }
      const cur = stateRef.current;
      const curPhase = cur?.phase;
      let waitMs = customMs;
      if (waitMs == null) {
        if (liveSocketActive) {
          waitMs = 45000;
        } else if (cur?.paused) {
          waitMs = 4000;
        } else if (curPhase === 'AUCTION') {
          const dl = getActiveDeadlineMs();
          const msLeft = dl ? dl - Date.now() : 99999;
          waitMs = msLeft <= 2600 ? 750 : 1200;
        } else if (curPhase === 'PRE_START' || curPhase === 'LOT_RESULT') {
          waitMs = 1400;
        } else {
          waitMs = 2500;
        }
      }
      timerId = setTimeout(() => runPoll(false), waitMs);
    }

    async function runPoll(forceFresh = false) {
      if (!alive) return;
      if (pendingPostHammerRef.current.timerId) {
        scheduleNext(500);
        return;
      }
      if (inFlightSeq > 0 && !forceFresh) {
        scheduleNext(200);
        return;
      }
      const mySeq = ++inFlightSeq;
      const t0 = Date.now();
      const cur = stateRef.current;
      const deadlineNow = getActiveDeadlineMs();
      const overdue = Boolean(deadlineNow && t0 >= deadlineNow + 120);
      const canFreshOverdue = overdue && (t0 - lastOverdueFreshAt >= 1200);
      const isFreshReq = !cur?.paused && (forceFresh || canFreshOverdue || !initialSyncDoneRef.current);
      if (canFreshOverdue) lastOverdueFreshAt = t0;
      const queryV = isFreshReq ? 0 : versionRef.current;
      const useDelta = Boolean(!isFreshReq && cur?.lotNumber && cur?.phase);
      const deltaQs = useDelta ? `&delta=1&kl=${cur.lotNumber}&kp=${encodeURIComponent(cur.phase)}` : '';

      const controller = new AbortController();
      const abortT = setTimeout(() => controller.abort(), 5000);
      try {
        const hdrs = authTokenRef.current ? { Authorization: `Bearer ${authTokenRef.current}` } : {};
        const res = await fetch(
          `/api/auction/state?roomId=${encodeURIComponent(roomId)}&teamId=${encodeURIComponent(teamId)}&v=${queryV}&cv=${encodeURIComponent(liveVersionRef.current)}${deltaQs}${isFreshReq ? `&fresh=1&_t=${t0}` : ''}`,
          { cache: 'no-store', credentials: 'include', headers: hdrs, signal: controller.signal }
        );
        clearTimeout(abortT);
        const data = await res.json().catch(() => ({}));
        const t1 = Date.now();
        if (!alive) return;
        if (res.status === 401 || data?.sessionReplaced || data?.authRequired) {
          handleSessionReplaced(data?.error);
          return;
        }
        if (res.status === 503 || data?.quotaExceeded) {
          setQuotaPaused(true);
          setReconnecting(false);
          return scheduleNext(30000);
        }
        if (res.status === 404) {
          failCount += 1;
          if (data?.expired || failCount >= 2) {
            clearSavedGame();
            setState(null);
            setRoomId(null);
            setTeamId(null);
            setLandingErr(
              data?.expired
                ? 'Previous auction room expired due to inactivity.'
                : 'Previous auction room was closed or no longer exists. Create or join a room to start.'
            );
            return;
          }
          return scheduleNext(1200);
        }
        if (!res.ok || !data.ok) {
          failCount += 1;
          if (failCount >= 2) setReconnecting(true);
          return scheduleNext(Math.min(3000, 600 * failCount));
        }
        failCount = 0;
        initialSyncDoneRef.current = true;
        setReconnecting(false);
        setQuotaPaused(false);
        checkServerAppVersion(data?.appVersion || data?.state?.appVersion);
        if (data.state?.serverNow) syncClock(data.state.serverNow, t0, t1);
        if (!data.unchanged && data.state) {
          applyNewState(data.state, null, isFreshReq);
        }
        scheduleBoundaryCheck();
        scheduleNext();
      } catch {
        clearTimeout(abortT);
        if (!alive) return;
        failCount += 1;
        if (failCount >= 2) setReconnecting(true);
        scheduleNext(Math.min(3000, 600 * failCount));
      } finally {
        if (inFlightSeq === mySeq) inFlightSeq = 0;
      }
    }

    function scheduleBoundaryCheck() {
      if (boundaryId) clearTimeout(boundaryId);
      const dl = getActiveDeadlineMs();
      if (!dl || !alive) return;
      const waitMs = Math.max(80, dl - Date.now() + 120 + Math.floor(Math.random() * 140));
      if (waitMs < 120000) {
        boundaryId = setTimeout(() => {
          if (alive && !document.hidden) runPoll(true);
        }, waitMs);
      }
    }

    const onWakeSync = () => {
      const now = Date.now();
      if (!document.hidden && alive && now - lastWakeAt >= 1500) {
        lastWakeAt = now;
        inFlightSeq = 0;
        if (timerId) clearTimeout(timerId);
        runPoll(true);
      }
    };
    document.addEventListener('visibilitychange', onWakeSync);
    window.addEventListener('focus', onWakeSync);
    window.addEventListener('pageshow', onWakeSync);
    window.addEventListener('online', onWakeSync);
    runPoll(true);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onWakeSync);
      window.removeEventListener('focus', onWakeSync);
      window.removeEventListener('pageshow', onWakeSync);
      window.removeEventListener('online', onWakeSync);
      if (timerId) clearTimeout(timerId);
      if (boundaryId) clearTimeout(boundaryId);
    };
  }, [roomId, teamId, state?.phase === 'ANALYZED', liveSocketActive]);

  // Pre-stash current + next 2 compressed cards (~6KB each from Firebase) & signal Ready once loaded in PRE_START
  useEffect(() => {
    if (!state || !['PRE_START', 'AUCTION', 'LOT_RESULT'].includes(state.phase)) return;
    let alive = true;
    const curId = state.currentPlayer?.id;
    const rawIds = Array.isArray(state.nextPlayerIds) && state.nextPlayerIds.length > 0
      ? state.nextPlayerIds
      : state.nextPlayerId
      ? [state.nextPlayerId]
      : [];
    const nextTwo = rawIds.slice(0, 2);

    (async () => {
      // Quietly check for a newer server version right alongside preloading next cards (activates cleanly on next lot!)
      if (state.lotNumber && lastVerCheckLotRef.current !== state.lotNumber) {
        lastVerCheckLotRef.current = state.lotNumber;
        fetch('/auction-manifest.json', { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (!alive || !d?.appVersion) return;
            const prevVer = pendingVersionRef.current || liveVersionRef.current;
            checkServerAppVersion(d.appVersion, state.phase === 'PRE_START');
            if (d.appVersion !== prevVer && nextTwo[0]) {
              prefetchCardToRam(nextTwo[0], true);
            }
          })
          .catch(() => {});
      }
      if (curId && !cardImgMap[curId]) {
        await prefetchCardToRam(curId);
      }
      if (state.phase === 'PRE_START' && roomId && teamId && teamId !== 'SPECTATOR' && !readySentRef.current) {
        if (nextTwo[0] && !cardImgMap[nextTwo[0]]) {
          await prefetchCardToRam(nextTwo[0]);
        }
        if (alive && !readySentRef.current) {
          readySentRef.current = true;
          apiPost('/ready', { roomId, teamId }).then((res) => {
            if (res?.state) applyNewState(res.state, null, false);
          }).catch(() => {
            readySentRef.current = false;
          });
        }
      }
    })();

    const timers = nextTwo.map((nid, idx) =>
      setTimeout(() => {
        if (alive) prefetchCardToRam(nid);
      }, idx === 0 ? 120 : 280)
    );
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [state?.phase, state?.currentPlayer?.id, state?.nextPlayerId, state?.lotNumber, roomId, teamId]);

  useEffect(() => () => {
    clearPendingHammerHold();
    clearBidLock();
  }, []);

  useEffect(() => {
    if (!state) return;
    if (state.currentPlayer) {
      const lotKey = `${state.round}-${state.currentPlayer.id}`;
      if (lastLotKeyRef.current !== lotKey) {
        lastLotKeyRef.current = lotKey;
        lastBidCountRef.current = 0;
        lastLeaderRef.current = null;
      }
      const prevLeader = lastLeaderRef.current;
      const newLeader = state.highestBidderId || null;
      const bidCountNow = Number(state.bidCount || 0);
      if (bidCountNow > lastBidCountRef.current) {
        lastBidCountRef.current = bidCountNow;
        if (prevLeader === teamId && newLeader && newLeader !== teamId) {
          playOutbidAlert();
        } else if (newLeader && newLeader !== teamId) {
          playTone(620, 0.08, 'triangle', 0.08);
          setTimeout(() => playTone(880, 0.09, 'triangle', 0.06), 55);
        }
        if (state.phase === 'AUCTION' && !state.paused && newLeader && newLeader !== teamId) {
          triggerBidLock(
            prevLeader === teamId
              ? `⛔ Outbid! ${state.highestBidderName || 'Opponent'} bid ${formatINR(state.highestBid)} (1s wait)`
              : `⏳ ${state.highestBidderName || 'Opponent'} bid ${formatINR(state.highestBid)} (1s wait)`,
            1000,
            false
          );
        }
      }
      lastLeaderRef.current = newLeader;
    }
    if (state.phase === 'AUCTION' && confettiRafRef.current) {
      cancelAnimationFrame(confettiRafRef.current);
      confettiRafRef.current = null;
      const c = confettiRef.current;
      c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    }
    if (state.phase === 'LOT_RESULT' && state.lastLotOutcome) {
      const outKey = `${state.round}-${state.lotNumber}-${state.lastLotOutcome.status}`;
      if (lastOutcomeKeyRef.current !== outKey) {
        lastOutcomeKeyRef.current = outKey;
        const out = state.lastLotOutcome;
        if (out.status === 'SOLD') {
          const isBigSale = out.player?.era === 'Legend' || (out.player?.basePrice || 0) >= 2000 || (out.price || 0) >= 3500;
          const winnerIsMe = Boolean(state.viewerTeamId && out.winnerTeamId === state.viewerTeamId);
          const useThor = out.winnerMallet === 'thor_mallet' || (winnerIsMe && authUser?.equippedMallet === 'thor_mallet');
          if (!useThor) {
            playSoldSequence(isBigSale);
          }
          if (isBigSale) {
            setTimeout(() => {
              if (stateRef.current?.phase === 'LOT_RESULT') launchConfetti(85);
            }, 1820);
          }
        } else {
          triggerHaptic([35]);
          playTone(280, 0.14, 'sawtooth', 0.05);
          setTimeout(() => playTone(210, 0.22, 'sawtooth', 0.05), 120);
        }
      }
    }
    if (state.phase === 'ANALYZED' && state.analysis?.standings?.some((s) => s.isWinner)) {
      triggerHaptic([40, 80, 60]);
      launchConfetti(110);
    }
  }, [state]);

  function launchConfetti(count = 110) {
    const canvas = confettiRef.current;
    if (!canvas) return;
    if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);
    const isMob = window.innerWidth <= 900;
    const actualCount = isMob ? Math.min(26, count) : Math.min(80, count);
    const maxFrames = isMob ? 105 : 175;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pieces = Array.from({ length: actualCount }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * -canvas.height,
      w: 6 + Math.random() * 5, h: 8 + Math.random() * 7,
      vy: 3 + Math.random() * 3.5, vx: -1.5 + Math.random() * 3, rot: Math.random() * 360,
      color: ['#fbbf24', '#38bdf8', '#10b981', '#ec4899', '#a855f7'][Math.floor(Math.random() * 5)]
    }));
    let frames = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 4;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        if (p.y > canvas.height) p.y = -20;
      }
      if (++frames < maxFrames) confettiRafRef.current = requestAnimationFrame(step);
      else {
        confettiRafRef.current = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    confettiRafRef.current = requestAnimationFrame(step);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setLandingErr('');
    const res = await apiPost('/create', { hostName: authUser?.teamName || hostName });
    if (!res.ok) return setLandingErr(res.error);
    resetClientSyncRefs();
    applyNewState(res.state, res.teamId, true, res.secretToken || null);
  }

  async function handleJoin(e) {
    e.preventDefault();
    setLandingErr('');
    let savedToken = '';
    try {
      savedToken = localStorage.getItem('ipl_team_id') || sessionStorage.getItem('ipl_team_id') || '';
    } catch {}
    const res = await apiPost('/join', {
      roomId: joinRoomId,
      password: joinPin,
      teamName: authUser?.teamName || joinName,
      reconnectToken: savedToken,
      spectate: spectateMode
    });
    if (!res.ok) return setLandingErr(res.error);
    resetClientSyncRefs();
    applyNewState(res.state, res.teamId, true, res.secretToken || null);
  }

  async function placeInstantBid(amount, stepIncrement = 0) {
    if (!state?.currentPlayer || mutatingRef.current || bidLockInfo) return;
    const me = state.teams.find((t) => t.id === teamId);
    if (!me || state.phase !== 'AUCTION') return;

    const val = Math.floor(Number(amount));
    if (state.highestBidderId === me.id) return;
    if (val > me.maxBidAllowed) {
      const rem = Math.max(0, 12 - me.squadCount - 1);
      const minRes = state.rules?.minReservePerSlot || 500;
      setBidErr(`Cannot buy! Max bid limit reached (${formatINR(me.maxBidAllowed)}) - reserve ${formatINR(minRes)} × ${rem} unfilled slot${rem === 1 ? '' : 's'}.`);
      setTimeout(() => setBidErr(''), 3500);
      return;
    }

    const bidPlayerId = state.currentPlayer.id;
    const actionId = `${me.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const instantStep = state.highestBid === null ? val : Math.max(0, val - state.highestBid);
    setBidErr('');
    setSkipArmed(false);
    if (skipArmTimerRef.current) {
      clearTimeout(skipArmTimerRef.current);
      skipArmTimerRef.current = null;
    }
    setOptimisticBid({
      playerId: bidPlayerId,
      teamId: me.id,
      teamName: me.name,
      amount: val,
      step: instantStep,
      seq: (me.currentLotBidSeq || 0) + 1
    });
    setIsSyncingBid(true);
    triggerHaptic(18);
    playTone(620, 0.08, 'triangle', 0.08);
    setTimeout(() => playTone(880, 0.09, 'triangle', 0.06), 55);

    mutatingRef.current = true;
    try {
      const res = await apiPost('/bid', {
        roomId,
        teamId,
        amount: val,
        stepIncrement,
        expectedBid: state.highestBid,
        expectedBidCount: state.bidCount || 0,
        actionId,
        playerId: bidPlayerId
      });
      if (res.state) {
        applyNewState(res.state, null, Boolean(res.concurrentReject));
      }
      if (!res.ok) {
        setOptimisticBid(null);
        if (res.concurrentReject) {
          setBidErr('');
          triggerBidLock(res.error || '⛔ Bid already placed at the same time - bid again!', 850, true);
        } else {
          setBidErr(res.error);
          setTimeout(() => setBidErr(''), 2800);
        }
      }
    } finally {
      mutatingRef.current = false;
      setIsSyncingBid(false);
    }
  }

  function handleCancelSkip() {
    setSkipArmed(false);
    if (skipArmTimerRef.current) {
      clearTimeout(skipArmTimerRef.current);
      skipArmTimerRef.current = null;
    }
  }

  async function handleSkip() {
    if (!state?.currentPlayer || mutatingRef.current || state.phase !== 'AUCTION') return;
    const me = state.teams.find((t) => t.id === teamId);
    if (!me || state.highestBidderId === me.id || me.skippedCurrent) return;

    if (!skipArmed) {
      setSkipArmed(true);
      if (skipArmTimerRef.current) clearTimeout(skipArmTimerRef.current);
      skipArmTimerRef.current = setTimeout(() => {
        setSkipArmed(false);
        skipArmTimerRef.current = null;
      }, 3500);
      return;
    }

    handleCancelSkip();

    const skipPlayerId = state.currentPlayer.id;
    const actionId = `skip-${me.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    mutatingRef.current = true;
    try {
      const res = await apiPost('/skip', { roomId, teamId, actionId, playerId: skipPlayerId });
      if (res.state) {
        applyNewState(res.state, null, false);
      }
      if (!res.ok) {
        setBidErr(res.error);
        setTimeout(() => setBidErr(''), 3000);
      }
    } finally {
      mutatingRef.current = false;
    }
  }

  async function handleConfirmQuit() {
    setShowQuitModal(false);
    if (roomId && teamId && state?.phase !== 'ANALYZED') {
      try {
        await apiPost('/leave', { roomId, teamId });
      } catch {}
    }
    clearSavedGame();
    resetClientSyncRefs();
    setRolesDraft({ captainId: '', wicketkeeperId: '', impactPlayerId: '' });
    setState(null);
    setRoomId(null);
    setTeamId(null);
  }

  async function handleRejoinSeat() {
    if (!roomId || !teamId) return;
    const res = await apiPost('/rejoin', { roomId, teamId });
    if (res.ok && res.state) {
      applyNewState(res.state, null, true, res.secretToken || null);
      setBidErr('');
    } else if (res.error) {
      setBidErr(res.error);
      setTimeout(() => setBidErr(''), 3500);
    }
  }

  async function handleLockRoles() {
    const res = await apiPost('/roles/submit', { roomId, teamId, ...rolesDraft });
    if (!res.ok) {
      setRoleErr(res.error);
      setTimeout(() => setRoleErr(''), 3500);
    } else applyNewState(res.state, null, true);
  }

  async function handleTogglePause() {
    if (!roomId || !teamId) return;
    const res = await apiPost('/pause', { roomId, teamId, pause: !state?.paused });
    if (res.ok && res.state) {
      applyNewState(res.state, null, true);
    } else if (res.error) {
      setBidErr(res.error);
      setTimeout(() => setBidErr(''), 3000);
    }
  }

  async function handleKickPlayer(targetTeamId) {
    if (!roomId || !teamId || !targetTeamId) return;
    setKickArmedTeamId(null);
    const res = await apiPost('/kick', { roomId, teamId, targetTeamId });
    if (res.ok) {
      if (res.state) applyNewState(res.state, null, true);
      if (modalTeamId === targetTeamId) setModalTeamId(null);
    } else if (res.error) {
      setBidErr(res.error);
      setLobbyErr(res.error);
      setRoleErr(res.error);
      setTimeout(() => {
        setBidErr('');
        setLobbyErr('');
        setRoleErr('');
      }, 3200);
    }
  }

  async function handleAnalyze() {
    const res = await apiPost('/analyze', { roomId, teamId });
    if (!res.ok) {
      setRoleErr(res.error);
      setTimeout(() => setRoleErr(''), 3500);
    } else applyNewState(res.state, null, true);
  }

  if (resetToken || !authUser) {
    return (
      <AuctionAuthView
        initialResetToken={resetToken}
        liveAppVersion={liveAppVersion}
        kickedNotice={authNotice}
        onLoggedIn={handleAuthSuccess}
        onClearResetToken={() => {
          setResetToken('');
          try {
            const url = new URL(window.location.href);
            url.searchParams.delete('resetToken');
            window.history.replaceState({}, '', url.pathname + url.search);
          } catch {}
        }}
      />
    );
  }

  if (!state) {
    return (
      <div className="ag-root">
        <div className="ag-landing">
          <div className="ag-landing-topbar" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ag-btn ag-btn-cyan"
              style={{ padding: '7px 14px', fontSize: '0.82rem' }}
              onClick={() => setShowStoreModal(true)}
            >
              🛒 Store
            </button>
            <AuctionProfilePill user={authUser} onOpen={() => setShowProfileModal(true)} />
          </div>

          <header className="ag-hero">
            <div className="ag-hero-pill">LIVE MULTIPLAYER • PRIME ERA EDITION</div>
            <h1>IPL PRIME <span className="ag-gold-text">AUCTION</span></h1>
            <p className="ag-muted">
              2 to 10 managers. <strong>₹50,000</strong> purse. <strong>12-player</strong> squads (4 Overseas max).
              Dynamic lot sizes (40-150 players) with live player stats.
            </p>
          </header>

          <div className="ag-auth-grid">
            <article className="ag-card ag-auth-card">
              <div className="ag-tag">HOST A TABLE</div>
              <h2>Create Auction Room</h2>
              <p className="ag-muted">Generates a random 4-digit Room ID and 4-digit Password for your friends.</p>
              <form className="ag-stack" onSubmit={handleCreate}>
                <div>
                  <span className="ag-label">Your Profile Team Name</span>
                  <div className="ag-locked-team-box">
                    <strong>{authUser.teamName}</strong>
                    <span>Locked from profile (100 coins to rename)</span>
                  </div>
                </div>
                <button type="submit" className="ag-btn ag-btn-gold ag-btn-lg">Create Room</button>
              </form>
            </article>

            <article className="ag-card ag-auth-card">
              <div className="ag-tag ag-tag-cyan">JOIN FRIENDS</div>
              <h2>Join Existing Room</h2>
              <p className="ag-muted">Enter the 4-digit Room ID and 4-digit Password shared by the host.</p>
              <form className="ag-stack" onSubmit={handleJoin}>
                <div className="ag-two-col">
                  <div>
                    <label className="ag-label" htmlFor="agRid">Room ID</label>
                    <input id="agRid" inputMode="numeric" maxLength={4} value={joinRoomId} onChange={(e) => setJoinRoomId(e.target.value)} placeholder="4-digit ID" required />
                  </div>
                  <div>
                    <label className="ag-label" htmlFor="agPin">Password</label>
                    <input id="agPin" inputMode="numeric" maxLength={4} value={joinPin} onChange={(e) => setJoinPin(e.target.value)} placeholder="4-digit PIN" required />
                  </div>
                </div>
                <div>
                  <span className="ag-label">Your Profile Team Name</span>
                  <div className="ag-locked-team-box">
                    <strong>{authUser.teamName}</strong>
                    <span>{spectateMode ? 'Joining as Spectator' : 'Locked from profile'}</span>
                  </div>
                </div>
                <label className="ag-spectate-check">
                  <input
                    type="checkbox"
                    checked={spectateMode}
                    onChange={(e) => setSpectateMode(e.target.checked)}
                  />
                  <span>Spectate <small className="ag-muted-xs">(Watch live without bidding)</small></span>
                </label>
                <button type="submit" className="ag-btn ag-btn-cyan ag-btn-lg">
                  {spectateMode ? 'Enter as Spectator' : 'Join Room'}
                </button>
              </form>
            </article>
          </div>

          {landingErr && <div className="ag-error" style={{ marginBottom: 16 }}>{landingErr}</div>}

          <section className="ag-rules-strip">
            <div className="ag-rule-chip"><strong>₹50,000</strong><span>INR Purse</span></div>
            <div className="ag-rule-chip"><strong>12 Players</strong><span>11 XI + 1 Impact</span></div>
            <div className="ag-rule-chip"><strong>Max 4</strong><span>Overseas Rule</span></div>
            <div className="ag-rule-chip"><strong>15s / 10s</strong><span>Idle / Bid Clock</span></div>
            <div className="ag-rule-chip"><strong>2 Rounds</strong><span>Unsold Comeback</span></div>
            <div className="ag-rule-chip"><strong>11 Metrics</strong><span>Skill + L/R Balance</span></div>
          </section>
        </div>
        <div className="ag-bottom-left">
          <span className="ag-version-pill">{liveAppVersion}</span>
        </div>
        {showProfileModal && (
          <AuctionProfileModal
            user={authUser}
            authToken={authToken}
            inActiveRoom={false}
            onClose={() => setShowProfileModal(false)}
            onUserUpdated={handleAuthSuccess}
            onLogout={handleLogout}
            onOpenStore={() => { setShowProfileModal(false); setShowStoreModal(true); }}
          />
        )}
        {showStoreModal && (
          <AuctionStoreModal
            user={authUser}
            authToken={authToken}
            onClose={() => setShowStoreModal(false)}
            onUserUpdated={handleAuthSuccess}
            onOpenItems={() => { setShowStoreModal(false); setShowProfileModal(true); }}
          />
        )}
      </div>
    );
  }

  const isSpectator = Boolean(state.isSpectator) || teamId === 'SPECTATOR';
  const me = isSpectator ? null : state.teams.find((t) => t.id === teamId);
  const p = state.currentPlayer;

  const optActive = Boolean(optimisticBid && p && optimisticBid.playerId === p.id && state.phase === 'AUCTION');
  const displayTeams = optActive
    ? state.teams.map((t) =>
        t.id === optimisticBid.teamId
          ? { ...t, currentLotBid: optimisticBid.amount, currentLotStep: optimisticBid.step, currentLotBidSeq: optimisticBid.seq }
          : t
      )
    : state.teams;
  const displayHighestBid = optActive ? optimisticBid.amount : state.highestBid;
  const displayHighestBidderId = optActive ? optimisticBid.teamId : state.highestBidderId;
  const displayHighestBidderName = optActive ? optimisticBid.teamName : state.highestBidderName;
  const bidCount = (state.bidCount || 0) + (optActive && (state.highestBid === null || optimisticBid.amount > state.highestBid) ? 1 : 0);

  const isLeader = displayHighestBidderId === me?.id;
  const isSkipped = me?.skippedCurrent;
  const isPaused = Boolean(state.paused);
  const pauseReason = state.pauseInfo?.reason || 'HOST';
  const canHostPause = Boolean(me?.isHost && ['AUCTION', 'LOT_RESULT', 'ROLE_SELECTION'].includes(state.phase));
  const cannotBid = isPaused || state.phase !== 'AUCTION' || !me?.eligibleForCurrent || isLeader || isSkipped || isSyncingBid || Boolean(bidLockInfo);
  const isRound2 = Number(state.round) >= 2;
  const idleLimitMs = (state.rules?.idleTimerSeconds || (isRound2 ? 10 : 15)) * 1000;
  const bidLimitMs = (state.rules?.bidTimerSeconds || (isRound2 ? 6 : 10)) * 1000;

  const displayStats = (p && liveStatsMap[p.id]?.stats) || p?.stats;

  const baseOrCurrent = state.highestBid === null ? (p?.basePrice || 500) : state.highestBid;
  const quickButtons = [];
  if ((state.bidCount || 0) < 4) {
    quickButtons.push({
      label: state.highestBid === null ? 'Bid Base' : '+₹100',
      val: state.highestBid === null ? baseOrCurrent : baseOrCurrent + 100,
      step: state.highestBid === null ? 0 : 100
    });
  }
  if ((state.bidCount || 0) < 8) {
    quickButtons.push({ label: '+₹200', val: baseOrCurrent + 200, step: 200 });
  }
  if ((state.bidCount || 0) < 12) {
    quickButtons.push({ label: '+₹500', val: baseOrCurrent + 500, step: 500 });
  }
  quickButtons.push({ label: '+₹1,000', val: baseOrCurrent + 1000, step: 1000 });

  const inAuctionView = state.phase === 'AUCTION' || state.phase === 'LOT_RESULT';
  const modalTeam = modalTeamId ? state.teams.find((t) => t.id === modalTeamId) : null;
  const lotOutcome = state.phase === 'LOT_RESULT' ? state.lastLotOutcome : null;
  const isBigLotSale = Boolean(
    lotOutcome?.status === 'SOLD' &&
      (lotOutcome.player?.era === 'Legend' || (lotOutcome.player?.basePrice || 0) >= 2000 || (lotOutcome.price || 0) >= 3500)
  );

  return (
    <div className={`ag-root ${inAuctionView ? 'ag-in-auction' : ''}`}>
      <canvas ref={confettiRef} className="ag-confetti" />

      <header className="ag-topbar">
        <div className="ag-topbar-group ag-topbar-brand">
          <div className="ag-brand-stack">
            <strong className="ag-brand-title">IPL <span style={{ color: '#fbbf24' }}>PRIME</span></strong>
            <div className="ag-creds">
              <span>ID <strong>{state.roomId}</strong></span>
              <span>•</span>
              <span>PIN <strong>{state.password}</strong></span>
              <button
                type="button"
                className="ag-copy-btn"
                onClick={() => {
                  navigator.clipboard?.writeText(`Join IPL Prime Auction! Room ID: ${state.roomId} | PIN: ${state.password} | ${window.location.href}`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
          <div className="ag-topbar-utils-mob">
            {canHostPause && (
              <button
                type="button"
                className={`ag-pause-pill ${isPaused ? 'is-paused' : ''}`}
                onClick={handleTogglePause}
                title={isPaused ? 'Resume Auction' : 'Pause Auction for everyone'}
              >
                {isPaused ? '▶ Resume' : '⏸ Pause'}
              </button>
            )}
            {pingMs !== null && (
              <span className="ag-ping-chip" style={{ color: pingMs < 450 ? '#6ee7b7' : '#fbbf24' }}>
                {pingMs}ms
              </span>
            )}
            <button type="button" className="ag-icon-btn" onClick={() => setSoundOn((s) => !s)} title="Toggle Sound">
              {soundOn ? '🔊' : '🔇'}
            </button>
            <AuctionProfilePill user={authUser} onOpen={() => setShowProfileModal(true)} compact />
          </div>
        </div>

        <div className="ag-topbar-group ag-topbar-status">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span className="ag-round-pill">
              {state.phase === 'LOBBY' ? 'LOBBY' : state.phase === 'PRE_START' ? 'SYNCING' : state.phase === 'ROLE_SELECTION' ? 'ROLES' : state.phase === 'ANALYZED' ? 'VERDICT' : state.round === 1 ? 'ROUND 1' : '⚡ R2 • FAST'}
            </span>
            {liveSocketActive && (
              <span className="ag-live-dot" title="Real-Time Firebase Push Connected" />
            )}
            {quotaPaused && (
              <span className="ag-pill ag-pill-disq" style={{ fontSize: '0.64rem' }} title="Database temporarily busy; retrying every 30s">
                DB Paused
              </span>
            )}
            {!quotaPaused && reconnecting && (
              <span className="ag-pill ag-pill-disq" style={{ fontSize: '0.64rem' }}>Sync...</span>
            )}
            <span className="ag-lot-label">
              {state.phase === 'LOBBY'
                ? `${state.teams.filter((t) => !t.quit).length}/${state.rules.maxPlayers} Teams`
                : state.phase === 'PRE_START'
                ? 'Preparing Cards...'
                : state.phase === 'AUCTION' || state.phase === 'LOT_RESULT'
                ? `${state.lotNumber}/${state.totalLotsInRound}`
                : state.phase === 'ROLE_SELECTION'
                ? 'Select C • WK • Imp'
                : 'Final Standings'}
            </span>
          </div>
          {isSpectator ? (
            <div className="ag-purse-pill ag-purse-mob"><strong>👁 SPECTATING</strong></div>
          ) : me && (
            <div className="ag-purse-pill ag-purse-mob">
              <strong>{formatINR(me.purse)}</strong>
              <span>•</span>
              <span><strong>{me.squadCount}/12</strong></span>
              <span>•</span>
              <span>OS <strong>{me.overseasCount}/4</strong></span>
            </div>
          )}
        </div>

        <div className="ag-topbar-group ag-topbar-desktop-right">
          {isSpectator ? (
            <div className="ag-purse-pill"><strong>👁 SPECTATOR MODE</strong></div>
          ) : me && (
            <div className="ag-purse-pill">
              <span>Purse: <strong>{formatINR(me.purse)}</strong></span>
              <span>•</span>
              <span><strong>{me.squadCount}/12</strong></span>
              <span>•</span>
              <span>OS <strong>{me.overseasCount}/4</strong></span>
            </div>
          )}
          {pingMs !== null && (
            <span className="ag-muted-xs" style={{ fontFamily: 'ui-monospace, monospace', color: pingMs < 450 ? '#6ee7b7' : '#fbbf24' }}>
              {pingMs}ms
            </span>
          )}
          {canHostPause && (
            <button
              type="button"
              className={`ag-pause-pill ${isPaused ? 'is-paused' : ''}`}
              onClick={handleTogglePause}
              title={isPaused ? 'Resume Auction for all players' : 'Pause Auction for short break / emergency'}
            >
              {isPaused ? '▶ Resume Game' : '⏸ Pause'}
            </button>
          )}
          <button type="button" className="ag-icon-btn" onClick={() => setSoundOn((s) => !s)} title="Toggle Sound">
            {soundOn ? '🔊' : '🔇'}
          </button>
          <AuctionProfilePill user={authUser} onOpen={() => setShowProfileModal(true)} />
        </div>
      </header>

      {state.phase === 'LOBBY' && (
        <section className="ag-lobby">
          <div className="ag-card ag-lobby-card">
            <div className="ag-lobby-head">
              <div>
                <div className="ag-tag">WAITING ROOM</div>
                <h2 style={{ fontSize: '1.5rem', margin: '4px 0' }}>Share Room Credentials With Friends</h2>
                <p className="ag-muted">2 to 10 teams can join on PC or Mobile. Host can start once at least 2 teams are ready.</p>
              </div>
              <div className="ag-code-box">
                <div><span>ROOM ID</span><strong>{state.roomId}</strong></div>
                <div><span>PASSWORD</span><strong>{state.password}</strong></div>
              </div>
            </div>

            <div className="ag-slots">
              {Array.from({ length: state.rules.maxPlayers }, (_, idx) => {
                const t = state.teams[idx];
                if (!t) {
                  return (
                    <div key={idx} className="ag-slot empty">
                      <AvatarIcon color="#334155" label={`P${idx + 1}`} />
                      <div>
                        <div style={{ fontWeight: 600 }}>Open Slot</div>
                        <div className="ag-muted-xs">Waiting for friend...</div>
                      </div>
                    </div>
                  );
                }
                return (
                  <div
                    key={t.id}
                    className="ag-slot is-clickable"
                    role="button"
                    tabIndex={0}
                    title={`View ${t.name}'s Profile`}
                    onClick={() => setProfileModalTeam(t)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setProfileModalTeam(t);
                      }
                    }}
                  >
                    {t.avatarUrl ? (
                      <span className="ag-avatar-circle" style={{ width: 34, height: 34 }}>
                        <img src={t.avatarUrl} alt={t.name} />
                      </span>
                    ) : (
                      <AvatarIcon color={t.theme.color} isHost={t.isHost} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span>{t.name} {t.id === teamId ? '(You)' : ''}</span>
                        {t.badge && <AuctionRankBadge badge={t.badge} small />}
                      </div>
                      <div className="ag-muted-xs">
                        {t.isHost ? 'Room Admin' : 'Manager'} • Online
                      </div>
                    </div>
                    {me?.isHost && !t.isHost && (
                      kickArmedTeamId === t.id ? (
                        <span className="ag-kick-confirm-row" onClick={(e) => e.stopPropagation()}>
                          <button type="button" className="ag-btn ag-kick-btn is-armed" onClick={() => handleKickPlayer(t.id)}>
                            Confirm
                          </button>
                          <button type="button" className="ag-kick-cancel-btn" onClick={() => setKickArmedTeamId(null)} aria-label="Cancel kick">
                            ✕
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="ag-btn ag-kick-btn"
                          onClick={(e) => { e.stopPropagation(); setKickArmedTeamId(t.id); }}
                          title="Remove player from lobby"
                        >
                          Kick
                        </button>
                      )
                    )}
                  </div>
                );
              })}
            </div>

            {me?.isHost ? (
              <>
                <button
                  type="button"
                  className="ag-btn ag-btn-gold ag-btn-lg"
                  disabled={state.teams.length < state.rules.minPlayers}
                  onClick={async () => {
                    const res = await apiPost('/start', { roomId, teamId });
                    if (res.ok) {
                      setLobbyErr('');
                      applyNewState(res.state, null, true);
                    } else {
                      setLobbyErr(res.error || 'Could not start auction.');
                    }
                  }}
                >
                  {state.teams.length < state.rules.minPlayers
                    ? `Need at least ${state.rules.minPlayers} teams to start`
                    : `Refresh Stats & Start Auction (${state.recommendedLotSize} Players)`}
                </button>
                {lobbyErr && <div className="ag-error" style={{ marginTop: 10 }}>{lobbyErr}</div>}
              </>
            ) : (
              <div style={{ textAlign: 'center', color: '#38bdf8', fontWeight: 600 }}>Waiting for the room host to start the auction...</div>
            )}
          </div>
        </section>
      )}

      {state.phase === 'PRE_START' && (() => {
        const activeList = state.teams.filter((t) => !t.quit);
        const readySet = new Set(state.readyTeamIds || []);
        const readyCount = activeList.filter((t) => readySet.has(t.id)).length;
        const activeStartDl = deadlinesRef.current.startingDeadline || (state.startingEndsAt ? state.startingEndsAt - serverOffsetRef.current : null);
        return (
          <section className="ag-center-panel">
            <div className="ag-card ag-prestart-card">
              <div className="ag-tag ag-tag-cyan">LOCKSTEP READY GATE</div>
              <h2 style={{ margin: '8px 0 4px' }}>Getting All Players on the Same Start Line</h2>
              <p className="ag-muted">
                Stashing the opening cards on every device first - the <strong>3-second countdown</strong> starts once everyone is inside!
              </p>

              <PreStartCountdownPill
                startingDeadline={activeStartDl}
                readyCount={readyCount}
                totalCount={activeList.length}
                paused={isPaused}
                pauseReason={pauseReason}
                frozenStartMs={state.startingMsLeft}
              />

              <div className="ag-prestart-roster">
                {activeList.map((t) => {
                  const isR = readySet.has(t.id);
                  return (
                    <span key={t.id} className={`ag-pill ${isR ? 'ag-pill-role' : 'ag-pill-era'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span>{t.theme.badge}: {t.name} - {isR ? '✓ Inside & Ready' : '⏳ Loading...'}</span>
                      {me?.isHost && !t.isHost && !isR && (
                        kickArmedTeamId === t.id ? (
                          <span className="ag-kick-confirm-row">
                            <button type="button" className="ag-kick-inline-btn is-armed" onClick={() => handleKickPlayer(t.id)}>Kick?</button>
                            <button type="button" className="ag-kick-inline-btn" onClick={() => setKickArmedTeamId(null)}>✕</button>
                          </span>
                        ) : (
                          <button type="button" className="ag-kick-inline-btn" onClick={() => setKickArmedTeamId(t.id)} title="Kick AFK player">
                            Kick
                          </button>
                        )
                      )}
                    </span>
                  );
                })}
              </div>

              {me?.isHost && !activeStartDl && !isPaused && (
                <button
                  type="button"
                  className="ag-btn ag-btn-gold"
                  style={{ marginTop: 14 }}
                  onClick={async () => {
                    const res = await apiPost('/ready', { roomId, teamId, forceCountdown: true });
                    if (res?.state) applyNewState(res.state, null, true);
                  }}
                >
                  ▶ Start 3s Countdown Now ({readyCount}/{activeList.length} ready)
                </button>
              )}
            </div>
          </section>
        );
      })()}

      {missedHammerToast && (
        <div className="ag-missed-hammer-toast" onClick={() => setMissedHammerToast(null)}>
          <span>🔨</span>
          <div>
            <strong>{missedHammerToast.status === 'SOLD' ? 'SOLD!' : 'UNSOLD'}</strong>{' '}
            {missedHammerToast.status === 'SOLD'
              ? `${missedHammerToast.playerName} → ${missedHammerToast.winnerTeamName} for ${formatINR(missedHammerToast.price)}`
              : `${missedHammerToast.playerName}`}
          </div>
        </div>
      )}

      {(state.phase === 'AUCTION' || state.phase === 'LOT_RESULT') && p && (
        <section className={`ag-arena-shell ${isBigLotSale ? 'is-rgb-party' : ''}`}>
          {me?.quit && (
            <div
              className="ag-card"
              style={{
                padding: '10px 16px',
                marginBottom: 10,
                borderColor: 'rgba(248, 113, 113, 0.55)',
                background: 'rgba(127, 29, 29, 0.38)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap'
              }}
            >
              <span style={{ color: '#fecaca', fontWeight: 700, fontSize: '0.88rem' }}>
                ⚠ Your team ({me.name}) was marked Quit in this room.
              </span>
              <button type="button" className="ag-btn ag-btn-cyan ag-btn-sm" onClick={handleRejoinSeat}>
                ↩ Rejoin Seat
              </button>
            </div>
          )}
          {isDesktopArena && isBigLotSale && (
            <div className="ag-rgb-lights" aria-hidden="true">
              <span className="ag-rgb-beam b1" />
              <span className="ag-rgb-beam b2" />
              <span className="ag-rgb-beam b3" />
            </div>
          )}

          {/* Desktop 3-Column Arena: Left Round Pods | Large Center Player & Trivia Cards | Right Round Pods */}
          {/* On Mobile/Tablet, Player Card & Bidding render FIRST right here at the top! */}
          {(() => {
            const activePods = displayTeams.filter((t) => !t.quit);
            const splitIdx = Math.ceil(activePods.length / 2);
            const leftPods = activePods.slice(0, splitIdx);
            const rightPods = activePods.slice(splitIdx);
            const toggleTeam = (id) => setModalTeamId((prev) => (prev === id ? null : id));

            return (
              <div className="ag-horseshoe-stage">
                {isDesktopArena && (
                  <RoundTablePodsColumn
                    teams={leftPods}
                    side="left"
                    myTeamId={teamId}
                    highestBidderId={displayHighestBidderId}
                    selectedTeamId={modalTeamId}
                    isOverseasLot={Boolean(p.isOverseas)}
                    totalActiveCount={activePods.length}
                    onSelectTeam={toggleTeam}
                    onViewProfile={setProfileModalTeam}
                  />
                )}

                <div className="ag-center-duo">
              <div className={`ag-card ag-game-card ${isBigLotSale ? 'is-mega-card' : ''}`}>
                {isPaused && (
                  <div className="ag-overlay ag-pause-overlay">
                    <div className="ag-pause-badge">
                      ⏸ AUCTION PAUSED
                    </div>
                    <h3 style={{ margin: '4px 0 2px', color: '#f8fafc' }}>
                      {`Paused by Host (${state.pauseInfo?.byTeamName || 'Creator'})`}
                    </h3>
                    <p className="ag-muted" style={{ maxWidth: 340, margin: '0 auto 10px' }}>
                      Short break / timeout active - all countdown timers and bids are frozen at the exact same second for every player.
                    </p>
                    {me?.isHost ? (
                      <button type="button" className="ag-btn ag-btn-gold ag-btn-lg" onClick={handleTogglePause}>
                        ▶ Resume Auction
                      </button>
                    ) : (
                      <div className="ag-muted-xs" style={{ color: '#7dd3fc', fontWeight: 700 }}>
                        Waiting for host to resume...
                      </div>
                    )}
                  </div>
                )}
                {!isPaused && lotOutcome && (
                  <div key={`outcome-${state.round}-${state.lotNumber}-${lotOutcome.status}`} className={`ag-overlay ${isBigLotSale ? 'is-mega-sold' : ''}`}>
                    {lotOutcome.status === 'SOLD' && (
                      (lotOutcome.winnerMallet === 'thor_mallet' ||
                        (state.viewerTeamId && lotOutcome.winnerTeamId === state.viewerTeamId && authUser?.equippedMallet === 'thor_mallet'))
                        ? <ThorMalletSold isSuper={isBigLotSale} />
                        : <WoodMalletSvg />
                    )}
                    <div className={`ag-stamp ${lotOutcome.status === 'SOLD' ? 'sold' : 'unsold'}`}>
                      {lotOutcome.status === 'SOLD' ? 'SOLD!' : 'UNSOLD'}
                    </div>
                    {isBigLotSale && (
                      <div className="ag-mega-banner">
                        ⭐ MARQUEE BLOCKBUSTER SALE! 👏🎉
                      </div>
                    )}
                    <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                      {lotOutcome.status === 'SOLD'
                        ? `${lotOutcome.player.name} → ${lotOutcome.winnerTeamName} for ${formatINR(lotOutcome.price)}`
                        : `${lotOutcome.player.name} • ${lotOutcome.reason}`}
                    </div>
                  </div>
                )}

                <div className="ag-card-face">
                  <div className="ag-spotlight" />
                  <div className="ag-card-top">
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <span className="ag-pill ag-pill-era">{p.era}</span>
                      <span
                        className="ag-pill"
                        style={{
                          background: p.statSource === 'T20I' ? 'rgba(56, 189, 248, 0.16)' : 'rgba(251, 191, 36, 0.16)',
                          borderColor: p.statSource === 'T20I' ? 'rgba(56, 189, 248, 0.5)' : 'rgba(251, 191, 36, 0.45)',
                          color: p.statSource === 'T20I' ? '#7dd3fc' : '#fde68a'
                        }}
                        title={p.statSource === 'T20I' ? 'Stats based on International T20 (T20I) career' : 'Stats based on IPL career'}
                      >
                        {p.statSource === 'T20I' ? 'T20I' : 'IPL'}
                      </span>
                      <span className={`ag-pill ${p.isOverseas ? 'ag-pill-os' : 'ag-pill-ind'}`}>
                        {p.isOverseas ? `✈️ OS (${p.country})` : 'INDIAN'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {p.roleTag && <span className="ag-pill ag-pill-pos">{p.roleTag}</span>}
                      {p.specialtyTag && <span className="ag-pill ag-pill-spec">{p.specialtyTag}</span>}
                      {p.partTimerTag && <span className="ag-pill ag-pill-parttimer" title="Contributes at 25% weight in secondary skill; counts 1/1 in L/R balance; excluded from primary 5th bowler">{p.partTimerTag}</span>}
                      <span className="ag-pill ag-pill-role">{p.displayRole || p.role}</span>
                    </div>
                  </div>

                  <div className="ag-centerpiece">
                    <div className="ag-portrait">
                      <img
                        key={p.id}
                        decoding="async"
                        fetchPriority="high"
                        src={cardImgMap[p.id] || `/auction-players/${encodeURIComponent(p.id)}.webp`}
                        onError={(e) => {
                          const fb = `/api/auction/player-image/${encodeURIComponent(p.id)}?v=9`;
                          if (!e.currentTarget.src.includes('/api/auction/player-image/')) e.currentTarget.src = fb;
                        }}
                        alt={p.name}
                      />
                    </div>
                    <div className="ag-player-meta">
                      <h2 className="ag-player-name">{p.name}</h2>
                      <div className="ag-muted ag-player-sub">
                        {(() => {
                          const { showBat, showBowl } = getPlayerStatFlags(p, displayStats);
                          const parts = [p.country];
                          if (showBat && p.battingStyle) parts.push(p.battingStyle);
                          if (showBowl && p.bowlingStyle && p.bowlingStyle !== 'None') parts.push(p.bowlingStyle);
                          return parts.join(' • ');
                        })()}
                      </div>
                      {(() => {
                        const armBadge = getBowlingArmBadge(p, displayStats);
                        if (!armBadge) return null;
                        return (
                          <div className="ag-hand-pills">
                            <span
                              className={`ag-pill ${armBadge.isLeft ? 'ag-pill-arm-left' : 'ag-pill-arm-right'}`}
                              title={armBadge.title}
                            >
                              {armBadge.label}{armBadge.isPartTime ? ' (PT)' : ''}
                            </span>
                            {armBadge.spinSub && (
                              <span
                                className={`ag-pill ${armBadge.spinSubClass}`}
                                title={armBadge.title}
                              >
                                {armBadge.spinSub}
                              </span>
                            )}
                          </div>
                        );
                      })()}
                      {p.scoutSpotlight && (
                        <div className="ag-mob-spotlight">
                          <span>🏆 {p.scoutSpotlight.headlineRecord}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {renderPlayerStatGrid(p, displayStats)}
                </div>

                <div className="ag-bidding-box">
                  <div className="ag-bid-figures">
                    <div>
                      <span className="ag-muted-xs" style={{ display: 'block' }}>BASE PRICE</span>
                      <strong className="ag-bid-base-val">{formatINR(p.basePrice)}</strong>
                    </div>
                    <div style={{ textAlign: 'right', minWidth: 0 }}>
                      <span className="ag-muted-xs" style={{ display: 'block' }}>HIGHEST BID</span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 6, maxWidth: '100%' }}>
                        <strong className="ag-bid-high-val">
                          {displayHighestBid !== null ? formatINR(displayHighestBid) : 'No Bids Yet'}
                        </strong>
                        {displayHighestBidderName && (
                          <span
                            className="ag-leader-badge"
                            style={{ background: state.teams.find((t) => t.id === displayHighestBidderId)?.theme.color, color: '#090d16' }}
                          >
                            {displayHighestBidderName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <AuctionCountdownBar
                    phase={state.phase}
                    paused={isPaused}
                    pauseReason={pauseReason}
                    stagingNext={false}
                    hasTimer={Boolean(state.timerEndsAt) || state.timerMsLeft != null}
                    isSyncingBid={isSyncingBid}
                    optActive={optActive}
                    idleLimitMs={idleLimitMs}
                    bidLimitMs={bidLimitMs}
                    frozenTimerMs={state.timerMsLeft}
                    frozenIdleMs={state.idleMsLeft}
                    deadlinesRef={deadlinesRef}
                    bidCount={state.bidCount || 0}
                    onHeartbeat={playHeartbeat}
                  />
                </div>

                {isSpectator ? (
                  <div className="ag-spectator-banner">
                    <span>👁 <strong>Spectator View</strong> • Bids: <strong style={{ color: '#fbbf24' }}>{bidCount}</strong></span>
                    <span className="ag-muted-xs">Tap any seat for team roster</span>
                  </div>
                ) : (
                  <div className="ag-actions-dock">
                    {bidLockInfo && (
                      <div className="ag-bid-lock-pill" role="status">
                        <span className="ag-bid-lock-dot" aria-hidden="true" />
                        <span>{bidLockInfo.message}</span>
                      </div>
                    )}
                    <div
                      className={`ag-bid-buttons-grid ${bidLockInfo ? 'is-bid-locked' : ''}`}
                      style={{ gridTemplateColumns: `repeat(${quickButtons.length}, minmax(0, 1fr))` }}
                    >
                      {quickButtons.map((btn) => (
                        <button
                          key={btn.label}
                          type="button"
                          className="ag-bid-step-btn"
                          disabled={cannotBid || btn.val > (me?.maxBidAllowed || 0)}
                          onClick={() => placeInstantBid(btn.val, btn.step)}
                        >
                          {btn.label}
                          <span>{formatINR(btn.val)}</span>
                        </button>
                      ))}
                    </div>

                    <div className="ag-auction-actions-meta">
                      <div className="ag-bid-meta-pills">
                        <span>Bids: <strong style={{ color: '#fbbf24' }}>{bidCount}</strong></span>
                        {me && (
                          <span
                            style={{ fontFamily: 'ui-monospace, monospace' }}
                            title={`Purse (${formatINR(me.purse)}) minus ${formatINR(state.rules?.minReservePerSlot || 500)} reserve for each other empty slot`}
                          >
                            Max: <strong>{formatINR(me.maxBidAllowed)}</strong>
                          </span>
                        )}
                      </div>
                      {skipArmed && !isPaused && state.phase === 'AUCTION' && !isLeader && !isSkipped ? (
                        <div className="ag-skip-confirm-group">
                          <button
                            type="button"
                            className="ag-btn ag-btn-danger-outline ag-skip-btn is-armed"
                            onClick={handleSkip}
                            title="Confirm skip for this lot"
                          >
                            CONFIRM
                          </button>
                          <button
                            type="button"
                            className="ag-btn ag-skip-cancel-btn"
                            onClick={handleCancelSkip}
                            title="Cancel skip"
                            aria-label="Cancel skip"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="ag-btn ag-btn-danger-outline ag-skip-btn"
                          disabled={isPaused || state.phase !== 'AUCTION' || isLeader || isSkipped}
                          onClick={handleSkip}
                        >
                          SKIP
                        </button>
                      )}
                    </div>

                    {bidErr && <div className="ag-error">{bidErr}</div>}
                    {me?.quit && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap', padding: '6px 0 2px' }}>
                        <span className="ag-muted-xs" style={{ color: '#fca5a5', fontWeight: 700 }}>
                          ⚠ You were marked Quit from this room.
                        </span>
                        <button type="button" className="ag-btn ag-btn-cyan ag-btn-sm" onClick={handleRejoinSeat}>
                          ↩ Rejoin Seat
                        </button>
                      </div>
                    )}
                    {!bidErr && !me?.quit && state.phase === 'AUCTION' && !isLeader && !isSkipped && me && !me.eligibleForCurrent && (
                      <div className="ag-muted-xs" style={{ textAlign: 'center', color: '#fca5a5', paddingTop: 2 }}>
                        {(me.squadCount || 0) >= (state.rules?.maxSquadSize || 12)
                          ? '✅ Your 12-player squad is complete.'
                          : p.isOverseas && (me.overseasCount || 0) >= (state.rules?.maxOverseas || 4)
                          ? `✈️ Overseas limit reached (${me.overseasCount}/${state.rules?.maxOverseas || 4} overseas players).`
                          : `🔒 Purse ${formatINR(me.purse)} - ${formatINR(state.rules?.minReservePerSlot || 500)} × ${Math.max(0, (state.rules?.maxSquadSize || 12) - (me.squadCount || 0) - 1)} future slot${Math.max(0, (state.rules?.maxSquadSize || 12) - (me.squadCount || 0) - 1) === 1 ? '' : 's'} reserved (Max bid ${formatINR(me.maxBidAllowed)}).`}
                      </div>
                    )}
                  </div>
                )}
              </div>

                  {isDesktopArena && <CollectorTriviaCard key={`spot-${p.id}`} player={p} />}
                </div>

                {isDesktopArena && (
                  <RoundTablePodsColumn
                    teams={rightPods}
                    side="right"
                    myTeamId={teamId}
                    highestBidderId={displayHighestBidderId}
                    selectedTeamId={modalTeamId}
                    isOverseasLot={Boolean(p.isOverseas)}
                    totalActiveCount={activePods.length}
                    onSelectTeam={toggleTeam}
                    onViewProfile={setProfileModalTeam}
                  />
                )}
              </div>
            );
          })()}

          {/* Mobile/Tablet scroll-down Teams & Squad Table section (below Player Card + Bidding) */}
          {!isDesktopArena && (
            <div className="ag-mob-teams-section">
              <div className="ag-mob-teams-hdr">
                <span>TEAMS &amp; SQUADS</span>
                <span className="ag-muted-xs">Tap a player to view squad table</span>
              </div>
              <div className={`ag-mob-teams-grid ${modalTeam ? 'has-selection' : ''}`}>
                <MobileTeamsBench
                  teams={displayTeams}
                  myTeamId={teamId}
                  highestBidderId={displayHighestBidderId}
                  selectedTeamId={modalTeamId}
                  isOverseasLot={Boolean(p.isOverseas)}
                  onSelectTeam={(id) => setModalTeamId((prev) => (prev === id ? null : id))}
                />
                {modalTeam && (
                  <div className="ag-card ag-team-sheet ag-mob-inline-sheet">
                    <SquadRosterContent
                      team={modalTeam}
                      myTeamId={teamId}
                      liveStatsMap={liveStatsMap}
                      onClose={() => { setModalTeamId(null); setKickArmedTeamId(null); }}
                      onInspectPlayer={setInspectedPlayer}
                      canKick={Boolean(me?.isHost && modalTeam.id !== teamId && !modalTeam.quit && state.phase !== 'ANALYZED')}
                      kickArmed={kickArmedTeamId === modalTeam.id}
                      onArmKick={setKickArmedTeamId}
                      onCancelKick={() => setKickArmedTeamId(null)}
                      onConfirmKick={handleKickPlayer}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {(state.phase === 'AUCTION' || state.phase === 'LOT_RESULT') && !p && (
        <section className="ag-center-panel">
          <div className="ag-card" style={{ padding: 28, textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 8px' }}>Syncing Next Player Card...</h3>
            <p className="ag-muted" style={{ margin: '0 0 16px' }}>
              {isPaused
                ? 'Auction is paused on this lot. Resume the room or refresh state to load the next card.'
                : 'Recovering lot data from the auction server...'}
            </p>
            <button type="button" className="ag-btn ag-btn-cyan" onClick={() => fetchStateNow(true)}>
              ↻ Refresh Lot
            </button>
          </div>
        </section>
      )}

      {state.phase === 'ROLE_SELECTION' && (() => {
        const activeRoleDeadline = deadlinesRef.current.roleDeadline || (state.roleSelectionEndsAt ? state.roleSelectionEndsAt - serverOffsetRef.current : null);
        const meLockedAuto = Boolean(me?.roles?.confirmed && me?.roles?.autoAssigned);
        const draftVal = (k) => (meLockedAuto ? (me.roles?.[k] || '') : rolesDraft[k]);

        return (
        <section className="ag-center-panel">
          <div className="ag-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div className="ag-tag ag-tag-cyan">AUCTION COMPLETE</div>
              <RoleCountdownPill
                roleDeadline={activeRoleDeadline}
                paused={isPaused}
                pauseReason={pauseReason}
                frozenRoleMs={state.roleSelectionMsLeft}
                onExpired={() => fetchStateNow(true)}
              />
            </div>
            {isPaused && (
              <div className="ag-pause-banner">
                <span>
                  ⏸ <strong>Game Paused by Host ({state.pauseInfo?.byTeamName || 'Creator'})</strong> - role timer is frozen.
                </span>
                {me?.isHost && (
                  <button type="button" className="ag-btn ag-btn-gold" style={{ padding: '6px 14px', fontSize: '0.78rem' }} onClick={handleTogglePause}>
                    ▶ Resume
                  </button>
                )}
              </div>
            )}
            <h2 style={{ margin: '8px 0 6px' }}>Select Captain, Wicketkeeper &amp; Impact Player</h2>
            <p className="ag-muted">
              Choose your Captain, Wicketkeeper, and Impact Player within <strong>1m 30s</strong> - if time runs out, random players will be assigned automatically!
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {state.teams.map((t) => (
                <span key={t.id} className={`ag-pill ${t.disqualified ? 'ag-pill-disq' : t.roles.confirmed ? 'ag-pill-role' : 'ag-pill-era'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span>{t.theme.badge}: {t.kicked ? 'KICKED' : t.quit ? 'QUIT' : t.disqualified ? 'DISQUALIFIED' : t.roles.confirmed ? (t.roles.autoAssigned ? '🎲 Auto-Random' : '✓ Locked') : 'Choosing...'}</span>
                  {me?.isHost && !t.isHost && !t.quit && !t.disqualified && !t.roles.confirmed && (
                    kickArmedTeamId === t.id ? (
                      <span className="ag-kick-confirm-row">
                        <button type="button" className="ag-kick-inline-btn is-armed" onClick={() => handleKickPlayer(t.id)}>Kick?</button>
                        <button type="button" className="ag-kick-inline-btn" onClick={() => setKickArmedTeamId(null)}>✕</button>
                      </span>
                    ) : (
                      <button type="button" className="ag-kick-inline-btn" onClick={() => setKickArmedTeamId(t.id)} title="Kick AFK player">
                        Kick
                      </button>
                    )
                  )}
                </span>
              ))}
            </div>

            {isSpectator ? (
              <div style={{ textAlign: 'center', color: '#7dd3fc', padding: '18px 0', fontWeight: 600 }}>
                👁 Spectating - Managers are locking in Captain, Wicketkeeper &amp; Impact Player...
              </div>
            ) : me?.disqualified || (me?.squadCount || 0) < 12 ? (
              <div className="ag-error" style={{ margin: '18px 0' }}>
                Your team drafted {me?.squadCount || 0}/12 players and is disqualified (full 12-player squad required - role selection locked).
              </div>
            ) : me?.squad?.length > 0 ? (
              <div className="ag-role-grid">
                {[
                  ['captainId', 'Captain (C)', 'Leads the XI on field & tactical decisions.'],
                  ['wicketkeeperId', 'Wicketkeeper (WK)', 'Handles the gloves behind the stumps.'],
                  ['impactPlayerId', 'Impact Player (12th Man)', 'Your X-factor 12th player (distinct from C & WK).']
                ].map(([key, label, hint]) => (
                  <div key={key} className="ag-role-box">
                    <label className="ag-label">{label}</label>
                    <select
                      value={draftVal(key)}
                      disabled={meLockedAuto}
                      onChange={(e) => setRolesDraft((r) => ({ ...r, [key]: e.target.value }))}
                    >
                      <option value="">-- Choose {label.split(' ')[0]} --</option>
                      {[...me.squad].sort(compareSquadPlayers).map((sp) => {
                        const badge = SQUAD_ORDER_GROUPS.find((g) => g.key === getSquadOrderKey(sp))?.badge || 'MID';
                        return (
                          <option key={sp.id} value={sp.id}>[{badge}] {sp.isOverseas ? '✈️ ' : ''}{sp.name} ({sp.displayRole || sp.role}{sp.partTimerTag ? ` - ${sp.partTimerTag}` : ''} • {sp.country})</option>
                        );
                      })}
                    </select>
                    <div className="ag-muted-xs" style={{ marginTop: 6 }}>{meLockedAuto ? '🎲 Time expired - assigned randomly.' : hint}</div>
                  </div>
                ))}
              </div>
            ) : null}

            {!isSpectator && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', padding: 16, borderRadius: 14, background: 'rgba(245, 158, 11, 0.06)', border: '1px dashed rgba(245, 158, 11, 0.35)' }}>
                {!me?.disqualified && (me?.squadCount || 0) >= 12 && !meLockedAuto && (
                  <button type="button" className="ag-btn ag-btn-cyan" disabled={isPaused} onClick={handleLockRoles}>Lock In My Roles</button>
                )}
                <button
                  type="button"
                  className="ag-btn ag-btn-gold ag-btn-xl"
                  disabled={isPaused || state.teams.some((t) => !t.quit && !t.disqualified && t.squadCount >= 12 && !t.roles.confirmed)}
                  onClick={handleAnalyze}
                >
                  ⚡ ANALYZE ALL TEAMS &amp; DECLARE WINNER
                </button>
              </div>
            )}
            {roleErr && <div className="ag-error" style={{ marginTop: 10 }}>{roleErr}</div>}
          </div>
        </section>
        );
      })()}

      {state.phase === 'ANALYZED' && state.analysis && (() => {
        const winner = state.analysis.standings.find((s) => s.isWinner);
        const maxScore = state.analysis.criteriaLabels.length * 100;

        const draftedAll = state.teams
          .filter((tm) => !tm.quit)
          .flatMap((tm) => (tm.squad || []).map((pl) => ({ player: pl, team: tm })));

        const mostExpensive = draftedAll.reduce(
          (best, cur) => ((cur.player.boughtPrice || 0) > (best?.player.boughtPrice || 0) ? cur : best),
          null
        );
        const tournamentMvp = draftedAll.reduce(
          (best, cur) => ((cur.player.ratings?.overall || 0) > (best?.player.ratings?.overall || 0) ? cur : best),
          null
        );
        const bestValue = draftedAll.reduce((best, cur) => {
          const ovr = cur.player.ratings?.overall || 0;
          const price = Math.max(300, cur.player.boughtPrice || 300);
          const ratio = (ovr * ovr) / price;
          if (!best) return { ...cur, ratio };
          return ratio > best.ratio ? { ...cur, ratio } : best;
        }, null);

        const orderPlayingXII = (squad = [], roles = {}) => {
          const impId = roles?.impactPlayerId || '';
          const playingXI = squad
            .filter((x) => x.id !== impId)
            .sort(compareSquadPlayers);
          const impact = squad.find((x) => x.id === impId) || null;
          return { playingXI, impact };
        };

        const awards = [
          mostExpensive && {
            tag: 'MOST EXPENSIVE',
            title: mostExpensive.player.name,
            sub: `${mostExpensive.team.name} • ${formatINR(mostExpensive.player.boughtPrice)}`,
            player: mostExpensive.player
          },
          bestValue && {
            tag: 'STEAL OF AUCTION',
            title: bestValue.player.name,
            sub: `${bestValue.team.name} • OVR ${bestValue.player.ratings?.overall || '-'} @ ${formatINR(bestValue.player.boughtPrice)}`,
            player: bestValue.player
          },
          tournamentMvp && {
            tag: 'AUCTION MVP',
            title: tournamentMvp.player.name,
            sub: `${tournamentMvp.team.name} • OVR ${tournamentMvp.player.ratings?.overall || '-'}`,
            player: tournamentMvp.player
          }
        ].filter(Boolean);

        const shareScorecard = () => {
          const lines = [
            `🏏 IPL Prime Auction Verdict (${state.roomId})`,
            winner ? `🏆 Champion: ${winner.teamName} (${winner.totalScore}/${maxScore})` : 'Auction Concluded',
            '',
            ...state.analysis.standings.map((s) => `#${s.rank} ${s.teamName}: ${s.totalScore}/${maxScore} (Avg ${s.averageScore})`)
          ];
          if (mostExpensive) lines.push('', `💎 Top Buy: ${mostExpensive.player.name} - ${formatINR(mostExpensive.player.boughtPrice)} (${mostExpensive.team.name})`);
          if (bestValue) lines.push(`🎯 Best Value: ${bestValue.player.name} - ${formatINR(bestValue.player.boughtPrice)} (${bestValue.team.name})`);
          navigator.clipboard?.writeText(lines.join('\n'));
          setVerdictCopied(true);
          triggerHaptic(18);
          setTimeout(() => setVerdictCopied(false), 1800);
        };

        return (
          <section className="ag-center-panel">
            <div className="ag-card ag-verdict-hero" style={{ borderColor: 'rgba(245, 158, 11, 0.55)' }}>
              {winner ? (
                <>
                  <div style={{ fontSize: '2.8rem' }}>🏆</div>
                  <div className="ag-tag">IPL PRIME AUCTION CHAMPION</div>
                  <h1 style={{ fontSize: 'clamp(1.75rem, 4.5vw, 3rem)', margin: '6px 0' }}>
                    <span style={{ color: winner.color }}>{winner.teamName}</span> WINS!
                  </h1>
                  <p className="ag-muted">{winner.verdict}</p>
                  {state.analysis.season?.champion && (
                    <div className="ag-season-banner">
                      <div>
                        🏟 Simulated Double Round-Robin + Playoffs Champion:{' '}
                        <strong style={{ color: state.analysis.season.champion.color }}>
                          {state.analysis.season.champion.teamName}
                        </strong>{' '}
                        (won Final by {state.analysis.season.champion.margin} at {state.analysis.season.champion.finalVenue})
                        {state.teams.length >= 3 && <span className="ag-coin-pill" style={{ marginLeft: 8 }}>+10 🪙</span>}
                      </div>
                      {state.analysis.season.awards && (
                        <div className="ag-season-caps-line">
                          {state.analysis.season.awards.orangeCap && (
                            <span>
                              🧡 Orange Cap: <strong>{state.analysis.season.awards.orangeCap.name}</strong> ({state.analysis.season.awards.orangeCap.runs}R • {state.analysis.season.awards.orangeCap.teamName})
                              {state.teams.length >= 3 && <strong> +5 🪙</strong>}
                            </span>
                          )}
                          {state.analysis.season.awards.purpleCap && (
                            <span>
                              💜 Purple Cap: <strong>{state.analysis.season.awards.purpleCap.name}</strong> ({state.analysis.season.awards.purpleCap.wickets}W • {state.analysis.season.awards.purpleCap.teamName})
                              {state.teams.length >= 3 && <strong> +5 🪙</strong>}
                            </span>
                          )}
                          {state.analysis.season.awards.playerOfTournament && (
                            <span>
                              🌟 POTT: <strong>{state.analysis.season.awards.playerOfTournament.name}</strong> ({state.analysis.season.awards.playerOfTournament.summary} • {state.analysis.season.awards.playerOfTournament.teamName})
                              {state.teams.length >= 3 && <strong> +5 🪙</strong>}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="ag-verdict-hero-actions">
                    <div className="ag-verdict-score-pill">
                      Total Score: {winner.totalScore} / {maxScore} • Avg Rating: {winner.averageScore} / 100
                    </div>
                    {state.expiresAt && (
                      <VerdictExpiryPill expiresDeadline={deadlinesRef.current.expiresDeadline || state.expiresAt} />
                    )}
                    {state.analysis.season && (
                      <>
                        <button type="button" className="ag-btn ag-btn-gold" onClick={() => setTourneyModalTab('table')}>
                          📊 Tournament Table &amp; Playoffs
                        </button>
                        <button type="button" className="ag-btn ag-btn-cyan" onClick={() => setTourneyModalTab('match1v1')}>
                          ⚔️ Simulate Match
                        </button>
                      </>
                    )}
                    <button type="button" className="ag-btn ag-btn-cyan-outline" onClick={shareScorecard}>
                      {verdictCopied ? '✓ Scorecard Copied!' : '📋 Copy Scorecard'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="ag-tag">AUCTION CONCLUDED</div>
                  <h2>No Qualified Winner</h2>
                  {state.expiresAt && (
                    <VerdictExpiryPill expiresDeadline={deadlinesRef.current.expiresDeadline || state.expiresAt} />
                  )}
                </>
              )}
            </div>

            {awards.length > 0 && (
              <div className="ag-awards-grid">
                {awards.map((aw) => (
                  <button
                    key={aw.tag}
                    type="button"
                    className="ag-card ag-award-card"
                    onClick={() => setInspectedPlayer(aw.player)}
                  >
                    <img
                      className="ag-award-thumb"
                      src={`/auction-players/${encodeURIComponent(aw.player.id)}.webp`}
                      onError={(e) => {
                        const fb = `/api/auction/player-image/${encodeURIComponent(aw.player.id)}?v=9`;
                        if (!e.currentTarget.src.includes('/api/auction/player-image/')) e.currentTarget.src = fb;
                      }}
                      alt={aw.player.name}
                    />
                    <div style={{ minWidth: 0, textAlign: 'left' }}>
                      <div className="ag-tag" style={{ fontSize: '0.64rem' }}>{aw.tag}</div>
                      <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {aw.title}
                      </div>
                      <div className="ag-muted-xs">{aw.sub}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="ag-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                <div>
                  <div className="ag-tag">EQUAL-WEIGHT EVALUATION ({state.analysis.criteriaLabels.length} × 100 PTS = {maxScore} MAX)</div>
                  <h2 style={{ margin: '4px 0 0' }}>Complete Team Ratings &amp; Playing XII</h2>
                </div>
                <button type="button" className="ag-btn ag-btn-cyan-outline" onClick={handleConfirmQuit}>
                  New Auction Game
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {state.analysis.standings.map((t) => {
                  const fullTeam = state.teams.find((tm) => tm.id === t.teamId);
                  const squadList = fullTeam?.squad || [];
                  const lr = summarizeLR(squadList);
                  const { playingXI, impact } = orderPlayingXII(squadList, fullTeam?.roles || {});
                  const isExpanded = expandedVerdictTeams[t.teamId] ?? (t.rank === 1);

                  return (
                    <div key={t.teamId} style={{ background: 'rgba(7, 11, 20, 0.72)', border: `1px solid ${t.rank === 1 ? '#fbbf24' : 'var(--border)'}`, borderRadius: 16, padding: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                        <div>
                          <strong style={{ fontSize: '1.35rem', color: '#fbbf24', marginRight: 8 }}>#{t.rank}</strong>
                          <strong style={{ fontSize: '1.18rem', color: t.color }}>{t.teamName}</strong>
                          {fullTeam?.badge && <span style={{ marginLeft: 8 }}><AuctionRankBadge badge={fullTeam.badge} small /></span>}
                          {(t.coinsEarned || 0) > 0 && (
                            <span
                              className="ag-coin-pill"
                              style={{ marginLeft: 8 }}
                              title={
                                (t.tournamentCoins || 0) > 0
                                  ? `Auction Rank: +${t.rankCoins || 0} | ${(t.tournamentCoinReasons || []).join(' • ')}`
                                  : `Auction Rank Reward (+${t.coinsEarned})`
                              }
                            >
                              +{t.coinsEarned} 🪙
                              {(t.tournamentCoins || 0) > 0 && t.tournamentCoinReasons?.length > 0 && (
                                <span style={{ opacity: 0.85, fontWeight: 600, marginLeft: 4 }}>
                                  ({t.tournamentCoinReasons.join(', ')})
                                </span>
                              )}
                            </span>
                          )}
                          {t.isWinner && <span className="ag-pill ag-pill-era" style={{ marginLeft: 8 }}>CHAMPION</span>}
                          {t.disqualified && <span className="ag-pill ag-pill-disq" style={{ marginLeft: 8 }}>DISQUALIFIED</span>}
                          {!t.disqualified && (t.penaltyPts || 0) < 0 && (
                            <span
                              className="ag-pill ag-pill-disq"
                              style={{ marginLeft: 8 }}
                              title="Fewer than 5 qualifying bowlers (Main Bowlers + Bowling All-Rounders)"
                            >
                              {t.penaltyPts} PTS (&lt;5 BOWLERS: {t.capableBowlersCount ?? 0}/5)
                            </span>
                          )}
                          <div className="ag-muted-xs" style={{ marginTop: 4 }}>
                            Squad: {t.squadCount}/12 • OS: {t.overseasCount}/4 • Purse Left: {formatINR(t.remainingPurse)}
                            {squadList.length > 0 ? ` • LHB ${lr.lhb}/RHB ${lr.rhb} • L-Arm ${lr.lArm}/R-Arm ${lr.rArm}` : ''}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: '1.4rem', fontWeight: 800, color: '#fbbf24' }}>
                            {t.totalScore} / {maxScore}
                          </div>
                          <div className="ag-muted-xs">Avg {t.averageScore} / 100</div>
                          {!t.disqualified && (t.penaltyPts || 0) < 0 && (
                            <div className="ag-muted-xs" style={{ color: '#f87171', fontWeight: 700 }}>
                              Includes {t.penaltyPts} pts (&lt;5 bowlers)
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="ag-metrics-grid">
                        {state.analysis.criteriaLabels.map(({ key, label }) => {
                          const val = t.scores[key] ?? 0;
                          const barCol = val >= 85 ? '#10b981' : val >= 70 ? '#fbbf24' : '#ef4444';
                          const breakdown = t.scoreBreakdowns?.[key] || null;
                          return (
                            <div
                              key={key}
                              className="ag-metric-box is-clickable"
                              role="button"
                              tabIndex={0}
                              onClick={() => setInspectedMetric({ team: t, key, label, val, barCol, breakdown })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setInspectedMetric({ team: t, key, label, val, barCol, breakdown });
                                }
                              }}
                              title={`Inspect ${label} score breakdown`}
                            >
                              <div className="ag-metric-head">
                                <span className="ag-metric-label">{label}</span>
                                <span className="ag-metric-right">
                                  <strong style={{ color: '#f8fafc' }}>{val}</strong>
                                  <span className="ag-metric-info-btn" aria-hidden="true">
                                    <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                      <line x1="8" y1="7" x2="8" y2="11.5" />
                                      <circle cx="8" cy="4.4" r="0.9" fill="currentColor" stroke="none" />
                                    </svg>
                                  </span>
                                </span>
                              </div>
                              <div className="ag-bar"><div className="ag-bar-fill" style={{ width: `${val}%`, background: barCol }} /></div>
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                        <div className="ag-muted-xs">{t.verdict} <span style={{ color: '#64748b' }}>• Tap any metric (i) for full breakdown</span></div>
                        {squadList.length > 0 && (
                          <button
                            type="button"
                            className="ag-chip"
                            onClick={() => setExpandedVerdictTeams((prev) => ({ ...prev, [t.teamId]: !isExpanded }))}
                          >
                            {isExpanded ? 'Hide Playing XII ▲' : `View Playing XII (${squadList.length}) ▼`}
                          </button>
                        )}
                      </div>

                      {Array.isArray(t.captainEffects) && t.captainEffects.length > 0 && (
                        <div className="ag-chem-strip">
                          <span className="ag-chem-hdr">Captain Chemistry ({t.roles?.captain?.name}):</span>
                          {t.captainEffects.map((ef) => {
                            const isNeg = ef.deltaTotal < 0;
                            const tags = ef.adjustments.map((a) => `${a.pts > 0 ? '+' : ''}${a.pts} ${a.label}`).join(', ');
                            return (
                              <span key={ef.playerId} className={`ag-chem-pill ${isNeg ? 'is-fine' : 'is-bonus'}`} title={ef.note}>
                                {isNeg ? '⚠' : '⚡'} {ef.playerName} ({tags})
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {isExpanded && squadList.length > 0 && (
                        <div className="ag-xi-panel">
                          <div className="ag-xi-grid">
                            {playingXI.map((pl, idx) => {
                              const isC = fullTeam?.roles?.captainId === pl.id;
                              const isWK = fullTeam?.roles?.wicketkeeperId === pl.id;
                              const orderKey = getSquadOrderKey(pl);
                              const orderBadge = SQUAD_ORDER_GROUPS.find((g) => g.key === orderKey)?.badge || 'MID';
                              return (
                                <button
                                  key={pl.id}
                                  type="button"
                                  className="ag-xi-chip"
                                  onClick={() => setInspectedPlayer(pl)}
                                >
                                  <span className="ag-xi-slot">{idx + 1}</span>
                                  <span className={`ag-pos-badge is-${orderKey}`}>{orderBadge}</span>
                                  <span className="ag-xi-name">{pl.name}</span>
                                  {isC && <span className="ag-xi-badge c">C</span>}
                                  {isWK && <span className="ag-xi-badge wk">WK</span>}
                                  {pl.isOverseas && <span className="ag-xi-badge os">✈</span>}
                                </button>
                              );
                            })}
                            {impact && (
                              <button
                                type="button"
                                className="ag-xi-chip is-impact"
                                onClick={() => setInspectedPlayer(impact)}
                              >
                                <span className="ag-xi-slot">IMP</span>
                                <span className="ag-xi-name">{impact.name}</span>
                                <span className="ag-xi-badge imp">12TH</span>
                                {impact.isOverseas && <span className="ag-xi-badge os">✈</span>}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {tourneyModalTab && (
              <TournamentSimModal
                initialSeason={state.analysis.season}
                standings={state.analysis.standings}
                teams={state.teams}
                myTeamId={teamId}
                initialTab={tourneyModalTab}
                onClose={() => setTourneyModalTab(null)}
              />
            )}
          </section>
        );
      })()}

      <div className="ag-bottom-bar">
        <div className="ag-bottom-left">
          <button type="button" className="ag-quit-fab" onClick={() => setShowQuitModal(true)}>
            ✕ Quit
          </button>
          <span className="ag-version-pill">{liveAppVersion}</span>
        </div>
      </div>

      {showQuitModal && (
        <div className="ag-modal-bg" onClick={() => setShowQuitModal(false)}>
          <div className="ag-card" style={{ maxWidth: 380, width: '100%', padding: 22, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px' }}>Are you sure you want to quit?</h3>
            <p className="ag-muted" style={{ marginBottom: 18 }}>
              {state?.phase === 'ANALYZED'
                ? `Exit Room ${state.roomId} results and return to the Create / Join screen.`
                : `Leaving Room ${state?.roomId || ''} will mark ${me?.name || 'your team'} as Quit (including across other tabs on this browser).`}
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="ag-btn ag-btn-cyan-outline" style={{ flex: 1 }} onClick={() => setShowQuitModal(false)}>
                No, Stay
              </button>
              <button
                type="button"
                className="ag-btn ag-btn-danger-outline"
                style={{ flex: 1 }}
                disabled={!quitArmed}
                onClick={handleConfirmQuit}
              >
                {quitArmed ? 'Yes, Quit' : 'Wait...'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDesktopArena && modalTeam && (
        <div className="ag-team-sheet-dock" onClick={() => setModalTeamId(null)}>
          <div className="ag-card ag-team-sheet" onClick={(e) => e.stopPropagation()}>
            <SquadRosterContent
              team={modalTeam}
              myTeamId={teamId}
              liveStatsMap={liveStatsMap}
              onClose={() => { setModalTeamId(null); setKickArmedTeamId(null); }}
              onInspectPlayer={setInspectedPlayer}
              canKick={Boolean(me?.isHost && modalTeam.id !== teamId && !modalTeam.quit && state.phase !== 'ANALYZED')}
              kickArmed={kickArmedTeamId === modalTeam.id}
              onArmKick={setKickArmedTeamId}
              onCancelKick={() => setKickArmedTeamId(null)}
              onConfirmKick={handleKickPlayer}
            />
          </div>
        </div>
      )}

      {profileModalTeam && (
        <PublicProfileModal
          team={profileModalTeam}
          onClose={() => setProfileModalTeam(null)}
        />
      )}

      {inspectedMetric && (
        <div className="ag-modal-bg" style={{ zIndex: 96 }} onClick={() => setInspectedMetric(null)}>
          <div className="ag-card ag-bd-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="ag-bd-header">
              <div>
                <div className="ag-tag" style={{ marginBottom: 4, color: inspectedMetric.team.color || '#38bdf8' }}>
                  {inspectedMetric.team.teamName} (#{inspectedMetric.team.rank})
                </div>
                <h3 style={{ margin: 0, fontSize: '1.12rem' }}>{inspectedMetric.label}</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="ag-bd-score-badge" style={{ borderColor: inspectedMetric.barCol, color: inspectedMetric.barCol }}>
                  {inspectedMetric.val} / 100
                </div>
                <button type="button" className="ag-icon-btn" onClick={() => setInspectedMetric(null)} aria-label="Close">✕</button>
              </div>
            </div>

            {inspectedMetric.team.disqualified ? (
              <div className="ag-bd-tip is-warn" style={{ marginTop: 12 }}>
                {inspectedMetric.team.verdict || `Disqualified - finished with ${inspectedMetric.team.squadCount}/12 players (all 12 required).`}
              </div>
            ) : inspectedMetric.breakdown ? (
              <>
                <p className="ag-bd-summary">{inspectedMetric.breakdown.summary}</p>
                <div className="ag-bd-rows">
                  {(inspectedMetric.breakdown.rows || []).map((row, idx) => {
                    const isNeg = String(row.value).startsWith('-');
                    const isZero = String(row.value) === '0' || String(row.value) === '+0';
                    const isPos = String(row.value).startsWith('+') && !isZero;
                    return (
                      <div key={idx} className="ag-bd-row">
                        <div className="ag-bd-row-main">
                          <span className="ag-bd-row-label">{row.label}</span>
                          <span className={`ag-bd-row-val ${isNeg ? 'is-neg' : isPos ? 'is-pos' : ''}`}>
                            {row.value}
                          </span>
                        </div>
                        {row.detail && <div className="ag-bd-row-detail">{row.detail}</div>}
                      </div>
                    );
                  })}
                </div>
                {inspectedMetric.breakdown.tip && (
                  <div className="ag-bd-tip">
                    <strong>Insight:</strong> {inspectedMetric.breakdown.tip}
                  </div>
                )}
              </>
            ) : (
              <p className="ag-muted" style={{ marginTop: 12 }}>No breakdown data available for this room.</p>
            )}
          </div>
        </div>
      )}

      {inspectedPlayer && (() => {
        const st = liveStatsMap[inspectedPlayer.id]?.stats || inspectedPlayer.stats;
        const { showBat, showBowl } = getPlayerStatFlags(inspectedPlayer, st);
        const batLabel = inspectedPlayer.battingStyle === 'LHB' ? 'Left-Hand Bat (LHB)' : 'Right-Hand Bat (RHB)';
        const bowlLabel = showBowl && inspectedPlayer.bowlingStyle && inspectedPlayer.bowlingStyle !== 'None' ? inspectedPlayer.bowlingStyle : null;
        return (
          <div className="ag-modal-bg" style={{ zIndex: 95 }} onClick={() => setInspectedPlayer(null)}>
            <div className="ag-card ag-mini-card" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="ag-pill ag-pill-era">{inspectedPlayer.era}</span>
                  <span className={`ag-pill ${inspectedPlayer.isOverseas ? 'ag-pill-os' : 'ag-pill-ind'}`}>
                    {inspectedPlayer.isOverseas ? `✈️ OS (${inspectedPlayer.country})` : 'INDIAN'}
                  </span>
                  {inspectedPlayer.roleTag && <span className="ag-pill ag-pill-pos">{inspectedPlayer.roleTag}</span>}
                  {inspectedPlayer.specialtyTag && <span className="ag-pill ag-pill-spec">{inspectedPlayer.specialtyTag}</span>}
                  {inspectedPlayer.partTimerTag && <span className="ag-pill ag-pill-parttimer">{inspectedPlayer.partTimerTag}</span>}
                </div>
                <button type="button" className="ag-icon-btn" onClick={() => setInspectedPlayer(null)}>✕</button>
              </div>
              <div className="ag-mini-face">
                <div className="ag-spotlight" />
                <div className="ag-mini-hero">
                  <div className="ag-mini-portrait">
                    <img
                      key={inspectedPlayer.id}
                      src={`/auction-players/${encodeURIComponent(inspectedPlayer.id)}.webp`}
                      onError={(e) => {
                        const fb = `/api/auction/player-image/${encodeURIComponent(inspectedPlayer.id)}?v=9`;
                        if (!e.currentTarget.src.includes('/api/auction/player-image/')) e.currentTarget.src = fb;
                      }}
                      alt={inspectedPlayer.name}
                    />
                  </div>
                  <div className="ag-mini-info">
                    <h2 className="ag-mini-name">{inspectedPlayer.name}</h2>
                    <div className="ag-muted" style={{ fontSize: '0.82rem' }}>{inspectedPlayer.displayRole || inspectedPlayer.role}{inspectedPlayer.partTimerTag ? ` (${inspectedPlayer.partTimerTag})` : ''} • {inspectedPlayer.country}</div>
                    {inspectedPlayer.boughtPrice ? (
                      <span className="ag-mini-price">Drafted {formatINR(inspectedPlayer.boughtPrice)}</span>
                    ) : null}
                  </div>
                </div>
                <div className="ag-mini-styles">
                  {showBat && <span className="ag-mini-style-chip" style={{ color: '#fde68a' }}>{batLabel}</span>}
                  {bowlLabel && <span className="ag-mini-style-chip" style={{ color: '#7dd3fc' }}>{bowlLabel}</span>}
                  {(() => {
                    const armBadge = getBowlingArmBadge(inspectedPlayer, st);
                    if (!armBadge) return null;
                    return (
                      <>
                        <span className={`ag-pill ${armBadge.isLeft ? 'ag-pill-arm-left' : 'ag-pill-arm-right'}`} title={armBadge.title}>
                          {armBadge.shortLabel}{armBadge.isPartTime ? ' (PT)' : ''}
                        </span>
                        {armBadge.spinSub && (
                          <span className={`ag-pill ${armBadge.spinSubClass}`}>
                            {armBadge.spinSub}
                          </span>
                        )}
                      </>
                    );
                  })()}
                </div>
                {renderPlayerStatGrid(inspectedPlayer, st, 'ag-mini-stats')}
              </div>
            </div>
          </div>
        );
      })()}
      {showProfileModal && (
        <AuctionProfileModal
          user={authUser}
          authToken={authToken}
          inActiveRoom={Boolean(state && state.phase !== 'LOBBY' && state.phase !== 'ANALYZED')}
          activeRoomId={state?.roomId || roomId || null}
          onClose={() => setShowProfileModal(false)}
          onUserUpdated={handleAuthSuccess}
          onLogout={handleLogout}
          onOpenStore={() => { setShowProfileModal(false); setShowStoreModal(true); }}
        />
      )}
      {showStoreModal && (
        <AuctionStoreModal
          user={authUser}
          authToken={authToken}
          onClose={() => setShowStoreModal(false)}
          onUserUpdated={handleAuthSuccess}
          onOpenItems={() => { setShowStoreModal(false); setShowProfileModal(true); }}
        />
      )}
    </div>
  );
}

export default function AuctionGame(props) {
  return (
    <AuctionErrorBoundary>
      <AuctionGameInner {...props} />
    </AuctionErrorBoundary>
  );
}
