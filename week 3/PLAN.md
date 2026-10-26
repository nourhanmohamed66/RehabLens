# Week 3 - Joint Angle and Repetition Counting

## Project
**RehabLens - AI-Assisted Rehabilitation Exercise Monitoring System**

## Week Goal
Develop the first version of shoulder-angle estimation and repetition counting, improve the exercise-session interface, and continue preparing the hardware and validation process.

This plan describes expected work only. Record actual progress and test results separately.

---

## Member 1 - Software Engineering

### Tasks
- Improve the Exercise Session page.
- Display the camera feed and the pose-estimation output when available.
- Add clear session controls, such as Start and Stop.
- Prepare a basic Results page to show session information.

### Required Deliverables
- `software/website/` - updated website source files.
- `software/session-ui-notes.md` - interface behavior and known limitations.

### Acceptance Criteria
- The session interface can be opened and navigated.
- Start and Stop controls behave as documented.
- Missing camera or AI output is handled clearly.
- No fake exercise results are displayed as real measurements.

---

## Member 2 - Software Engineering

### Tasks
- Implement the first shoulder-angle calculation using relevant pose landmarks.
- Document the points and mathematical method used.
- Develop an initial repetition-counting state machine based on the agreed movement criteria.
- Handle missing or unreliable landmarks where possible.

### Required Deliverables
- `software/pose-estimation/` - updated implementation.
- `software/angle-and-repetition-logic.md` - method, thresholds, and limitations.

### Acceptance Criteria
- The angle calculation uses documented landmarks.
- The repetition logic has defined movement states and transition conditions.
- Missing landmarks do not silently produce misleading results.
- Any thresholds are documented and treated as provisional until validated.

---

## Member 3 - Biomedical Engineering

### Tasks
- Review the movement criteria used by the angle and repetition logic.
- Clarify the start and end conditions for one repetition.
- Review exercise instructions and safety notes.
- Identify situations where the prototype should avoid reporting a reliable repetition.

### Required Deliverables
- `biomedical/movement-criteria-review.md`
- Updated `biomedical/shoulder-flexion-protocol.md`, if changes are needed.

### Acceptance Criteria
- The movement criteria are understandable to the software team.
- The repetition definition is documented.
- Any unresolved clinical or measurement questions are clearly listed.
- The review does not claim clinical validation.

---

## Member 4 - Biomedical Engineering

### Tasks
- Prepare repeatable trials for checking angle estimates and repetition counts.
- Use the agreed reference method where available.
- Record observations for different camera positions or movement conditions.
- Identify sources of measurement error.

### Required Deliverables
- `testing/week-03-test-plan.md`
- `testing/week-03-results.md`

### Acceptance Criteria
- The test plan specifies the setup and procedure.
- Results contain only measurements from trials actually performed.
- Failed, incomplete, or blocked trials are recorded honestly.
- Measurement limitations and possible sources of error are documented.

---

## Member 5 - Computer Engineering

### Tasks
- Continue ESP32 and MPU6050 firmware development.
- Read and record sensor data if the hardware is available.
- Investigate sensor initialization, sampling, and serial output.
- Document any calibration steps required for reliable readings.

### Required Deliverables
- `hardware/firmware/` - updated firmware, if implemented.
- `hardware/sensor-calibration-notes.md`
- `hardware/week-03-sensor-results.md`

### Acceptance Criteria
- Firmware changes are documented.
- Actual serial readings are recorded only if collected.
- Calibration steps and unresolved issues are listed.
- Sensor measurements are not assumed to equal shoulder-joint angles without a validated method.

---

## Team Integration

### Tasks
- Agree on the format for sharing angle estimates and repetition counts.
- Identify which module produces each value and its unit.
- Test communication between modules only when the required components are ready.
- Record integration failures and their causes.

### Expected Deliverable
- `software/integration-notes.md` or an update to the existing integration documentation.

## Definition of Done

A task is complete when:
- The deliverable exists and has been reviewed.
- The implementation or procedure can be demonstrated, where applicable.
- Actual tests and limitations are documented.
- Changes are committed and pushed to GitHub.

## Week-End Review

- Review angle-estimation and repetition-counting progress.
- Review the actual test evidence.
- Record unfinished work and dependencies.
- Decide what is ready for integration in Week 4.

**Important:** RehabLens is an educational prototype. It is not a medical diagnostic system and does not replace a physiotherapist.
