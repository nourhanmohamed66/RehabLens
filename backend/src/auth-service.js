
import {
  AUTH_CONFIG,
  currentTimestamp,
  generateOtp,
  generateSessionToken,
  hashOtp,
  hashSessionToken,
  normalizeEmail,
  verifyOtpHash,
} from "./auth.js";

import { sendVerificationCode } from "./email.js";

export class AuthError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

function getNormalizedEmail(value) {
  try {
    return normalizeEmail(value);
  } catch {
    throw new AuthError("Invalid email address.", 400);
  }
}

export async function requestLoginCode(rawEmail, env) {
  const email = getNormalizedEmail(rawEmail);
  const now = currentTimestamp();

  if (!env.AUTH_SECRET) {
    throw new AuthError("Authentication is not configured.", 503);
  }

  await env.DB.prepare(
    "INSERT INTO auth_security (email) VALUES (?) ON CONFLICT(email) DO NOTHING"
  ).bind(email).run();

  const reservation = await env.DB.prepare(`
    UPDATE auth_security
    SET
      last_code_sent_at = ?,
      wrong_attempts = CASE
        WHEN locked_until > 0 AND locked_until <= ? THEN 0
        ELSE wrong_attempts
      END,
      locked_until = CASE
        WHEN locked_until > 0 AND locked_until <= ? THEN 0
        ELSE locked_until
      END
    WHERE email = ?
      AND locked_until <= ?
      AND last_code_sent_at <= ?
    RETURNING email
  `).bind(
    now,
    now,
    now,
    email,
    now,
    now - AUTH_CONFIG.OTP_RESEND_COOLDOWN_SECONDS
  ).first();

  if (!reservation) {
    const security = await env.DB.prepare(
      "SELECT locked_until, last_code_sent_at FROM auth_security WHERE email = ?"
    ).bind(email).first();

    if (security?.locked_until > now) {
      throw new AuthError("Too many attempts. Try again later.", 429);
    }

    throw new AuthError("Please wait before requesting another code.", 429);
  }

  const code = generateOtp();
  const codeHash = await hashOtp(email, code, env.AUTH_SECRET);

  try {
    await env.DB.prepare(`
      INSERT INTO auth_codes (email, code_hash, created_at, expires_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET
        code_hash = excluded.code_hash,
        created_at = excluded.created_at,
        expires_at = excluded.expires_at
    `).bind(
      email,
      codeHash,
      now,
      now + AUTH_CONFIG.OTP_EXPIRY_SECONDS
    ).run();

    await sendVerificationCode(email, code, env);
  } catch {
    await env.DB.batch([
      env.DB.prepare(
        "DELETE FROM auth_codes WHERE email = ? AND created_at = ?"
      ).bind(email, now),
      env.DB.prepare(`
        UPDATE auth_security
        SET last_code_sent_at = 0
        WHERE email = ? AND last_code_sent_at = ?
      `).bind(email, now),
    ]);

    throw new AuthError("Could not send verification code.", 502);
  }

  return { sent: true };
}

export async function verifyLoginCode(rawEmail, rawCode, env) {
  const email = getNormalizedEmail(rawEmail);
  const code = typeof rawCode === "string" ? rawCode.trim() : "";

  if (!/^\d{6}$/.test(code)) {
    throw new AuthError("Invalid or expired verification code.", 401);
  }

  if (!env.AUTH_SECRET) {
    throw new AuthError("Authentication is not configured.", 503);
  }

  const now = currentTimestamp();

  const security = await env.DB.prepare(
    "SELECT wrong_attempts, locked_until FROM auth_security WHERE email = ?"
  ).bind(email).first();

  if (security?.locked_until > now) {
    throw new AuthError("Too many attempts. Try again later.", 429);
  }

  const record = await env.DB.prepare(
    "SELECT code_hash, expires_at FROM auth_codes WHERE email = ?"
  ).bind(email).first();

  if (!record || record.expires_at <= now) {
    await env.DB.prepare(
      "DELETE FROM auth_codes WHERE email = ? AND expires_at <= ?"
    ).bind(email, now).run();

    throw new AuthError("Invalid or expired verification code.", 401);
  }

  const valid = await verifyOtpHash(
    email,
    code,
    record.code_hash,
    env.AUTH_SECRET
  );

  if (!valid) {
    const attempt = await env.DB.prepare(`
      UPDATE auth_security
      SET
        wrong_attempts = wrong_attempts + 1,
        locked_until = CASE
          WHEN wrong_attempts + 1 >= ? THEN ?
          ELSE locked_until
        END
      WHERE email = ?
      RETURNING wrong_attempts, locked_until
    `).bind(
      AUTH_CONFIG.MAX_WRONG_ATTEMPTS,
      now + AUTH_CONFIG.LOCK_DURATION_SECONDS,
      email
    ).first();

    if (attempt?.wrong_attempts >= AUTH_CONFIG.MAX_WRONG_ATTEMPTS) {
      await env.DB.prepare(
        "DELETE FROM auth_codes WHERE email = ?"
      ).bind(email).run();

      throw new AuthError("Too many attempts. Try again later.", 429);
    }

    throw new AuthError("Invalid or expired verification code.", 401);
  }

  const consumed = await env.DB.prepare(`
    DELETE FROM auth_codes
    WHERE email = ?
      AND code_hash = ?
      AND expires_at > ?
    RETURNING email
  `).bind(email, record.code_hash, now).first();

  if (!consumed) {
    throw new AuthError("Invalid or expired verification code.", 401);
  }

  const userId = crypto.randomUUID();

  await env.DB.prepare(`
    INSERT INTO users (id, email, created_at)
    VALUES (?, ?, ?)
    ON CONFLICT(email) DO NOTHING
  `).bind(userId, email, now).run();

  const user = await env.DB.prepare(
    "SELECT id, email FROM users WHERE email = ?"
  ).bind(email).first();

  if (!user) {
    throw new AuthError("Could not create user session.", 500);
  }

  const token = generateSessionToken();
  const tokenHash = await hashSessionToken(token);

  await env.DB.batch([
    env.DB.prepare(`
      INSERT INTO auth_sessions (token_hash, user_id, created_at, expires_at)
      VALUES (?, ?, ?, ?)
    `).bind(
      tokenHash,
      user.id,
      now,
      now + AUTH_CONFIG.SESSION_EXPIRY_SECONDS
    ),
    env.DB.prepare(`
      UPDATE auth_security
      SET wrong_attempts = 0, locked_until = 0
      WHERE email = ?
    `).bind(email),
  ]);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
    },
    expiresAt: now + AUTH_CONFIG.SESSION_EXPIRY_SECONDS,
  };
}

export async function getAuthenticatedUser(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+([A-Za-z0-9_-]{40,})$/);

  if (!match) {
    throw new AuthError("Authentication required.", 401);
  }

  const tokenHash = await hashSessionToken(match[1]);
  const now = currentTimestamp();

  const session = await env.DB.prepare(`
    SELECT users.id, users.email
    FROM auth_sessions
    INNER JOIN users ON users.id = auth_sessions.user_id
    WHERE auth_sessions.token_hash = ?
      AND auth_sessions.expires_at > ?
  `).bind(tokenHash, now).first();

  if (!session) {
    throw new AuthError("Invalid or expired session.", 401);
  }

  return {
    id: session.id,
    email: session.email,
  };
}

export async function logoutUser(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+([A-Za-z0-9_-]{40,})$/);

  if (!match) {
    throw new AuthError("Authentication required.", 401);
  }

  const tokenHash = await hashSessionToken(match[1]);

  await env.DB.prepare(
    "DELETE FROM auth_sessions WHERE token_hash = ?"
  ).bind(tokenHash).run();

  return { success: true };
}
