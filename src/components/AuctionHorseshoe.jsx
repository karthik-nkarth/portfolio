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

        return (
          <div key={t.id} className={`ag-pod-wrap is-${side}`}>
            {/* Individual top-down swivel chair tucked behind the round table facing center */}
            <svg
              viewBox="0 0 46 56"
              className={`ag-pod-chair is-${side} ${isSkip ? 'is-skip' : ''}`}
              aria-hidden="true"
            >
              {side === 'left' ? (
                <>
                  <rect x="4" y="8" width="14" height="40" rx="7" fill="#182238" stroke="#334155" strokeWidth="1.5" />
                  <rect x="12" y="4" width="16" height="7" rx="3.5" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                  <rect x="12" y="45" width="16" height="7" rx="3.5" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                  <rect x="16" y="11" width="16" height="34" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1.2" />
                </>
              ) : (
                <>
                  <rect x="28" y="8" width="14" height="40" rx="7" fill="#182238" stroke="#334155" strokeWidth="1.5" />
                  <rect x="18" y="4" width="16" height="7" rx="3.5" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                  <rect x="18" y="45" width="16" height="7" rx="3.5" fill="#111827" stroke="#334155" strokeWidth="1.2" />
                  <rect x="14" y="11" width="16" height="34" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1.2" />
                </>
              )}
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
