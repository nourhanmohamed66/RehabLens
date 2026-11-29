# RehabLens - Initial Hardware Plan

**Status:** Preliminary hardware plan - wiring and communication have not yet been tested.

## 1. Objective

The hardware module will explore the use of an ESP32 microcontroller and an MPU6050 motion sensor to collect movement data during the Shoulder Flexion exercise.

The collected sensor data may be used as an additional input for the RehabLens prototype.

## 2. Proposed Components

- ESP32 development board.
- MPU6050 accelerometer and gyroscope module.
- Jumper wires.
- Breadboard, if required.
- USB cable compatible with the ESP32 board.
- Laptop for receiving and inspecting sensor data.

Component availability and exact board models must be confirmed before implementation.

## 3. Proposed Hardware Connections

The MPU6050 communicates with the ESP32 through the I2C protocol.

For a typical ESP32 DevKit board, the proposed connections are:

| MPU6050 Pin | ESP32 Pin |
|---|---|
| VCC | 3.3V |
| GND | GND |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

These pin assignments are preliminary. The exact ESP32 board pinout and MPU6050 module voltage requirements must be checked before wiring.

## 4. Sensor Data

The MPU6050 provides:
- Accelerometer readings along three axes.
- Gyroscope readings along three axes.

These readings describe sensor movement and orientation.

They do not directly provide a clinically validated shoulder angle.

Sensor orientation, calibration, and placement will affect the readings.

## 5. Proposed Data Communication

The initial communication approach is:

1. The ESP32 reads data from the MPU6050 using I2C.
2. The ESP32 sends sensor readings through its USB serial connection.
3. The laptop receives and displays the serial data.
4. The hardware data may later be connected to the RehabLens software.

The final communication interface between the hardware and software modules remains to be agreed upon.

## 6. Hardware Module Responsibilities

The hardware module is responsible for:
- Connecting the MPU6050 to the ESP32.
- Reading accelerometer and gyroscope values.
- Sending sensor readings to the laptop.
- Documenting sensor placement and calibration requirements.
- Reporting hardware connection or communication problems.

## 7. Initial Testing Plan

The following tests are planned but have not yet been performed:

- Check ESP32 board recognition by the laptop.
- Verify I2C communication with the MPU6050.
- Read accelerometer values.
- Read gyroscope values.
- Observe readings while the sensor is stationary.
- Observe changes while the sensor is moved.
- Check serial communication stability.

## 8. Limitations and Open Questions

- Exact ESP32 and MPU6050 board models must be confirmed.
- Sensor placement on the participant must be decided.
- Calibration procedure must be defined.
- The relationship between sensor readings and shoulder movement requires investigation.
- The hardware and camera data integration method must be agreed upon.
- Sensor measurements must not be presented as clinically validated results.

## 9. Scope

This is a preliminary hardware plan for an educational prototype.

No hardware connection, sensor accuracy, or successful communication is claimed until practical testing has been completed.
