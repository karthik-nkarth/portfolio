import { memo, useMemo, useState } from 'react';

const W = 1600;
const H = 820;
const CX = 800;
const CY = 585;
const RX_IN = 560;
const RY_IN = 385;
const RX_OUT = 755;
const RY_OUT = 495;

function pt(rx, ry, deg) {
  const rad = (deg * Math.PI) / 180;
  return [CX + rx * Math.cos(rad), CY + ry * Math.sin(rad)];
}

function wedgePath(a1, a2) {
  const [ox1, oy1] = pt(RX_OUT, RY_OUT, a1);
  const [ox2, oy2] = pt(RX_OUT, RY_OUT, a2);
  const [ix2, iy2] = pt(RX_IN, RY_IN, a2);
  const [ix1, iy1] = pt(RX_IN, RY_IN, a1);
  const large = Math.abs(a2 - a1) > 180 ? 1 : 0;
  return `M ${ox1.toFixed(1)} ${oy1.toFixed(1)} A ${RX_OUT} ${RY_OUT} 0 ${large} 1 ${ox2.toFixed(1)} ${oy2.toFixed(1)} L ${ix2.toFixed(1)} ${iy2.toFixed(1)} A ${RX_IN} ${RY_IN} 0 ${large} 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z`;
}

function formatCompactINR(n) {
  const v = Number(n || 0);
  if (v >= 1000) {
    const k = Math.round(v / 100) / 10;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `₹${v}`;
}

export const HorseshoeArenaBackdrop = memo(function HorseshoeArenaBackdrop({
  teams,
  myTeamId,
  highestBidderId,
  selectedTeamId,
  isOverseasLot,
  onSelectTeam
}) {
  const [hoveredId, setHoveredId] = useState(null);

  const layout = useMemo(() => {
    const active = teams.filter((t) => !t.quit);
    const n = active.length;
    if (n === 0) return [];
    const totalSpan = n === 1 ? 48 : n === 2 ? 84 : Math.min(228, n * 30);
    const startDeg = 270 - totalSpan / 2;
    const stepDeg = totalSpan / n;

    return active.map((t, i) => {
      const gap = n === 1 ? 0 : 0.55;
      const a1 = startDeg + i * stepDeg + gap;
      const a2 = startDeg + (i + 1) * stepDeg - gap;
      const mid = (a1 + a2) / 2;
      const rad = (mid * Math.PI) / 180;
      const [chX, chY] = pt(RX_OUT + 28, RY_OUT + 26, mid);
      const normalAngle = (Math.atan2(Math.sin(rad) / RY_OUT, Math.cos(rad) / RX_OUT) * 180) / Math.PI;
      const chairRot = normalAngle + 90;
      const [mX, mY] = pt((RX_IN + RX_OUT) / 2, (RY_IN + RY_OUT) / 2, mid);
      const [pX, pY] = pt(RX_OUT + 70, RY_OUT + 62, mid);

      return {
        team: t,
        d: wedgePath(a1, a2),
        chX,
        chY,
        chairRot,
        labelLeftPct: (mX / W) * 100,
        labelTopPct: (mY / H) * 100,
        paddleLeftPct: (pX / W) * 100,
        paddleTopPct: (pY / H) * 100,
        paddleTilt: Math.max(-14, Math.min(14, (mid - 270) * 0.14))
      };
    });
  }, [teams]);

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="ag-horseshoe-svg" aria-hidden="true">
        <defs>
          <radialGradient id="agStageGlow" cx="50%" cy="60%" r="52%">
            <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#060b16" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="agLeadWedge" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="agDarkWedge" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1b2640" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="agSkipWedge" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#261724" />
            <stop offset="100%" stopColor="#11131f" />
          </linearGradient>
        </defs>
        <ellipse cx={CX} cy={CY - 35} rx="650" ry="370" fill="url(#agStageGlow)" />
        {layout.map(({ team, d, chX, chY, chairRot }) => {
          const isLead = team.id === highestBidderId;
          const isSel = team.id === selectedTeamId || team.id === hoveredId;
          const fillUrl = isLead
            ? 'url(#agLeadWedge)'
            : team.skippedCurrent
            ? 'url(#agSkipWedge)'
            : 'url(#agDarkWedge)';
          const stroke = isSel
            ? '#38bdf8'
            : isLead
            ? '#fef08a'
            : team.skippedCurrent
            ? 'rgba(239, 68, 68, 0.45)'
            : '#334155';
          const strokeWidth = isSel ? 3.2 : isLead ? 2.8 : 1.8;

          return (
            <g key={team.id}>
              <g
                transform={`translate(${chX.toFixed(1)}, ${chY.toFixed(1)}) rotate(${chairRot.toFixed(1)}) scale(1.25)`}
                opacity={team.skippedCurrent ? '0.52' : '0.96'}
              >
                <rect x="-24" y="-14" width="48" height="16" rx="7" fill="#182238" stroke="#334155" strokeWidth="1.4" />
                <rect x="-28" y="-4" width="8" height="16" rx="3.5" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                <rect x="20" y="-4" width="8" height="16" rx="3.5" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                <rect x="-20" y="0" width="40" height="16" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1.2" />
              </g>
              <path
                d={d}
                fill={fillUrl}
                stroke={stroke}
                strokeWidth={strokeWidth}
                style={{ cursor: 'pointer', opacity: team.skippedCurrent && !isLead ? 0.72 : 1 }}
                onMouseEnter={() => setHoveredId(team.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectTeam(team.id)}
              />
            </g>
          );
        })}
      </svg>

      {/* Multi-line wrapped team labels centered over every curved wedge */}
      <div className="ag-wedge-labels-layer">
        {layout.map(({ team, labelLeftPct, labelTopPct }) => {
          const isLead = team.id === highestBidderId;
          const isMe = team.id === myTeamId;
          return (
            <button
              key={team.id}
              type="button"
              className={`ag-wedge-label-btn ${isLead ? 'is-lead' : ''} ${team.skippedCurrent ? 'is-skip' : ''}`}
              style={{ left: `${labelLeftPct.toFixed(2)}%`, top: `${labelTopPct.toFixed(2)}%` }}
              title={`${team.name}${isMe ? ' (You)' : ''} • ₹${Number(team.purse || 0).toLocaleString('en-IN')} • ${team.squadCount}/12 • OS ${team.overseasCount}/4`}
              onMouseEnter={() => setHoveredId(team.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectTeam(team.id)}
            >
              <div className="ag-wedge-meta">
                <span className="ag-wedge-dot" style={{ background: team.theme?.color || '#38bdf8' }} />
                <span className="ag-wedge-purse">{formatCompactINR(team.purse)}</span>
                <span className="ag-wedge-count">{team.squadCount}/12</span>
              </div>
              <div className="ag-wedge-name">
                {team.name}{isMe ? ' ★' : ''}
              </div>
              {team.skippedCurrent && !isLead && (
                <div className="ag-wedge-skip-tag">
                  {isOverseasLot && team.overseasCount >= 4 ? 'OS FULL' : 'SKIP'}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Raised Bidding Paddles popping above active bidder chairs */}
      <div className="ag-paddles-layer">
        {layout.map(({ team, paddleLeftPct, paddleTopPct, paddleTilt }) => {
          if (!team.currentLotStep) return null;
          const isLead = team.id === highestBidderId;
          return (
            <div
              key={`${team.id}-${team.currentLotBidSeq || 0}`}
              className={`ag-paddle-badge ${isLead ? 'is-lead' : 'is-old'}`}
              style={{
                left: `${paddleLeftPct.toFixed(2)}%`,
                top: `${paddleTopPct.toFixed(2)}%`,
                '--paddle-rot': `${paddleTilt.toFixed(1)}deg`
              }}
            >
              +₹{Number(team.currentLotStep).toLocaleString('en-IN')}
            </div>
          );
        })}
      </div>
    </>
  );
});

export const CollectorTriviaCard = memo(function CollectorTriviaCard({ player }) {
  const spot = player?.scoutSpotlight;
  if (!spot) return null;

  return (
    <aside className="ag-trivia-gold-card">
      <svg viewBox="0 0 24 24" className="ag-trivia-corner tl" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M2 12 C2 6 6 2 12 2" />
        <circle cx="5" cy="5" r="1.2" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="ag-trivia-corner tr" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M22 12 C22 6 18 2 12 2" />
        <circle cx="19" cy="5" r="1.2" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="ag-trivia-corner bl" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M2 12 C2 18 6 22 12 22" />
        <circle cx="5" cy="19" r="1.2" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="ag-trivia-corner br" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M22 12 C22 18 18 22 12 22" />
        <circle cx="19" cy="19" r="1.2" fill="currentColor" />
      </svg>

      <div className="ag-trivia-inner">
        <div className="ag-trivia-title">
          <span>✦</span> PLAYER TRIVIA <span>✦</span>
        </div>

        <div className="ag-trivia-box">
          <div className="ag-trivia-bar-slate">Peak Record</div>
          <div className="ag-trivia-record-body">
            <div className="ag-trivia-record-val">🏆 {spot.headlineRecord}</div>
            {spot.eraBadge && <span className="ag-trivia-era-chip">{spot.eraBadge}</span>}
          </div>
        </div>

        {spot.interestingFact && (
          <div className="ag-trivia-box is-gold">
            <div className="ag-trivia-bar-gold">Did You Know?</div>
            <p className="ag-trivia-fact-p">{spot.interestingFact}</p>
          </div>
        )}

        <div className="ag-trivia-box">
          <div className="ag-trivia-bar-slate">Career Milestone</div>
          <div className="ag-trivia-career-body">
            <div className="ag-trivia-career-line">{spot.careerLine}</div>
            {(spot.variationTags?.length || 0) > 0 && (
              <div className="ag-trivia-tags">
                {spot.variationTags.map((tag) => (
                  <span key={tag} className="ag-trivia-tag-chip">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
});

export const MobileTeamsBench = memo(function MobileTeamsBench({
  teams,
  myTeamId,
  highestBidderId,
  selectedTeamId,
  isOverseasLot,
  onSelectTeam
}) {
  const active = teams.filter((t) => !t.quit);

  return (
    <div className="ag-mob-bench">
      {active.map((t) => {
        const isLead = t.id === highestBidderId;
        const isMe = t.id === myTeamId;
        const isSel = t.id === selectedTeamId;
        return (
          <button
            key={t.id}
            type="button"
            className={`ag-mob-seat ${isLead ? 'is-lead' : ''} ${t.skippedCurrent ? 'is-skip' : ''} ${isSel ? 'is-sel' : ''}`}
            onClick={() => onSelectTeam(t.id)}
            title={`${t.name} • ${t.squadCount}/12 • ${formatCompactINR(t.purse)}`}
          >
            {t.currentLotStep ? (
              <span
                key={`${t.id}-${t.currentLotBidSeq || 0}`}
                className={`ag-mob-paddle ${isLead ? 'is-lead' : ''}`}
              >
                +₹{Number(t.currentLotStep).toLocaleString('en-IN')}
              </span>
            ) : null}
            <div className="ag-mob-seat-left">
              <span className="ag-mob-seat-dot" style={{ background: t.theme?.color || '#38bdf8' }} />
              <span className="ag-mob-seat-name">
                {t.name}{isMe ? ' ★' : ''}
              </span>
            </div>
            <div className="ag-mob-seat-right">
              <span className="ag-mob-seat-purse">{formatCompactINR(t.purse)}</span>
              {t.skippedCurrent && !isLead ? (
                <span className="ag-mob-seat-skip">{isOverseasLot && t.overseasCount >= 4 ? 'OS' : '✕'}</span>
              ) : (
                <span className="ag-mob-seat-cnt">{t.squadCount}/12</span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
});
