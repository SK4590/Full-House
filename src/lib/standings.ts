// Pure Standings Calculation Module for Card Game League
// Fully tested, deterministic, and supports multi-tier tiebreaking

export interface ScoringRule {
  pointsByPosition: Record<string, number>; // e.g. { "1": 3, "2": 2, "3": 1 }
  isWinLossOnly?: boolean;
  useRawScoreTiebreaker?: boolean;
}

export interface PlayerData {
  id: string;
  name: string;
  avatar: string;
  color: string;
  active: boolean;
  createdAt?: string | Date;
}

export interface GameTypeData {
  id: string;
  name: string;
  icon: string;
  description?: string | null;
  scoringRule: string | ScoringRule;
  accentColor: string;
  archived?: boolean;
}

export interface SessionResultData {
  id?: string;
  sessionId?: string;
  playerId: string;
  position: number;
  rawScore?: number | null;
}

export interface SessionData {
  id: string;
  gameTypeId: string;
  seasonId?: string | null;
  date: string | Date;
  createdAt?: string | Date;
  notes?: string | null;
  results: SessionResultData[];
}

export interface FormItem {
  result: "W" | "P" | "L"; // W = 1st, P = 2nd or 3rd (podium), L = 4th+ or loss
  position: number;
  date: string;
  gameTypeId: string;
  sessionId: string;
  rawScore?: number | null;
  pointsEarned: number;
}

export interface PlayerStanding {
  rank: number;
  previousRank: number | null;
  rankChange: number; // positive = climbed, negative = dropped, 0 = unchanged
  player: PlayerData;
  played: number;
  won: number;
  second: number;
  third: number;
  lost: number;
  points: number;
  winRate: number; // percentage 0 - 100
  podiumRate: number; // percentage 0 - 100
  rawScoreTotal: number;
  form: FormItem[]; // Last 5 matches (chronological, oldest to newest)
  currentStreak: number;
  longestStreak: number;
  bestFinish: number | null;
}

export interface SeasonData {
  id: string;
  name: string;
  startDate: string | Date;
  endDate?: string | Date | null;
  isActive: boolean;
}

export interface SemesterChampionship {
  seasonId: string;
  seasonName: string;
  startDate: string;
  champion: PlayerData;
  points: number;
  won: number;
  played: number;
  winRate: number;
}

export interface HeadToHeadComparison {
  playerA: PlayerData;
  playerB: PlayerData;
  matchesTogether: number;
  playerAHigherFinishes: number;
  playerBHigherFinishes: number;
  playerAPointsAgainst: number;
  playerBPointsAgainst: number;
  recentMatches: {
    sessionId: string;
    gameTypeId: string;
    date: string;
    playerAPosition: number;
    playerBPosition: number;
    notes?: string | null;
  }[];
}

export function parseScoringRule(rule: string | ScoringRule | undefined): ScoringRule {
  const defaultRule: ScoringRule = {
    pointsByPosition: { "1": 3, "2": 2, "3": 1 },
    isWinLossOnly: false,
    useRawScoreTiebreaker: false,
  };

  if (!rule) return defaultRule;
  if (typeof rule === "object") {
    return {
      pointsByPosition: rule.pointsByPosition || defaultRule.pointsByPosition,
      isWinLossOnly: Boolean(rule.isWinLossOnly),
      useRawScoreTiebreaker: Boolean(rule.useRawScoreTiebreaker),
    };
  }

  try {
    const parsed = JSON.parse(rule);
    return {
      pointsByPosition: parsed.pointsByPosition || defaultRule.pointsByPosition,
      isWinLossOnly: Boolean(parsed.isWinLossOnly),
      useRawScoreTiebreaker: Boolean(parsed.useRawScoreTiebreaker),
    };
  } catch {
    return defaultRule;
  }
}

export function calculatePointsForPosition(
  position: number,
  scoringRule: ScoringRule,
  participantCount?: number
): number {
  if (scoringRule.isWinLossOnly) {
    return position === 1 ? (scoringRule.pointsByPosition["1"] ?? 3) : 0;
  }

  const strPos = String(position);
  if (scoringRule.pointsByPosition[strPos] !== undefined) {
    return scoringRule.pointsByPosition[strPos];
  }

  return 0;
}

// Compute head-to-head score between two players across given sessions
export function computeHeadToHead(
  playerA: PlayerData,
  playerB: PlayerData,
  sessions: SessionData[],
  gameTypesMap: Map<string, GameTypeData>
): HeadToHeadComparison {
  let matchesTogether = 0;
  let playerAHigherFinishes = 0;
  let playerBHigherFinishes = 0;
  let playerAPointsAgainst = 0;
  let playerBPointsAgainst = 0;
  const recentMatches: HeadToHeadComparison["recentMatches"] = [];

  // Sort sessions chronologically descending for recent matches
  const sortedSessions = [...sessions].sort((a, b) => {
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    if (timeA !== timeB) return timeB - timeA;
    const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return createdB - createdA;
  });

  for (const session of sortedSessions) {
    const resA = session.results.find((r) => r.playerId === playerA.id);
    const resB = session.results.find((r) => r.playerId === playerB.id);

    if (resA && resB) {
      matchesTogether++;
      if (resA.position < resB.position) {
        playerAHigherFinishes++;
      } else if (resB.position < resA.position) {
        playerBHigherFinishes++;
      }

      const gameType = gameTypesMap.get(session.gameTypeId);
      const rule = parseScoringRule(gameType?.scoringRule);
      playerAPointsAgainst += calculatePointsForPosition(resA.position, rule, session.results.length);
      playerBPointsAgainst += calculatePointsForPosition(resB.position, rule, session.results.length);

      recentMatches.push({
        sessionId: session.id,
        gameTypeId: session.gameTypeId,
        date: new Date(session.date).toISOString(),
        playerAPosition: resA.position,
        playerBPosition: resB.position,
        notes: session.notes,
      });
    }
  }

  return {
    playerA,
    playerB,
    matchesTogether,
    playerAHigherFinishes,
    playerBHigherFinishes,
    playerAPointsAgainst,
    playerBPointsAgainst,
    recentMatches,
  };
}

// Core standings calculation function
export function calculateStandings(
  players: PlayerData[],
  gameTypes: GameTypeData[],
  sessions: SessionData[],
  options?: {
    gameTypeId?: string | null;
    seasonId?: string | null;
    startDate?: Date | string | null;
    endDate?: Date | string | null;
    includeArchivedPlayers?: boolean;
    includeZeroPlayed?: boolean;
    baselineSessions?: SessionData[]; // Prior sessions to compare rank changes
    skipBaseline?: boolean;
  }
): PlayerStanding[] {
  const gameTypesMap = new Map<string, GameTypeData>(
    gameTypes.map((gt) => [gt.id, gt])
  );

  // Filter active players if not requested
  const filteredPlayers = players.filter(
    (p) => options?.includeArchivedPlayers || p.active
  );

  // Filter sessions based on options
  const filteredSessions = sessions.filter((s) => {
    if (options?.gameTypeId && s.gameTypeId !== options.gameTypeId) return false;
    if (options?.seasonId && s.seasonId !== options.seasonId) return false;
    const sessionDate = new Date(s.date).getTime();
    if (options?.startDate && sessionDate < new Date(options.startDate).getTime()) return false;
    if (options?.endDate && sessionDate > new Date(options.endDate).getTime()) return false;
    return true;
  });

  // Sort sessions chronologically (oldest to newest)
  const sortedSessions = [...filteredSessions].sort((a, b) => {
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    if (timeA !== timeB) return timeA - timeB;
    const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return createdA - createdB;
  });

  // Accumulate stats per player
  type PlayerStatsAccumulator = {
    player: PlayerData;
    played: number;
    won: number;
    second: number;
    third: number;
    lost: number;
    points: number;
    rawScoreTotal: number;
    form: FormItem[];
    currentStreak: number;
    longestStreak: number;
    tempStreak: number;
    bestFinish: number | null;
  };

  const statsMap = new Map<string, PlayerStatsAccumulator>();

  for (const player of filteredPlayers) {
    statsMap.set(player.id, {
      player,
      played: 0,
      won: 0,
      second: 0,
      third: 0,
      lost: 0,
      points: 0,
      rawScoreTotal: 0,
      form: [],
      currentStreak: 0,
      longestStreak: 0,
      tempStreak: 0,
      bestFinish: null,
    });
  }

  for (const session of sortedSessions) {
    const gameType = gameTypesMap.get(session.gameTypeId);
    const rule = parseScoringRule(gameType?.scoringRule);

    for (const result of session.results) {
      const stats = statsMap.get(result.playerId);
      if (!stats) continue;

      stats.played++;
      const pos = result.position;

      if (stats.bestFinish === null || pos < stats.bestFinish) {
        stats.bestFinish = pos;
      }

      if (pos === 1) {
        stats.won++;
        stats.tempStreak++;
        if (stats.tempStreak > stats.longestStreak) {
          stats.longestStreak = stats.tempStreak;
        }
      } else {
        stats.tempStreak = 0;
        if (pos === 2) stats.second++;
        else if (pos === 3) stats.third++;
        else stats.lost++;
      }

      const pts = calculatePointsForPosition(pos, rule, session.results.length);
      stats.points += pts;

      if (result.rawScore !== undefined && result.rawScore !== null) {
        stats.rawScoreTotal += result.rawScore;
      }

      // Determine form tag: W (1st), P (2nd/3rd podium), L (4th+)
      let formResult: "W" | "P" | "L" = "L";
      if (pos === 1) formResult = "W";
      else if (pos === 2 || pos === 3) formResult = "P";

      stats.form.push({
        result: formResult,
        position: pos,
        date: new Date(session.date).toISOString(),
        gameTypeId: session.gameTypeId,
        sessionId: session.id,
        rawScore: result.rawScore,
        pointsEarned: pts,
      });
    }
  }

  // Finalize streaks & form
  for (const stats of statsMap.values()) {
    stats.currentStreak = stats.tempStreak;
    // Keep last 5 matches for form
    stats.form = stats.form.slice(-5);
  }

  // Convert to intermediate standings array, excluding players with 0 matches in the filtered scope
  const standingsRaw = Array.from(statsMap.values())
    .filter((acc) => options?.includeZeroPlayed || acc.played > 0)
    .map((acc) => {
    const winRate = acc.played > 0 ? (acc.won / acc.played) * 100 : 0;
    const podiumRate = acc.played > 0 ? ((acc.won + acc.second + acc.third) / acc.played) * 100 : 0;

    return {
      player: acc.player,
      played: acc.played,
      won: acc.won,
      second: acc.second,
      third: acc.third,
      lost: acc.lost,
      points: acc.points,
      winRate: Number(winRate.toFixed(1)),
      podiumRate: Number(podiumRate.toFixed(1)),
      rawScoreTotal: acc.rawScoreTotal,
      form: acc.form,
      currentStreak: acc.currentStreak,
      longestStreak: statsMap.get(acc.player.id)?.longestStreak ?? 0,
      bestFinish: acc.bestFinish,
    };
  });

  // Multi-tier Tiebreaker Sorting:
  // 1. points (descending)
  // 2. won (descending)
  // 3. winRate (descending)
  // 4. rawScoreTotal (descending)
  // 5. head-to-head (matches together finish comparison)
  // 6. name (alphabetical ascending)
  standingsRaw.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    if (b.winRate !== a.winRate) return b.winRate - a.winRate;
    if (b.rawScoreTotal !== a.rawScoreTotal) return b.rawScoreTotal - a.rawScoreTotal;

    // Head to head tiebreaker
    const h2h = computeHeadToHead(a.player, b.player, sortedSessions, gameTypesMap);
    if (h2h.playerAHigherFinishes !== h2h.playerBHigherFinishes) {
      return h2h.playerBHigherFinishes - h2h.playerAHigherFinishes;
    }

    return a.player.name.localeCompare(b.player.name);
  });

  // Calculate baseline previous rankings for rankChange arrows
  // If baseline sessions not explicitly given, derive baseline as all sessions except the last 3 (or 7 days ago)
  let previousRanksMap = new Map<string, number>();

  if (options?.skipBaseline) {
    return standingsRaw.map((entry, index) => ({
      rank: index + 1,
      previousRank: null,
      rankChange: 0,
      ...entry,
    }));
  }

  if (options?.baselineSessions) {
    const baselineStandings = calculateStandings(
      filteredPlayers,
      gameTypes,
      options.baselineSessions,
      {
        gameTypeId: options.gameTypeId,
        seasonId: options.seasonId,
        includeArchivedPlayers: options.includeArchivedPlayers,
        skipBaseline: true,
      }
    );
    for (const b of baselineStandings) {
      previousRanksMap.set(b.player.id, b.rank);
    }
  } else if (sortedSessions.length > 1) {
    // Take sessions excluding the latest session or the latest week
    const latestDate = new Date(sortedSessions[sortedSessions.length - 1].date).getTime();
    const oneWeekAgo = latestDate - 7 * 24 * 60 * 60 * 1000;
    const priorSessions = sortedSessions.filter(
      (s) => new Date(s.date).getTime() < oneWeekAgo || sortedSessions.length <= 3
    );

    const baselinePool =
      priorSessions.length > 0 ? priorSessions : sortedSessions.slice(0, Math.max(1, sortedSessions.length - 2));

    const baselineStandings = calculateStandings(
      filteredPlayers,
      gameTypes,
      baselinePool,
      {
        gameTypeId: options?.gameTypeId,
        seasonId: options?.seasonId,
        includeArchivedPlayers: options?.includeArchivedPlayers,
        skipBaseline: true,
      }
    );
    for (const b of baselineStandings) {
      previousRanksMap.set(b.player.id, b.rank);
    }
  }

  // Assign ranks & compute rank changes
  return standingsRaw.map((entry, index) => {
    const rank = index + 1;
    const previousRank = previousRanksMap.get(entry.player.id) ?? null;
    let rankChange = 0;
    if (previousRank !== null) {
      rankChange = previousRank - rank; // e.g., was 4th, now 2nd -> 4 - 2 = +2
    }

    return {
      rank,
      previousRank,
      rankChange,
      ...entry,
    };
  });
}

// Auto-generated badges calculator
export interface LeagueBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  playerId: string;
  playerName: string;
  playerAvatar: string;
  metric: string;
}

export function computeLeagueBadges(
  standings: PlayerStanding[],
  sessions: SessionData[],
  gameTypes: GameTypeData[]
): LeagueBadge[] {
  const badges: LeagueBadge[] = [];
  if (standings.length === 0 || sessions.length === 0) return badges;

  const gameTypesMap = new Map<string, GameTypeData>(gameTypes.map((g) => [g.id, g]));

  // 1. "Poker Face" - Most Poker wins
  const pokerGame = gameTypes.find((g) => g.name.toLowerCase().includes("poker"));
  if (pokerGame) {
    const pokerWinsMap = new Map<string, number>();
    for (const s of sessions) {
      if (s.gameTypeId === pokerGame.id) {
        const winner = s.results.find((r) => r.position === 1);
        if (winner) {
          pokerWinsMap.set(winner.playerId, (pokerWinsMap.get(winner.playerId) ?? 0) + 1);
        }
      }
    }
    let topPokerId = "";
    let maxPokerWins = 0;
    for (const [pId, wins] of pokerWinsMap.entries()) {
      if (wins > maxPokerWins) {
        maxPokerWins = wins;
        topPokerId = pId;
      }
    }
    const topPlayer = standings.find((s) => s.player.id === topPokerId);
    if (topPlayer && maxPokerWins > 0) {
      badges.push({
        id: "poker_face",
        title: "Poker Face",
        description: "Most dominant at Texas Hold'em",
        icon: "♠️",
        playerId: topPlayer.player.id,
        playerName: topPlayer.player.name,
        playerAvatar: topPlayer.player.avatar,
        metric: `${maxPokerWins} wins`,
      });
    }
  }

  // 2. "Hot Streak" - Longest or active win streak
  const bestStreakPlayer = [...standings]
    .filter((s) => s.longestStreak > 0)
    .sort((a, b) => b.longestStreak - a.longestStreak || b.currentStreak - a.currentStreak)[0];

  if (bestStreakPlayer && bestStreakPlayer.longestStreak >= 2) {
    badges.push({
      id: "hot_streak",
      title: "Hot Streak",
      description: "Highest consecutive match winning streak",
      icon: "🔥",
      playerId: bestStreakPlayer.player.id,
      playerName: bestStreakPlayer.player.name,
      playerAvatar: bestStreakPlayer.player.avatar,
      metric: `${bestStreakPlayer.longestStreak} in a row`,
    });
  }

  // 3. "Bluff Master" - Most Bluff wins
  const bluffGame = gameTypes.find((g) =>
    g.name.toLowerCase().includes("bluff") || g.name.toLowerCase().includes("cheat")
  );
  if (bluffGame) {
    const bluffWinsMap = new Map<string, number>();
    for (const s of sessions) {
      if (s.gameTypeId === bluffGame.id) {
        const winner = s.results.find((r) => r.position === 1);
        if (winner) {
          bluffWinsMap.set(winner.playerId, (bluffWinsMap.get(winner.playerId) ?? 0) + 1);
        }
      }
    }
    let topBluffId = "";
    let maxBluffWins = 0;
    for (const [pId, wins] of bluffWinsMap.entries()) {
      if (wins > maxBluffWins) {
        maxBluffWins = wins;
        topBluffId = pId;
      }
    }
    const topPlayer = standings.find((s) => s.player.id === topBluffId);
    if (topPlayer && maxBluffWins > 0) {
      badges.push({
        id: "bluff_master",
        title: "Bluff Master",
        description: "King of deceit and reading tells",
        icon: "🎭",
        playerId: topPlayer.player.id,
        playerName: topPlayer.player.name,
        playerAvatar: topPlayer.player.avatar,
        metric: `${maxBluffWins} wins`,
      });
    }
  }

  // 4. "Mr. Consistent" - Highest Podium finish percentage (minimum 3 games played)
  const activePlayers = standings.filter((s) => s.played >= 3);
  if (activePlayers.length > 0) {
    const mostConsistent = [...activePlayers].sort(
      (a, b) => b.podiumRate - a.podiumRate || b.played - a.played
    )[0];
    if (mostConsistent) {
      badges.push({
        id: "mr_consistent",
        title: "Mr. Consistent",
        description: "Highest top-3 podium finish rate",
        icon: "🎯",
        playerId: mostConsistent.player.id,
        playerName: mostConsistent.player.name,
        playerAvatar: mostConsistent.player.avatar,
        metric: `${mostConsistent.podiumRate}% podiums`,
      });
    }
  }

  // 5. "Wooden Spoon" - Most finishes outside podium (minimum 3 games)
  if (activePlayers.length > 0) {
    const woodenSpoon = [...activePlayers].sort(
      (a, b) => b.lost - a.lost || a.points - b.points
    )[0];
    if (woodenSpoon && woodenSpoon.lost > 0) {
      badges.push({
        id: "wooden_spoon",
        title: "Wooden Spoon",
        description: "Character builder: most tough luck defeats",
        icon: "🥄",
        playerId: woodenSpoon.player.id,
        playerName: woodenSpoon.player.name,
        playerAvatar: woodenSpoon.player.avatar,
        metric: `${woodenSpoon.lost} losses`,
      });
    }
  }

  // 6. "Comeback King" - Highest recent form surge
  const surgePlayer = [...standings]
    .filter((s) => s.form.length >= 3)
    .sort((a, b) => {
      const aRecentWins = a.form.slice(-3).filter((f) => f.result === "W").length;
      const bRecentWins = b.form.slice(-3).filter((f) => f.result === "W").length;
      return bRecentWins - aRecentWins || b.points - a.points;
    })[0];
  if (surgePlayer) {
    badges.push({
      id: "comeback_king",
      title: "Comeback King",
      description: "Hottest form over recent game nights",
      icon: "👑",
      playerId: surgePlayer.player.id,
      playerName: surgePlayer.player.name,
      playerAvatar: surgePlayer.player.avatar,
      metric: "Surging form",
    });
  }

  return badges;
}

/**
 * Determine the #1 champion for every completed (inactive) semester that has at least one match.
 * Ordered newest-first so index 0 is the current defending champion.
 */
export function computeSemesterChampionships(
  players: PlayerData[],
  gameTypes: GameTypeData[],
  sessions: SessionData[],
  seasons: SeasonData[]
): SemesterChampionship[] {
  const completedSeasons = [...seasons]
    .filter((s) => !s.isActive)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

  const championships: SemesterChampionship[] = [];

  for (const season of completedSeasons) {
    const seasonStandings = calculateStandings(players, gameTypes, sessions, {
      seasonId: season.id,
      includeArchivedPlayers: true,
      skipBaseline: true,
    });

    if (seasonStandings.length > 0) {
      const winner = seasonStandings[0];
      championships.push({
        seasonId: season.id,
        seasonName: season.name,
        startDate: new Date(season.startDate).toISOString(),
        champion: winner.player,
        points: winner.points,
        won: winner.won,
        played: winner.played,
        winRate: winner.winRate,
      });
    }
  }

  return championships;
}
