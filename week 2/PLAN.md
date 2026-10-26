# Week 2 - Independent Component Implementation

## Project
**RehabLens - AI-Assisted Rehabilitation Exercise Monitoring System**

## Week Goal
Start implementing the website, pose-estimation, exercise-protocol, testing, and hardware components independently.

This plan lists the expected tasks and deliverables. Tasks must not be marked as completed until the work has actually been done and reviewed.

---

## Member 1 - Software Engineering

### Tasks
- Create the initial website structure.
- Prepare the Home and Exercise Session pages.
- Add a clear way to start an exercise session.
- Request webcam permission and display a useful message if access is denied.

### Required Deliverables
- `software/website/` - website source files.
- `software/webcam-test.md` - webcam testing steps and actual results.

### Acceptance Criteria
- The website opens in a browser.
- The planned pages are accessible.
- Webcam permission is requested when needed.
- Denied camera access is handled without crashing the page.

---

## Member 2 - Software Engineering

### Tasks
- Set up MediaPipe Pose Landmarker in the browser.
- Access the webcam frames for pose detection.
- Display or log the detected body landmarks.
- Identify the landmarks needed for Shoulder Flexion.

### Required Deliverables
- `software/pose-estimation/` - implementation files or a working prototype.
- `software/pose-test-results.md` - setup instructions and actual test results.

### Acceptance Criteria
- The pose-estimation prototype loads successfully.
- Relevant landmarks can be detected when a person is visible.
- Detection problems and limitations are documented.
- No accuracy claims are made without supporting measurements.

---

## Member 3 - Biomedical Engineering

### Tasks
- Refine the Shoulder Flexion exercise protocol.
- Document the starting position and movement stages.
- Describe safety considerations and observable movement criteria.
- Review whether the planned instructions are clear and appropriate for a prototype.

### Required Deliverables
- `biomedical/shoulder-flexion-protocol.md`

### Acceptance Criteria
- The protocol describes the starting position and movement stages.
- Safety considerations are included.
- The criteria are clear enough to guide software implementation and testing.
- The protocol is documented as a draft for review, not individualized medical advice.

---

## Member 4 - Biomedical Engineering

### Tasks
- Define repeatable testing conditions.
- Select a feasible reference method for checking estimated shoulder angles.
- Prepare a test procedure for repetition counting.
- Define how test observations and results will be recorded.

### Required Deliverables
- `testing/validation-procedure.md`
- `testing/test-record-template.md`

### Acceptance Criteria
- Test conditions and procedures are documented.
- The reference method and its limitations are explained.
- The test-record template includes expected results, actual results, and observations.
- No measurements are invented; results are added only after trials take place.

---

## Member 5 - Computer Engineering

### Tasks
- Confirm the available ESP32 board and MPU6050 sensor models.
- Document the required wiring and I2C connections.
- Prepare a basic firmware prototype to read sensor data, if the hardware is available.
- Investigate sending sensor readings to the laptop over USB serial.

### Required Deliverables
- `hardware/wiring-plan.md`
- `hardware/firmware/` - firmware source files, if implementation is started.
- `hardware/sensor-test-results.md` - actual results or a clear explanation if testing is blocked.

### Acceptance Criteria
- The proposed connections are documented.
- Firmware and readings are included only if actually created or collected.
- Hardware availability and unresolved problems are recorded.
- Sensor readings are not described as direct shoulder-joint angles without a validated measurement method.

---

## Team Integration

### Tasks
- Agree on the initial data fields needed by the website and pose-estimation module.
- Identify the information that may eventually be collected from the motion sensor.
- Document integration questions without forcing unfinished modules together.

### Expected Deliverable
- A short integration note in the relevant project documentation.

## Definition of Done

A task can be marked complete when:
- The required file or implementation exists.
- The work has been reviewed by the responsible team member.
- Tests are recorded honestly, including failures or blocked tests.
- The work is committed and pushed to the GitHub repository.

## Week-End Review

- Review each member's deliverables.
- Record completed, in-progress, and blocked tasks.
- List technical problems and decisions.
- Use the actual progress to plan Week 3.

**Important:** RehabLens is an educational prototype. It is not a medical diagnostic system and does not replace a physiotherapist.
