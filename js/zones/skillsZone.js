// Zona 03 · Núcleo León: la cabeza de león dorada sobre su pedestal, sus cuatro
// habilidades orbitando, un carro de balones y la estación de música
// (Lolabúm - Ventana) con ecualizador y la ventana de neón con lluvia.
import * as THREE from 'three';
import { INTERACTIVE_ITEMS } from '../data.js';
import {
  std, glow, box, cyl, sph, tor, at, tagInteractive, makeCanvas, toTexture, rrect, fitFont, wrapText,
  basketball, parquetTexture, lightPool, boxFaces, FONT_TITLE, FONT_TECH, FONT_BODY
} from '../kit.js';

const X0 = 24;
const ACCENTS = ['#2B6CB0', '#D9622B', '#2E9E4F', '#B8892A'];

function skillCard(title, sub, accent, idx) {
  const W = 640;
  const H = 360;
  const [c, ctx] = makeCanvas(W, H);
  rrect(ctx, 6, 6, W - 12, H - 12, 40);
  ctx.fillStyle = '#FAF9F5';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(20,20,19,0.12)';
  ctx.stroke();
  ctx.fillStyle = accent;
  rrect(ctx, 6, 6, W - 12, 22, [40, 40, 0, 0]);
  ctx.fill();
  // ícono
  const cx = 104;
  const cy = 150;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (idx === 0) {
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 22);
    ctx.lineTo(cx - 34, cy);
    ctx.lineTo(cx - 14, cy + 22);
    ctx.moveTo(cx + 14, cy - 22);
    ctx.lineTo(cx + 34, cy);
    ctx.lineTo(cx + 14, cy + 22);
    ctx.moveTo(cx + 6, cy - 30);
    ctx.lineTo(cx - 6, cy + 30);
    ctx.stroke();
  } else if (idx === 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.moveTo(cx - 32, cy);
    ctx.lineTo(cx + 32, cy);
    ctx.moveTo(cx, cy - 32);
    ctx.lineTo(cx, cy + 32);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 46, cy, 32, -0.75, 0.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 46, cy, 32, Math.PI - 0.75, Math.PI + 0.75);
    ctx.stroke();
  } else if (idx === 2) {
    rrect(ctx, cx - 38, cy - 18, 76, 40, 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy + 2);
    ctx.lineTo(cx - 8, cy + 2);
    ctx.moveTo(cx - 15, cy - 5);
    ctx.lineTo(cx - 15, cy + 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 2, 5, 0, Math.PI * 2);
    ctx.arc(cx + 26, cy + 8, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx + 30, cy - 20);
    ctx.quadraticCurveTo(cx + 28, cy + 20, cx, cy + 36);
    ctx.quadraticCurveTo(cx - 28, cy + 20, cx - 30, cy - 20);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx - 2, cy + 10);
    ctx.lineTo(cx + 14, cy - 10);
    ctx.stroke();
  }
  ctx.fillStyle = accent;
  ctx.font = `700 24px ${FONT_TECH}`;
  ctx.fillText(`HABILIDAD 0${idx + 1}`, 190, 108);
  ctx.fillStyle = '#141413';
  fitFont(ctx, title, 800, FONT_TITLE, 46, W - 220);
  ctx.fillText(title, 190, 162);
  ctx.fillStyle = '#5E5D59';
  ctx.font = `500 26px ${FONT_BODY}`;
  wrapText(ctx, sub, 190, 206, W - 230, 34);
  return toTexture(c);
}

function skillList() {
  const stats = INTERACTIVE_ITEMS.skills_core?.stats || [];
  return stats.slice(0, 4).map((s) => {
    const clean = s.replace(/^[^\p{L}\p{N}]+/u, '');
    const i = clean.indexOf(':');
    return i > 0 ? [clean.slice(0, i).trim(), clean.slice(i + 1).trim()] : [clean, ''];
  });
}

function lionHead() {
  const g = new THREE.Group();
  const mk = (color, metal = 0.85, rough = 0.32) =>
    new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough, flatShading: true, envMapIntensity: 1.7 });
  const faceMat = mk(0xe8b85a);
  const maneA = mk(0xc98a2e);
  const maneB = mk(0xa86a24);
  const maneC = mk(0x8a521c);
  const cream = mk(0xf3d898, 0.6, 0.34);
  const dark = std(0x24160c, { roughness: 0.45, metalness: 0.2, flatShading: true });
  // melena: tres capas de mechones anchos que se abren hacia atrás
  const layer = (n, radius, len, width, z, tilt, mats, off = 0) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + off) / n) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.ConeGeometry(width, len, 5), mats[i % mats.length]);
      p.position.set(Math.cos(a) * radius, Math.sin(a) * radius * 1.06 - 0.03, z);
      p.rotation.z = a - Math.PI / 2;
      p.rotateX(tilt);
      p.scale.z = 0.55;
      g.add(p);
    }
  };
  layer(22, 0.5, 0.34, 0.15, -0.2, -0.75, [maneC, maneB]);
  layer(18, 0.4, 0.3, 0.15, -0.1, -0.55, [maneB, maneA], 0.5);
  layer(14, 0.31, 0.24, 0.14, 0.0, -0.4, [maneA, maneB]);
  const back = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), maneC);
  back.scale.set(1, 1.05, 0.35);
  back.position.z = -0.26;
  g.add(back);
  // cara grande y clara
  const face = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), faceMat);
  face.scale.set(0.98, 1.14, 0.82);
  face.position.set(0, 0.0, 0.08);
  g.add(face);
  const forehead = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), faceMat);
  forehead.scale.set(1.2, 0.7, 0.8);
  forehead.position.set(0, 0.15, 0.2);
  g.add(forehead);
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 1), cream);
    cheek.scale.set(1.05, 0.85, 0.9);
    cheek.position.set(s * 0.075, -0.13, 0.3);
    g.add(cheek);
  }
  const chin = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 0), cream);
  chin.position.set(0, -0.25, 0.25);
  g.add(chin);
  // nariz: triángulo oscuro
  const ns = new THREE.Shape();
  ns.moveTo(-0.07, 0);
  ns.lineTo(0.07, 0);
  ns.lineTo(0, -0.075);
  ns.closePath();
  const nose = new THREE.Mesh(new THREE.ExtrudeGeometry(ns, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }), dark);
  nose.position.set(0, -0.035, 0.335);
  nose.rotation.x = -0.35;
  g.add(nose);
  const bridge = box(0.06, 0.16, 0.06, faceMat);
  bridge.position.set(0, 0.04, 0.33);
  bridge.rotation.x = -0.25;
  g.add(bridge);
  // ojos, cejas y orejas redondas
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a120a, emissive: 0xffb84a, emissiveIntensity: 0.9, roughness: 0.2 });
  const earIn = mk(0x6e3f16, 0.6, 0.45);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), eyeMat);
    eye.scale.set(1.45, 0.75, 0.6);
    eye.position.set(s * 0.105, 0.07, 0.3);
    eye.rotation.z = s * -0.3;
    g.add(eye);
    const brow = box(0.14, 0.04, 0.07, maneA, 0.01);
    brow.position.set(s * 0.1, 0.135, 0.29);
    brow.rotation.z = s * -0.32;
    g.add(brow);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), faceMat);
    ear.scale.set(1, 0.9, 0.5);
    ear.position.set(s * 0.23, 0.25, 0.04);
    ear.rotation.z = s * -0.5;
    g.add(ear);
    const earI = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), earIn);
    earI.position.set(s * 0.24, 0.27, 0.08);
    earI.rotation.z = s * -0.5;
    g.add(earI);
  }
  // boca
  const mouth = tor(0.045, 0.008, dark, 6, 16, Math.PI);
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.17, 0.335);
  g.add(mouth);
  return g;
}

export function createSkillsZone(scene, labelAnchors) {
  const zone = new THREE.Group();
  zone.position.x = X0;
  scene.add(zone);
  const navyStone = std(0x1e2a44, { roughness: 0.3, metalness: 0.15 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: 0xd8a842, metalness: 1, roughness: 0.25, envMapIntensity: 1.6 });
  const black = std(0x17191e, { metalness: 0.5, roughness: 0.35 });

  // ----- Pedestal y león -----
  const core = new THREE.Group();
  const plinth = cyl(0.6, 0.7, 1.0, navyStone, 6);
  plinth.rotation.y = Math.PI / 6;
  plinth.position.y = 0.5;
  core.add(plinth);
  at(cyl(0.62, 0.62, 0.04, goldTrim, 6), 0, 1.0, 0, core).rotation.y = Math.PI / 6;
  at(cyl(0.72, 0.72, 0.04, goldTrim, 6), 0, 0.02, 0, core).rotation.y = Math.PI / 6;
  // placa del pedestal
  {
    const [c, ctx] = makeCanvas(512, 128);
    ctx.fillStyle = '#1E2A44';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#E9C46A';
    ctx.textAlign = 'center';
    ctx.font = `800 54px ${FONT_TITLE}`;
    ctx.fillText('NÚCLEO LEÓN', 256, 72);
    ctx.font = `700 24px ${FONT_TECH}`;
    ctx.fillStyle = '#C9D3E8';
    ctx.fillText('FUERZA · LIDERAZGO · DETERMINACIÓN', 256, 110);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.155), new THREE.MeshStandardMaterial({ map: toTexture(c), roughness: 0.4 }));
    plate.position.set(0, 0.7, 0.552);
    plate.rotation.x = -0.087;
    core.add(plate);
  }
  const lion = lionHead();
  lion.position.y = 1.8;
  lion.scale.setScalar(1.1);
  core.add(lion);
  const halo1 = tor(0.98, 0.014, glow(0xffc46b, 2.4), 8, 96);
  halo1.position.set(0, 1.78, -0.42);
  core.add(halo1);
  const halo2 = tor(1.12, 0.006, glow(0xffe1a8, 1.8), 6, 96);
  halo2.position.set(0, 1.78, -0.45);
  core.add(halo2);
  core.position.set(0, 0, -1.75);
  zone.add(core);
  tagInteractive(core, 'skills_core');
  // el foco del león es una de las 3 luces reales de la escena
  const spot = new THREE.SpotLight(0xffd59a, 18, 9, 0.42, 0.55, 1.6);
  spot.position.set(0, 4.7, 0.6);
  spot.target.position.set(0, 1.6, -1.75);
  zone.add(spot);
  zone.add(spot.target);

  // ----- Habilidades en órbita -----
  const cards = [];
  skillList().forEach(([title, sub], i) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.08, 0.608),
      new THREE.MeshStandardMaterial({ map: skillCard(title, sub, ACCENTS[i], i), roughness: 0.6, side: THREE.DoubleSide, transparent: true })
    );
    m.userData.noShadow = true;
    zone.add(m);
    tagInteractive(m, 'skills_core');
    cards.push(m);
  });

  // ----- Carro de balones -----
  {
    const rack = new THREE.Group();
    const steel = std(0x9aa3b0, { metalness: 0.85, roughness: 0.3 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) at(cyl(0.012, 0.012, 0.8, steel, 8), sx * 0.42, 0.42, sz * 0.18, rack);
    for (const y of [0.3, 0.72]) {
      for (const sz of [-1, 1]) {
        const rail = cyl(0.01, 0.01, 0.86, steel, 8);
        rail.rotation.z = Math.PI / 2;
        at(rail, 0, y, sz * 0.12, rack);
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) at(sph(0.025, black, 8, 6), sx * 0.42, 0.025, sz * 0.18, rack);
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 3; i++) {
        const b = basketball(0.118);
        b.position.set(-0.27 + i * 0.27, 0.42 + row * 0.42, 0);
        b.rotation.set(i * 1.3, row * 2.1 + i, 0.4 * i);
        rack.add(b);
      }
    rack.position.set(-2.55, 0, -2.0);
    rack.rotation.y = 0.25;
    zone.add(rack);
    tagInteractive(rack, 'skills_core');
  }

  // ----- Estación de música -----
  const music = new THREE.Group();
  const eq = { mesh: null, cols: 9, rows: 12 };
  const rainDrops = [];
  let dropMesh;
  const dummy = new THREE.Object3D();
  {
    const walnut = new THREE.MeshStandardMaterial({ map: toTexture(parquetTexture({ base: '#6F4A30', rows: 3, size: 256, seed: 41 })), roughness: 0.45 });
    for (const s of [-1, 1]) {
      const sp = new THREE.Group();
      at(cyl(0.02, 0.02, 0.62, black, 8), 0, 0.31, 0, sp);
      at(cyl(0.14, 0.16, 0.02, black, 24), 0, 0.01, 0, sp);
      at(box(0.28, 0.44, 0.27, walnut, 0.02), 0, 0.84, 0, sp);
      at(box(0.25, 0.41, 0.01, std(0x1a1c22, { roughness: 0.9 })), 0, 0.84, 0.136, sp);
      const woof = cyl(0.085, 0.085, 0.02, std(0x2a2d35, { roughness: 0.5 }), 32);
      woof.rotation.x = Math.PI / 2;
      at(woof, 0, 0.77, 0.145, sp);
      const cone = cyl(0.03, 0.03, 0.03, std(0x4a4f5a, { metalness: 0.6 }), 16);
      cone.rotation.x = Math.PI / 2;
      at(cone, 0, 0.77, 0.155, sp);
      const tw = cyl(0.03, 0.03, 0.02, std(0xc9cdd3, { metalness: 0.8 }), 16);
      tw.rotation.x = Math.PI / 2;
      at(tw, 0, 0.96, 0.145, sp);
      sp.position.set(s * 0.78, 0, 0);
      music.add(sp);
    }
    // ecualizador
    at(box(0.62, 1.1, 0.12, std(0x111318, { roughness: 0.35 }), 0.02), 0, 0.85, -0.05, music);
    const segGeo = boxFaces(0.05, 0.062, 0.02, [4]); // solo el frente de cada luz del ecualizador
    const segMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const inst = new THREE.InstancedMesh(segGeo, segMat, eq.cols * eq.rows);
    const m = new THREE.Matrix4();
    let k = 0;
    for (let c = 0; c < eq.cols; c++)
      for (let r = 0; r < eq.rows; r++) {
        m.makeTranslation(-0.24 + c * 0.06, 0.36 + r * 0.082, 0.02);
        inst.setMatrixAt(k, m);
        inst.setColorAt(k, new THREE.Color(0, 0, 0));
        k++;
      }
    inst.userData.noShadow = true;
    music.add(inst);
    eq.mesh = inst;
    // ventana de neón con lluvia (el álbum "Ventana")
    const win = new THREE.Group();
    const neon = glow(0x8cc8ff, 2.6);
    const s = 0.74;
    at(box(s, 0.025, 0.025, neon), 0, s / 2, 0, win);
    at(box(s, 0.025, 0.025, neon), 0, -s / 2, 0, win);
    at(box(0.025, s, 0.025, neon), -s / 2, 0, 0, win);
    at(box(0.025, s, 0.025, neon), s / 2, 0, 0, win);
    at(box(s, 0.016, 0.016, neon), 0, 0, 0, win);
    at(box(0.016, s, 0.016, neon), 0, 0, 0, win);
    dropMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.07, 0.008), glow(0xcfe6ff, 2.0), 14);
    dropMesh.userData.noShadow = true;
    dropMesh.frustumCulled = false;
    for (let i = 0; i < 14; i++) rainDrops.push({ x: -0.33 + ((i * 0.53) % 0.66), ph: (i * 0.37) % 1 });
    win.add(dropMesh);
    win.position.set(0, 2.2, -0.15);
    music.add(win);
    // letrero
    const [c, ctx] = makeCanvas(512, 96);
    ctx.clearRect(0, 0, 512, 96);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = `800 46px ${FONT_TITLE}`;
    ctx.fillText('LOLABÚM · VENTANA', 256, 62);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 0.17),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc98e, emissiveMap: toTexture(c), emissiveIntensity: 2.2, transparent: true, alphaMap: toTexture(c, { srgb: false }) })
    );
    sign.position.set(0, 1.66, -0.1);
    music.add(sign);
    // resplandor azul de la ventana de neón sobre el piso (antes una luz puntual)
    const pool = lightPool(1.0, 0x8cc8ff, 0.22);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.004, 0.45);
    music.add(pool);
  }
  music.position.set(2.85, 0, -2.45);
  zone.add(music);
  tagInteractive(music, 'music_skill');

  labelAnchors.push(
    { itemId: 'skills_core', pos: new THREE.Vector3(X0, 3.05, -1.75) },
    { itemId: 'music_skill', pos: new THREE.Vector3(X0 + 2.85, 2.85, -2.45) }
  );

  let musicOn = false;
  const col = new THREE.Color();
  let lastEq = -1;
  return {
    group: zone,
    setMusic(on) {
      musicOn = on;
    },
    update(t) {
      lion.rotation.y = Math.sin(t * 0.45) * 0.12;
      lion.position.y = 1.8 + Math.sin(t * 1.1) * 0.015;
      halo1.rotation.z = t * 0.15;
      halo2.scale.setScalar(1 + Math.sin(t * 1.4) * 0.02);
      cards.forEach((m, i) => {
        const a = t * 0.22 + (i / cards.length) * Math.PI * 2 + Math.PI / 4;
        m.position.set(Math.cos(a) * 2.15, 1.86 - Math.sin(a) * 0.48 + Math.sin(t * 1.3 + i) * 0.04, -1.75 + Math.sin(a) * 1.15);
        m.rotation.y = 0;
      });
      // ecualizador a ~20 fps
      const f = Math.floor(t * 20);
      if (f !== lastEq) {
        lastEq = f;
        const e = eq.mesh;
        let k = 0;
        for (let c = 0; c < eq.cols; c++) {
          const energy = musicOn ? 0.55 + 0.45 * Math.abs(Math.sin(t * (2.1 + c * 0.37) + c)) * (0.6 + 0.4 * Math.sin(t * 7.3 + c * 1.7)) : 0.12 + 0.08 * Math.sin(t * 1.2 + c);
          const lvl = Math.round(energy * eq.rows);
          for (let r = 0; r < eq.rows; r++) {
            const h = r / (eq.rows - 1);
            col.setHSL(0.33 - h * 0.33, 0.9, 0.55);
            const on = r < lvl;
            col.multiplyScalar(on ? 1.8 : 0.07);
            e.setColorAt(k++, col);
          }
        }
        e.instanceColor.needsUpdate = true;
      }
      rainDrops.forEach((d, i) => {
        const p = (t * 0.6 + d.ph) % 1;
        dummy.position.set(d.x, 0.33 - p * 0.66, 0.01);
        dummy.scale.set(1, p < 0.9 ? 1 : 0.2, 1);
        dummy.updateMatrix();
        dropMesh.setMatrixAt(i, dummy.matrix);
      });
      dropMesh.instanceMatrix.needsUpdate = true;
    }
  };
}
