// Zona 01 · Estación Dev: escritorio con dos monitores, PC gamer RGB, laptop,
// latas de Monster, estante de LEGO, tocadiscos con Lolabúm - Ventana, huevo de
// dragón y portal; y Rafa programando en su silla gamer.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  std, glow, box, cyl, sph, cap, tor, at, tagInteractive, makeCanvas, toTexture, rrect, rand, fitFont,
  parquetTexture, slatsTexture, basketball, drawLionEmblem, lightPool, groupByMaterial, boxFaces, FONT_TITLE, FONT_TECH, FONT_BODY
} from '../kit.js';

const X0 = 0; // centro de la zona

// ---------- Pantallas ----------
const CODE = [
  'const future = async () => {',
  '  await study("Software Engineering");',
  '  const team = new BasketballTeam("Capitan");',
  '  team.winChampionships(3); // Tricampeon!',
  '  while (raining) {',
  '    playAlbum("Lolabum - Ventana");',
  '    drink("Monster Energy");',
  '    build(dreams);',
  '  }',
  '  return SUCCESS && HAPPINESS;',
  '};'
];

function tokens(line) {
  const re = /(\/\/.*$)|("[^"]*")|\b(const|async|await|new|while|return)\b|\b(\d+)\b|\b([A-Za-z_]\w*)(?=\()|(\b[A-Z_]{3,}\b)|([^\s"\/\w]+|\w+|\s+)/g;
  const out = [];
  let m;
  while ((m = re.exec(line))) {
    const [txt] = m;
    let col = '#D7DCE8';
    if (m[1]) col = '#6F7A93';
    else if (m[2]) col = '#A6D98B';
    else if (m[3]) col = '#C79BF2';
    else if (m[4]) col = '#F5A86A';
    else if (m[5]) col = '#7EC4FF';
    else if (m[6]) col = '#F2CF6B';
    out.push([txt, col]);
  }
  return out;
}

function codeScreen() {
  const W = 1024;
  const H = 576;
  const [c, ctx] = makeCanvas(W, H);
  const tex = toTexture(c);
  const total = CODE.join('\n').length;
  let lastChars = -1;
  function draw(chars, blink) {
    ctx.fillStyle = '#1B1F2C';
    ctx.fillRect(0, 0, W, H);
    // barra de pestañas
    ctx.fillStyle = '#141824';
    ctx.fillRect(0, 0, W, 44);
    ['#F2685F', '#F5BF4F', '#5FC66B'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(24 + i * 22, 22, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#1B1F2C';
    rrect(ctx, 96, 8, 170, 36, [10, 10, 0, 0]);
    ctx.fill();
    ctx.font = `600 18px ${FONT_TECH}`;
    ctx.fillStyle = '#F2CF6B';
    ctx.fillText('JS', 112, 32);
    ctx.fillStyle = '#E7EAF2';
    ctx.fillText('future.js', 142, 32);
    ctx.fillStyle = '#7B839A';
    ctx.fillText('team.js', 296, 32);
    // gutter
    ctx.fillStyle = '#171B27';
    ctx.fillRect(0, 44, 58, H - 78);
    // código escrito hasta "chars"
    ctx.font = `500 25px ui-monospace, Menlo, monospace`;
    let left = chars;
    let cx = 0;
    let cy = 0;
    CODE.forEach((line, i) => {
      const y = 86 + i * 38;
      ctx.fillStyle = '#4C5570';
      ctx.textAlign = 'right';
      ctx.fillText(String(i + 1), 44, y);
      ctx.textAlign = 'left';
      if (left <= 0) return;
      let x = 76;
      for (const [txt, col] of tokens(line)) {
        if (left <= 0) break;
        const part = txt.slice(0, left);
        ctx.fillStyle = col;
        ctx.fillText(part, x, y);
        x += ctx.measureText(part).width;
        left -= part.length;
      }
      cx = x;
      cy = y;
      left -= 1; // salto de línea
    });
    if (blink) {
      ctx.fillStyle = '#E7EAF2';
      ctx.fillRect(cx + 2, cy - 22, 3, 28);
    }
    // minimapa
    ctx.globalAlpha = 0.35;
    CODE.forEach((line, i) => {
      ctx.fillStyle = i % 3 ? '#7EC4FF' : '#C79BF2';
      ctx.fillRect(W - 120, 60 + i * 9, Math.min(90, line.length * 2.2), 4);
    });
    ctx.globalAlpha = 1;
    // barra de estado
    ctx.fillStyle = '#D9622B';
    ctx.fillRect(0, H - 34, W, 34);
    ctx.fillStyle = '#FFF6EC';
    ctx.font = `600 17px ${FONT_TECH}`;
    ctx.fillText('main ✓   ·   JavaScript   ·   Lolabúm - Ventana ♪', 18, H - 11);
    tex.needsUpdate = true;
  }
  draw(total, false);
  return {
    texture: tex,
    update(t) {
      // escribe el código en bucle: 14 s escribiendo, 4 s quieto
      const cyc = t % 18;
      const chars = Math.min(total, Math.floor((cyc / 14) * total));
      const blink = Math.floor(t * 2) % 2 === 0;
      const key = chars * 2 + (blink ? 1 : 0);
      if (key !== lastChars) {
        lastChars = key;
        draw(chars, blink);
      }
    }
  };
}

function terminalScreen() {
  const W = 1024;
  const H = 576;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#161A25';
  ctx.fillRect(0, 0, W, H);
  // terminal (izquierda)
  ctx.font = `500 22px ui-monospace, Menlo, monospace`;
  const lines = [
    ['$ npm run dev', '#E7EAF2'],
    ['', ''],
    ['  VITE ready in 312 ms', '#5FC66B'],
    ['  ➜ Local: http://localhost:5173/', '#7EC4FF'],
    ['', ''],
    ['$ git commit -m "meta cumplida"', '#E7EAF2'],
    ['  ✓ 1 file changed', '#5FC66B'],
    ['$ _', '#E7EAF2']
  ];
  lines.forEach(([t, col], i) => {
    ctx.fillStyle = col;
    ctx.fillText(t, 26, 60 + i * 36);
  });
  // vista previa (derecha): cancha mini
  const px = 520;
  ctx.fillStyle = '#F5F4ED';
  rrect(ctx, px, 26, 480, 520, 16);
  ctx.fill();
  ctx.fillStyle = '#E2DCCF';
  ctx.fillRect(px, 26, 480, 40);
  ctx.fillStyle = '#5E5D59';
  ctx.font = `600 17px ${FONT_BODY}`;
  ctx.fillText('localhost:5173', px + 18, 52);
  ctx.fillStyle = '#D69B5E';
  ctx.fillRect(px + 40, 120, 400, 250);
  ctx.strokeStyle = '#FFF8EC';
  ctx.lineWidth = 5;
  ctx.strokeRect(px + 40, 120, 400, 250);
  ctx.beginPath();
  ctx.moveTo(px + 240, 120);
  ctx.lineTo(px + 240, 370);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px + 240, 245, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1F2F52';
  ctx.fillRect(px + 40, 195, 74, 100);
  ctx.fillRect(px + 366, 195, 74, 100);
  ctx.fillStyle = '#141413';
  ctx.textAlign = 'center';
  ctx.font = `800 34px ${FONT_TITLE}`;
  ctx.fillText('Estudio Estadio', px + 240, 430);
  ctx.fillStyle = '#5E5D59';
  ctx.font = `500 20px ${FONT_BODY}`;
  ctx.fillText('mi web 3D', px + 240, 466);
  ctx.textAlign = 'left';
  return toTexture(c);
}

function laptopScreen() {
  const [c, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#FAF9F5';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = '#E2DCCF';
  ctx.fillRect(0, 0, 512, 26);
  ctx.fillStyle = '#141413';
  ctx.font = `800 30px ${FONT_TITLE}`;
  ctx.fillText('Software Engineering', 28, 76);
  ctx.fillStyle = '#D9622B';
  ctx.fillRect(28, 92, 70, 5);
  ctx.fillStyle = '#CFC8B8';
  for (let i = 0; i < 7; i++) {
    const w = 380 - ((i * 53) % 150);
    rrect(ctx, 28, 120 + i * 26, w, 10, 5);
    ctx.fill();
  }
  return toTexture(c);
}

// ---------- Monster ----------
function canTexture(kind) {
  const [c, ctx] = makeCanvas(512, 256);
  if (kind === 'green') {
    ctx.fillStyle = '#0C0D10';
    ctx.fillRect(0, 0, 512, 256);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#E8F4FB');
    g.addColorStop(1, '#BFDDF2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
  }
  const accent = kind === 'green' ? '#58F03A' : '#1E7FD6';
  // marca de garra (tres zarpazos), centrada al frente
  ctx.save();
  ctx.translate(384, 118);
  ctx.strokeStyle = accent;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 13;
  [-30, 0, 30].forEach((dx, i) => {
    ctx.beginPath();
    ctx.moveTo(dx - 6, -62 + i * 3);
    ctx.lineTo(dx + 4, -18);
    ctx.lineTo(dx - 4, 10);
    ctx.lineTo(dx + 6, 62 - i * 3);
    ctx.stroke();
  });
  ctx.restore();
  ctx.fillStyle = kind === 'green' ? '#F2F2F2' : '#0F3D70';
  ctx.textAlign = 'center';
  ctx.font = `800 26px ${FONT_TECH}`;
  ctx.fillText(kind === 'green' ? 'MONSTER' : 'ULTRA', 384, 220);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 8, 512, 6);
  ctx.fillRect(0, 242, 512, 6);
  return toTexture(c);
}

function monsterCan(kind) {
  const g = new THREE.Group();
  const body = cyl(0.04, 0.04, 0.19, new THREE.MeshStandardMaterial({ map: canTexture(kind), metalness: 0.55, roughness: 0.28 }), 32);
  body.position.y = 0.1;
  body.rotation.y = Math.PI; // la garra mira al frente
  g.add(body);
  const alu = std(0xd8dde4, { metalness: 0.9, roughness: 0.22 });
  at(cyl(0.035, 0.04, 0.012, alu, 32), 0, 0.2, 0, g);
  at(cyl(0.036, 0.034, 0.01, alu, 32), 0, 0.0, 0, g);
  const tab = box(0.022, 0.003, 0.03, alu);
  at(tab, 0, 0.207, 0.008, g);
  return g;
}

// ---------- LEGO ----------
const U = 0.05;
const brickGeos = new Map();
function brickGeo(w, d) {
  const key = `${w}x${d}`;
  if (brickGeos.has(key)) return brickGeos.get(key);
  const parts = [];
  const body = new THREE.BoxGeometry(w * U - 0.002, 1.2 * U, d * U - 0.002);
  body.translate(0, 0.6 * U, 0);
  parts.push(body);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const s = new THREE.CylinderGeometry(0.3 * U, 0.3 * U, 0.2 * U, 8);
      s.translate((i - (w - 1) / 2) * U, 1.3 * U, (j - (d - 1) / 2) * U);
      parts.push(s);
    }
  const geo = mergeGeometries(parts.map((p) => p.toNonIndexed ? p.toNonIndexed() : p));
  brickGeos.set(key, geo);
  return geo;
}
const legoMats = {};
function legoMat(color) {
  if (!legoMats[color]) legoMats[color] = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0 });
  return legoMats[color];
}
function brick(w, d, color) {
  return new THREE.Mesh(brickGeo(w, d), legoMat(color));
}

function minifigFace() {
  const [c, ctx] = makeCanvas(256, 64);
  ctx.fillStyle = '#F6C935';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#1B1714';
  ctx.beginPath();
  ctx.ellipse(116, 26, 4, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(140, 26, 4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#1B1714';
  ctx.beginPath();
  ctx.arc(128, 36, 12, 0.2, Math.PI - 0.2);
  ctx.stroke();
  return toTexture(c);
}

function jerseyTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#E0702E';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#F6F1E6';
  ctx.beginPath();
  ctx.moveTo(90, 0);
  ctx.lineTo(128, 52);
  ctx.lineTo(166, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1F2F52';
  ctx.font = `800 84px ${FONT_TITLE}`;
  ctx.textAlign = 'center';
  ctx.fillText('C', 128, 170);
  ctx.fillStyle = '#F6F1E6';
  ctx.fillRect(0, 222, 256, 10);
  return toTexture(c);
}

function minifigure() {
  const g = new THREE.Group();
  const yellow = std(0xf6c935, { roughness: 0.3 });
  const blue = std(0x1d4ed8, { roughness: 0.35 });
  const jersey = new THREE.MeshStandardMaterial({ map: jerseyTexture(), roughness: 0.35 });
  const orangeSide = std(0xe0702e, { roughness: 0.35 });
  // piernas
  for (const s of [-1, 1]) {
    at(box(0.046, 0.1, 0.052, blue, 0.006), s * 0.025, 0.05, 0, g);
    at(box(0.046, 0.02, 0.062, blue, 0.006), s * 0.025, 0.01, 0.006, g);
  }
  at(box(0.1, 0.028, 0.05, blue, 0.006), 0, 0.114, 0, g);
  // torso trapezoidal
  const tg = new THREE.BoxGeometry(0.1, 0.11, 0.05);
  const p = tg.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * 0.78);
  tg.computeVertexNormals();
  const torso = new THREE.Mesh(tg, groupByMaterial(tg, [orangeSide, orangeSide, orangeSide, orangeSide, jersey, orangeSide]));
  torso.position.y = 0.183;
  g.add(torso);
  // brazos y manos
  const armL = cyl(0.016, 0.018, 0.08, orangeSide, 12);
  armL.position.set(-0.058, 0.19, 0.01);
  armL.rotation.z = -0.25;
  g.add(armL);
  const armR = cyl(0.016, 0.018, 0.08, orangeSide, 12);
  armR.position.set(0.064, 0.24, 0.0);
  armR.rotation.z = 2.5;
  g.add(armR);
  const handL = tor(0.012, 0.006, yellow, 6, 12, Math.PI * 1.5);
  handL.position.set(-0.068, 0.142, 0.02);
  handL.rotation.x = Math.PI / 2;
  g.add(handL);
  const ball = basketball(0.03);
  ball.position.set(0.09, 0.3, 0.0);
  g.add(ball);
  // cabeza
  at(cyl(0.012, 0.012, 0.01, yellow, 12), 0, 0.244, 0, g);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), [
    new THREE.MeshStandardMaterial({ map: minifigFace(), roughness: 0.3 }),
    yellow,
    yellow
  ]);
  head.position.y = 0.276;
  head.rotation.y = Math.PI;
  g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 4, 0, Math.PI * 2, 0, Math.PI * 0.5), std(0x2b1d14, { roughness: 0.5 }));
  hair.position.y = 0.293;
  hair.scale.y = 0.75;
  g.add(hair);
  // vincha
  const band = tor(0.031, 0.004, std(0xffffff), 6, 24);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.293;
  g.add(band);
  return g;
}

// ---------- Vinilo y arte del álbum ----------
function albumArt() {
  const [c, ctx] = makeCanvas(512, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#2B4C86');
  g.addColorStop(0.6, '#3B3F7A');
  g.addColorStop(1, '#151C33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // ventana con lluvia
  ctx.fillStyle = 'rgba(255,214,150,0.22)';
  ctx.fillRect(110, 92, 292, 252);
  ctx.strokeStyle = '#F4E6CF';
  ctx.lineWidth = 12;
  ctx.strokeRect(110, 92, 292, 252);
  ctx.beginPath();
  ctx.moveTo(256, 92);
  ctx.lineTo(256, 344);
  ctx.moveTo(110, 218);
  ctx.lineTo(402, 218);
  ctx.stroke();
  const r = rand(4);
  ctx.strokeStyle = 'rgba(200,225,255,0.85)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    const x = 122 + r() * 268;
    const y = 104 + r() * 224;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#F6F1E6';
  ctx.textAlign = 'center';
  ctx.font = `800 58px ${FONT_TITLE}`;
  ctx.fillText('LOLABÚM', 256, 424);
  ctx.fillStyle = '#FFC98E';
  ctx.font = `600 34px ${FONT_TECH}`;
  ctx.fillText('VENTANA', 256, 470);
  return toTexture(c);
}

function vinylTexture(art) {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#0E0E10';
  ctx.beginPath();
  ctx.arc(256, 256, 256, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  for (let r = 110; r < 250; r += 5) {
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(256, 256, 92, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(art.image, 164, 164, 184, 184);
  ctx.restore();
  ctx.fillStyle = '#0E0E10';
  ctx.beginPath();
  ctx.arc(256, 256, 6, 0, Math.PI * 2);
  ctx.fill();
  return toTexture(c);
}

function dragonEggTexture() {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#2A0F0E';
  ctx.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 270; y += 18)
    for (let x = 0; x < 530; x += 24) {
      const ox = (y / 18) % 2 ? 12 : 0;
      const g = ctx.createLinearGradient(0, y - 10, 0, y + 14);
      g.addColorStop(0, '#E0A43A');
      g.addColorStop(0.6, '#9C3A1E');
      g.addColorStop(1, '#3A120C');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + ox - 12, y);
      ctx.quadraticCurveTo(x + ox, y + 22, x + ox + 12, y);
      ctx.quadraticCurveTo(x + ox, y + 6, x + ox - 12, y);
      ctx.fill();
    }
  return toTexture(c);
}

function portalTexture() {
  const [c, ctx] = makeCanvas(512, 512);
  const g = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
  g.addColorStop(0, '#F4FFD6');
  g.addColorStop(0.25, '#B5F23D');
  g.addColorStop(0.7, '#3FB628');
  g.addColorStop(1, '#0F4A14');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(256, 256, 256, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,255,200,0.55)';
  ctx.lineWidth = 9;
  for (let k = 0; k < 6; k++) {
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4; a += 0.05) {
      const rr = 18 + a * 18;
      const x = 256 + Math.cos(a + (k * Math.PI) / 3) * rr;
      const y = 256 + Math.sin(a + (k * Math.PI) / 3) * rr;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return toTexture(c);
}

function rugTexture() {
  const [c, ctx] = makeCanvas(1024, 1024);
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.fillStyle = '#2C3446';
  ctx.beginPath();
  ctx.arc(512, 512, 506, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D9622B';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.arc(512, 512, 440, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#F2E8D8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(512, 512, 400, 0, Math.PI * 2);
  ctx.stroke();
  // textura de tejido
  const r = rand(12);
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = r() > 0.5 ? '#ffffff' : '#000000';
    ctx.fillRect(r() * 1024, r() * 1024, 2, 2);
  }
  ctx.globalAlpha = 1;
  return toTexture(c);
}

function emblemTexture(size = 512) {
  const [c, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);
  drawLionEmblem(ctx, size / 2, size / 2, size * 0.46);
  return toTexture(c);
}

// ---------- Ventiladores RGB ----------
function fanTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.translate(128, 128);
  ctx.fillStyle = 'rgba(30,32,40,0.92)';
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.rotate((i / 7) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(20, -8);
    ctx.quadraticCurveTo(80, -40, 116, 8);
    ctx.quadraticCurveTo(70, 18, 20, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#2b2e38';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  return toTexture(c);
}

// ---------- Extremidades ----------
const UP = new THREE.Vector3(0, 1, 0);
function limb(mesh, a, b) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  mesh.scale.set(1, len / mesh.userData.len, 1);
}

export function createDeskZone(scene, labelAnchors) {
  const zone = new THREE.Group();
  zone.position.x = X0;
  scene.add(zone);

  const walnutTex = toTexture(parquetTexture({ base: '#7A5236', rows: 4, size: 512, seed: 3 }));
  const walnut = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.45 });
  const metal = std(0x1c1e24, { metalness: 0.6, roughness: 0.38 });
  const matBlack = std(0x22252d, { roughness: 0.55 });
  const updaters = [];

  // alfombra redonda
  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(1.75, 64),
    new THREE.MeshStandardMaterial({ map: rugTexture(), transparent: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -4 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.1, 0.006, -0.75);
  rug.receiveShadow = true;
  zone.add(rug);

  // ----- Escritorio -----
  const desk = new THREE.Group();
  at(box(3.2, 0.05, 0.8, walnut, 0.015), 0.1, 0.75, -1.35, desk);
  for (const x of [-1.35, 1.55]) at(box(0.05, 0.725, 0.7, metal, 0.01), x, 0.3625, -1.35, desk);
  at(box(2.85, 0.05, 0.05, metal), 0.1, 0.18, -1.62, desk);
  at(box(2.4, 0.06, 0.14, metal), 0.1, 0.66, -1.6, desk);
  const underglow = box(3.0, 0.01, 0.018, glow(0x6fd6ff, 2.2));
  underglow.userData.noShadow = true;
  at(underglow, 0.1, 0.72, -0.97, desk);
  zone.add(desk);
  const TOP = 0.775;

  // alfombrilla
  {
    const [c, ctx] = makeCanvas(1024, 340);
    ctx.fillStyle = '#20232C';
    ctx.fillRect(0, 0, 1024, 340);
    ctx.strokeStyle = '#D9622B';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 1012, 328);
    drawLionEmblem(ctx, 940, 260, 52, { fill: '#2A3550' });
    const pad = box(1.3, 0.006, 0.42, new THREE.MeshStandardMaterial({ map: toTexture(c), roughness: 0.9 }));
    at(pad, 0.2, TOP + 0.003, -1.1, zone);
  }

  // teclado mecánico con luz
  {
    const kb = new THREE.Group();
    at(box(0.46, 0.022, 0.16, std(0x2b2e36, { metalness: 0.3, roughness: 0.4 }), 0.008), 0, 0.011, 0, kb);
    const kglow = box(0.44, 0.004, 0.145, glow(0xff8a3d, 1.6));
    kglow.userData.noShadow = true;
    at(kglow, 0, 0.022, 0, kb);
    const keyGeo = boxFaces(0.023, 0.012, 0.023, [2, 4]); // de cada tecla se ven la tapa y el frente
    const keyMat = new THREE.MeshStandardMaterial({ roughness: 0.4 });
    const keys = new THREE.InstancedMesh(keyGeo, keyMat, 75);
    const m = new THREE.Matrix4();
    let k = 0;
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 15; col++) {
        m.makeTranslation(-0.196 + col * 0.028, 0.031, -0.056 + row * 0.028);
        keys.setMatrixAt(k, m);
        const accent = (row === 0 && col === 0) || (row === 2 && col === 14) || (row === 4 && col > 4 && col < 10);
        keys.setColorAt(k, new THREE.Color(accent ? 0xe0702e : 0xf1ece2));
        k++;
      }
    kb.add(keys);
    kb.position.set(0.12, TOP + 0.006, -1.08);
    zone.add(kb);
    updaters.push((t) => kglow.material.emissive.setHSL((t * 0.06) % 1, 0.85, 0.55));
  }
  // mouse
  {
    const mouse = sph(0.034, std(0x22252d, { roughness: 0.35, metalness: 0.2 }), 20, 14);
    mouse.scale.set(1, 0.55, 1.65);
    at(mouse, 0.52, TOP + 0.02, -1.06, zone);
    const strip = box(0.004, 0.004, 0.07, glow(0xff8a3d, 2));
    strip.userData.noShadow = true;
    at(strip, 0.52, TOP + 0.038, -1.06, zone);
  }

  // ----- Monitores -----
  const code = codeScreen();
  const term = terminalScreen();
  const arm = new THREE.Group();
  at(box(0.08, 0.05, 0.1, metal), 0.1, TOP + 0.025, -1.7, arm);
  at(cyl(0.02, 0.02, 0.45, metal, 12), 0.1, TOP + 0.25, -1.7, arm);
  at(box(0.9, 0.028, 0.03, metal), 0.1, TOP + 0.4, -1.67, arm);
  zone.add(arm);
  const monitors = [
    { x: -0.25, ry: 0.2, tex: code.texture },
    { x: 0.45, ry: -0.2, tex: term }
  ];
  monitors.forEach(({ x, ry, tex }) => {
    const mon = new THREE.Group();
    at(box(0.68, 0.4, 0.028, std(0x121318, { roughness: 0.4, metalness: 0.3 }), 0.01), 0, 0, 0, mon);
    at(box(0.28, 0.18, 0.05, std(0x1a1c22)), 0, 0, -0.035, mon);
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.652, 0.367),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.05, roughness: 0.25 })
    );
    scr.position.z = 0.0145;
    mon.add(scr);
    mon.position.set(x, TOP + 0.4, -1.58);
    mon.rotation.y = ry;
    zone.add(mon);
    tagInteractive(mon, 'programmer');
  });
  updaters.push((t) => code.update(t));
  // reflejo azul de las pantallas sobre el escritorio (antes una luz puntual)
  {
    const pool = lightPool(0.75, 0x9cc4ff, 0.24);
    pool.rotation.x = -Math.PI / 2;
    pool.scale.set(1.9, 0.9, 1);
    pool.position.set(0.1, TOP + 0.012, -1.3);
    zone.add(pool);
  }

  // ----- Laptop -----
  {
    const lap = new THREE.Group();
    const alu = std(0xc9ccd2, { metalness: 0.75, roughness: 0.3 });
    at(box(0.34, 0.014, 0.23, alu, 0.006), 0, 0.007, 0, lap);
    at(box(0.3, 0.002, 0.11, std(0x2a2c32)), 0, 0.015, -0.03, lap);
    const lid = new THREE.Group();
    lid.position.set(0, 0.014, -0.115);
    lid.rotation.x = -0.26;
    at(box(0.34, 0.22, 0.008, alu, 0.006), 0, 0.11, 0, lid);
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.31, 0.19),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: laptopScreen(), emissiveIntensity: 0.95 })
    );
    scr.position.set(0, 0.112, 0.0045);
    lid.add(scr);
    lap.add(lid);
    lap.position.set(-0.92, TOP, -1.2);
    lap.rotation.y = 0.32;
    zone.add(lap);
    tagInteractive(lap, 'gamer_pc');
  }

  // ----- PC gamer RGB (frente de vidrio con 3 ventiladores) -----
  {
    const pc = new THREE.Group();
    const caseMat = std(0x16181d, { metalness: 0.5, roughness: 0.35 });
    const W = 0.23;
    const H = 0.5;
    const D = 0.44;
    at(box(W, 0.02, D, caseMat), 0, 0.01, 0, pc);
    at(box(W, 0.02, D, caseMat), 0, H - 0.01, 0, pc);
    at(box(0.02, H, D, caseMat), -W / 2 + 0.01, H / 2, 0, pc);
    at(box(W, H, 0.02, caseMat), 0, H / 2, -D / 2 + 0.01, pc);
    // lateral de vidrio (mira hacia el monitor) e interior visible
    at(box(0.01, H - 0.04, D - 0.04, new THREE.MeshStandardMaterial({ color: 0x9fb4d0, transparent: true, opacity: 0.25, roughness: 0.05 })), W / 2 - 0.005, H / 2, 0, pc);
    // frente de vidrio
    const front = box(W - 0.02, H - 0.03, 0.008, new THREE.MeshStandardMaterial({ color: 0x9fb4d0, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2 }));
    at(front, 0, H / 2, D / 2 - 0.004, pc);
    const fanTex = fanTexture();
    const fans = [];
    for (let i = 0; i < 3; i++) {
      const y = 0.1 + i * 0.15;
      const ring = tor(0.058, 0.007, glow(0xff5a5a, 3), 8, 40);
      ring.userData.noShadow = true;
      at(ring, 0, y, D / 2 - 0.03, pc);
      const blades = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), new THREE.MeshStandardMaterial({ map: fanTex, transparent: true, roughness: 0.6 }));
      at(blades, 0, y, D / 2 - 0.034, pc);
      fans.push({ ring, blades, phase: i * 0.12 });
    }
    // placa, gráfica y RAM con luz
    at(box(0.004, H - 0.08, D - 0.08, std(0x1c2a44, { roughness: 0.6 })), -W / 2 + 0.024, H / 2, 0, pc);
    const gpu = box(0.05, 0.07, 0.3, std(0x2a2d35, { metalness: 0.5, roughness: 0.35 }), 0.006);
    at(gpu, -0.03, 0.2, -0.02, pc);
    const gpuStrip = box(0.052, 0.006, 0.26, glow(0x6fd6ff, 2.4));
    gpuStrip.userData.noShadow = true;
    at(gpuStrip, -0.03, 0.238, -0.02, pc);
    for (let i = 0; i < 2; i++) {
      const ram = box(0.006, 0.05, 0.12, glow(0xa68bff, 2.2));
      ram.userData.noShadow = true;
      at(ram, -0.07 + i * 0.012, 0.38, -0.08, pc);
    }
    const cooler = cyl(0.035, 0.035, 0.03, std(0x30333b, { metalness: 0.6 }), 24);
    cooler.rotation.z = Math.PI / 2;
    at(cooler, -0.07, 0.36, 0.04, pc);
    const coolerRing = tor(0.034, 0.004, glow(0x6fd6ff, 2.6), 6, 32);
    coolerRing.rotation.y = Math.PI / 2;
    coolerRing.userData.noShadow = true;
    at(coolerRing, -0.053, 0.36, 0.04, pc);
    // botón de encendido
    const power = cyl(0.007, 0.007, 0.004, glow(0xffffff, 3), 12);
    at(power, 0.07, H + 0.002, D / 2 - 0.04, pc);
    pc.position.set(1.34, TOP, -1.38);
    zone.add(pc);
    tagInteractive(pc, 'gamer_pc');
    updaters.push((t) => {
      fans.forEach((f, i) => {
        f.blades.rotation.z = -t * 9 - i;
        f.ring.material.emissive.setHSL((t * 0.08 + f.phase) % 1, 0.9, 0.55);
      });
      gpuStrip.material.emissive.setHSL((t * 0.08 + 0.4) % 1, 0.9, 0.55);
      coolerRing.material.emissive.setHSL((t * 0.08 + 0.6) % 1, 0.9, 0.55);
      underglow.material.emissive.setHSL((t * 0.08 + 0.5) % 1, 0.8, 0.5);
    });
  }

  // ----- Latas de Monster -----
  {
    const cans = new THREE.Group();
    const a = monsterCan('green');
    a.position.set(0, 0, 0);
    cans.add(a);
    const b = monsterCan('blue');
    b.position.set(0.12, 0, -0.1);
    b.rotation.y = -0.4;
    cans.add(b);
    cans.position.set(0.88, TOP, -1.02);
    zone.add(cans);
    tagInteractive(cans, 'monster_cans');
  }

  // ----- Lámpara de escritorio -----
  {
    const lamp = new THREE.Group();
    const black = std(0x1d1f24, { metalness: 0.5, roughness: 0.4 });
    at(cyl(0.075, 0.085, 0.02, black, 24), 0, 0.01, 0, lamp);
    const a1 = cyl(0.008, 0.008, 0.42, black, 8);
    a1.position.set(0.05, 0.2, 0);
    a1.rotation.z = -0.25;
    lamp.add(a1);
    const a2 = cyl(0.008, 0.008, 0.34, black, 8);
    a2.position.set(0.22, 0.43, 0);
    a2.rotation.z = -1.25;
    lamp.add(a2);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 12, 1, true), std(0x1d1f24, { side: THREE.DoubleSide, metalness: 0.4 }));
    shade.position.set(0.37, 0.46, 0);
    shade.rotation.z = -0.5;
    lamp.add(shade);
    const bulb = sph(0.03, glow(0xffd6a0, 4), 12, 8);
    bulb.userData.noShadow = true;
    bulb.position.set(0.385, 0.425, 0);
    lamp.add(bulb);
    // charco de luz cálida bajo la lámpara (antes una luz puntual)
    const pool = lightPool(1.15, 0xffc68a, 0.55);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0.3, 0.006, 0.12);
    lamp.add(pool);
    lamp.position.set(-1.38, TOP, -1.62);
    lamp.rotation.y = -0.5;
    zone.add(lamp);
  }

  // ----- Silla gamer -----
  const chair = new THREE.Group();
  {
    const black = std(0x1b1d22, { roughness: 0.55 });
    const accent = std(0xd9622b, { roughness: 0.5 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leg = box(0.32, 0.035, 0.05, metal, 0.01);
      leg.position.set(Math.cos(a) * 0.16, 0.08, Math.sin(a) * 0.16);
      leg.rotation.y = -a;
      chair.add(leg);
      at(sph(0.03, black, 10, 8), Math.cos(a) * 0.31, 0.03, Math.sin(a) * 0.31, chair);
    }
    at(cyl(0.025, 0.03, 0.32, metal, 12), 0, 0.26, 0, chair);
    at(box(0.54, 0.1, 0.5, black, 0.04), 0, 0.47, 0, chair);
    at(box(0.56, 0.03, 0.52, accent, 0.012), 0, 0.43, 0, chair);
    const back = new THREE.Group();
    back.position.set(0, 0.52, 0.25);
    back.rotation.x = 0.12;
    at(box(0.5, 0.82, 0.1, black, 0.05), 0, 0.42, 0, back);
    for (const s of [-1, 1]) at(box(0.07, 0.7, 0.11, accent, 0.03), s * 0.2, 0.4, 0, back);
    at(box(0.28, 0.12, 0.1, black, 0.05), 0, 0.88, 0.02, back);
    const emb = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshStandardMaterial({ map: emblemTexture(256), transparent: true, roughness: 0.6 }));
    emb.position.set(0, 0.5, 0.052);
    back.add(emb);
    chair.add(back);
    for (const s of [-1, 1]) {
      at(box(0.04, 0.2, 0.04, metal), s * 0.3, 0.6, 0.02, chair);
      at(box(0.08, 0.035, 0.26, black, 0.015), s * 0.3, 0.71, -0.02, chair);
    }
  }
  chair.position.set(0.12, 0, -0.42);
  zone.add(chair);

  // ----- Rafa programando (de espaldas, frente a sus pantallas) -----
  const avatar = new THREE.Group();
  const hoodie = std(0x3b7be8, { roughness: 0.75 });
  const skin = std(0xf1c27d, { roughness: 0.6 });
  const hairMat = std(0x1e1b18, { roughness: 0.65 });
  {
    // el torso es protagonista: más segmentos que la regla general de cápsulas
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.26, 3, 12), hoodie);
    torso.position.set(0, 0.86, 0.03);
    torso.scale.set(1.22, 1, 0.82);
    torso.rotation.x = -0.12;
    avatar.add(torso);
    const hood = tor(0.12, 0.05, hoodie, 10, 24);
    hood.position.set(0, 1.12, 0.08);
    hood.rotation.x = Math.PI / 2 - 0.4;
    hood.scale.set(1, 1, 0.8);
    avatar.add(hood);
    at(cyl(0.05, 0.055, 0.1, skin, 12), 0, 1.18, 0.0, avatar);
  }
  const head = new THREE.Group();
  head.position.set(0, 1.34, -0.02);
  {
    // la cabeza de Rafa es protagonista: 16×12 en vez de la regla de esferas chicas
    at(new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 12), skin), 0, 0, 0, head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.126, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.rotation.x = 0.25;
    hair.position.set(0, 0.012, 0.012);
    head.add(hair);
    for (const s of [-1, 1]) at(sph(0.025, skin, 10, 8), s * 0.118, -0.01, 0.0, head);
    // audífonos
    const hp = std(0x17181c, { roughness: 0.4, metalness: 0.3 });
    const band = tor(0.138, 0.013, hp, 8, 32, Math.PI);
    band.rotation.y = 0;
    band.position.set(0, 0.0, 0.0);
    head.add(band);
    for (const s of [-1, 1]) {
      const cup = cyl(0.058, 0.058, 0.045, hp, 24);
      cup.rotation.z = Math.PI / 2;
      at(cup, s * 0.138, -0.015, 0, head);
      const ring = cyl(0.04, 0.04, 0.006, std(0xd9622b, { roughness: 0.4 }), 24);
      ring.rotation.z = Math.PI / 2;
      at(ring, s * 0.163, -0.015, 0, head);
    }
  }
  avatar.add(head);
  // brazos: hombro → codo → mano (teclado y mouse)
  const armMeshes = [];
  const mkLimb = (r, len, mat) => {
    const m = cap(r, len, mat, 4, 12);
    m.userData.len = len + 2 * r;
    avatar.add(m);
    return m;
  };
  const shoulders = [new THREE.Vector3(-0.21, 1.06, 0.0), new THREE.Vector3(0.21, 1.06, 0.0)];
  const elbows = [new THREE.Vector3(-0.25, 0.86, -0.24), new THREE.Vector3(0.3, 0.86, -0.22)];
  const handsBase = [new THREE.Vector3(-0.08, 0.81, -0.64), new THREE.Vector3(0.4, 0.8, -0.62)];
  const hands = handsBase.map((h) => {
    const m = sph(0.042, skin, 14, 10);
    m.scale.set(1, 0.7, 1.25);
    avatar.add(m);
    return m;
  });
  for (let i = 0; i < 2; i++) armMeshes.push([mkLimb(0.058, 0.2, hoodie), mkLimb(0.05, 0.3, hoodie)]);
  avatar.position.set(0.12, 0, -0.42);
  zone.add(avatar);
  tagInteractive(avatar, 'programmer');
  tagInteractive(chair, 'programmer');

  const tmp = new THREE.Vector3();
  let musicOn = false;
  updaters.push((t) => {
    for (let i = 0; i < 2; i++) {
      const h = tmp.copy(handsBase[i]);
      if (i === 0) h.y += Math.max(0, Math.sin(t * 15 + 1.3)) * 0.012;
      else {
        h.x += Math.sin(t * 1.7) * 0.02;
        h.z += Math.cos(t * 1.3) * 0.015;
      }
      hands[i].position.copy(h);
      limb(armMeshes[i][0], shoulders[i], elbows[i]);
      limb(armMeshes[i][1], elbows[i], h);
    }
    const bob = musicOn ? Math.sin(t * Math.PI * 2 * 1.25) * 0.07 : Math.sin(t * 0.8) * 0.02;
    head.rotation.x = bob - 0.08;
    head.rotation.z = musicOn ? Math.sin(t * Math.PI * 1.25) * 0.04 : 0;
  });

  // ----- Estante de LEGO (izquierda) -----
  {
    const shelf = new THREE.Group();
    const lightWood = new THREE.MeshStandardMaterial({ map: toTexture(parquetTexture({ base: '#B98A5E', rows: 3, size: 256, seed: 8 })), roughness: 0.5 });
    for (const s of [-1, 1]) at(box(0.04, 1.85, 0.4, lightWood, 0.01), s * 0.6, 0.925, 0, shelf);
    for (const y of [0.04, 0.64, 1.24, 1.83]) at(box(1.2, 0.03, 0.4, lightWood, 0.008), 0, y, 0, shelf);
    // vitrina acrílica con la minifigura de básquet y su canasta
    const caseG = new THREE.Group();
    at(box(0.56, 0.03, 0.32, std(0x141413, { roughness: 0.4 })), 0, 0.015, 0, caseG);
    const acrylic = box(0.56, 0.46, 0.32, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0.1 }));
    acrylic.position.y = 0.26;
    acrylic.userData.noShadow = true;
    caseG.add(acrylic);
    const fig = minifigure();
    fig.position.set(-0.08, 0.03, 0.03);
    fig.rotation.y = 0.25;
    caseG.add(fig);
    // mini canasta de LEGO
    const pole = brick(1, 1, 0x1f2f52);
    pole.scale.set(0.5, 5.6, 0.5);
    pole.position.set(0.17, 0.03, -0.1);
    caseG.add(pole);
    at(box(0.16, 0.11, 0.012, std(0xffffff, { roughness: 0.3 })), 0.17, 0.39, -0.08, caseG);
    at(box(0.06, 0.045, 0.014, std(0xe0702e)), 0.17, 0.37, -0.075, caseG);
    const rimL = tor(0.032, 0.004, std(0xe0702e), 6, 20);
    rimL.rotation.x = Math.PI / 2;
    at(rimL, 0.17, 0.34, -0.035, caseG);
    caseG.position.set(0, 1.255, 0.0);
    shelf.add(caseG);
    tagInteractive(caseG, 'lego_collection');
    // construcciones de bloques en el estante del medio
    const builds = new THREE.Group();
    const r = rand(33);
    const palette = [0xd62d20, 0x1d4ed8, 0xf6c935, 0x2e9e4f, 0xf1ece2, 0xe0702e];
    let i = 0;
    for (let lvl = 0; lvl < 5; lvl++) {
      const n = 4 - Math.floor(lvl / 2);
      for (let j = 0; j < n; j++) {
        const b = brick(j % 2 ? 2 : 4, 2, palette[(i++ + lvl) % palette.length]);
        b.position.set(-0.42 + j * 0.2 + (lvl % 2) * 0.05, lvl * 1.2 * U, -0.02);
        builds.add(b);
      }
    }
    // pequeña torre / estadio de bloques
    for (let lvl = 0; lvl < 6; lvl++) {
      const b = brick(2, 2, lvl % 2 ? 0xe0702e : 0x1f2f52);
      b.position.set(0.32, lvl * 1.2 * U, -0.02);
      builds.add(b);
    }
    for (let k = 0; k < 6; k++) {
      const b = brick(1, 2, palette[Math.floor(r() * palette.length)]);
      b.position.set(0.1 + r() * 0.12, 0, 0.1 + r() * 0.05);
      b.rotation.y = r() * 0.6;
      builds.add(b);
    }
    builds.position.set(0, 0.655, 0);
    shelf.add(builds);
    tagInteractive(builds, 'lego_collection');
    // cajas en el estante de abajo
    const boxes = [
      [0xd62d20, 0.34, 0.36],
      [0x1d4ed8, 0.28, 0.3],
      [0xf6c935, 0.3, 0.42]
    ];
    let bx = -0.4;
    boxes.forEach(([col, w, h]) => {
      const [c, ctx] = makeCanvas(128, 160);
      ctx.fillStyle = `#${new THREE.Color(col).getHexString()}`;
      ctx.fillRect(0, 0, 128, 160);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      rrect(ctx, 14, 14, 100, 34, 6);
      ctx.fill();
      ctx.fillStyle = '#141413';
      ctx.font = `800 22px ${FONT_TITLE}`;
      ctx.fillText('BLOQUES', 22, 39);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(20, 70, 88, 70);
      const bm = new THREE.MeshStandardMaterial({ map: toTexture(c), roughness: 0.6 });
      const pk = box(w, h, 0.09, [std(col), std(col), std(col), std(col), bm, std(col)]);
      pk.position.set(bx + w / 2, 0.055 + h / 2, 0.05);
      bx += w + 0.04;
      shelf.add(pk);
    });
    // balón arriba del estante
    const ball = basketball(0.12);
    ball.position.set(0.3, 1.965, 0);
    shelf.add(ball);
    shelf.position.set(-3.0, 0, -2.6);
    zone.add(shelf);
    tagInteractive(shelf, 'lego_collection');
  }

  // ----- Aparador con tocadiscos, huevo de dragón y portal (derecha) -----
  const vinyl = new THREE.Group();
  let portalDisc;
  {
    const cred = new THREE.Group();
    for (const [x, z] of [[-0.58, -0.18], [0.58, -0.18], [-0.58, 0.18], [0.58, 0.18]]) at(cyl(0.015, 0.012, 0.12, metal, 8), x, 0.06, z, cred);
    at(box(1.3, 0.56, 0.46, walnut, 0.02), 0, 0.4, 0, cred);
    const doorTex = toTexture(slatsTexture({ base: '#8A6242', n: 12, size: 256, seed: 2 }));
    for (let i = 0; i < 3; i++) {
      const door = box(0.4, 0.5, 0.012, new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.55 }));
      at(door, -0.42 + i * 0.42, 0.4, 0.232, cred);
      at(box(0.012, 0.12, 0.012, std(0xc9a46a, { metalness: 0.8, roughness: 0.3 })), -0.42 + i * 0.42 + 0.16, 0.42, 0.245, cred);
    }
    const TOPC = 0.68;
    // tocadiscos
    const tt = new THREE.Group();
    at(box(0.46, 0.08, 0.36, new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.4 }), 0.012), 0, 0.04, 0, tt);
    at(cyl(0.16, 0.16, 0.02, std(0xbfc3c9, { metalness: 0.85, roughness: 0.25 }), 48), -0.05, 0.09, 0, tt);
    const art = albumArt();
    const disc = cyl(0.152, 0.152, 0.006, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.1 }), 32);
    disc.material = groupByMaterial(disc.geometry, [
      std(0x0e0e10, { roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ map: vinylTexture(art), roughness: 0.22, metalness: 0.15 }),
      std(0x0e0e10, { roughness: 0.3 })
    ]);
    disc.position.set(0, 0, 0);
    vinyl.add(disc);
    vinyl.position.set(-0.05, 0.103, 0);
    tt.add(vinyl);
    const toneArm = new THREE.Group();
    at(cyl(0.022, 0.026, 0.03, std(0x9aa0a8, { metalness: 0.8 }), 16), 0, 0.015, 0, toneArm);
    const armBar = cyl(0.005, 0.005, 0.22, std(0xd8dde4, { metalness: 0.9, roughness: 0.2 }), 8);
    armBar.rotation.x = Math.PI / 2;
    armBar.rotation.z = 0.35;
    armBar.position.set(-0.04, 0.035, 0.1);
    toneArm.add(armBar);
    at(box(0.03, 0.012, 0.04, std(0x22252d)), -0.075, 0.03, 0.2, toneArm);
    toneArm.position.set(0.16, 0.08, -0.12);
    tt.add(toneArm);
    tt.position.set(-0.28, TOPC, 0.02);
    cred.add(tt);
    // portada del álbum apoyada
    const sleeve = box(0.34, 0.34, 0.008, [std(0x2b4c86), std(0x2b4c86), std(0x2b4c86), std(0x2b4c86), new THREE.MeshStandardMaterial({ map: art, roughness: 0.55 }), std(0x2b4c86)]);
    sleeve.position.set(0.22, TOPC + 0.17, -0.15);
    sleeve.rotation.x = -0.12;
    cred.add(sleeve);
    const album = new THREE.Group();
    album.add(tt, sleeve);
    cred.add(album);
    tagInteractive(album, 'lolabum_album');
    // huevo de dragón en su base
    const eggG = new THREE.Group();
    const gold = std(0xc9932e, { metalness: 0.9, roughness: 0.28 });
    at(cyl(0.07, 0.085, 0.03, gold, 24), 0, 0.015, 0, eggG);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.09, 8), gold);
      claw.position.set(Math.cos(a) * 0.055, 0.07, Math.sin(a) * 0.055);
      claw.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      eggG.add(claw);
    }
    const egg = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshStandardMaterial({ map: dragonEggTexture(), metalness: 0.55, roughness: 0.35 }));
    egg.scale.set(1, 1.38, 1);
    egg.position.y = 0.135;
    eggG.add(egg);
    eggG.position.set(0.46, TOPC, 0.06);
    cred.add(eggG);
    // portal verde sobre un soporte
    const portal = new THREE.Group();
    at(cyl(0.012, 0.012, 0.42, metal, 8), 0, 0.21, 0, portal);
    at(cyl(0.06, 0.07, 0.02, metal, 20), 0, 0.01, 0, portal);
    portalDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 32),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: portalTexture(), emissiveIntensity: 1.6 })
    );
    portalDisc.position.set(0, 0.62, 0);
    portal.add(portalDisc);
    const pring = tor(0.245, 0.018, glow(0x9df24a, 2.4), 10, 48);
    pring.position.set(0, 0.62, 0);
    portal.add(pring);
    const pool = lightPool(0.45, 0x8cf24a, 0.22);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.004, 0.05);
    portal.add(pool);
    portal.position.set(0.3, TOPC, -0.12);
    cred.add(portal);
    const series = new THREE.Group();
    series.add(eggG, portal);
    cred.add(series);
    tagInteractive(series, 'series_easter_egg');
    cred.position.set(3.0, 0, -2.45);
    zone.add(cred);
  }

  // ----- Etiquetas -----
  labelAnchors.push(
    { itemId: 'programmer', pos: new THREE.Vector3(X0 + 0.12, 1.78, -0.42) },
    { itemId: 'gamer_pc', pos: new THREE.Vector3(X0 + 1.34, 1.45, -1.3) },
    { itemId: 'monster_cans', pos: new THREE.Vector3(X0 + 0.92, 1.12, -1.0) },
    { itemId: 'lego_collection', pos: new THREE.Vector3(X0 - 3.0, 2.25, -2.5) },
    { itemId: 'lolabum_album', pos: new THREE.Vector3(X0 + 2.75, 1.05, -2.4) },
    { itemId: 'series_easter_egg', pos: new THREE.Vector3(X0 + 3.3, 1.72, -2.5) }
  );

  return {
    group: zone,
    setMusic(on) {
      musicOn = on;
    },
    update(t, dt) {
      updaters.forEach((f) => f(t, dt));
      vinyl.rotation.y -= dt * (musicOn ? 3.5 : 0.0);
      if (portalDisc) portalDisc.rotation.z = -t * 0.9;
    }
  };
}
