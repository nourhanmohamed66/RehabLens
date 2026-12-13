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
  for (const axis of ["ax", "ay", "az"]) {
    if (axis in data && !Number.isFinite(data[axis])) return null;
  }
  const {type, tilt_deg, seq, t_ms, calibration_ready, ax, ay, az} = data;
  return {
    type, tilt_deg, seq, t_ms, calibration_ready,
    ...(ax !== undefined ? {ax} : {}),
    ...(ay !== undefined ? {ay} : {}),
    ...(az !== undefined ? {az} : {}),
  };
}
