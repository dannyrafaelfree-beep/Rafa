// Zona 04 · Estudios & Meta: la puerta a la universidad y la carrera en
// programación (birrete, libros, diploma) y la línea de meta con su arco,
// el podio y confeti para disfrutar el triunfo.
import * as THREE from 'three';
import {
  std, glow, box, cyl, sph, tor, at, tagInteractive, makeCanvas, toTexture, rrect, fitFont, rand,
  noiseTexture, lightPool, FONT_TITLE, FONT_TECH, FONT_BODY
} from '../kit.js';
import { calidad } from '../calidad/calidad.js';

const X0 = 36;

function checker(ctx, x, y, w, h, n) {
  const s = h / 2;
  for (let i = 0; i < Math.ceil(w / s); i++)
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#141413' : '#F6F1E6';
      ctx.fillRect(x + i * s, y + j * s, s, s);
    }
}

function metaBannerTexture() {
  const [c, ctx] = makeCanvas(1400, 240);
  ctx.fillStyle = '#FAF9F5';
  ctx.fillRect(0, 0, 1400, 240);
  checker(ctx, 0, 0, 1400, 40);
  checker(ctx, 0, 200, 1400, 40);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#141413';
  ctx.font = `800 118px ${FONT_TITLE}`;
  ctx.fillText('META', 520, 160);
  ctx.fillStyle = '#D9622B';
  ctx.font = `700 40px ${FONT_TECH}`;
  ctx.fillText('DISFRUTAR', 1030, 112);
  ctx.fillText('EL TRIUNFO', 1030, 160);
  ctx.fillStyle = '#D9622B';
  ctx.fillRect(820, 70, 6, 100);
  return toTexture(c);
}

function stripesTexture() {
  const [c, ctx] = makeCanvas(64, 512);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#F6F1E6' : '#D9622B';
    ctx.fillRect(0, i * 64, 64, 64);
  }
  return toTexture(c);
}

function engraveTexture(text, sub) {
  const [c, ctx] = makeCanvas(1024, 160);
  const base = noiseTexture('#EDE6D8', 256, 10, 3);
  for (let x = 0; x < 1024; x += 256) ctx.drawImage(base, x, 0, 256, 160);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3B342A';
  fitFont(ctx, text, 800, FONT_TITLE, 70, 940);
  ctx.fillText(text, 512, 92);
  ctx.fillStyle = '#8A7A62';
  ctx.font = `700 30px ${FONT_TECH}`;
  ctx.fillText(sub, 512, 138);
  return toTexture(c);
}

function doorGlowTexture() {
  const [c, ctx] = makeCanvas(256, 512);
  const g = ctx.createRadialGradient(128, 300, 10, 128, 300, 300);
  g.addColorStop(0, '#FFF6DE');
  g.addColorStop(0.45, '#FFD39A');
  g.addColorStop(1, '#E98A4A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);
  // camino hacia el horizonte
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(110, 300);
  ctx.lineTo(146, 300);
  ctx.lineTo(220, 512);
  ctx.lineTo(36, 512);
  ctx.closePath();
  ctx.fill();
  return toTexture(c);
}

function bookSpine(title, color) {
  const [c, ctx] = makeCanvas(512, 96);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(20, 10, 4, 76);
  ctx.fillRect(488, 10, 4, 76);
  ctx.fillStyle = '#FAF9F5';
  ctx.font = `800 44px ${FONT_TITLE}`;
  ctx.textAlign = 'center';
  fitFont(ctx, title, 800, FONT_TITLE, 44, 420);
  ctx.fillText(title, 256, 64);
  return toTexture(c);
}

function podiumNumber(n) {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = n === 1 ? '#1F2F52' : '#2B4C86';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = n === 1 ? '#E9C46A' : '#F6F1E6';
  ctx.textAlign = 'center';
  ctx.font = `800 170px ${FONT_TITLE}`;
  ctx.fillText(String(n), 128, 190);
  return toTexture(c);
}

function starShape(R, r, n = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R;
    const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

export function createStudiesZone(scene, labelAnchors) {
  const zone = new THREE.Group();
  zone.position.x = X0;
  scene.add(zone);
  const stone = new THREE.MeshStandardMaterial({ map: toTexture(noiseTexture('#EAE3D5', 256, 12, 7)), roughness: 0.55 });
  const navy = std(0x1f2f52, { roughness: 0.55 });
  const goldM = new THREE.MeshStandardMaterial({ color: 0xd8a842, metalness: 1, roughness: 0.24, envMapIntensity: 1.6 });

  // ----- Puerta a la universidad -----
  const uni = new THREE.Group();
  let capG;
  let sparkMesh;
  const sparkles = [];
  {
    at(box(2.0, 0.09, 0.9, stone, 0.01), 0, 0.045, 0.1, uni);
    at(box(1.8, 0.09, 0.7, stone, 0.01), 0, 0.135, 0.0, uni);
    for (const s of [-1, 1]) {
      at(box(0.32, 0.1, 0.32, stone, 0.01), s * 0.66, 0.23, -0.1, uni);
      const col = cyl(0.115, 0.13, 2.1, stone, 20);
      col.material = new THREE.MeshStandardMaterial({ map: stone.map, roughness: 0.55, flatShading: true });
      at(col, s * 0.66, 1.33, -0.1, uni);
      at(box(0.32, 0.1, 0.32, stone, 0.01), s * 0.66, 2.43, -0.1, uni);
    }
    const ent = box(1.76, 0.28, 0.42, [stone, stone, stone, stone, new THREE.MeshStandardMaterial({ map: engraveTexture('CARRERA · PROGRAMACIÓN', 'UNIVERSIDAD · FUTURO'), roughness: 0.6 }), stone]);
    at(ent, 0, 2.62, -0.1, uni);
    const tri = new THREE.Shape();
    tri.moveTo(-0.92, 0);
    tri.lineTo(0.92, 0);
    tri.lineTo(0, 0.42);
    tri.closePath();
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.38, bevelEnabled: false }), stone);
    ped.position.set(0, 2.76, -0.29);
    uni.add(ped);
    // luz de la puerta (el futuro)
    const door = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: doorGlowTexture(), emissiveIntensity: 1.25 })
    );
    door.position.set(0, 1.33, -0.22);
    uni.add(door);
    // luz cálida que sale de la puerta (antes una luz puntual; ahora charcos falsos)
    const poolStep = lightPool(0.85, 0xffc98a, 0.32);
    poolStep.rotation.x = -Math.PI / 2;
    poolStep.position.set(0, 0.182, 0.0);
    uni.add(poolStep);
    const poolFloor = lightPool(1.35, 0xffc98a, 0.22);
    poolFloor.rotation.x = -Math.PI / 2;
    poolFloor.position.set(0, 0.004, 0.75);
    uni.add(poolFloor);
    // birrete flotante
    capG = new THREE.Group();
    const board = box(0.44, 0.022, 0.44, navy, 0.006);
    board.rotation.y = Math.PI / 4;
    capG.add(board);
    at(cyl(0.15, 0.16, 0.12, navy, 28), 0, -0.07, 0, capG);
    at(cyl(0.018, 0.018, 0.018, goldM, 12), 0, 0.02, 0, capG);
    const cord = cyl(0.005, 0.005, 0.25, goldM, 6);
    cord.position.set(0.12, -0.01, 0.12);
    cord.rotation.z = Math.PI / 2 - 0.3;
    cord.rotation.y = -Math.PI / 4;
    capG.add(cord);
    const tassel = cyl(0.012, 0.022, 0.12, goldM, 8);
    tassel.position.set(0.21, -0.08, 0.21);
    capG.add(tassel);
    capG.position.set(0, 1.75, 0.32);
    capG.scale.setScalar(1.5);
    uni.add(capG);
    // libros y diploma
    const books = new THREE.Group();
    [['Programación', '#2B4C86'], ['Algoritmos', '#D9622B'], ['Web 3D', '#2E9E4F'], ['Matemática', '#1F2F52']].forEach(([t, colr], i) => {
      const spine = new THREE.MeshStandardMaterial({ map: bookSpine(t, colr), roughness: 0.6 });
      const cover = std(new THREE.Color(colr).getHex(), { roughness: 0.6 });
      const pages = std(0xf4efe3, { roughness: 0.9 });
      const b = box(0.4, 0.075, 0.28, [pages, pages, cover, cover, spine, pages]);
      b.position.set(0, 0.04 + i * 0.077, 0);
      b.rotation.y = (i % 2 ? 0.08 : -0.06) + i * 0.02;
      books.add(b);
    });
    const dip = cyl(0.035, 0.035, 0.36, std(0xf6f1e6, { roughness: 0.7 }), 16);
    dip.rotation.z = Math.PI / 2;
    dip.position.set(0, 0.36, 0);
    books.add(dip);
    const rib = tor(0.038, 0.008, std(0xb23a2a, { roughness: 0.5 }), 8, 20);
    rib.rotation.y = Math.PI / 2;
    rib.position.set(0, 0.36, 0);
    books.add(rib);
    books.position.set(-1.15, 0.0, 0.55);
    books.scale.setScalar(1.35);
    books.rotation.y = 0.3;
    uni.add(books);
    // destellos de la puerta
    const r = rand(5);
    sparkMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 4), glow(0xfff0c8, 3), 16);
    sparkMesh.userData.noShadow = true;
    sparkMesh.frustumCulled = false;
    for (let i = 0; i < 16; i++) {
      sparkles.push({ base: new THREE.Vector3((r() - 0.5) * 0.9, 0.4 + r() * 1.9, -0.1 + r() * 0.3), ph: r() * 6 });
    }
    uni.add(sparkMesh);
  }
  uni.position.set(-2.0, 0, -2.25);
  zone.add(uni);
  tagInteractive(uni, 'studies_portal');

  // ----- Línea de meta: arco, podio, estrella y confeti -----
  const meta = new THREE.Group();
  let star;
  const flags = [];
  {
    const stripes = new THREE.MeshStandardMaterial({ map: stripesTexture(), roughness: 0.5 });
    for (const s of [-1, 1]) {
      at(box(0.16, 2.95, 0.16, stripes, 0.02), s * 1.65, 1.475, 0, meta);
      at(cyl(0.16, 0.18, 0.06, std(0x141413), 16), s * 1.65, 0.03, 0, meta);
    }
    const bannerMat = new THREE.MeshStandardMaterial({ map: metaBannerTexture(), roughness: 0.6 });
    const banner = box(3.5, 0.6, 0.1, [std(0xfaf9f5), std(0xfaf9f5), std(0xfaf9f5), std(0xfaf9f5), bannerMat, bannerMat]);
    at(banner, 0, 2.78, 0, meta);
    // banderas a cuadros
    const [fc, fctx] = makeCanvas(256, 160);
    checker(fctx, 0, 0, 256, 32);
    for (let j = 1; j < 5; j++) checker(fctx, j % 2 ? -32 : 0, j * 32, 300, 32);
    const flagTex = toTexture(fc);
    for (const s of [-1, 1]) {
      const pole = cyl(0.01, 0.01, 0.7, std(0x9aa0a8, { metalness: 0.8 }), 8);
      pole.position.set(s * 1.65, 3.4, 0);
      pole.rotation.z = s * -0.35;
      meta.add(pole);
      const fg = new THREE.PlaneGeometry(0.42, 0.26, 12, 1);
      const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.7 }));
      flag.position.set(s * 1.65 + s * -0.12 + s * 0.21 * 0, 3.62, 0);
      flag.position.x = s * 1.65 - s * 0.1 + s * 0.2;
      flag.userData.base = fg.attributes.position.array.slice();
      flag.userData.s = s;
      meta.add(flag);
      flags.push(flag);
    }
    // podio
    const pod = new THREE.Group();
    [[2, -0.72, 0.42], [1, 0, 0.62], [3, 0.72, 0.3]].forEach(([n, x, h]) => {
      const side = std(n === 1 ? 0x1f2f52 : 0x2b4c86, { roughness: 0.45 });
      const front = new THREE.MeshStandardMaterial({ map: podiumNumber(n), roughness: 0.45 });
      const b = box(0.7, h, 0.6, [side, side, std(0xf6f1e6, { roughness: 0.5 }), side, front, side]);
      b.position.set(x, h / 2, 0);
      pod.add(b);
    });
    pod.position.set(0, 0, -1.35);
    meta.add(pod);
    // la estrella brilla un poco por sí misma (antes la iluminaba una luz puntual)
    const starMat = new THREE.MeshStandardMaterial({ color: 0xd8a842, metalness: 1, roughness: 0.24, envMapIntensity: 1.6, emissive: 0xffb347, emissiveIntensity: 0.28 });
    star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(0.34, 0.145), { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }), starMat);
    star.geometry.center();
    star.position.set(0, 1.18, -1.35);
    meta.add(star);
    const starPool = lightPool(0.9, 0xffd27a, 0.28);
    starPool.rotation.x = -Math.PI / 2;
    starPool.position.set(0, 0.004, -0.75);
    meta.add(starPool);
  }
  meta.position.set(2.2, 0, -0.9);
  zone.add(meta);
  tagInteractive(meta, 'finish_line');

  // confeti
  const N = 240;
  const confGeo = new THREE.PlaneGeometry(0.04, 0.024);
  const confMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 });
  const conf = new THREE.InstancedMesh(confGeo, confMat, N);
  const pal = [0xd9622b, 0x1f2f52, 0xe9c46a, 0xf6f1e6, 0x2e9e4f, 0x7ec4ff];
  const cr = rand(8);
  const confData = [];
  for (let i = 0; i < N; i++) {
    conf.setColorAt(i, new THREE.Color(pal[i % pal.length]));
    confData.push({
      x: 2.2 + (cr() - 0.5) * 3.4,
      z: -2.0 + cr() * 2.4,
      ph: cr(),
      sp: 0.18 + cr() * 0.14,
      rx: cr() * 6,
      ry: cr() * 6,
      w: 1.5 + cr() * 2.5
    });
  }
  conf.userData.noShadow = true;
  zone.add(conf);
  calidad.registrarDensidad(conf, { minimo: 60 });
  const dummy = new THREE.Object3D();

  labelAnchors.push(
    { itemId: 'studies_portal', pos: new THREE.Vector3(X0 - 2.0, 3.45, -2.35) },
    { itemId: 'finish_line', pos: new THREE.Vector3(X0 + 2.2, 3.35, -0.9) }
  );

  return {
    group: zone,
    update(t) {
      capG.rotation.y = t * 0.6;
      capG.position.y = 1.75 + Math.sin(t * 1.3) * 0.06;
      capG.rotation.z = Math.sin(t * 0.9) * 0.08;
      sparkles.forEach((s, i) => {
        const b = s.base;
        dummy.position.set(b.x + Math.sin(t * 0.7 + s.ph) * 0.05, b.y + ((t * 0.12 + s.ph) % 1) * 0.3, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.6 + 0.6 * Math.abs(Math.sin(t * 2 + s.ph)));
        dummy.updateMatrix();
        sparkMesh.setMatrixAt(i, dummy.matrix);
      });
      sparkMesh.instanceMatrix.needsUpdate = true;
      star.rotation.y = t * 1.1;
      star.position.y = 1.18 + Math.sin(t * 1.6) * 0.05;
      flags.forEach((f) => {
        const pos = f.geometry.attributes.position;
        const base = f.userData.base;
        for (let i = 0; i < pos.count; i++) {
          const x = base[i * 3];
          const k = (x + 0.21) / 0.42;
          pos.setZ(i, Math.sin(t * 5 + x * 14 * f.userData.s) * 0.04 * k);
        }
        pos.needsUpdate = true;
      });
      for (let i = 0; i < conf.count; i++) {
        const d = confData[i];
        const p = (t * d.sp + d.ph) % 1;
        dummy.position.set(d.x + Math.sin(t * d.w + d.ph * 9) * 0.12, 4.6 - p * 4.6, d.z + Math.cos(t * d.w * 0.7 + d.ph * 5) * 0.08);
        dummy.rotation.set(d.rx + t * d.w, d.ry + t * 1.3, 0);
        const fade = p > 0.92 ? 0 : 1;
        dummy.scale.setScalar(fade);
        dummy.updateMatrix();
        conf.setMatrixAt(i, dummy.matrix);
      }
      conf.instanceMatrix.needsUpdate = true;
    }
  };
}
