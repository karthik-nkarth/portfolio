import { useMemo, useState } from 'react';
import {
  IPL_STADIUMS,
  computePitchFitScore,
  simulateIplSeason,
  simulateSingleMatch
} from '../../auction/tournamentSim';

export default function TournamentSimModal({
  initialSeason,
  standings,
  teams,
  myTeamId,
  initialTab = 'table',
  onClose
}) {
  const [tab, setTab] = useState(initialTab);
  const [season, setSeason] = useState(() => initialSeason || simulateIplSeason(standings, teams));
  const [teamFilter, setTeamFilter] = useState('ALL');
  const isOfficialSeason = Boolean(initialSeason && season === initialSeason && (teams?.length || 0) >= 3);

  const qualified = useMemo(() => (standings || []).filter((s) => !s.disqualified), [standings]);
  const [simTeamAId, setSimTeamAId] = useState(() => myTeamId && qualified.some((q) => q.teamId === myTeamId) ? myTeamId : (qualified[0]?.teamId || ''));
  const [simTeamBId, setSimTeamBId] = useState(() => {
    const first = myTeamId && qualified.some((q) => q.teamId === myTeamId) ? myTeamId : (qualified[0]?.teamId || '');
    return qualified.find((q) => q.teamId !== first)?.teamId || qualified[1]?.teamId || '';
  });
  const [simStadiumId, setSimStadiumId] = useState('RANDOM');
  const [quickMatchResult, setQuickMatchResult] = useState(null);

  const squadLookup = useMemo(() => {
    const m = new Map();
    for (const t of teams || []) m.set(t.id, t.squad || []);
    return m;
  }, [teams]);

  const handleRerunSeason = () => {
    setSeason(simulateIplSeason(standings, teams));
  };

  const handleRunQuickMatch = () => {
    const tA = qualified.find((q) => q.teamId === simTeamAId);
    const tB = qualified.find((q) => q.teamId === simTeamBId);
    if (!tA || !tB || tA.teamId === tB.teamId) return;
    const stadium = simStadiumId === 'RANDOM'
      ? IPL_STADIUMS[Math.floor(Math.random() * IPL_STADIUMS.length)]
      : IPL_STADIUMS.find((s) => s.id === simStadiumId) || IPL_STADIUMS[0];
    setQuickMatchResult(simulateSingleMatch(tA, tB, stadium, 'Exhibition Clash', squadLookup));
  };

  const selectedStadium = simStadiumId === 'RANDOM'
    ? null
    : IPL_STADIUMS.find((s) => s.id === simStadiumId) || null;

  const filteredLeagueMatches = useMemo(() => {
    const list = season?.leagueMatches || [];
    if (teamFilter === 'ALL') return list;
    return list.filter((m) => m.teamA.teamId === teamFilter || m.teamB.teamId === teamFilter);
  }, [season, teamFilter]);

  return (
    <div className="ag-modal-bg ag-tourney-backdrop" onClick={onClose}>
      <div className="ag-card ag-tourney-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ag-tourney-hdr">
          <div style={{ minWidth: 0 }}>
            <div className="ag-tag">10 IPL VENUES • DOUBLE ROUND-ROBIN + PLAYOFFS</div>
            <h2 style={{ margin: '4px 0 0', fontSize: 'clamp(1.05rem, 2.2vw, 1.35rem)' }}>
              🏏 IPL Season Simulation &amp; Tournament Table
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {qualified.length >= 2 && (
              <button type="button" className="ag-btn ag-btn-cyan-outline ag-btn-sm" onClick={handleRerunSeason}>
                🔄 Re-Simulate Season
              </button>
            )}
            <button type="button" className="ag-icon-btn" onClick={onClose} aria-label="Close Tournament">✕</button>
          </div>
        </div>

        {!season || qualified.length < 2 ? (
          <p className="ag-muted" style={{ padding: '24px 0', textAlign: 'center' }}>
            At least 2 qualified 12-player teams are required to simulate an IPL season.
          </p>
        ) : (
          <>
            {season.champion && (
              <div className="ag-tourney-champ">
                <div>
                  <span className="ag-pill ag-pill-era">
                    🏆 SIMULATED IPL CHAMPION{isOfficialSeason ? ' • +10 🪙' : ''}
                  </span>
                  <div className="ag-tourney-champ-name" style={{ color: season.champion.color }}>
                    {season.champion.teamName}
                  </div>
                  <div className="ag-muted-xs">
                    Won Final by <strong>{season.champion.margin}</strong> at {season.champion.finalVenue} ({season.champion.pitchBadge})
                    {season.champion.potm ? ` • Final POTM: ${season.champion.potm.name} (${season.champion.potm.line})` : ''}
                  </div>
                </div>
                <div className="ag-tourney-champ-meta">
                  <span>{season.totalTeams} Teams</span>
                  <span>•</span>
                  <span>{season.totalLeagueMatches} League + {season.playoffs.length} Playoff Matches</span>
                </div>
              </div>
            )}

            {season.awards && (
              <div className="ag-season-awards">
                {season.awards.orangeCap && (
                  <div className="ag-season-award-card is-orange">
                    <img
                      src={`/auction-players/${encodeURIComponent(season.awards.orangeCap.playerId)}.webp`}
                      onError={(e) => {
                        const fb = `/api/auction/player-image/${encodeURIComponent(season.awards.orangeCap.playerId)}?v=9`;
                        if (!e.currentTarget.src.includes('/api/auction/player-image/')) e.currentTarget.src = fb;
                      }}
                      alt={season.awards.orangeCap.name}
                      className="ag-season-award-img"
                    />
                    <div className="ag-season-award-info">
                      <span className="ag-season-award-tag">
                        🧡 ORANGE CAP{isOfficialSeason ? ' • +5 🪙' : ''}
                      </span>
                      <strong>{season.awards.orangeCap.name}</strong>
                      <div className="ag-muted-xs">
                        {season.awards.orangeCap.teamName} • {season.awards.orangeCap.runs} Runs @ {season.awards.orangeCap.strikeRate} SR
                      </div>
                    </div>
                  </div>
                )}
                {season.awards.purpleCap && (
                  <div className="ag-season-award-card is-purple">
                    <img
                      src={`/auction-players/${encodeURIComponent(season.awards.purpleCap.playerId)}.webp`}
                      onError={(e) => {
                        const fb = `/api/auction/player-image/${encodeURIComponent(season.awards.purpleCap.playerId)}?v=9`;
                        if (!e.currentTarget.src.includes('/api/auction/player-image/')) e.currentTarget.src = fb;
                      }}
                      alt={season.awards.purpleCap.name}
                      className="ag-season-award-img"
                    />
                    <div className="ag-season-award-info">
                      <span className="ag-season-award-tag">
                        💜 PURPLE CAP{isOfficialSeason ? ' • +5 🪙' : ''}
                      </span>
                      <strong>{season.awards.purpleCap.name}</strong>
                      <div className="ag-muted-xs">
                        {season.awards.purpleCap.teamName} • {season.awards.purpleCap.wickets} Wkts @ {season.awards.purpleCap.economy} Econ
                      </div>
                    </div>
                  </div>
                )}
                {season.awards.playerOfTournament && (
                  <div className="ag-season-award-card is-mvp">
                    <img
                      src={`/auction-players/${encodeURIComponent(season.awards.playerOfTournament.playerId)}.webp`}
                      onError={(e) => {
                        const fb = `/api/auction/player-image/${encodeURIComponent(season.awards.playerOfTournament.playerId)}?v=9`;
                        if (!e.currentTarget.src.includes('/api/auction/player-image/')) e.currentTarget.src = fb;
                      }}
                      alt={season.awards.playerOfTournament.name}
                      className="ag-season-award-img"
                    />
                    <div className="ag-season-award-info">
                      <span className="ag-season-award-tag">
                        🌟 PLAYER OF TOURNAMENT{isOfficialSeason ? ' • +5 🪙' : ''}
                      </span>
                      <strong>{season.awards.playerOfTournament.name}</strong>
                      <div className="ag-muted-xs">
                        {season.awards.playerOfTournament.teamName} • {season.awards.playerOfTournament.summary}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="ag-tourney-tabs">
              <button
                type="button"
                className={`ag-tourney-tab ${tab === 'table' ? 'is-active' : ''}`}
                onClick={() => setTab('table')}
              >
                📊 Points Table
              </button>
              <button
                type="button"
                className={`ag-tourney-tab ${tab === 'matches' ? 'is-active' : ''}`}
                onClick={() => setTab('matches')}
              >
                🏆 Playoffs &amp; Fixtures ({season.totalLeagueMatches + season.playoffs.length})
              </button>
              <button
                type="button"
                className={`ag-tourney-tab ${tab === 'match1v1' ? 'is-active' : ''}`}
                onClick={() => setTab('match1v1')}
              >
                ⚔️ Simulate Match (1v1)
              </button>
            </div>

            <div className="ag-tourney-body">
              {tab === 'table' && (
                <div>
                  <div className="ag-pt-table-wrap">
                    <table className="ag-pt-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Team</th>
                          <th>P</th>
                          <th>W</th>
                          <th>L</th>
                          <th>PTS</th>
                          <th>NRR</th>
                          <th className="ag-hide-xs">Form</th>
                        </tr>
                      </thead>
                      <tbody>
                        {season.pointsTable.map((row) => {
                          const isMe = row.teamId === myTeamId;
                          const isChamp = row.teamId === season.champion?.teamId;
                          return (
                            <tr
                              key={row.teamId}
                              className={`${row.qualified ? 'is-qual' : ''} ${isMe ? 'is-me' : ''}`}
                            >
                              <td className="ag-pt-pos">
                                <div className="ag-pt-pos-inner">
                                  <span>{row.pos}</span>
                                  {row.qualified && <span className="ag-pt-q">Q</span>}
                                </div>
                              </td>
                              <td className="ag-pt-team">
                                <div className="ag-pt-team-inner">
                                  <span className="ag-pt-dot" style={{ background: row.color }} />
                                  <span className="ag-pt-name">
                                    {row.teamName}
                                    {isChamp ? ' 🏆' : ''}
                                    {isMe ? ' ★' : ''}
                                  </span>
                                </div>
                              </td>
                              <td>{row.played}</td>
                              <td>{row.wins}</td>
                              <td>{row.losses}</td>
                              <td className="ag-pt-pts">{row.points}</td>
                              <td className={`ag-pt-nrr ${row.nrr >= 0 ? 'is-pos' : 'is-neg'}`}>{row.nrrDisplay}</td>
                              <td className="ag-hide-xs">
                                <div className="ag-form-dots">
                                  {(row.recentForm || []).map((f, i) => (
                                    <span key={i} className={`ag-form-dot ${f === 'W' ? 'is-w' : 'is-l'}`}>{f}</span>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="ag-muted-xs" style={{ marginTop: 8 }}>
                    Top {qualified.length >= 4 ? '4' : qualified.length} advance to Knockouts (`Q`). Every pair plays home &amp; away across random IPL stadiums.
                  </div>

                  <div className="ag-venue-strip">
                    <div className="ag-venue-strip-hdr">10 IPL Venues &amp; Pitch Biases Used in Simulation</div>
                    <div className="ag-venue-chips">
                      {IPL_STADIUMS.map((st) => (
                        <div key={st.id} className="ag-venue-chip" title={st.summary}>
                          <strong>{st.shortName}</strong>
                          <span>{st.pitchBadge} • Par {st.parScore}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'matches' && (
                <div>
                  <h4 className="ag-tourney-sec-title">🏆 Knockout Stage &amp; Final</h4>
                  <div className="ag-match-grid">
                    {season.playoffs.map((m, i) => (
                      <div key={i} className={`ag-match-card ${m.stage === 'IPL Grand Final' ? 'is-final' : ''}`}>
                        <div className="ag-match-top">
                          <span className="ag-match-stage">{m.stage}</span>
                          <span className="ag-match-pitch">{m.pitchBadge}</span>
                        </div>
                        <div className="ag-match-venue">{m.stadiumName} ({m.city})</div>
                        <div className="ag-match-scores">
                          <div className={`ag-match-side ${m.winnerId === m.teamA.teamId ? 'is-win' : ''}`}>
                            <span style={{ color: m.teamA.color }}>{m.teamA.teamName}</span>
                            <strong>{m.teamA.runs}/{m.teamA.wkts} <span>({m.teamA.overs})</span></strong>
                          </div>
                          <div className={`ag-match-side ${m.winnerId === m.teamB.teamId ? 'is-win' : ''}`}>
                            <span style={{ color: m.teamB.color }}>{m.teamB.teamName}</span>
                            <strong>{m.teamB.runs}/{m.teamB.wkts} <span>({m.teamB.overs})</span></strong>
                          </div>
                        </div>
                        <div className="ag-match-foot">
                          <span>🏆 {m.winnerName} won by {m.margin}</span>
                          {m.potm && <span className="ag-muted-xs">POTM: {m.potm.name} ({m.potm.line})</span>}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 16, marginBottom: 8 }}>
                    <h4 className="ag-tourney-sec-title" style={{ margin: 0 }}>📋 League Stage ({filteredLeagueMatches.length})</h4>
                    <select
                      className="ag-tourney-select"
                      value={teamFilter}
                      onChange={(e) => setTeamFilter(e.target.value)}
                    >
                      <option value="ALL">All Teams ({season.leagueMatches.length} Matches)</option>
                      {qualified.map((q) => (
                        <option key={q.teamId} value={q.teamId}>{q.teamName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="ag-league-list">
                    {filteredLeagueMatches.map((m) => (
                      <div key={m.matchNo} className="ag-league-row">
                        <div className="ag-league-meta">
                          <strong>M#{m.matchNo}</strong> • {m.city} ({m.pitchBadge})
                        </div>
                        <div className="ag-league-scoreline">
                          <span className={m.winnerId === m.teamA.teamId ? 'is-win' : ''}>
                            {m.teamA.badge} {m.teamA.runs}/{m.teamA.wkts}
                          </span>
                          <span className="ag-muted-xs">vs</span>
                          <span className={m.winnerId === m.teamB.teamId ? 'is-win' : ''}>
                            {m.teamB.badge} {m.teamB.runs}/{m.teamB.wkts}
                          </span>
                        </div>
                        <div className="ag-league-res">
                          <strong style={{ color: m.winnerColor }}>{m.winnerName}</strong> by {m.margin}
                          {m.potm ? ` • ${m.potm.name}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'match1v1' && (
                <div className="ag-sim1v1-wrap">
                  <div className="ag-sim1v1-controls">
                    <div>
                      <label className="ag-label">Team A</label>
                      <select value={simTeamAId} onChange={(e) => setSimTeamAId(e.target.value)}>
                        {qualified.map((q) => (
                          <option key={q.teamId} value={q.teamId}>{q.teamName} (Avg {q.averageScore})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="ag-label">Team B</label>
                      <select value={simTeamBId} onChange={(e) => setSimTeamBId(e.target.value)}>
                        {qualified.map((q) => (
                          <option key={q.teamId} value={q.teamId}>{q.teamName} (Avg {q.averageScore})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="ag-label">Stadium &amp; Pitch</label>
                      <select value={simStadiumId} onChange={(e) => setSimStadiumId(e.target.value)}>
                        <option value="RANDOM">🎲 Random IPL Stadium</option>
                        {IPL_STADIUMS.map((s) => (
                          <option key={s.id} value={s.id}>{s.shortName} - {s.pitchType} (Par {s.parScore})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedStadium && (
                    <div className="ag-pitch-preview">
                      <strong>{selectedStadium.name} ({selectedStadium.pitchBadge})</strong>
                      <div className="ag-muted-xs">{selectedStadium.summary}</div>
                      {simTeamAId && simTeamBId && simTeamAId !== simTeamBId && (() => {
                        const tA = qualified.find((q) => q.teamId === simTeamAId);
                        const tB = qualified.find((q) => q.teamId === simTeamBId);
                        return (
                          <div className="ag-muted-xs" style={{ marginTop: 4, color: '#fde68a' }}>
                            Pitch Rating Edge: {tA?.teamName} ({computePitchFitScore(tA, selectedStadium)}) vs {tB?.teamName} ({computePitchFitScore(tB, selectedStadium)})
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  <button
                    type="button"
                    className="ag-btn ag-btn-gold ag-btn-lg"
                    disabled={!simTeamAId || !simTeamBId || simTeamAId === simTeamBId}
                    onClick={handleRunQuickMatch}
                  >
                    ⚔️ SIMULATE T20 CLASH
                  </button>

                  {simTeamAId === simTeamBId && (
                    <div className="ag-muted-xs" style={{ color: '#fca5a5' }}>Select two different teams to simulate a match.</div>
                  )}

                  {quickMatchResult && (
                    <div className="ag-match-card is-final" style={{ marginTop: 6 }}>
                      <div className="ag-match-top">
                        <span className="ag-match-stage">{quickMatchResult.stadiumName} ({quickMatchResult.city})</span>
                        <span className="ag-match-pitch">{quickMatchResult.pitchBadge} • Par {quickMatchResult.parScore}</span>
                      </div>
                      <div className="ag-muted-xs" style={{ marginBottom: 8 }}>
                        Pitch Fit Rating: <strong>{quickMatchResult.teamA.teamName} {quickMatchResult.fitA}</strong> vs <strong>{quickMatchResult.teamB.teamName} {quickMatchResult.fitB}</strong>
                      </div>
                      <div className="ag-match-scores">
                        <div className={`ag-match-side ${quickMatchResult.winnerId === quickMatchResult.teamA.teamId ? 'is-win' : ''}`}>
                          <span style={{ color: quickMatchResult.teamA.color }}>{quickMatchResult.teamA.teamName}</span>
                          <strong>{quickMatchResult.teamA.runs}/{quickMatchResult.teamA.wkts} <span>({quickMatchResult.teamA.overs})</span></strong>
                        </div>
                        <div className={`ag-match-side ${quickMatchResult.winnerId === quickMatchResult.teamB.teamId ? 'is-win' : ''}`}>
                          <span style={{ color: quickMatchResult.teamB.color }}>{quickMatchResult.teamB.teamName}</span>
                          <strong>{quickMatchResult.teamB.runs}/{quickMatchResult.teamB.wkts} <span>({quickMatchResult.teamB.overs})</span></strong>
                        </div>
                      </div>
                      <div className="ag-match-foot">
                        <span>🏆 {quickMatchResult.winnerName} won by {quickMatchResult.margin}</span>
                        {quickMatchResult.potm && <span>POTM: {quickMatchResult.potm.name} ({quickMatchResult.potm.line})</span>}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
