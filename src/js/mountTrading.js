import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js";

// ---- Scene & Camera ----
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 10;

// ---- Renderer ----
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000);
renderer.domElement.style.position = "fixed";
renderer.domElement.style.top = 0;
renderer.domElement.style.left = 0;
renderer.domElement.style.zIndex = -50;
renderer.domElement.style.pointerEvents = "none";
document.body.appendChild(renderer.domElement);

// ---- Video Setup ----
const video = document.createElement("video");
video.src = new URL("../videos/darkmountain.mp4", import.meta.url).href;
video.loop = true;
video.muted = true;
video.playsInline = true;
video.autoplay = true;
video.crossOrigin = "anonymous";
video.preload = "auto";

async function tryPlay() {
  try {
    await video.play();
  } catch (err) {
    console.warn("Autoplay blocked, waiting for interaction.");
  }
}
tryPlay();
["click", "touchstart", "keydown"].forEach((evt) =>
  document.addEventListener(evt, tryPlay)
);

// ---- Video Texture ----
const videoTexture = new THREE.VideoTexture(video);
videoTexture.encoding = THREE.sRGBEncoding;
videoTexture.minFilter = THREE.LinearFilter;
videoTexture.magFilter = THREE.LinearFilter;
videoTexture.generateMipmaps = false;
videoTexture.colorSpace = THREE.SRGBColorSpace;

// ---- Fullscreen Video Plane ----
const geometry = new THREE.PlaneGeometry(60, 30); // 16:9 default ratio
const material = new THREE.MeshBasicMaterial({ map: videoTexture });
const videoPlane = new THREE.Mesh(geometry, material);
scene.add(videoPlane);

// ---- Scale Plane to Cover Screen ----
function scalePlane() {
  const aspect = window.innerWidth / window.innerHeight;
  const planeAspect = 60 / 30;
  if (aspect > planeAspect) {
    videoPlane.scale.set(aspect / planeAspect, 0.9, 0.4);
  } else {
    videoPlane.scale.set(1, planeAspect / aspect, 1);
  }
}
scalePlane();

// ---- Interaction Variables ----
let mouseX = 0,
  mouseY = 0,
  targetZ = 10;
let scrollFactor = 0;

// ---- Mouse Movement ----
window.addEventListener("mousemove", (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
});

// ---- Scroll Zoom ----
window.addEventListener("scroll", () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  scrollFactor = window.scrollY / maxScroll;
  targetZ = 10 - scrollFactor * 5; // zoom in while scrolling
});

// ---- Animate ----
function animate() {
  requestAnimationFrame(animate);

  // 🎥 Let browser update video → Three.js will grab frames internally
  // ❌ remove videoTexture.needsUpdate = true;

  // Smooth camera rotation for parallax effect
  camera.rotation.y += (mouseX * 0.2 - camera.rotation.y) * 0.05;
  camera.rotation.x += (mouseY * 0.1 - camera.rotation.x) * 0.05;

  // Smooth zoom effect
  camera.position.z += (targetZ - camera.position.z) * 0.05;

  renderer.render(scene, camera);
}
animate();

// ---- Responsive ----
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  scalePlane(); // rescale plane to cover screen
});
