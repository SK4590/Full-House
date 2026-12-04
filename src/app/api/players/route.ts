import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { PLAYER_COLORS, SUIT_COLORS } from "@/lib/constants";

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
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const body = await request.json();
    const { name, avatar, color } = body;

    if (!name || typeof name !== "string" || !name.trim() || name.trim().length > 50) {
      return NextResponse.json({ error: "Player name must be 1 to 50 characters" }, { status: 400 });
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

    const totalCount = await prisma.player.count();
    const fallbackColor =
      (avatar && SUIT_COLORS[avatar.trim()]) ||
      PLAYER_COLORS[totalCount % PLAYER_COLORS.length];

    const player = await prisma.player.create({
      data: {
        name: name.trim(),
        avatar: avatar?.trim() || "🃏",
        color: color || fallbackColor,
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
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const body = await request.json();
    const { id, name, avatar, color, active } = body;

    if (!id) {
      return NextResponse.json({ error: "Player ID is required" }, { status: 400 });
    }
    if (name !== undefined && (typeof name !== "string" || !name.trim() || name.trim().length > 50)) {
      return NextResponse.json({ error: "Player name must be 1 to 50 characters" }, { status: 400 });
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

// DELETE archives or permanently deletes the player
export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return NextResponse.json({ error: "Player ID is required" }, { status: 400 });
    }

    const existing = await prisma.player.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }

    if (permanent) {
      // Safety guard: Protect database integrity
      const resultsCount = await prisma.result.count({ where: { playerId: id } });
      if (resultsCount > 0) {
        return NextResponse.json(
          {
            error: `Cannot permanently delete "${existing.name}": this player has ${resultsCount} match record(s). Archive them instead to preserve stats.`,
          },
          { status: 400 }
        );
      }

      await prisma.player.delete({ where: { id } });
      return NextResponse.json({
        success: true,
        message: `Player "${existing.name}" permanently deleted`,
      });
    }

    // Toggle active / archived
    const updated = await prisma.player.update({
      where: { id },
      data: { active: !existing.active },
    });

    return NextResponse.json({ success: true, player: updated });
  } catch (error) {
    console.error("Error archiving/deleting player:", error);
    return NextResponse.json({ error: "Failed to process player" }, { status: 500 });
  }
}
