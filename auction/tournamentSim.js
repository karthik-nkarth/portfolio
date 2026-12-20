// Pure IPL Season & Match Simulation Engine (shared cleanly by server engine & client UI)

export const IPL_STADIUMS = [
  {
    id: 'chinnaswamy',
    name: 'M. Chinnaswamy Stadium',
    shortName: 'Bengaluru',
    pitchType: 'Batting Paradise',
    pitchBadge: '💥 Flat Batting Road',
    summary: 'Short boundaries & flat deck - explosive Top-Order & Lower-Order Strike Rates dominate.',
    parScore: 208,
    weights: {
      topOrderBatting: 1.45,
      middleOrderBatting: 1.1,
      lowerOrderBatting: 1.45,
      paceBowling: 0.72,
      spinBowling: 0.65,
      lrCombination: 0.7,
      overallBalance: 0.9,
      captaincy: 0.75,
      wicketkeeping: 0.55,
      impactPlayer: 1.15,
      fieldingQuality: 0.65
    }
  },
  {
    id: 'chepauk',
    name: 'MA Chidambaram Stadium',
    shortName: 'Chennai',
    pitchType: 'Spin Fortress',
    pitchBadge: '🌀 Spinners Track',
    summary: 'Gripping turner - elite Spin Attack, calm Middle Order & sharp Captaincy choke chases.',
    parScore: 165,
    weights: {
      topOrderBatting: 0.85,
      middleOrderBatting: 1.25,
      lowerOrderBatting: 0.9,
      paceBowling: 0.82,
      spinBowling: 1.65,
      lrCombination: 1.05,
      overallBalance: 1.1,
      captaincy: 1.15,
      wicketkeeping: 0.95,
      impactPlayer: 0.85,
      fieldingQuality: 0.8
    }
  },
  {
    id: 'wankhede',
    name: 'Wankhede Stadium',
    shortName: 'Mumbai',
    pitchType: 'Pace & Chase',
    pitchBadge: '⚡ Swing & True Bounce',
    summary: 'Red-soil carry & sea breeze - rewards new-ball Pace, crisp Openers & fearless Finishers.',
    parScore: 196,
    weights: {
      topOrderBatting: 1.28,
      middleOrderBatting: 1.0,
      lowerOrderBatting: 1.32,
      paceBowling: 1.35,
      spinBowling: 0.75,
      lrCombination: 0.85,
      overallBalance: 1.0,
      captaincy: 0.85,
      wicketkeeping: 0.7,
      impactPlayer: 1.05,
      fieldingQuality: 0.8
    }
  },
  {
    id: 'ahmedabad',
    name: 'Narendra Modi Stadium',
    shortName: 'Ahmedabad',
    pitchType: 'Championship All-Round',
    pitchBadge: '🏟 Balanced Big-Ground',
    summary: 'Big boundaries & true bounce - Complete 20-over Balance, Pacers & Athletic Fielding shine.',
    parScore: 185,
    weights: {
      topOrderBatting: 1.1,
      middleOrderBatting: 1.1,
      lowerOrderBatting: 1.05,
      paceBowling: 1.18,
      spinBowling: 1.05,
      lrCombination: 0.95,
      overallBalance: 1.25,
      captaincy: 1.0,
      wicketkeeping: 0.8,
      impactPlayer: 1.0,
      fieldingQuality: 1.05
    }
  },
  {
    id: 'eden',
    name: 'Eden Gardens',
    shortName: 'Kolkata',
    pitchType: 'Strokeplay & Mystery',
    pitchBadge: '🔥 Quick Deck + Wrist Spin',
    summary: 'Lightning outfield & bounce - rewards high-tempo Batters, Mystery Spin & Impact Subs.',
    parScore: 198,
    weights: {
      topOrderBatting: 1.25,
      middleOrderBatting: 1.15,
      lowerOrderBatting: 1.2,
      paceBowling: 0.95,
      spinBowling: 1.25,
      lrCombination: 0.9,
      overallBalance: 1.0,
      captaincy: 0.9,
      wicketkeeping: 0.7,
      impactPlayer: 1.2,
      fieldingQuality: 0.8
    }
  },
  {
    id: 'uppal',
    name: 'Rajiv Gandhi Intl Stadium',
    shortName: 'Hyderabad',
    pitchType: 'Powerplay Blitz',
    pitchBadge: '🚀 Powerplay Launchpad',
    summary: 'Flat new-ball track - rewards fearless Opening blitzers & yorker-heavy Death Pacers.',
    parScore: 202,
    weights: {
      topOrderBatting: 1.48,
      middleOrderBatting: 1.05,
      lowerOrderBatting: 1.2,
      paceBowling: 1.15,
      spinBowling: 0.8,
      lrCombination: 0.85,
      overallBalance: 0.95,
      captaincy: 0.8,
      wicketkeeping: 0.65,
      impactPlayer: 1.1,
      fieldingQuality: 0.75
    }
  },
  {
    id: 'jaipur',
    name: 'Sawai Mansingh Stadium',
    shortName: 'Jaipur',
    pitchType: 'Tactical & Wide Boundaries',
    pitchBadge: '🎯 Spin & Outfield Test',
    summary: 'Large square boundaries - favors Spinners, Middle-Order rotators & elite Fielding.',
    parScore: 174,
    weights: {
      topOrderBatting: 0.95,
      middleOrderBatting: 1.2,
      lowerOrderBatting: 0.95,
      paceBowling: 1.0,
      spinBowling: 1.38,
      lrCombination: 1.0,
      overallBalance: 1.15,
      captaincy: 1.0,
      wicketkeeping: 0.85,
      impactPlayer: 0.9,
      fieldingQuality: 1.25
    }
  },
  {
    id: 'kotla',
    name: 'Arun Jaitley Stadium',
    shortName: 'Delhi',
    pitchType: 'Compact Firepower',
    pitchBadge: '💣 Short Boundaries + Spin',
    summary: 'Crisp scoring ground that still grips late - Finishers, Wrist-Spin & Left/Right combos click.',
    parScore: 192,
    weights: {
      topOrderBatting: 1.22,
      middleOrderBatting: 1.15,
      lowerOrderBatting: 1.32,
      paceBowling: 0.88,
      spinBowling: 1.22,
      lrCombination: 1.1,
      overallBalance: 0.95,
      captaincy: 0.85,
      wicketkeeping: 0.7,
      impactPlayer: 1.1,
      fieldingQuality: 0.75
    }
  },
  {
    id: 'ekana',
    name: 'Ekana Cricket Stadium',
    shortName: 'Lucknow',
    pitchType: 'Two-Paced Tactical',
    pitchBadge: '🛡️ Low-Scoring Bowler Haven',
    summary: 'Holding surface - cutters/Pace variations, Spin squeeze, Keeper sharpness & Captaincy rule.',
    parScore: 162,
    weights: {
      topOrderBatting: 0.8,
      middleOrderBatting: 1.18,
      lowerOrderBatting: 0.95,
      paceBowling: 1.35,
      spinBowling: 1.4,
      lrCombination: 1.0,
      overallBalance: 1.25,
      captaincy: 1.2,
      wicketkeeping: 1.0,
      impactPlayer: 0.9,
      fieldingQuality: 0.95
    }
  },
  {
    id: 'mullanpur',
    name: 'Maharaja Yadavindra Stadium',
    shortName: 'Mullanpur',
    pitchType: 'Express Pace & Bounce',
    pitchBadge: '🔥 Seam & Carry Deck',
    summary: 'Extra bounce for fast bowlers - Pace Bowling, resilient Middle Order & WK catches decide it.',
    parScore: 181,
    weights: {
      topOrderBatting: 1.05,
      middleOrderBatting: 1.2,
      lowerOrderBatting: 1.1,
      paceBowling: 1.52,
      spinBowling: 0.82,
      lrCombination: 0.9,
      overallBalance: 1.05,
      captaincy: 0.9,
      wicketkeeping: 0.95,
      impactPlayer: 0.95,
      fieldingQuality: 0.9
    }
  }
];

function clamp(min, max, val) {
  return Math.max(min, Math.min(max, val));
}

export function computePitchFitScore(teamEntry, stadium) {
  const scores = teamEntry?.scores || {};
  const weights = stadium?.weights || {};
  let weightedSum = 0;
  let totalWeight = 0;
  for (const [key, w] of Object.entries(weights)) {
    weightedSum += (scores[key] ?? 0) * w;
    totalWeight += w;
  }
  const rating = totalWeight > 0 ? weightedSum / totalWeight : (teamEntry?.averageScore || 50);
  return Math.round(rating * 10) / 10;
}

function computeUnitStrengths(teamEntry, stadium) {
  const s = teamEntry?.scores || {};
  const w = stadium?.weights || {};
  const batPower =
    (s.topOrderBatting || 0) * (w.topOrderBatting || 1) * 0.34 +
    (s.middleOrderBatting || 0) * (w.middleOrderBatting || 1) * 0.31 +
    (s.lowerOrderBatting || 0) * (w.lowerOrderBatting || 1) * 0.23 +
    (s.impactPlayer || 0) * (w.impactPlayer || 1) * 0.12;
  const batNorm =
    ((w.topOrderBatting || 1) * 0.34 +
      (w.middleOrderBatting || 1) * 0.31 +
      (w.lowerOrderBatting || 1) * 0.23 +
      (w.impactPlayer || 1) * 0.12) || 1;

  const bowlPower =
    (s.paceBowling || 0) * (w.paceBowling || 1) * 0.4 +
    (s.spinBowling || 0) * (w.spinBowling || 1) * 0.34 +
    (s.overallBalance || 0) * (w.overallBalance || 1) * 0.14 +
    (s.captaincy || 0) * (w.captaincy || 1) * 0.06 +
    (s.fieldingQuality || 0) * (w.fieldingQuality || 1) * 0.06;
  const bowlNorm =
    ((w.paceBowling || 1) * 0.4 +
      (w.spinBowling || 1) * 0.34 +
      (w.overallBalance || 1) * 0.14 +
      (w.captaincy || 1) * 0.06 +
      (w.fieldingQuality || 1) * 0.06) || 1;

  return {
    bat: batPower / batNorm,
    bowl: bowlPower / bowlNorm,
    overall: computePitchFitScore(teamEntry, stadium)
  };
}

function pickMatchPotm(winnerEntry, squad, stadium, randFn = Math.random) {
  if (!squad || squad.length === 0) return null;
  const isSpinFavored = (stadium.weights?.spinBowling || 1) >= 1.25;
  const isPaceFavored = (stadium.weights?.paceBowling || 1) >= 1.3;
  const isBatFavored = stadium.parScore >= 195;

  const scored = squad.map((pl) => {
    const r = pl.ratings || {};
    const batPeak = Math.max(r.batting || 0, r.topOrder || 0, r.middleOrder || 0, r.lowerOrder || 0);
    const bowlPeak = Math.max(r.paceBowling || 0, r.spinBowling || 0);
    let score = (r.impact || 70) * 0.42 + (r.overall || 70) * 0.32 + (r.fielding || 70) * 0.08;
    if (pl.role === 'All-Rounder') {
      // Full-time all-rounders contribute with both bat, pitch-relevant bowling, and sharp fielding
      const relevantBowl = isSpinFavored
        ? (r.spinBowling || 0)
        : isPaceFavored
        ? (r.paceBowling || 0)
        : bowlPeak;
      score += batPeak * 0.22 + relevantBowl * 0.24;
    } else if (isSpinFavored && (pl.bowlingType === 'Spin' || (r.spinBowling || 0) >= 78)) {
      score += (r.spinBowling || 0) * 0.42;
    } else if (isPaceFavored && (pl.bowlingType === 'Pace' || (r.paceBowling || 0) >= 78)) {
      score += (r.paceBowling || 0) * 0.42;
    } else if (isBatFavored) {
      score += batPeak * 0.38;
    } else {
      score += Math.max(r.batting || 0, r.paceBowling || 0, r.spinBowling || 0) * 0.35;
    }
    const bsr = Number(pl.stats?.bowlingStrikeRate || 0);
    if (bowlPeak >= 74 && bsr > 0 && bsr <= 19.2) {
      score += bsr <= 17.0 ? 4.5 : 2.5;
    }
    const batAvg = Number(pl.stats?.average || 0);
    const batSr = Number(pl.stats?.strikeRate || 0);
    if (pl.role !== 'Bowler' && batAvg >= 37 && batSr >= 136) {
      score += batAvg >= 42 ? 3.5 : 2.0;
    }
    if (winnerEntry?.roles?.captain?.id === pl.id) score += 4;
    score += (randFn() - 0.5) * 14;
    return { pl, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const hero = scored[0]?.pl;
  if (!hero) return null;

  let line = '';
  const sr = Number(hero.stats?.strikeRate || 140);
  const heroBestBowl = Math.max(hero.ratings?.paceBowling || 0, hero.ratings?.spinBowling || 0);
  const heroBat = hero.ratings?.batting || 0;
  if (hero.role === 'All-Rounder' && heroBestBowl >= 62 && heroBat >= 62) {
    const runs = isBatFavored
      ? Math.round(clamp(28, 66, 34 + randFn() * 28))
      : Math.round(clamp(22, 54, 26 + randFn() * 24));
    const balls = Math.max(10, Math.round((runs / clamp(132, 225, sr + (randFn() - 0.3) * 26)) * 100));
    const wkts = randFn() < 0.35 ? 3 : 2;
    const runsConc = Math.round(clamp(16, 36, (hero.stats?.economy || 7.8) * 3.8 + (randFn() - 0.5) * 6));
    line = `${runs}${randFn() < 0.4 ? '*' : ''} (${balls}) & ${wkts}/${runsConc}`;
  } else if (hero.role === 'Bowler' || ((isSpinFavored || isPaceFavored) && heroBestBowl > heroBat)) {
    const wkts = randFn() < 0.35 ? 4 : randFn() < 0.65 ? 3 : 2;
    const runsConc = Math.round(clamp(16, 36, (hero.stats?.economy || 7.6) * 3.8 + (randFn() - 0.5) * 8));
    line = `${wkts}/${runsConc} (4 ov)`;
  } else {
    const runs = isBatFavored
      ? Math.round(clamp(44, 88, 52 + randFn() * 34))
      : Math.round(clamp(34, 72, 40 + randFn() * 30));
    const balls = Math.max(14, Math.round((runs / clamp(128, 225, sr + (randFn() - 0.3) * 28)) * 100));
    line = `${runs}${randFn() < 0.45 ? '*' : ''} (${balls})`;
  }
  return { id: hero.id, name: hero.name, line };
}

function formatOvers(balls) {
  const full = Math.floor(balls / 6);
  const rem = balls % 6;
  return rem === 0 ? `${full}` : `${full}.${rem}`;
}

export function simulateSingleMatch(teamA, teamB, stadiumInput = null, stage = 'League', squadLookup = new Map(), randFn = Math.random) {
  const stadium = stadiumInput || IPL_STADIUMS[Math.floor(randFn() * IPL_STADIUMS.length)];

  // Randomly assign who bats 1st (toss)
  const aBatsFirst = randFn() < 0.5;
  const first = aBatsFirst ? teamA : teamB;
  const second = aBatsFirst ? teamB : teamA;

  const str1 = computeUnitStrengths(first, stadium);
  const str2 = computeUnitStrengths(second, stadium);

  // T20 natural volatility per team on the day (+/- ~4.8 pts)
  const formNoise1 = (randFn() + randFn() - 1) * 5.2;
  const formNoise2 = (randFn() + randFn() - 1) * 5.2;

  const net1vs2 = (str1.bat - str2.bowl) * 1.15 + (str1.overall - str2.overall) * 0.45 + formNoise1;
  const net2vs1 = (str2.bat - str1.bowl) * 1.15 + (str2.overall - str1.overall) * 0.45 + formNoise2;

  const firstRuns = Math.round(clamp(118, 254, stadium.parScore + net1vs2 * 1.65 + (randFn() - 0.5) * 16));
  const firstWkts = Math.round(clamp(2, 10, 6.2 - net1vs2 * 0.22 + (randFn() - 0.5) * 3.2));
  const firstBalls = firstWkts >= 10 ? Math.round(clamp(96, 119, 108 + randFn() * 11)) : 120;

  const chasePerformance = stadium.parScore + net2vs1 * 1.68 + (randFn() - 0.5) * 16;
  const chased = chasePerformance > firstRuns;

  let secondRuns;
  let secondWkts;
  let secondBalls;
  let margin;
  let winner = first;
  let loser = second;

  if (chased) {
    winner = second;
    loser = first;
    const surplusBalls = Math.round(clamp(1, 22, (chasePerformance - firstRuns) * 0.65 + randFn() * 5));
    secondBalls = clamp(88, 120, 120 - surplusBalls);
    const excess = Math.round(clamp(1, 6, randFn() * 4 + (surplusBalls === 0 ? 1 : 0)));
    secondRuns = firstRuns + (surplusBalls > 0 ? excess : 1);
    secondWkts = Math.round(clamp(1, 8, 5.4 - net2vs1 * 0.2 + (randFn() - 0.5) * 2.5));
    const wktsLeft = Math.max(1, 10 - secondWkts);
    const ballsRem = Math.max(0, 120 - secondBalls);
    margin = `${wktsLeft} wkt${wktsLeft > 1 ? 's' : ''}${ballsRem > 0 ? ` (${ballsRem}b left)` : ''}`;
  } else {
    winner = first;
    loser = second;
    const deficit = Math.max(1, Math.round(firstRuns - chasePerformance));
    secondRuns = Math.max(95, firstRuns - deficit);
    secondWkts = Math.round(clamp(4, 10, 7.2 - net2vs1 * 0.2 + (randFn() - 0.5) * 2.5));
    secondBalls = secondWkts >= 10 ? Math.round(clamp(94, 119, 106 + randFn() * 13)) : 120;
    const runMargin = firstRuns - secondRuns;
    margin = `${runMargin} run${runMargin > 1 ? 's' : ''}`;
  }

  // NRR rules: all-out innings counts as full 20 overs faced/bowled
  const firstNrrOvers = firstWkts >= 10 ? 20 : firstBalls / 6;
  const secondNrrOvers = secondWkts >= 10 ? 20 : secondBalls / 6;

  const teamASummary = first.teamId === teamA.teamId
    ? { runs: firstRuns, wkts: firstWkts, overs: formatOvers(firstBalls), nrrForOvers: firstNrrOvers, nrrAgRuns: secondRuns, nrrAgOvers: secondNrrOvers }
    : { runs: secondRuns, wkts: secondWkts, overs: formatOvers(secondBalls), nrrForOvers: secondNrrOvers, nrrAgRuns: firstRuns, nrrAgOvers: firstNrrOvers };

  const teamBSummary = first.teamId === teamB.teamId
    ? { runs: firstRuns, wkts: firstWkts, overs: formatOvers(firstBalls), nrrForOvers: firstNrrOvers, nrrAgRuns: secondRuns, nrrAgOvers: secondNrrOvers }
    : { runs: secondRuns, wkts: secondWkts, overs: formatOvers(secondBalls), nrrForOvers: secondNrrOvers, nrrAgRuns: firstRuns, nrrAgOvers: firstNrrOvers };

  const potm = pickMatchPotm(winner, squadLookup.get(winner.teamId) || [], stadium, randFn);
  const fitA = computePitchFitScore(teamA, stadium);
  const fitB = computePitchFitScore(teamB, stadium);

  return {
    stage,
    stadiumId: stadium.id,
    stadiumName: stadium.name,
    city: stadium.shortName,
    pitchType: stadium.pitchType,
    pitchBadge: stadium.pitchBadge,
    parScore: stadium.parScore,
    firstBatTeamId: first.teamId,
    teamA: {
      teamId: teamA.teamId,
      teamName: teamA.teamName,
      badge: teamA.badge,
      color: teamA.color,
      fitScore: fitA,
      runs: teamASummary.runs,
      wkts: teamASummary.wkts,
      overs: teamASummary.overs,
      nrrForOvers: teamASummary.nrrForOvers
    },
    teamB: {
      teamId: teamB.teamId,
      teamName: teamB.teamName,
      badge: teamB.badge,
      color: teamB.color,
      fitScore: fitB,
      runs: teamBSummary.runs,
      wkts: teamBSummary.wkts,
      overs: teamBSummary.overs,
      nrrForOvers: teamBSummary.nrrForOvers
    },
    fitA,
    fitB,
    winnerId: winner.teamId,
    winnerName: winner.teamName,
    winnerColor: winner.color,
    loserId: loser.teamId,
    margin,
    potm
  };
}

export function simulateIplSeason(standings = [], teams = [], randFn = Math.random) {
  const qualified = standings.filter((s) => !s.disqualified);
  if (qualified.length < 2) return null;

  const squadLookup = new Map();
  for (const t of teams) {
    squadLookup.set(t.id, t.squad || []);
  }

  const pickRandomStadium = () => IPL_STADIUMS[Math.floor(randFn() * IPL_STADIUMS.length)];

  // Build Double Round-Robin schedule (every team plays every other team TWICE on random pitches)
  const leaguePairings = [];
  for (let i = 0; i < qualified.length; i++) {
    for (let j = i + 1; j < qualified.length; j++) {
      leaguePairings.push([qualified[i], qualified[j]]);
      leaguePairings.push([qualified[j], qualified[i]]);
    }
  }
  for (let i = leaguePairings.length - 1; i > 0; i--) {
    const j = Math.floor(randFn() * (i + 1));
    [leaguePairings[i], leaguePairings[j]] = [leaguePairings[j], leaguePairings[i]];
  }

  const rows = new Map();
  for (const q of qualified) {
    rows.set(q.teamId, {
      teamId: q.teamId,
      teamName: q.teamName,
      badge: q.badge,
      color: q.color,
      avgScore: q.averageScore,
      totalScore: q.totalScore,
      played: 0,
      wins: 0,
      losses: 0,
      points: 0,
      runsFor: 0,
      oversFor: 0,
      runsAgainst: 0,
      oversAgainst: 0,
      nrr: 0,
      form: []
    });
  }

  const leagueMatches = leaguePairings.map(([tA, tB], idx) => {
    const stadium = pickRandomStadium();
    const res = simulateSingleMatch(tA, tB, stadium, 'League', squadLookup, randFn);
    res.matchNo = idx + 1;

    const rA = rows.get(tA.teamId);
    const rB = rows.get(tB.teamId);
    rA.played += 1;
    rB.played += 1;

    rA.runsFor += res.teamA.runs;
    rA.oversFor += res.teamA.nrrForOvers;
    rA.runsAgainst += res.teamB.runs;
    rA.oversAgainst += res.teamB.nrrForOvers;

    rB.runsFor += res.teamB.runs;
    rB.oversFor += res.teamB.nrrForOvers;
    rB.runsAgainst += res.teamA.runs;
    rB.oversAgainst += res.teamA.nrrForOvers;

    if (res.winnerId === tA.teamId) {
      rA.wins += 1;
      rA.points += 2;
      rA.form.push('W');
      rB.losses += 1;
      rB.form.push('L');
    } else {
      rB.wins += 1;
      rB.points += 2;
      rB.form.push('W');
      rA.losses += 1;
      rA.form.push('L');
    }

    // Strip internal NRR overs helper to keep serialized payload lean
    delete res.teamA.nrrForOvers;
    delete res.teamB.nrrForOvers;
    return res;
  });

  const pointsTable = Array.from(rows.values()).map((r) => {
    const forRate = r.oversFor > 0 ? r.runsFor / r.oversFor : 0;
    const agRate = r.oversAgainst > 0 ? r.runsAgainst / r.oversAgainst : 0;
    const nrr = Number((forRate - agRate).toFixed(3));
    return {
      ...r,
      nrr,
      nrrDisplay: `${nrr >= 0 ? '+' : ''}${nrr.toFixed(3)}`,
      recentForm: r.form.slice(-5)
    };
  });

  pointsTable.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.nrr !== a.nrr) return b.nrr - a.nrr;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.totalScore - a.totalScore;
  });

  const byId = new Map(qualified.map((q) => [q.teamId, q]));
  const playoffsCount = qualified.length >= 4 ? 4 : qualified.length;
  pointsTable.forEach((row, idx) => {
    row.pos = idx + 1;
    row.qualified = idx < playoffsCount;
    delete row.form;
  });

  const playoffs = [];
  const cleanMatch = (m) => {
    delete m.teamA.nrrForOvers;
    delete m.teamB.nrrForOvers;
    return m;
  };

  if (qualified.length >= 4) {
    const t1 = byId.get(pointsTable[0].teamId);
    const t2 = byId.get(pointsTable[1].teamId);
    const t3 = byId.get(pointsTable[2].teamId);
    const t4 = byId.get(pointsTable[3].teamId);

    const q1 = cleanMatch(simulateSingleMatch(t1, t2, pickRandomStadium(), 'Qualifier 1', squadLookup, randFn));
    const elim = cleanMatch(simulateSingleMatch(t3, t4, pickRandomStadium(), 'Eliminator', squadLookup, randFn));
    const q1Loser = byId.get(q1.loserId);
    const elimWinner = byId.get(elim.winnerId);
    const q2 = cleanMatch(simulateSingleMatch(q1Loser, elimWinner, pickRandomStadium(), 'Qualifier 2', squadLookup, randFn));
    const finalTeamA = byId.get(q1.winnerId);
    const finalTeamB = byId.get(q2.winnerId);
    const finalMatch = cleanMatch(simulateSingleMatch(finalTeamA, finalTeamB, pickRandomStadium(), 'IPL Grand Final', squadLookup, randFn));
    playoffs.push(q1, elim, q2, finalMatch);
  } else if (qualified.length === 3) {
    const t1 = byId.get(pointsTable[0].teamId);
    const t2 = byId.get(pointsTable[1].teamId);
    const t3 = byId.get(pointsTable[2].teamId);
    const elim = cleanMatch(simulateSingleMatch(t2, t3, pickRandomStadium(), 'Eliminator', squadLookup, randFn));
    const finalMatch = cleanMatch(simulateSingleMatch(t1, byId.get(elim.winnerId), pickRandomStadium(), 'IPL Grand Final', squadLookup, randFn));
    playoffs.push(elim, finalMatch);
  } else {
    const t1 = byId.get(pointsTable[0].teamId);
    const t2 = byId.get(pointsTable[1].teamId);
    const finalMatch = cleanMatch(simulateSingleMatch(t1, t2, pickRandomStadium(), 'IPL Grand Final', squadLookup, randFn));
    playoffs.push(finalMatch);
  }

  const grandFinal = playoffs[playoffs.length - 1];
  const champEntry = byId.get(grandFinal.winnerId);
  const seasonAwards = computeSeasonPlayerAwards(
    [...leagueMatches, ...playoffs],
    qualified,
    squadLookup,
    champEntry?.teamId || null,
    randFn
  );

  return {
    generatedAt: Date.now(),
    totalTeams: qualified.length,
    totalLeagueMatches: leagueMatches.length,
    champion: champEntry
      ? {
          teamId: champEntry.teamId,
          teamName: champEntry.teamName,
          badge: champEntry.badge,
          color: champEntry.color,
          finalVenue: `${grandFinal.stadiumName} (${grandFinal.city})`,
          pitchBadge: grandFinal.pitchBadge,
          margin: grandFinal.margin,
          potm: grandFinal.potm
        }
      : null,
    awards: seasonAwards,
    pointsTable,
    playoffs,
    leagueMatches
  };
}

function computeSeasonPlayerAwards(allMatches, qualified, squadLookup, championId, randFn = Math.random) {
  const playerMap = new Map();
  const teamMeta = new Map(qualified.map((q) => [q.teamId, q]));

  for (const q of qualified) {
    const sq = squadLookup.get(q.teamId) || [];
    for (const pl of sq) {
      if (!pl?.id) continue;
      playerMap.set(`${q.teamId}:${pl.id}`, {
        playerId: pl.id,
        name: pl.name,
        teamId: q.teamId,
        teamName: q.teamName,
        teamColor: q.color,
        role: pl.role,
        battingPosition: pl.battingPosition,
        bowlingType: pl.bowlingType,
        ratings: pl.ratings || {},
        stats: pl.stats || {},
        matches: 0,
        runs: 0,
        balls: 0,
        wickets: 0,
        overs: 0,
        runsConceded: 0,
        potmCount: 0
      });
    }
  }

  for (const m of allMatches) {
    const stadium = IPL_STADIUMS.find((s) => s.id === m.stadiumId) || IPL_STADIUMS[0];
    const spinBias = (stadium.weights?.spinBowling || 1) >= 1.25 ? 1.28 : 0.92;
    const paceBias = (stadium.weights?.paceBowling || 1) >= 1.25 ? 1.25 : 0.94;

    const sides = [
      { my: m.teamA, opp: m.teamB },
      { my: m.teamB, opp: m.teamA }
    ];

    for (const { my, opp } of sides) {
      const sq = squadLookup.get(my.teamId) || [];
      const entries = sq.map((pl) => playerMap.get(`${my.teamId}:${pl.id}`)).filter(Boolean);
      if (entries.length === 0) continue;

      entries.forEach((e) => { e.matches += 1; });
      if (m.potm?.id) {
        const hero = playerMap.get(`${my.teamId}:${m.potm.id}`);
        if (hero) hero.potmCount += 1;
      }

      // Distribute batting runs across active batters (Top & Middle get larger ball volume than Lower)
      const batWeights = entries.map((e) => {
        if (e.role === 'Bowler' && (e.ratings.batting || 0) < 40) return 0.03;
        const posMul = e.battingPosition === 'Top Order' ? 1.38 : e.battingPosition === 'Middle Order' ? 1.08 : 0.68;
        const srBoost = 0.85 + Math.min(0.45, Math.max(0, (Number(e.stats.strikeRate || 130) - 125) / 140));
        const avgBoost = 0.84 + Math.min(0.42, Math.max(0, (Number(e.stats.average || 24) - 20) / 55));
        const base = Math.max(15, (e.ratings.batting || 50) * posMul * srBoost * avgBoost);
        return base * (0.55 + randFn() * 0.95);
      });
      const totalBatW = batWeights.reduce((a, b) => a + b, 0) || 1;
      const allocBatRuns = Math.max(40, Math.round(my.runs * 0.92));

      entries.forEach((e, idx) => {
        const share = Math.round((batWeights[idx] / totalBatW) * allocBatRuns);
        e.runs += share;
        const effSr = Math.max(105, Math.min(235, Number(e.stats.strikeRate || 135) + (randFn() - 0.5) * 18));
        e.balls += share > 0 ? Math.max(1, Math.round((share / effSr) * 100)) : 0;
      });

      // Distribute wickets taken against opponent across capable bowlers (evaluate raw skill before pitch bias)
      const bowlers = entries
        .map((e) => {
          const isPace = e.bowlingType === 'Pace';
          const isSpin = e.bowlingType === 'Spin';
          const rawSkill = isSpin
            ? (e.ratings.spinBowling || 0)
            : isPace
            ? (e.ratings.paceBowling || 0)
            : Math.max(e.ratings.paceBowling || 0, e.ratings.spinBowling || 0);
          const pitchAdjusted = isSpin
            ? rawSkill * spinBias
            : isPace
            ? rawSkill * paceBias
            : rawSkill;
          const bsr = Number(e.stats?.bowlingStrikeRate || 0);
          const bsrMultiplier = bsr > 0 ? Math.max(0.75, Math.min(1.32, 22.0 / bsr)) : 1.0;
          return { e, rawSkill, skill: pitchAdjusted * bsrMultiplier };
        })
        .filter((x) => x.rawSkill >= 58 || x.e.role === 'Bowler')
        .sort((a, b) => b.skill - a.skill)
        .slice(0, 6);

      if (bowlers.length > 0) {
        const wktsToAssign = Math.max(0, Math.min(10, Number(opp.wkts || 0)));
        const bWeights = bowlers.map((b) => b.skill * (0.65 + randFn() * 0.75));
        const bWeightSum = bWeights.reduce((a, b) => a + b, 0) || 1;
        for (let k = 0; k < wktsToAssign; k++) {
          let rRoll = randFn() * bWeightSum;
          let chosen = bowlers[0].e;
          for (let i = 0; i < bowlers.length; i++) {
            rRoll -= bWeights[i];
            if (rRoll <= 0) {
              chosen = bowlers[i].e;
              break;
            }
          }
          chosen.wickets += 1;
        }
        const totalOvers = 20;
        const mainCount = Math.min(5, bowlers.length);
        const oversEach = totalOvers / mainCount;
        const econSum = bowlers.slice(0, mainCount).reduce((s, b) => s + Number(b.e.stats.economy || 8), 0) || mainCount * 8;
        for (let i = 0; i < mainCount; i++) {
          const b = bowlers[i].e;
          b.overs += oversEach;
          const relEcon = Number(b.stats.economy || 8) / econSum;
          b.runsConceded += Math.round(opp.runs * relEcon * (0.85 + randFn() * 0.3));
        }
      }
    }
  }

  const allPlayers = Array.from(playerMap.values());
  if (allPlayers.length === 0) return null;

  const battersSorted = [...allPlayers]
    .map((p) => ({
      ...p,
      seasonSR: p.balls > 0 ? Math.round((p.runs / p.balls) * 1000) / 10 : Number(p.stats.strikeRate || 0),
      seasonAvg: p.matches > 0 ? Math.round((p.runs / Math.max(1, Math.round(p.matches * 0.72))) * 10) / 10 : 0
    }))
    .sort((a, b) => (b.runs !== a.runs ? b.runs - a.runs : b.seasonSR - a.seasonSR));
  const topBat = battersSorted[0];

  const bowlersSorted = [...allPlayers]
    .filter((p) => p.overs > 0 || p.wickets > 0)
    .map((p) => ({
      ...p,
      seasonEcon: p.overs > 0 ? Math.round((p.runsConceded / p.overs) * 100) / 100 : Number(p.stats.economy || 8)
    }))
    .sort((a, b) => (b.wickets !== a.wickets ? b.wickets - a.wickets : a.seasonEcon - b.seasonEcon));
  const topBowl = bowlersSorted[0] || allPlayers[0];

  const mvpSorted = [...allPlayers]
    .map((p) => {
      const sr = p.balls > 0 ? (p.runs / p.balls) * 100 : 0;
      const econ = p.overs > 0 ? p.runsConceded / p.overs : 99;
      const mvpScore =
        p.runs * 0.14 +
        p.wickets * 3.8 +
        p.potmCount * 20 +
        (p.teamId === championId ? 14 : 0) +
        (p.runs >= 250 && sr >= 155 ? 8 : 0) +
        (p.overs >= 16 && econ <= 7.6 ? 8 : 0);
      return { ...p, seasonSR: Math.round(sr * 10) / 10, mvpScore: Math.round(mvpScore) };
    })
    .sort((a, b) => b.mvpScore - a.mvpScore);
  const topMvp = mvpSorted[0];

  const formatSub = (p) => {
    const parts = [];
    if (p.runs >= 120) parts.push(`${p.runs} Runs`);
    if (p.wickets >= 5) parts.push(`${p.wickets} Wkts`);
    if (p.potmCount > 0) parts.push(`${p.potmCount}x POTM`);
    return parts.join(' • ') || `${p.runs} Runs`;
  };

  return {
    orangeCap: topBat
      ? {
          playerId: topBat.playerId,
          name: topBat.name,
          teamId: topBat.teamId,
          teamName: topBat.teamName,
          teamColor: teamMeta.get(topBat.teamId)?.color || '#f97316',
          matches: topBat.matches,
          runs: topBat.runs,
          strikeRate: topBat.seasonSR,
          average: topBat.seasonAvg
        }
      : null,
    purpleCap: topBowl
      ? {
          playerId: topBowl.playerId,
          name: topBowl.name,
          teamId: topBowl.teamId,
          teamName: topBowl.teamName,
          teamColor: teamMeta.get(topBowl.teamId)?.color || '#a855f7',
          matches: topBowl.matches,
          wickets: topBowl.wickets,
          economy: topBowl.seasonEcon
        }
      : null,
    playerOfTournament: topMvp
      ? {
          playerId: topMvp.playerId,
          name: topMvp.name,
          teamId: topMvp.teamId,
          teamName: topMvp.teamName,
          teamColor: teamMeta.get(topMvp.teamId)?.color || '#fbbf24',
          matches: topMvp.matches,
          runs: topMvp.runs,
          wickets: topMvp.wickets,
          potmCount: topMvp.potmCount,
          mvpScore: topMvp.mvpScore,
          summary: formatSub(topMvp)
        }
      : null
  };
}
