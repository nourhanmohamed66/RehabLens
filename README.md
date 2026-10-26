# RehabLens

## AI-Assisted Rehabilitation Exercise Monitoring System

### Project Overview
RehabLens is an educational prototype that helps monitor a physiotherapy exercise using a laptop webcam and a motion sensor. It estimates body-joint angles, counts exercise repetitions, and displays session results and progress on a website.

### Initial Prototype Scope
- Start with one exercise: **Shoulder Flexion**.
- Use the laptop webcam for camera-based pose estimation.
- Use **MediaPipe Pose Landmarker in the browser** with JavaScript to detect body landmarks.
- Estimate the shoulder angle and count repetitions using defined movement criteria.
- Collect motion data from an **ESP32 and MPU6050** sensor.
- Display camera-based measurements, sensor readings, repetition count, and session results on the website.
- Compare camera estimates with sensor readings as part of prototype testing.
- Store basic session history in the browser initially. A backend is optional and will only be added if needed.

### Main Technologies
- HTML, CSS, and JavaScript
- MediaPipe Tasks Vision / Pose Landmarker
- ESP32 development board
- MPU6050 motion sensor
- Git and GitHub

### Team
The project is developed by five students: two Software Engineering students, two Biomedical Engineering students, and one Computer Engineering student. Detailed responsibilities and the work plan will be documented in `docs/`.

### Project Limitations and Safety
RehabLens is an educational prototype, not a medical diagnostic device. It does not replace a physiotherapist, and its angle measurements are estimates rather than clinical measurements.

### Project Status
Planning and repository setup are complete. Implementation, hardware testing, integration, and evaluation are still to be completed.
