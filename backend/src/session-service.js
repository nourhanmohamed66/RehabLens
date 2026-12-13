import { AuthError } from "./auth-service.js";

const MAX_DURATION_SECONDS = 86400;
const MAX_REPETITIONS = 10000;
const MAX_PAGE_SIZE = 100;

function requireUser(user) {
  if (!user || typeof user.id !== "string" || !user.id) {
    throw new AuthError("Authentication required.", 401);
  }
}

function validateSession(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new AuthError("Invalid request body.", 400);
  }

  const exercise = typeof input.exercise === "string"
    ? input.exercise.trim()
    : "";

  if (!exercise || exercise.length > 100) {
    throw new AuthError("Exercise must contain 1 to 100 characters.", 400);
  }

  if (!["android", "web"].includes(input.source)) {
    throw new AuthError("Source must be android or web.", 400);
  }

  if (typeof input.startedAt !== "string" || !input.startedAt.includes("T")) {
    throw new AuthError("startedAt must be a valid ISO date string.", 400);
  }

  const startedAtMs = Date.parse(input.startedAt);

  if (!Number.isFinite(startedAtMs)) {
    throw new AuthError("startedAt must be a valid ISO date string.", 400);
  }

  if (
    !Number.isInteger(input.durationSeconds) ||
    input.durationSeconds < 0 ||
    input.durationSeconds > MAX_DURATION_SECONDS
  ) {
    throw new AuthError("Invalid durationSeconds.", 400);
  }

  if (
    !Number.isInteger(input.repetitions) ||
    input.repetitions < 0 ||
    input.repetitions > MAX_REPETITIONS
  ) {
    throw new AuthError("Invalid repetitions.", 400);
  }

  const averageAngle = input.averageAngle ?? null;
  const maxAngle = input.maxAngle ?? null;

  for (const [field, value] of [
    ["averageAngle", averageAngle],
    ["maxAngle", maxAngle],
  ]) {
    if (
      value !== null &&
      (typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0 ||
        value > 180)
    ) {
      throw new AuthError(`Invalid ${field}.`, 400);
    }
  }

  if (averageAngle !== null && maxAngle !== null && averageAngle > maxAngle) {
    throw new AuthError("averageAngle cannot exceed maxAngle.", 400);
  }

  return {
    exercise,
    source: input.source,
    startedAt: Math.floor(startedAtMs / 1000),
    durationSeconds: input.durationSeconds,
    repetitions: input.repetitions,
    averageAngle,
    maxAngle,
  };
}

export async function createExerciseSession(user, input, env) {
  requireUser(user);

  const session = validateSession(input);
  const id = crypto.randomUUID();
  const createdAt = Math.floor(Date.now() / 1000);

  await env.DB.prepare(`
    INSERT INTO exercise_sessions (
      id, user_id, exercise, source, started_at,
      duration_seconds, repetitions, average_angle, max_angle, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    user.id,
    session.exercise,
    session.source,
    session.startedAt,
    session.durationSeconds,
    session.repetitions,
    session.averageAngle,
    session.maxAngle,
    createdAt
  ).run();

  return {
    id,
    ...session,
    startedAt: new Date(session.startedAt * 1000).toISOString(),
    createdAt: new Date(createdAt * 1000).toISOString(),
  };
}

export async function listExerciseSessions(user, env, options = {}) {
  requireUser(user);

  const requestedLimit = Number.parseInt(options.limit, 10);
  const requestedOffset = Number.parseInt(options.offset, 10);

  const limit = Number.isInteger(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), MAX_PAGE_SIZE)
    : 50;

  const offset = Number.isInteger(requestedOffset)
    ? Math.max(requestedOffset, 0)
    : 0;

  const result = await env.DB.prepare(`
    SELECT
      id,
      exercise,
      source,
      started_at AS startedAt,
      duration_seconds AS durationSeconds,
      repetitions,
      average_angle AS averageAngle,
      max_angle AS maxAngle,
      created_at AS createdAt
    FROM exercise_sessions
    WHERE user_id = ?
    ORDER BY started_at DESC, created_at DESC
    LIMIT ? OFFSET ?
  `).bind(user.id, limit, offset).all();

  return {
    sessions: (result.results || []).map((session) => ({
      ...session,
      startedAt: new Date(session.startedAt * 1000).toISOString(),
      createdAt: new Date(session.createdAt * 1000).toISOString(),
    })),
    pagination: { limit, offset },
  };
}

export async function getExerciseSummary(user, env) {
  requireUser(user);

  const summary = await env.DB.prepare(`
    SELECT
      COUNT(*) AS totalSessions,
      COALESCE(SUM(repetitions), 0) AS totalRepetitions,
      COALESCE(SUM(duration_seconds), 0) AS totalDurationSeconds,
      AVG(average_angle) AS averageAngle,
      MAX(max_angle) AS maxAngle
    FROM exercise_sessions
    WHERE user_id = ?
  `).bind(user.id).first();

  return {
    totalSessions: summary.totalSessions,
    totalRepetitions: summary.totalRepetitions,
    totalDurationSeconds: summary.totalDurationSeconds,
    averageAngle: summary.averageAngle,
    maxAngle: summary.maxAngle,
  };
}
