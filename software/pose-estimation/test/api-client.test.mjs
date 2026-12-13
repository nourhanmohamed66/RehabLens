import test from "node:test";
import assert from "node:assert/strict";
import { createApiClient, ApiError } from "../src/api-client.mjs";

function mockFetch(response) {
  const calls = [];

  const fetchImpl = async (...args) => {
    calls.push(args);
    return response;
  };

  return { fetchImpl, calls };
}

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

test("login code request sends the correct POST body", async () => {
  const mock = mockFetch(jsonResponse({ success: true }));
  const api = createApiClient("https://api.example.com", mock.fetchImpl);

  const result = await api.requestLoginCode("user@example.com");

  assert.deepEqual(result, { success: true });
  assert.equal(mock.calls[0][0], "https://api.example.com/auth/code");
  assert.equal(mock.calls[0][1].method, "POST");
  assert.equal(
    mock.calls[0][1].headers["Content-Type"],
    "application/json"
  );
  assert.deepEqual(JSON.parse(mock.calls[0][1].body), {
    email: "user@example.com",
  });
});

test("authenticated requests include a Bearer token", async () => {
  const mock = mockFetch(jsonResponse({ user: { id: "user-1" } }));
  const api = createApiClient("https://api.example.com", mock.fetchImpl);

  await api.getCurrentUser("test-token");

  assert.equal(
    mock.calls[0][1].headers.Authorization,
    "Bearer test-token"
  );
});

test("session creation sends the session payload", async () => {
  const mock = mockFetch(jsonResponse({ session: { id: "session-1" } }, 201));
  const api = createApiClient("https://api.example.com", mock.fetchImpl);
  const session = { exercise: "Shoulder Flexion", repetitions: 10 };

  await api.createSession("test-token", session);

  assert.equal(mock.calls[0][1].method, "POST");
  assert.deepEqual(JSON.parse(mock.calls[0][1].body), session);
  assert.equal(
    mock.calls[0][1].headers.Authorization,
    "Bearer test-token"
  );
});

test("session listing includes pagination parameters", async () => {
  const mock = mockFetch(jsonResponse({ sessions: [] }));
  const api = createApiClient("https://api.example.com", mock.fetchImpl);

  await api.getSessions("test-token", { limit: 20, offset: 40 });

  assert.equal(
    mock.calls[0][0],
    "https://api.example.com/sessions?limit=20&offset=40"
  );
});

test("server errors preserve the message and HTTP status", async () => {
  const mock = mockFetch(jsonResponse({ error: "Unauthorized" }, 401));
  const api = createApiClient("https://api.example.com", mock.fetchImpl);

  await assert.rejects(
    api.getCurrentUser("invalid-token"),
    (error) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.message, "Unauthorized");
      assert.equal(error.status, 401);
      return true;
    }
  );
});

test("network failures return a readable connection error", async () => {
  const api = createApiClient("https://api.example.com", async () => {
    throw new Error("Network unavailable");
  });

  await assert.rejects(
    api.getCurrentUser("test-token"),
    /Unable to connect to the RehabLens server/
  );
});

test("missing API URL prevents sending a request", async () => {
  let called = false;
  const api = createApiClient("", async () => {
    called = true;
  });

  await assert.rejects(
    api.getCurrentUser("test-token"),
    /API base URL is not configured/
  );

  assert.equal(called, false);
});
