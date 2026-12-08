import * as THREE from 'three';
import { ZONES, OVERVIEW_CAMERA, INTERACTIVE_ITEMS } from './data.js';
import { audioEngine } from './audio.js';
import { createSpaceEnvironment } from './zones/spaceEnv.js';
import { createDeskZone } from './zones/deskZone.js';
import { createTrophyZone } from './zones/trophyZone.js';
import { createSkillsZone } from './zones/skillsZone.js';
import { createStudiesZone } from './zones/studiesZone.js';

// DOM Elements
const canvas = document.getElementById('space-office-canvas');
const loaderScreen = document.getElementById('loader-screen');
const labelsContainer = document.getElementById('floating-labels');
const inspectorCard = document.getElementById('inspector-card');
const inspectorClose = document.getElementById('inspector-close');
const inspectorBadge = document.getElementById('inspector-badge');
const inspectorTitle = document.getElementById('inspector-title');
const inspectorDesc = document.getElementById('inspector-desc');
const inspectorStats = document.getElementById('inspector-stats');
const railProgress = document.getElementById('rail-progress');
const zoneButtons = document.querySelectorAll('.zone-btn');
const btnRain = document.getElementById('btn-rain');
const btnMusic = document.getElementById('btn-music');
const btnOverview = document.getElementById('btn-overview');

// Scene & Renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1630);
scene.fog = new THREE.FogExp2(0x0b1630, 0.009);

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(0, 2.35, 7.4);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.32;

// Lighting (Bright studio + stadium floodlights so every 3D detail is visible)
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.35);
scene.add(hemiLight);

const ambientLight = new THREE.AmbientLight(0xcbd5e1, 1.0);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xf8fafc, 1.85);
dirLight.position.set(12, 16, 14);
scene.add(dirLight);

// Zone Accent Point Lights
const zoneLights = [
  { x: 0, color: 0x52e5ff },
  { x: 12, color: 0xfbbf24 },
  { x: 24, color: 0xa855f7 },
  { x: 36, color: 0x34d399 }
];
zoneLights.forEach((zl) => {
  const pl = new THREE.PointLight(zl.color, 3.2, 14);
  pl.position.set(zl.x, 3.8, 2.2);
  scene.add(pl);
});

// Build 3D World & Zones
const labelAnchors = [];
const spaceEnv = createSpaceEnvironment(scene);
const deskZone = createDeskZone(scene, labelAnchors);
const trophyZone = createTrophyZone(scene, labelAnchors);
const skillsZone = createSkillsZone(scene, labelAnchors);
const studiesZone = createStudiesZone(scene, labelAnchors);

// Create Floating 3D HTML Labels
const labelElements = labelAnchors.map((anchor) => {
  const el = document.createElement('button');
  el.className = 'label-3d';
  el.textContent = anchor.text;
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    openInspector(anchor.itemId);
  });
  labelsContainer.appendChild(el);
  return { anchor, el };
});

// Camera Rail State
let targetRailX = 0;
let currentRailX = 0;
let isOverview = false;
const lookTarget = new THREE.Vector3(0, 1.35, 0);
const currentLook = new THREE.Vector3(0, 1.35, 0);
const minRailX = -1.5;
const maxRailX = 37.5;

// Mouse Parallax
let mouseX = 0;
let mouseY = 0;

function setActiveZoneButton(railX) {
  let closestIdx = 0;
  let minDist = Infinity;
  ZONES.forEach((z, idx) => {
    const d = Math.abs(railX - z.camX);
    if (d < minDist) {
      minDist = d;
      closestIdx = idx;
    }
  });
  zoneButtons.forEach((btn, idx) => {
    btn.classList.toggle('active', !isOverview && idx === closestIdx);
  });
  const pct = Math.max(0, Math.min(100, (railX / 36) * 100));
  railProgress.style.width = `${pct}%`;
}

function goToZone(idx) {
  isOverview = false;
  btnOverview.classList.remove('active');
  targetRailX = ZONES[idx].camX;
}

// Inspector Modal Logic
function openInspector(itemId) {
  const data = INTERACTIVE_ITEMS[itemId];
  if (!data) return;

  inspectorBadge.textContent = data.badge;
  inspectorTitle.textContent = data.title;
  inspectorDesc.textContent = data.desc;
  inspectorStats.innerHTML = data.stats.map((s) => `<li>${s}</li>`).join('');
  inspectorCard.classList.remove('hidden');
}

inspectorClose.addEventListener('click', () => {
  inspectorCard.classList.add('hidden');
});

// Zone Buttons
zoneButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.zone);
    goToZone(idx);
  });
});

// Overview Button
btnOverview.addEventListener('click', () => {
  isOverview = !isOverview;
  btnOverview.classList.toggle('active', isOverview);
});

// Rain & Music Toggles
btnRain.addEventListener('click', () => {
  const active = audioEngine.toggleRain();
  spaceEnv.rainParticles.visible = active;
  btnRain.classList.toggle('active', active);
  btnRain.querySelector('.btn-label').textContent = active ? 'Lluvia: ON' : 'Lluvia: OFF';
});

btnMusic.addEventListener('click', () => {
  const active = audioEngine.toggleMusic();
  btnMusic.classList.toggle('active', active);
  btnMusic.querySelector('.btn-label').textContent = active ? 'Lolabúm: ON' : 'Lolabúm: OFF';
});

// Horizontal Scroll via Wheel
window.addEventListener(
  'wheel',
  (e) => {
    if (isOverview) {
      isOverview = false;
      btnOverview.classList.remove('active');
    }
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetRailX = Math.max(minRailX, Math.min(maxRailX, targetRailX + delta * 0.015));
  },
  { passive: true }
);

// Keyboard Navigation
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    isOverview = false;
    btnOverview.classList.remove('active');
    targetRailX = Math.min(maxRailX, targetRailX + 3.0);
  } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    isOverview = false;
    btnOverview.classList.remove('active');
    targetRailX = Math.max(minRailX, targetRailX - 3.0);
  } else if (e.key === 'Escape') {
    inspectorCard.classList.add('hidden');
  }
});

// Pointer Drag + Raycasting Click
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let isDragging = false;
let dragStartX = 0;
let dragMoved = 0;

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragStartX = e.clientX;
  dragMoved = 0;
});

window.addEventListener('pointermove', (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

  if (isDragging) {
    const dx = e.clientX - dragStartX;
    dragStartX = e.clientX;
    dragMoved += Math.abs(dx);
    if (dragMoved > 4) {
      if (isOverview) {
        isOverview = false;
        btnOverview.classList.remove('active');
      }
      targetRailX = Math.max(minRailX, Math.min(maxRailX, targetRailX - dx * 0.022));
    }
  } else {
    // Hover check
    pointer.x = mouseX;
    pointer.y = mouseY;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(scene.children, true);
    const hitItem = hits.find((h) => h.object.userData && h.object.userData.itemId);
    canvas.style.cursor = hitItem ? 'pointer' : 'grab';
  }
});

window.addEventListener('pointerup', (e) => {
  if (isDragging && dragMoved < 6) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(scene.children, true);
    const hitItem = hits.find((h) => h.object.userData && h.object.userData.itemId);
    if (hitItem) {
      openInspector(hitItem.object.userData.itemId);
    }
  }
  isDragging = false;
});

// Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
const tempV = new THREE.Vector3();

function updateFloatingLabels() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  labelElements.forEach(({ anchor, el }) => {
    tempV.copy(anchor.pos);
    tempV.project(camera);

    const isBehind = tempV.z > 1;
    const x = (tempV.x * 0.5 + 0.5) * w;
    const y = (-tempV.y * 0.5 + 0.5) * h;

    const inBounds = !isBehind && x > 40 && x < w - 40 && y > 65 && y < h - 90;
    if (inBounds) {
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    } else {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
    }
  });
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.getElapsedTime();

  // Smooth Camera Rail
  currentRailX += (targetRailX - currentRailX) * 0.08;

  if (isOverview) {
    camera.position.lerp(
      new THREE.Vector3(OVERVIEW_CAMERA.camX + mouseX * 1.2, OVERVIEW_CAMERA.camY + mouseY * 0.6, OVERVIEW_CAMERA.camZ),
      0.06
    );
    lookTarget.set(OVERVIEW_CAMERA.lookX, OVERVIEW_CAMERA.lookY, OVERVIEW_CAMERA.lookZ);
  } else {
    const desiredCamX = currentRailX + mouseX * 0.35;
    const desiredCamY = 2.38 + mouseY * 0.18;
    const desiredCamZ = 7.45;
    camera.position.lerp(new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ), 0.12);
    lookTarget.set(currentRailX + mouseX * 0.15, 1.42 + mouseY * 0.08, 0);
  }

  currentLook.lerp(lookTarget, 0.1);
  camera.lookAt(currentLook);
  setActiveZoneButton(currentRailX);

  // Update 3D Zones
  spaceEnv.update(t, dt);
  deskZone.update(t);
  trophyZone.update(t);
  skillsZone.update(t);
  studiesZone.update(t);

  updateFloatingLabels();
  renderer.render(scene, camera);
}

// Hide loader & start
setTimeout(() => {
  loaderScreen.classList.add('fade-out');
}, 450);

animate();
