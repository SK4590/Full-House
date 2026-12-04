import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const sessions = await prisma.session.findMany({
      include: {
        results: {
          include: { player: true },
          orderBy: { position: "asc" },
        },
        gameType: true,
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(sessions);
  } catch (error) {
    console.error("Error fetching sessions:", error);
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const body = await request.json();
    const { gameTypeId, seasonId, semesterId, date, notes, results } = body;

    if (!gameTypeId || !Array.isArray(results)) {
      return NextResponse.json(
        { error: "A game type and at least 2 participants are required." },
        { status: 400 }
      );
    }

    const validResults = results.filter(
      (r) =>
        r &&
        r.playerId &&
        String(r.playerId).trim() !== "" &&
        Number.isFinite(Number(r.position)) &&
        Number(r.position) >= 1
    );
    const uniquePlayerIds = new Set(validResults.map((r) => String(r.playerId).trim()));
    if (validResults.length < 2 || uniquePlayerIds.size !== validResults.length) {
      return NextResponse.json(
        { error: "At least 2 distinct valid player participants with valid positions are required." },
        { status: 400 }
      );
    }

    // Create session and results in transaction
    const newSession = await prisma.$transaction(async (tx) => {
      let resolvedSeasonId = semesterId || seasonId || null;
      if (!resolvedSeasonId) {
        const config = await tx.appConfig.findUnique({ where: { id: "global" } });
        resolvedSeasonId = config?.activeSeasonId || null;
      }

      const session = await tx.session.create({
        data: {
          gameTypeId,
          seasonId: resolvedSeasonId,
          date: date ? new Date(date) : new Date(),
          notes: notes?.trim() || null,
        },
      });

      for (const res of validResults) {
        await tx.result.create({
          data: {
            sessionId: session.id,
            playerId: String(res.playerId),
            position: Number(res.position),
            rawScore: res.rawScore !== undefined && res.rawScore !== null && res.rawScore !== ""
              ? Number(res.rawScore)
              : null,
          },
        });
      }

      return session;
    });

    const fullSession = await prisma.session.findUnique({
      where: { id: newSession.id },
      include: {
        results: {
          include: { player: true },
          orderBy: { position: "asc" },
        },
        gameType: true,
      },
    });

    return NextResponse.json(fullSession, { status: 201 });
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json({ error: "Failed to record session" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const body = await request.json();
    const { id, gameTypeId, seasonId, semesterId, date, notes, results } = body;

    if (!id || !gameTypeId || !Array.isArray(results) || results.length < 2) {
      return NextResponse.json(
        { error: "Invalid session update payload." },
        { status: 400 }
      );
    }

    const validResults = results.filter(
      (r) =>
        r &&
        r.playerId &&
        String(r.playerId).trim() !== "" &&
        Number.isFinite(Number(r.position)) &&
        Number(r.position) >= 1
    );
    const uniquePlayerIds = new Set(validResults.map((r) => String(r.playerId).trim()));
    if (validResults.length < 2 || uniquePlayerIds.size !== validResults.length) {
      return NextResponse.json(
        { error: "At least 2 distinct valid player participants with valid positions are required." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      const resolvedSeasonId = semesterId !== undefined ? semesterId : seasonId;
      await tx.session.update({
        where: { id },
        data: {
          gameTypeId,
          seasonId: resolvedSeasonId || null,
          date: date ? new Date(date) : new Date(),
          notes: notes?.trim() || null,
        },
      });

      // Delete old results and recreate
      await tx.result.deleteMany({
        where: { sessionId: id },
      });

      for (const res of validResults) {
        await tx.result.create({
          data: {
            sessionId: id,
            playerId: String(res.playerId).trim(),
            position: Number(res.position),
            rawScore: res.rawScore !== undefined && res.rawScore !== null && res.rawScore !== ""
              ? Number(res.rawScore)
              : null,
          },
        });
      }
    });

    const updated = await prisma.session.findUnique({
      where: { id },
      include: {
        results: {
          include: { player: true },
          orderBy: { position: "asc" },
        },
        gameType: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating session:", error);
    return NextResponse.json({ error: "Failed to update session" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Session ID required" }, { status: 400 });
    }

    await prisma.session.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Session deleted" });
  } catch (error) {
    console.error("Error deleting session:", error);
    return NextResponse.json({ error: "Failed to delete session" }, { status: 500 });
  }
}
