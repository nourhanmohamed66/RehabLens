# RehabLens - Week 1 Team Integration

**Status:** Initial integration draft - pending team review.

## 1. Initial Exercise

The initial exercise selected in the Week 1 project plan is Shoulder Flexion.

The first prototype will focus on monitoring this exercise.

## 2. System Modules and Responsibilities

| Module | Main Responsibility | Responsible Member |
|---|---|---|
| Website | User interface, navigation, and session results | Member 1 |
| Pose Estimation | Camera-based landmark detection, angle estimation, and repetition counting | Member 2 |
| Exercise Protocol | Movement stages and safety considerations | Member 3 |
| Testing and Validation | Test conditions and evaluation of system outputs | Member 4 |
| Hardware | ESP32, MPU6050, and sensor data collection | Member 5 |

## 3. Proposed System Workflow

1. The user opens the RehabLens website.
2. The user selects Shoulder Flexion.
3. The camera captures the participant's movement after permission is granted.
4. The pose estimation module detects body landmarks.
5. The software estimates shoulder movement and counts completed repetitions.
6. The hardware module may collect additional motion readings using the MPU6050.
7. The website presents available session measurements and results.
8. The testing module compares system outputs with an agreed reference method.

This workflow is a proposed integration design and has not yet been fully implemented.

## 4. Data Responsibilities

### Camera and Pose Estimation
- Detect shoulder, elbow, wrist, and hip landmarks.
- Estimate shoulder movement angle.
- Track repetition states.
- Provide landmark visibility information.

### Hardware
- Collect accelerometer and gyroscope readings.
- Send sensor data to the laptop.
- Document sensor placement and calibration.

### Website
- Display camera and pose information.
- Display available angle estimates and repetition counts.
- Present session summaries.

### Testing
- Define reference measurements.
- Compare system outputs with reference data.
- Record limitations and test observations.

## 5. Proposed Data Flow

Camera
  |
  v
Pose Estimation
  |
  v
Shoulder Angle and Repetition Data
  |
  v
Website Session Interface
  |
  v
Results

MPU6050
  |
  v
ESP32
  |
  v
Laptop
  |
  v
Future Hardware-Software Integration

## 6. Open Questions for Team Discussion

- Will camera and sensor data be combined or evaluated separately in the first prototype?
- Where will the MPU6050 be placed during the exercise?
- What communication interface will connect sensor readings to the software?
- What shoulder-angle convention and movement criteria will be used?
- Which reference method will be used for validation?
- Will session results be stored locally or through a backend?
- Which team member will review and approve each technical document?

## 7. Week 1 Decisions and Approval Status

| Item | Current Status |
|---|---|
| Initial exercise: Shoulder Flexion | Defined in the Week 1 project plan |
| Main system modules | Proposed and documented |
| Camera-based pose estimation | Planned |
| ESP32 and MPU6050 integration | Planned; not tested |
| Website page structure | Draft created; pending review |
| Exercise protocol | Draft created; pending Biomedical review |
| Validation method | Pending team agreement |
| Final system integration | Not completed |

## 8. Next Week Preparation

- Review the five member deliverables.
- Confirm unresolved technical decisions.
- Begin implementation of the agreed software and hardware interfaces.
- Test camera-based landmark detection.
- Prepare the initial sensor communication test.
- Define the first validation procedure.

## 9. Project Scope and Safety

RehabLens is an educational prototype for rehabilitation exercise monitoring.

It is not a medical diagnostic system and does not replace professional assessment or physiotherapy guidance.
