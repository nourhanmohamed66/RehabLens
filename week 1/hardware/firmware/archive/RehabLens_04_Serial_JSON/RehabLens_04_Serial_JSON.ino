
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <math.h>

#define SDA_PIN 4
#define SCL_PIN 5

Adafruit_MPU6050 mpu;

// Previous accelerometer calibration
const float AX_OFFSET = 0.2860;
const float AY_OFFSET = 0.0913;
const float AZ_OFFSET = 0.5459;

const float AX_SCALE = 0.99869;
const float AY_SCALE = 1.00723;
const float AZ_SCALE = 0.98950;

// Gyroscope calibration
float gxOffset = 0;
float gyOffset = 0;
float gzOffset = 0;

const int CAL_SAMPLES = 500;
const float ALPHA = 0.98;
const unsigned long SAMPLE_PERIOD = 40000;

unsigned long previousTime = 0;

// Sequence number for each generated data record.
uint32_t sequenceNumber = 0;

// Three-dimensional vector
struct Vector3 {
  float x;
  float y;
  float z;
};

Vector3 reference;
Vector3 gyroVector;
Vector3 filteredVector;

// Vector magnitude
float magnitude(Vector3 v) {
  return sqrt(v.x * v.x +
              v.y * v.y +
              v.z * v.z);
}

// Normalize vector
Vector3 normalize(Vector3 v) {
  float length = magnitude(v);

  if (length < 0.000001) {
    return {0, 0, 0};
  }

  return {
    v.x / length,
    v.y / length,
    v.z / length
  };
}

// Cross product
Vector3 cross(Vector3 a, Vector3 b) {
  return {
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x
  };
}

// Angle between two vectors
float angleBetween(Vector3 a, Vector3 b) {
  float dot = a.x * b.x +
              a.y * b.y +
              a.z * b.z;

  return atan2(magnitude(cross(a, b)), dot)
         * 180.0 / PI;
}

// Estimate gravity direction using gyroscope
Vector3 predictGravity(Vector3 v,
                       Vector3 gyro,
                       float dt) {

  Vector3 change = cross(v, gyro);

  return normalize({
    v.x + change.x * dt,
    v.y + change.y * dt,
    v.z + change.z * dt
  });
}

// Automatic gyroscope calibration
void calibrateGyroscope() {

  sensors_event_t a, g, temp;

  Serial.println("{\"type\":\"status\",\"status\":\"calibrating_gyro\"}");

  gxOffset = 0;
  gyOffset = 0;
  gzOffset = 0;

  for (int i = 0; i < CAL_SAMPLES; i++) {

    mpu.getEvent(&a, &g, &temp);

    gxOffset += g.gyro.x;
    gyOffset += g.gyro.y;
    gzOffset += g.gyro.z;

    delay(10);
  }

  gxOffset /= CAL_SAMPLES;
  gyOffset /= CAL_SAMPLES;
  gzOffset /= CAL_SAMPLES;

  Serial.println("{\"type\":\"status\",\"status\":\"gyro_calibration_complete\"}");
}

void setup() {

  Serial.begin(115200);
  delay(2000);

  Wire.begin(SDA_PIN, SCL_PIN);
  Wire.setClock(100000);

  if (!mpu.begin(0x68, &Wire)) {
    Serial.println("{\"type\":\"error\",\"error\":\"mpu6050_not_detected\"}");

    while (1) {
      delay(100);
    }
  }

  mpu.setAccelerometerRange(MPU6050_RANGE_2_G);
  mpu.setGyroRange(MPU6050_RANGE_250_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);

  delay(2000);

  calibrateGyroscope();

  // Average the initial orientation
  Vector3 initial = {0, 0, 0};

  sensors_event_t a, g, temp;

  for (int i = 0; i < 25; i++) {

    mpu.getEvent(&a, &g, &temp);

    initial.x +=
      (a.acceleration.x - AX_OFFSET) * AX_SCALE;

    initial.y +=
      (a.acceleration.y - AY_OFFSET) * AY_SCALE;

    initial.z +=
      (a.acceleration.z - AZ_OFFSET) * AZ_SCALE;

    delay(40);
  }

  reference = normalize(initial);
  gyroVector = reference;
  filteredVector = reference;

  previousTime = micros();

  Serial.println("{\"type\":\"status\",\"status\":\"ready\"}");
}

void loop() {

  unsigned long currentTime = micros();
  unsigned long elapsed = currentTime - previousTime;

  if (elapsed < SAMPLE_PERIOD) {
    return;
  }

  float dt = elapsed / 1000000.0;
  previousTime = currentTime;

  // Device uptime at the start of the sensor acquisition (milliseconds).
  const uint32_t timestampMs = millis();

  sensors_event_t a, g, temp;

  mpu.getEvent(&a, &g, &temp);

  // Calibrated accelerometer
  Vector3 acceleration = {
    (a.acceleration.x - AX_OFFSET) * AX_SCALE,
    (a.acceleration.y - AY_OFFSET) * AY_SCALE,
    (a.acceleration.z - AZ_OFFSET) * AZ_SCALE
  };

  // Calibrated gyroscope in rad/s
  Vector3 gyro = {
    g.gyro.x - gxOffset,
    g.gyro.y - gyOffset,
    g.gyro.z - gzOffset
  };

  Vector3 accVector = normalize(acceleration);

  // Gyroscope-only estimation
  gyroVector = predictGravity(
    gyroVector, gyro, dt
  );

  // Complementary filter
  Vector3 predicted = predictGravity(
    filteredVector, gyro, dt
  );

  if (magnitude(acceleration) > 0.1) {
    filteredVector = normalize({
      ALPHA * predicted.x + (1 - ALPHA) * accVector.x,
      ALPHA * predicted.y + (1 - ALPHA) * accVector.y,
      ALPHA * predicted.z + (1 - ALPHA) * accVector.z
    });
  } else {
    filteredVector = predicted;
  }

  // Calculate relative angles
  float accAngle = angleBetween(reference, accVector);
  float gyroAngle = angleBetween(reference, gyroVector);
  float filteredAngle = angleBetween(reference, filteredVector);

  // One complete JSON record per sample (newline-delimited JSON).
  // Accelerometer: m/s^2; gyroscope: rad/s; angles: degrees.
  // calibration_ready means startup calibration completed, not validated accuracy.
  Serial.printf(
    "{\"type\":\"sample\",\"seq\":%lu,\"t_ms\":%lu,"
    "\"ax\":%.3f,\"ay\":%.3f,\"az\":%.3f,"
    "\"gx\":%.4f,\"gy\":%.4f,\"gz\":%.4f,"
    "\"acc_deg\":%.2f,\"gyro_deg\":%.2f,\"tilt_deg\":%.2f,"
    "\"calibration_ready\":true}\n",
    (unsigned long)sequenceNumber,
    (unsigned long)timestampMs,
    acceleration.x, acceleration.y, acceleration.z,
    gyro.x, gyro.y, gyro.z,
    accAngle, gyroAngle, filteredAngle
  );

  sequenceNumber++;
}
