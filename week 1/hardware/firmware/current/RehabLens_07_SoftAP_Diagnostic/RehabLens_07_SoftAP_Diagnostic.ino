#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <math.h>
#include <WiFi.h>
#include <WebSocketsServer.h>

#define SDA_PIN 4
#define SCL_PIN 5

// Local access point for the prototype. Change the demo password before wider use.
const char* AP_SSID = "RehabLens";
const char* AP_PASSWORD = "CHANGE_ME_123";
const uint16_t WS_PORT = 8765;
WebSocketsServer webSocket(WS_PORT);
bool wsRunning = false;
bool sensorReady = false;

Adafruit_MPU6050 mpu;

const float AX_OFFSET = 0.2860;
const float AY_OFFSET = 0.0913;
const float AZ_OFFSET = 0.5459;
const float AX_SCALE = 0.99869;
const float AY_SCALE = 1.00723;
const float AZ_SCALE = 0.98950;

float gxOffset = 0;
float gyOffset = 0;
float gzOffset = 0;
const int CAL_SAMPLES = 500;
const float ALPHA = 0.98;
const unsigned long SAMPLE_PERIOD = 40000;
unsigned long previousTime = 0;
uint32_t sequenceNumber = 0;

struct Vector3 {
  float x;
  float y;
  float z;
};

Vector3 reference;
Vector3 gyroVector;
Vector3 filteredVector;

float magnitude(Vector3 v) {
  return sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
}

Vector3 normalize(Vector3 v) {
  float length = magnitude(v);
  if (length < 0.000001) return {0, 0, 0};
  return {v.x / length, v.y / length, v.z / length};
}

Vector3 cross(Vector3 a, Vector3 b) {
  return {
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x
  };
}

float angleBetween(Vector3 a, Vector3 b) {
  float dot = a.x * b.x + a.y * b.y + a.z * b.z;
  return atan2(magnitude(cross(a, b)), dot) * 180.0 / PI;
}

Vector3 predictGravity(Vector3 v, Vector3 gyro, float dt) {
  Vector3 change = cross(v, gyro);
  return normalize({
    v.x + change.x * dt,
    v.y + change.y * dt,
    v.z + change.z * dt
  });
}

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

// Create a local network without a phone hotspot or external router.
void startWiFi() {
  Serial.println("AP STARTING");
  WiFi.mode(WIFI_AP);
  if (!WiFi.softAP(AP_SSID, AP_PASSWORD, 6, 0, 4)) {
    Serial.println("AP START FAILED");
    return;
  }
  WiFi.setTxPower(WIFI_POWER_8_5dBm);
  IPAddress apIP(192, 168, 4, 1);
  IPAddress subnet(255, 255, 255, 0);
  if (!WiFi.softAPConfig(apIP, apIP, subnet)) {
    Serial.println("AP IP CONFIG FAILED - CHECK ACTUAL IP");
  }
  Serial.print("AP STARTED | SSID: ");
  Serial.println(AP_SSID);
  Serial.print("IP Address: ");
  Serial.println(WiFi.softAPIP());
  webSocket.begin();
  webSocket.onEvent([](uint8_t num, WStype_t type, uint8_t* payload, size_t length) {
    if (type == WStype_CONNECTED) {
      if (sensorReady) {
        webSocket.sendTXT(num, "{\"type\":\"status\",\"status\":\"ready\"}");
      } else {
        webSocket.sendTXT(num, "{\"type\":\"error\",\"error\":\"sensor_not_ready\"}");
      }
    }
  });
  wsRunning = true;
  Serial.println("WEBSOCKET STARTED | PORT: 8765");
}

void serviceWiFi() {
  if (wsRunning) {
    webSocket.loop();
  }
}

void setup() {
  Serial.begin(115200);
  delay(2000);
  Serial.println("REHABLENS BOOT");
  startWiFi();
  Serial.println("CHECKING MPU6050");
  Wire.begin(SDA_PIN, SCL_PIN);
  Wire.setClock(100000);
  if (!mpu.begin(0x68, &Wire)) {
    Serial.println("{\"type\":\"error\",\"error\":\"mpu6050_not_detected\"}");
    while (1) {
      serviceWiFi();
      delay(10);
    }
  }
  Serial.println("MPU6050 DETECTED");
  mpu.setAccelerometerRange(MPU6050_RANGE_2_G);
  mpu.setGyroRange(MPU6050_RANGE_250_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
  delay(2000);
  calibrateGyroscope();
  Vector3 initial = {0, 0, 0};
  sensors_event_t a, g, temp;
  for (int i = 0; i < 25; i++) {
    mpu.getEvent(&a, &g, &temp);
    initial.x += (a.acceleration.x - AX_OFFSET) * AX_SCALE;
    initial.y += (a.acceleration.y - AY_OFFSET) * AY_SCALE;
    initial.z += (a.acceleration.z - AZ_OFFSET) * AZ_SCALE;
    delay(40);
  }
  reference = normalize(initial);
  gyroVector = reference;
  filteredVector = reference;
  Serial.println("{\"type\":\"status\",\"status\":\"ready\"}");
  sensorReady = true;
  Serial.println("SENSOR READY");
  previousTime = micros();
}

void loop() {
  serviceWiFi();
  unsigned long currentTime = micros();
  unsigned long elapsed = currentTime - previousTime;
  if (elapsed < SAMPLE_PERIOD) {
    delay(1);
    return;
  }
  float dt = elapsed / 1000000.0;
  previousTime = currentTime;
  const uint32_t timestampMs = millis();
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  Vector3 acceleration = {
    (a.acceleration.x - AX_OFFSET) * AX_SCALE,
    (a.acceleration.y - AY_OFFSET) * AY_SCALE,
    (a.acceleration.z - AZ_OFFSET) * AZ_SCALE
  };
  Vector3 gyro = {
    g.gyro.x - gxOffset,
    g.gyro.y - gyOffset,
    g.gyro.z - gzOffset
  };
  Vector3 accVector = normalize(acceleration);
  gyroVector = predictGravity(gyroVector, gyro, dt);
  Vector3 predicted = predictGravity(filteredVector, gyro, dt);
  if (magnitude(acceleration) > 0.1) {
    filteredVector = normalize({
      ALPHA * predicted.x + (1 - ALPHA) * accVector.x,
      ALPHA * predicted.y + (1 - ALPHA) * accVector.y,
      ALPHA * predicted.z + (1 - ALPHA) * accVector.z
    });
  } else {
    filteredVector = predicted;
  }
  float accAngle = angleBetween(reference, accVector);
  float gyroAngle = angleBetween(reference, gyroVector);
  float filteredAngle = angleBetween(reference, filteredVector);
  char record[384];
  int len = snprintf(record, sizeof(record),
    "{\"type\":\"sample\",\"seq\":%lu,\"t_ms\":%lu,"
    "\"ax\":%.3f,\"ay\":%.3f,\"az\":%.3f,"
    "\"gx\":%.4f,\"gy\":%.4f,\"gz\":%.4f,"
    "\"acc_deg\":%.2f,\"gyro_deg\":%.2f,\"tilt_deg\":%.2f,"
    "\"calibration_ready\":true}",
    (unsigned long)sequenceNumber, (unsigned long)timestampMs,
    acceleration.x, acceleration.y, acceleration.z,
    gyro.x, gyro.y, gyro.z, accAngle, gyroAngle, filteredAngle);
  if (len > 0 && len < (int)sizeof(record)) {
    // Stream over WebSocket only; avoid continuous USB serial output.
    if (wsRunning) {
      webSocket.broadcastTXT(record, (size_t)len);
    }
  }
  sequenceNumber++;
}
