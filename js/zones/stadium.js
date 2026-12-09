// El estudio (piso de cancha, ventanal, techo de madera) y, detrás del vidrio,
// el estadio de básquet de noche bajo la lluvia: cancha, gradas, torres de luz,
// marcador, ciudad y lluvia.
import * as THREE from 'three';
import {
  std, glow, box, cyl, sph, tor, at, makeCanvas, toTexture, rrect, rand, fitFont,
  parquetTexture, slatsTexture, noiseTexture, softDot, drawLionEmblem, FONT_TITLE, FONT_SCORE, FONT_TECH
} from '../kit.js';
import { calidad } from '../calidad/calidad.js';

export const WORLD = {
  xMin: -8.6,
  xMax: 44.6,
  windowZ: -3.6,
  ceilingY: 4.95,
  courtY: -3.2
};

// ---------- Cielo ----------
function createSky() {
  const geo = new THREE.SphereGeometry(170, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uTop: { value: new THREE.Color('#0d1730') },
      uMid: { value: new THREE.Color('#1f2f52') },
      uHorizon: { value: new THREE.Color('#4a5b80') },
      uGlow: { value: new THREE.Color('#9b8790') }
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uTop, uMid, uHorizon, uGlow;
      varying vec3 vDir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
        return v;
      }
      void main() {
        float h = vDir.y;
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
        col = mix(col, uTop, smoothstep(0.22, 0.7, h));
        // resplandor de la ciudad y del estadio en el horizonte
        col += uGlow * 0.35 * exp(-max(h, 0.0) * 9.0);
        // nubes de lluvia que se mueven despacio
        vec2 uv = vDir.xz / max(h + 0.25, 0.05) * 1.6 + vec2(uTime * 0.012, uTime * 0.004);
        float c = fbm(uv);
        float clouds = smoothstep(0.42, 0.8, c) * smoothstep(-0.02, 0.25, h);
        col = mix(col, uMid * 0.75 + uGlow * 0.08, clouds * 0.55);
        col = mix(col, uHorizon * 0.9, (1.0 - smoothstep(-0.05, 0.0, h)));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const sky = new THREE.Mesh(geo, mat);
  sky.position.set(18, 0, 0);
  sky.renderOrder = -10;
  return sky;
}

// ---------- Texturas del estadio ----------
function courtCanvas() {
  const W = 2048;
  const H = 1092;
  const [c, ctx] = makeCanvas(W, H);
  const wood = parquetTexture({ base: '#C99560', size: 1024, rows: 28, seed: 31 });
  for (let x = 0; x < W; x += 1024) for (let y = 0; y < H; y += 1024) ctx.drawImage(wood, x, y, 1024, 1024);
  const m = 34; // margen
  const s = (W - 2 * m) / 28; // px por metro (cancha de 28 x 15)
  const ox = m;
  const oy = (H - 15 * s) / 2;
  const X = (mx) => ox + mx * s;
  const Y = (my) => oy + my * s;
  // zonas pintadas (llaves) y círculo central en azul marino
  ctx.fillStyle = 'rgba(31,47,82,0.92)';
  ctx.fillRect(X(0), Y(5.05), 5.8 * s, 4.9 * s);
  ctx.fillRect(X(22.2), Y(5.05), 5.8 * s, 4.9 * s);
  ctx.beginPath();
  ctx.arc(X(14), Y(7.5), 1.8 * s, 0, Math.PI * 2);
  ctx.fill();
  drawLionEmblem(ctx, X(14), Y(7.5), 1.5 * s);
  // líneas
  ctx.strokeStyle = '#F6F1E6';
  ctx.lineWidth = 0.06 * s;
  ctx.strokeRect(X(0), Y(0), 28 * s, 15 * s);
  ctx.beginPath();
  ctx.moveTo(X(14), Y(0));
  ctx.lineTo(X(14), Y(15));
  ctx.stroke();
  for (const side of [0, 1]) {
    const bx = side ? X(28) : X(0);
    const dir = side ? -1 : 1;
    ctx.strokeRect(side ? X(22.2) : X(0), Y(5.05), 5.8 * s, 4.9 * s);
    ctx.beginPath();
    ctx.arc(bx + dir * 5.8 * s, Y(7.5), 1.8 * s, -Math.PI / 2, Math.PI / 2, side === 1);
    ctx.stroke();
    // línea de triple: dos rectas desde la línea de fondo y el arco
    const cx = bx + dir * 1.575 * s;
    const a = Math.asin(6.6 / 6.75);
    const reach = 1.575 + Math.cos(a) * 6.75;
    ctx.beginPath();
    ctx.moveTo(bx, Y(0.9));
    ctx.lineTo(bx + dir * reach * s, Y(0.9));
    ctx.moveTo(bx, Y(14.1));
    ctx.lineTo(bx + dir * reach * s, Y(14.1));
    ctx.stroke();
    ctx.beginPath();
    if (!side) ctx.arc(cx, Y(7.5), 6.75 * s, -a, a, false);
    else ctx.arc(cx, Y(7.5), 6.75 * s, Math.PI - a, Math.PI + a, false);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(X(14), Y(7.5), 1.8 * s, 0, Math.PI * 2);
  ctx.stroke();
  // borde exterior azul
  ctx.fillStyle = '#1B2A49';
  ctx.fillRect(0, 0, W, m);
  ctx.fillRect(0, H - m, W, m);
  ctx.fillRect(0, 0, m, H);
  ctx.fillRect(W - m, 0, m, H);
  return c;
}

function seatsColors(n, seed) {
  const r = rand(seed);
  const pal = ['#22304F', '#263759', '#1D2945', '#2B3D63', '#22304F', '#263759', '#8E4424'];
  const cols = [];
  for (let i = 0; i < n; i++) cols.push(new THREE.Color(pal[Math.floor(r() * pal.length)]));
  return cols;
}

function scoreboardCanvas() {
  const [c, ctx] = makeCanvas(1600, 560);
  ctx.fillStyle = '#05070D';
  ctx.fillRect(0, 0, 1600, 560);
  // rejilla de LEDs
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#28324a';
  for (let x = 0; x < 1600; x += 8) ctx.fillRect(x, 0, 1, 560);
  for (let y = 0; y < 560; y += 8) ctx.fillRect(0, y, 1600, 1);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFB56B';
  fitFont(ctx, 'ESTUDIO ESTADIO', 800, FONT_SCORE, 92, 1300);
  ctx.fillText('ESTUDIO ESTADIO', 800, 140);
  ctx.fillStyle = '#9FC3FF';
  ctx.font = `700 44px ${FONT_TECH}`;
  ctx.fillText('CAPITÁN · TRICAMPEÓN', 800, 214);
  // marcador
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 170px ${FONT_SCORE}`;
  ctx.fillText('3', 520, 440);
  ctx.fillText('C', 1080, 440);
  ctx.font = `700 40px ${FONT_TECH}`;
  ctx.fillStyle = '#FFB56B';
  ctx.fillText('CAMPEONATOS', 520, 500);
  ctx.fillStyle = '#9FC3FF';
  ctx.fillText('CAPITÁN', 1080, 500);
  ctx.fillStyle = '#F6F1E6';
  ctx.font = `700 64px ${FONT_SCORE}`;
  ctx.fillText('·', 800, 400);
  return c;
}

function floodPanelCanvas() {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#1a1d24';
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++) {
      const x = 22 + i * 42;
      const y = 22 + j * 42;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 18);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, '#eaf2ff');
      g.addColorStop(1, '#4c5466');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  return c;
}

function windowsCanvas(seed) {
  const [c, ctx] = makeCanvas(128, 256);
  const r = rand(seed);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 128, 256);
  for (let y = 6; y < 250; y += 12)
    for (let x = 6; x < 124; x += 12) {
      if (r() < 0.32) {
        ctx.fillStyle = r() < 0.7 ? '#ffcf8a' : '#cfe0ff';
        ctx.globalAlpha = 0.4 + r() * 0.6;
        ctx.fillRect(x, y, 6, 7);
      }
    }
  ctx.globalAlpha = 1;
  return c;
}

// Gotas y regueros sobre el vidrio
function dropsCanvas(seed, streaks = false) {
  const [c, ctx] = makeCanvas(1024, 512);
  const r = rand(seed);
  ctx.clearRect(0, 0, 1024, 512);
  const n = streaks ? 70 : 520;
  for (let i = 0; i < n; i++) {
    const x = r() * 1024;
    const y = r() * 512;
    if (streaks) {
      const len = 40 + r() * 140;
      const g = ctx.createLinearGradient(x, y, x, y + len);
      g.addColorStop(0, 'rgba(225,236,255,0)');
      g.addColorStop(1, 'rgba(225,236,255,0.55)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.4 + r() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (r() - 0.5) * 8, y + len * 0.5, x + (r() - 0.5) * 6, y + len);
      ctx.stroke();
      ctx.fillStyle = 'rgba(235,243,255,0.8)';
      ctx.beginPath();
      ctx.ellipse(x, y + len, 3, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const rad = 0.8 + Math.pow(r(), 3) * 4.2;
      ctx.fillStyle = `rgba(210,225,250,${0.18 + r() * 0.3})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rad, rad * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(x - rad * 0.3, y - rad * 0.35, rad * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return c;
}

function checkerCanvas(n = 8, m = 2) {
  const [c, ctx] = makeCanvas(64 * n, 64 * m);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#141413' : '#F6F1E6';
      ctx.fillRect(i * 64, j * 64, 64, 64);
    }
  return c;
}

// ---------- Lluvia (líneas que caen calculadas en la GPU) ----------
function createRain(count, box3) {
  const pos = new Float32Array(count * 6);
  const end = new Float32Array(count * 2);
  const r = rand(77);
  for (let i = 0; i < count; i++) {
    const x = box3.min.x + r() * (box3.max.x - box3.min.x);
    const y = box3.min.y + r() * (box3.max.y - box3.min.y);
    const z = box3.min.z + r() * (box3.max.z - box3.min.z);
    pos.set([x, y, z, x, y, z], i * 6);
    end[i * 2] = 0;
    end[i * 2 + 1] = 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uMinY: { value: box3.min.y },
      uRange: { value: box3.max.y - box3.min.y },
      uColor: { value: new THREE.Color('#cfe0ff') }
    },
    vertexShader: /* glsl */ `
      attribute float aEnd;
      uniform float uTime, uMinY, uRange;
      varying float vA;
      void main() {
        vec3 p = position;
        float seed = fract(sin(dot(p.xz, vec2(12.9898, 78.233))) * 43758.5453);
        float speed = 11.0 + seed * 5.0;
        p.y = uMinY + mod(p.y - uTime * speed - uMinY, uRange);
        p.x -= (p.y - uMinY) * 0.06;
        p += aEnd * vec3(0.025, -0.42, 0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vA = aEnd * 0.0 + 1.0;
        vA *= smoothstep(-70.0, -9.0, mv.z) * (0.55 + 0.45 * seed);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vA;
      void main() { gl_FragColor = vec4(uColor, 0.32 * vA); }
    `
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  return lines;
}

function createSplashes(count, cx, cz, w, d, y) {
  const pos = new Float32Array(count * 3);
  const r = rand(91);
  for (let i = 0; i < count; i++) pos.set([cx + (r() - 0.5) * w, y, cz + (r() - 0.5) * d], i * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uMap: { value: softDot() }, uScale: { value: 300 } },
    vertexShader: /* glsl */ `
      uniform float uTime, uScale;
      varying float vA;
      void main() {
        float seed = fract(sin(dot(position.xz, vec2(41.3, 17.9))) * 9631.7);
        float ph = fract(uTime * (1.1 + seed) + seed * 7.0);
        vA = (1.0 - ph) * step(ph, 0.35) * 2.6;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uScale * (0.05 + ph * 0.08) / -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying float vA;
      void main() {
        float a = texture2D(uMap, gl_PointCoord).a;
        gl_FragColor = vec4(vec3(0.85, 0.9, 1.0), a * vA * 0.5);
      }
    `
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

// ---------- Torre de luz ----------
function floodTower(x, z, headY, aimX, aimZ, panelTex, coneMat) {
  const g = new THREE.Group();
  const steel = std(0x3a4252, { metalness: 0.6, roughness: 0.45 });
  const h = headY - WORLD.courtY - 0.6;
  const pole = cyl(0.22, 0.38, h, steel, 12);
  pole.position.y = WORLD.courtY + h / 2;
  g.add(pole);
  // travesaños
  for (let i = 0; i < 6; i++) {
    const rung = box(0.9, 0.06, 0.06, steel);
    rung.position.set(0, WORLD.courtY + 2 + i * 2.8, 0);
    rung.rotation.y = i * 0.7;
    g.add(rung);
  }
  const head = new THREE.Group();
  head.position.y = WORLD.courtY + h + 0.6;
  const frame = box(3.6, 2.0, 0.3, steel, 0.05);
  head.add(frame);
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 1.75),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: panelTex, emissiveIntensity: 3.2 })
  );
  panel.position.z = 0.16;
  head.add(panel);
  g.add(head);
  g.position.set(x, 0, z);
  // orientar la cabeza hacia la cancha (primero giro, luego inclinación)
  const target = new THREE.Vector3(aimX, WORLD.courtY, aimZ);
  head.rotation.order = 'YXZ';
  head.rotation.y = Math.atan2(aimX - x, aimZ - z);
  head.rotation.x = 0.55;
  // cono de luz con la lluvia
  const len = 26;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(6.5, len, 16, 1, true), coneMat);
  cone.position.set(0, -len / 2, 0);
  const pivot = new THREE.Group();
  pivot.position.copy(head.position);
  pivot.add(cone);
  const dir = target.clone().sub(new THREE.Vector3(x, head.position.y, z)).normalize();
  pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  g.add(pivot);
  return g;
}

function beamMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color('#bcd2ff') } },
    vertexShader: /* glsl */ `
      varying float vY;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vY = uv.y;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vY;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float edge = pow(abs(dot(vN, vV)), 1.5);
        float a = smoothstep(0.0, 0.9, vY) * edge * 0.075;
        gl_FragColor = vec4(uColor, a);
      }
    `
  });
}

// ---------- Mundo ----------
export function createWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);
  const sky = createSky();
  scene.add(sky);

  const span = WORLD.xMax - WORLD.xMin;
  const cx = (WORLD.xMax + WORLD.xMin) / 2;

  // ----- Piso de cancha del estudio -----
  const floorTex = toTexture(parquetTexture({ base: '#D9AE76', rows: 30, seed: 5 }), { repeat: [span / 3, 13 / 3] });
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(span, 13),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.56, metalness: 0.0, envMapIntensity: 0.7 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(cx, 0, WORLD.windowZ + 6.5);
  floor.receiveShadow = true;
  floor.userData.noCast = true;
  world.add(floor);

  // franja lateral de cancha y zona exterior pintada
  const paint = (w, d, color, x, z, opts = {}) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, ...opts })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.002, z);
    m.receiveShadow = true;
    m.userData.noCast = true;
    world.add(m);
    return m;
  };
  paint(span + 40, 34, 0x1f2f52, cx, 3.35 + 17, { roughness: 0.62 });
  paint(span, 0.1, 0xf6f1e6, cx, 3.3);
  // letras pintadas en la zona azul (se ven en la vista general)
  {
    const [c, ctx] = makeCanvas(2048, 256);
    ctx.clearRect(0, 0, 2048, 256);
    ctx.fillStyle = 'rgba(246,241,230,0.42)';
    ctx.textAlign = 'center';
    ctx.font = `800 170px ${FONT_TITLE}`;
    ctx.fillText('ESTUDIO ESTADIO', 1024, 190);
    paint(34, 4.25, 0xffffff, 18, 6.6, { map: toTexture(c), transparent: true, depthWrite: false });
  }
  paint(span, 0.05, 0xd9622b, cx, 3.12);

  // círculo central con el león (bajo el Núcleo León)
  {
    const [c, ctx] = makeCanvas(1024, 1024);
    ctx.clearRect(0, 0, 1024, 1024);
    ctx.fillStyle = 'rgba(31,47,82,0.9)';
    ctx.beginPath();
    ctx.arc(512, 512, 470, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#F6F1E6';
    ctx.stroke();
    drawLionEmblem(ctx, 512, 512, 330, { fill: '#26375E' });
    ctx.fillStyle = '#F6F1E6';
    ctx.font = `800 64px ${FONT_TITLE}`;
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(512, 512);
    const word = 'FUERZA · LIDERAZGO · DETERMINACIÓN · ';
    const chars = [...word];
    const step = (Math.PI * 2) / chars.length;
    ctx.font = `700 40px ${FONT_TECH}`;
    chars.forEach((ch, i) => {
      ctx.save();
      ctx.rotate(i * step);
      ctx.fillText(ch, 0, -392);
      ctx.restore();
    });
    ctx.restore();
    const tex = toTexture(c);
    const m = paint(4.4, 4.4, 0xffffff, 24, 0.55, { map: tex, transparent: true });
    m.rotation.z = 0;
  }

  // línea de meta a cuadros (bajo el arco de META)
  {
    const tex = toTexture(checkerCanvas(13, 2));
    paint(3.3, 0.5, 0xffffff, 38.2, -0.9, { map: tex });
  }

  // ----- Ventanal -----
  const bronze = std(0x2b2f36, { metalness: 0.7, roughness: 0.35 });
  const wz = WORLD.windowZ;
  const winH = 4.62;
  for (let x = WORLD.xMin; x <= WORLD.xMax + 0.01; x += 3.325) {
    at(box(0.08, winH, 0.14, bronze), x, winH / 2, wz, world);
  }
  at(box(span, 0.1, 0.34, bronze), cx, 0.05, wz + 0.06, world);
  at(box(span, 0.08, 0.14, bronze), cx, 3.35, wz, world); // travesaño
  const glassMat = new THREE.MeshBasicMaterial({
    map: toTexture(dropsCanvas(3)),
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    color: 0xdfe8ff
  });
  glassMat.map.wrapS = glassMat.map.wrapT = THREE.RepeatWrapping;
  glassMat.map.repeat.set(span / 8, winH / 4);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(span, winH), glassMat);
  glass.position.set(cx, winH / 2, wz + 0.01);
  glass.renderOrder = 2;
  world.add(glass);
  const streakTex = toTexture(dropsCanvas(8, true));
  streakTex.wrapS = streakTex.wrapT = THREE.RepeatWrapping;
  streakTex.repeat.set(span / 8, winH / 4);
  const streakMat = new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, opacity: 0.7, depthWrite: false });
  const streaks = new THREE.Mesh(new THREE.PlaneGeometry(span, winH), streakMat);
  streaks.position.set(cx, winH / 2, wz + 0.015);
  streaks.renderOrder = 3;
  world.add(streaks);
  // reflejo tenue del interior en el vidrio (degradado cálido abajo)
  {
    const [c, ctx] = makeCanvas(8, 256);
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255,214,170,0)');
    g.addColorStop(0.75, 'rgba(255,214,170,0.05)');
    g.addColorStop(1, 'rgba(255,214,170,0.16)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 256);
    const refl = new THREE.Mesh(
      new THREE.PlaneGeometry(span, winH),
      new THREE.MeshBasicMaterial({ map: toTexture(c), transparent: true, depthWrite: false })
    );
    refl.position.set(cx, winH / 2, wz + 0.02);
    refl.renderOrder = 4;
    world.add(refl);
  }

  // ----- Techo de listones y luces lineales -----
  const slats = toTexture(slatsTexture({ base: '#6A4A31', n: 20 }), { repeat: [span / 2.4, 13 / 4] });
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(span, 13),
    new THREE.MeshStandardMaterial({ map: slats, roughness: 0.75 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(cx, WORLD.ceilingY, WORLD.windowZ + 6.5);
  world.add(ceiling);
  const cutaway = [ceiling];
  ceiling.userData.noJuntar = true;
  at(box(span, 0.42, 0.5, std(0x231a14, { roughness: 0.8 })), cx, WORLD.ceilingY - 0.18, wz + 0.25, world);
  const stripMat = glow(0xffd7a8, 2.4);
  cutaway.push(at(box(span - 1, 0.03, 0.07, stripMat), cx, WORLD.ceilingY - 0.02, -1.6, world));
  cutaway.push(at(box(span - 1, 0.03, 0.07, stripMat), cx, WORLD.ceilingY - 0.02, 1.9, world));
  cutaway.forEach((m) => (m.userData.noJuntar = true));

  // ----- Muros de los extremos -----
  const endTex = toTexture(slatsTexture({ base: '#7A5638', n: 18, seed: 9 }), { repeat: [3, 1] });
  const endMat = new THREE.MeshStandardMaterial({ map: endTex, roughness: 0.7 });
  at(box(0.25, WORLD.ceilingY, 13, endMat), WORLD.xMin - 0.1, WORLD.ceilingY / 2, wz + 6.5, world);
  at(box(0.25, WORLD.ceilingY, 13, endMat), WORLD.xMax + 0.1, WORLD.ceilingY / 2, wz + 6.5, world);
  // letrero de neón en el muro izquierdo
  {
    const [c, ctx] = makeCanvas(1024, 256);
    ctx.clearRect(0, 0, 1024, 256);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 110px ${FONT_TITLE}`;
    ctx.fillText('ESTUDIO', 512, 150);
    ctx.font = `700 48px ${FONT_TECH}`;
    ctx.fillText('· ESTADIO ·', 512, 222);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffa060, emissiveMap: toTexture(c), emissiveIntensity: 2.4, transparent: true, alphaMap: toTexture(c, { srgb: false }) })
    );
    sign.rotation.y = Math.PI / 2;
    sign.position.set(WORLD.xMin + 0.05, 3.2, -0.6);
    world.add(sign);
  }

  // ----- Divisiones entre zonas (aletas de madera con luz) -----
  const finMat = new THREE.MeshStandardMaterial({ map: toTexture(slatsTexture({ base: '#7C5A3C', n: 6, seed: 13 })), roughness: 0.6 });
  const ledMat = glow(0xffb070, 2.2);
  for (const x of [6, 18, 30]) {
    at(box(0.16, WORLD.ceilingY, 1.3, finMat, 0.03), x, WORLD.ceilingY / 2, wz + 0.7, world);
    at(box(0.03, WORLD.ceilingY - 0.4, 0.03, ledMat), x, WORLD.ceilingY / 2, wz + 1.37, world);
    // maceta con planta junto a cada división
    const pot = cyl(0.26, 0.2, 0.55, std(0xe9e1d2, { roughness: 0.55 }), 28);
    at(pot, x + 0.55, 0.275, wz + 1.0, world);
    const leafMat = std(0x3f7a4a, { roughness: 0.6 });
    for (let i = 0; i < 9; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), leafMat);
      leaf.scale.set(0.45, 1.6, 0.12);
      const a = (i / 9) * Math.PI * 2;
      leaf.position.set(x + 0.55 + Math.cos(a) * 0.12, 0.85 + (i % 3) * 0.12, wz + 1.0 + Math.sin(a) * 0.12);
      leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5);
      world.add(leaf);
    }
  }

  // ===================== EXTERIOR: ESTADIO =====================
  const outside = new THREE.Group();
  scene.add(outside);
  const cy = WORLD.courtY;
  const courtCX = 18;
  const courtCZ = -19.5;

  // piso exterior mojado
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 160),
    new THREE.MeshStandardMaterial({ color: 0x1b2438, roughness: 0.3, metalness: 0.1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(18, cy - 0.02, -60);
  outside.add(ground);

  // cancha (28 x 15) con margen
  const courtTex = toTexture(courtCanvas());
  const court = new THREE.Mesh(
    new THREE.PlaneGeometry(29.2, 15.6),
    new THREE.MeshStandardMaterial({ map: courtTex, roughness: 0.22, metalness: 0.05, envMapIntensity: 1.4 })
  );
  court.rotation.x = -Math.PI / 2;
  court.position.set(courtCX, cy, courtCZ);
  outside.add(court);

  // canastas
  const padMat = std(0x1f2f52, { roughness: 0.5 });
  const orange = std(0xe0702e, { roughness: 0.4, metalness: 0.3 });
  const glassBoard = new THREE.MeshStandardMaterial({ color: 0xdfe9ff, transparent: true, opacity: 0.35, roughness: 0.05 });
  const netTex = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 3;
    for (let i = -128; i < 256; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.moveTo(i + 128, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
    }
    return toTexture(c);
  })();
  const netMat = new THREE.MeshStandardMaterial({ map: netTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.8 });
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    const bx = courtCX + side * 14;
    const base = box(1.2, 1.1, 1.6, padMat, 0.12);
    base.position.set(bx + side * 1.4, cy + 0.55, courtCZ);
    g.add(base);
    const post = box(0.25, 3.4, 0.25, padMat, 0.05);
    post.position.set(bx + side * 1.4, cy + 2.6, courtCZ);
    g.add(post);
    const arm = box(1.5, 0.18, 0.2, padMat, 0.04);
    arm.position.set(bx + side * 0.75, cy + 4.0, courtCZ);
    g.add(arm);
    const board = box(0.05, 1.05, 1.8, glassBoard);
    board.position.set(bx, cy + 3.55, courtCZ);
    g.add(board);
    const sq = box(0.06, 0.45, 0.59, std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.3 }));
    sq.scale.set(1, 1, 1);
    const frameMat = std(0xffffff);
    at(box(0.07, 0.04, 0.6, frameMat), bx - side * 0.01, cy + 3.27, courtCZ, g);
    at(box(0.07, 0.04, 0.6, frameMat), bx - side * 0.01, cy + 3.72, courtCZ, g);
    at(box(0.07, 0.46, 0.04, frameMat), bx - side * 0.01, cy + 3.495, courtCZ - 0.29, g);
    at(box(0.07, 0.46, 0.04, frameMat), bx - side * 0.01, cy + 3.495, courtCZ + 0.29, g);
    const rim = tor(0.23, 0.02, orange, 8, 32);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(bx - side * 0.28, cy + 3.05, courtCZ);
    g.add(rim);
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 12, 1, true), netMat);
    net.position.set(bx - side * 0.28, cy + 2.83, courtCZ);
    g.add(net);
    outside.add(g);
  }

  // gradas al fondo y a los lados
  const standMat = std(0x2a3550, { roughness: 0.85 });
  // de cada asiento solo se ven la tapa y el frente: 4 triángulos en vez de 12
  const seatGeo = (() => {
    const g = new THREE.BoxGeometry(0.46, 0.36, 0.42);
    const idx = [];
    for (const gr of g.groups) if (gr.materialIndex === 2 || gr.materialIndex === 4) for (let i = 0; i < gr.count; i++) idx.push(g.index.getX(gr.start + i));
    g.setIndex(idx);
    g.clearGroups();
    return g;
  })();
  const seatMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const rows = 10;
  const perRow = 104;
  const seats = new THREE.InstancedMesh(seatGeo, seatMat, rows * perRow);
  const cols = seatsColors(rows * perRow, 5);
  const mtx = new THREE.Matrix4();
  const lugares = [];
  for (let r = 0; r < rows; r++) {
    const y = cy + 0.5 + r * 0.72;
    const z = courtCZ - 10.6 - r * 1.0;
    const step = at(box(70, 0.72, 1.0, standMat), courtCX, y - 0.36, z, outside);
    step.userData.noCast = true;
    for (let i = 0; i < perRow; i++) {
      const x = courtCX - 33 + (i / (perRow - 1)) * 66;
      if (Math.abs(x - courtCX) < 1.2 && r < 9) continue; // pasillo central
      lugares.push([x, y + 0.18, z + 0.1]);
    }
  }
  // orden al azar: cuando el nivel de calidad muestra menos asientos, faltan sueltos y no filas enteras
  const rs = rand(63);
  for (let i = lugares.length - 1; i > 0; i--) {
    const j = Math.floor(rs() * (i + 1));
    [lugares[i], lugares[j]] = [lugares[j], lugares[i]];
  }
  lugares.forEach(([x, y, z], k) => {
    mtx.makeTranslation(x, y, z);
    seats.setMatrixAt(k, mtx);
    seats.setColorAt(k, cols[k]);
  });
  seats.count = lugares.length;
  seats.instanceMatrix.needsUpdate = true;
  if (seats.instanceColor) seats.instanceColor.needsUpdate = true;
  seats.computeBoundingSphere();
  outside.add(seats);
  // los asientos son baratos (una sola malla de 4 triángulos por asiento): en bajo quedan dos tercios
  calidad.registrarDensidad(seats, { minimo: 800 });

  // techo de la grada del fondo
  at(box(72, 0.4, 7, std(0x161c2b, { roughness: 0.7 })), courtCX, cy + 12.2, courtCZ - 17.5, outside);
  for (let i = 0; i < 9; i++) at(box(0.3, 12, 0.3, std(0x2a3346)), courtCX - 32 + i * 8, cy + 6.1, courtCZ - 20.5, outside);
  // franja de luz bajo el techo
  at(box(70, 0.12, 0.12, glow(0xcfe0ff, 2.4)), courtCX, cy + 11.9, courtCZ - 14.1, outside);

  // marcador
  {
    const sb = new THREE.Group();
    at(box(11, 4.2, 0.6, std(0x0e121c, { metalness: 0.4, roughness: 0.5 }), 0.1), 0, 0, 0, sb);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(10.4, 3.64),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: toTexture(scoreboardCanvas()), emissiveIntensity: 1.25 })
    );
    screen.position.z = 0.31;
    sb.add(screen);
    // cuelga del borde del techo de la grada, a la vista desde el ventanal
    sb.position.set(courtCX, 6.35, courtCZ - 14.4);
    outside.add(sb);
    at(box(0.12, 0.5, 0.12, std(0x2a3346)), courtCX - 3.5, 8.65, courtCZ - 14.4, outside);
    at(box(0.12, 0.5, 0.12, std(0x2a3346)), courtCX + 3.5, 8.65, courtCZ - 14.4, outside);
  }

  // torres de luz con su cono iluminando la lluvia
  const panelTex = toTexture(floodPanelCanvas());
  const coneMat = beamMaterial();
  const towers = [
    [-13, -20, 7.4],
    [49, -20, 7.4],
    [-4.5, -33, 9.4],
    [40.5, -33, 9.4]
  ];
  towers.forEach(([x, z, hy]) => outside.add(floodTower(x, z, hy, courtCX + (x < courtCX ? -4 : 4), courtCZ, panelTex, coneMat)));

  // ciudad al fondo
  {
    const r = rand(23);
    const mats = [0, 1, 2].map((i) => {
      const t = toTexture(windowsCanvas(40 + i));
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return new THREE.MeshStandardMaterial({ color: 0x1a2236, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.9 });
    });
    for (let i = 0; i < 46; i++) {
      const w = 4 + r() * 7;
      const h = 8 + r() * 26;
      const d = 4 + r() * 5;
      const geo = new THREE.BoxGeometry(w, h, d);
      const uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (w / 6), uv.getY(k) * (h / 12));
      const b = new THREE.Mesh(geo, mats[i % 3]);
      b.position.set(-40 + r() * 116, cy + h / 2, -62 - r() * 40);
      outside.add(b);
    }
  }

  // lluvia y salpicaduras
  const RAIN_N = 5200;
  const SPLASH_N = 420;
  const rain = createRain(RAIN_N, new THREE.Box3(new THREE.Vector3(-16, cy, -42), new THREE.Vector3(52, 18, -3.9)));
  outside.add(rain);
  const splashes = createSplashes(SPLASH_N, courtCX, courtCZ, 29, 15.5, cy + 0.03);
  outside.add(splashes);
  const setDensity = (d) => {
    rain.geometry.setDrawRange(0, Math.max(600, Math.round(RAIN_N * d)) * 2);
    splashes.geometry.setDrawRange(0, Math.max(60, Math.round(SPLASH_N * d)));
  };
  setDensity(calidad.ajustes.densidad);

  // ----- Luces -----
  // Solo 3 luces reales en toda la escena: este cielo, el sol (key) y el foco del
  // león. El cielo sube de 0,55 a 1,0 para cubrir el relleno que daban la luz de
  // contraluz y la del estadio, que se quitaron.
  const hemi = new THREE.HemisphereLight(0xa8bbe0, 0x4a3426, 1.0);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe6c8, 1.55);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); // calidad.js lo baja a 1024 en el nivel medio
  key.shadow.camera.left = -10;
  key.shadow.camera.right = 10;
  key.shadow.camera.top = 7;
  key.shadow.camera.bottom = -5;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 30;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 4;
  scene.add(key);
  scene.add(key.target);
  // El sol sigue a la cámara por tramos de 1,5 m: así las sombras (congeladas)
  // solo se recalculan cuando cambia de tramo, no en cada cuadro.
  let keyStep = null;

  let rainOn = true;
  return {
    group: world,
    outside,
    setDensity,
    // nivel bajo: los materiales baratos no reciben la luz del entorno; el cielo la compensa
    setCheapLight(on) {
      hemi.intensity = on ? 1.6 : 1.0;
    },
    setRain(on) {
      rainOn = on;
      rain.visible = on;
      splashes.visible = on;
      streaks.visible = on;
      glassMat.opacity = on ? 0.75 : 0.3;
    },
    setCutaway(on) {
      cutaway.forEach((m) => (m.visible = !on));
    },
    update(t, dt, camX) {
      sky.material.uniforms.uTime.value = t;
      rain.material.uniforms.uTime.value = t;
      splashes.material.uniforms.uTime.value = t;
      if (rainOn) streakTex.offset.y += dt * 0.035;
      const step = Math.round(camX / 1.5) * 1.5;
      if (step === keyStep) return false;
      keyStep = step;
      key.position.set(step + 3.5, 9, 7);
      key.target.position.set(step, 0.4, -1.2);
      key.target.updateMatrixWorld();
      return true; // hay que recalcular las sombras
    }
  };
}
