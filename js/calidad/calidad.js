// calidad.js · Niveles de calidad automáticos para escenas three.js
// ------------------------------------------------------------------
// Este archivo es igual en todas las páginas 3D del curso. No lo edites
// en un proyecto solo: si hay que cambiarlo, cámbialo en todos.
//
// Qué hace:
//  1. Elige un nivel (alto, medio o bajo) según la tarjeta gráfica del
//     aparato (librería detect-gpu, con sus datos guardados en
//     ./gpu-benchmarks para no depender de internet).
//  2. Vigila los cuadros por segundo: si la página va lenta, baja un nivel
//     sola y lo recuerda para la próxima visita.
//  3. Aplica el nivel: resolución, sombras, densidad de extras (pasto,
//     público, lluvia), materiales baratos y límite de cuadros por segundo.
//  4. Trae herramientas para optimizar la escena: compartir materiales,
//     juntar piezas fijas en una sola malla y sombras de contacto falsas.
//
// En la URL:
//   ?calidad=alto | medio | bajo   fuerza un nivel (sirve para probar)
//   ?calidad=auto                  borra lo recordado y vuelve a detectar
//   ?fps                           muestra un contador (fps, nivel, polígonos)
//
// Uso mínimo:
//   import { calidad } from './calidad/calidad.js';
//   await calidad.iniciar();                     // antes de crear el renderer
//   const renderer = new THREE.WebGLRenderer({ antialias: calidad.ajustes.antialias });
//   ... crear la escena (leer calidad.ajustes para decidir detalles) ...
//   calidad.conectar({ renderer, scene, alCambiar: (ajustes) => { ... } });
//   function loop(t) {
//     requestAnimationFrame(loop);
//     if (!calidad.cuadro(t)) return;          // respeta el límite de fps
//     ...actualizar y dibujar...
//   }

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { getGPUTier } from './detect-gpu.esm.js';

const ORDEN = ['bajo', 'medio', 'alto'];

export const NIVELES = {
  alto: {
    nombre: 'alto', pixelRatioMax: 1.75, antialias: true,
    sombras: 'reales', mapaSombra: 2048,
    brillo: true, efectosCaros: true, materialesBaratos: false,
    densidad: 1, texturas: 1, fpsMax: 60,
  },
  medio: {
    nombre: 'medio', pixelRatioMax: 1.5, antialias: true,
    sombras: 'reales', mapaSombra: 1024,
    brillo: false, efectosCaros: false, materialesBaratos: false,
    densidad: 0.5, texturas: 1, fpsMax: 60,
  },
  bajo: {
    nombre: 'bajo', pixelRatioMax: 1, antialias: false,
    sombras: 'falsas', mapaSombra: 0,
    brillo: false, efectosCaros: false, materialesBaratos: true,
    densidad: 0.15, texturas: 0.5, fpsMax: 30,
  },
};

const CLAVE_NIVEL = 'calidad:nivel';
const CLAVE_LIGERO = 'calidad:ligero';
const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const DIAS_RECUERDO = 7;
function nivelRecordado() {
  try {
    const d = JSON.parse(leer(CLAVE_NIVEL) || 'null');
    if (d && NIVELES[d.nivel] && Date.now() - d.t < DIAS_RECUERDO * 864e5) return d.nivel;
  } catch { /* nada */ }
  return null;
}
const guardar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* modo privado */ } };
const rango = (n) => ORDEN.indexOf(n);

// ------------------------------------------------------------------
// Detección
// ------------------------------------------------------------------
async function detectarNivel() {
  const base = new URL('gpu-benchmarks', document.baseURI).href;
  const esperar = new Promise((res) => setTimeout(() => res(null), 3000));
  let r = null;
  try {
    r = await Promise.race([getGPUTier({ benchmarksURL: base }), esperar]);
  } catch { r = null; }
  const movil = r ? !!r.isMobile : /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const gpu = (r && r.gpu) || nombreGPU() || 'desconocida';
  let nivel;
  if (!r || r.type === 'FALLBACK') nivel = movil ? 'medio' : 'alto';
  else if (r.type === 'WEBGL_UNSUPPORTED' || r.type === 'BLOCKLISTED') nivel = 'bajo';
  else nivel = r.tier >= 3 ? 'alto' : r.tier === 2 ? 'medio' : 'bajo';
  // iPhone o iPad más nuevo que los datos de detect-gpu (no lo conoce): mueve bien
  // estas escenas. Los modelos viejos sí están en los datos y conservan su nivel.
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (ios && r && r.type === 'FALLBACK') nivel = 'alto';
  // Pocos núcleos o poca memoria: no empezar en alto.
  const nucleos = navigator.hardwareConcurrency || 8;
  const memoria = navigator.deviceMemory || 8;
  if (movil && nivel === 'alto' && !/apple/i.test(gpu) && (nucleos <= 4 || memoria <= 3)) nivel = 'medio';
  return { nivel, gpu, movil, tier: r ? r.tier : null, tipo: r ? r.type : 'sin-respuesta' };
}

function nombreGPU() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl');
    const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null;
  } catch { return null; }
}

// ------------------------------------------------------------------
// Materiales baratos (nivel bajo): Standard/Physical -> Lambert
// ------------------------------------------------------------------
const lambertDe = new WeakMap();
function aLambert(m) {
  if (!m || !(m.isMeshStandardMaterial || m.isMeshPhongMaterial)) return m;
  if (m.userData && m.userData.sinAbaratar) return m;
  let l = lambertDe.get(m);
  if (!l) {
    l = new THREE.MeshLambertMaterial({
      color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap,
      emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity,
      side: m.side, alphaTest: m.alphaTest, alphaMap: m.alphaMap, vertexColors: m.vertexColors,
      flatShading: m.flatShading, depthWrite: m.depthWrite, depthTest: m.depthTest,
      toneMapped: m.toneMapped, fog: m.fog, aoMap: m.aoMap, lightMap: m.lightMap,
      polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor,
      polygonOffsetUnits: m.polygonOffsetUnits, blending: m.blending, visible: m.visible,
    });
    l.name = m.name;
    lambertDe.set(m, l);
  }
  return l;
}

export function abaratarMateriales(raiz) {
  raiz.traverse((o) => {
    if (!o.isMesh || o.userData.sinAbaratar) return;
    if (!o.userData.__matOriginal) o.userData.__matOriginal = o.material;
    const orig = o.userData.__matOriginal;
    o.material = Array.isArray(orig) ? orig.map(aLambert) : aLambert(orig);
  });
}

export function restaurarMateriales(raiz) {
  raiz.traverse((o) => {
    if (o.isMesh && o.userData.__matOriginal) {
      o.material = o.userData.__matOriginal;
      delete o.userData.__matOriginal;
    }
  });
}

// ------------------------------------------------------------------
// Compartir materiales idénticos (no cambia cómo se ve)
// ------------------------------------------------------------------
const PROPS_MAT = ['type', 'roughness', 'metalness', 'emissiveIntensity', 'transparent', 'opacity', 'side',
  'alphaTest', 'vertexColors', 'flatShading', 'depthWrite', 'depthTest', 'toneMapped', 'fog', 'wireframe',
  'envMapIntensity', 'clearcoat', 'clearcoatRoughness', 'transmission', 'thickness', 'ior', 'sheen',
  'sheenRoughness', 'iridescence', 'specularIntensity', 'reflectivity', 'shininess', 'polygonOffset',
  'polygonOffsetFactor', 'polygonOffsetUnits', 'blending', 'visible', 'colorWrite', 'dithering', 'premultipliedAlpha'];
const MAPAS = ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'aoMap',
  'lightMap', 'bumpMap', 'displacementMap', 'envMap', 'clearcoatMap', 'specularMap'];

function claveMaterial(m) {
  if (m.isShaderMaterial || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return null;
  if (m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey) return null;
  if (m.userData && (m.userData.unico || m.userData.sinCompartir)) return null;
  const p = PROPS_MAT.map((k) => m[k]);
  const colores = ['color', 'emissive', 'specularColor', 'sheenColor', 'attenuationColor'].map((k) => (m[k] && m[k].isColor ? m[k].getHexString() : ''));
  const mapas = MAPAS.map((k) => (m[k] ? m[k].uuid : ''));
  const extra = [m.normalScale ? m.normalScale.x + ',' + m.normalScale.y : '', m.bumpScale ?? '', m.displacementScale ?? ''];
  return [...p, ...colores, ...mapas, ...extra].join('|');
}

function excluidoEnCadena(o, raiz, excluir, conRaiz = true) {
  const tope = conRaiz ? raiz.parent : raiz;
  for (let p = o; p && p !== tope; p = p.parent) {
    if (p.userData && (p.userData.interactivo || p.userData.anima || p.userData.noJuntar)) return true;
    if (excluir(p)) return true;
  }
  return false;
}

/**
 * Reemplaza materiales repetidos (mismo tipo, color, rugosidad, mapas...) por uno solo.
 * Ojo: no usarlo en objetos cuyo material se cambia por separado (resaltar al pasar
 * el mouse, parpadeos): márcalos con userData.interactivo / userData.anima o pásalos en `excluir`.
 */
export function compartirMateriales(raiz, { excluir = () => false } = {}) {
  const porClave = new Map();
  const antes = new Set();
  const despues = new Set();
  raiz.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    antes.add(o.material);
    if (excluidoEnCadena(o, raiz, excluir)) { despues.add(o.material); return; }
    const k = claveMaterial(o.material);
    if (k == null) { despues.add(o.material); return; }
    const ya = porClave.get(k);
    if (ya) o.material = ya; else porClave.set(k, o.material);
    despues.add(o.material);
  });
  return { antes: antes.size, despues: despues.size };
}

// ------------------------------------------------------------------
// Juntar piezas fijas en una sola malla por material
// ------------------------------------------------------------------
/**
 * Junta las piezas que no se mueven ni se tocan dentro de `grupo` en una malla por
 * material. Llamarlo después de armar la escena y antes del primer cuadro.
 * No toca: mallas instanciadas, con varios materiales, transparentes, con escala
 * negativa, ni lo marcado con userData.interactivo / anima / noJuntar o que
 * `excluir(obj)` devuelva true (también excluye a sus hijos).
 */
export function juntarEstaticos(grupo, { excluir = () => false, minimo = 2, dentroDeMarcado = false } = {}) {
  grupo.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(grupo.matrixWorld).invert();
  const lotes = new Map();
  const m4 = new THREE.Matrix4();
  grupo.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh) return;
    if (Array.isArray(o.material) || o.material.transparent || o.material.isShaderMaterial) return;
    if (o.userData.__juntado) return;
    const g = o.geometry;
    if (!g || !g.attributes.position || Object.keys(g.morphAttributes || {}).length) return;
    if (Number.isFinite(g.drawRange.count) || g.drawRange.start > 0) return;
    if (o.renderOrder !== 0 || !o.frustumCulled || o.layers.mask !== 1) return;
    if (o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return;
    for (let p = o; p && p !== grupo.parent; p = p.parent) if (!p.visible) return;
    if (excluidoEnCadena(o, grupo, excluir, !dentroDeMarcado)) return;
    if (o.matrixWorld.determinant() < 0) return;
    const attrs = Object.keys(g.attributes).sort().map((k) => k + g.attributes[k].itemSize).join(',');
    const clave = [o.material.uuid, o.castShadow, o.receiveShadow, !!g.index, attrs].join('|');
    let lote = lotes.get(clave);
    if (!lote) lotes.set(clave, (lote = { material: o.material, cast: o.castShadow, recv: o.receiveShadow, piezas: [] }));
    lote.piezas.push(o);
  });
  let antes = 0, despues = 0;
  for (const lote of lotes.values()) {
    if (lote.piezas.length < minimo) continue;
    const geos = lote.piezas.map((o) => {
      const c = o.geometry.clone();
      c.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
      for (const k of Object.keys(c.attributes)) if (c.attributes[k].isInterleavedBufferAttribute) c.setAttribute(k, c.attributes[k].clone());
      c.clearGroups();
      return c;
    });
    const unida = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!unida) continue;
    const malla = new THREE.Mesh(unida, lote.material);
    malla.castShadow = lote.cast;
    malla.receiveShadow = lote.recv;
    malla.name = 'juntado';
    malla.userData.__juntado = true;
    grupo.add(malla);
    for (const o of lote.piezas) o.parent && o.parent.remove(o);
    antes += lote.piezas.length;
    despues += 1;
  }
  return { antes, despues };
}

// ------------------------------------------------------------------
// Sombras de contacto falsas (una mancha difuminada bajo cada objeto)
// ------------------------------------------------------------------
let texMancha = null;
const matsMancha = new Map();
const planoMancha = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function texturaMancha() {
  if (texMancha) return texMancha;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.55)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  texMancha = new THREE.CanvasTexture(c);
  return texMancha;
}

export function sombraContacto(ancho, largo, opacidad = 0.35) {
  const k = opacidad.toFixed(2);
  let mat = matsMancha.get(k);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ map: texturaMancha(), transparent: true, opacity: opacidad, depthWrite: false, toneMapped: false });
    matsMancha.set(k, mat);
  }
  const m = new THREE.Mesh(planoMancha, mat);
  m.scale.set(ancho, 1, largo);
  m.renderOrder = -1;
  m.userData.sinAbaratar = true;
  m.raycast = () => {};
  return m;
}

/** Pone una mancha bajo cada objeto (según su caja), justo encima de su base. */
export function sombrasDeContacto(objetos, { opacidad = 0.35, margen = 1.3, alto = 0.004 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'sombras-falsas';
  const caja = new THREE.Box3();
  const t = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (const o of objetos) {
    o.updateWorldMatrix(true, true);
    caja.setFromObject(o);
    if (caja.isEmpty()) continue;
    caja.getSize(t);
    caja.getCenter(c);
    const s = sombraContacto(t.x * margen, t.z * margen, opacidad);
    s.position.set(c.x, caja.min.y + alto, c.z);
    grupo.add(s);
  }
  return grupo;
}

// ------------------------------------------------------------------
// Contador ?fps
// ------------------------------------------------------------------
// Arriba al centro; si tapa algo de la página, al tocarlo se pasa abajo (y vuelve).
const ARRIBA = 'calc(env(safe-area-inset-top, 0px) + 8px)';
const ABAJO = 'calc(env(safe-area-inset-bottom, 0px) + 8px)';
function crearContador() {
  const d = document.createElement('div');
  d.setAttribute('aria-hidden', 'true');
  d.title = 'Toca para moverlo arriba o abajo';
  d.style.cssText = `position:fixed;left:50%;top:${ARRIBA};bottom:auto;transform:translateX(-50%);z-index:99999;`
    + 'max-width:calc(100vw - 16px);box-sizing:border-box;overflow:hidden;text-overflow:ellipsis;'
    + 'padding:5px 10px;border-radius:999px;background:rgba(250,249,245,.94);color:#141413;'
    + 'border:1px solid #E2DCCF;font:600 11px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;'
    + 'cursor:pointer;white-space:nowrap;box-shadow:0 2px 8px rgba(20,20,19,.08)';
  let abajo = false;
  const mover = (e) => {
    e.preventDefault();
    e.stopPropagation();
    abajo = !abajo;
    d.style.top = abajo ? 'auto' : ARRIBA;
    d.style.bottom = abajo ? ABAJO : 'auto';
  };
  d.addEventListener('pointerdown', (e) => e.stopPropagation());
  d.addEventListener('click', mover);
  document.body.appendChild(d);
  return d;
}

// ------------------------------------------------------------------
// Controlador
// ------------------------------------------------------------------
class Calidad {
  constructor() {
    this.nivel = 'alto';
    this.ajustes = NIVELES.alto;
    this.gpu = '';
    this.origen = '';
    this.modoLigero = leer(CLAVE_LIGERO) === '1';
    this._nivelAuto = 'alto';
    this._oyentes = [];
    this._densidad = [];
    this._extras = [];
    this._renderer = null;
    this._scene = null;
    this._luces = new Map();
    this._ultimo = -1;
    this._vig = { desde: 0, cuadros: 0, malas: 0, espera: 0 };
    this._fps = { n: 0, desde: 0, valor: 0 };
    this._contador = null;
    this._sombrasCada = 0;
    this._cuenta = 0;
    this._iniciado = false;
  }

  /** Decide el nivel. Llamar antes de crear el renderer. */
  async iniciar() {
    if (this._iniciado) return this;
    this._iniciado = true;
    const q = new URLSearchParams(location.search);
    const pedido = (q.get('calidad') || '').toLowerCase();
    if (pedido === 'auto') { guardar(CLAVE_NIVEL, null); guardar(CLAVE_LIGERO, null); this.modoLigero = false; }
    const det = await detectarNivel();
    this.gpu = det.gpu;
    this.movil = det.movil;
    this.deteccion = det;
    if (NIVELES[pedido]) { this._nivelAuto = pedido; this.origen = 'url'; this._fijo = true; }
    else if (nivelRecordado()) { this._nivelAuto = nivelRecordado(); this.origen = 'recordado'; }
    else { this._nivelAuto = det.nivel; this.origen = `detectado (tier ${det.tier ?? '-'}, ${det.tipo})`; }
    this._fijar(this.modoLigero && !this._fijo ? 'bajo' : this._nivelAuto, false);
    this._mostrarFps = q.has('fps');
    return this;
  }

  /** Conecta el renderer y la escena ya creados. Aplica el nivel y arranca el vigilante. */
  conectar({ renderer, scene, alCambiar, sombrasCada = 0, luzBaja = 0 } = {}) {
    this._renderer = renderer;
    this._scene = scene;
    this._sombrasCada = sombrasCada;
    this._luzBaja = luzBaja;
    if (alCambiar) this._oyentes.push(alCambiar);
    scene.traverse((o) => { if (o.isLight && o.castShadow && o.shadow) this._luces.set(o, { x: o.shadow.mapSize.x, y: o.shadow.mapSize.y }); });
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
    }
    if (this._mostrarFps) {
      this._contador = crearContador();
      renderer.info.autoReset = false;
    }
    this._aplicar(true);
    return this;
  }

  /** Llamar al inicio de cada cuadro. Devuelve false si este cuadro hay que saltarlo. */
  cuadro(ahora = performance.now()) {
    const minimo = 1000 / this.ajustes.fpsMax;
    if (this._ultimo >= 0 && ahora - this._ultimo < minimo - 2) return false;
    const delta = this._ultimo < 0 ? 0 : ahora - this._ultimo;
    this._ultimo = ahora;
    this._vigilar(ahora, delta);
    if (this._renderer) {
      const sm = this._renderer.shadowMap;
      if (sm.enabled && this._sombrasCada > 0 && (this._cuenta++ % this._sombrasCada === 0)) sm.needsUpdate = true;
      if (this._contador) this._pintarContador(ahora);
    }
    return true;
  }

  /** Recalcula las sombras una vez (cuando algo grande cambió de lugar). */
  actualizarSombras() { if (this._renderer) this._renderer.shadowMap.needsUpdate = true; }

  /** Cuántos píxeles usar: min(pantalla, tope del nivel). */
  pixelRatio() { return Math.min(window.devicePixelRatio || 1, this.ajustes.pixelRatioMax); }

  /** Tamaño de textura según el nivel (ej. calidad.tex(1024) -> 512 en bajo). */
  tex(px) { return Math.max(16, Math.round(px * this.ajustes.texturas)); }

  /** Cuántas piezas usar de algo repetido (pasto, público, gotas) en este nivel. */
  cantidad(n, minimo = 0) { return Math.max(minimo, Math.round(n * this.ajustes.densidad)); }

  /** InstancedMesh cuya cantidad visible sigue la densidad del nivel (alto = todas). */
  registrarDensidad(malla, { minimo = 0 } = {}) {
    malla.userData.__cuentaTotal = malla.userData.__cuentaTotal ?? malla.count;
    this._densidad.push({ malla, minimo });
    malla.count = this.cantidad(malla.userData.__cuentaTotal, minimo);
    return malla;
  }

  /** Objeto que solo se ve desde cierto nivel ('medio' = se oculta en bajo). */
  registrarExtra(obj, desde = 'medio') {
    this._extras.push({ obj, desde });
    obj.visible = rango(this.nivel) >= rango(desde);
    return obj;
  }

  /** Objeto que solo se ve en el nivel bajo (ej. sombras falsas). */
  registrarSoloBajo(obj) {
    this._extras.push({ obj, soloBajo: true });
    obj.visible = this.nivel === 'bajo';
    return obj;
  }

  /** Activa o desactiva el modo ligero (nivel bajo fijo). Se recuerda. */
  ponerModoLigero(activo) {
    this.modoLigero = !!activo;
    guardar(CLAVE_LIGERO, activo ? '1' : null);
    this._fijar(activo ? 'bajo' : this._nivelAuto, true);
  }

  alCambiar(fn) { this._oyentes.push(fn); }

  // --- interno ---
  _fijar(nivel, aplicar) {
    this.nivel = nivel;
    this.ajustes = NIVELES[nivel];
    if (aplicar) this._aplicar(false);
  }

  _aplicar(primeraVez) {
    const r = this._renderer;
    const a = this.ajustes;
    if (r) {
      r.setPixelRatio(this.pixelRatio()); // three vuelve a dimensionar el canvas solo
      const conSombras = a.sombras === 'reales';
      for (const [luz, original] of this._luces) {
        if (luz.castShadow !== conSombras) luz.castShadow = conSombras;
        // Respeta la proporción original (hay sombras de 4096×2048): solo achica el lado mayor.
        const f = a.mapaSombra ? Math.min(1, a.mapaSombra / Math.max(original.x, original.y)) : 1;
        const tx = Math.round(original.x * f), ty = Math.round(original.y * f);
        if (conSombras && luz.shadow && (luz.shadow.mapSize.x !== tx || luz.shadow.mapSize.y !== ty)) {
          luz.shadow.mapSize.set(tx, ty);
          if (luz.shadow.map) { luz.shadow.map.dispose(); luz.shadow.map = null; }
        }
      }
      r.shadowMap.needsUpdate = true;
    }
    if (this._scene) {
      if (a.materialesBaratos) {
        abaratarMateriales(this._scene);
        if (!this._luzExtra) {
          this._luzExtra = new THREE.HemisphereLight(0xffffff, 0xd8d2c4, this._luzBaja);
          this._luzExtra.name = 'luz-nivel-bajo';
        }
        if (this._luzBaja > 0 && !this._luzExtra.parent) this._scene.add(this._luzExtra);
      } else if (!primeraVez) {
        restaurarMateriales(this._scene);
        if (this._luzExtra && this._luzExtra.parent) this._luzExtra.parent.remove(this._luzExtra);
      }
      if (!primeraVez) this._scene.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.needsUpdate = true; }); });
    }
    for (const { malla, minimo } of this._densidad) malla.count = this.cantidad(malla.userData.__cuentaTotal, minimo);
    for (const e of this._extras) e.obj.visible = e.soloBajo ? this.nivel === 'bajo' : rango(this.nivel) >= rango(e.desde);
    this._vig = { desde: 0, cuadros: 0, malas: 0, espera: performance.now() + 3000 };
    for (const fn of this._oyentes) { try { fn(a, this.nivel); } catch (e) { console.error(e); } }
  }

  _vigilar(ahora, delta) {
    const v = this._vig;
    if (this._fijo || this.nivel === 'bajo' || document.visibilityState !== 'visible') return;
    if (ahora < v.espera) return;
    if (delta > 400) { v.desde = 0; v.cuadros = 0; return; } // pestaña oculta o pausa
    if (!v.desde) { v.desde = ahora; v.cuadros = 0; return; }
    v.cuadros++;
    const t = ahora - v.desde;
    if (t < 2000) return;
    const fps = (v.cuadros * 1000) / t;
    v.desde = ahora; v.cuadros = 0;
    if (fps < this.ajustes.fpsMax * 0.75) v.malas++; else v.malas = 0;
    if (v.malas >= 2) {
      const nuevo = ORDEN[Math.max(0, rango(this.nivel) - 1)];
      this._nivelAuto = nuevo;
      guardar(CLAVE_NIVEL, JSON.stringify({ nivel: nuevo, t: Date.now() }));
      console.info(`[calidad] iba a ${fps.toFixed(0)} fps: bajo a "${nuevo}"`);
      this._fijar(nuevo, true);
    }
  }

  _pintarContador(ahora) {
    const f = this._fps;
    f.n++;
    if (!f.desde) f.desde = ahora;
    const info = this._renderer.info;
    const objs = info.render.calls, tris = info.render.triangles;
    info.reset();
    if (ahora - f.desde < 500) return;
    f.valor = Math.round((f.n * 1000) / (ahora - f.desde));
    f.n = 0; f.desde = ahora;
    const base = `${f.valor} fps · ${this.nivel}${this.modoLigero ? ' (ligero)' : ''} · ${objs} obj · ${(tris / 1000).toFixed(0)}k pol`;
    // En pantallas angostas no cabe el nombre de la tarjeta gráfica.
    const gpu = (this.gpu || '').replace(/^angle \(|\)$/gi, '').slice(0, 24);
    this._contador.textContent = window.innerWidth < 600 || !gpu ? base : `${base} · ${gpu}`;
  }
}

export const calidad = new Calidad();
export default calidad;
