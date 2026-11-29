# RehabLens

## AI-Assisted Rehabilitation Exercise Monitoring System

### Project Overview
RehabLens is an educational prototype for monitoring a physiotherapy exercise. The initial implementation uses a laptop webcam and browser-based pose estimation to estimate body movement, count exercise repetitions, and display session results and progress.

### Initial Prototype Scope
- Start with one exercise: **Shoulder Flexion**.
- Use the laptop webcam for camera-based pose estimation.
- Use **MediaPipe Pose Landmarker** in the browser with JavaScript.
- Estimate the shoulder angle and count repetitions using provisional movement thresholds.
- Develop a separate ESP32 and MPU6050 hardware module.
- Coordinate future comparison between camera estimates and sensor readings.
- Store basic session history locally in the browser using `localStorage`.

### Main Technologies
- HTML, CSS, and JavaScript
- MediaPipe Tasks Vision / Pose Landmarker
- Vite
- ESP32 development board
- MPU6050 motion sensor
- Git and GitHub

### Team
The project is developed by five students:
- Two Software Engineering students.
- Two Biomedical Engineering students.
- One Computer Engineering student.

Team deliverables and documentation are organized in the project folders.

### Project Limitations and Safety
RehabLens is an educational prototype, not a medical diagnostic device. It does not replace a physiotherapist. Camera-based angle measurements are estimates, not clinically validated measurements.

### Project Status

**Software Prototype**
The initial browser-based Shoulder Flexion application has been implemented. It includes:
- Four website pages: Home, Exercise Session, Results, and Progress.
- Webcam access and MediaPipe pose detection.
- Skeleton visualization and estimated shoulder angle.
- Repetition counting and session timer.
- Session results and browser-local history.

**Remaining Project Work**
- Biomedical review of the angle calculation and provisional repetition thresholds.
- Further testing and validation against reference measurements.
- ESP32/MPU6050 hardware development and agreed integration.
- Team-level integration and evaluation.

For Software Engineering implementation details and handover instructions, see `week 1/software/SOFTWARE-HANDOVER.md`.
