const encoder = new TextEncoder();

export const AUTH_CONFIG = {
  OTP_LENGTH: 6,
  OTP_EXPIRY_SECONDS: 600,
  OTP_RESEND_COOLDOWN_SECONDS: 60,
  MAX_WRONG_ATTEMPTS: 3,
  LOCK_DURATION_SECONDS: 900,
  SESSION_EXPIRY_SECONDS: 30 * 24 * 60 * 60,
  EMAIL_MAX_LENGTH: 254,
};

export function normalizeEmail(value) {
  if (typeof value !== "string") {
    throw new Error("Invalid email address.");
  }

  const email = value.trim().toLowerCase();

  if (
    email.length > AUTH_CONFIG.EMAIL_MAX_LENGTH ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error("Invalid email address.");
  }

  return email;
}

export function generateOtp() {
  const values = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / 1_000_000) * 1_000_000;

  do {
    crypto.getRandomValues(values);
  } while (values[0] >= limit);

  return String(values[0] % 1_000_000).padStart(6, "0");
}

export async function hashOtp(email, code, secret) {
  if (!secret) {
    throw new Error("Authentication is not configured.");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${email}:${code}`)
  );

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyOtpHash(email, code, storedHash, secret) {
  const candidate = await hashOtp(email, code, secret);

  if (candidate.length !== storedHash.length) {
    return false;
  }

  let difference = 0;

  for (let i = 0; i < candidate.length; i++) {
    difference |= candidate.charCodeAt(i) ^ storedHash.charCodeAt(i);
  }

  return difference === 0;
}

export function generateSessionToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);

  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function hashSessionToken(token) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(token)
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function currentTimestamp() {
  return Math.floor(Date.now() / 1000);
}
