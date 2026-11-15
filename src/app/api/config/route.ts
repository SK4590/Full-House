import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const config = await prisma.appConfig.findFirst({
      where: { id: "global" },
    });
    return NextResponse.json({
      hasAdminPin: Boolean(config?.adminPin),
      activeSeasonId: config?.activeSeasonId,
      activeSemesterId: config?.activeSeasonId,
      showRelegation: config?.showRelegation ?? true,
      relegationCount: config?.relegationCount ?? 2,
    });
  } catch (error) {
    console.error("Error fetching config:", error);
    return NextResponse.json({ error: "Failed to fetch config" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, pin, newPin, showRelegation, relegationCount, activeSeasonId, activeSemesterId } = body;
    const resolvedActiveSeasonId = activeSemesterId !== undefined ? activeSemesterId : activeSeasonId;

    const currentConfig = await prisma.appConfig.findFirst({
      where: { id: "global" },
    });

    if (action === "verify-pin") {
      if (!currentConfig?.adminPin) {
        return NextResponse.json({ valid: true });
      }
      const valid = currentConfig.adminPin === pin;
      return NextResponse.json({ valid });
    }

    if (action === "set-pin") {
      // If PIN is already set, verify old pin
      if (currentConfig?.adminPin && currentConfig.adminPin !== pin) {
        return NextResponse.json({ error: "Incorrect current PIN" }, { status: 403 });
      }

      await prisma.appConfig.upsert({
        where: { id: "global" },
        create: { id: "global", adminPin: newPin || null },
        update: { adminPin: newPin || null },
      });

      return NextResponse.json({ success: true, hasAdminPin: Boolean(newPin) });
    }

    // Update other preferences
    const updated = await prisma.appConfig.upsert({
      where: { id: "global" },
      create: {
        id: "global",
        showRelegation: showRelegation !== undefined ? Boolean(showRelegation) : true,
        relegationCount: relegationCount ? Number(relegationCount) : 2,
        activeSeasonId: resolvedActiveSeasonId || null,
      },
      update: {
        ...(showRelegation !== undefined && { showRelegation: Boolean(showRelegation) }),
        ...(relegationCount !== undefined && { relegationCount: Number(relegationCount) }),
        ...(resolvedActiveSeasonId !== undefined && { activeSeasonId: resolvedActiveSeasonId }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error in POST /api/config:", error);
    return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
  }
}
