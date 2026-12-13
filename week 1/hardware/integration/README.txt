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
