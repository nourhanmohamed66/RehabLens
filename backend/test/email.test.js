import test from "node:test";
import assert from "node:assert/strict";

import { sendVerificationCode } from "../src/email.js";

const env = {
  BREVO_API_KEY: "test-key",
  BREVO_FROM_EMAIL: "sender@example.com",
  BREVO_SENDER_NAME: "RehabLens",
};

test("email service rejects missing configuration", async () => {
  await assert.rejects(
    sendVerificationCode("user@example.com", "123456", {}),
    /not configured/
  );
});

test("email service sends a valid Brevo request", async (t) => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://api.brevo.com/v3/smtp/email");
    assert.equal(options.headers["api-key"], "test-key");

    const body = JSON.parse(options.body);
    assert.equal(body.to[0].email, "user@example.com");
    assert.match(body.textContent, /123456/);

    return new Response(null, { status: 201 });
  };

  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  await assert.doesNotReject(
    sendVerificationCode("user@example.com", "123456", env)
  );
});

test("email service rejects failed Brevo responses", async (t) => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () => new Response(null, { status: 500 });

  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  await assert.rejects(
    sendVerificationCode("user@example.com", "123456", env),
    /could not be sent/
  );
});
