# RehabLens Project Requirements

## 1. Project Goal
Build an educational prototype that monitors one physiotherapy exercise using a laptop webcam and an ESP32 motion-sensor setup, then presents measurements and session history on a website.

## 2. Initial Scope
The first version focuses on Shoulder Flexion. Elbow Flexion is optional and should only be attempted if the core requirements are working and sufficient time remains.

## 3. Functional Requirements

### REQ-01: Webcam Access
The website should request permission to use the laptop webcam and explain when the camera is unavailable.

**Acceptance check:** The user can start a session when permission is granted, and sees a clear message when access is denied.

### REQ-02: Body Landmark Detection
The browser should use MediaPipe Pose Landmarker to detect relevant body landmarks.

**Acceptance check:** Relevant landmarks are displayed or their visibility is otherwise verifiable during a test session.

### REQ-03: Shoulder Angle Estimate
The AI module should calculate an approximate shoulder angle from detected landmarks.

**Acceptance check:** The calculated angle is displayed when the required landmarks are available, and unavailable measurements are handled clearly.

### REQ-04: Repetition Counting
The system should count Shoulder Flexion repetitions using documented movement criteria.

**Acceptance check:** Repetitions are compared with a manually counted test set, and actual accuracy is recorded.

### REQ-05: Motion Sensor Readings
The ESP32 should read accelerometer and gyroscope data from the MPU6050 and transmit readings to the laptop.

**Acceptance check:** Valid sensor readings are observed and recorded during a hardware test.

### REQ-06: Session Results
The website should present the session's repetition count and available angle measurements.

**Acceptance check:** Displayed values match the values produced by the relevant module during a test.

### REQ-07: Saved Session History
The browser should save basic session records using localStorage.

**Acceptance check:** A completed session remains visible after refreshing the page in the same browser.

### REQ-08: Responsive Interface
The website should remain usable on a mobile-sized viewport of 390 pixels without horizontal page scrolling.

**Acceptance check:** The main pages are checked at 390 pixels wide.

### REQ-09: Progress View
The website should present previous saved sessions in a simple progress view.

**Acceptance check:** The progress view displays saved records accurately and handles an empty history.

### REQ-10: Sensor and Camera Comparison
The team should document a suitable reference method and compare camera estimates with sensor data where the sensor placement and measurements make that comparison meaningful.

**Acceptance check:** The test method, sensor placement, collected data, and limitations are documented. No accuracy claim is made before testing.

## 4. Non-Functional Requirements
- Keep the interface clear and easy to use.
- Handle missing landmarks, camera denial, and unavailable sensor readings.
- Keep the first version simple enough to complete within the project schedule.
- Record actual test results and known limitations.
- Do not present the prototype as a medical diagnostic tool.

## 5. Optional Features
- A backend API or database.
- A second exercise, such as Elbow Flexion.
- Additional features beyond the initial requirements.

Optional features must not delay the core prototype.

## 6. Safety and Limitations
RehabLens is an educational prototype, not a medical diagnostic device and not a replacement for a physiotherapist. Camera-derived angles are estimates. The MPU6050 measures acceleration and angular velocity; it does not directly measure the shoulder joint angle.

## 7. Status
These requirements are planned. Acceptance checks must be performed and documented during implementation and testing.
