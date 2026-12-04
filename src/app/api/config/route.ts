import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  attachAdminSessionCookie,
  checkDistributedPinRateLimit,
  clearAdminSessionCookie,
  clearDistributedPinRateLimit,
  hashPin,
  isAdminRequestAuthenticated,
  recordDistributedFailedPinAttempt,
  requireAdmin,
  validateNewPinFormat,
  verifySameOrigin,
  verifyStoredPin,
} from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const config = await prisma.appConfig.findFirst({
      where: { id: "global" },
    });
    const hasAdminPin = Boolean(config?.adminPin);
    const isAdminAuthenticated = isAdminRequestAuthenticated(request, config?.adminPin);

    return NextResponse.json({
      hasAdminPin,
      isAdminAuthenticated,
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
    const csrfError = verifySameOrigin(request);
    if (csrfError) return csrfError;

    const body = await request.json();
    const {
      action,
      pin,
      newPin,
      showRelegation,
      relegationCount,
      activeSeasonId,
      activeSemesterId,
    } = body;
    const resolvedActiveSeasonId =
      activeSemesterId !== undefined ? activeSemesterId : activeSeasonId;

    const currentConfig = await prisma.appConfig.findFirst({
      where: { id: "global" },
    });

    if (action === "logout") {
      const res = NextResponse.json({ success: true });
      return clearAdminSessionCookie(res);
    }

    if (action === "verify-pin") {
      if (!currentConfig?.adminPin) {
        const res = NextResponse.json({ valid: true });
        return res;
      }

      const rateLimit = await checkDistributedPinRateLimit(request);
      if (!rateLimit.allowed) {
        return NextResponse.json(
          {
            valid: false,
            error: `Too many incorrect attempts. Try again in ${Math.ceil(rateLimit.retryAfterSeconds / 60)} minute(s).`,
            retryAfterSeconds: rateLimit.retryAfterSeconds,
          },
          {
            status: 429,
            headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
          }
        );
      }

      const candidatePin = typeof pin === "string" ? pin.trim() : "";
      const verification = verifyStoredPin(candidatePin, currentConfig.adminPin);
      if (!verification.valid) {
        await recordDistributedFailedPinAttempt(request);
        return NextResponse.json(
          { valid: false, error: "Incorrect PIN. Please try again." },
          { status: 401 }
        );
      }

      await clearDistributedPinRateLimit(request);

      let activeStoredPin = currentConfig.adminPin;
      if (verification.needsRehash) {
        activeStoredPin = hashPin(candidatePin);
        await prisma.appConfig.update({
          where: { id: "global" },
          data: { adminPin: activeStoredPin },
        });
      }

      const res = NextResponse.json({ valid: true });
      return attachAdminSessionCookie(res, activeStoredPin);
    }

    if (action === "set-pin") {
      const rateLimit = await checkDistributedPinRateLimit(request);
      if (!rateLimit.allowed) {
        return NextResponse.json(
          {
            error: `Too many incorrect attempts. Try again in ${Math.ceil(rateLimit.retryAfterSeconds / 60)} minute(s).`,
            retryAfterSeconds: rateLimit.retryAfterSeconds,
          },
          {
            status: 429,
            headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
          }
        );
      }

      // If PIN is already set, verify current PIN first
      if (currentConfig?.adminPin) {
        const candidateOldPin = typeof pin === "string" ? pin.trim() : "";
        const verification = verifyStoredPin(candidateOldPin, currentConfig.adminPin);
        if (!verification.valid) {
          await recordDistributedFailedPinAttempt(request);
          return NextResponse.json({ error: "Incorrect current PIN" }, { status: 403 });
        }
        await clearDistributedPinRateLimit(request);
      }

      const formatCheck = validateNewPinFormat(newPin);
      if (!formatCheck.ok) {
        return NextResponse.json({ error: formatCheck.error }, { status: 400 });
      }

      const hashedNewPin = formatCheck.normalized ? hashPin(formatCheck.normalized) : null;

      await prisma.appConfig.upsert({
        where: { id: "global" },
        create: { id: "global", adminPin: hashedNewPin },
        update: { adminPin: hashedNewPin },
      });

      const res = NextResponse.json({
        success: true,
        hasAdminPin: Boolean(hashedNewPin),
        isAdminAuthenticated: true,
      });

      if (hashedNewPin) {
        return attachAdminSessionCookie(res, hashedNewPin);
      }
      return clearAdminSessionCookie(res);
    }

    // All other config mutations require admin authentication
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const sanitizedRelegationCount =
      relegationCount !== undefined
        ? Math.max(0, Math.min(20, Math.floor(Number(relegationCount) || 0)))
        : undefined;

    const updated = await prisma.appConfig.upsert({
      where: { id: "global" },
      create: {
        id: "global",
        showRelegation: showRelegation !== undefined ? Boolean(showRelegation) : true,
        relegationCount: sanitizedRelegationCount ?? 2,
        activeSeasonId: resolvedActiveSeasonId || null,
      },
      update: {
        ...(showRelegation !== undefined && { showRelegation: Boolean(showRelegation) }),
        ...(sanitizedRelegationCount !== undefined && {
          relegationCount: sanitizedRelegationCount,
        }),
        ...(resolvedActiveSeasonId !== undefined && {
          activeSeasonId: resolvedActiveSeasonId || null,
        }),
      },
    });

    return NextResponse.json({
      id: updated.id,
      hasAdminPin: Boolean(updated.adminPin),
      showRelegation: updated.showRelegation,
      relegationCount: updated.relegationCount,
      activeSeasonId: updated.activeSeasonId,
    });
  } catch (error) {
    console.error("Error in POST /api/config:", error);
    return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
  }
}
