import {
  PoseLandmarker,
  FilesetResolver,
  DrawingUtils
} from "@mediapipe/tasks-vision";

const video = document.getElementById("camera");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const statusText = document.getElementById("status");
const landmarkCountText = document.getElementById("landmarkCount");
const shoulderAngleText = document.getElementById("shoulderAngle");

let cameraStream = null;
let poseLandmarker = null;
let drawingUtils = null;
let animationFrameId = null;
let lastVideoTime = -1;
let isDetecting = false;

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);

async function initializePoseLandmarker() {
  statusText.textContent = "Loading pose detection model...";

  const vision = await FilesetResolver.forVisionTasks("/wasm");

  poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "/models/pose_landmarker_lite.task"
    },
    runningMode: "VIDEO",
    numPoses: 1
  });

  drawingUtils = new DrawingUtils(ctx);
}

async function startCamera() {
  try {
    startButton.disabled = true;
    statusText.textContent = "Requesting camera access...";

    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user"
      },
      audio: false
    });

    video.srcObject = cameraStream;
    await video.play();

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    if (!poseLandmarker) {
      await initializePoseLandmarker();
    }

    lastVideoTime = -1;
    isDetecting = true;

    stopButton.disabled = false;
    statusText.textContent = "Camera and pose detection are running.";

    detectPose();

  } catch (error) {
    console.error("Camera or pose detection error:", error);

    stopCamera();
    statusText.textContent = `Error: ${error.message}`;
  }
}

function calculateShoulderAngle(shoulder, elbow, hip) {
  const armX = elbow.x - shoulder.x;
  const armY = elbow.y - shoulder.y;

  const torsoX = hip.x - shoulder.x;
  const torsoY = hip.y - shoulder.y;

  const dotProduct = armX * torsoX + armY * torsoY;

  const armLength = Math.hypot(armX, armY);
  const torsoLength = Math.hypot(torsoX, torsoY);

  if (armLength === 0 || torsoLength === 0) {
    return null;
  }

  const cosine = Math.max(-1, Math.min(1,
    dotProduct / (armLength * torsoLength)
  ));

  return Math.round(Math.acos(cosine) * (180 / Math.PI));
}

function detectPose() {
  if (!isDetecting) return;

  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;

    const results = poseLandmarker.detectForVideo(
      video,
      performance.now()
    );

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];

      drawingUtils.drawConnectors(
        landmarks,
        PoseLandmarker.POSE_CONNECTIONS,
        {
          color: "#00FF00",
          lineWidth: 3
        }
      );

      drawingUtils.drawLandmarks(landmarks, {
        color: "#FF0000",
        lineWidth: 1,
        radius: 3
      });

      landmarkCountText.textContent =
        `Detected landmarks: ${landmarks.length}`;

      const shoulder = landmarks[11];
      const elbow = landmarks[13];
      const hip = landmarks[23];

      const minVisibility = 0.5;

      if (
        (shoulder.visibility ?? 0) >= minVisibility &&
        (elbow.visibility ?? 0) >= minVisibility &&
        (hip.visibility ?? 0) >= minVisibility
      ) {
        const angle = calculateShoulderAngle(
          shoulder,
          elbow,
          hip
        );

        shoulderAngleText.textContent = angle !== null
          ? `Shoulder Angle: ${angle} degrees`
          : "Shoulder Angle: Not available";
      } else {
        shoulderAngleText.textContent =
          "Shoulder Angle: Not available";
      }

      statusText.textContent = "Person detected.";

    } else {
      landmarkCountText.textContent = "Detected landmarks: 0";
      shoulderAngleText.textContent = "Shoulder Angle: Not available";
      statusText.textContent =
        "No person detected. Move into the camera frame.";
    }
  }

  animationFrameId = requestAnimationFrame(detectPose);
}

function stopCamera() {
  isDetecting = false;

  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  video.srcObject = null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  startButton.disabled = false;
  stopButton.disabled = true;

  landmarkCountText.textContent = "Detected landmarks: 0";
  shoulderAngleText.textContent = "Shoulder Angle: --";
  statusText.textContent = "Camera is stopped.";
}
