# RehabLens Team Responsibilities

## Team Structure
The team has five members:
- Two Software Engineering students
- Two Biomedical Engineering students
- One Computer Engineering student

Replace the member labels below with the actual team members' names.

## Member 1 - Software Engineering: Website
### Main Responsibilities
- Build the responsive website interface.
- Create the Home, Exercise Session, Results, and Progress pages.
- Display measurements provided by the AI module.
- Save basic session history using browser localStorage.

### Main Folder
- `website/`

## Member 2 - Software Engineering: Camera and AI
### Main Responsibilities
- Integrate MediaPipe Pose Landmarker in the browser.
- Detect body landmarks using the laptop webcam.
- Estimate the shoulder angle.
- Implement and test repetition counting for Shoulder Flexion.
- Handle missing or low-visibility landmarks.

### Main Folder
- `ai/`

## Member 3 - Biomedical Engineering: Exercise Protocol
### Main Responsibilities
- Define the Shoulder Flexion movement and testing protocol.
- Help define angle interpretation and repetition-counting criteria.
- Research safe, appropriate sensor placement with the team.
- Help establish a reference method for evaluating angle estimates.
- Document the prototype's limitations.

### Main Folder
- `docs/`
- Collaborate on `tests/`

## Member 4 - Biomedical Engineering: Validation and Evaluation
### Main Responsibilities
- Help plan sensor calibration and movement trials.
- Prepare repeatable test scenarios.
- Compare camera estimates with the documented reference method.
- Record results, limitations, and evaluation findings.
- Help test the integrated prototype.

### Main Folders
- `tests/`
- `docs/`

## Member 5 - Computer Engineering: Hardware
### Main Responsibilities
- Connect the ESP32 and MPU6050.
- Read accelerometer and gyroscope measurements.
- Send sensor readings to the laptop through USB Serial.
- Document wiring, sensor placement, and calibration.
- Support hardware-software integration.

### Main Folder
- `hardware/`

## Shared Responsibilities
- All members review the project requirements and report progress.
- Members coordinate interfaces before integrating their work.
- Changes should be committed with clear Git messages.
- Test results must reflect actual observations.
- No member should overwrite another member's work without coordination.

## Initial Integration Plan
1. Confirm the website and AI interfaces.
2. Test camera-based angle estimation and repetition counting.
3. Test ESP32 and MPU6050 readings independently.
4. Connect available sensor readings to the website.
5. Run integration tests and document the results.

## Project Scope
The initial prototype focuses on Shoulder Flexion. Elbow Flexion is optional and should only be considered if the core features work reliably and time remains.

RehabLens is an educational prototype, not a medical diagnostic device or a replacement for a physiotherapist.
