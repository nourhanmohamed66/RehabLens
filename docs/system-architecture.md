# RehabLens System Architecture

## 1. Overview
RehabLens is an educational prototype that combines a browser-based website, camera-based pose estimation, and an ESP32 motion-sensor setup.

The initial version focuses on one exercise: Shoulder Flexion. The system is intended for demonstration and learning, not medical diagnosis.

## 2. Main Components

### A. Website
**Location:** `website/`

Responsibilities:
- Display Home, Exercise Session, Results, and Progress pages.
- Request webcam permission.
- Show available angle estimates and repetition counts.
- Display sensor readings when they are available.
- Save basic session history in browser localStorage.

### B. Camera and AI
**Location:** `ai/`

Responsibilities:
- Use MediaPipe Pose Landmarker in the browser.
- Detect relevant body landmarks.
- Estimate the shoulder angle when the required landmarks are visible.
- Count repetitions using documented movement criteria.
- Report unavailable or unreliable measurements clearly.

### C. Hardware
**Location:** `hardware/`

Responsibilities:
- Read accelerometer and gyroscope data from the MPU6050 using the ESP32.
- Transmit sensor readings to the laptop through USB Serial.
- Document sensor placement, calibration, and hardware limitations.

The MPU6050 does not directly measure the shoulder joint angle.

### D. Testing and Evaluation
**Location:** `tests/`

Responsibilities:
- Test angle calculations and repetition counting.
- Test hardware readings and integration.
- Compare estimates with an appropriate documented reference method.
- Record actual results, failures, and limitations.

### E. Documentation
**Location:** `docs/`

Responsibilities:
- Maintain requirements, team responsibilities, work plans, architecture, hardware connections, and evaluation records.

## 3. Data Flow

1. The user opens the website and grants camera permission.
2. The browser receives webcam frames.
3. MediaPipe detects body landmarks.
4. The AI module estimates the shoulder angle and updates the repetition count.
5. Separately, the ESP32 reads the MPU6050 and sends sensor data through USB Serial.
6. The laptop receives sensor data through a suitable serial-reading mechanism.
7. The website displays available camera measurements and sensor readings.
8. At the end of a session, the website saves basic results in localStorage.
9. The Progress page reads saved session records and displays them.

## 4. Important Integration Detail
A normal browser website cannot freely read a USB serial port without the required browser support and user permission.

The team must choose and test a suitable approach, such as Web Serial API in a compatible browser, before promising direct sensor display in the website. If this approach is not feasible, a small local bridge program may be considered, but it should not be added unless needed.

## 5. Initial Data Storage
The first version uses browser localStorage for session history. Records remain in the same browser on the same device unless browser data is cleared.

A backend API or database is optional and is not required for the initial prototype.

## 6. Architecture Boundaries
- Camera-based pose estimation and sensor readings are separate data sources.
- Do not treat raw accelerometer or gyroscope readings as direct shoulder-angle measurements.
- Do not claim the camera and sensor agree until a suitable comparison method has been tested.
- Missing camera landmarks or sensor readings must not be presented as valid measurements.
- Keep optional features from delaying the core prototype.

## 7. Planned Status
This document describes the intended architecture. The team must verify each connection during implementation and update this document if the final design changes.
