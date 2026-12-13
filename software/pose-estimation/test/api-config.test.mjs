import test from "node:test";
import assert from "node:assert/strict";
import { getApiBaseUrl } from "../src/api-config.mjs";

test("uses the configured API URL", () => {
  assert.equal(
    getApiBaseUrl({
      configuredBaseUrl: "https://api.example.com/",
      isDevelopment: true,
    }),
    "https://api.example.com"
  );
});

test("uses localhost during development when no URL is configured", () => {
  assert.equal(
    getApiBaseUrl({ isDevelopment: true }),
    "http://localhost:8787"
  );
});

test("does not use localhost in production when URL is missing", () => {
  assert.equal(
    getApiBaseUrl({ isDevelopment: false }),
    ""
  );
});

test("handles an empty configured URL", () => {
  assert.equal(
    getApiBaseUrl({
      configuredBaseUrl: "   ",
      isDevelopment: false,
    }),
    ""
  );
});
