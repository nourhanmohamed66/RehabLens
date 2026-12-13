import test from "node:test";
import assert from "node:assert/strict";

import {
  generateOtp,
  normalizeEmail,
  hashOtp,
  verifyOtpHash,
  generateSessionToken,
  hashSessionToken,
} from "../src/auth.js";

test("OTP contains exactly six digits", () => {
  const code = generateOtp();
  assert.match(code, /^\d{6}$/);
});

test("OTP generation produces different values", () => {
  const codes = new Set(
    Array.from({ length: 20 }, () => generateOtp())
  );

  assert.ok(codes.size > 1);
});

test("email is normalized", () => {
  assert.equal(normalizeEmail("  USER@Example.COM "), "user@example.com");
});

test("invalid email is rejected", () => {
  assert.throws(() => normalizeEmail("invalid-email"));
});

test("OTP hash verification accepts the correct code", async () => {
  const hash = await hashOtp("user@example.com", "123456", "test-secret");
  assert.equal(
    await verifyOtpHash("user@example.com", "123456", hash, "test-secret"),
    true
  );
});

test("OTP hash verification rejects an incorrect code", async () => {
  const hash = await hashOtp("user@example.com", "123456", "test-secret");
  assert.equal(
    await verifyOtpHash("user@example.com", "654321", hash, "test-secret"),
    false
  );
});

test("session tokens are random and stored as hashes", async () => {
  const first = generateSessionToken();
  const second = generateSessionToken();

  assert.notEqual(first, second);
  assert.notEqual(await hashSessionToken(first), first);
  assert.equal((await hashSessionToken(first)).length, 64);
});

import {
  AuthError,
  requestLoginCode,
  verifyLoginCode,
} from "../src/auth-service.js";

test("requestLoginCode rejects invalid email with AuthError 400", async () => {
  await assert.rejects(
    requestLoginCode("invalid-email", {}),
    (error) => error instanceof AuthError && error.status === 400
  );
});

test("verifyLoginCode rejects invalid email with AuthError 400", async () => {
  await assert.rejects(
    verifyLoginCode("invalid-email", "123456", {}),
    (error) => error instanceof AuthError && error.status === 400
  );
});
