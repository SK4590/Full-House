import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const ADMIN_COOKIE_NAME = "full_house_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const SCRYPT_PREFIX = "scrypt$";
const SCRYPT_KEYLEN = 32;

// Brute-force protection settings
const PIN_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_IP_ATTEMPTS = 5;
const MAX_GLOBAL_ATTEMPTS = 15;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes

interface AttemptBucket {
  count: number;
  windowStart: number;
  lockedUntil: number;
}

const ipAttemptStore = new Map<string, AttemptBucket>();
const globalAttemptBucket: AttemptBucket = {
  count: 0,
  windowStart: Date.now(),
  lockedUntil: 0,
};

function getSessionSecret(): Buffer {
  const explicitSecret = process.env.ADMIN_SESSION_SECRET || process.env.SESSION_SECRET;
  if (explicitSecret && explicitSecret.trim().length >= 16) {
    return crypto.createHash("sha256").update(explicitSecret).digest();
  }
  const dbMaterial = process.env.DATABASE_URL;
  if (!dbMaterial) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Missing DATABASE_URL or ADMIN_SESSION_SECRET in production.");
    }
    return crypto
      .createHmac("sha256", "full-house-admin-session-v1")
      .update("full-house-local-dev-secret")
      .digest();
  }
  return crypto
    .createHmac("sha256", "full-house-admin-session-v1")
    .update(dbMaterial)
    .digest();
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Hash an admin PIN using scrypt with a random 16-byte salt.
 */
export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pin, salt, SCRYPT_KEYLEN).toString("hex");
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

/**
 * Verify a candidate PIN against a stored scrypt hash (or legacy plaintext PIN).
 * Flags `needsRehash` when a legacy plaintext PIN succeeds so callers can upgrade storage.
 */
export function verifyStoredPin(
  candidatePin: string,
  storedPin: string | null | undefined
): { valid: boolean; needsRehash: boolean } {
  if (!storedPin) {
    return { valid: true, needsRehash: false };
  }
  if (!candidatePin) {
    return { valid: false, needsRehash: false };
  }

  if (storedPin.startsWith(SCRYPT_PREFIX)) {
    const parts = storedPin.slice(SCRYPT_PREFIX.length).split("$");
    if (parts.length !== 2) {
      return { valid: false, needsRehash: false };
    }
    const [saltHex, expectedHex] = parts;
    if (!saltHex || !expectedHex) {
      return { valid: false, needsRehash: false };
    }
    try {
      const expectedBuf = Buffer.from(expectedHex, "hex");
      const actualBuf = crypto.scryptSync(candidatePin, saltHex, expectedBuf.length);
      if (actualBuf.length !== expectedBuf.length) {
        return { valid: false, needsRehash: false };
      }
      return {
        valid: crypto.timingSafeEqual(actualBuf, expectedBuf),
        needsRehash: false,
      };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  // Legacy plaintext PIN support with constant-time comparison
  const valid = constantTimeStringEqual(candidatePin, storedPin);
  return { valid, needsRehash: valid };
}

/**
 * Validate a newly configured admin PIN. Empty string removes PIN protection.
 */
export function validateNewPinFormat(newPin: unknown): {
  ok: boolean;
  normalized: string | null;
  error?: string;
} {
  if (newPin === null || newPin === undefined || newPin === "") {
    return { ok: true, normalized: null };
  }
  if (typeof newPin !== "string") {
    return { ok: false, normalized: null, error: "Invalid PIN format." };
  }
  const trimmed = newPin.trim();
  if (trimmed === "") {
    return { ok: true, normalized: null };
  }
  if (trimmed.length < 4 || trimmed.length > 16) {
    return {
      ok: false,
      normalized: null,
      error: "Admin PIN must be between 4 and 16 characters.",
    };
  }
  return { ok: true, normalized: trimmed };
}

function getPinFingerprint(storedPin: string | null | undefined): string {
  if (!storedPin) return "none";
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(storedPin)
    .digest("hex")
    .slice(0, 16);
}

/**
 * Create an HMAC-SHA256 signed session token bound to the current stored PIN hash.
 * Rotating or removing the PIN automatically invalidates all prior tokens.
 */
export function createAdminSessionToken(storedPin: string | null | undefined): string {
  const payloadObj = {
    exp: Date.now() + SESSION_TTL_MS,
    v: getPinFingerprint(storedPin),
  };
  const payload = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

/**
 * Verify a signed session token against expiration and current PIN fingerprint.
 */
export function verifyAdminSessionToken(
  token: string | null | undefined,
  storedPin: string | null | undefined
): boolean {
  if (!token || typeof token !== "string") return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  if (!constantTimeStringEqual(sig, expectedSig)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof decoded?.exp !== "number" || decoded.exp <= Date.now()) {
      return false;
    }
    return decoded.v === getPinFingerprint(storedPin);
  } catch {
    return false;
  }
}

export function extractCookieFromRequest(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (key === name) {
      const rawVal = pair.slice(eqIdx + 1).trim();
      try {
        return decodeURIComponent(rawVal);
      } catch {
        return rawVal;
      }
    }
  }
  return null;
}

export function isAdminRequestAuthenticated(
  request: Request,
  storedPin: string | null | undefined
): boolean {
  if (!storedPin) return true;
  const token = extractCookieFromRequest(request, ADMIN_COOKIE_NAME);
  return verifyAdminSessionToken(token, storedPin);
}

export function attachAdminSessionCookie(
  response: NextResponse,
  storedPin: string | null | undefined
): NextResponse {
  const token = createAdminSessionToken(storedPin);
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return response;
}

export function clearAdminSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

/**
 * Defend against cross-site request forgery on mutating API calls.
 */
export function verifySameOrigin(request: Request): NextResponse | null {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return NextResponse.json(
      { error: "Cross-origin state-changing requests are forbidden." },
      { status: 403 }
    );
  }

  const origin = request.headers.get("origin");
  if (!origin) return null;

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return null;

  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      return NextResponse.json(
        { error: "Cross-origin state-changing requests are forbidden." },
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  return null;
}

/**
 * Enforce admin authentication + same-origin verification on mutating API endpoints.
 */
export async function requireAdmin(
  request: Request
): Promise<{ authorized: true } | { authorized: false; response: NextResponse }> {
  const csrfError = verifySameOrigin(request);
  if (csrfError) {
    return { authorized: false, response: csrfError };
  }

  const config = await prisma.appConfig.findFirst({
    where: { id: "global" },
    select: { adminPin: true },
  });

  if (!config?.adminPin) {
    return { authorized: true };
  }

  if (!isAdminRequestAuthenticated(request, config.adminPin)) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Admin authentication required. Please unlock with your PIN." },
        { status: 401 }
      ),
    };
  }

  return { authorized: true };
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function getOrResetBucket(bucket: AttemptBucket, now: number): AttemptBucket {
  if (bucket.lockedUntil > 0 && now >= bucket.lockedUntil) {
    bucket.count = 0;
    bucket.windowStart = now;
    bucket.lockedUntil = 0;
  } else if (now - bucket.windowStart > PIN_WINDOW_MS) {
    bucket.count = 0;
    bucket.windowStart = now;
  }
  return bucket;
}

export function checkPinRateLimit(request: Request): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const ip = getClientIp(request);

  getOrResetBucket(globalAttemptBucket, now);
  if (globalAttemptBucket.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((globalAttemptBucket.lockedUntil - now) / 1000),
    };
  }

  const existing = ipAttemptStore.get(ip);
  if (existing) {
    getOrResetBucket(existing, now);
    if (existing.lockedUntil > now) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((existing.lockedUntil - now) / 1000),
      };
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedPinAttempt(request: Request): void {
  const now = Date.now();
  const ip = getClientIp(request);

  getOrResetBucket(globalAttemptBucket, now);
  globalAttemptBucket.count += 1;
  if (globalAttemptBucket.count >= MAX_GLOBAL_ATTEMPTS) {
    globalAttemptBucket.lockedUntil = now + LOCKOUT_MS;
  }

  let ipBucket = ipAttemptStore.get(ip);
  if (!ipBucket) {
    ipBucket = { count: 0, windowStart: now, lockedUntil: 0 };
    ipAttemptStore.set(ip, ipBucket);
  } else {
    getOrResetBucket(ipBucket, now);
  }

  ipBucket.count += 1;
  if (ipBucket.count >= MAX_IP_ATTEMPTS) {
    ipBucket.lockedUntil = now + LOCKOUT_MS;
  }
}

export function clearPinRateLimit(request: Request): void {
  const ip = getClientIp(request);
  ipAttemptStore.delete(ip);
  globalAttemptBucket.count = 0;
  globalAttemptBucket.lockedUntil = 0;
}

const DB_RATE_LIMIT_ROW_ID = "pin_ratelimit";
const DB_MAX_ATTEMPTS = 8;
const DB_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DB_LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes

function parseDbBucket(raw: string | null | undefined, now: number): AttemptBucket {
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const bucket: AttemptBucket = {
        count: Number(parsed.count) || 0,
        windowStart: Number(parsed.windowStart) || now,
        lockedUntil: Number(parsed.lockedUntil) || 0,
      };
      return getOrResetBucket(bucket, now);
    } catch {}
  }
  return { count: 0, windowStart: now, lockedUntil: 0 };
}

/**
 * Shared PostgreSQL-backed PIN rate limit (protects against distributed brute force across serverless instances).
 */
export async function checkDistributedPinRateLimit(request: Request): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
}> {
  const localCheck = checkPinRateLimit(request);
  if (!localCheck.allowed) return localCheck;

  try {
    const row = await prisma.appConfig.findUnique({
      where: { id: DB_RATE_LIMIT_ROW_ID },
      select: { activeSeasonId: true },
    });
    const now = Date.now();
    const bucket = parseDbBucket(row?.activeSeasonId, now);
    if (bucket.lockedUntil > now) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((bucket.lockedUntil - now) / 1000),
      };
    }
  } catch {
    // Fall back to in-memory limiter if DB read fails transiently
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export async function recordDistributedFailedPinAttempt(request: Request): Promise<void> {
  recordFailedPinAttempt(request);

  try {
    const now = Date.now();
    const existing = await prisma.appConfig.findUnique({
      where: { id: DB_RATE_LIMIT_ROW_ID },
      select: { activeSeasonId: true },
    });
    const bucket = parseDbBucket(existing?.activeSeasonId, now);
    if (now - bucket.windowStart > DB_WINDOW_MS) {
      bucket.count = 0;
      bucket.windowStart = now;
    }
    bucket.count += 1;
    if (bucket.count >= DB_MAX_ATTEMPTS) {
      bucket.lockedUntil = now + DB_LOCKOUT_MS;
    }

    await prisma.appConfig.upsert({
      where: { id: DB_RATE_LIMIT_ROW_ID },
      create: { id: DB_RATE_LIMIT_ROW_ID, adminPin: null, activeSeasonId: JSON.stringify(bucket) },
      update: { activeSeasonId: JSON.stringify(bucket) },
    });
  } catch {
    // Best-effort DB rate-limit persistence
  }
}

export async function clearDistributedPinRateLimit(request: Request): Promise<void> {
  clearPinRateLimit(request);

  try {
    await prisma.appConfig.deleteMany({
      where: { id: DB_RATE_LIMIT_ROW_ID },
    });
  } catch {
    // Ignore cleanup errors
  }
}
