import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  hashPin,
  verifyStoredPin,
  validateNewPinFormat,
  createAdminSessionToken,
  verifyAdminSessionToken,
  verifySameOrigin,
  checkPinRateLimit,
  recordFailedPinAttempt,
  clearPinRateLimit,
} from "./auth";

describe("Server Auth & PIN Security Module", () => {
  test("hashes PIN with scrypt salt and verifies accurately", () => {
    const hash1 = hashPin("1476");
    const hash2 = hashPin("1476");

    assert.ok(hash1.startsWith("scrypt$"));
    assert.notEqual(hash1, hash2); // unique salt per hash

    assert.deepEqual(verifyStoredPin("1476", hash1), { valid: true, needsRehash: false });
    assert.deepEqual(verifyStoredPin("0000", hash1), { valid: false, needsRehash: false });
  });

  test("handles legacy plaintext PIN verification and marks needsRehash", () => {
    assert.deepEqual(verifyStoredPin("1476", "1476"), { valid: true, needsRehash: true });
    assert.deepEqual(verifyStoredPin("9999", "1476"), { valid: false, needsRehash: false });
  });

  test("validates new PIN format rules", () => {
    assert.deepEqual(validateNewPinFormat(""), { ok: true, normalized: null });
    assert.deepEqual(validateNewPinFormat(null), { ok: true, normalized: null });
    assert.equal(validateNewPinFormat("12").ok, false);
    assert.equal(validateNewPinFormat("12345678901234567").ok, false);
    assert.deepEqual(validateNewPinFormat(" 4829 "), { ok: true, normalized: "4829" });
  });

  test("issues signed session tokens invalidated on tamper or PIN rotation", () => {
    const storedPinA = hashPin("1476");
    const storedPinB = hashPin("9876");
    const token = createAdminSessionToken(storedPinA);

    assert.equal(verifyAdminSessionToken(token, storedPinA), true);

    // Tampered signature must fail
    const [payload, sig] = token.split(".");
    const tampered = `${payload}.${sig.slice(0, -1)}${sig.endsWith("a") ? "b" : "a"}`;
    assert.equal(verifyAdminSessionToken(tampered, storedPinA), false);

    // Rotating PIN must automatically invalidate previous token
    assert.equal(verifyAdminSessionToken(token, storedPinB), false);
    assert.equal(verifyAdminSessionToken(token, null), false);
  });

  test("enforces same-origin CSRF protection on mutating requests", () => {
    const sameOriginReq = new Request("http://localhost:3000/api/sessions", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        host: "localhost:3000",
        "sec-fetch-site": "same-origin",
      },
    });
    assert.equal(verifySameOrigin(sameOriginReq), null);

    const crossOriginReq = new Request("http://localhost:3000/api/sessions", {
      method: "POST",
      headers: {
        origin: "https://evil.example",
        host: "localhost:3000",
      },
    });
    assert.equal(verifySameOrigin(crossOriginReq)?.status, 403);

    const crossSiteFetchReq = new Request("http://localhost:3000/api/sessions", {
      method: "POST",
      headers: {
        "sec-fetch-site": "cross-site",
      },
    });
    assert.equal(verifySameOrigin(crossSiteFetchReq)?.status, 403);
  });

  test("rate-limits repeated failed PIN attempts per IP", () => {
    const req = new Request("http://localhost:3000/api/config", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.42" },
    });

    clearPinRateLimit(req);
    for (let i = 0; i < 4; i++) {
      assert.equal(checkPinRateLimit(req).allowed, true);
      recordFailedPinAttempt(req);
    }
    assert.equal(checkPinRateLimit(req).allowed, true);

    // 5th failed attempt triggers lockout
    recordFailedPinAttempt(req);
    const blocked = checkPinRateLimit(req);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds > 0);

    clearPinRateLimit(req);
    assert.equal(checkPinRateLimit(req).allowed, true);
  });
});
