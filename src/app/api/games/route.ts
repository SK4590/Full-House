import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
    const body = await request.json();
    const { name, icon, description, scoringRule, accentColor } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Game name is required" }, { status: 400 });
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
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return NextResponse.json({ error: "Game ID is required" }, { status: 400 });
    }

    if (permanent) {
      await prisma.gameType.delete({ where: { id } });
      return NextResponse.json({ success: true, message: "Game type deleted permanently" });
    }

    // Soft delete / archive
    const archived = await prisma.gameType.update({
      where: { id },
      data: { archived: true },
    });

    return NextResponse.json({ success: true, gameType: archived });
  } catch (error) {
    console.error("Error archiving game type:", error);
    return NextResponse.json({ error: "Failed to archive game type" }, { status: 500 });
  }
}
