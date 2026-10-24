import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const players = await prisma.player.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(players);
  } catch (error) {
    console.error("Error fetching players:", error);
    return NextResponse.json({ error: "Failed to fetch players" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, avatar, color } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Player name is required" }, { status: 400 });
    }

    const existing = await prisma.player.findUnique({
      where: { name: name.trim() },
    });
    if (existing) {
      if (!existing.active) {
        // Reactivate archived player
        const reactivated = await prisma.player.update({
          where: { id: existing.id },
          data: {
            active: true,
            avatar: avatar || existing.avatar,
            color: color || existing.color,
          },
        });
        return NextResponse.json(reactivated);
      }
      return NextResponse.json({ error: "A player with this name already exists" }, { status: 400 });
    }

    const player = await prisma.player.create({
      data: {
        name: name.trim(),
        avatar: avatar?.trim() || "🃏",
        color: color || "#10b981",
        active: true,
      },
    });

    return NextResponse.json(player, { status: 201 });
  } catch (error) {
    console.error("Error creating player:", error);
    return NextResponse.json({ error: "Failed to create player" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, avatar, color, active } = body;

    if (!id) {
      return NextResponse.json({ error: "Player ID is required" }, { status: 400 });
    }

    const updated = await prisma.player.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(avatar !== undefined && { avatar: avatar.trim() }),
        ...(color !== undefined && { color }),
        ...(active !== undefined && { active: Boolean(active) }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating player:", error);
    return NextResponse.json({ error: "Failed to update player" }, { status: 500 });
  }
}

// DELETE archives the player so match history is preserved
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return NextResponse.json({ error: "Player ID is required" }, { status: 400 });
    }

    if (permanent) {
      await prisma.player.delete({ where: { id } });
      return NextResponse.json({ success: true, message: "Player permanently deleted" });
    }

    // Default: Soft delete / archive
    const archived = await prisma.player.update({
      where: { id },
      data: { active: false },
    });

    return NextResponse.json({ success: true, player: archived });
  } catch (error) {
    console.error("Error archiving player:", error);
    return NextResponse.json({ error: "Failed to archive player" }, { status: 500 });
  }
}
