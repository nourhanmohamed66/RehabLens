import test from "node:test";
import assert from "node:assert/strict";
import { createAuthController } from "../src/auth-controller.mjs";

function createMocks() {
  const calls = [];
  let token = null;

  const storage = {
    async getToken() {
      calls.push("getToken");
      return token;
    },
    async setToken(value) {
      calls.push("setToken");
      token = value;
    },
    async removeToken() {
      calls.push("removeToken");
      token = null;
    },
  };

  const api = {
    async getCurrentUser(value) {
      calls.push(["getCurrentUser", value]);
      return { user: { id: "user-1", email: "test@example.com" } };
    },
    async requestLoginCode(email) {
      calls.push(["requestLoginCode", email]);
      return { sent: true };
    },
    async verifyLoginCode(email, code) {
      calls.push(["verifyLoginCode", email, code]);
      return {
        token: "valid-test-token",
        user: { id: "user-1", email },
      };
    },
    async logout(value) {
      calls.push(["logout", value]);
      return { success: true };
    },
  };

  return {
    controller: createAuthController({ api, storage }),
    calls,
    storage,
    api,
    setToken(value) {
      token = value;
    },
  };
}

test("restores an existing authenticated session", async () => {
  const mocks = createMocks();
  mocks.setToken("saved-token");

  const user = await mocks.controller.restoreSession();

  assert.equal(user.id, "user-1");
  assert.equal(mocks.controller.getCurrentUser().email, "test@example.com");
  assert.deepEqual(mocks.calls[1], ["getCurrentUser", "saved-token"]);
});

test("returns null when no saved token exists", async () => {
  const mocks = createMocks();

  assert.equal(await mocks.controller.restoreSession(), null);
  assert.equal(mocks.controller.getCurrentUser(), null);
  assert.equal(mocks.calls.includes("removeToken"), false);
});

test("removes an expired token after an unauthorized response", async () => {
  const mocks = createMocks();
  mocks.setToken("expired-token");
  mocks.api.getCurrentUser = async () => {
    const error = new Error("Authentication required.");
    error.status = 401;
    throw error;
  };

  assert.equal(await mocks.controller.restoreSession(), null);
  assert.equal(mocks.calls.includes("removeToken"), true);
});

test("preserves the token when session restoration fails due to network error", async () => {
  const mocks = createMocks();
  mocks.setToken("saved-token");
  mocks.api.getCurrentUser = async () => {
    throw new Error("Unable to connect.");
  };

  await assert.rejects(
    mocks.controller.restoreSession(),
    /Unable to connect/
  );

  assert.equal(mocks.calls.includes("removeToken"), false);
});

test("stores the token only after successful OTP verification", async () => {
  const mocks = createMocks();

  const user = await mocks.controller.verifyCode(
    " test@example.com ",
    " 123456 "
  );

  assert.equal(user.id, "user-1");
  assert.deepEqual(
    mocks.calls.filter((call) => Array.isArray(call)),
    [["verifyLoginCode", "test@example.com", "123456"]]
  );
  assert.equal(mocks.calls.includes("setToken"), true);
});

test("does not store a token when the login response is invalid", async () => {
  const mocks = createMocks();
  mocks.api.verifyLoginCode = async () => ({ user: null });

  await assert.rejects(
    mocks.controller.verifyCode("test@example.com", "123456"),
    /invalid login response/
  );

  assert.equal(mocks.calls.includes("setToken"), false);
});

test("signs out locally even if the server logout request fails", async () => {
  const mocks = createMocks();
  mocks.setToken("saved-token");
  mocks.api.logout = async () => {
    throw new Error("Network unavailable.");
  };

  await assert.rejects(
    mocks.controller.signOut(),
    /Network unavailable/
  );

  assert.equal(mocks.calls.includes("removeToken"), true);
  assert.equal(mocks.controller.getCurrentUser(), null);
});
