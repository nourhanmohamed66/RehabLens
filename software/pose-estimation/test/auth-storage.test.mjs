import test from "node:test";
import assert from "node:assert/strict";
import { createAuthStorage } from "../src/auth-storage.mjs";

function createMockWebStorage() {
  const values = new Map();

  return {
    values,
    setItem(key, value) {
      values.set(key, value);
    },
    getItem(key) {
      return values.get(key) ?? null;
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}

function createMockSecureStorage() {
  const values = new Map();
  const calls = [];

  return {
    values,
    calls,
    async setKeyPrefix(prefix) {
      calls.push(["setKeyPrefix", prefix]);
    },
    async set(key, value) {
      calls.push(["set", key, value]);
      values.set(key, value);
    },
    async get(key) {
      calls.push(["get", key]);
      return values.get(key) ?? null;
    },
    async remove(key) {
      calls.push(["remove", key]);
      return values.delete(key);
    },
  };
}

test("web storage saves, retrieves, and removes the token", async () => {
  const webStorage = createMockWebStorage();
  const storage = createAuthStorage({ webStorage });

  await storage.setToken("web-token");

  assert.equal(await storage.getToken(), "web-token");
  assert.equal(webStorage.values.get("rehablens_access_token"), "web-token");

  await storage.removeToken();

  assert.equal(await storage.getToken(), null);
});

test("native storage uses secure storage and sets its prefix once", async () => {
  const secureStorage = createMockSecureStorage();
  const storage = createAuthStorage({
    isNativePlatform: true,
    secureStorage,
  });

  await storage.setToken("native-token");

  assert.equal(await storage.getToken(), "native-token");

  await storage.removeToken();

  assert.equal(await storage.getToken(), null);
  assert.equal(
    secureStorage.calls.filter(([method]) => method === "setKeyPrefix").length,
    1
  );
  assert.deepEqual(secureStorage.calls[0], [
    "setKeyPrefix",
    "rehablens-auth_",
  ]);
});

test("native storage does not fall back to web storage", async () => {
  const webStorage = createMockWebStorage();
  const storage = createAuthStorage({
    isNativePlatform: true,
    webStorage,
  });

  await assert.rejects(
    storage.setToken("native-token"),
    /Secure storage is unavailable/
  );

  assert.equal(webStorage.values.size, 0);
});

test("web storage fails clearly when unavailable", async () => {
  const storage = createAuthStorage();

  await assert.rejects(
    storage.getToken(),
    /Browser session storage is unavailable/
  );
});

test("empty or invalid tokens are rejected", async () => {
  const storage = createAuthStorage({
    webStorage: createMockWebStorage(),
  });

  await assert.rejects(storage.setToken(""), TypeError);
  await assert.rejects(storage.setToken("   "), TypeError);
  await assert.rejects(storage.setToken(null), TypeError);
});

test("native storage rejects values that are not strings", async () => {
  const secureStorage = createMockSecureStorage();
  secureStorage.values.set("access_token", { token: "invalid" });

  const storage = createAuthStorage({
    isNativePlatform: true,
    secureStorage,
  });

  await assert.rejects(
    storage.getToken(),
    /invalid format/
  );
});
