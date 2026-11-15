# Pose Estimation Technical Plan

## 1. Objective

The objective is to develop a camera-based pose estimation module for monitoring the Shoulder Flexion exercise.

The module will detect body landmarks, estimate the shoulder movement angle, and count completed repetitions.

The system is an educational prototype and is not intended for medical diagnosis.

## 2. Selected Technology

**MediaPipe Pose Landmarker** will be used for browser-based human pose estimation.

The implementation will use:
- JavaScript for the pose estimation logic.
- MediaPipe Tasks Vision for detecting body landmarks.
- HTML and CSS for the camera interface.
- Vite as the development server.

MediaPipe Pose Landmarker provides 33 body landmarks that can be used to estimate body position and movement.

## 3. Required Body Landmarks

The following landmarks are important for the initial Shoulder Flexion implementation:

| Landmark | MediaPipe Index | Purpose |
|---|---:|---|
| Left Shoulder | 11 | Identify the left shoulder position |
| Right Shoulder | 12 | Identify the right shoulder position |
| Left Elbow | 13 | Track the left upper arm |
| Right Elbow | 14 | Track the right upper arm |
| Left Wrist | 15 | Support arm movement observation |
| Right Wrist | 16 | Support arm movement observation |
| Left Hip | 23 | Estimate the torso direction |
| Right Hip | 24 | Estimate the torso direction |

The selected side of the body will be used for the initial angle calculation.

Landmark visibility will be checked before using measurements.

## 4. Camera Position

A side-view camera position is proposed for the initial Shoulder Flexion prototype.

The participant should remain visible in the camera frame, especially the shoulder, elbow, wrist, and hip.

Camera position and participant position must remain consistent during testing.

## 5. Shoulder Angle Estimation

The initial approach is to estimate the angle between:

- The upper-arm vector: shoulder to elbow.
- The torso reference vector: shoulder to hip.

The angle can be calculated using vector mathematics.

The estimated angle will be based on 2D camera landmarks.

The exact angle convention and movement thresholds must be reviewed with the Biomedical Engineering team before validation.

This estimate is not a clinically validated joint measurement.

## 6. Repetition Counting Approach

A simple state machine is proposed:

1. Ready: The arm is in the starting position.
2. Raised: The arm reaches the selected movement threshold.
3. Returned: The arm returns to the starting position.
4. Count one repetition after a complete movement cycle.

Separate raising and returning thresholds may be used to reduce unstable counting.

The thresholds are provisional and must be adjusted through testing and Biomedical Engineering review.

## 7. Landmark Reliability

Before calculating an angle, the module should check whether the required landmarks are visible and reliable.

If important landmarks are missing or have low visibility:
- Do not calculate an unreliable angle.
- Do not increase the repetition count.
- Display an appropriate status message.

An initial visibility threshold may be tested and adjusted during implementation.

## 8. Planned Data Interface

The pose estimation module is expected to provide a simple data structure containing:

- Shoulder angle estimate.
- Landmark visibility status.
- Current repetition state.
- Repetition count.
- Timestamp.

The interface will be refined during integration with the website.

## 9. Limitations and Risks

Potential limitations include:
- Poor lighting conditions.
- Camera placement and viewing angle.
- Body parts being outside the camera frame.
- Landmarks being hidden or incorrectly detected.
- Movement differences between participants.
- 2D camera measurements not representing full 3D joint motion.

These limitations must be considered during testing.

## 10. Testing Plan

The initial implementation will be tested by:

1. Checking whether the camera starts and stops correctly.
2. Checking whether MediaPipe detects body landmarks.
3. Checking the visibility of the required landmarks.
4. Observing whether the estimated shoulder angle changes during arm movement.
5. Comparing repetition counts with manual observations.

Actual test results will be recorded separately after testing.

## 11. Future Integration

The pose estimation module will provide its measurements to the website module through a simple JavaScript data interface.

The initial implementation will focus on camera-based pose estimation.

ESP32 and MPU6050 sensor integration will be handled separately by the Computer Engineering team.

