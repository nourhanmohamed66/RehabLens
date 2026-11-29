# RehabLens - Initial Validation Plan

**Status:** Preliminary testing plan - tests have not yet been conducted.

## 1. Objective

The purpose of this plan is to evaluate the initial RehabLens prototype during the Shoulder Flexion exercise.

The evaluation will focus on:
- Pose landmark detection.
- Shoulder movement angle estimation.
- Repetition counting.
- Consistency of measurements across repeated trials.

## 2. Test Environment

The initial tests should use:
- A laptop with a working camera.
- The RehabLens pose estimation application.
- A clear area where the participant can perform the movement safely.
- Consistent lighting conditions.
- A fixed camera position and orientation.

## 3. Participant and Camera Position

- The participant should be visible from the side.
- The shoulder, elbow, wrist, and hip should remain visible.
- The camera should remain fixed during each trial.
- The participant should use a consistent starting position.
- Any relevant limitations or visibility problems should be recorded.

Testing should be conducted with appropriate supervision and participant consent.

## 4. Reference Measurement

The system's estimated shoulder angle should be compared with an appropriate reference measurement.

A suitable reference method, such as a goniometer measurement performed by a qualified reviewer, should be selected with Biomedical Engineering guidance.

The reference method and measurement conditions must be documented before testing.

No reference measurements or accuracy results are claimed in this plan.

## 5. Evaluation Criteria

### 5.1 Landmark Detection

Observe whether the system detects the required body landmarks:
- Shoulder.
- Elbow.
- Wrist.
- Hip.

Record missing or unstable landmarks.

### 5.2 Shoulder Angle Estimation

Compare the system's estimated angle with the selected reference measurement.

If numerical reference data is collected, calculate the absolute difference between the estimated and reference angles.

### 5.3 Repetition Counting

Compare the repetitions counted by the system with a manually recorded reference count.

Record missed repetitions and extra repetitions.

### 5.4 Consistency

Repeat the test under the same camera and environment conditions to observe whether the system produces consistent results.

## 6. Test Procedure

1. Prepare the camera and testing environment.
2. Confirm that the participant is visible.
3. Start the RehabLens application.
4. Confirm that the required landmarks are detected.
5. Record the reference measurements using the selected method.
6. Perform the Shoulder Flexion movement within a comfortable range.
7. Record the system's angle estimates and repetition count.
8. Compare the system output with the reference data.
9. Repeat the trial under the same conditions.
10. Document observations and limitations.

## 7. Data Recording Template

| Trial | Reference Repetitions | System Repetitions | Reference Angle | Estimated Angle | Notes |
|---|---|---|---|---|---|
| 1 | Not recorded | Not recorded | Not recorded | Not recorded | Pending test |
| 2 | Not recorded | Not recorded | Not recorded | Not recorded | Pending test |
| 3 | Not recorded | Not recorded | Not recorded | Not recorded | Pending test |

## 8. Limitations

- Camera position may affect landmark visibility.
- Lighting and clothing may affect detection.
- Body movement and occlusion may affect angle estimation.
- A 2D camera estimate may differ from a reference measurement.
- Results from a small number of trials cannot establish clinical validity.

## 9. Items Requiring Team Review

- Confirmation of the reference measurement method.
- Agreement on camera position and test conditions.
- Selection of suitable evaluation metrics.
- Agreement on the number of trials.
- Biomedical review of movement and safety criteria.

## 10. Scope

This document describes a preliminary validation plan for an educational prototype.

No testing results, accuracy percentages, or clinical validation claims are reported.
