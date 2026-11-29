# RehabLens Software Handover

## 1. Project Overview

The Software Engineering module provides a browser-based application for the RehabLens rehabilitation monitoring prototype.

The initial implementation focuses on the Shoulder Flexion exercise using a webcam and MediaPipe Pose Landmarker.

## 2. Implemented Features

### Website Pages
- Home: introduces the application.
- Exercise Session: displays the camera, pose skeleton, estimated shoulder angle, repetition counter, and session controls.
- Results: displays the latest saved session.
- Progress: displays total sessions, total repetitions, and session history.

### Camera and Pose Detection
- Accesses the webcam through the browser.
- Detects body landmarks using MediaPipe Pose Landmarker.
- Displays the detected skeleton over the camera feed.
- Checks the visibility of required body landmarks.
- Displays camera error messages and positioning guidance.

### Exercise Monitoring
- Estimates the shoulder movement angle using shoulder, elbow, and hip landmarks.
- Counts Shoulder Flexion repetitions using a movement state-based approach.
- Provides a session timer and start/end controls.

### Session Management
Each saved session contains:
- Exercise name.
- Date and time.
- Duration in seconds.
- Number of repetitions.
- Average estimated angle.
- Maximum estimated angle.

Session data is stored locally in the browser using localStorage under the key `rehablens_sessions`.

The Results page displays the latest session, while the Progress page displays session totals and history.

## 3. Technologies Used

- HTML5
- CSS3
- JavaScript (ES Modules)
- MediaPipe Tasks Vision
- Vite

## 4. Application Structure

Main application directory:

`software/pose-estimation/`

Important files:

- `index.html`: website structure.
- `style.css`: website design and responsive layout.
- `src/main.js`: camera, pose detection, angle calculation, repetition counting, and session management.
- `public/models/`: pose estimation model.
- `public/wasm/`: MediaPipe runtime files.
- `package.json`: project dependencies and commands.
- `vite.config.mjs`: Vite development server configuration.

## 5. How to Run

From the project root:

```bash
cd software/pose-estimation
npm install
npm run dev
Open the local address displayed by Vite.

To create a production build:

npx vite build

Camera access requires a secure browser context, such as localhost or HTTPS.

## 6. Verification and Manual Testing

The following checks and manual tests were performed during implementation:

- JavaScript syntax check using `node --check src/main.js`.
- Production build using `npx vite build`.
- Navigation between all four website pages.
- Camera start, stop, and restart.
- Camera permission-denied handling.
- Pose detection and skeleton visualization.
- Shoulder angle updates during movement.
- Repetition counting during a complete movement cycle.
- Session timer and session ending.
- Results and Progress updates.
- Session history persistence after refreshing the browser.
- Desktop and mobile browser checks.
- Keyboard navigation and visible focus styling.

These checks are implementation tests, not clinical validation.

There is currently no automated test framework configured. The `npm test` command is still a placeholder.

## 7. Known Limitations

- Shoulder angles are estimated using 2D camera landmarks.
- Lighting, camera position, and body visibility can affect detection.
- Repetition thresholds are provisional.
- Repetition counting has not been clinically validated.
- Session history is stored locally in the browser.
- There is no backend, user authentication, or cross-device synchronization.
- ESP32 and MPU6050 sensor integration is not included in the current camera-based implementation.

## 8. Pending Work and Team Dependencies

### Biomedical Engineering Team
- Review the shoulder-angle calculation.
- Confirm the exercise protocol and camera position.
- Review and validate the repetition thresholds.
- Define suitable movement criteria for Shoulder Flexion.

### Testing Team
- Compare repetition counts with manual observations.
- Evaluate angle-estimation consistency.
- Test different lighting conditions and camera positions.
- Document test results and limitations.

### Computer Engineering Team
- Develop and test the ESP32 and MPU6050 hardware module.
- Coordinate the sensor-data interface with the Software team.
- Support camera-versus-sensor comparison if required.

## 9. Handover Status

The initial browser-based camera monitoring application has been implemented.

The Software module is ready for team review and handover at the current prototype scope.

Biomedical review, further validation, and agreed hardware integration remain pending.

RehabLens is an educational prototype, not a medical diagnostic device. Its estimated measurements must not be treated as clinically validated results.
