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
  const axisX = get('sensorAxisX');
  const axisY = get('sensorAxisY');
  const axisZ = get('sensorAxisZ');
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
    axisX.textContent = 'X Axis (ax): --';
    axisY.textContent = 'Y Axis (ay): --';
    axisZ.textContent = 'Z Axis (az): --';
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
      axisX.textContent = `X Axis (ax): ${data.ax?.toFixed(3) ?? '--'}`;
      axisY.textContent = `Y Axis (ay): ${data.ay?.toFixed(3) ?? '--'}`;
      axisZ.textContent = `Z Axis (az): ${data.az?.toFixed(3) ?? '--'}`;
      if (!data.calibration_ready) {
        angle.textContent = 'Relative Upper-Arm Inclination: --';
        calibration.textContent = 'Calibration: Not ready';
        status.textContent = `Data: Waiting for calibration · Seq: ${data.seq}`;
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
