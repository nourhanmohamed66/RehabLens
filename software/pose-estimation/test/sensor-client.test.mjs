import test from "node:test";
import assert from "node:assert/strict";
import {
  validateSensorUrl,
  parseSensorPayload,
} from "../src/sensor-client.mjs";

test("accepts valid WebSocket URLs", () => {
  assert.equal(validateSensorUrl("ws://192.168.4.1:8765/"), true);
  assert.equal(validateSensorUrl("wss://sensor.example.com"), true);
});

test("rejects invalid WebSocket URLs", () => {
  assert.equal(validateSensorUrl("http://localhost:8765"), false);
  assert.equal(validateSensorUrl("invalid-url"), false);
  assert.equal(validateSensorUrl(""), false);
});

test("parses a valid sensor payload", () => {
  const payload = {
    type: "sample",
    tilt_deg: 42.5,
    seq: 10,
    t_ms: 400,
    calibration_ready: true,
  };

  assert.deepEqual(parseSensorPayload(JSON.stringify(payload)), payload);
});

test("rejects malformed JSON", () => {
  assert.equal(parseSensorPayload("{invalid"), null);
});

test("rejects missing or invalid sensor fields", () => {
  assert.equal(parseSensorPayload(JSON.stringify({
    tilt_deg: 42.5,
    type: "sample",
    seq: 10,
    t_ms: 400,
  })), null);

  assert.equal(parseSensorPayload(JSON.stringify({
    type: "sample",
    tilt_deg: "42.5",
    seq: 10,
    t_ms: 400,
    calibration_ready: true,
  })), null);
});

test("rejects negative sequence and timestamp values", () => {
  assert.equal(parseSensorPayload(JSON.stringify({
    tilt_deg: 42.5,
    type: "sample",
    seq: -1,
    t_ms: 400,
    calibration_ready: true,
  })), null);

  assert.equal(parseSensorPayload(JSON.stringify({
    tilt_deg: 42.5,
    type: "sample",
    seq: 10,
    t_ms: -1,
    calibration_ready: true,
  })), null);
});

test("accepts samples before calibration is ready", () => {
  const payload = {
    type: "sample",
    tilt_deg: 12.5,
    seq: 11,
    t_ms: 440,
    calibration_ready: false,
  };

  assert.deepEqual(parseSensorPayload(JSON.stringify(payload)), payload);
});

test("parses all three optional sensor axes", () => {
  const payload = {
    type: "sample",
    tilt_deg: 42.5,
    seq: 12,
    t_ms: 480,
    calibration_ready: true,
    ax: 0.1,
    ay: 0.2,
    az: 0.3,
  };
  assert.deepEqual(parseSensorPayload(JSON.stringify(payload)), payload);
});

test("rejects non-numeric sensor axis values", () => {
  const payload = {
    type: "sample",
    tilt_deg: 42.5,
    seq: 12,
    t_ms: 480,
    calibration_ready: true,
    ax: "invalid",
  };
  assert.equal(parseSensorPayload(JSON.stringify(payload)), null);
});
