import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js";

// Scene, Camera, Renderer (we keep them for 3D loop)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer({ alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

renderer.domElement.style.position = "fixed";
renderer.domElement.style.top = 0;
renderer.domElement.style.left = 0;
renderer.domElement.style.zIndex = "1";
renderer.domElement.style.pointerEvents = "none";

camera.position.z = 6;

const header = document.getElementById("mainHeader");
let lastScrollY = window.scrollY;
let isHidden = false;

function animateHeader() {
  if (window.scrollY > lastScrollY) {
    // Scrolling down → hide (only if not already hidden)
    if (!isHidden) {
      header.style.transition = "all 0.6s ease";
      header.style.transform = "translateY(-120px) scale(0.95) rotateX(15deg)";
      header.style.opacity = "0";
      isHidden = true;
    }
  } else if (window.scrollY < lastScrollY) {
    // Scrolling up → show (only if hidden)
    if (isHidden) {
      header.style.transition = "all 0.6s ease";
      header.style.transform = "translateY(0) scale(1) rotateX(0deg)";
      header.style.backgroundColor = "white";
      header.style.opacity = "1";
      isHidden = false;
    }
  }
  lastScrollY = window.scrollY;
}

function animate() {
  requestAnimationFrame(animate);
  animateHeader();
  renderer.render(scene, camera);
}
animate();

// Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
