# RehabLens Testing and Evaluation

## 1. Purpose
This document defines how the RehabLens prototype will be tested. Test results must reflect actual observations, not assumptions.

## 2. Camera and AI Tests

### Test AI-01: Landmark Detection
- **Goal:** Check whether MediaPipe detects the required body landmarks.
- **Method:** Run the camera session under suitable lighting and verify the relevant landmarks.
- **Record:** Whether landmarks are detected consistently and any problems observed.

### Test AI-02: Shoulder Angle
- **Goal:** Check the angle calculation.
- **Method:** Test known sample landmark coordinates, then compare camera estimates with a documented reference method.
- **Record:** Reference values, estimated values, differences, and test conditions.

### Test AI-03: Repetition Counting
- **Goal:** Evaluate the Shoulder Flexion repetition counter.
- **Method:** Perform a predefined set of movements while a team member manually counts valid repetitions.
- **Record:** Manual count, system count, missed repetitions, extra counts, and test conditions.

### Test AI-04: Missing or Unreliable Landmarks
- **Goal:** Ensure unreliable measurements are not shown as valid.
- **Method:** Test when the user moves out of view or required landmarks are not visible.
- **Record:** System behavior and any error messages.

## 3. Hardware Tests

### Test HW-01: Sensor Communication
- **Goal:** Confirm communication between the ESP32 and MPU6050.
- **Method:** Initialize I2C and check whether the sensor responds.
- **Record:** Board model, wiring, result, and error messages.

### Test HW-02: Sensor Readings
- **Goal:** Confirm that accelerometer and gyroscope readings are received.
- **Method:** Observe readings while the sensor is stationary and during controlled movement.
- **Record:** Sample readings, serial settings, stability issues, and observations.

### Test HW-03: Laptop Communication
- **Goal:** Confirm that the laptop can receive serial data.
- **Method:** Connect the ESP32 and test the selected serial-reading approach.
- **Record:** Serial port, baud rate, data format, and whether readings were received successfully.

## 4. Website Tests

### Test WEB-01: Camera Permission
- **Goal:** Check camera access handling.
- **Method:** Test both permission granted and permission denied.
- **Record:** Whether the correct screen or message appears.

### Test WEB-02: Session Results
- **Goal:** Check displayed measurements and repetition count.
- **Method:** Compare the website display with the values provided by the relevant module.
- **Record:** Expected values, displayed values, and any mismatch.

### Test WEB-03: Saved History
- **Goal:** Check browser-based session history.
- **Method:** Complete or create a test session, refresh the page, and inspect the saved record.
- **Record:** Whether the record remains available in the same browser.

### Test WEB-04: Responsive Layout
- **Goal:** Check usability on a narrow screen.
- **Method:** Inspect the main pages at a viewport width of 390 pixels.
- **Record:** Horizontal scrolling, overlapping content, and layout problems.

### Test WEB-05: Progress Page
- **Goal:** Check the progress view.
- **Method:** Test with no saved sessions and with multiple saved sessions.
- **Record:** Whether the page displays records correctly in both cases.

## 5. Integration Tests

### Test INT-01: Camera Data to Website
Check that angle estimates and repetition counts are passed to and displayed by the website correctly.

### Test INT-02: Sensor Data to Laptop or Website
Check that sensor readings can be received and displayed through the selected integration approach.

### Test INT-03: Missing Data
Check that missing camera or sensor data is handled clearly and is not presented as a valid measurement.

## 6. Evaluation Metrics
- **Repetition-count difference:** absolute difference between the system count and manual count.
- **Repetition-count accuracy:** define the calculation method before testing and report the test-set size and results.
- **Angle error:** compare estimated angles with the documented reference measurements and report the mean absolute error when sufficient valid measurements are available.
- **Reliability:** report the number of successful trials, failed trials, and relevant conditions.

Any numerical target is a project goal, not a medical standard. Do not report that a target has been achieved until actual results support the claim.

## 7. Test Record Template
For each test, record:
- Test ID and date
- Person conducting the test
- Hardware and software setup
- Steps performed
- Expected result
- Actual result
- Pass, fail, or blocked status
- Notes and follow-up actions

## 8. Safety and Limitations
RehabLens is an educational prototype, not a medical diagnostic device. Camera-derived angles are estimates. Sensor and camera data must only be compared using a documented, appropriate method.

## 9. Status
These tests are planned and have not been marked as passed. Update this document as tests are executed and evidence is collected.
