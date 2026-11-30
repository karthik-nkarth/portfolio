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
  onSelectTeam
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
        const teamColor = t.theme?.color || '#38bdf8';
        const bidSeq = t.currentLotBidSeq || 0;
        const hasBid = Boolean(t.currentLotStep || bidSeq > 0);

        return (
          <div key={t.id} className={`ag-pod-wrap is-${side}`}>
            {/* Executive chair + seated bidder wearing matching team-colored cap raising paddle on bid */}
            <svg
              viewBox="0 -8 76 82"
              className={`ag-pod-chair is-${side} ${isSkip ? 'is-skip' : ''} ${isLead ? 'is-lead' : ''}`}
              aria-hidden="true"
            >
              <g transform={side === 'right' ? 'translate(76, 0) scale(-1, 1)' : undefined}>
                {/* Chair back, armrests & cushion */}
                <rect x="6" y="18" width="13" height="42" rx="6.5" fill="#182238" stroke="#334155" strokeWidth="1.5" />
                <rect x="14" y="14" width="17" height="6.5" rx="3.2" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                <rect x="14" y="57.5" width="17" height="6.5" rx="3.2" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                <rect x="17" y="20" width="18" height="38" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1.2" />

                {/* Seated bidder torso & shoulders */}
                <path
                  d="M21 23 C17 31 17 47 21 55 L35 53 C38 45 38 33 35 25 Z"
                  fill="#1e293b"
                  stroke={teamColor}
                  strokeOpacity="0.7"
                  strokeWidth="1.3"
                />
                <path d="M27 25 L34 31 L34 47 L27 53" fill="none" stroke="#334155" strokeWidth="1.2" strokeLinecap="round" />

                {/* Resting arm (lower side) */}
                <path d="M31 50 Q38 52 42 49" fill="none" stroke="#1e293b" strokeWidth="4.8" strokeLinecap="round" />
                <circle cx="42.5" cy="48.5" r="2.2" fill="#eab696" />

                {/* Bidding arm + physical auction paddle pivoted cleanly at shoulder (31, 27) */}
                {hasBid ? (
                  <g transform="translate(31, 27)">
                    <g
                      key={`arm-${bidSeq}`}
                      className={`ag-person-arm ${isLead ? 'is-lead' : 'is-bid'}`}
                    >
                      <path d="M0 0 Q8 -10 14 -19" fill="none" stroke="#1e293b" strokeWidth="5.2" strokeLinecap="round" />
                      <path d="M0 0 Q8 -10 14 -19" fill="none" stroke={teamColor} strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" />
                      <circle cx="14" cy="-19" r="2.5" fill="#eab696" />
                      <line x1="14" y1="-19" x2="18.5" y2="-28" stroke="#d97706" strokeWidth="2.1" strokeLinecap="round" />
                      <circle
                        cx="19.5"
                        cy="-29.5"
                        r="6"
                        fill={isLead ? '#fde047' : teamColor}
                        stroke={isLead ? '#fef9c3' : '#f8fafc'}
                        strokeWidth="1.3"
                      />
                      <circle cx="19.5" cy="-29.5" r="2.3" fill={isLead ? '#b45309' : '#0f172a'} fillOpacity="0.35" />
                    </g>
                  </g>
                ) : (
                  <g transform="translate(31, 27)">
                    <g className="ag-person-arm is-rest">
                      <path d="M0 0 Q8 -3 12 0.5" fill="none" stroke="#1e293b" strokeWidth="4.8" strokeLinecap="round" />
                      <circle cx="12.5" cy="0.5" r="2.2" fill="#eab696" />
                    </g>
                  </g>
                )}

                {/* Head + matching team-colored baseball cap facing the table */}
                <circle cx="29" cy="39" r="8.6" fill="#eab696" stroke="#0f172a" strokeWidth="1.2" />
                <path
                  d="M20 39 A9.2 9.2 0 1 1 35.5 31.8 L35.5 46.2 A9.2 9.2 0 0 1 20 39 Z"
                  fill={teamColor}
                  stroke="#0f172a"
                  strokeWidth="1"
                />
                {/* Cap visor brim pointing toward the table */}
                <path
                  d="M34.5 31.5 C43.5 33.5 43.5 44.5 34.5 46.5 Q37.5 39 34.5 31.5 Z"
                  fill={teamColor}
                />
                <path
                  d="M34.5 31.5 C43.5 33.5 43.5 44.5 34.5 46.5 Q37.5 39 34.5 31.5 Z"
                  fill="#090d16"
                  fillOpacity="0.28"
                  stroke="#0f172a"
                  strokeWidth="0.9"
                />
                {/* Cap seams & top button */}
                <path d="M20.5 39 L35 39 M24 31.5 L30.5 39 L24 46.5" fill="none" stroke="#0f172a" strokeOpacity="0.25" strokeWidth="0.9" />
                <circle cx="27.5" cy="39" r="1.5" fill="#f8fafc" fillOpacity="0.82" />
              </g>
            </svg>

            {/* Small individual round circular table */}
            <button
              type="button"
              className={`ag-round-pod ${isLead ? 'is-lead' : ''} ${isSel ? 'is-sel' : ''} ${isSkip ? 'is-skip' : ''}`}
              onClick={() => onSelectTeam(t.id)}
              title={`${t.name}${isMe ? ' (You)' : ''} • ₹${Number(t.purse || 0).toLocaleString('en-IN')} • ${t.squadCount}/12 • OS ${t.overseasCount}/4`}
            >
              {t.currentLotStep ? (
                <span
                  key={`${t.id}-${t.currentLotBidSeq || 0}`}
                  className={`ag-pod-paddle ${isLead ? 'is-lead' : 'is-old'}`}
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
              {isSkip ? (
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
