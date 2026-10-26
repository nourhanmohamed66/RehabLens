# RehabLens Hardware Connections

## 1. Components
The planned hardware setup includes:
- ESP32 development board
- MPU6050 motion sensor module
- Jumper wires
- USB cable for connecting the ESP32 to the laptop
- Breadboard, if needed

Confirm the exact board and sensor-module models before wiring.

## 2. Planned I2C Connections
The MPU6050 communicates with the ESP32 through I2C.

Typical connections are:

| MPU6050 Pin | ESP32 Connection |
|---|---|
| VCC | A suitable supply voltage supported by the sensor module |
| GND | GND |
| SDA | The selected ESP32 I2C SDA pin |
| SCL | The selected ESP32 I2C SCL pin |

The exact ESP32 pin numbers must be confirmed from the board model and the firmware configuration. Do not assume that every ESP32 board uses the same pin arrangement.

Check the sensor module's voltage requirements before connecting power. Do not connect pins based only on wire color.

## 3. Firmware Responsibilities
The ESP32 firmware should:
- Initialize I2C communication.
- Check whether the MPU6050 responds.
- Read accelerometer and gyroscope measurements.
- Send readings through USB Serial in a consistent format.
- Report initialization or sensor-reading errors clearly.

A simple text or CSV format may be used initially, for example:

timestamp,accel_x,accel_y,accel_z,gyro_x,gyro_y,gyro_z

The example above describes the planned data format; it is not evidence that the firmware has been implemented.

## 4. Laptop Connection
Connect the ESP32 to the laptop with a suitable USB cable.

Before testing:
- Confirm that the laptop detects the serial device.
- Select the correct serial port.
- Agree on the serial baud rate in the firmware and laptop reader.
- Check that the incoming values are readable and consistent.

Displaying serial readings directly in the browser may require a supported browser feature such as Web Serial API and user permission. Test this before relying on it.

## 5. Sensor Placement and Calibration
Before collecting evaluation data, document:
- Where and how the sensor is attached.
- Its orientation during the starting position.
- The calibration or zero-reference procedure.
- The movement trial procedure.
- Any limitations caused by sensor placement or measurement drift.

The MPU6050 measures acceleration and angular velocity. It does not directly measure the shoulder joint angle. Any comparison with camera-derived shoulder angles requires a suitable reference method and a clearly defined measurement setup.

## 6. Hardware Safety
- Check wiring before applying power.
- Avoid short circuits and loose connections.
- Secure the sensor so it does not move unexpectedly during a trial.
- Stop testing if wiring or components become unusually hot or appear damaged.
- Do not use the prototype to make medical decisions.

## 7. Status
These are planned connections and test procedures. Update this document with the actual board model, pin numbers, wiring, firmware settings, and test results after the hardware is assembled and checked.
