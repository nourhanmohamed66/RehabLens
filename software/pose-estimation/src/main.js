import { mountSensorIntegration } from "./sensor-integration.mjs";
import { rehabLensApi } from "./api.js";
import { authStorage } from "./auth-storage-browser.js";
import { createAuthController } from "./auth-controller.mjs";
import {
  PoseLandmarker,
  FilesetResolver,
  DrawingUtils
} from "@mediapipe/tasks-vision";

const authController = createAuthController({
  api: rehabLensApi,
  storage: authStorage,
});

const accountStatus = document.getElementById("accountStatus");
const signInButton = document.getElementById("signInButton");
const signOutButton = document.getElementById("signOutButton");
const authPage = document.getElementById("authPage");
const emailForm = document.getElementById("emailForm");
const otpForm = document.getElementById("otpForm");
const authEmail = document.getElementById("authEmail");
const authCode = document.getElementById("authCode");
const authMessage = document.getElementById("authMessage");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const sendCodeButton = document.getElementById("sendCodeButton");
const verifyCodeButton = document.getElementById("verifyCodeButton");
const backToEmailButton = document.getElementById("backToEmailButton");
const closeAuthButton = document.getElementById("closeAuthButton");

function updateAccountUI() {
  const user = authController.getCurrentUser();
  accountStatus.textContent = user ? user.email : "Not signed in";
  signInButton.hidden = Boolean(user);
  signOutButton.hidden = !user;
  startSessionButton.disabled = !user || !isDetecting || sessionActive;
}

function openAuthPage() {
  authPage.hidden = false;
  authMessage.textContent = "";
  authTitle.textContent = "Welcome to RehabLens";
  authDescription.textContent =
    "Enter your email address and we'll send you a verification code.";
  emailForm.hidden = false;
  otpForm.hidden = true;
}

function closeAuthPage() {
  authPage.hidden = true;
}

signInButton.addEventListener("click", openAuthPage);
closeAuthButton.addEventListener("click", closeAuthPage);

backToEmailButton.addEventListener("click", () => {
  otpForm.hidden = true;
  emailForm.hidden = false;
  authMessage.textContent = "";
  authCode.value = "";
});

emailForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  sendCodeButton.disabled = true;
  authMessage.textContent = "Sending verification code...";

  try {
    await authController.requestCode(authEmail.value);
    emailForm.hidden = true;
    otpForm.hidden = false;
    authMessage.textContent = "Code sent. Check your email.";
    authCode.focus();
  } catch (error) {
    authMessage.textContent = error.message;
  } finally {
    sendCodeButton.disabled = false;
  }
});

otpForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  verifyCodeButton.disabled = true;
  authMessage.textContent = "Verifying code...";

  try {
    await authController.verifyCode(authEmail.value, authCode.value);
    updateAccountUI();
    closeAuthPage();
    authCode.value = "";
  } catch (error) {
    authMessage.textContent = error.message;
  } finally {
    verifyCodeButton.disabled = false;
  }
});

signOutButton.addEventListener("click", async () => {
  if (sessionActive) {
    sessionStatusText.textContent =
      "End the current session before signing out.";
    return;
  }

  signOutButton.disabled = true;

  try {
    await authController.signOut();
    updateAccountUI();
    sessionStatusText.textContent = "You have signed out.";
  } catch (error) {
    sessionStatusText.textContent = error.message;
  } finally {
    signOutButton.disabled = false;
  }
});

async function restoreAccountSession() {
  try {
    await authController.restoreSession();
    updateAccountUI();
  } catch (error) {
    accountStatus.textContent = "Connection unavailable";
    startSessionButton.disabled = true;
    console.error("Could not restore account session:", error);
  }
}

restoreAccountSession();

const video = document.getElementById("camera");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const statusText = document.getElementById("status");
const landmarkCountText = document.getElementById("landmarkCount");
const shoulderAngleText = document.getElementById("shoulderAngle");
const repCountText = document.getElementById("repCount");
const resetRepButton = document.getElementById("resetRepButton");
const startSessionButton = document.getElementById("startSessionButton");
const endSessionButton = document.getElementById("endSessionButton");
const sessionTimerText = document.getElementById("sessionTimer");
const sessionStatusText = document.getElementById("sessionStatus");
const latestSessionSummary = document.getElementById("latestSessionSummary");
const totalSessionsText = document.getElementById("totalSessions");
const totalRepetitionsText = document.getElementById("totalRepetitions");
const sessionHistory = document.getElementById("sessionHistory");




let cameraStream = null;
let poseLandmarker = null;
let drawingUtils = null;
let animationFrameId = null;
let lastVideoTime = -1;
let isDetecting = false;

let repCount = 0;
let repState = "waiting-for-down";

// Temporary test thresholds; must be validated with the Biomedical team.
const ARM_DOWN_THRESHOLD = 20;
const ARM_UP_THRESHOLD = 50;

let sessionActive = false;
let sessionStartTime = null;
let sessionTimerInterval = null;
let sessionAngleSum = 0;
let sessionAngleCount = 0;
let sessionMaxAngle = null;

const SESSION_STORAGE_KEY = "rehablens_sessions";

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);

resetRepButton.addEventListener("click", resetRepCounter);
startSessionButton.addEventListener("click", startSession);
endSessionButton.addEventListener("click", endSession);


mountSensorIntegration();

renderLatestSession();
renderProgress();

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
    startSessionButton.disabled = !authController.getCurrentUser();
    statusText.textContent = "Camera and pose detection are running.";

    detectPose();

  } catch (error) {
    console.error("Camera or pose detection error:", error);

    stopCamera();
    const cameraErrorMessages = {
      NotAllowedError:
        "Camera permission denied. Please allow camera access in your browser settings.",
      PermissionDeniedError:
        "Camera permission denied. Please allow camera access in your browser settings.",
      NotFoundError:
        "No camera found. Please connect a camera and try again.",
      DevicesNotFoundError:
        "No camera found. Please connect a camera and try again.",
      NotReadableError:
        "Camera is busy or unavailable. Close other apps using it and try again.",
      TrackStartError:
        "Camera is busy or unavailable. Close other apps using it and try again.",
      SecurityError:
        "Camera access is blocked. Open RehabLens using a secure HTTPS connection.",
      OverconstrainedError:
        "The requested camera settings are unavailable. Try another camera.",
      TypeError:
        "Camera access is not supported in this browser or connection."
    };

    statusText.textContent =
      cameraErrorMessages[error.name] ||
      "Camera could not start. Please check your camera and try again.";
  }
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateSessionTimer() {
  if (!sessionActive || sessionStartTime === null) return;

  const elapsedSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
  sessionTimerText.textContent = `Duration: ${formatDuration(elapsedSeconds)}`;
}

function startSession() {
  if (!authController.getCurrentUser()) {
    sessionStatusText.textContent =
      "Please sign in before starting a rehabilitation session.";
    openAuthPage();
    return;
  }

  if (!isDetecting || !cameraStream) {
    sessionStatusText.textContent = "Please start the camera before starting a session.";
    return;
  }

  if (sessionActive) return;

  resetRepCounter();

  sessionActive = true;
  sessionStartTime = Date.now();
  sessionAngleSum = 0;
  sessionAngleCount = 0;
  sessionMaxAngle = null;

  startSessionButton.disabled = true;
  endSessionButton.disabled = false;
  resetRepButton.disabled = true;
  sessionStatusText.textContent = "Session in progress.";

  updateSessionTimer();
  sessionTimerInterval = setInterval(updateSessionTimer, 1000);
}

function getSavedSessions() {
  try {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not read saved sessions:", error);
    return [];
  }
}

function renderLatestSession() {
  const sessions = getSavedSessions();

  if (sessions.length === 0) {
    latestSessionSummary.textContent = "No saved sessions yet.";
    return;
  }

  const latest = sessions[0];

  latestSessionSummary.textContent =
    `Exercise: ${latest.exercise} | ` +
    `Date: ${latest.date} | ` +
    `Duration: ${formatDuration(latest.durationSeconds)} | ` +
    `Repetitions: ${latest.repetitions} | ` +
    `Average estimated angle: ${latest.averageAngle ?? "Not available"}° | ` +
    `Maximum estimated angle: ${latest.maxAngle ?? "Not available"}°`;
}

function renderProgress() {
  const sessions = getSavedSessions();

  const totalRepetitions = sessions.reduce(
    (total, session) => total + (Number(session.repetitions) || 0),
    0
  );

  totalSessionsText.textContent = sessions.length;
  totalRepetitionsText.textContent = totalRepetitions;
  sessionHistory.replaceChildren();

  if (sessions.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "No session history yet.";
    sessionHistory.appendChild(emptyMessage);
    return;
  }

  sessions.forEach((session, index) => {
    const entry = document.createElement("article");
    entry.className = "history-entry";

    const heading = document.createElement("h5");
    heading.textContent =
      `Session ${sessions.length - index} - ${session.exercise || "Exercise"}`;

    const date = document.createElement("p");
    date.textContent = `Date: ${session.date || "Not available"}`;

    const details = document.createElement("p");
    details.textContent =
      `Duration: ${formatDuration(Number(session.durationSeconds) || 0)} | ` +
      `Repetitions: ${Number(session.repetitions) || 0}`;

    const angles = document.createElement("p");
    angles.textContent =
      `Average estimated angle: ${session.averageAngle ?? "Not available"}° | ` +
      `Maximum estimated angle: ${session.maxAngle ?? "Not available"}°`;

    entry.append(heading, date, details, angles);
    sessionHistory.appendChild(entry);
  });
}

function endSession() {
  if (!sessionActive || sessionStartTime === null) return;

  const endTime = Date.now();
  const durationSeconds = Math.floor((endTime - sessionStartTime) / 1000);

  sessionActive = false;

  if (sessionTimerInterval !== null) {
    clearInterval(sessionTimerInterval);
    sessionTimerInterval = null;
  }

  sessionTimerText.textContent =
    `Duration: ${formatDuration(durationSeconds)}`;

  const averageAngle = sessionAngleCount > 0
    ? Math.round(sessionAngleSum / sessionAngleCount)
    : null;

  const sessionRecord = {
    exercise: "Shoulder Flexion",
    date: new Date(sessionStartTime).toLocaleString(),
    durationSeconds,
    repetitions: repCount,
    averageAngle,
    maxAngle: sessionMaxAngle,
  };

  try {
    const sessions = getSavedSessions();
    sessions.unshift(sessionRecord);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessions));

    sessionStatusText.textContent = "Session ended and saved successfully.";
    renderLatestSession();
    renderProgress();
  } catch (error) {
    console.error("Could not save session:", error);
    sessionStatusText.textContent = "Session ended, but saving failed in this browser.";
  }

  startSessionButton.disabled = !isDetecting || !authController.getCurrentUser();
  endSessionButton.disabled = true;
  resetRepButton.disabled = false;
  sessionStartTime = null;
}

function resetRepCounter() {
  repCount = 0;
  repState = "waiting-for-down";
  repCountText.textContent = repCount;
}

function updateRepCounter(angle) {
  if (!sessionActive) return;

  if (angle === null) {
    repState = "waiting-for-down";
    return;
  }

  if (repState === "waiting-for-down") {
    if (angle <= ARM_DOWN_THRESHOLD) {
      repState = "ready";
    }
    return;
  }

  if (repState === "ready" && angle >= ARM_UP_THRESHOLD) {
    repState = "raised";
    return;
  }

  if (repState === "raised" && angle <= ARM_DOWN_THRESHOLD) {
    repCount++;
    repCountText.textContent = repCount;
    repState = "ready";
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

      const leftShoulder = landmarks[11];
      const leftElbow = landmarks[13];
      const leftWrist = landmarks[15];
      const leftHip = landmarks[23];

      const rightShoulder = landmarks[12];
      const rightElbow = landmarks[14];
      const rightWrist = landmarks[16];
      const rightHip = landmarks[24];

      const minVisibility = 0.5;

      const leftVisible =
        (leftShoulder.visibility ?? 0) >= minVisibility &&
        (leftElbow.visibility ?? 0) >= minVisibility &&
        (leftWrist.visibility ?? 0) >= minVisibility &&
        (leftHip.visibility ?? 0) >= minVisibility;

      const rightVisible =
        (rightShoulder.visibility ?? 0) >= minVisibility &&
        (rightElbow.visibility ?? 0) >= minVisibility &&
        (rightWrist.visibility ?? 0) >= minVisibility &&
        (rightHip.visibility ?? 0) >= minVisibility;

      const leftAngle = leftVisible
        ? calculateShoulderAngle(leftShoulder, leftElbow, leftHip)
        : null;

      const rightAngle = rightVisible
        ? calculateShoulderAngle(rightShoulder, rightElbow, rightHip)
        : null;

      shoulderAngleText.textContent =
        `Left: ${leftAngle ?? "--"}° | Right: ${rightAngle ?? "--"}°`;

      updateRepCounter(rightAngle);

      if (sessionActive && rightAngle !== null) {
        sessionAngleSum += rightAngle;
        sessionAngleCount++;
        sessionMaxAngle = sessionMaxAngle === null
          ? rightAngle
          : Math.max(sessionMaxAngle, rightAngle);
      }

      landmarkCountText.textContent =
        `Left visibility (shoulder/elbow/wrist/hip): ` +
        `${leftShoulder.visibility?.toFixed(2) ?? "--"}, ` +
        `${leftElbow.visibility?.toFixed(2) ?? "--"}, ` +
        `${leftWrist.visibility?.toFixed(2) ?? "--"}, ` +
        `${leftHip.visibility?.toFixed(2) ?? "--"} | ` +
        `Right visibility (shoulder/elbow/wrist/hip): ` +
        `${rightShoulder.visibility?.toFixed(2) ?? "--"}, ` +
        `${rightElbow.visibility?.toFixed(2) ?? "--"}, ` +
        `${rightWrist.visibility?.toFixed(2) ?? "--"}, ` +
        `${rightHip.visibility?.toFixed(2) ?? "--"}`;

      statusText.textContent = rightVisible
        ? "Person detected. Right arm is visible."
        : "Adjust your position. Keep your right shoulder, elbow, wrist, and hip visible.";

    } else {
      updateRepCounter(null);
      landmarkCountText.textContent = "Detected landmarks: 0";
      shoulderAngleText.textContent = "Shoulder Angle: Not available";
      statusText.textContent =
        "No person detected. Move into the camera frame.";
    }
  }

  animationFrameId = requestAnimationFrame(detectPose);
}

function stopCamera() {
  if (sessionActive) {
    endSession();
  }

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
  startSessionButton.disabled = true;
  endSessionButton.disabled = true;

  landmarkCountText.textContent = "Detected landmarks: 0";
  shoulderAngleText.textContent = "Shoulder Angle: --";
  statusText.textContent = "Camera is stopped.";
}


// RehabLens page navigation
const pageViews = document.querySelectorAll(".page-view");
const pageNavigationButtons = document.querySelectorAll(".nav-button");
const pageTriggers = document.querySelectorAll("[data-page]");

function showPage(pageId) {
  const targetPage = document.getElementById(pageId);

  if (!targetPage || !targetPage.classList.contains("page-view")) {
    return;
  }

  pageViews.forEach(page => {
    page.classList.toggle("active", page.id === pageId);
  });

  pageNavigationButtons.forEach(button => {
    const isActive = button.dataset.page === pageId;

    button.classList.toggle("active", isActive);

    if (isActive) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });
}

pageTriggers.forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});
