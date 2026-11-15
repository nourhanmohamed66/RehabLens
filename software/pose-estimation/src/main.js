const video = document.getElementById("camera");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const statusText = document.getElementById("status");
const landmarkCountText = document.getElementById("landmarkCount");

let cameraStream = null;

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);

async function startCamera() {
  try {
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

    startButton.disabled = true;
    stopButton.disabled = false;

    statusText.textContent = "Camera is running. Pose detection is not started yet.";
  } catch (error) {
    console.error("Camera error:", error);
    statusText.textContent = `Camera error: ${error.message}`;
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  video.srcObject = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  startButton.disabled = false;
  stopButton.disabled = true;

  statusText.textContent = "Camera is stopped.";
  landmarkCountText.textContent = "Detected landmarks: 0";
}
