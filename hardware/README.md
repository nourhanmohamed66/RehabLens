# Hardware Module

## Purpose
This module collects motion data using an ESP32 development board and an MPU6050 motion sensor.

## Responsibilities
- Connect the MPU6050 sensor to the ESP32 using I2C.
- Read accelerometer and gyroscope measurements.
- Check sensor readings and identify basic connection or data problems.
- Document wiring, sensor placement, and calibration steps.
- Send sensor readings to the laptop through USB Serial for the prototype.
- Support comparison between sensor data and camera-based measurements.

## Planned Components
- ESP32 development board
- MPU6050 motion sensor module
- Jumper wires
- USB cable
- Breadboard or suitable connections, if needed

## Important Notes
The MPU6050 does not directly measure the shoulder joint angle. Sensor placement, calibration, and the interpretation of its measurements must be defined before comparing them with camera estimates.

## Status
Planning stage. Hardware assembly, calibration, and testing have not started.
