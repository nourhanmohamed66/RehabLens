# Week 1 - Project Setup and Planning

## Project
**RehabLens - AI-Assisted Rehabilitation Exercise Monitoring System**

## Week Goal
Establish the project foundation, define the first exercise, prepare the technical plans, and organize the work of all five team members.

This file describes the planned tasks. It does not mean that the tasks have already been completed.

---

## Member 1 - Software Engineering

### Tasks
- Review the project requirements and define the main website pages.
- Plan the Home, Exercise Session, Results, and Progress pages.
- Identify the information that should appear on each page.

### Required Deliverables
- `software/website-requirements.md`
- A simple website page structure or wireframe.

### Acceptance Criteria
- The main pages and their purposes are documented.
- The planned user flow from starting an exercise to viewing results is clear.

---

## Member 2 - Software Engineering

### Tasks
- Research browser-based pose estimation using MediaPipe Pose Landmarker.
- Identify the body landmarks needed for the Shoulder Flexion exercise.
- Plan how joint angles and exercise repetitions could be estimated.

### Required Deliverables
- `software/pose-estimation-plan.md`

### Acceptance Criteria
- The selected pose-estimation approach is documented.
- The relevant body landmarks are identified.
- The proposed angle and repetition-counting approach is explained.

---

## Member 3 - Biomedical Engineering

### Tasks
- Research the Shoulder Flexion exercise and its movement stages.
- Draft clear exercise instructions and safety considerations.
- Define the movement observations needed for the prototype.

### Required Deliverables
- `biomedical/shoulder-flexion-protocol.md`

### Acceptance Criteria
- Starting position and movement stages are described.
- Safety considerations are included.
- The protocol is presented as a draft for review, not as individualized medical advice.

---

## Member 4 - Biomedical Engineering

### Tasks
- Prepare a preliminary testing and validation plan.
- Identify how estimated joint angles could be compared with a reference measurement.
- Define repeatable testing conditions, including camera position and participant position.

### Required Deliverables
- `testing/validation-plan.md`

### Acceptance Criteria
- The proposed testing conditions are documented.
- A suitable reference method is proposed.
- The plan explains how angle estimates and repetition counts will be evaluated.

---

## Member 5 - Computer Engineering

### Tasks
- Research the ESP32 board and MPU6050 motion sensor.
- Identify the required components and possible wiring connections.
- Plan how sensor readings could be sent to the laptop.

### Required Deliverables
- `hardware/hardware-plan.md`

### Acceptance Criteria
- Required components are listed.
- Proposed sensor connections are documented.
- The planned communication method is explained.
- Hardware operation is not marked as tested unless a real test has been performed.

---

## Team Integration

### Tasks
- Agree on the first target exercise: Shoulder Flexion.
- Define the initial responsibilities of the camera, AI, sensor, and website modules.
- Identify questions that must be resolved before integration.

### Required Deliverable
- Record agreed decisions in the appropriate project documentation.

## Definition of Done

A task is considered complete when:
- Its deliverable has been created and reviewed.
- The file is saved in the correct project folder.
- Any claims about tests or measurements are supported by actual evidence.
- The responsible team member has committed and pushed the work to GitHub.

## Week-End Review

At the end of the week, the team should review the deliverables, record unresolved questions, and use the results to prepare the Week 2 plan.

**Important:** RehabLens is an educational prototype. It is not a medical diagnostic system and does not replace a physiotherapist.

