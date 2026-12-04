import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequestAuthenticated } from "@/lib/auth";
import {
  calculateStandings,
  computeLeagueBadges,
  computeSemesterChampionships,
} from "@/lib/standings";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const seasonId = searchParams.get("semesterId") || searchParams.get("seasonId");
    const gameTypeId = searchParams.get("gameTypeId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const [players, gameTypes, seasons, appConfig, sessions] = await Promise.all([
      prisma.player.findMany({
        orderBy: { name: "asc" },
      }),
      prisma.gameType.findMany({
        orderBy: { name: "asc" },
      }),
      prisma.season.findMany({
        orderBy: { startDate: "desc" },
      }),
      prisma.appConfig.findFirst({
        where: { id: "global" },
      }),
      prisma.session.findMany({
        include: {
          results: {
            include: {
              player: true,
            },
            orderBy: { position: "asc" },
          },
          gameType: true,
        },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      }),
    ]);

    // Ensure default card games exist if empty
    let currentGames = gameTypes;
    if (currentGames.length === 0) {
      const defaultGames = [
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
          description: "Fast-paced bluffing game where only the winner takes points",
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
      currentGames = [];
      for (const g of defaultGames) {
        const created = await prisma.gameType.create({ data: g });
        currentGames.push(created);
      }
    }

    // Ensure config exists
    let activeConfig = appConfig;
    if (!activeConfig) {
      activeConfig = await prisma.appConfig.upsert({
        where: { id: "global" },
        create: {
          id: "global",
          showRelegation: true,
          relegationCount: 2,
        },
        update: {},
      });
    }

    // Format sessions for standings engine
    const formattedSessions = sessions.map((s) => ({
      id: s.id,
      gameTypeId: s.gameTypeId,
      seasonId: s.seasonId,
      date: s.date.toISOString(),
      notes: s.notes,
      results: s.results.map((r) => ({
        id: r.id,
        sessionId: r.sessionId,
        playerId: r.playerId,
        position: r.position,
        rawScore: r.rawScore,
      })),
    }));

    const formattedPlayers = players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      color: p.color,
      active: p.active,
      createdAt: p.createdAt,
    }));
    const formattedGames = currentGames.map((g) => ({
      id: g.id,
      name: g.name,
      icon: g.icon,
      description: g.description,
      scoringRule: g.scoringRule,
      accentColor: g.accentColor,
      archived: g.archived,
    }));

    const standings = calculateStandings(
      formattedPlayers,
      formattedGames,
      formattedSessions,
      {
        seasonId: seasonId || undefined,
        gameTypeId: gameTypeId || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }
    );

    const badges = computeLeagueBadges(
      standings,
      formattedSessions,
      formattedGames
    );

    const championships = computeSemesterChampionships(
      formattedPlayers,
      formattedGames,
      formattedSessions,
      seasons.map((s) => ({
        id: s.id,
        name: s.name,
        startDate: s.startDate,
        endDate: s.endDate,
        isActive: s.isActive,
      }))
    );

    const isAdminAuthenticated = isAdminRequestAuthenticated(request, activeConfig.adminPin);

    return NextResponse.json({
      players,
      gameTypes: currentGames,
      semesters: seasons,
      seasons,
      config: {
        id: activeConfig.id,
        adminPin: activeConfig.adminPin ? true : null,
        hasAdminPin: Boolean(activeConfig.adminPin),
        isAdminAuthenticated,
        activeSeasonId: activeConfig.activeSeasonId,
        showRelegation: activeConfig.showRelegation,
        relegationCount: activeConfig.relegationCount,
      },
      sessions,
      standings,
      badges,
      championships,
    });
  } catch (error) {
    console.error("Error in GET /api/league:", error);
    return NextResponse.json(
      { error: "Failed to load league data" },
      { status: 500 }
    );
  }
}
