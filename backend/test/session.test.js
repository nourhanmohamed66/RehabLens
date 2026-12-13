import test from "node:test";
import assert from "node:assert/strict";

import { AuthError } from "../src/auth-service.js";
import {
  createExerciseSession,
  listExerciseSessions,
  getExerciseSummary,
} from "../src/session-service.js";

function createMockDb() {
  const calls = [];

  return {
    calls,
    prepare(sql) {
      const call = { sql, values: [] };
      calls.push(call);

      return {
        bind(...values) {
          call.values = values;
          return this;
        },
        async run() {
          return { success: true };
        },
        async all() {
          return { results: [] };
        },
        async first() {
          return {
            totalSessions: 2,
            totalRepetitions: 15,
            totalDurationSeconds: 180,
            averageAngle: 55,
            maxAngle: 90,
          };
        },
      };
    },
  };
}

const user = { id: "user-123" };

const validSession = {
  exercise: "Shoulder Flexion",
  source: "android",
  startedAt: "2026-12-10T12:00:00.000Z",
  durationSeconds: 90,
  repetitions: 10,
  averageAngle: 55,
  maxAngle: 90,
};

test("createExerciseSession saves a session for the authenticated user", async () => {
  const DB = createMockDb();

  const result = await createExerciseSession(
    user,
    validSession,
    { DB }
  );

  assert.ok(result.id);
  assert.equal(result.exercise, "Shoulder Flexion");
  assert.equal(result.source, "android");
  assert.equal(result.repetitions, 10);
  assert.equal(DB.calls.length, 1);
  assert.equal(DB.calls[0].values[1], user.id);
});

test("createExerciseSession rejects invalid exercise data", async () => {
  const DB = createMockDb();

  await assert.rejects(
    createExerciseSession(
      user,
      { ...validSession, repetitions: -1 },
      { DB }
    ),
    (error) => error instanceof AuthError && error.status === 400
  );

  assert.equal(DB.calls.length, 0);
});

test("createExerciseSession rejects invalid angle values", async () => {
  const DB = createMockDb();

  await assert.rejects(
    createExerciseSession(
      user,
      { ...validSession, averageAngle: 200 },
      { DB }
    ),
    (error) => error instanceof AuthError && error.status === 400
  );

  assert.equal(DB.calls.length, 0);
});

test("listExerciseSessions filters results by authenticated user", async () => {
  const DB = createMockDb();

  const result = await listExerciseSessions(
    user,
    { DB },
    { limit: 20, offset: 0 }
  );

  assert.deepEqual(result.sessions, []);
  assert.equal(DB.calls[0].values[0], user.id);
  assert.match(DB.calls[0].sql, /WHERE user_id = \?/);
});

test("getExerciseSummary is scoped to the authenticated user", async () => {
  const DB = createMockDb();

  const result = await getExerciseSummary(user, { DB });

  assert.equal(result.totalSessions, 2);
  assert.equal(result.totalRepetitions, 15);
  assert.equal(DB.calls[0].values[0], user.id);
  assert.match(DB.calls[0].sql, /WHERE user_id = \?/);
});

test("session operations reject unauthenticated users", async () => {
  const DB = createMockDb();

  await assert.rejects(
    listExerciseSessions(null, { DB }),
    (error) => error instanceof AuthError && error.status === 401
  );

  assert.equal(DB.calls.length, 0);
});
