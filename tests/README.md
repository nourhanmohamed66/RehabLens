# Testing Module

## Purpose
This module defines tests for the RehabLens prototype and its integrated components.

## Planned Tests

### AI and Camera
- Test shoulder-angle calculations with known sample coordinates.
- Test repetition counting for the defined Shoulder Flexion movement criteria.
- Check behavior when body landmarks are missing or have low visibility.
- Compare estimated angles with a documented reference method.

### Hardware
- Check ESP32-to-MPU6050 communication.
- Verify that accelerometer and gyroscope readings are received.
- Document sensor placement and calibration before collecting comparison data.

### Website
- Check that angle measurements and repetition counts are displayed correctly.
- Check session summary and progress history.
- Check behavior when webcam permission is denied or the sensor is unavailable.

### Integration
- Verify that AI measurements reach the website correctly.
- Verify that sensor readings are displayed when available.
- Record integration problems and their resolutions.

## Evaluation
- Define test conditions before collecting results.
- Record expected and actual results.
- Measure repetition-count accuracy using a documented test set.
- Compare camera angle estimates against a documented reference method.
- Report actual results honestly; do not claim targets have been met before testing.

## Status
Testing plans are being prepared. Tests have not been implemented or executed yet.
