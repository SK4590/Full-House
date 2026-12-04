import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const seasons = await prisma.season.findMany({
      orderBy: { startDate: "desc" },
      include: {
        _count: { select: { sessions: true } },
      },
    });
    return NextResponse.json(seasons);
  } catch (error) {
    console.error("Error fetching semesters:", error);
    return NextResponse.json({ error: "Failed to fetch semesters" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const body = await request.json();
    const { name, startDate, endDate, makeActive } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Semester name is required" }, { status: 400 });
    }

    if (makeActive) {
      await prisma.season.updateMany({
        data: { isActive: false },
      });
    }

    const season = await prisma.season.create({
      data: {
        name: name.trim(),
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : null,
        isActive: makeActive !== undefined ? Boolean(makeActive) : true,
      },
    });

    if (makeActive) {
      await prisma.appConfig.upsert({
        where: { id: "global" },
        create: { id: "global", activeSeasonId: season.id },
        update: { activeSeasonId: season.id },
      });
    }

    return NextResponse.json(season, { status: 201 });
  } catch (error) {
    console.error("Error creating semester:", error);
    return NextResponse.json({ error: "Failed to create semester" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const body = await request.json();
    const { id, name, startDate, endDate, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: "Semester ID required" }, { status: 400 });
    }

    if (isActive) {
      await prisma.season.updateMany({
        where: { id: { not: id } },
        data: { isActive: false },
      });
      await prisma.appConfig.upsert({
        where: { id: "global" },
        create: { id: "global", activeSeasonId: id },
        update: { activeSeasonId: id },
      });
    }

    const updated = await prisma.season.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(startDate !== undefined && { startDate: new Date(startDate) }),
        ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating semester:", error);
    return NextResponse.json({ error: "Failed to update semester" }, { status: 500 });
  }
}
