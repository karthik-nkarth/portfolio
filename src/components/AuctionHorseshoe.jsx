import { memo } from 'react';

function formatCompactINR(n) {
  const v = Number(n || 0);
  if (v >= 1000) {
    const k = Math.round(v / 100) / 10;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `₹${v}`;
}

export const RoundTablePodsColumn = memo(function RoundTablePodsColumn({
  teams,
  side,
  myTeamId,
  highestBidderId,
  selectedTeamId,
  isOverseasLot,
  totalActiveCount,
  onSelectTeam,
  onViewProfile
}) {
  if (!teams || teams.length === 0) return null;

  const isCompact = totalActiveCount > 8;

  return (
    <div className={`ag-pods-col is-${side} ${isCompact ? 'is-compact' : ''}`}>
      {teams.map((t) => {
        const isLead = t.id === highestBidderId;
        const isMe = t.id === myTeamId;
        const isSel = t.id === selectedTeamId;
        const isSkip = Boolean(t.skippedCurrent && !isLead);
        const isOutdated = Boolean(!t.quit && t.isOutdated);
        const teamColor = t.theme?.color || '#38bdf8';
        const bidSeq = t.currentLotBidSeq || 0;
        const showPaddle = isLead && Boolean(t.currentLotStep);

        return (
          <div key={t.id} className={`ag-pod-wrap is-${side} ${isOutdated ? 'is-outdated' : ''}`}>
            {isOutdated && (
              <span
                className={`ag-chair-ver-badge is-${side}`}
                title={`${t.name} is using an older game version - refresh needed`}
              >
                ⚠ Old ver
              </span>
            )}
            {/* Executive chair + seated person (clickable to view player profile) */}
            <button
              type="button"
              className={`ag-pod-chair-btn is-${side} ${isSkip ? 'is-skip' : ''} ${isLead ? 'is-lead' : ''}`}
              onClick={() => onViewProfile?.(t)}
              title={`View ${t.name}'s Profile`}
              aria-label={`View ${t.name}'s Profile`}
            >
              <svg
                viewBox="0 -8 76 82"
                className={`ag-pod-chair is-${side} ${isSkip ? 'is-skip' : ''} ${isLead ? 'is-lead' : ''}`}
                aria-hidden="true"
              >
              <g transform={side === 'right' ? 'translate(76, 0) scale(-1, 1)' : undefined}>
                {/* Swivel chair frame */}
                <rect x="6" y="24" width="12" height="38" rx="6" fill="#182238" stroke="#334155" strokeWidth="1.5" />
                <rect x="13" y="21" width="16" height="6" rx="3" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                <rect x="13" y="57" width="16" height="6" rx="3" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                <rect x="16" y="26" width="19" height="34" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1.2" />

                {/* Seated person torso & jersey shoulders */}
                <path
                  d="M17 42 C16 37 36 37 36 43 L37 59 C30 61 22 61 17 59 Z"
                  fill="#1e293b"
                  stroke={teamColor}
                  strokeOpacity="0.75"
                  strokeWidth="1.3"
                />
                <path d="M23 39 L26.5 45 L31 39" fill="none" stroke={teamColor} strokeOpacity="0.8" strokeWidth="1.4" strokeLinecap="round" />

                {/* Lower resting arm */}
                <path d="M32 52 Q38 54 41 51" fill="none" stroke="#1e293b" strokeWidth="4.4" strokeLinecap="round" />
                <circle cx="41.5" cy="50.5" r="2.1" fill="#eab696" />

                {/* Bidding arm + paddle (visible ONLY when holding an active bid) */}
                {showPaddle ? (
                  <g transform="translate(33, 42)">
                    <g key={`arm-${bidSeq}`} className="ag-person-arm is-lead">
                      <path d="M0 0 Q7 -13 13 -25" fill="none" stroke="#1e293b" strokeWidth="4.8" strokeLinecap="round" />
                      <path d="M0 0 Q7 -13 13 -25" fill="none" stroke={teamColor} strokeOpacity="0.65" strokeWidth="1.2" strokeLinecap="round" />
                      <circle cx="13" cy="-25" r="2.4" fill="#eab696" />
                      <line x1="13" y1="-25" x2="17" y2="-35" stroke="#d97706" strokeWidth="2.1" strokeLinecap="round" />
                      <circle
                        cx="18"
                        cy="-37"
                        r="6.2"
                        fill="#fde047"
                        stroke="#fef9c3"
                        strokeWidth="1.3"
                      />
                      <circle cx="18" cy="-37" r="2.3" fill="#b45309" fillOpacity="0.4" />
                    </g>
                  </g>
                ) : (
                  <g transform="translate(33, 42)">
                    <g className="ag-person-arm is-rest">
                      <path d="M0 0 Q6 3 9 5" fill="none" stroke="#1e293b" strokeWidth="4.4" strokeLinecap="round" />
                      <circle cx="9.5" cy="5.5" r="2.1" fill="#eab696" />
                    </g>
                  </g>
                )}

                {/* Head + neck */}
                <rect x="24" y="34" width="5" height="5" rx="2" fill="#d99f7e" />
                <circle cx="26.5" cy="30" r="7.8" fill="#eab696" stroke="#0f172a" strokeWidth="1.1" />

                {/* Regular baseball cap in team color (domed crown + front visor peak) */}
                <path
                  d="M18.3 29.8 C18.3 20.5, 34.7 20.5, 34.7 29.8 L34.7 31 Q26.5 31.8 18.3 31 Z"
                  fill={teamColor}
                  stroke="#0f172a"
                  strokeWidth="1"
                />
                <path
                  d="M22.5 22.8 Q26.5 26 26.5 30.8 M26.5 22.3 Q30 25.5 30.5 30.8"
                  fill="none"
                  stroke="#0f172a"
                  strokeOpacity="0.22"
                  strokeWidth="0.9"
                />
                {/* Classic curved cap brim/visor pointing toward the table */}
                <path
                  d="M32.8 29.4 Q42 29.2 44.5 32.3 Q37.5 33 32 31.3 Z"
                  fill={teamColor}
                />
                <path
                  d="M32.8 29.4 Q42 29.2 44.5 32.3 Q37.5 33 32 31.3 Z"
                  fill="#090d16"
                  fillOpacity="0.24"
                  stroke="#0f172a"
                  strokeWidth="0.85"
                />
                <circle cx="26.5" cy="22.1" r="1.4" fill="#f8fafc" fillOpacity="0.85" />
              </g>
            </svg>
            </button>

            {/* Small individual round circular table */}
            <button
              type="button"
              className={`ag-round-pod ${isLead ? 'is-lead' : ''} ${isSel ? 'is-sel' : ''} ${isSkip ? 'is-skip' : ''} ${isOutdated ? 'is-outdated' : ''}`}
              onClick={() => onSelectTeam(t.id)}
              title={`${t.name}${isMe ? ' (You)' : ''} • ₹${Number(t.purse || 0).toLocaleString('en-IN')} • ${t.squadCount}/12 • OS ${t.overseasCount}/4${isOutdated ? ' • ⚠ Using older version (needs refresh)' : ''}`}
            >
              {showPaddle ? (
                <span
                  key={`${t.id}-${bidSeq}`}
                  className="ag-pod-paddle is-lead"
                >
                  +₹{Number(t.currentLotStep).toLocaleString('en-IN')}
                </span>
              ) : null}

              <span className="ag-pod-inner-ring" aria-hidden="true" />
              <div className="ag-pod-top">
                <span className="ag-pod-dot" style={{ background: t.theme?.color || '#38bdf8' }} />
                <span className="ag-pod-purse">{formatCompactINR(t.purse)}</span>
              </div>
              <div className="ag-pod-name">
                {t.name}{isMe ? ' ★' : ''}
              </div>
              {t.squadCount >= 12 ? (
                <span
                  className="ag-pod-skip-pill"
                  style={{
                    background: 'rgba(16, 185, 129, 0.2)',
                    borderColor: 'rgba(52, 211, 153, 0.55)',
                    color: '#6ee7b7'
                  }}
                >
                  SQUAD FULL
                </span>
              ) : isSkip ? (
                <span className="ag-pod-skip-pill">{isOverseasLot && t.overseasCount >= 4 ? 'OS FULL' : 'SKIP'}</span>
              ) : (
                <span className="ag-pod-cnt">{t.squadCount}/12</span>
              )}
            </button>
          </div>
        );
      })}
    </div>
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
    <div className="ag-mob-bench" role="list">
      {active.map((t) => {
        const isLead = t.id === highestBidderId;
        const isMe = t.id === myTeamId;
        const isSel = t.id === selectedTeamId;
        const isSkip = Boolean(t.skippedCurrent && !isLead);
        const isOutdated = Boolean(!t.quit && t.isOutdated);
        return (
          <button
            key={t.id}
            type="button"
            className={`ag-mob-seat ${isLead ? 'is-lead' : ''} ${isSkip ? 'is-skip' : ''} ${isSel ? 'is-sel' : ''} ${isOutdated ? 'is-outdated' : ''}`}
            onClick={() => onSelectTeam(t.id)}
            aria-expanded={isSel}
          >
            <div className="ag-mob-seat-left">
              <span className="ag-mob-seat-dot" style={{ background: t.theme?.color || '#38bdf8' }} />
              <div className="ag-mob-seat-title-wrap">
                <span className="ag-mob-seat-name">
                  {t.name}{isMe ? ' (You)' : ''}
                </span>
                {isOutdated && (
                  <span
                    className="ag-mob-outdated-pill"
                    title={`${t.name} is using an older game version - refresh needed`}
                  >
                    ⚠ Old ver
                  </span>
                )}
                {t.currentLotStep ? (
                  <span
                    key={`${t.id}-${t.currentLotBidSeq || 0}`}
                    className={`ag-mob-paddle ${isLead ? 'is-lead' : ''}`}
                  >
                    +₹{Number(t.currentLotStep).toLocaleString('en-IN')}
                  </span>
                ) : null}
                {isLead && <span className="ag-mob-seat-lead-tag">HIGHEST</span>}
                {t.squadCount >= 12 ? (
                  <span
                    className="ag-mob-seat-skip"
                    style={{
                      background: 'rgba(16, 185, 129, 0.2)',
                      borderColor: 'rgba(52, 211, 153, 0.55)',
                      color: '#6ee7b7'
                    }}
                  >
                    SQUAD FULL
                  </span>
                ) : isSkip && (
                  <span className="ag-mob-seat-skip">{isOverseasLot && t.overseasCount >= 4 ? 'OS FULL' : 'SKIP'}</span>
                )}
              </div>
            </div>
            <div className="ag-mob-seat-right">
              <span className="ag-mob-seat-purse">₹{Number(t.purse || 0).toLocaleString('en-IN')}</span>
              <span className="ag-mob-seat-cnt">{t.squadCount}/12</span>
              <span className="ag-mob-seat-chev">{isSel ? '▴' : '▾'}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
});
