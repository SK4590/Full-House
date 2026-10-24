import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateStandings, computeLeagueBadges } from "@/lib/standings";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const seasonId = searchParams.get("seasonId");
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
        orderBy: { date: "desc" },
      }),
    ]);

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

    const standings = calculateStandings(
      players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        color: p.color,
        active: p.active,
        createdAt: p.createdAt,
      })),
      gameTypes.map((g) => ({
        id: g.id,
        name: g.name,
        icon: g.icon,
        description: g.description,
        scoringRule: g.scoringRule,
        accentColor: g.accentColor,
        archived: g.archived,
      })),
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
      gameTypes.map((g) => ({
        id: g.id,
        name: g.name,
        icon: g.icon,
        description: g.description,
        scoringRule: g.scoringRule,
        accentColor: g.accentColor,
        archived: g.archived,
      }))
    );

    return NextResponse.json({
      players,
      gameTypes,
      seasons,
      config: appConfig || {
        id: "global",
        adminPin: null,
        activeSeasonId: seasons[0]?.id || null,
        showRelegation: true,
        relegationCount: 2,
      },
      sessions,
      standings,
      badges,
    });
  } catch (error) {
    console.error("Error in GET /api/league:", error);
    return NextResponse.json(
      { error: "Failed to load league data" },
      { status: 500 }
    );
  }
}
