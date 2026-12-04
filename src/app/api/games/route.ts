import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const games = await prisma.gameType.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(games);
  } catch (error) {
    console.error("Error fetching games:", error);
    return NextResponse.json({ error: "Failed to fetch games" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const body = await request.json();
    const { name, icon, description, scoringRule, accentColor } = body;

    if (!name || typeof name !== "string" || !name.trim() || name.trim().length > 60) {
      return NextResponse.json({ error: "Game name must be 1 to 60 characters" }, { status: 400 });
    }

    const game = await prisma.gameType.create({
      data: {
        name: name.trim(),
        icon: icon?.trim() || "♠️",
        description: description?.trim() || null,
        scoringRule: typeof scoringRule === "string" ? scoringRule : JSON.stringify(scoringRule || {
          pointsByPosition: { "1": 3, "2": 2, "3": 1 },
          isWinLossOnly: false,
          useRawScoreTiebreaker: false,
        }),
        accentColor: accentColor || "#3b82f6",
        archived: false,
      },
    });

    return NextResponse.json(game, { status: 201 });
  } catch (error) {
    console.error("Error creating game type:", error);
    return NextResponse.json({ error: "Failed to create game type" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const body = await request.json();
    const { id, name, icon, description, scoringRule, accentColor, archived } = body;

    if (!id) {
      return NextResponse.json({ error: "Game ID is required" }, { status: 400 });
    }

    const updated = await prisma.gameType.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(icon !== undefined && { icon: icon.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(scoringRule !== undefined && {
          scoringRule: typeof scoringRule === "string" ? scoringRule : JSON.stringify(scoringRule),
        }),
        ...(accentColor !== undefined && { accentColor }),
        ...(archived !== undefined && { archived: Boolean(archived) }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating game type:", error);
    return NextResponse.json({ error: "Failed to update game type" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return NextResponse.json({ error: "Game ID is required" }, { status: 400 });
    }

    const existing = await prisma.gameType.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Game type not found" }, { status: 404 });
    }

    if (permanent) {
      // Safety guard: Protect database integrity
      const sessionCount = await prisma.session.count({ where: { gameTypeId: id } });
      if (sessionCount > 0) {
        return NextResponse.json(
          {
            error: `Cannot permanently delete "${existing.name}": it has ${sessionCount} recorded match session(s). Archive it instead to preserve your match history.`,
          },
          { status: 400 }
        );
      }

      await prisma.gameType.delete({ where: { id } });
      return NextResponse.json({
        success: true,
        message: `Game type "${existing.name}" deleted permanently`,
      });
    }

    // Toggle soft delete / archive
    const updated = await prisma.gameType.update({
      where: { id },
      data: { archived: !existing.archived },
    });

    return NextResponse.json({ success: true, gameType: updated });
  } catch (error) {
    console.error("Error archiving/deleting game type:", error);
    return NextResponse.json({ error: "Failed to process game type" }, { status: 500 });
  }
}
