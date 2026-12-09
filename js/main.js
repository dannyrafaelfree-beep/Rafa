// Arranque: render, luces de ambiente, carga por pasos, cámara sobre un riel
// horizontal, etiquetas, ficha de cada objeto, lluvia y música.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ZONES, OVERVIEW_CAMERA, INTERACTIVE_ITEMS, PROFILE } from './data.js';
import { audioEngine } from './audio.js';
import { enableShadows } from './kit.js';
import { createWorld } from './zones/stadium.js';
import { createDeskZone } from './zones/deskZone.js';
import { createTrophyZone } from './zones/trophyZone.js';
import { createSkillsZone } from './zones/skillsZone.js';
import { createStudiesZone } from './zones/studiesZone.js';
import { calidad, compartirMateriales, juntarEstaticos, sombrasDeContacto } from './calidad/calidad.js';

const $ = (id) => document.getElementById(id);
const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Textos desde data.js ----------
$('intro-kicker').textContent = `${PROFILE.brand} · Marca personal`;
$('intro-name').textContent = PROFILE.name;
$('intro-role').textContent = PROFILE.role;
$('intro-text').textContent = PROFILE.intro;
$('intro-tags').innerHTML = '';
PROFILE.tags.forEach((t) => {
  const li = document.createElement('li');
  li.textContent = t;
  $('intro-tags').append(li);
});
$('brand-name').textContent = PROFILE.name;
$('brand-sub').textContent = PROFILE.brand;
const ITEM_IDS = Object.keys(INTERACTIVE_ITEMS);
$('stat-total').textContent = String(ITEM_IDS.length);

// ---------- Render ----------
// Nivel de calidad (alto, medio o bajo) según el aparato: ver js/calidad/calidad.js
await calidad.iniciar();
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: calidad.ajustes.antialias, powerPreference: 'high-performance' });
renderer.setPixelRatio(calidad.pixelRatio());
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x34456a, 34, 150);
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(0, 2.4, 7.45);

// El brillo (bloom) solo en el nivel alto; se crea la primera vez que hace falta.
let composer = null;
let bloom = null;
function ensureComposer() {
  if (composer) return;
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.42, 0.55, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
}
if (calidad.ajustes.brillo) ensureComposer();

// ---------- Interfaz ----------
const ui = (() => {
  const panel = $('panel');
  const found = new Set();
  const toastEl = $('toast');
  let toastTimer = null;
  let closeTimer = null;
  const api = {
    found,
    show(itemId) {
      const d = INTERACTIVE_ITEMS[itemId];
      if (!d) return;
      $('panel-badge').textContent = d.badge;
      $('panel-title').textContent = d.title;
      $('panel-body').textContent = d.desc;
      const ul = $('panel-stats');
      ul.innerHTML = '';
      d.stats.forEach((s) => {
        const li = document.createElement('li');
        const i = s.indexOf(':');
        if (i > 0 && i < 40) {
          const b = document.createElement('b');
          b.textContent = s.slice(0, i + 1);
          li.append(b, document.createTextNode(s.slice(i + 1)));
        } else li.textContent = s;
        ul.append(li);
      });
      panel.classList.remove('closed', 'flash');
      void panel.offsetWidth;
      panel.classList.add('flash');
      if (!found.has(itemId)) {
        found.add(itemId);
        const v = $('stat-found');
        v.textContent = String(found.size);
        const wrap = v.parentElement;
        wrap.classList.remove('bump');
        void wrap.offsetWidth;
        wrap.classList.add('bump');
        labels.forEach((l) => l.anchor.itemId === itemId && l.el.classList.add('seen'));
        if (found.size === ITEM_IDS.length) api.toast('¡Descubriste todo el estudio! 🏆');
      }
      clearTimeout(closeTimer);
      if (window.innerWidth <= 760) closeTimer = setTimeout(api.close, 9000);
    },
    close() {
      panel.classList.add('closed');
    },
    toast(text) {
      toastEl.textContent = text;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
    }
  };
  $('panel-close').addEventListener('click', api.close);
  return api;
})();

// dock
const dockButtons = ZONES.map((z, i) => {
  const b = document.createElement('button');
  b.className = 'dock-btn';
  b.innerHTML = `<span class="num">0${i + 1}</span><span class="name"></span>`;
  b.querySelector('.name').textContent = z.name;
  b.addEventListener('click', () => goToZone(i));
  $('dock-items').append(b);
  return b;
});

// ---------- Carga por pasos ----------
const loadBar = $('load-bar');
const btnEnter = $('btn-enter');
const intro = $('intro');
const setLoad = (p) => (loadBar.style.width = `${Math.round(p * 100)}%`);
const frame = () => new Promise((r) => setTimeout(r, 16));

async function loadFonts() {
  const specs = ['800 40px Sora', '700 40px Sora', '600 20px Inter', '500 20px Inter', '700 20px "Space Grotesk"', '800 20px Orbitron', '700 20px Orbitron'];
  try {
    await Promise.race([Promise.all(specs.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 3000))]);
  } catch {
    /* si las fuentes fallan, seguimos con las del sistema */
  }
}

let ready = false;
let world;
let desk;
let trophies;
let skills;
let studies;
const labelAnchors = [];
const labels = [];
const interactive = [];

async function boot() {
  setLoad(0.05);
  await loadFonts();
  setLoad(0.2);
  await frame();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  world = createWorld(scene, { mobile });
  setLoad(0.4);
  await frame();
  desk = createDeskZone(scene, labelAnchors);
  setLoad(0.55);
  await frame();
  trophies = createTrophyZone(scene, labelAnchors);
  setLoad(0.68);
  await frame();
  skills = createSkillsZone(scene, labelAnchors, { mobile });
  setLoad(0.8);
  await frame();
  studies = createStudiesZone(scene, labelAnchors, { mobile });
  setLoad(0.88);
  await frame();
  [world.group, desk.group, trophies.group, skills.group, studies.group].forEach((g) => enableShadows(g));
  optimizeScene();
  scene.traverse((o) => {
    if (o.isMesh && o.userData.itemId) interactive.push(o);
  });
  calidad.conectar({
    renderer,
    scene,
    luzBaja: 0, // en bajo sube el cielo (abajo) en vez de agregar una cuarta luz
    alCambiar: (a) => {
      if (a.brillo) ensureComposer();
      layout();
      world.setDensity(a.densidad);
      world.setCheapLight(a.materialesBaratos);
      syncLightMode();
    }
  });
  buildLabels();
  applyHash();
  layout();
  renderer.compile(scene, camera);
  setLoad(1);
  await frame();
  ready = true;
  btnEnter.disabled = false;
  btnEnter.querySelector('.btn-label').textContent = 'Entrar al estudio';
  document.body.classList.add('ready');
}

// ---------- Rendimiento: menos piezas y materiales (no cambia cómo se ve) ----------
// 1) Corre las animaciones unos instantes para saber qué se mueve o cambia de color.
// 2) Lo que se mueve no proyecta sombra (las sombras están congeladas).
// 3) Comparte materiales iguales y junta las piezas fijas: dentro de cada objeto
//    animado, de cada objeto que se puede tocar y de cada zona.
// 4) Prepara las sombras falsas del nivel bajo.
function optimizeScene() {
  const zoneGroups = [world.group, world.outside, desk.group, trophies.group, skills.group, studies.group];
  const snap = (o) => {
    const v = [o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.scale.z].map((n) => n.toFixed(5));
    v.push(o.visible);
    if (o.isMesh && o.geometry.attributes.position) v.push(o.geometry.attributes.position.version);
    if (o.isInstancedMesh) v.push(o.instanceMatrix.version, o.instanceColor ? o.instanceColor.version : 0);
    return v.join(',');
  };
  const snapMat = (m) => [m.color && m.color.getHexString(), m.emissive && m.emissive.getHexString(), m.opacity, m.emissiveIntensity, m.visible].join(',');
  const before = new Map();
  const beforeMat = new Map();
  scene.traverse((o) => {
    before.set(o, snap(o));
    if (o.isMesh) [].concat(o.material).forEach((m) => beforeMat.set(m, snapMat(m)));
  });
  desk.setMusic(true);
  skills.setMusic(true);
  for (const t of [0.37, 1.91, 4.33, 7.77, 12.13]) {
    desk.update(t, 0.05);
    trophies.update(t, 0.05);
    skills.update(t, 0.05);
    studies.update(t, 0.05);
    scene.traverse((o) => {
      if (snap(o) !== before.get(o)) o.userData.anima = true;
      if (!o.isMesh) return;
      [].concat(o.material).forEach((m) => {
        if (snapMat(m) !== beforeMat.get(m)) {
          m.userData.sinCompartir = true;
          o.userData.anima = true;
        }
      });
    });
  }
  desk.setMusic(false);
  skills.setMusic(false);
  const moving = (o) => {
    for (let p = o; p; p = p.parent) if (p.userData.anima) return true;
    return false;
  };
  scene.traverse((o) => {
    if (o.isMesh && moving(o)) o.castShadow = false;
  });

  // sombras falsas (nivel bajo): bajo los muebles que tocan el piso, medidos antes de juntar
  const caja = new THREE.Box3();
  const tam = new THREE.Vector3();
  const onFloor = [];
  [desk.group, trophies.group, skills.group, studies.group].forEach((g) =>
    g.children.forEach((c) => {
      if (c.isInstancedMesh || c.isPoints) return;
      caja.setFromObject(c);
      if (caja.isEmpty()) return;
      caja.getSize(tam);
      if (caja.min.y < 0.08 && tam.y > 0.25 && tam.x * tam.z > 0.05 && tam.x * tam.z < 6) onFloor.push(c);
    })
  );
  const blobs = sombrasDeContacto(onFloor, { opacidad: 0.32, margen: 1.25 });
  const parts = blobs.children;
  if (parts.length) {
    const inst = new THREE.InstancedMesh(parts[0].geometry, parts[0].material, parts.length);
    parts.forEach((c, i) => {
      c.updateMatrix();
      inst.setMatrixAt(i, c.matrix);
    });
    inst.renderOrder = -1;
    inst.raycast = () => {};
    inst.userData.sinAbaratar = true;
    scene.add(calidad.registrarSoloBajo(inst));
  }

  compartirMateriales(scene);

  const itemRoots = [];
  scene.traverse((o) => {
    const id = o.userData.itemId;
    if (!id) return;
    for (let p = o.parent; p; p = p.parent) if (p.userData.itemId === id) return;
    itemRoots.push(o);
  });
  const animated = [];
  scene.traverse((o) => {
    if (o.userData.anima && !o.isMesh) animated.push(o);
  });
  animated.forEach((g) => {
    delete g.userData.anima;
    juntarEstaticos(g);
    g.userData.anima = true;
  });
  itemRoots.forEach((r) => {
    if (!r.isMesh && !r.userData.anima) juntarEstaticos(r);
  });
  zoneGroups.forEach((g) => juntarEstaticos(g, { excluir: (o) => o.userData.itemId !== undefined }));
  // lo juntado dentro de un objeto que se puede tocar sigue abriendo su ficha
  itemRoots.forEach((r) =>
    r.traverse((c) => {
      if (c.isMesh && !c.userData.itemId) c.userData.itemId = r.userData.itemId;
    })
  );
}

// ---------- Modo ligero ----------
const btnLight = $('btn-ligero');
function syncLightMode() {
  btnLight.classList.toggle('on', calidad.modoLigero);
  btnLight.setAttribute('aria-pressed', String(calidad.modoLigero));
}
btnLight.addEventListener('click', () => {
  calidad.ponerModoLigero(!calidad.modoLigero);
  syncLightMode();
});
syncLightMode();

// ---------- Etiquetas ----------
function buildLabels() {
  labelAnchors.forEach((anchor) => {
    const d = INTERACTIVE_ITEMS[anchor.itemId];
    if (!d) return;
    const el = document.createElement('button');
    el.className = 'label3d';
    el.textContent = d.label || d.title;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openItem(anchor.itemId);
    });
    el.addEventListener('pointerenter', () => setHover(anchor.itemId));
    el.addEventListener('pointerleave', () => setHover(null));
    $('labels').append(el);
    labels.push({ anchor, el });
  });
}

const tmpV = new THREE.Vector3();
function updateLabels() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const reach = mobile ? 3.4 : 6.2;
  labels.forEach(({ anchor, el }) => {
    tmpV.copy(anchor.pos).project(camera);
    const x = (tmpV.x * 0.5 + 0.5) * w;
    const y = (-tmpV.y * 0.5 + 0.5) * h;
    const show =
      entered && !isOverview && tmpV.z < 1 && Math.abs(anchor.pos.x - railX) < reach && x > -40 && x < w + 40 && y > 120 && y < h - 100;
    el.classList.toggle('show', show);
    if (show) {
      const half = (el.offsetWidth || 120) / 2 + 8;
      const cx = Math.min(Math.max(x, half), w - half);
      el.style.transform = `translate(${cx}px, ${y}px) translate(-50%, -100%)${hoverId === anchor.itemId ? ' scale(1.06)' : ''}`;
    }
    el.classList.toggle('hot', hoverId === anchor.itemId);
  });
}

// ---------- Cámara sobre el riel ----------
const RAIL_MIN = -3.0;
const RAIL_MAX = 39.2;
let railX = 0;
let targetX = 0;
let isOverview = false;
let entered = false;
let zoneIdx = 0;
const cam = { dist: 5.6, height: 2.2, lookY: 1.35, fov: 50 };
const camPos = new THREE.Vector3(0, 2.4, 7.45);
const lookAt = new THREE.Vector3(0, 1.42, 0);
const desiredPos = new THREE.Vector3();
const desiredLook = new THREE.Vector3();
let mouseX = 0;
let mouseY = 0;

function layout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = w / h;
  camera.aspect = aspect;
  if (aspect >= 1.25) Object.assign(cam, { dist: 5.6, height: 2.2, lookY: 1.35, fov: 50 });
  else if (aspect >= 0.85) Object.assign(cam, { dist: 6.8, height: 2.35, lookY: 1.4, fov: 54 });
  else Object.assign(cam, { dist: 7.6, height: 2.55, lookY: 1.3, fov: 62 });
  camera.fov = cam.fov;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  if (composer) {
    composer.setPixelRatio(calidad.pixelRatio());
    composer.setSize(w, h);
    bloom.setSize(w, h);
  }
}
window.addEventListener('resize', layout);

function nearestZone(x) {
  let best = 0;
  ZONES.forEach((z, i) => {
    if (Math.abs(z.camX - x) < Math.abs(ZONES[best].camX - x)) best = i;
  });
  return best;
}

function setZoneCard(i) {
  const card = $('zone-card');
  card.classList.add('swap');
  setTimeout(() => {
    $('zone-num').textContent = String(i + 1).padStart(2, '0');
    $('zone-title').textContent = ZONES[i].name;
    $('zone-sub').textContent = ZONES[i].subtitle || '';
    card.classList.remove('swap');
  }, 180);
  dockButtons.forEach((b, k) => b.classList.toggle('active', k === i && !isOverview));
  if (entered) history.replaceState(null, '', `#zona-${i + 1}`);
}

function goToZone(i) {
  i = THREE.MathUtils.clamp(i, 0, ZONES.length - 1);
  setOverview(false);
  targetX = ZONES[i].camX;
}

function setOverview(on) {
  isOverview = on;
  $('btn-overview').classList.toggle('on', on);
  $('btn-overview').setAttribute('aria-pressed', String(on));
  dockButtons.forEach((b, k) => b.classList.toggle('active', k === zoneIdx && !on));
}

function applyHash() {
  const m = location.hash.match(/zona-(\d)/);
  if (m) {
    const i = THREE.MathUtils.clamp(Number(m[1]) - 1, 0, ZONES.length - 1);
    targetX = railX = ZONES[i].camX;
    zoneIdx = i;
  }
  setZoneCard(zoneIdx);
}

function moveBy(dx) {
  setOverview(false);
  targetX = THREE.MathUtils.clamp(targetX + dx, RAIL_MIN, RAIL_MAX);
}

$('btn-prev').addEventListener('click', () => goToZone(nearestZone(targetX) - 1));
$('btn-next').addEventListener('click', () => goToZone(nearestZone(targetX) + 1));
$('btn-overview').addEventListener('click', () => setOverview(!isOverview));

// ---------- Lluvia y música ----------
let rainOn = true;
let musicOn = false;
function setRain(on) {
  rainOn = on;
  world.setRain(on);
  if (audioEngine.rainActive !== on) audioEngine.toggleRain();
  $('btn-rain').classList.toggle('on', on);
  $('btn-rain').setAttribute('aria-pressed', String(on));
}
function setMusic(on) {
  musicOn = on;
  if (audioEngine.musicActive !== on) audioEngine.toggleMusic();
  desk.setMusic(on);
  skills.setMusic(on);
  $('btn-music').classList.toggle('on', on);
  $('btn-music').setAttribute('aria-pressed', String(on));
  if (on) ui.toast('♪ Lolabúm - Ventana · ambiente con lluvia');
}
$('btn-rain').addEventListener('click', () => setRain(!rainOn));
$('btn-music').addEventListener('click', () => setMusic(!musicOn));

// ---------- Entrada ----------
btnEnter.addEventListener('click', () => {
  if (btnEnter.disabled) return;
  intro.classList.add('gone');
  entered = true;
  setZoneCard(zoneIdx);
  // la lluvia suena al entrar (se puede apagar arriba)
  if (rainOn && !audioEngine.rainActive) audioEngine.toggleRain();
});

// ---------- Interacción: arrastrar, rueda, teclado, clic ----------
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let dragging = false;
let dragStartX = 0;
let lastX = 0;
let moved = 0;
let hoverId = null;
let pendingHover = null;

function pick(clientX, clientY) {
  ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(interactive, false)[0];
  return hit ? hit.object : null;
}

function setHover(id) {
  hoverId = id;
  canvas.classList.toggle('hovering', !!id);
}

canvas.addEventListener('pointerdown', (e) => {
  dragging = true;
  dragStartX = lastX = e.clientX;
  moved = 0;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  if (dragging) {
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    if (moved > 6) {
      canvas.classList.add('dragging');
      moveBy(-dx * (mobile ? 0.03 : 0.022));
    }
  } else if (e.pointerType === 'mouse') {
    pendingHover = [e.clientX, e.clientY];
  }
});
function endDrag(e) {
  if (!dragging) return;
  dragging = false;
  canvas.classList.remove('dragging');
  if (moved < 8 && entered) {
    const obj = pick(e.clientX, e.clientY);
    if (obj) openItem(obj.userData.itemId, obj);
  }
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', () => {
  dragging = false;
  canvas.classList.remove('dragging');
});

window.addEventListener(
  'wheel',
  (e) => {
    if (!entered || e.target.closest('.panel')) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    moveBy(d * 0.012);
  },
  { passive: true }
);

window.addEventListener('keydown', (e) => {
  if (!entered) {
    if ((e.key === 'Enter' || e.key === ' ') && !btnEnter.disabled) btnEnter.click();
    return;
  }
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveBy(3);
  else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveBy(-3);
  else if (/^[1-4]$/.test(e.key)) goToZone(Number(e.key) - 1);
  else if (e.key === 'Escape') ui.close();
});

// ---------- Abrir un objeto: ficha + pequeño salto ----------
const pops = [];
function rootOf(obj, id) {
  let o = obj;
  while (o.parent && o.parent.userData.itemId === id) o = o.parent;
  return o;
}
function openItem(id, obj = null) {
  ui.show(id);
  const target = obj ? rootOf(obj, id) : interactive.find((m) => m.userData.itemId === id);
  const root = target ? rootOf(target, id) : null;
  if (root && !pops.some((p) => p.root === root)) {
    pops.push({ root, base: root.scale.clone(), t0: performance.now() });
  }
  // si el objeto está lejos, acercar la cámara a su zona
  const anchor = labelAnchors.find((a) => a.itemId === id);
  if (anchor && (isOverview || Math.abs(anchor.pos.x - railX) > 4.5)) {
    setOverview(false);
    targetX = THREE.MathUtils.clamp(anchor.pos.x, RAIL_MIN, RAIL_MAX);
  }
}

// ---------- Bucle ----------
const clock = new THREE.Clock();
let cutaway = false;
function tick(time) {
  if (!calidad.cuadro(time)) return; // respeta el límite de fps del nivel
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (!ready) return;

  railX += (targetX - railX) * (1 - Math.pow(0.0015, dt));
  const z = nearestZone(railX);
  if (z !== zoneIdx) {
    zoneIdx = z;
    setZoneCard(z);
  }
  const pct = (railX - RAIL_MIN) / (RAIL_MAX - RAIL_MIN);
  $('dock-progress').style.width = `${(pct * 100).toFixed(1)}%`;

  const par = reducedMotion ? 0 : 1;
  if (isOverview) {
    desiredPos.set(OVERVIEW_CAMERA.camX + mouseX * 1.2 * par, OVERVIEW_CAMERA.camY + mouseY * 0.5 * par, OVERVIEW_CAMERA.camZ);
    desiredLook.set(OVERVIEW_CAMERA.lookX, OVERVIEW_CAMERA.lookY, OVERVIEW_CAMERA.lookZ);
  } else {
    desiredPos.set(railX + mouseX * 0.3 * par, cam.height + mouseY * 0.14 * par, cam.dist);
    desiredLook.set(railX + mouseX * 0.12 * par, cam.lookY + mouseY * 0.06 * par, -1.2);
  }
  const k = 1 - Math.pow(0.002, dt);
  camPos.lerp(desiredPos, k);
  lookAt.lerp(desiredLook, k);
  camera.position.copy(camPos);
  camera.lookAt(lookAt);

  if (world.update(t, dt, railX)) calidad.actualizarSombras();
  const cut = camera.position.y > 4.4;
  if (cut !== cutaway) {
    cutaway = cut;
    world.setCutaway(cut);
    calidad.actualizarSombras();
  }
  desk.update(t, dt);
  trophies.update(t, dt);
  skills.update(t, dt);
  studies.update(t, dt);

  // salto al abrir un objeto
  const now = performance.now();
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i];
    const q = (now - p.t0) / 420;
    if (q >= 1) {
      p.root.scale.copy(p.base);
      pops.splice(i, 1);
    } else p.root.scale.copy(p.base).multiplyScalar(1 + Math.sin(q * Math.PI) * 0.05);
  }

  if (pendingHover && !dragging) {
    const obj = pick(pendingHover[0], pendingHover[1]);
    pendingHover = null;
    setHover(obj ? obj.userData.itemId : null);
  }
  updateLabels();

  if (composer && calidad.ajustes.brillo) composer.render();
  else renderer.render(scene, camera);
}
renderer.setAnimationLoop(tick);

boot().catch((err) => {
  console.error(err);
  btnEnter.querySelector('.btn-label').textContent = 'No se pudo cargar: recarga la página';
});
