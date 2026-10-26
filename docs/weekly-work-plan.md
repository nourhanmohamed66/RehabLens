# RehabLens Weekly Work Plan

## Duration
Six weeks of planned work, with days 43-45 reserved as a final buffer if the project schedule allows.

## Week 1 - Planning and Setup
### Tasks
- Confirm project scope and team responsibilities.
- Review the requirements and acceptance checks.
- Prepare the website skeleton and initial page structure.
- Confirm hardware component availability.
- Agree on how AI measurements and sensor readings will be represented.

### Deliverables
- Requirements document reviewed by the team.
- Team responsibilities confirmed.
- Basic website structure.
- Hardware parts list and initial design.

## Week 2 - Independent Foundations
### Software and AI
- Request webcam access from the browser.
- Set up MediaPipe Pose Landmarker.
- Display detected body landmarks.
- Begin shoulder-angle calculation.

### Hardware
- Connect the MPU6050 to the ESP32.
- Read initial accelerometer and gyroscope measurements.

### Biomedical and Testing
- Define the exercise protocol and test conditions.
- Draft the reference method for evaluating angle estimates.

### Deliverables
- Webcam and landmark detection demonstrated.
- Initial sensor readings recorded.
- Exercise protocol and test method drafted.

## Week 3 - Core Functionality
### Software and AI
- Calculate and display the approximate shoulder angle.
- Implement the first version of repetition counting.

### Website
- Build the Exercise Session and Results pages.
- Create the initial session data structure.

### Hardware
- Improve sensor reading stability and document calibration steps.

### Biomedical and Testing
- Prepare repeatable movement trials.
- Test early results and record problems.

### Deliverables
- Initial angle and repetition-counting demonstrations.
- Working sensor-reading demonstration.
- Initial test notes.

## Week 4 - Integration
### Tasks
- Connect AI measurements to the website.
- Send sensor readings to the laptop through USB Serial.
- Display available sensor readings on the website.
- Add basic handling for missing camera landmarks or unavailable sensor data.
- Resolve integration issues.

### Deliverables
- A first integrated prototype with camera-based measurements and sensor readings available for display.

## Week 5 - Testing and Progress Features
### Tasks
- Add session history using browser localStorage.
- Complete the Progress page.
- Test repetition counting against a manually counted test set.
- Compare angle estimates with the documented reference method.
- Test the interface at a 390-pixel viewport width.
- Record actual results and limitations.

### Deliverables
- Session history and progress view.
- Test results and documented issues.
- A prioritized list of remaining fixes.

## Week 6 - Finalization and Demonstration
### Tasks
- Fix high-priority issues.
- Re-test the main requirements.
- Complete the system architecture and hardware documentation.
- Prepare a demonstration script and project presentation.
- Verify the repository and commit history.
- Demonstrate the prototype and explain its limitations.

### Deliverables
- Demonstration-ready prototype, subject to the actual test results.
- Updated documentation and test records.
- Final presentation materials.

## Final Buffer - Days 43-45
If available, use these days for unexpected integration problems, final verification, and presentation preparation. Do not depend on this buffer for core features.

## Schedule Rules
- Test each component independently before integration.
- Keep Shoulder Flexion as the core exercise.
- Treat a backend and a second exercise as optional.
- Report delays early and adjust priorities as a team.
- Mark a task complete only after its deliverable has been checked.
