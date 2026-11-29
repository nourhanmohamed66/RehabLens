# Website Requirements

## 1. Project Overview

The RehabLens website will provide an interface for monitoring rehabilitation exercises using camera-based pose estimation.

The initial prototype will focus on the Shoulder Flexion exercise.

The system is an educational prototype and does not provide medical diagnosis.

## 2. Main Website Pages

### 2.1 Home Page

Purpose:
- Introduce the RehabLens system.
- Explain its main purpose.
- Allow the user to start an exercise session.

Planned content:
- Project name and description.
- Available exercise: Shoulder Flexion.
- Start Exercise button.

### 2.2 Exercise Session Page

Purpose:
- Allow the user to perform the selected exercise while the camera monitors body movement.

Planned content:
- Live camera feed.
- Pose detection visualization.
- Current shoulder angle estimate.
- Repetition counter.
- Camera and session controls.
- Status messages when landmarks are not visible.

### 2.3 Results Page

Purpose:
- Display a summary after an exercise session.

Planned content:
- Exercise name.
- Completed repetitions.
- Session duration.
- Available movement measurements.
- Basic session summary.

### 2.4 Progress Page

Purpose:
- Allow the user to review previous exercise sessions.

Planned content:
- Previous session records.
- Repetition history.
- Available measurement summaries.
- Progress visualization when sufficient session data is available.

## 3. Main User Flow

1. The user opens the Home Page.
2. The user selects Shoulder Flexion.
3. The user opens the Exercise Session Page.
4. The user grants camera permission.
5. The system detects body landmarks.
6. The system estimates shoulder movement and counts completed repetitions.
7. The user ends the exercise session.
8. The system displays the session summary on the Results Page.
9. The user can review previous sessions on the Progress Page.

## 4. Initial Functional Requirements

- The website should provide access to the four main pages.
- The camera should be started and stopped by the user.
- The system should display pose detection results.
- The system should display repetition counts.
- The system should provide clear status messages.
- Session results should be stored for later review, subject to the final storage design.

## 5. Initial Non-Functional Requirements

- The interface should be simple and easy to navigate.
- The layout should support desktop and mobile screen sizes.
- Camera access should require user permission.
- The interface should handle unavailable camera access.
- Measurements should not be presented as clinically validated results.

## 6. Initial Module Responsibilities

- Website module: pages, navigation, camera interface, and session presentation.
- Pose estimation module: body landmark detection and movement estimation.
- Biomedical module: exercise protocol and movement criteria.
- Hardware module: ESP32 and MPU6050 sensor readings.
- Testing module: validation procedures and evaluation.

## 7. Open Questions for Team Review

- What storage method will be used for exercise session records?
- Will the initial prototype require user accounts?
- How will the website receive measurements from the pose estimation module?
- Will sensor readings be displayed alongside camera measurements?
- What final results should be included in the first prototype?

## 8. Scope and Limitations

The first prototype will focus on Shoulder Flexion.

Advanced features and additional exercises may be considered in later development stages.

The website is not a medical diagnostic tool.
