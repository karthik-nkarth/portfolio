import React, { useEffect, useRef, useState } from 'react';
import './AuctionGame.css';

const APP_VERSION = 'v1.16';
const formatINR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

function PlayerRoleIcons({ player }) {
  if (!player) return null;
  const isBatCapable = player.role === 'Batsman' || player.role === 'Wicketkeeper' || player.role === 'All-Rounder';
  const isLHB = player.battingStyle === 'LHB';
  const batLabel = isLHB ? 'Left-Handed Batsman' : 'Right-Handed Batsman';
  const isPace = player.bowlingType === 'Pace';
  const isSpin = player.bowlingType === 'Spin';
  const isWK = player.role === 'Wicketkeeper';

  return (
    <span className="ag-role-icons">
      {player.isOverseas && (
        <span className="ag-role-sym" data-tip={`Overseas (${player.country})`} title={`Overseas (${player.country})`} aria-label={`Overseas (${player.country})`}>
          ✈️
        </span>
      )}
      {isBatCapable && (
        <span className="ag-role-sym" data-tip={batLabel} title={batLabel} aria-label={batLabel}>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" style={{ transform: isLHB ? 'scaleX(-1)' : 'none' }}>
            <path d="M5 19l4-4" stroke="#94a3b8" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M8.2 15.8l7.6-7.6c.7-.7 1.9-.7 2.6 0l.8.8c.7.7.7 1.9 0 2.6l-7.6 7.6-3.4-3.4z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1" />
          </svg>
        </span>
      )}
      {isWK && (
        <span className="ag-role-sym ag-sym-wk" data-tip="Wicketkeeper" title="Wicketkeeper" aria-label="Wicketkeeper">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M7 11V7a1.5 1.5 0 0 1 3 0v3M10 10V5.5a1.5 1.5 0 0 1 3 0V10M13 10V6.5a1.5 1.5 0 0 1 3 0v4.5M16 12.5V9a1.5 1.5 0 0 1 3 0v4.5c0 4.2-2.8 7-6.5 7S6 17.7 6 13.5V11a1.5 1.5 0 0 1 3 0" fill="#10b981" fillOpacity="0.25" stroke="#34d399" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
      {isPace && (
        <span className="ag-role-sym" data-tip={`Pace Bowler${player.bowlingStyle ? ` (${player.bowlingStyle})` : ''}`} title={`Pace Bowler${player.bowlingStyle ? ` (${player.bowlingStyle})` : ''}`} aria-label="Pace Bowler">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M2 8h4M1 12h4M3 16h4" stroke="#f87171" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="15" cy="12" r="6.2" fill="#ef4444" stroke="#fca5a5" strokeWidth="1.2" />
            <path d="M12.2 7.2c1.6 3 1.6 6.6 0 9.6" fill="none" stroke="#fef2f2" strokeWidth="1.2" strokeDasharray="1.8 1.4" />
          </svg>
        </span>
      )}
      {isSpin && (
        <span className="ag-role-sym" data-tip={`Spin Bowler${player.bowlingStyle ? ` (${player.bowlingStyle})` : ''}`} title={`Spin Bowler${player.bowlingStyle ? ` (${player.bowlingStyle})` : ''}`} aria-label="Spin Bowler">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <circle cx="12" cy="12" r="5.2" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.2" />
            <path d="M5 7.5C7 4.2 12 3.2 16 4.8" fill="none" stroke="#7dd3fc" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M16.2 2.9l1.2 2.4-2.6.5" fill="none" stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M19 16.5C17 19.8 12 20.8 8 19.2" fill="none" stroke="#7dd3fc" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
      )}
    </span>
  );
}

function formatClock(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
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
    <svg viewBox="0 0 150 110" width="132" height="96" aria-hidden="true">
      <defs>
        <linearGradient id="agWoodHead" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9a5b2d" />
          <stop offset="45%" stopColor="#6b3714" />
          <stop offset="100%" stopColor="#3e1d08" />
        </linearGradient>
        <linearGradient id="agWoodHandle" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#b77944" />
          <stop offset="55%" stopColor="#7c421b" />
          <stop offset="100%" stopColor="#4a230b" />
        </linearGradient>
        <linearGradient id="agWoodBlock" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8b4d22" />
          <stop offset="55%" stopColor="#5c2e10" />
          <stop offset="100%" stopColor="#331706" />
        </linearGradient>
        <linearGradient id="agBrass" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="96" rx="46" ry="7" fill="rgba(0,0,0,0.45)" />
      <path d="M26 84 L102 84 L108 94 L20 94 Z" fill="url(#agWoodBlock)" stroke="#3e1d08" strokeWidth="1.5" />
      <ellipse cx="64" cy="84" rx="38" ry="6" fill="#9a5b2d" stroke="#5c2e10" strokeWidth="1.5" />
      <circle className="ag-impact-ring" cx="64" cy="83" r="8" fill="none" stroke="#fde68a" strokeWidth="2" />
      <g className="ag-mallet-arm">
        <rect x="64" y="25" width="70" height="8" rx="4" fill="url(#agWoodHandle)" stroke="#3e1d08" strokeWidth="1" />
        <ellipse cx="132" cy="29" rx="4" ry="5" fill="#7c421b" stroke="#3e1d08" strokeWidth="1" />
        <rect x="74" y="24" width="6" height="10" rx="1" fill="url(#agBrass)" />
        <rect x="44" y="13" width="32" height="32" rx="5" fill="url(#agWoodHead)" stroke="#3e1d08" strokeWidth="1.5" />
        <rect x="40" y="16" width="5" height="26" rx="2" fill="#b77944" stroke="#3e1d08" strokeWidth="1" />
        <rect x="75" y="16" width="5" height="26" rx="2" fill="#b77944" stroke="#3e1d08" strokeWidth="1" />
        <rect x="56" y="13" width="8" height="32" fill="url(#agBrass)" opacity="0.9" />
      </g>
    </svg>
  );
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

function AuctionGameInner() {
  const [state, setState] = useState(() => loadSavedSnapshot());
  const [teamId, setTeamId] = useState(() => localStorage.getItem('ipl_team_id') || sessionStorage.getItem('ipl_team_id') || null);
  const [roomId, setRoomId] = useState(() => localStorage.getItem('ipl_room_id') || sessionStorage.getItem('ipl_room_id') || null);
  const [reconnecting, setReconnecting] = useState(false);
  const [lobbyErr, setLobbyErr] = useState('');
  const [hostName, setHostName] = useState('');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [joinPin, setJoinPin] = useState('');
  const [joinName, setJoinName] = useState('');
  const [spectateMode, setSpectateMode] = useState(false);
  const [landingErr, setLandingErr] = useState('');
  const [bidErr, setBidErr] = useState('');
  const [roleErr, setRoleErr] = useState('');
  const [inspectedId, setInspectedId] = useState(null);
  const [modalTeamId, setModalTeamId] = useState(null);
  const [inspectedPlayer, setInspectedPlayer] = useState(null);
  const [pingMs, setPingMs] = useState(null);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [mobTab, setMobTab] = useState('stage');
  const [soundOn, setSoundOn] = useState(true);
  const [copied, setCopied] = useState(false);
  const [verdictCopied, setVerdictCopied] = useState(false);
  const [expandedVerdictTeams, setExpandedVerdictTeams] = useState({});
  const [isSyncingBid, setIsSyncingBid] = useState(false);
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [nowServerMs, setNowServerMs] = useState(() => Date.now());
  const [liveStatsMap, setLiveStatsMap] = useState({});
  const [rolesDraft, setRolesDraft] = useState({ captainId: '', wicketkeeperId: '', impactPlayerId: '' });

  const audioRef = useRef(null);
  const confettiRef = useRef(null);
  const lastLotKeyRef = useRef(null);
  const lastBidCountRef = useRef(0);
  const lastLeaderRef = useRef(null);
  const lastOutcomeKeyRef = useRef(null);
  const lastBeepSecRef = useRef(null);
  const versionRef = useRef(state?.version || 0);
  const initialSyncDoneRef = useRef(false);
  const mutatingRef = useRef(false);
  const serverOffsetRef = useRef(0);
  const guardActiveRef = useRef(false);
  const deadlinesRef = useRef({
    bidDeadline: null,
    idleDeadline: null,
    expiresDeadline: null
  });

  function syncClock(serverNow, reqStartMs, reqEndMs) {
    const rtt = Math.max(1, reqEndMs - reqStartMs);
    setPingMs(rtt);
    if (!serverNow || rtt > 1200) return;
    const midpoint = (reqStartMs + reqEndMs) / 2;
    const sampleOffset = serverNow - midpoint;
    serverOffsetRef.current = serverOffsetRef.current === 0
      ? sampleOffset
      : serverOffsetRef.current * 0.6 + sampleOffset * 0.4;
    setNowServerMs(Date.now());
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
      if (!audioRef.current) audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.connect(ctx.destination);

      const b1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      b1.type = 'sine';
      b1.frequency.setValueAtTime(340, now);
      b1.frequency.exponentialRampToValueAtTime(165, now + 0.045);
      g1.gain.setValueAtTime(0.42 * accent, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      b1.connect(g1);
      g1.connect(filter);
      b1.start(now);
      b1.stop(now + 0.085);

      const b2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      b2.type = 'sine';
      b2.frequency.setValueAtTime(580, now);
      b2.frequency.exponentialRampToValueAtTime(290, now + 0.032);
      g2.gain.setValueAtTime(0.24 * accent, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      b2.connect(g2);
      g2.connect(filter);
      b2.start(now);
      b2.stop(now + 0.06);

      const bufSize = Math.floor(ctx.sampleRate * 0.025);
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.28));
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(980, now);
      bp.Q.setValueAtTime(2.6, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.55 * accent, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);
    } catch {}
  }

  function playSoldSequence() {
    triggerHaptic([22, 120, 22, 120, 50]);
    playWoodMallet(0.85);
    setTimeout(() => playWoodMallet(0.95), 980);
    setTimeout(() => playWoodMallet(1.15), 1530);
    setTimeout(() => {
      playTone(523.25, 0.14, 'triangle', 0.08);
      setTimeout(() => playTone(783.99, 0.24, 'triangle', 0.09), 110);
    }, 1880);
  }

  async function apiPost(path, body) {
    const t0 = Date.now();
    const res = await fetch(`/api/auction${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    const t1 = Date.now();
    if (data?.state?.serverNow) syncClock(data.state.serverNow, t0, t1);
    return data;
  }

  function saveSnapshot(next) {
    try {
      localStorage.setItem('ipl_room_snapshot', JSON.stringify(next));
    } catch {}
  }

  function clearSavedGame() {
    try {
      localStorage.removeItem('ipl_room_id');
      localStorage.removeItem('ipl_team_id');
      localStorage.removeItem('ipl_room_snapshot');
      sessionStorage.removeItem('ipl_room_id');
      sessionStorage.removeItem('ipl_team_id');
    } catch {}
  }

  function applyNewState(next, nextTeamId = null, force = false) {
    if (!next) return;
    const prevPlayerId = state?.currentPlayer?.id || null;
    const nextPlayerId = next.currentPlayer?.id || null;
    const playerSwitched = Boolean(nextPlayerId && nextPlayerId !== prevPlayerId);
    const phaseSwitched = Boolean(next.phase && next.phase !== state?.phase);
    const lotSwitched = Boolean(next.lotNumber && next.lotNumber !== state?.lotNumber);
    if (!force && !playerSwitched && !phaseSwitched && !lotSwitched && next.version && next.version <= versionRef.current) return;
    const prevVersion = versionRef.current;
    versionRef.current = next.version || 0;

    // Anchor display countdowns directly from server-computed remaining ms so slow RTT or device clock skew never shortens the 10s reset
    const recvNow = Date.now();
    deadlinesRef.current = {
      bidDeadline: next.timerMsLeft != null
        ? recvNow + Math.max(0, next.timerMsLeft)
        : next.timerEndsAt
        ? next.timerEndsAt - serverOffsetRef.current
        : null,
      idleDeadline: next.idleMsLeft != null
        ? recvNow + Math.max(0, next.idleMsLeft)
        : next.idleEndsAt
        ? next.idleEndsAt - serverOffsetRef.current
        : null,
      expiresDeadline: next.expiresMsLeft != null
        ? recvNow + Math.max(0, next.expiresMsLeft)
        : next.expiresAt
        ? next.expiresAt - serverOffsetRef.current
        : null
    };
    if ((next.version || 0) !== prevVersion) {
      lastBeepSecRef.current = null;
    }
    setNowServerMs(recvNow);
    setState(next);
    setReconnecting(false);
    saveSnapshot(next);
    if (nextTeamId) {
      setTeamId(nextTeamId);
      localStorage.setItem('ipl_team_id', nextTeamId);
    }
    if (next.roomId) {
      setRoomId(next.roomId);
      localStorage.setItem('ipl_room_id', next.roomId);
    }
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

  // Auto-quit finished results view strictly 30 minutes after results are shown & notify backend cleanup
  useEffect(() => {
    if (state?.phase !== 'ANALYZED' || !state?.expiresAt) return;
    const expireAt = deadlinesRef.current.expiresDeadline || state.expiresAt;
    const quitFinishedSession = () => {
      fetch(`/api/auction/state?roomId=${encodeURIComponent(roomId || state.roomId)}`).catch(() => {});
      clearSavedGame();
      versionRef.current = 0;
      setShowQuitModal(false);
      setModalTeamId(null);
      setInspectedPlayer(null);
      setRolesDraft({ captainId: '', wicketkeeperId: '', impactPlayerId: '' });
      setState(null);
      setRoomId(null);
      setTeamId(null);
      setLandingErr('Game ended — room and all Firebase data were automatically cleared 30 minutes after results.');
    };

    if (Date.now() >= expireAt) {
      quitFinishedSession();
      return;
    }

    const tick = setInterval(() => {
      const curNow = Date.now();
      setNowServerMs(curNow);
      if (curNow >= expireAt) {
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

  async function handleSoftSync() {
    if (!roomId || !teamId || isManualSyncing) return;
    setIsManualSyncing(true);
    const t0 = Date.now();
    try {
      const controller = new AbortController();
      const abortT = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(
        `/api/auction/state?roomId=${encodeURIComponent(roomId)}&teamId=${encodeURIComponent(teamId)}&v=0&fresh=1&_t=${Date.now()}`,
        { cache: 'no-store', signal: controller.signal }
      );
      clearTimeout(abortT);
      const data = await res.json().catch(() => ({}));
      const t1 = Date.now();
      if (res.status === 404 && data?.expired) {
        clearSavedGame();
        setState(null);
        setRoomId(null);
        setTeamId(null);
        setLandingErr(data.error || 'Auction room expired.');
        return;
      }
      if (res.ok && data?.ok && data.state) {
        initialSyncDoneRef.current = true;
        setReconnecting(false);
        if (data.state.serverNow) syncClock(data.state.serverNow, t0, t1);
        applyNewState(data.state, null, true);
      }
    } catch {
    } finally {
      setIsManualSyncing(false);
    }
  }

  useEffect(() => {
    if (!roomId || !teamId || state?.phase === 'ANALYZED') return;
    let alive = true;
    let timerId = null;
    let failCount = 0;

    async function scheduleNext(customMs = null) {
      if (!alive) return;
      if (document.hidden) {
        timerId = setTimeout(() => scheduleNext(), 2000);
        return;
      }
      const inFastPhase = state?.phase === 'AUCTION' || state?.phase === 'LOT_RESULT';
      const baseMs = inFastPhase ? 550 : 2000;
      const waitMs = customMs ?? baseMs;
      timerId = setTimeout(runPoll, waitMs);
    }

    async function runPoll() {
      if (!alive) return;
      if (mutatingRef.current) return scheduleNext(280);
      const t0 = Date.now();
      const queryV = initialSyncDoneRef.current ? versionRef.current : 0;
      // Force fresh read if timer hit 0 so nobody lingers waiting for lot advance
      const deadlineNow = state?.phase === 'AUCTION'
        ? (state.timerEndsAt ? (deadlinesRef.current.bidDeadline || state.timerEndsAt) : (deadlinesRef.current.idleDeadline || state.idleEndsAt))
        : state?.phase === 'LOT_RESULT'
        ? state.lotResultEndsAt
        : null;
      const overdue = Boolean(deadlineNow && t0 >= deadlineNow + 300);
      const freshParam = queryV === 0 || overdue ? '&fresh=1' : '';

      const controller = new AbortController();
      const abortT = setTimeout(() => controller.abort(), 4500);
      try {
        const res = await fetch(
          `/api/auction/state?roomId=${encodeURIComponent(roomId)}&teamId=${encodeURIComponent(teamId)}&v=${queryV}${freshParam}`,
          { cache: 'no-store', signal: controller.signal }
        );
        clearTimeout(abortT);
        const data = await res.json().catch(() => ({}));
        const t1 = Date.now();
        if (res.status === 404) {
          if (data?.expired) {
            clearSavedGame();
            if (alive) {
              setState(null);
              setRoomId(null);
              setTeamId(null);
              setLandingErr('Previous auction room expired due to inactivity.');
            }
            return;
          }
          failCount += 1;
          if (failCount >= 2) setReconnecting(true);
          return scheduleNext(3500);
        }
        if (!alive || mutatingRef.current) return scheduleNext();
        if (!res.ok || !data.ok) {
          failCount += 1;
          if (failCount >= 2) setReconnecting(true);
          return scheduleNext(Math.min(5000, 1200 * failCount));
        }
        failCount = 0;
        initialSyncDoneRef.current = true;
        setReconnecting(false);
        if (data.state?.serverNow) syncClock(data.state.serverNow, t0, t1);
        if (!data.unchanged && data.state) {
          applyNewState(data.state, null, queryV === 0 || overdue);
        }
        scheduleNext();
      } catch {
        clearTimeout(abortT);
        failCount += 1;
        if (alive && failCount >= 2) setReconnecting(true);
        scheduleNext(Math.min(5000, 1200 * failCount));
      }
    }

    const onVis = () => {
      if (!document.hidden && alive) {
        if (timerId) clearTimeout(timerId);
        runPoll();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    runPoll();
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVis);
      if (timerId) clearTimeout(timerId);
    };
  }, [roomId, teamId, state?.phase]);

  useEffect(() => {
    const p = state?.currentPlayer;
    if (!p || liveStatsMap[p.id]) return;
    let alive = true;
    fetch(`/api/auction/player-stats/${encodeURIComponent(p.id)}`)
      .then((r) => r.json())
      .then((data) => {
        if (alive && data?.ok && data.stats) {
          setLiveStatsMap((prev) => ({ ...prev, [p.id]: { stats: data.stats, source: data.source } }));
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [state?.currentPlayer?.id]);

  // Silently preload the next lot's portrait & IPL stats while the current card is displayed
  useEffect(() => {
    const nextId = state?.nextPlayerId;
    if (!nextId) return;
    const img = new Image();
    img.src = `/api/auction/player-image/${encodeURIComponent(nextId)}?v=5`;
    if (!liveStatsMap[nextId]) {
      fetch(`/api/auction/player-stats/${encodeURIComponent(nextId)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data?.ok && data.stats) {
            setLiveStatsMap((prev) => (prev[nextId] ? prev : { ...prev, [nextId]: { stats: data.stats, source: data.source } }));
          }
        })
        .catch(() => {});
    }
  }, [state?.nextPlayerId]);

  useEffect(() => {
    if (!state) return;
    if (state.currentPlayer) {
      const lotKey = `${state.round}-${state.currentPlayer.id}`;
      if (lastLotKeyRef.current !== lotKey) {
        lastLotKeyRef.current = lotKey;
        lastBidCountRef.current = 0;
        lastLeaderRef.current = null;
        lastBeepSecRef.current = null;
      }
      const prevLeader = lastLeaderRef.current;
      const newLeader = state.highestBidderId || null;
      const bidCountNow = state.bidHistory?.length || 0;
      if (bidCountNow > lastBidCountRef.current) {
        lastBidCountRef.current = bidCountNow;
        if (prevLeader === teamId && newLeader && newLeader !== teamId) {
          playOutbidAlert();
        } else if (newLeader !== teamId) {
          playTone(620, 0.08, 'triangle', 0.08);
          setTimeout(() => playTone(880, 0.09, 'triangle', 0.06), 55);
        }
      }
      lastLeaderRef.current = newLeader;
    }
    if (state.phase === 'LOT_RESULT' && state.lastLotOutcome) {
      const outKey = `${state.round}-${state.lotNumber}-${state.lastLotOutcome.status}`;
      if (lastOutcomeKeyRef.current !== outKey) {
        lastOutcomeKeyRef.current = outKey;
        if (state.lastLotOutcome.status === 'SOLD') playSoldSequence();
        else {
          triggerHaptic([35]);
          playTone(280, 0.14, 'sawtooth', 0.05);
          setTimeout(() => playTone(210, 0.22, 'sawtooth', 0.05), 120);
        }
      }
    }
    if (state.phase === 'ANALYZED' && state.analysis?.standings?.some((s) => s.isWinner)) {
      triggerHaptic([40, 80, 60]);
      launchConfetti();
    }
  }, [state]);

  useEffect(() => {
    if (!state || state.phase !== 'AUCTION') return;
    const id = setInterval(() => {
      const nowMs = Date.now();
      setNowServerMs(nowMs);
      const activeBidDeadline = deadlinesRef.current.bidDeadline;
      if (state.timerEndsAt && activeBidDeadline && !isSyncingBid) {
        const left = Math.max(0, activeBidDeadline - nowMs);
        const ceil = Math.ceil(left / 1000);
        if (left <= 4000 && ceil > 0 && ceil <= 4 && ceil !== lastBeepSecRef.current) {
          lastBeepSecRef.current = ceil;
          const intensity = ceil === 1 ? 1.2 : ceil === 2 ? 1.05 : 0.88;
          playHeartbeat(intensity);
        }
      }
    }, 80);
    return () => clearInterval(id);
  }, [state?.phase, state?.timerEndsAt, state?.idleEndsAt, state?.bidCount, isSyncingBid]);

  function launchConfetti() {
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * -canvas.height,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
      vy: 2.5 + Math.random() * 3.5, vx: -1.5 + Math.random() * 3, rot: Math.random() * 360,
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
      if (++frames < 210) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(step);
  }

  async function handleCreate(e) {
    e.preventDefault();
    const res = await apiPost('/create', { hostName });
    if (!res.ok) return setLandingErr(res.error);
    versionRef.current = 0;
    applyNewState(res.state, res.teamId, true);
  }

  async function handleJoin(e) {
    e.preventDefault();
    const res = await apiPost('/join', { roomId: joinRoomId, password: joinPin, teamName: joinName, spectate: spectateMode });
    if (!res.ok) return setLandingErr(res.error);
    versionRef.current = 0;
    applyNewState(res.state, res.teamId, true);
  }

  async function placeInstantBid(amount, stepIncrement = 0) {
    if (!state?.currentPlayer || mutatingRef.current) return;
    const me = state.teams.find((t) => t.id === teamId);
    if (!me || state.phase !== 'AUCTION') return;

    const val = Math.floor(Number(amount));
    if (state.highestBidderId === me.id) return;
    if (val > me.maxBidAllowed) {
      const rem = Math.max(0, 12 - me.squadCount - 1);
      setBidErr(`Cannot buy! Max bid limit reached (${formatINR(me.maxBidAllowed)}) — reserve ₹300 × ${rem} slots.`);
      setTimeout(() => setBidErr(''), 3500);
      return;
    }

    const bidPlayerId = state.currentPlayer.id;
    const actionId = `${me.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setBidErr('');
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
        applyNewState(res.state, null, false);
      }
      if (!res.ok) {
        setBidErr(res.error);
        setTimeout(() => setBidErr(''), 2800);
      }
    } finally {
      mutatingRef.current = false;
      setIsSyncingBid(false);
    }
  }

  async function handleSkip() {
    if (!state?.currentPlayer || mutatingRef.current || state.phase !== 'AUCTION') return;
    const me = state.teams.find((t) => t.id === teamId);
    if (!me || state.highestBidderId === me.id || me.skippedCurrent) return;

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
    if (roomId && teamId) {
      try {
        await apiPost('/leave', { roomId, teamId });
      } catch {}
    }
    clearSavedGame();
    versionRef.current = 0;
    setRolesDraft({ captainId: '', wicketkeeperId: '', impactPlayerId: '' });
    setState(null);
    setRoomId(null);
    setTeamId(null);
  }

  async function handleLockRoles() {
    const res = await apiPost('/roles/submit', { roomId, teamId, ...rolesDraft });
    if (!res.ok) {
      setRoleErr(res.error);
      setTimeout(() => setRoleErr(''), 3500);
    } else applyNewState(res.state, null, true);
  }

  async function handleAnalyze() {
    const res = await apiPost('/analyze', { roomId, teamId });
    if (!res.ok) {
      setRoleErr(res.error);
      setTimeout(() => setRoleErr(''), 3500);
    } else applyNewState(res.state, null, true);
  }

  if (!state) {
    return (
      <div className="ag-root">
        <div className="ag-landing">
          <header className="ag-hero">
            <div className="ag-hero-pill">LIVE MULTIPLAYER • PRIME ERA EDITION</div>
            <h1>IPL PRIME <span className="ag-gold-text">AUCTION</span></h1>
            <p className="ag-muted">
              2 to 10 managers. <strong>₹50,000</strong> purse. <strong>12-player</strong> squads (4 Overseas max).
              Dynamic lot sizes (40–150 players) with live player stats.
            </p>
          </header>

          <div className="ag-auth-grid">
            <article className="ag-card ag-auth-card">
              <div className="ag-tag">HOST A TABLE</div>
              <h2>Create Auction Room</h2>
              <p className="ag-muted">Generates a random 4-digit Room ID and 4-digit Password for your friends.</p>
              <form className="ag-stack" onSubmit={handleCreate}>
                <div>
                  <label className="ag-label" htmlFor="agHost">Your Team / Manager Name</label>
                  <input id="agHost" maxLength={22} value={hostName} onChange={(e) => setHostName(e.target.value)} placeholder="e.g. Mumbai Mavericks" required />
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
                  <label className="ag-label" htmlFor="agTeam">Your Team / Manager Name</label>
                  <input
                    id="agTeam"
                    maxLength={22}
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    placeholder={spectateMode ? 'Optional in Spectate mode' : 'e.g. Royal Challengers'}
                    required={!spectateMode}
                  />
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
            <div className="ag-rule-chip"><strong>30s / 10s</strong><span>Idle / Bid Clock</span></div>
            <div className="ag-rule-chip"><strong>2 Rounds</strong><span>Unsold Comeback</span></div>
            <div className="ag-rule-chip"><strong>11 Metrics</strong><span>Skill + L/R Balance</span></div>
          </section>
        </div>
        <div className="ag-bottom-left">
          <span className="ag-version-pill">{APP_VERSION}</span>
        </div>
      </div>
    );
  }

  const isSpectator = Boolean(state.isSpectator) || teamId === 'SPECTATOR';
  const me = isSpectator ? null : state.teams.find((t) => t.id === teamId);
  const inspected = state.teams.find((t) => t.id === (inspectedId || me?.id || state.teams[0]?.id)) || me || state.teams[0];
  const p = state.currentPlayer;
  const isLeader = state.highestBidderId === me?.id;
  const isSkipped = me?.skippedCurrent;
  const cannotBid = state.phase !== 'AUCTION' || !me?.eligibleForCurrent || isLeader || isSkipped || isSyncingBid;
  const bidCount = state.bidCount || 0;

  const isBidClock = Boolean(state.timerEndsAt) || isSyncingBid;
  const activeBidDeadline = deadlinesRef.current.bidDeadline || state.timerEndsAt;
  const activeIdleDeadline = deadlinesRef.current.idleDeadline || state.idleEndsAt;
  const msLeft = isSyncingBid
    ? 10000
    : state.timerEndsAt
    ? Math.max(0, activeBidDeadline - nowServerMs)
    : state.idleEndsAt
    ? Math.max(0, activeIdleDeadline - nowServerMs)
    : 30000;
  const timerPct = isBidClock
    ? Math.max(0, Math.min(100, (msLeft / 10000) * 100))
    : Math.max(0, Math.min(100, (msLeft / 30000) * 100));
  const urgent = isBidClock ? msLeft <= 3500 : msLeft <= 8000;

  const displayStats = (p && liveStatsMap[p.id]?.stats) || p?.stats;

  const baseOrCurrent = state.highestBid === null ? (p?.basePrice || 300) : state.highestBid;
  const quickButtons = [];
  if (bidCount < 4) {
    quickButtons.push({
      label: state.highestBid === null ? 'Bid Base' : '+₹100',
      val: state.highestBid === null ? baseOrCurrent : baseOrCurrent + 100,
      step: state.highestBid === null ? 0 : 100
    });
  }
  if (bidCount < 8) {
    quickButtons.push({ label: '+₹200', val: baseOrCurrent + 200, step: 200 });
  }
  if (bidCount < 12) {
    quickButtons.push({ label: '+₹500', val: baseOrCurrent + 500, step: 500 });
  }
  quickButtons.push({ label: '+₹1,000', val: baseOrCurrent + 1000, step: 1000 });

  const inAuctionView = state.phase === 'AUCTION' || state.phase === 'LOT_RESULT';
  const modalTeam = modalTeamId ? state.teams.find((t) => t.id === modalTeamId) : null;

  function summarizeLR(squad = []) {
    const lhb = squad.filter((x) => x.battingStyle === 'LHB').length;
    const rhb = squad.filter((x) => x.battingStyle === 'RHB').length;
    const lArm = squad.filter((x) => /left-arm|slow left/i.test(x.bowlingStyle || '')).length;
    const rArm = squad.filter((x) => x.bowlingStyle && x.bowlingStyle !== 'None' && !/left-arm|slow left/i.test(x.bowlingStyle)).length;
    return { lhb, rhb, lArm, rArm };
  }

  return (
    <div className={`ag-root ${inAuctionView ? 'ag-in-auction' : ''}`}>
      <canvas ref={confettiRef} className="ag-confetti" />

      <header className="ag-topbar">
        <div className="ag-topbar-group ag-topbar-brand">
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
          <div className="ag-topbar-utils-mob">
            {pingMs !== null && (
              <span className="ag-ping-chip" style={{ color: pingMs < 450 ? '#6ee7b7' : '#fbbf24' }}>
                {pingMs}ms
              </span>
            )}
            <button
              type="button"
              className={`ag-icon-btn ${isManualSyncing ? 'is-spinning' : ''}`}
              onClick={handleSoftSync}
              title="Soft Sync — Fetch latest live card immediately"
            >
              ↻
            </button>
            <button type="button" className="ag-icon-btn" onClick={() => setSoundOn((s) => !s)} title="Toggle Sound">
              {soundOn ? '🔊' : '🔇'}
            </button>
          </div>
        </div>

        <div className="ag-topbar-group ag-topbar-status">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span className="ag-round-pill">
              {state.phase === 'LOBBY' ? 'LOBBY' : state.phase === 'ROLE_SELECTION' ? 'ROLES' : state.phase === 'ANALYZED' ? 'VERDICT' : state.round === 1 ? 'ROUND 1' : 'R2 • FINAL'}
            </span>
            {reconnecting && (
              <span className="ag-pill ag-pill-disq" style={{ fontSize: '0.64rem' }}>Sync...</span>
            )}
            <span className="ag-lot-label">
              {state.phase === 'LOBBY'
                ? `${state.teams.filter((t) => !t.quit).length}/${state.rules.maxPlayers} Teams`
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
          <button
            type="button"
            className={`ag-sync-pill ${isManualSyncing ? 'is-spinning' : ''}`}
            onClick={handleSoftSync}
            title="Soft Sync — Snap straight to latest live auction card"
          >
            <span className="ag-sync-icon">↻</span> Live Sync
          </button>
          <button type="button" className="ag-icon-btn" onClick={() => setSoundOn((s) => !s)} title="Toggle Sound">
            {soundOn ? '🔊' : '🔇'}
          </button>
        </div>
      </header>

      {(state.phase === 'AUCTION' || state.phase === 'LOT_RESULT') && (
        <nav className="ag-mob-tabs">
          <button type="button" className={`ag-mob-tab ${mobTab === 'stage' ? 'active' : ''}`} onClick={() => setMobTab('stage')}>Auction Stage</button>
          <button type="button" className={`ag-mob-tab ${mobTab === 'teams' ? 'active' : ''}`} onClick={() => setMobTab('teams')}>All Purses &amp; Squads</button>
          <button type="button" className={`ag-mob-tab ${mobTab === 'mysquad' ? 'active' : ''}`} onClick={() => setMobTab('mysquad')}>My Squad ({me?.squadCount || 0}/12)</button>
        </nav>
      )}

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
                  <div key={t.id} className="ag-slot">
                    <AvatarIcon color={t.theme.color} isHost={t.isHost} />
                    <div>
                      <div style={{ fontWeight: 700 }}>{t.name} {t.id === teamId ? '(You)' : ''}</div>
                      <div className="ag-muted-xs">{t.isHost ? 'Room Host' : 'Manager'} • Online</div>
                    </div>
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

      {(state.phase === 'AUCTION' || state.phase === 'LOT_RESULT') && p && (
        <section className="ag-auction-grid">
          <aside className="ag-rail">
            <div className="ag-rail-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>Live Franchises &amp; Purses</h3>
              <span className="ag-muted-xs">Tap any team to inspect</span>
            </div>

            <div className="ag-teams-strip">
              {state.teams.map((t) => {
                const leading = state.highestBidderId === t.id;
                return (
                  <div
                    key={t.id}
                    className={`ag-team-tile ${leading ? 'is-leading' : ''} ${t.skippedCurrent ? 'is-skipped' : ''} ${inspected?.id === t.id ? 'is-inspected' : ''}`}
                    onClick={() => {
                      setInspectedId(t.id);
                      if (window.innerWidth <= 1024) setModalTeamId(t.id);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                      <AvatarIcon color={t.theme.color} isHost={t.isHost} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {t.name} {t.id === teamId ? '★' : ''}
                        </div>
                        <div className="ag-muted-xs">{t.quit ? 'QUIT' : `${t.squadCount}/12 • OS ${t.overseasCount}/4`}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontFamily: 'ui-monospace, monospace', fontWeight: 700, fontSize: '0.82rem', color: '#6ee7b7' }}>{formatINR(t.purse)}</div>
                      {t.quit ? (
                        <span className="ag-skip-badge">LEFT</span>
                      ) : t.skippedCurrent ? (
                        <span className="ag-skip-badge">
                          {p.isOverseas && t.overseasCount >= 4 ? '❌ OS FULL' : '❌ SKIP'}
                        </span>
                      ) : t.currentLotBid ? (
                        <span className={`ag-bubble ${leading ? 'is-leading' : ''}`}>{formatINR(t.currentLotBid)}</span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>

            {inspected && (
              <div className="ag-card ag-inspector">
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                  <strong>{inspected.name}</strong>
                  <span className="ag-muted-xs">{inspected.squadCount}/12 • {formatINR(inspected.purse)} left</span>
                </div>
                {inspected.squad.length > 0 && (() => {
                  const s = summarizeLR(inspected.squad);
                  return (
                    <div className="ag-lr-summary">
                      <span className="ag-lr-chip">LHB: {s.lhb} • RHB: {s.rhb}</span>
                      <span className="ag-lr-chip">L-Arm: {s.lArm} • R-Arm: {s.rArm}</span>
                    </div>
                  );
                })()}
                <div className="ag-inspector-list">
                  {inspected.squad.length === 0 ? (
                    <span className="ag-muted-xs">No players drafted yet.</span>
                  ) : (
                    inspected.squad.map((sp) => (
                      <div key={sp.id} className="ag-squad-row">
                        <span className="ag-squad-name-wrap">
                          <PlayerRoleIcons player={sp} />
                          <span className="ag-squad-name-txt">{sp.name}</span>
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                          <strong style={{ color: '#fbbf24', fontFamily: 'ui-monospace, monospace' }}>{formatINR(sp.boughtPrice)}</strong>
                          <button type="button" className="ag-plus-btn" title={`View ${sp.name} stats`} onClick={() => setInspectedPlayer(sp)}>+</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </aside>

          <main className="ag-stage">
              <div className="ag-card ag-game-card">
                {state.phase === 'LOT_RESULT' && state.lastLotOutcome && (
                  <div className="ag-overlay">
                    {state.lastLotOutcome.status === 'SOLD' && <WoodMalletSvg />}
                    <div className={`ag-stamp ${state.lastLotOutcome.status === 'SOLD' ? 'sold' : 'unsold'}`}>
                      {state.lastLotOutcome.status === 'SOLD' ? 'SOLD!' : 'UNSOLD'}
                    </div>
                    <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                      {state.lastLotOutcome.status === 'SOLD'
                        ? `${state.lastLotOutcome.player.name} → ${state.lastLotOutcome.winnerTeamName} for ${formatINR(state.lastLotOutcome.price)}`
                        : `${state.lastLotOutcome.player.name} • ${state.lastLotOutcome.reason}`}
                    </div>
                  </div>
                )}

                <div className="ag-card-face">
                  <div className="ag-spotlight" />
                  <div className="ag-card-top">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="ag-pill ag-pill-era">{p.era}</span>
                      <span className={`ag-pill ${p.isOverseas ? 'ag-pill-os' : 'ag-pill-ind'}`}>
                        {p.isOverseas ? `✈️ OVERSEAS (${p.country})` : 'INDIAN'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {p.roleTag && <span className="ag-pill ag-pill-pos">{p.roleTag}</span>}
                      {p.specialtyTag && <span className="ag-pill ag-pill-spec">{p.specialtyTag}</span>}
                      <span className="ag-pill ag-pill-role">{p.role}</span>
                    </div>
                  </div>

                  <div className="ag-centerpiece">
                    <div className="ag-portrait">
                      <img key={p.id} src={`/api/auction/player-image/${encodeURIComponent(p.id)}?v=5`} alt={p.name} />
                    </div>
                    <div className="ag-player-meta">
                      <h2 className="ag-player-name">{p.name}</h2>
                      <div className="ag-muted ag-player-sub">
                        {p.country} • {p.battingStyle}{p.bowlingStyle && p.bowlingStyle !== 'None' ? ` • ${p.bowlingStyle}` : ''}
                      </div>
                      {p.scoutSpotlight && (
                        <div className="ag-mob-spotlight">
                          <span>🏆 {p.scoutSpotlight.headlineRecord}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="ag-stats-grid">
                    <div className="ag-stat-box"><span>MAT</span><strong>{displayStats?.matches || '-'}</strong></div>
                    <div className="ag-stat-box"><span>RUNS</span><strong>{displayStats?.runs || '-'}</strong></div>
                    <div className="ag-stat-box"><span>SR</span><strong>{displayStats?.strikeRate ? Number(displayStats.strikeRate).toFixed(1) : '-'}</strong></div>
                    <div className="ag-stat-box"><span>AVG</span><strong>{displayStats?.average ? Number(displayStats.average).toFixed(1) : '-'}</strong></div>
                    <div className="ag-stat-box"><span>WKTS</span><strong>{displayStats?.wickets || '-'}</strong></div>
                    <div className="ag-stat-box"><span>ECON</span><strong>{displayStats?.economy ? Number(displayStats.economy).toFixed(2) : '-'}</strong></div>
                  </div>
                </div>

                <div className="ag-bidding-box">
                  <div className="ag-bid-figures">
                    <div>
                      <span className="ag-muted-xs" style={{ display: 'block' }}>BASE PRICE</span>
                      <strong className="ag-bid-base-val">{formatINR(p.basePrice)}</strong>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="ag-muted-xs" style={{ display: 'block' }}>HIGHEST BID</span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 6 }}>
                        <strong className="ag-bid-high-val">
                          {state.highestBid !== null ? formatINR(state.highestBid) : 'No Bids Yet'}
                        </strong>
                        {state.highestBidderName && (
                          <span className="ag-leader-badge" style={{ background: state.teams.find((t) => t.id === state.highestBidderId)?.theme.color, color: '#090d16' }}>
                            {state.highestBidderName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: 6 }}>
                    <span className="ag-muted">
                      {isSyncingBid
                        ? 'Locking bid...'
                        : isBidClock
                        ? (msLeft === 0 ? 'Settling lot...' : 'Going once, going twice...')
                        : 'Waiting for opening bid'}
                    </span>
                    <strong style={{ fontFamily: 'ui-monospace, monospace', color: urgent ? '#f87171' : '#fbbf24' }}>
                      {isBidClock ? `${(msLeft / 1000).toFixed(1)}s` : formatClock(msLeft)}
                    </strong>
                  </div>
                  <div className="ag-timer-track">
                    <div className={`ag-timer-fill ${urgent ? 'urgent' : ''}`} style={{ width: `${timerPct}%` }} />
                  </div>
                </div>

                {isSpectator ? (
                  <div className="ag-spectator-banner">
                    <span>👁 <strong>Spectator View</strong> • Bids: <strong style={{ color: '#fbbf24' }}>{bidCount}</strong></span>
                    <span className="ag-muted-xs">Watching live table</span>
                  </div>
                ) : (
                  <div className="ag-actions-dock">
                    <div className="ag-bid-buttons-grid" style={{ gridTemplateColumns: `repeat(${quickButtons.length}, minmax(0, 1fr))` }}>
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
                      <button
                        type="button"
                        className="ag-btn ag-btn-danger-outline ag-skip-btn"
                        disabled={state.phase !== 'AUCTION' || isLeader || isSkipped}
                        onClick={handleSkip}
                      >
                        SKIP ❌
                      </button>
                      <div className="ag-bid-meta-pills">
                        <button
                          type="button"
                          className={`ag-mini-sync-btn ${isManualSyncing ? 'is-spinning' : ''}`}
                          onClick={handleSoftSync}
                          title="Soft Refresh — Show latest active player & bid immediately"
                        >
                          ↻ Sync
                        </button>
                        <span>Bids: <strong style={{ color: '#fbbf24' }}>{bidCount}</strong></span>
                        {me && <span style={{ fontFamily: 'ui-monospace, monospace' }}>Max: <strong>{formatINR(me.maxBidAllowed)}</strong></span>}
                      </div>
                    </div>

                    {bidErr && <div className="ag-error">{bidErr}</div>}
                  </div>
                )}
              </div>

              {p.scoutSpotlight && (
                <aside key={`spot-${p.id}`} className="ag-card ag-spotlight-card">
                  <div className="ag-spot-head">
                    <span className="ag-spot-kicker">✦ SCOUTING REPORT</span>
                    <span className="ag-pill ag-pill-era">{p.scoutSpotlight.eraBadge}</span>
                  </div>

                  <div className="ag-spot-record">
                    <div className="ag-spot-record-label">PEAK RECORD &amp; LEGACY</div>
                    <div className="ag-spot-record-val">🏆 {p.scoutSpotlight.headlineRecord}</div>
                  </div>

                  <div className="ag-spot-section">
                    <div className="ag-spot-label">POSITION &amp; PHASE FIT</div>
                    <div className="ag-spot-badges">
                      {p.roleTag && <span className="ag-pill ag-pill-pos">{p.roleTag}</span>}
                      {p.specialtyTag && <span className="ag-pill ag-pill-spec">{p.specialtyTag}</span>}
                    </div>
                    <p className="ag-spot-text">{p.scoutSpotlight.phaseFit}</p>
                  </div>

                  <div className="ag-spot-section">
                    <div className="ag-spot-label">TACTICAL ANGLES &amp; VARIATION</div>
                    <div className="ag-spot-vars">
                      {(p.scoutSpotlight.variationTags || []).map((tag) => (
                        <span key={tag} className="ag-spot-var-chip">{tag}</span>
                      ))}
                    </div>
                  </div>

                  {p.scoutSpotlight.interestingFact && (
                    <div className="ag-spot-fact">
                      <div className="ag-spot-label">💡 IPL FACT &amp; TRIVIA</div>
                      <p className="ag-spot-fact-text">{p.scoutSpotlight.interestingFact}</p>
                    </div>
                  )}

                  <div className="ag-spot-footer">
                    <div className="ag-spot-label">CAREER MILESTONE</div>
                    <div className="ag-spot-career">{p.scoutSpotlight.careerLine}</div>
                  </div>
                </aside>
              )}
            </main>
        </section>
      )}

      {state.phase === 'ROLE_SELECTION' && (
        <section className="ag-center-panel">
          <div className="ag-card" style={{ padding: 24 }}>
            <div className="ag-tag ag-tag-cyan">AUCTION COMPLETE</div>
            <h2 style={{ margin: '4px 0 8px' }}>Select Captain, Wicketkeeper &amp; Impact Player</h2>
            <p className="ag-muted">Manually choose your Captain, Wicketkeeper, and Impact Player below, lock them in, and then click <strong>Analyze</strong>!</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {state.teams.map((t) => (
                <span key={t.id} className={`ag-pill ${t.disqualified ? 'ag-pill-disq' : t.roles.confirmed ? 'ag-pill-role' : 'ag-pill-era'}`}>
                  {t.theme.badge}: {t.quit ? 'QUIT' : t.disqualified ? 'DISQUALIFIED' : t.roles.confirmed ? '✓ Locked' : 'Choosing...'}
                </span>
              ))}
            </div>

            {isSpectator ? (
              <div style={{ textAlign: 'center', color: '#7dd3fc', padding: '18px 0', fontWeight: 600 }}>
                👁 Spectating — Managers are locking in Captain, Wicketkeeper &amp; Impact Player...
              </div>
            ) : me?.disqualified || (me?.squadCount || 0) < 12 ? (
              <div className="ag-error" style={{ margin: '18px 0' }}>
                Your team drafted {me?.squadCount || 0}/12 players and is disqualified (full 12-player squad required — role selection locked).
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
                    <select value={rolesDraft[key]} onChange={(e) => setRolesDraft((r) => ({ ...r, [key]: e.target.value }))}>
                      <option value="">-- Choose {label.split(' ')[0]} --</option>
                      {me.squad.map((sp) => (
                        <option key={sp.id} value={sp.id}>{sp.isOverseas ? '✈️ ' : ''}{sp.name} ({sp.role} • {sp.country})</option>
                      ))}
                    </select>
                    <div className="ag-muted-xs" style={{ marginTop: 6 }}>{hint}</div>
                  </div>
                ))}
              </div>
            ) : null}

            {!isSpectator && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', padding: 16, borderRadius: 14, background: 'rgba(245, 158, 11, 0.06)', border: '1px dashed rgba(245, 158, 11, 0.35)' }}>
                {!me?.disqualified && (me?.squadCount || 0) >= 12 && (
                  <button type="button" className="ag-btn ag-btn-cyan" onClick={handleLockRoles}>Lock In My Roles</button>
                )}
                <button
                  type="button"
                  className="ag-btn ag-btn-gold ag-btn-xl"
                  disabled={state.teams.some((t) => !t.quit && !t.disqualified && t.squadCount >= 12 && !t.roles.confirmed)}
                  onClick={handleAnalyze}
                >
                  ⚡ ANALYZE ALL TEAMS &amp; DECLARE WINNER
                </button>
              </div>
            )}
            {roleErr && <div className="ag-error" style={{ marginTop: 10 }}>{roleErr}</div>}
          </div>
        </section>
      )}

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
          const posRank = { 'Top Order': 1, 'Middle Order': 2, 'Lower Order': 3 };
          const impId = roles?.impactPlayerId || '';
          const playingXI = squad
            .filter((x) => x.id !== impId)
            .sort((a, b) => (posRank[a.battingPosition] || 2) - (posRank[b.battingPosition] || 2));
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
          if (mostExpensive) lines.push('', `💎 Top Buy: ${mostExpensive.player.name} — ${formatINR(mostExpensive.player.boughtPrice)} (${mostExpensive.team.name})`);
          if (bestValue) lines.push(`🎯 Best Value: ${bestValue.player.name} — ${formatINR(bestValue.player.boughtPrice)} (${bestValue.team.name})`);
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
                  <div className="ag-verdict-hero-actions">
                    <div className="ag-verdict-score-pill">
                      Total Score: {winner.totalScore} / {maxScore} • Avg Rating: {winner.averageScore} / 100
                    </div>
                    {state.expiresAt && (
                      <div className="ag-verdict-score-pill" style={{ background: 'rgba(15, 23, 42, 0.78)', borderColor: 'rgba(148, 163, 184, 0.3)', color: '#cbd5e1' }}>
                        Auto-clears in {formatClock(Math.max(0, (deadlinesRef.current.expiresDeadline || state.expiresAt) - nowServerMs))}
                      </div>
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
                    <div className="ag-verdict-score-pill" style={{ background: 'rgba(15, 23, 42, 0.78)', borderColor: 'rgba(148, 163, 184, 0.3)', color: '#cbd5e1', marginTop: 8 }}>
                      Auto-clears in {formatClock(Math.max(0, (deadlinesRef.current.expiresDeadline || state.expiresAt) - nowServerMs))}
                    </div>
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
                      src={`/api/auction/player-image/${encodeURIComponent(aw.player.id)}?v=5`}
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
                          {t.isWinner && <span className="ag-pill ag-pill-era" style={{ marginLeft: 8 }}>CHAMPION</span>}
                          {t.disqualified && <span className="ag-pill ag-pill-disq" style={{ marginLeft: 8 }}>DISQUALIFIED</span>}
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
                        </div>
                      </div>

                      <div className="ag-metrics-grid">
                        {state.analysis.criteriaLabels.map(({ key, label }) => {
                          const val = t.scores[key] ?? 0;
                          const barCol = val >= 85 ? '#10b981' : val >= 70 ? '#fbbf24' : '#ef4444';
                          return (
                            <div key={key} className="ag-metric-box">
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94a3b8' }}>
                                <span>{label}</span>
                                <strong style={{ color: '#f8fafc' }}>{val}</strong>
                              </div>
                              <div className="ag-bar"><div className="ag-bar-fill" style={{ width: `${val}%`, background: barCol }} /></div>
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                        <div className="ag-muted-xs">{t.verdict}</div>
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

                      {!t.isWinner && t.postMortem && (
                        <div className="ag-postmortem-box">
                          <div className="ag-postmortem-row is-good">
                            <span className="ag-pm-badge">WHAT WENT RIGHT</span>
                            <span>{t.postMortem.wentRight}</span>
                          </div>
                          <div className="ag-postmortem-row is-loss">
                            <span className="ag-pm-badge">
                              {t.disqualified ? 'DISQUALIFIED' : `MISSED #1 BY ${t.postMortem.pointsBehind} PTS`}
                            </span>
                            <span>{t.postMortem.whyLost}</span>
                          </div>
                        </div>
                      )}

                      {isExpanded && squadList.length > 0 && (
                        <div className="ag-xi-panel">
                          <div className="ag-xi-grid">
                            {playingXI.map((pl, idx) => {
                              const isC = fullTeam?.roles?.captainId === pl.id;
                              const isWK = fullTeam?.roles?.wicketkeeperId === pl.id;
                              return (
                                <button
                                  key={pl.id}
                                  type="button"
                                  className="ag-xi-chip"
                                  onClick={() => setInspectedPlayer(pl)}
                                >
                                  <span className="ag-xi-slot">{idx + 1}</span>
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
          </section>
        );
      })()}

      <div className="ag-bottom-bar">
        <div className="ag-bottom-left">
          <button type="button" className="ag-quit-fab" onClick={() => setShowQuitModal(true)}>
            ✕ Quit
          </button>
          <span className="ag-version-pill">{APP_VERSION}</span>
        </div>
        {inAuctionView && (me || state.teams[0]) && (
          <button
            type="button"
            className="ag-mob-squad-fab"
            onClick={() => setModalTeamId(me?.id || state.teams[0]?.id)}
          >
            {me ? `Squads (${me.squadCount}/12) +` : 'View Squads +'}
          </button>
        )}
      </div>

      {showQuitModal && (
        <div className="ag-modal-bg" onClick={() => setShowQuitModal(false)}>
          <div className="ag-card" style={{ maxWidth: 380, width: '100%', padding: 22, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px' }}>Are you sure you want to quit?</h3>
            <p className="ag-muted" style={{ marginBottom: 18 }}>If you exit now, you will leave the active auction room and return to the Create / Join screen.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="ag-btn ag-btn-cyan-outline" style={{ flex: 1 }} onClick={() => setShowQuitModal(false)}>
                No, Stay
              </button>
              <button type="button" className="ag-btn ag-btn-danger-outline" style={{ flex: 1 }} onClick={handleConfirmQuit}>
                Yes, Quit
              </button>
            </div>
          </div>
        </div>
      )}

      {modalTeam && (
        <div className="ag-modal-bg" onClick={() => setModalTeamId(null)}>
          <div className="ag-card ag-team-sheet" style={{ maxWidth: 500, width: '100%', maxHeight: '82vh', padding: 18, overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div className="ag-modal-team-tabs">
              {state.teams.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`ag-modal-team-tab ${t.id === modalTeam.id ? 'active' : ''}`}
                  onClick={() => setModalTeamId(t.id)}
                >
                  {t.name}{t.id === teamId ? ' ★' : ''} ({t.squadCount})
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div>
                <h3 style={{ margin: 0 }}>{modalTeam.name}</h3>
                <span className="ag-muted-xs">{modalTeam.squadCount}/12 • OS {modalTeam.overseasCount}/4 • {formatINR(modalTeam.purse)} left</span>
              </div>
              <button type="button" className="ag-icon-btn" onClick={() => setModalTeamId(null)}>✕</button>
            </div>
            {modalTeam.squad.length > 0 && (() => {
              const s = summarizeLR(modalTeam.squad);
              return (
                <div className="ag-lr-summary" style={{ marginBottom: 10 }}>
                  <span className="ag-lr-chip">LHB: {s.lhb} • RHB: {s.rhb}</span>
                  <span className="ag-lr-chip">L-Arm: {s.lArm} • R-Arm: {s.rArm}</span>
                </div>
              );
            })()}
            {modalTeam.squad.length === 0 ? (
              <p className="ag-muted">No players bought yet.</p>
            ) : (
              modalTeam.squad.map((sp) => (
                <div key={sp.id} className="ag-squad-row" style={{ marginBottom: 6 }}>
                  <span className="ag-squad-name-wrap">
                    <PlayerRoleIcons player={sp} />
                    <span className="ag-squad-name-txt">{sp.name}</span>
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ color: '#fbbf24' }}>{formatINR(sp.boughtPrice)}</strong>
                    <button type="button" className="ag-plus-btn" onClick={() => setInspectedPlayer(sp)}>+</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {inspectedPlayer && (() => {
        const st = liveStatsMap[inspectedPlayer.id]?.stats || inspectedPlayer.stats;
        const batLabel = inspectedPlayer.battingStyle === 'LHB' ? 'Left-Hand Bat (LHB)' : 'Right-Hand Bat (RHB)';
        const bowlLabel = inspectedPlayer.bowlingStyle && inspectedPlayer.bowlingStyle !== 'None' ? inspectedPlayer.bowlingStyle : 'Non-Bowler';
        return (
          <div className="ag-modal-bg" style={{ zIndex: 95 }} onClick={() => setInspectedPlayer(null)}>
            <div className="ag-card ag-mini-card" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="ag-pill ag-pill-era">{inspectedPlayer.era}</span>
                  <span className={`ag-pill ${inspectedPlayer.isOverseas ? 'ag-pill-os' : 'ag-pill-ind'}`}>
                    {inspectedPlayer.isOverseas ? `✈️ OS (${inspectedPlayer.country})` : 'INDIAN'}
                  </span>
                </div>
                <button type="button" className="ag-icon-btn" onClick={() => setInspectedPlayer(null)}>✕</button>
              </div>
              <div className="ag-mini-face">
                <div className="ag-spotlight" />
                <div className="ag-mini-hero">
                  <div className="ag-mini-portrait">
                    <img key={inspectedPlayer.id} src={`/api/auction/player-image/${encodeURIComponent(inspectedPlayer.id)}?v=5`} alt={inspectedPlayer.name} />
                  </div>
                  <div className="ag-mini-info">
                    <h2 className="ag-mini-name">{inspectedPlayer.name}</h2>
                    <div className="ag-muted" style={{ fontSize: '0.82rem' }}>{inspectedPlayer.role} • {inspectedPlayer.country}</div>
                    {inspectedPlayer.boughtPrice ? (
                      <span className="ag-mini-price">Drafted {formatINR(inspectedPlayer.boughtPrice)}</span>
                    ) : null}
                  </div>
                </div>
                <div className="ag-mini-styles">
                  <span className="ag-mini-style-chip" style={{ color: '#fde68a' }}>{batLabel}</span>
                  <span className="ag-mini-style-chip" style={{ color: '#7dd3fc' }}>{bowlLabel}</span>
                </div>
                <div className="ag-stats-grid ag-mini-stats">
                  <div className="ag-stat-box"><span>MAT</span><strong>{st?.matches || '-'}</strong></div>
                  <div className="ag-stat-box"><span>RUNS</span><strong>{st?.runs || '-'}</strong></div>
                  <div className="ag-stat-box"><span>SR</span><strong>{st?.strikeRate ? Number(st.strikeRate).toFixed(1) : '-'}</strong></div>
                  <div className="ag-stat-box"><span>AVG</span><strong>{st?.average ? Number(st.average).toFixed(1) : '-'}</strong></div>
                  <div className="ag-stat-box"><span>WKTS</span><strong>{st?.wickets || '-'}</strong></div>
                  <div className="ag-stat-box"><span>ECON</span><strong>{st?.economy ? Number(st.economy).toFixed(2) : '-'}</strong></div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default function AuctionGame() {
  return (
    <AuctionErrorBoundary>
      <AuctionGameInner />
    </AuctionErrorBoundary>
  );
}
