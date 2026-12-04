import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  calculateStandings,
  computeHeadToHead,
  computeLeagueBadges,
  computeSemesterChampionships,
  parseScoringRule,
  calculatePointsForPosition,
  PlayerData,
  GameTypeData,
  SessionData,
  SeasonData,
} from "./standings";

describe("Standings Pure Calculation Engine", () => {
  const dummyPlayers: PlayerData[] = [
    { id: "p1", name: "Alice", avatar: "♠️", color: "#10b981", active: true },
    { id: "p2", name: "Bob", avatar: "♥️", color: "#3b82f6", active: true },
    { id: "p3", name: "Charlie", avatar: "♦️", color: "#f59e0b", active: true },
    { id: "p4", name: "Diana", avatar: "♣️", color: "#ec4899", active: true },
  ];

  const standardGame: GameTypeData = {
    id: "g1",
    name: "Standard Poker",
    icon: "♠️",
    accentColor: "#10b981",
    scoringRule: JSON.stringify({
      pointsByPosition: { "1": 3, "2": 2, "3": 1 },
      isWinLossOnly: false,
    }),
  };

  const winLossGame: GameTypeData = {
    id: "g2",
    name: "Bluff",
    icon: "🃏",
    accentColor: "#8b5cf6",
    scoringRule: JSON.stringify({
      pointsByPosition: { "1": 3 },
      isWinLossOnly: true,
    }),
  };

  test("scoring rule parser falls back gracefully to defaults", () => {
    const parsed = parseScoringRule(undefined);
    assert.equal(parsed.pointsByPosition["1"], 3);
    assert.equal(parsed.pointsByPosition["2"], 2);
    assert.equal(parsed.pointsByPosition["3"], 1);

    const custom = parseScoringRule('{"pointsByPosition":{"1":5,"2":3}}');
    assert.equal(custom.pointsByPosition["1"], 5);
    assert.equal(custom.pointsByPosition["2"], 3);
  });

  test("calculates points accurately for standard and win-loss games", () => {
    const stdRule = parseScoringRule(standardGame.scoringRule);
    assert.equal(calculatePointsForPosition(1, stdRule), 3);
    assert.equal(calculatePointsForPosition(2, stdRule), 2);
    assert.equal(calculatePointsForPosition(3, stdRule), 1);
    assert.equal(calculatePointsForPosition(4, stdRule), 0);

    const wlRule = parseScoringRule(winLossGame.scoringRule);
    assert.equal(calculatePointsForPosition(1, wlRule), 3);
    assert.equal(calculatePointsForPosition(2, wlRule), 0);
  });

  test("correctly tallies matches, points, winRate and rank order", () => {
    const sessions: SessionData[] = [
      {
        id: "s1",
        gameTypeId: "g1",
        date: "2026-01-01T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 }, // Alice: 3pts
          { playerId: "p2", position: 2 }, // Bob: 2pts
          { playerId: "p3", position: 3 }, // Charlie: 1pt
          { playerId: "p4", position: 4 }, // Diana: 0pts
        ],
      },
      {
        id: "s2",
        gameTypeId: "g1",
        date: "2026-01-02T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 }, // Alice: 3pts (total 6)
          { playerId: "p3", position: 2 }, // Charlie: 2pts (total 3)
          { playerId: "p2", position: 3 }, // Bob: 1pt (total 3)
          { playerId: "p4", position: 4 }, // Diana: 0pts (total 0)
        ],
      },
    ];

    const standings = calculateStandings(dummyPlayers, [standardGame], sessions);

    assert.equal(standings[0].player.name, "Alice");
    assert.equal(standings[0].points, 6);
    assert.equal(standings[0].won, 2);
    assert.equal(standings[0].winRate, 100);
    assert.equal(standings[0].rank, 1);

    // Diana in 4th place
    assert.equal(standings[3].player.name, "Diana");
    assert.equal(standings[3].points, 0);
    assert.equal(standings[3].lost, 2);
  });

  test("tiebreakers: points > wins > winRate > rawScoreDiff > head-to-head > name", () => {
    // Both Alice and Bob have 3 points. Alice has 1 win in 2 games (win rate 50%).
    // Bob has 0 wins, three 3rd places (win rate 0%). Alice must be ahead on wins.
    const sessions1: SessionData[] = [
      {
        id: "s1",
        gameTypeId: "g1",
        date: "2026-01-01T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 }, // Alice wins: 3 pts (played 1, won 1)
          { playerId: "p2", position: 4 }, // Bob 4th: 0 pts
        ],
      },
      {
        id: "s2",
        gameTypeId: "g1",
        date: "2026-01-02T10:00:00Z",
        results: [
          { playerId: "p1", position: 4 }, // Alice 4th: 0 pts (played 2, won 1, pts 3)
          { playerId: "p2", position: 3 }, // Bob 3rd: 1 pt
        ],
      },
      {
        id: "s3",
        gameTypeId: "g1",
        date: "2026-01-03T10:00:00Z",
        results: [
          { playerId: "p2", position: 2 }, // Bob 2nd: 2 pts (Bob total 3 pts, won 0)
        ],
      },
    ];

    const standings1 = calculateStandings(
      [dummyPlayers[0], dummyPlayers[1]],
      [standardGame],
      sessions1
    );
    assert.equal(standings1[0].player.id, "p1"); // Alice ahead because she has 1 win vs Bob's 0 wins

    // Test raw score tiebreaker: Same points, same wins, same win rate, but higher raw chips
    const sessionsRaw: SessionData[] = [
      {
        id: "s1",
        gameTypeId: "g1",
        date: "2026-01-01T10:00:00Z",
        results: [
          { playerId: "p1", position: 1, rawScore: 100 }, // Alice: 3pts, +100
          { playerId: "p2", position: 1, rawScore: 250 }, // Bob: 3pts, +250
        ],
      },
    ];
    const standingsRawResult = calculateStandings(
      [dummyPlayers[0], dummyPlayers[1]],
      [standardGame],
      sessionsRaw
    );
    assert.equal(standingsRawResult[0].player.id, "p2"); // Bob ahead on raw chips

    // Test head-to-head tiebreaker:
    // Both Alice and Bob have 3 points, 1 win, 1 match, 0 rawScore.
    // In a direct match where Alice was 1st and Bob was 2nd:
    const sessionsH2H: SessionData[] = [
      {
        id: "s_h2h",
        gameTypeId: "g1",
        date: "2026-01-01T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 2 },
        ],
      },
    ];
    // If scoring gave 3 pts to both:
    const equalGame: GameTypeData = {
      id: "g_eq",
      name: "Equal pts",
      icon: "🃏",
      accentColor: "#fff",
      scoringRule: JSON.stringify({ pointsByPosition: { "1": 3, "2": 3 } }),
    };
    const standingsH2H = calculateStandings(
      [dummyPlayers[0], dummyPlayers[1]],
      [equalGame],
      sessionsH2H
    );
    assert.equal(standingsH2H[0].player.id, "p1"); // Alice finished higher in head to head
  });

  test("tracks win streaks and recent form correctly", () => {
    const streakSessions: SessionData[] = [
      {
        id: "s1",
        gameTypeId: "g1",
        date: "2026-01-01T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 2 },
        ],
      },
      {
        id: "s2",
        gameTypeId: "g1",
        date: "2026-01-02T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 2 },
        ],
      },
      {
        id: "s3",
        gameTypeId: "g1",
        date: "2026-01-03T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 2 },
        ],
      },
      {
        id: "s4",
        gameTypeId: "g1",
        date: "2026-01-04T10:00:00Z",
        results: [
          { playerId: "p1", position: 4 }, // Alice streak broken
          { playerId: "p2", position: 1 }, // Bob wins
        ],
      },
    ];

    const standings = calculateStandings(
      [dummyPlayers[0], dummyPlayers[1]],
      [standardGame],
      streakSessions
    );

    const alice = standings.find((s) => s.player.id === "p1")!;
    const bob = standings.find((s) => s.player.id === "p2")!;

    assert.equal(alice.longestStreak, 3);
    assert.equal(alice.currentStreak, 0);
    assert.equal(bob.currentStreak, 1);

    // Form check: Alice last 4 matches: W, W, W, L
    assert.equal(alice.form.length, 4);
    assert.equal(alice.form[3].result, "L");
    assert.equal(alice.form[0].result, "W");
  });

  test("head-to-head helper compares two players accurately", () => {
    const sessions: SessionData[] = [
      {
        id: "s1",
        gameTypeId: "g1",
        date: "2026-01-01T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 3 },
        ],
      },
      {
        id: "s2",
        gameTypeId: "g1",
        date: "2026-01-02T10:00:00Z",
        results: [
          { playerId: "p1", position: 2 },
          { playerId: "p2", position: 1 },
        ],
      },
    ];

    const map = new Map([[standardGame.id, standardGame]]);
    const h2h = computeHeadToHead(dummyPlayers[0], dummyPlayers[1], sessions, map);

    assert.equal(h2h.matchesTogether, 2);
    assert.equal(h2h.playerAHigherFinishes, 1);
    assert.equal(h2h.playerBHigherFinishes, 1);
    assert.equal(h2h.recentMatches.length, 2);
  });

  test("generates league badges correctly", () => {
    const pokerGame: GameTypeData = {
      id: "poker",
      name: "Texas Hold'em Poker",
      icon: "♠️",
      accentColor: "#10b981",
      scoringRule: JSON.stringify({ pointsByPosition: { "1": 3, "2": 2 } }),
    };

    const sessions: SessionData[] = [
      {
        id: "s1",
        gameTypeId: "poker",
        date: "2026-01-01T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 4 },
        ],
      },
      {
        id: "s2",
        gameTypeId: "poker",
        date: "2026-01-02T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 4 },
        ],
      },
      {
        id: "s3",
        gameTypeId: "poker",
        date: "2026-01-03T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 4 },
        ],
      },
    ];

    const standings = calculateStandings(
      [dummyPlayers[0], dummyPlayers[1]],
      [pokerGame],
      sessions
    );

    const badges = computeLeagueBadges(standings, sessions, [pokerGame]);
    const pokerBadge = badges.find((b) => b.id === "poker_face");
    const streakBadge = badges.find((b) => b.id === "hot_streak");
    const woodenSpoon = badges.find((b) => b.id === "wooden_spoon");

    assert.ok(pokerBadge);
    assert.equal(pokerBadge.playerName, "Alice");
    assert.ok(streakBadge);
    assert.equal(streakBadge.playerName, "Alice");
    assert.ok(woodenSpoon);
    assert.equal(woodenSpoon.playerName, "Bob");
  });

  test("excludes players with 0 matches in filtered season or game", () => {
    const newJoiner: PlayerData = {
      id: "p5",
      name: "Adesh",
      avatar: "⚡",
      color: "#8b5cf6",
      active: true,
    };

    const sessions: SessionData[] = [
      {
        id: "sem5_1",
        gameTypeId: "g1",
        seasonId: "sem5",
        date: "2026-10-26T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 },
          { playerId: "p2", position: 2 },
        ],
      },
      {
        id: "sem6_1",
        gameTypeId: "g1",
        seasonId: "sem6",
        date: "2026-12-02T10:00:00Z",
        results: [
          { playerId: "p1", position: 2 },
          { playerId: "p5", position: 1 },
        ],
      },
    ];

    const allPlayers = [dummyPlayers[0], dummyPlayers[1], newJoiner];

    // Semester 5: Adesh has 0 matches, must NOT appear
    const sem5Standings = calculateStandings(allPlayers, [standardGame], sessions, {
      seasonId: "sem5",
    });
    assert.equal(sem5Standings.length, 2);
    assert.equal(sem5Standings.some((s) => s.player.id === "p5"), false);

    // Semester 6: Adesh played, Alice played, Bob did NOT play -> Bob must NOT appear
    const sem6Standings = calculateStandings(allPlayers, [standardGame], sessions, {
      seasonId: "sem6",
    });
    assert.equal(sem6Standings.length, 2);
    assert.equal(sem6Standings[0].player.name, "Adesh");
    assert.equal(sem6Standings.some((s) => s.player.id === "p2"), false);

    // All Time: all 3 players appear
    const allTimeStandings = calculateStandings(allPlayers, [standardGame], sessions);
    assert.equal(allTimeStandings.length, 3);
  });

  test("computes completed semester championships and defending champion", () => {
    const seasons: SeasonData[] = [
      { id: "sem5", name: "Semester 5", startDate: "2026-10-26T00:00:00Z", isActive: false },
      { id: "sem6", name: "Semester 6", startDate: "2026-12-02T00:00:00Z", isActive: true },
    ];
    const sessions: SessionData[] = [
      {
        id: "s5_1",
        gameTypeId: "g1",
        seasonId: "sem5",
        date: "2026-11-01T10:00:00Z",
        results: [
          { playerId: "p1", position: 1 }, // Alice 3pts
          { playerId: "p2", position: 2 }, // Bob 2pts
        ],
      },
      {
        id: "s6_1",
        gameTypeId: "g1",
        seasonId: "sem6",
        date: "2026-12-02T10:00:00Z",
        results: [
          { playerId: "p2", position: 1 }, // Bob leads active Semester 6
          { playerId: "p1", position: 2 },
        ],
      },
    ];

    const champs = computeSemesterChampionships(
      [dummyPlayers[0], dummyPlayers[1]],
      [standardGame],
      sessions,
      seasons
    );

    // Only completed Semester 5 is crowned; active Semester 6 is excluded
    assert.equal(champs.length, 1);
    assert.equal(champs[0].seasonName, "Semester 5");
    assert.equal(champs[0].champion.id, "p1");
    assert.equal(champs[0].points, 3);
  });
});
