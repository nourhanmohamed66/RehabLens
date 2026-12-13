import test from "node:test";
import assert from "node:assert/strict";

import worker from "../src/index.js";

const env = {};

test("GET /health returns API status", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/health"),
    env
  );

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "ok",
    service: "RehabLens API",
  });
});

test("GET /auth/me rejects missing authentication", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/auth/me"),
    env
  );

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), {
    error: "Authentication required.",
  });
});

test("POST /auth/code rejects null JSON body", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/auth/code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "null",
    }),
    env
  );

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: "Invalid request body.",
  });
});

test("requests from disallowed origins are rejected", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/health", {
      headers: { Origin: "https://example.com" },
    }),
    env
  );

  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), {
    error: "Origin not allowed.",
  });
});

test("POST /auth/logout rejects missing authentication", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/auth/logout", {
      method: "POST",
    }),
    env
  );

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), {
    error: "Authentication required.",
  });
});

test("POST /sessions rejects missing authentication", async () => {
  const request = new Request("http://localhost/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      exercise: "Shoulder Flexion",
      source: "android",
      startedAt: "2026-12-10T12:00:00.000Z",
      durationSeconds: 60,
      repetitions: 5,
    }),
  });

  const response = await worker.fetch(request, env);
  assert.equal(response.status, 401);
});

test("GET /sessions rejects missing authentication", async () => {
  const request = new Request("http://localhost/sessions");
  const response = await worker.fetch(request, env);

  assert.equal(response.status, 401);
});

test("GET /sessions/summary rejects missing authentication", async () => {
  const request = new Request("http://localhost/sessions/summary");
  const response = await worker.fetch(request, env);

  assert.equal(response.status, 401);
});
