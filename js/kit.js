// Piezas reutilizables: materiales, primitivas, texturas dibujadas en canvas y utilidades.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { calidad } from './calidad/calidad.js';

// Presupuesto de segmentos (ver AGENTS.md, sección Rendimiento): la escena
// completa tiene que quedar en 50.000 polígonos o menos.
function segEsfera(r, ws, hs) {
  if (r < 0.15) return [Math.min(ws, 8), Math.min(hs, 6)];
  if (r < 0.6) return [Math.min(ws, 16), Math.min(hs, 12)];
  return [Math.min(ws, 24), Math.min(hs, 16)];
}
const segCilindro = (r, seg) => Math.min(seg, r < 0.05 ? 8 : 16);

// ---------- Materiales y primitivas ----------

export function std(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...opts });
}

export function glow(color, intensity = 2) {
  return new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity, roughness: 1 });
}

export function box(w, h, d, material, r = 0) {
  const rad = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  // un redondeo de 1 cm o menos no se ve a la distancia de la cámara: caja simple
  const geo = rad >= 0.0125 ? new RoundedBoxGeometry(w, h, d, 1, rad) : new THREE.BoxGeometry(w, h, d);
  return new THREE.Mesh(geo, Array.isArray(material) ? groupByMaterial(geo, material) : material);
}

// Caja con solo algunas caras (0 +x, 1 -x, 2 arriba, 3 abajo, 4 frente, 5 atrás):
// para piezas repetidas de las que solo se ven una o dos caras.
export function boxFaces(w, h, d, faces) {
  const g = new THREE.BoxGeometry(w, h, d);
  const idx = [];
  for (const gr of g.groups) if (faces.includes(gr.materialIndex)) for (let i = 0; i < gr.count; i++) idx.push(g.index.getX(gr.start + i));
  g.setIndex(idx);
  g.clearGroups();
  return g;
}

// Con varios materiales, three dibuja cada grupo de caras por separado (una caja
// = 6 dibujos). Esto une los materiales iguales y deja un grupo por material;
// si queda uno solo, la pieza puede juntarse con las demás.
const _claveMat = (m) => [m.type, m.color && m.color.getHexString(), m.map && m.map.uuid, m.emissiveMap && m.emissiveMap.uuid,
  m.roughness, m.metalness, m.emissive && m.emissive.getHexString(), m.emissiveIntensity, m.transparent, m.opacity, m.side, m.flatShading].join('|');
export function groupByMaterial(geo, mats) {
  const unicos = [];
  const claves = [];
  const mapa = mats.map((m) => {
    const k = _claveMat(m);
    let j = claves.indexOf(k);
    if (j < 0) { j = unicos.length; unicos.push(m); claves.push(k); }
    return j;
  });
  if (!geo.index) return mats;
  const listas = unicos.map(() => []);
  for (const g of geo.groups) {
    const j = mapa[g.materialIndex];
    for (let k = g.start; k < g.start + g.count; k++) listas[j].push(geo.index.getX(k));
  }
  geo.clearGroups();
  const todo = [];
  listas.forEach((l, j) => {
    if (unicos.length > 1) geo.addGroup(todo.length, l.length, j);
    todo.push(...l);
  });
  geo.setIndex(todo);
  return unicos.length === 1 ? unicos[0] : unicos;
}

export function cyl(rt, rb, h, material, seg = 24) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segCilindro(Math.max(rt, rb), seg)), material);
}

export function sph(r, material, ws = 24, hs = 18) {
  const [a, b] = segEsfera(r, ws, hs);
  return new THREE.Mesh(new THREE.SphereGeometry(r, a, b), material);
}

export function cap(r, len, material, cs = 6, rs = 16) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, Math.min(cs, 2), Math.min(rs, 8)), material);
}

export function tor(r, t, material, rs = 12, ts = 48, arc = Math.PI * 2) {
  const tub = Math.max(6, Math.round((r > 0.2 ? 32 : 24) * Math.min(1, arc / (Math.PI * 2))));
  // los anillos finos (menos de 1,5 cm de grosor) no necesitan más de 4 lados de sección
  return new THREE.Mesh(new THREE.TorusGeometry(r, t, Math.min(rs, t < 0.015 ? 4 : 6), Math.min(ts, tub), arc), material);
}

export function at(obj, x, y, z, parent) {
  obj.position.set(x, y, z);
  if (parent) parent.add(obj);
  return obj;
}

// Marca todas las mallas de un objeto como interactivas (abre la ficha de data.js)
export function tagInteractive(obj, itemId) {
  obj.userData.itemId = itemId;
  obj.traverse((c) => {
    if (c.isMesh) c.userData.itemId = itemId;
  });
  return obj;
}

// ---------- Canvas ----------

// En celulares débiles (nivel bajo) las texturas dibujadas salen a la mitad:
// el canvas es más chico y el dibujo se escala solo, así que el código que
// dibuja sigue usando las medidas originales. `escala: false` para el código
// que trabaja píxel a píxel (getImageData / putImageData).
export function makeCanvas(w, h, { escala = true } = {}) {
  const s = escala && w * h >= 128 * 128 ? calidad.ajustes.texturas : 1;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s));
  c.height = Math.max(1, Math.round(h * s));
  const ctx = c.getContext('2d');
  if (s !== 1) ctx.scale(c.width / w, c.height / h);
  return [c, ctx];
}

export function toTexture(canvas, { repeat = null, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = calidad.nivel === 'alto' ? 8 : calidad.nivel === 'medio' ? 4 : 1;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const FONT_TITLE = "'Sora', 'Inter', system-ui, sans-serif";
export const FONT_BODY = "'Inter', system-ui, sans-serif";
export const FONT_TECH = "'Space Grotesk', 'Inter', sans-serif";
export const FONT_SCORE = "'Orbitron', 'Sora', sans-serif";

export function fitFont(ctx, text, weight, family, maxSize, maxW) {
  let size = maxSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxW && size > 10) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

// Parqué de cancha (arce claro en tiras angostas)
export function parquetTexture({ base = '#D8AE78', size = 1024, rows = 16, seed = 7 } = {}) {
  const [c, ctx] = makeCanvas(size, size);
  const r = rand(seed);
  const rowH = size / rows;
  const baseCol = new THREE.Color(base);
  for (let i = 0; i < rows; i++) {
    let x = -r() * size * 0.6;
    while (x < size) {
      const len = size * (0.22 + r() * 0.38);
      const col = baseCol.clone().offsetHSL((r() - 0.5) * 0.012, (r() - 0.5) * 0.05, (r() - 0.5) * 0.07);
      ctx.fillStyle = `#${col.getHexString()}`;
      ctx.fillRect(x, i * rowH, len, rowH);
      ctx.globalAlpha = 0.07;
      ctx.strokeStyle = '#5a3a1c';
      for (let g = 0; g < 4; g++) {
        ctx.lineWidth = 0.8 + r() * 1.2;
        ctx.beginPath();
        const yy = i * rowH + r() * rowH;
        ctx.moveTo(x, yy);
        for (let k = 0; k <= 6; k++) ctx.lineTo(x + (len * k) / 6, yy + Math.sin(k * 1.7 + g) * rowH * 0.08);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#9b7146';
      ctx.fillRect(x + len - 1.5, i * rowH, 1.5, rowH);
      ctx.globalAlpha = 1;
      x += len;
    }
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#9b7146';
    ctx.fillRect(0, i * rowH, size, 1.5);
    ctx.globalAlpha = 1;
  }
  return c;
}

// Listones de madera oscura (techo, paneles)
export function slatsTexture({ base = '#5B3F2A', gap = '#2A1C12', n = 16, size = 512, seed = 4 } = {}) {
  const [c, ctx] = makeCanvas(size, size);
  const r = rand(seed);
  const w = size / n;
  ctx.fillStyle = gap;
  ctx.fillRect(0, 0, size, size);
  const b = new THREE.Color(base);
  for (let i = 0; i < n; i++) {
    const col = b.clone().offsetHSL(0, 0, (r() - 0.5) * 0.06);
    ctx.fillStyle = `#${col.getHexString()}`;
    ctx.fillRect(i * w + w * 0.12, 0, w * 0.76, size);
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = '#1a0f08';
    for (let g = 0; g < 3; g++) {
      ctx.beginPath();
      const xx = i * w + w * (0.2 + r() * 0.6);
      ctx.moveTo(xx, 0);
      ctx.bezierCurveTo(xx + 3, size * 0.3, xx - 3, size * 0.6, xx + 2, size);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  return c;
}

// Ruido suave (concreto, yeso)
export function noiseTexture(color = '#E9E4DA', size = 256, amount = 12, seed = 11) {
  const [c, ctx] = makeCanvas(size, size, { escala: false });
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  const img = ctx.getImageData(0, 0, size, size);
  const r = rand(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// Punto suave para partículas
let dotTex = null;
export function softDot() {
  if (dotTex) return dotTex;
  const [c, ctx] = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  dotTex = new THREE.CanvasTexture(c);
  return dotTex;
}

// ---------- Balón de básquet ----------
let ballTex = null;
export function basketballTexture() {
  if (ballTex) return ballTex;
  const W = 512;
  const H = 256;
  const [c, ctx] = makeCanvas(W, H, { escala: false });
  const img = ctx.createImageData(W, H);
  const r = rand(17);
  const base = [214, 104, 42];
  for (let py = 0; py < H; py++) {
    const theta = ((py + 0.5) / H) * Math.PI;
    for (let px = 0; px < W; px++) {
      const phi = ((px + 0.5) / W) * Math.PI * 2;
      const dx = -Math.cos(phi) * Math.sin(theta);
      const dy = Math.cos(theta);
      const dz = Math.sin(phi) * Math.sin(theta);
      const w = 0.022;
      const seam = Math.abs(dy) < w || Math.abs(dz) < w || Math.abs(Math.abs(dx) - 0.7) < w * 1.05;
      const i = (py * W + px) * 4;
      if (seam) {
        img.data[i] = 28;
        img.data[i + 1] = 20;
        img.data[i + 2] = 16;
      } else {
        const n = (r() - 0.5) * 26 - (r() < 0.18 ? 14 : 0);
        img.data[i] = base[0] + n;
        img.data[i + 1] = base[1] + n * 0.6;
        img.data[i + 2] = base[2] + n * 0.3;
      }
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  ballTex = toTexture(c);
  return ballTex;
}

// Un solo material para todos los balones (las costuras van en la textura).
let ballMat = null;
export function basketball(radius = 0.12) {
  ballMat = ballMat || new THREE.MeshStandardMaterial({ map: basketballTexture(), roughness: 0.62 });
  const [ws, hs] = radius < 0.06 ? [10, 8] : radius < 0.13 ? [12, 10] : [16, 12];
  return new THREE.Mesh(new THREE.SphereGeometry(radius, ws, hs), ballMat);
}

// ---------- Emblema del león (para pisos, carteles, sudadera) ----------
export function drawLionEmblem(ctx, cx, cy, R, { ring = '#C9932E', fill = '#1F2F52', mane = '#E2A53B', face = '#F3C46B', ink = '#1B1714' } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  // Escudo circular
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = R * 0.07;
  ctx.strokeStyle = ring;
  ctx.stroke();
  // Melena geométrica
  const n = 14;
  ctx.fillStyle = mane;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const a1 = a - Math.PI / n;
    const a2 = a + Math.PI / n;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a1) * R * 0.42, Math.sin(a1) * R * 0.42);
    ctx.lineTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8);
    ctx.lineTo(Math.cos(a2) * R * 0.42, Math.sin(a2) * R * 0.42);
    ctx.closePath();
    ctx.fill();
  }
  // Cara
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.moveTo(0, -R * 0.44);
  ctx.lineTo(R * 0.34, -R * 0.2);
  ctx.lineTo(R * 0.3, R * 0.2);
  ctx.lineTo(0, R * 0.46);
  ctx.lineTo(-R * 0.3, R * 0.2);
  ctx.lineTo(-R * 0.34, -R * 0.2);
  ctx.closePath();
  ctx.fill();
  // Orejas
  ctx.beginPath();
  ctx.moveTo(-R * 0.34, -R * 0.2);
  ctx.lineTo(-R * 0.36, -R * 0.42);
  ctx.lineTo(-R * 0.16, -R * 0.36);
  ctx.closePath();
  ctx.moveTo(R * 0.34, -R * 0.2);
  ctx.lineTo(R * 0.36, -R * 0.42);
  ctx.lineTo(R * 0.16, -R * 0.36);
  ctx.closePath();
  ctx.fill();
  // Ojos, hocico y nariz
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(-R * 0.13, -R * 0.08, R * 0.05, R * 0.03, 0.3, 0, Math.PI * 2);
  ctx.ellipse(R * 0.13, -R * 0.08, R * 0.05, R * 0.03, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FBE3B0';
  ctx.beginPath();
  ctx.ellipse(-R * 0.08, R * 0.18, R * 0.11, R * 0.09, 0, 0, Math.PI * 2);
  ctx.ellipse(R * 0.08, R * 0.18, R * 0.11, R * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(-R * 0.08, R * 0.06);
  ctx.lineTo(R * 0.08, R * 0.06);
  ctx.lineTo(0, R * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Hace que las mallas con material físico reciban sombra. Solo proyectan sombra
// las piezas grandes (radio de 0,2 m o más): las chicas casi no se notan y
// cuestan lo mismo.
const _escala = new THREE.Vector3();
export function enableShadows(root) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.noShadow) return;
    const m = o.material;
    if (!m || m.transparent || m.isMeshBasicMaterial || m.isShaderMaterial) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    o.getWorldScale(_escala);
    const radio = o.geometry.boundingSphere.radius * Math.max(_escala.x, _escala.y, _escala.z);
    o.castShadow = !o.userData.noCast && radio >= 0.2;
    o.receiveShadow = true;
  });
}

// Charco de luz falso: un círculo difuminado que suma color sobre una superficie.
// Reemplaza a las luces puntuales chicas (lámparas, pantallas, vitrinas).
let _texCharco = null;
const _matsCharco = new Map();
const _planoCharco = new THREE.PlaneGeometry(1, 1);
export function lightPool(radius, color, strength = 0.5) {
  if (!_texCharco) {
    const [c, ctx] = makeCanvas(128, 128, { escala: false });
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    _texCharco = new THREE.CanvasTexture(c);
  }
  const key = `${new THREE.Color(color).getHexString()}|${strength}`;
  let mat = _matsCharco.get(key);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({
      map: _texCharco, color: new THREE.Color(color).multiplyScalar(strength),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
    });
    _matsCharco.set(key, mat);
  }
  const m = new THREE.Mesh(_planoCharco, mat);
  m.scale.set(radius * 2, radius * 2, 1);
  m.userData.noShadow = true;
  m.userData.sinAbaratar = true;
  m.raycast = () => {};
  return m;
}
