# RehabLens Wearable Sensor Integration Review


## Sensor Client

```javascript

export function validateSensorUrl(value) {
  try {
    const url = new URL(value.trim());
    return ["ws:", "wss:"].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function parseSensorPayload(rawData) {
  let data;

  try {
    data = JSON.parse(rawData);
  } catch {
    return null;
  }

  if (
    !data ||
    typeof data !== "object" ||
    data.type !== "sample" ||
    !Number.isFinite(data.tilt_deg) ||
    !Number.isInteger(data.seq) ||
    data.seq < 0 ||
    !Number.isFinite(data.t_ms) ||
    data.t_ms < 0 ||
    typeof data.calibration_ready !== "boolean"
  ) {
    return null;
  }

  return {
    type: data.type,
    tilt_deg: data.tilt_deg,
    seq: data.seq,
    t_ms: data.t_ms,
    calibration_ready: data.calibration_ready,
  };
}


```


## WebSocket Integration

```javascript

function clearSensorTimers() {
  clearTimeout(sensorReconnectTimer);
  clearInterval(sensorStaleTimer);
  sensorReconnectTimer = null;
  sensorStaleTimer = null;
}

function scheduleSensorReconnect(url) {
  if (!sensorShouldReconnect || sensorReconnectTimer) return;

  const delay = Math.min(1000 * (2 ** sensorReconnectAttempts), 10000);
  sensorReconnectAttempts += 1;

  sensorConnectionStatus.textContent =
    `Sensor: Reconnecting in ${Math.ceil(delay / 1000)}s`;

  sensorReconnectTimer = setTimeout(() => {
    sensorReconnectTimer = null;
    openSensorSocket(url);
  }, delay);
}

function openSensorSocket(url) {
  if (!sensorShouldReconnect) return;

  sensorConnectionStatus.textContent = "Sensor: Connecting...";
  sensorDataStatus.textContent = "Data: Waiting for samples";

  let socket;

  try {
    socket = new WebSocket(url);
  } catch {
    sensorConnectionStatus.textContent = "Sensor: Connection failed";
    scheduleSensorReconnect(url);
    return;
  }

  sensorSocket = socket;

  socket.onopen = () => {
    if (sensorSocket !== socket) return;

    sensorReconnectAttempts = 0;
    lastSensorReceivedAt = null;
    lastSensorSequence = null;

    sensorConnectionStatus.textContent = "Sensor: Connected";
    sensorDataStatus.textContent = "Data: Waiting for samples";

    clearInterval(sensorStaleTimer);
    sensorStaleTimer = setInterval(() => {
      if (
        sensorSocket === socket &&
        lastSensorReceivedAt !== null &&
        Date.now() - lastSensorReceivedAt > 500
      ) {
        sensorConnectionStatus.textContent = "Sensor: Connected";
        sensorDataStatus.textContent = "Data: Stale (no recent samples)";
      }
    }, 100);
  };

  socket.onmessage = (event) => {
    if (sensorSocket !== socket) return;

    const data = parseSensorPayload(event.data);

    if (!data) {
      sensorDataStatus.textContent = "Data: Invalid sample received";
      return;
    }

    lastSensorReceivedAt = Date.now();
    sensorInclination.textContent =
      `Relative Upper-Arm Inclination: ${data.tilt_deg.toFixed(1)}°`;

    sensorCalibrationStatus.textContent = data.calibration_ready
      ? "Calibration: Ready"
      : "Calibration: Not ready";

    let sequenceInfo = `Seq: ${data.seq}`;

    if (lastSensorSequence !== null) {
      if (data.seq === lastSensorSequence) {
        sequenceInfo += " (duplicate)";
      } else if (data.seq > lastSensorSequence + 1) {
        sequenceInfo += ` (gap: ${data.seq - lastSensorSequence - 1})`;
      }
    }

    lastSensorSequence = data.seq;
    sensorConnectionStatus.textContent = "Sensor: Connected";
    sensorDataStatus.textContent = `Data: Live · ${sequenceInfo}`;
  };

  socket.onerror = () => {
    if (sensorSocket === socket) {
      sensorConnectionStatus.textContent = "Sensor: Connection error";
    }
  };

  socket.onclose = () => {
    if (sensorSocket !== socket) return;

    sensorSocket = null;
    clearInterval(sensorStaleTimer);
    sensorStaleTimer = null;

    if (sensorShouldReconnect) {
      scheduleSensorReconnect(url);
    } else {
      sensorConnectionStatus.textContent = "Sensor: Disconnected";
    }
  };
}

function connectSensor() {
  const url = sensorEndpointInput.value.trim();

  if (!validateSensorUrl(url)) {
    sensorConnectionStatus.textContent = "Sensor: Invalid WebSocket URL";
    return;
  }

  sensorShouldReconnect = true;
  clearSensorTimers();

  if (sensorSocket) {
    sensorSocket.onclose = null;
    sensorSocket.close();
    sensorSocket = null;
  }

  sensorReconnectAttempts = 0;
  lastSensorReceivedAt = null;
  lastSensorSequence = null;

  sensorInclination.textContent = "Relative Upper-Arm Inclination: --";
  sensorCalibrationStatus.textContent = "Calibration: --";

  connectSensorButton.disabled = true;
  disconnectSensorButton.disabled = false;

  openSensorSocket(url);
}

function disconnectSensor() {
  sensorShouldReconnect = false;
  clearSensorTimers();

  if (sensorSocket) {
    const socket = sensorSocket;
    sensorSocket = null;
    socket.onclose = null;
    socket.close();
  }

  lastSensorReceivedAt = null;
  lastSensorSequence = null;

  connectSensorButton.disabled = false;
  disconnectSensorButton.disabled = true;
  sensorConnectionStatus.textContent = "Sensor: Disconnected";
  sensorInclination.textContent = "Relative Upper-Arm Inclination: --";
  sensorCalibrationStatus.textContent = "Calibration: --";
  sensorDataStatus.textContent = "Data: No data received";
}

connectSensorButton.addEventListener("click", connectSensor);
disconnectSensorButton.addEventListener("click", disconnectSensor);



```


## HTML Interface

```html

<div class="sensor-panel">
          <h3>Wearable Sensor</h3>
          <label for="sensorEndpoint">WebSocket Endpoint</label>
          <input id="sensorEndpoint" type="url" value="ws://10.93.32.156:8765/" placeholder="ws://IP:8765/" />
          <div class="sensor-controls">
            <button id="connectSensorButton" type="button">Connect Sensor</button>
            <button id="disconnectSensorButton" type="button" disabled>Disconnect Sensor</button>
          </div>
          <div class="monitoring-status">
            <p id="sensorConnectionStatus">Sensor: Disconnected</p>
            <p id="sensorInclination">Relative Upper-Arm Inclination: --</p>
            <p id="sensorCalibrationStatus">Calibration: --</p>
            <p id="sensorDataStatus">Data: No data received</p>
          </div>
        </div>
```


## CSS Interface

```css

.sensor-panel {
  margin-top: 20px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
}

.sensor-panel h3 {
  margin-bottom: 14px;
  color: var(--navy);
}

.sensor-panel label {
  display: block;
  margin-bottom: 7px;
  color: var(--muted);
  font-size: 13px;
}

.sensor-panel input {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 9px;
  margin-bottom: 12px;
}

.sensor-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.sensor-panel .monitoring-status {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (max-width: 480px) {
  .sensor-panel .monitoring-status {
    grid-template-columns: 1fr;
  }

  .sensor-controls button {
    width: 100%;
  }
}


```


## Sensor Tests

```javascript

import test from "node:test";
import assert from "node:assert/strict";
import {
  validateSensorUrl,
  parseSensorPayload,
} from "../src/sensor-client.mjs";

test("accepts valid WebSocket URLs", () => {
  assert.equal(validateSensorUrl("ws://10.93.32.156:8765/"), true);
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


```
