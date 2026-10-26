# Week 4 - System Integration and Functional Testing

## Project
**RehabLens - AI-Assisted Rehabilitation Exercise Monitoring System**

## Week Goal
Integrate the available website, pose-estimation, exercise-monitoring, and sensor components. Test the complete user flow where possible and document components that are not yet ready.

This plan describes expected work only. Do not report a feature as implemented or tested until it has actually been demonstrated.

---

## Member 1 - Software Engineering

### Tasks
- Connect the Home, Exercise Session, Results, and Progress pages where available.
- Connect the session controls to the available camera and AI functions.
- Display actual session results, including repetition count and angle estimates when available.
- Handle camera errors and unavailable module outputs clearly.

### Required Deliverables
- `software/website/` - integrated website source files.
- `software/integration-ui-notes.md` - user flow, errors, and known limitations.

### Acceptance Criteria
- The available pages can be navigated in the intended order.
- Session controls interact with implemented functions.
- Displayed results come from actual outputs, not placeholder values presented as real measurements.
- Missing modules and errors are communicated clearly.

---

## Member 2 - Software Engineering

### Tasks
- Connect pose estimation, shoulder-angle calculation, and repetition counting.
- Check that landmarks and angle values are updated during a session.
- Handle missing landmarks and unreliable detection.
- Review the repetition-counting logic using the agreed movement criteria.

### Required Deliverables
- `software/pose-estimation/` - updated implementation.
- `software/ai-integration-tests.md` - test cases and actual results.

### Acceptance Criteria
- Available AI functions can work together in a session.
- Angle and repetition outputs follow the documented logic.
- Missing or unreliable pose data is handled appropriately.
- Known limitations are recorded.

---

## Member 3 - Biomedical Engineering

### Tasks
- Review the integrated exercise instructions and movement criteria.
- Check that the repetition definition matches the agreed exercise protocol.
- Review the wording of warnings and exercise guidance.
- Identify movement conditions that require further evaluation.

### Required Deliverables
- `biomedical/integration-review.md`
- Updated `biomedical/shoulder-flexion-protocol.md`, if needed.

### Acceptance Criteria
- The protocol and implemented movement criteria are compared.
- Differences and unresolved questions are documented.
- Any suggested changes are communicated to the software team.
- No claims of medical safety or clinical validation are made without appropriate evidence.

---

## Member 4 - Biomedical Engineering

### Tasks
- Coordinate repeatable tests of the integrated prototype.
- Compare angle estimates with the agreed reference method where available.
- Check repetition-counting results against manually observed repetitions.
- Record failures, measurement differences, and possible sources of error.

### Required Deliverables
- `testing/week-04-test-cases.md`
- `testing/week-04-results.md`

### Acceptance Criteria
- Test procedures and conditions are documented.
- Actual results are recorded for completed trials.
- Failed, blocked, and incomplete tests are clearly identified.
- Conclusions are limited to the evidence collected.

---

## Member 5 - Computer Engineering

### Tasks
- Continue preparing the ESP32 and MPU6050 sensor module.
- Test sensor data output and communication with the laptop where hardware is available.
- Agree on a data format with the software team.
- Investigate whether sensor readings can be collected alongside a camera-based session.

### Required Deliverables
- `hardware/firmware/` - updated firmware, if implemented.
- `hardware/sensor-integration-notes.md`
- `hardware/week-04-test-results.md`

### Acceptance Criteria
- The actual hardware and communication status is documented.
- The data format, units, and sampling details are recorded where known.
- Sensor integration is marked as blocked if the hardware or required software is unavailable.
- Sensor readings are not treated as direct shoulder-joint angles without a validated method.

---

## Team Integration

### Tasks
- Define the session data fields shared between the website and AI module.
- Document how sensor readings are identified and timestamped, if available.
- Test the complete session flow with the available modules.
- Record integration dependencies and assign owners to unresolved problems.

### Expected Deliverable
- `software/integration-notes.md`

## Definition of Done

A task is complete when:
- The relevant implementation or document exists.
- The responsible member has reviewed the work.
- Test results reflect actual execution.
- Known issues and limitations are documented.
- Changes have been committed and pushed to GitHub.

## Week-End Review

- Review which components were successfully integrated.
- List completed, failed, and blocked tests.
- Assign owners to unresolved integration issues.
- Prepare the Week 5 testing and improvement plan.

**Important:** RehabLens is an educational prototype. It is not a medical diagnostic system and does not replace a physiotherapist.
