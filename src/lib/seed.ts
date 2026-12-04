import { prisma } from "./prisma";
import { hashPin } from "./auth";

export async function clearAllData() {
  await prisma.result.deleteMany();
  await prisma.session.deleteMany();
  await prisma.gameType.deleteMany();
  await prisma.player.deleteMany();
  await prisma.season.deleteMany();
  await prisma.appConfig.deleteMany();
}

export async function seedDemoData() {
  await clearAllData();

  // 1. Create Default Semester
  const season = await prisma.season.create({
    data: {
      name: "Semester 5",
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
      isActive: true,
    },
  });

  // Create App Config
  await prisma.appConfig.create({
    data: {
      id: "global",
      activeSeasonId: season.id,
      adminPin: hashPin("1234"),
      showRelegation: true,
      relegationCount: 2,
    },
  });

  // 2. Create 8 Players
  const playersData = [
    { name: "Alex Rivera", avatar: "♠️", color: "#10b981" },
    { name: "Maya Chen", avatar: "♥️", color: "#f59e0b" },
    { name: "Samir Patel", avatar: "♦️", color: "#6366f1" },
    { name: "Elena Rostova", avatar: "♣️", color: "#ec4899" },
    { name: "Marcus Vance", avatar: "👑", color: "#8b5cf6" },
    { name: "Jordan Lee", avatar: "🃏", color: "#06b6d4" },
    { name: "Chloe Bennett", avatar: "🎲", color: "#f97316" },
    { name: "David Kim", avatar: "🏆", color: "#eab308" },
  ];

  const players = [];
  for (const p of playersData) {
    const created = await prisma.player.create({
      data: {
        name: p.name,
        avatar: p.avatar,
        color: p.color,
        active: true,
      },
    });
    players.push(created);
  }

  // 3. Create 4 Game Types
  const gameTypesData = [
    {
      name: "Texas Hold'em Poker",
      icon: "♠️",
      description: "No-Limit Texas Hold'em with chip buy-ins and deep stacks",
      accentColor: "#059669",
      scoringRule: JSON.stringify({
        pointsByPosition: { "1": 5, "2": 3, "3": 1 },
        isWinLossOnly: false,
        useRawScoreTiebreaker: true,
      }),
    },
    {
      name: "Omaha Hold 'em",
      icon: "♦️",
      description: "Pot-Limit Omaha with 4 hole cards and pot buy-ins",
      accentColor: "#0284c7",
      scoringRule: JSON.stringify({
        pointsByPosition: { "1": 5, "2": 3, "3": 1 },
        isWinLossOnly: false,
        useRawScoreTiebreaker: true,
      }),
    },
    {
      name: "Bluff",
      icon: "🃏",
      description: "Fast-paced bluffing game where only the first player to empty their hand wins",
      accentColor: "#7c3aed",
      scoringRule: JSON.stringify({
        pointsByPosition: { "1": 3 },
        isWinLossOnly: true,
        useRawScoreTiebreaker: false,
      }),
    },
    {
      name: "Uno",
      icon: "🎴",
      description: "High-octane party card game with reverse cards and +4 rivalries",
      accentColor: "#dc2626",
      scoringRule: JSON.stringify({
        pointsByPosition: { "1": 3, "2": 2, "3": 1 },
        isWinLossOnly: false,
        useRawScoreTiebreaker: false,
      }),
    },
  ];

  const gameTypes = [];
  for (const g of gameTypesData) {
    const created = await prisma.gameType.create({
      data: g,
    });
    gameTypes.push(created);
  }

  // 4. Generate ~40 Realistic Sessions spread over 60 days
  const sessionNotes = [
    "Epic heads-up battle went down to the river",
    "Wild game night with insane comebacks",
    "Elena caught Marcus bluffing with a 7-high",
    "Quick lunch break match with heavy banter",
    "Alex rivered a flush on the final hand",
    "Maya pulled off a crazy reverse card sweep",
    "Tight 6-player table, took 2 hours to bust out",
    "David played blind all the way to 2nd place",
    "Chloe dominated from start to finish",
    "Friday night championship clash",
    "High stakes match with crazy chip swings",
    "Samir took down the pot with pocket Aces",
  ];

  const now = Date.now();
  const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;

  for (let i = 0; i < 40; i++) {
    // Pick game type: Texas Hold'em (35%), Omaha (25%), Bluff (20%), Uno (20%)
    const rand = Math.random();
    let gameIndex = 0;
    if (rand < 0.35) gameIndex = 0; // Texas Hold'em
    else if (rand < 0.60) gameIndex = 1; // Omaha Hold 'em
    else if (rand < 0.80) gameIndex = 2; // Bluff
    else gameIndex = 3; // Uno

    const game = gameTypes[gameIndex];

    // Pick 4 to 6 random participants
    const shuffledPlayers = [...players].sort(() => 0.5 - Math.random());
    const participantCount = Math.floor(Math.random() * 3) + 4; // 4 to 6
    const participants = shuffledPlayers.slice(0, participantCount);

    // Calculate timestamp (chronologically ordered with some jitter)
    const progressRatio = i / 40; // 0 to 1
    const sessionTime = new Date(now - sixtyDaysMs + progressRatio * sixtyDaysMs + (Math.random() * 86400000));

    const note = sessionNotes[i % sessionNotes.length];

    const session = await prisma.session.create({
      data: {
        gameTypeId: game.id,
        seasonId: season.id,
        date: sessionTime,
        notes: note,
      },
    });

    // Create results for each participant with position 1 to N
    // Poker / Omaha has chips (+350, +150, -50, -150, -300)
    for (let pIndex = 0; pIndex < participants.length; pIndex++) {
      const position = pIndex + 1;
      let rawScore: number | null = null;

      if (game.name.includes("Poker") || game.name.includes("Omaha") || game.name.includes("Hold 'em")) {
        if (position === 1) rawScore = Math.floor(Math.random() * 300) + 200;
        else if (position === 2) rawScore = Math.floor(Math.random() * 150) + 50;
        else if (position === 3) rawScore = Math.floor(Math.random() * 50) - 25;
        else rawScore = -1 * (Math.floor(Math.random() * 150) + 50);
      }

      await prisma.result.create({
        data: {
          sessionId: session.id,
          playerId: participants[pIndex].id,
          position,
          rawScore,
        },
      });
    }
  }

  return { success: true, playersCount: players.length, gameTypesCount: gameTypes.length, sessionsCount: 40 };
}
