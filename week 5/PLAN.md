# Week 5 - System Testing and Bug Fixing

## Project
**RehabLens - AI-Assisted Rehabilitation Exercise Monitoring System**

## Week Goal
Test the integrated prototype, investigate reported problems, improve the reliability of implemented features, and document the results. Focus on real test evidence rather than unverified claims.

This plan lists expected tasks. Features that are not implemented or cannot be tested must be reported as pending or blocked.

---

## Member 1 - Software Engineering

### Tasks
- Test navigation between the available website pages.
- Test the exercise-session workflow, including starting and stopping a session.
- Check layout and usability on different screen sizes, including a 390-pixel-wide viewport.
- Fix website bugs found during testing.
- Check that session results are displayed consistently and accurately.

### Required Deliverables
- `software/website/` - updated source files.
- `software/website-test-report.md`

### Acceptance Criteria
- Navigation and implemented session controls are tested.
- Layout issues and horizontal scrolling are recorded.
- Bugs and fixes are documented.
- The report includes actual test outcomes and remaining issues.

---

## Member 2 - Software Engineering

### Tasks
- Test pose detection under different lighting and camera-position conditions.
- Test shoulder-angle calculations using the agreed reference method where available.
- Test repetition counting against manually observed repetitions.
- Investigate missed detections, duplicate counts, and unstable angle estimates.
- Improve the implemented logic where test evidence supports a change.

### Required Deliverables
- `software/ai-test-report.md`
- Updated `software/pose-estimation/` implementation, if changes are needed.

### Acceptance Criteria
- Test conditions and results are documented.
- Angle differences are calculated only when valid reference measurements exist.
- Repetition-counting results are compared with actual observed repetitions.
- Changes and known limitations are explained.

---

## Member 3 - Biomedical Engineering

### Tasks
- Review the test procedures against the agreed Shoulder Flexion protocol.
- Check that repetition-counting criteria match the documented movement stages.
- Review exercise instructions and safety-related wording.
- Identify movement conditions that the prototype does not handle reliably.

### Required Deliverables
- `biomedical/week-05-protocol-review.md`
- Updated `biomedical/shoulder-flexion-protocol.md`, if needed.

### Acceptance Criteria
- Differences between the protocol and implementation are recorded.
- Recommended changes are explained.
- Limitations are communicated to the software team.
- The prototype is not described as clinically validated.

---

## Member 4 - Biomedical Engineering

### Tasks
- Coordinate repeatable testing sessions.
- Record reference measurements and observed repetitions where feasible.
- Organize the collected results in a consistent format.
- Summarize errors, variability, and possible sources of measurement differences.
- Identify which additional tests are needed.

### Required Deliverables
- `testing/week-05-test-results.md`
- `testing/error-analysis.md`

### Acceptance Criteria
- Each recorded result identifies the test conditions.
- Results are based on measurements actually collected.
- Failed, incomplete, and blocked tests are included.
- Conclusions reflect the available evidence and sample size.

---

## Member 5 - Computer Engineering

### Tasks
- Test ESP32 and MPU6050 readings and serial communication, if the hardware is available.
- Investigate unstable, missing, or inconsistent sensor readings.
- Review sensor initialization and calibration procedures.
- Check whether sensor data can be collected alongside a camera-based session.
- Document any remaining hardware-integration problems.

### Required Deliverables
- `hardware/week-05-sensor-test-report.md`
- Updated `hardware/firmware/`, if changes are needed.
- `hardware/calibration-notes.md`

### Acceptance Criteria
- Actual sensor readings and test conditions are recorded.
- Hardware limitations and calibration steps are documented.
- Hardware-dependent tests are marked blocked if components are unavailable.
- Sensor data is not interpreted as a validated shoulder-joint angle without a suitable method.

---

## Team Integration

### Tasks
- Run regression tests on the implemented features after bug fixes.
- Verify that changes in one module do not break another.
- Record the status of each integration issue.
- Prioritize problems that prevent the main exercise-session workflow.

### Expected Deliverable
- `testing/week-05-regression-report.md`

## Definition of Done

A task is complete when:
- The test or fix has actually been performed.
- Relevant evidence is recorded.
- Test failures and unresolved issues are documented.
- Changes have been reviewed and pushed to GitHub.

## Week-End Review

- Summarize the main bugs found and fixed.
- Review actual angle and repetition-counting results.
- Identify features that remain incomplete.
- Prepare a realistic final-week checklist.

**Important:** RehabLens is an educational prototype. It is not a medical diagnostic system and does not replace a physiotherapist.
