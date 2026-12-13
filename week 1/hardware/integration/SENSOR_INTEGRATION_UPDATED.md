# RehabLens Wearable Sensor Integration — Updated

RehabLens — updated wearable sensor integration

Quick standalone check (Windows, no internet needed):
1. Connect the laptop to RehabLens Wi-Fi.
2. Stop PowerShell WebSocket tests to isolate one client.
3. Open Sensor_Test.html in Chrome or Edge. Select Connect Sensor.
   If file-origin access is blocked, serve the folder locally instead:
   in PowerShell in this folder, run `py -m http.server 8000 --bind 127.0.0.1`
   (requires Python already installed), then open http://127.0.0.1:8000/Sensor_Test.html.
4. Start recording, perform the fixture test, stop recording and Export JSONL.
   Keep the tab in the foreground. Recording is in memory until exported.
   Each sample row contains the complete firmware JSON in payload, host time,
   connection ID and sequence flags. Connection and recording events are separate rows.
   The counter counts received valid sample messages, including duplicates;
   do not interpret this as the number of unique records or a verified reception rate.
   Reconnection is recovery, not proof of uninterrupted transmission.

Merge into the existing Vite project (software team):
- Replace src/sensor-client.mjs with the supplied file.
- Copy src/sensor-integration.mjs into src/.
- Replace the existing sensor panel in index.html with sensor-panel.html contents.
- Replace the old sensor panel CSS rules with sensor-panel.css contents.
- Remove the old sensor-only WebSocket functions, timers, state and event listeners
  from main.js (do not remove camera/session code). Remove unused sensor imports.
- Add `import { mountSensorIntegration } from './sensor-integration.mjs';` in main.js
  and call `mountSensorIntegration();` once after the DOM exists.
- Copy tests into the tests folder. From project root run `node --test tests/sensor*.test.mjs`.
- Use local Vite HTTP URL (localhost). A hosted HTTPS page may block ws:// or local
  network access; keep camera assets, model and WASM available offline.

Scope: the supplied source was a Markdown review, not a complete Vite project.
The camera app and its existing history logic are not included or modified here.
The firmware is unchanged. Browser tests with real hardware are still required.
The 450 ms stale threshold with 25 ms polling targets <=0.5 s in a foreground tab;
actual browser scheduling delays must be measured. Reconnection follows 1–10 s
backoff, with 5 s silence timeout after samples (15 s initial grace period).


## Sensor Client

```javascript
export function validateSensorUrl(value) {
  try {
    const url = new URL(value.trim());
    return ['ws:', 'wss:'].includes(url.protocol) && !!url.hostname &&
      !url.hash && !url.username && !url.password;
  } catch { return false; }
}

export function parseSensorPayload(rawData) {
  let data;
  try { data = JSON.parse(rawData); } catch { return null; }
  if (!data || data.type !== 'sample' || !Number.isFinite(data.tilt_deg) ||
      data.tilt_deg < 0 || data.tilt_deg > 180 ||
      !Number.isSafeInteger(data.seq) || data.seq < 0 ||
      !Number.isFinite(data.t_ms) || data.t_ms < 0 ||
      typeof data.calibration_ready !== 'boolean') return null;
  const {type, tilt_deg, seq, t_ms, calibration_ready} = data;
  return {type, tilt_deg, seq, t_ms, calibration_ready};
}
```

## WebSocket Integration

```javascript
import { validateSensorUrl, parseSensorPayload } from './sensor-client.mjs';

export const DEFAULT_SENSOR_URL = 'ws://192.168.4.1:8765/';

export function mountSensorIntegration(root = document, env = globalThis) {
  const get = id => {
    const el = root.getElementById(id);
    if (!el) throw new Error(`Missing sensor element: ${id}`);
    return el;
  };
  const input = get('sensorEndpoint');
  const connect = get('connectSensorButton');
  const disconnect = get('disconnectSensorButton');
  const connection = get('sensorConnectionStatus');
  const angle = get('sensorInclination');
  const calibration = get('sensorCalibrationStatus');
  const status = get('sensorDataStatus');
  const start = get('startSensorLog');
  const stop = get('stopSensorLog');
  const download = get('downloadSensorLog');
  const logStatus = get('sensorLogStatus');
  const now = () => env.performance.now();
  const iso = () => new Date().toISOString();
  let active = false, socket = null, reconnectTimer = null, watchdog = null;
  let attempts = 0, endpoint = DEFAULT_SENSOR_URL, connectionId = 0;
  let openedAt = null, lastFresh = null, lastSeq = null, lastDeviceTime = null;
  let recording = false, rows = [], count = 0, startAt = 0;
  const MAX_RECORDS = 50000;

  function hideAngle(cal = 'Unavailable') {
    angle.textContent = 'Relative Upper-Arm Inclination: --';
    calibration.textContent = `Calibration: ${cal}`;
  }
  function updateLog() {
    logStatus.textContent = `Log: ${recording ? 'Recording' : 'Stopped'} · ${count} samples`;
    start.disabled = recording;
    stop.disabled = !recording;
    download.disabled = recording || rows.length === 0;
  }
  function log(event, details = {}) {
    if (!recording) return;
    rows.push({ log_event: event, host_received_at: iso(),
      host_elapsed_ms: Math.round(now() - startAt), connection_id: connectionId, ...details });
    if (event === 'sample') count++;
    if (rows.length >= MAX_RECORDS) stopLog('record_limit');
  }
  function startLog() {
    if (recording) return;
    if (rows.length && !env.confirm('Replace the previous log? Export it first if needed.')) return;
    rows = []; count = 0; startAt = now(); recording = true;
    log('recording_start', {endpoint, nominal_hz: 25});
    updateLog();
  }
  function stopLog(reason = 'manual') {
    if (!recording) return;
    rows.push({log_event: 'recording_stop', host_received_at: iso(),
      host_elapsed_ms: Math.round(now() - startAt), connection_id: connectionId,
      reason, received_samples: count});
    recording = false; updateLog();
  }
  function exportLog() {
    if (recording || !rows.length) return;
    const blob = new env.Blob([rows.map(r => JSON.stringify(r)).join('\n') + '\n'],
      {type: 'application/x-ndjson'});
    const url = env.URL.createObjectURL(blob);
    const a = root.createElement('a');
    a.href = url; a.download = `RehabLens_${iso().replace(/[:.]/g, '-')}.jsonl`;
    root.body.appendChild(a); a.click(); a.remove();
    env.setTimeout(() => env.URL.revokeObjectURL(url), 1000);
  }
  function clearWatchdog() {
    if (watchdog !== null) env.clearInterval(watchdog);
    watchdog = null;
  }
  function retireSocket() {
    clearWatchdog();
    const old = socket; socket = null;
    if (old) {
      old.onopen = old.onmessage = old.onerror = old.onclose = null;
      try { old.close(); } catch { /* already closed */ }
    }
  }
  function scheduleReconnect(reason) {
    hideAngle(); status.textContent = `Data: Unavailable (${reason})`;
    if (!active || reconnectTimer !== null) return;
    const delay = Math.min(1000 * 2 ** Math.min(attempts++, 4), 10000);
    connection.textContent = `Sensor: Reconnecting in ${delay / 1000}s`;
    reconnectTimer = env.setTimeout(() => { reconnectTimer = null; openSocket(); }, delay);
  }
  function fail(reason) {
    log('connection_lost', {reason, last_seq: lastSeq, last_device_t_ms: lastDeviceTime});
    retireSocket(); scheduleReconnect(reason);
  }
  function openSocket() {
    if (!active) return;
    connection.textContent = 'Sensor: Connecting...';
    status.textContent = 'Data: Waiting for samples'; hideAngle();
    const connectingAt = now();
    let current;
    try { current = new env.WebSocket(endpoint); }
    catch { scheduleReconnect('connection failed'); return; }
    socket = current; connectionId++;
    openedAt = lastFresh = lastSeq = lastDeviceTime = null;
    let stale = false;
    watchdog = env.setInterval(() => {
      if (socket !== current) return;
      const t = now();
      if (openedAt === null) {
        if (t - connectingAt >= 10000) fail('connection timeout');
        return;
      }
      const age = t - (lastFresh ?? openedAt);
      // 450 ms + 25 ms polling margin; verify <=500 ms in foreground.
      if (age >= 450 && !stale) {
        stale = true; hideAngle();
        status.textContent = 'Data: Stale (no fresh samples)';
        log('stale', {last_seq: lastSeq});
      }
      // Allow startup calibration time before the first valid sample.
      if (age >= (lastFresh === null ? 15000 : 5000)) fail('silent stream');
    }, 25);
    current.onopen = () => {
      if (socket !== current) return;
      openedAt = now(); connection.textContent = 'Sensor: Connected';
      log('connection_open', {endpoint});
    };
    current.onmessage = event => {
      if (socket !== current) return;
      const data = parseSensorPayload(event.data);
      if (!data) {
        try {
          const msg = JSON.parse(event.data);
          if (msg?.type === 'status' || msg?.type === 'error') {
            log('device_message', {payload: msg});
            if (msg.type === 'error') { hideAngle(); status.textContent = `Data: ${msg.error || 'Device error'}`; }
            return;
          }
        } catch { /* malformed */ }
        log('invalid_message', {raw: String(event.data)}); return;
      }
      const reboot = lastSeq !== null && data.seq < lastSeq && data.t_ms < lastDeviceTime;
      const duplicate = lastSeq !== null && data.seq === lastSeq;
      const outOfOrder = lastSeq !== null && !reboot &&
        (data.seq < lastSeq || data.t_ms <= lastDeviceTime);
      const gap = lastSeq !== null && !reboot ? Math.max(0, data.seq - lastSeq - 1) : 0;
      log('sample', {payload: JSON.parse(event.data), duplicate, out_of_order: outOfOrder,
        gap_before: gap, possible_device_restart: reboot});
      if (recording && count % 25 === 0) updateLog();
      if (duplicate || outOfOrder) return;
      if (reboot) log('possible_device_restart', {seq: data.seq, t_ms: data.t_ms});
      lastFresh = now(); stale = false; attempts = 0;
      lastSeq = data.seq; lastDeviceTime = data.t_ms;
      connection.textContent = 'Sensor: Connected';
      if (!data.calibration_ready) {
        hideAngle('Not ready'); status.textContent = `Data: Waiting for calibration · Seq: ${data.seq}`;
        return;
      }
      angle.textContent = `Relative Upper-Arm Inclination: ${data.tilt_deg.toFixed(1)}°`;
      calibration.textContent = 'Calibration: Ready';
      status.textContent = `Data: Live · Seq: ${data.seq}${gap ? ` (gap: ${gap})` : ''}${reboot ? ' (restart?)' : ''}`;
    };
    current.onerror = () => { if (socket === current) fail('WebSocket error'); };
    current.onclose = () => { if (socket === current) fail('socket closed'); };
  }
  function connectSensor() {
    if (active) return;
    const url = input.value.trim();
    if (!validateSensorUrl(url)) { connection.textContent = 'Sensor: Invalid WebSocket URL'; return; }
    endpoint = url; active = true; attempts = 0;
    connect.disabled = true; disconnect.disabled = false; input.disabled = true;
    openSocket();
  }
  function disconnectSensor() {
    active = false;
    if (reconnectTimer !== null) env.clearTimeout(reconnectTimer);
    reconnectTimer = null; log('manual_disconnect'); retireSocket();
    connect.disabled = false; disconnect.disabled = true; input.disabled = false;
    hideAngle(); connection.textContent = 'Sensor: Disconnected'; status.textContent = 'Data: No data received';
  }
  input.value = DEFAULT_SENSOR_URL;
  connect.addEventListener('click', connectSensor);
  disconnect.addEventListener('click', disconnectSensor);
  start.addEventListener('click', startLog);
  stop.addEventListener('click', () => stopLog());
  download.addEventListener('click', exportLog);
  disconnectSensor(); updateLog();
  return {connectSensor, disconnectSensor, startLog, stopLog, getLog: () => rows.slice()};
}
```

## HTML Interface

```html
<div class="sensor-panel">
          <h3>Wearable Sensor</h3>
          <label for="sensorEndpoint">WebSocket Endpoint</label>
          <input id="sensorEndpoint" type="url" value="ws://192.168.4.1:8765/" placeholder="ws://IP:8765/" />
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
          <div class="sensor-controls sensor-log-controls">
    <button id="startSensorLog" type="button">Start recording</button>
    <button id="stopSensorLog" type="button" disabled>Stop recording</button>
    <button id="downloadSensorLog" type="button" disabled>Export JSONL</button>
  </div>
  <p id="sensorLogStatus">Log: Stopped · 0 samples</p>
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

.sensor-log-controls { margin-top: 12px; }
#sensorLogStatus { color: var(--muted); font-size: 13px; }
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
```

## Integration Tests

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import {mountSensorIntegration} from '../src/sensor-integration.mjs';

function fixture() {
  let t = 0, serial = 0;
  const timers = new Map(), sockets = [], elements = new Map();
  const set = (fn, delay, repeat) => { const id = ++serial; timers.set(id,{fn, at:t+delay, repeat, delay}); return id; };
  function advance(ms) {
    const end=t+ms;
    while (true) {
      const next=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];
      if(!next) break;
      const [id,v]=next; t=v.at;
      if(v.repeat) v.at+=v.delay; else timers.delete(id);
      v.fn();
    }
    t=end;
  }
  class Socket {
    constructor(url){ this.url=url; sockets.push(this); }
    close(){ this.closed=true; }
    open(){ this.onopen?.(); }
    message(data){this.onmessage?.({data:JSON.stringify(data)});}
  }
  const root={getElementById(id){if(!elements.has(id))elements.set(id,{value:'',textContent:'',addEventListener(){}});return elements.get(id);}};
  const env={WebSocket:Socket, performance:{now:()=>t},setTimeout:(f,d)=>set(f,d,false),setInterval:(f,d)=>set(f,d,true),clearTimeout:id=>timers.delete(id),clearInterval:id=>timers.delete(id),confirm:()=>true};
  const api=mountSensorIntegration(root,env);
  const sample=(seq=1, ready=true)=>({type:'sample',tilt_deg:42.5,seq,t_ms:seq*40,calibration_ready:ready,ax:1});
  return {api,advance,sockets,sample,el:id=>root.getElementById(id)};
}
test('SoftAP endpoint, status message, fresh angle, and stale hiding within 500 ms',()=>{
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; assert.equal(s.url,'ws://192.168.4.1:8765/'); s.open(); s.message({type:'status',status:'ready'}); s.message(f.sample()); assert.match(f.el('sensorInclination').textContent,/42.5/); f.advance(475); assert.match(f.el('sensorInclination').textContent,/--/); assert.match(f.el('sensorDataStatus').textContent,/Stale/);
});
test('silent socket is retired and reconnects; manual disconnect cancels retries',()=>{
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; s.open(); s.message(f.sample()); f.advance(5000); assert.equal(s.closed,true); f.advance(1000); assert.equal(f.sockets.length,2); f.api.disconnectSensor(); f.advance(20000); assert.equal(f.sockets.length,2);
});
test('uncalibrated and duplicate readings do not expose unsafe or stale angle',()=>{
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; s.open(); s.message(f.sample(1,false)); assert.match(f.el('sensorInclination').textContent,/--/); s.message(f.sample(2)); f.advance(400); s.message(f.sample(2)); f.advance(75); assert.match(f.el('sensorInclination').textContent,/--/);
});
test('raw log captures axes, duplicates, gaps, disconnection, timestamps and duration',()=>{
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; s.open(); f.api.startLog(); s.message(f.sample(1)); f.advance(40); s.message(f.sample(1)); f.advance(80); s.message(f.sample(4)); s.onerror(); f.api.stopLog(); const rows=f.api.getLog(); const samples=rows.filter(r=>r.log_event==='sample'); assert.equal(samples.length,3); assert.equal(samples[0].payload.ax,1); assert.equal(samples[1].duplicate,true); assert.equal(samples[2].gap_before,2); assert.ok(rows.some(r=>r.log_event==='connection_lost')); assert.equal(rows.at(-1).host_elapsed_ms,120);
});
test('no first sample and failed handshake trigger reconnect',()=>{
 const f=fixture(); f.api.connectSensor(); f.advance(10000); assert.equal(f.sockets[0].closed,true); f.advance(1000); f.sockets[1].open(); f.advance(15000); assert.equal(f.sockets[1].closed,true);
});
```
