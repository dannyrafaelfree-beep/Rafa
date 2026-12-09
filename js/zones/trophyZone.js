// Zona 02 · Vitrina & Trofeos: banderines de campeón, vitrina con los tres trofeos
// de básquet y la camiseta de capitán, balón flotante, muro de medallas ordenado
// y el trofeo de videojuegos con su control.
import * as THREE from 'three';
import {
  std, glow, box, cyl, sph, cap, tor, at, tagInteractive, makeCanvas, toTexture, rrect, fitFont,
  slatsTexture, parquetTexture, basketball, basketballTexture, drawLionEmblem, lightPool, groupByMaterial, FONT_TITLE, FONT_TECH, FONT_BODY
} from '../kit.js';

const X0 = 12;

export const gold = () => new THREE.MeshStandardMaterial({ color: 0xd8a842, metalness: 1, roughness: 0.24, envMapIntensity: 1.6 });

function bannerTexture(n) {
  const [c, ctx] = makeCanvas(320, 640);
  ctx.clearRect(0, 0, 320, 640);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(320, 0);
  ctx.lineTo(320, 560);
  ctx.lineTo(160, 640);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fillStyle = '#1F2F52';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#D8A842';
  ctx.stroke();
  drawLionEmblem(ctx, 160, 110, 62, { fill: '#26375E' });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6F1E6';
  fitFont(ctx, 'CAMPEÓN', 800, FONT_TITLE, 52, 270);
  ctx.fillText('CAMPEÓN', 160, 238);
  ctx.fillStyle = '#D8A842';
  ctx.font = `800 210px ${FONT_TITLE}`;
  ctx.fillText(String(n), 160, 450);
  ctx.fillStyle = '#F6F1E6';
  ctx.font = `700 34px ${FONT_TECH}`;
  ctx.fillText(`AÑO ${n}`, 160, 520);
  return toTexture(c);
}

function plaqueTexture(top, bottom) {
  const [c, ctx] = makeCanvas(256, 96);
  const g = ctx.createLinearGradient(0, 0, 0, 96);
  g.addColorStop(0, '#E9C46A');
  g.addColorStop(1, '#B8892A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#7A5A1A';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 84);
  ctx.fillStyle = '#3B2A0E';
  ctx.textAlign = 'center';
  fitFont(ctx, top, 800, FONT_TITLE, 30, 220);
  ctx.fillText(top, 128, 44);
  ctx.font = `700 22px ${FONT_TECH}`;
  ctx.fillText(bottom, 128, 76);
  return toTexture(c);
}

// Trofeo de básquet: base de madera con placa, copa dorada con asas y balón dorado
function basketballTrophy(n, scale = 1) {
  const g = new THREE.Group();
  const au = gold();
  const wood = std(0x4a2f1f, { roughness: 0.45 });
  const plaque = new THREE.MeshStandardMaterial({ map: plaqueTexture('CAMPEÓN', `AÑO ${n}`), metalness: 0.6, roughness: 0.35 });
  const base = box(0.26, 0.1, 0.26, [wood, wood, wood, wood, plaque, wood]);
  base.position.y = 0.05;
  g.add(base);
  at(box(0.2, 0.05, 0.2, au, 0.008), 0, 0.125, 0, g);
  const profile = [
    [0.0, 0.0], [0.05, 0.0], [0.05, 0.015], [0.02, 0.035], [0.016, 0.11], [0.03, 0.13], [0.03, 0.145],
    [0.06, 0.17], [0.1, 0.23], [0.118, 0.31], [0.12, 0.35], [0.11, 0.35], [0.1, 0.3]
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), au);
  cup.position.y = 0.15;
  g.add(cup);
  for (const s of [-1, 1]) {
    const h = tor(0.06, 0.009, au, 8, 24, Math.PI);
    h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    h.position.set(s * 0.12, 0.43, 0);
    g.add(h);
  }
  const ballMat = new THREE.MeshStandardMaterial({ map: basketballTexture(), color: 0xffd27a, metalness: 0.75, roughness: 0.3, envMapIntensity: 1.4 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), ballMat);
  ball.position.y = 0.56;
  g.add(ball);
  // estrellas por cada año
  for (let i = 0; i < n; i++) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), au);
    star.position.set((i - (n - 1) / 2) * 0.045, 0.21, 0.131);
    g.add(star);
  }
  g.scale.setScalar(scale);
  return g;
}

function jerseyCanvas() {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#F5F4ED';
  ctx.fillRect(0, 0, 512, 512);
  // silueta de camiseta sin mangas
  ctx.fillStyle = '#E0702E';
  ctx.beginPath();
  ctx.moveTo(150, 60);
  ctx.quadraticCurveTo(256, 150, 362, 60);
  ctx.lineTo(400, 70);
  ctx.quadraticCurveTo(380, 160, 410, 200);
  ctx.lineTo(410, 470);
  ctx.lineTo(102, 470);
  ctx.lineTo(102, 200);
  ctx.quadraticCurveTo(132, 160, 112, 70);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1F2F52';
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.fillStyle = '#1F2F52';
  ctx.textAlign = 'center';
  ctx.font = `800 46px ${FONT_TITLE}`;
  ctx.fillText('CAPITÁN', 256, 230);
  // parche de capitán
  ctx.fillStyle = '#F6F1E6';
  ctx.beginPath();
  ctx.arc(256, 330, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D8A842';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = '#1F2F52';
  ctx.font = `800 110px ${FONT_TITLE}`;
  ctx.fillText('C', 256, 368);
  ctx.fillStyle = '#F6F1E6';
  ctx.font = `700 32px ${FONT_TECH}`;
  ctx.fillText('x3', 256, 450);
  return toTexture(c);
}

function medalFaceTexture(kind) {
  const [c, ctx] = makeCanvas(256, 256);
  const cols = {
    gold: ['#F3D27A', '#B8892A', '#7A5A1A'],
    silver: ['#F1F3F6', '#AEB5BF', '#6B737E'],
    bronze: ['#E6A57A', '#A8653A', '#6A3B1E']
  }[kind];
  const g = ctx.createRadialGradient(100, 90, 10, 128, 128, 128);
  g.addColorStop(0, cols[0]);
  g.addColorStop(0.7, cols[1]);
  g.addColorStop(1, cols[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = cols[2];
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 104, 0, Math.PI * 2);
  ctx.stroke();
  // estrella
  ctx.fillStyle = cols[2];
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 30 : 70;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  return toTexture(c);
}

function ribbonTexture(a, b) {
  const [c, ctx] = makeCanvas(64, 256);
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, 64, 256);
  ctx.fillStyle = b;
  ctx.fillRect(22, 0, 20, 256);
  return toTexture(c);
}

function gamepad() {
  const g = new THREE.Group();
  const body = std(0x1f2f52, { roughness: 0.35, metalness: 0.1 });
  const ivory = std(0xf1ece2, { roughness: 0.4 });
  at(box(0.3, 0.07, 0.15, body, 0.035), 0, 0, 0, g);
  for (const s of [-1, 1]) {
    const grip = cap(0.048, 0.08, body, 6, 16);
    grip.rotation.x = Math.PI / 2 - 0.25;
    grip.rotation.z = s * 0.35;
    grip.position.set(s * 0.12, -0.012, 0.075);
    g.add(grip);
  }
  // cruceta
  at(box(0.055, 0.02, 0.017, ivory, 0.004), -0.085, 0.037, -0.01, g);
  at(box(0.017, 0.02, 0.055, ivory, 0.004), -0.085, 0.037, -0.01, g);
  // botones
  const cols = [0x5fc66b, 0xf2685f, 0x7ec4ff, 0xf5bf4f];
  [[0, -0.03], [0.03, 0], [0, 0.03], [-0.03, 0]].forEach(([dx, dz], i) => {
    at(cyl(0.012, 0.012, 0.016, std(cols[i], { emissive: cols[i], emissiveIntensity: 0.5 }), 16), 0.085 + dx, 0.04, -0.01 + dz, g);
  });
  for (const s of [-1, 1]) at(cyl(0.02, 0.022, 0.02, std(0x111318), 16), s * 0.04, 0.04, 0.035, g);
  const led = box(0.06, 0.006, 0.01, glow(0xff8a3d, 3));
  led.userData.noShadow = true;
  at(led, 0, 0.037, -0.07, g);
  return g;
}

export function createTrophyZone(scene, labelAnchors) {
  const zone = new THREE.Group();
  zone.position.x = X0;
  scene.add(zone);
  const walnut = new THREE.MeshStandardMaterial({ map: toTexture(parquetTexture({ base: '#6F4A30', rows: 4, size: 512, seed: 19 })), roughness: 0.45 });
  const black = std(0x17191e, { metalness: 0.5, roughness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xe8f0ff, transparent: true, opacity: 0.1, roughness: 0.03, metalness: 0.1, depthWrite: false });

  // ----- Banderines de campeón colgando del techo -----
  const banners = [];
  const bannerGroup = new THREE.Group();
  [1, 2, 3].forEach((n, i) => {
    const pivot = new THREE.Group();
    pivot.position.set(-1.25 + i * 1.25, 4.78, -3.12);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 1.24),
      new THREE.MeshStandardMaterial({ map: bannerTexture(n), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 })
    );
    m.position.y = -0.66;
    pivot.add(m);
    at(cyl(0.012, 0.012, 0.7, std(0xd8a842, { metalness: 0.9, roughness: 0.3 }), 8), 0, -0.04, 0, pivot).rotation.z = Math.PI / 2;
    bannerGroup.add(pivot);
    banners.push(pivot);
  });
  zone.add(bannerGroup);
  tagInteractive(bannerGroup, 'basketball_trophies');

  // ----- Vitrina -----
  const vit = new THREE.Group();
  {
    at(box(2.12, 0.6, 0.64, walnut, 0.02), 0, 0.3, 0, vit);
    at(box(2.16, 0.05, 0.66, black), 0, 0.025, 0, vit);
    const fabric = std(0x1f2f52, { roughness: 0.95 });
    at(box(2.06, 1.66, 0.03, fabric), 0, 1.43, -0.29, vit);
    at(box(2.12, 0.06, 0.64, walnut, 0.015), 0, 2.29, 0, vit);
    const led = box(1.9, 0.012, 0.03, glow(0xfff1dc, 3));
    led.userData.noShadow = true;
    at(led, 0, 2.25, 0.2, vit);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) at(box(0.025, 1.66, 0.025, black), sx * 1.045, 1.43, sz * 0.305, vit);
    const front = box(2.06, 1.64, 0.008, glassMat);
    front.renderOrder = 5;
    at(front, 0, 1.43, 0.31, vit);
    for (const s of [-1, 1]) {
      const side = box(0.008, 1.64, 0.6, glassMat);
      side.renderOrder = 5;
      at(side, s * 1.05, 1.43, 0, vit);
    }
    const shelf = box(2.0, 0.012, 0.52, glassMat);
    shelf.renderOrder = 5;
    at(shelf, 0, 1.5, 0, vit);
    // tres trofeos, uno por año, subiendo
    [0.82, 0.95, 1.08].forEach((s, i) => {
      const tr = basketballTrophy(i + 1, s);
      tr.position.set(-0.62 + i * 0.62, 0.6, 0.02);
      vit.add(tr);
    });
    // camiseta de capitán enmarcada
    const frame = box(0.7, 0.7, 0.035, black, 0.01);
    at(frame, 0, 1.92, -0.255, vit);
    // la camiseta brilla un poco por sí misma: antes la iluminaba la luz interior de la vitrina
    const jerseyMap = jerseyCanvas();
    const jersey = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: jerseyMap, roughness: 0.8, emissive: 0xffffff, emissiveMap: jerseyMap, emissiveIntensity: 0.45 }));
    jersey.position.set(0, 1.92, -0.235);
    vit.add(jersey);
    // brazalete de capitán sobre el estante
    const band = tor(0.06, 0.02, std(0xe0702e, { roughness: 0.6 }), 12, 32);
    band.scale.set(1, 1, 1.6);
    band.rotation.x = Math.PI / 2;
    at(band, -0.62, 1.53, 0.05, vit);
    const bandC = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.06), new THREE.MeshStandardMaterial({ map: (() => {
      const [c, ctx] = makeCanvas(64, 64);
      ctx.fillStyle = '#F6F1E6';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = '#1F2F52';
      ctx.font = `800 52px ${FONT_TITLE}`;
      ctx.textAlign = 'center';
      ctx.fillText('C', 32, 52);
      return toTexture(c);
    })() }));
    bandC.position.set(-0.62, 1.53, 0.152);
    vit.add(bandC);
    // balones en el estante
    const b1 = basketball(0.11);
    at(b1, 0.62, 1.617, 0.02, vit);
    at(tor(0.07, 0.012, black, 6, 24), 0.62, 1.512, 0.02, vit).rotation.x = Math.PI / 2;
    // luz interior de la vitrina (antes una luz puntual): charcos cálidos falsos
    const poolBase = lightPool(1.0, 0xfff0d8, 0.45);
    poolBase.rotation.x = -Math.PI / 2;
    poolBase.scale.set(2.0, 0.6, 1);
    poolBase.position.set(0, 0.603, 0);
    vit.add(poolBase);
    const poolBack = lightPool(1.0, 0xfff0d8, 0.32);
    poolBack.scale.set(2.0, 1.5, 1);
    poolBack.position.set(0, 1.55, -0.272);
    vit.add(poolBack);
  }
  vit.position.set(0, 0, -2.38);
  zone.add(vit);
  tagInteractive(vit, 'basketball_trophies');

  // ----- Balón de capitán flotando -----
  const ballGroup = new THREE.Group();
  let capBall;
  let halo;
  {
    const ivory = std(0xefe9dc, { roughness: 0.4 });
    at(cyl(0.2, 0.24, 0.9, ivory, 40), 0, 0.45, 0, ballGroup);
    at(tor(0.205, 0.012, std(0xd8a842, { metalness: 1, roughness: 0.25 }), 8, 48), 0, 0.88, 0, ballGroup).rotation.x = Math.PI / 2;
    const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), glow(0xffb36b, 1.4));
    glowDisc.rotation.x = -Math.PI / 2;
    glowDisc.position.y = 0.905;
    glowDisc.userData.noShadow = true;
    ballGroup.add(glowDisc);
    capBall = basketball(0.15);
    capBall.position.y = 1.32;
    ballGroup.add(capBall);
    halo = tor(0.26, 0.008, glow(0xffc070, 2.2), 8, 64);
    halo.position.y = 1.32;
    ballGroup.add(halo);
  }
  ballGroup.position.set(-1.6, 0, -0.95);
  zone.add(ballGroup);
  tagInteractive(ballGroup, 'basketball_trophies');

  // ----- Muro de medallas -----
  const medals = new THREE.Group();
  const medalMeshes = [];
  {
    const slat = new THREE.MeshStandardMaterial({ map: toTexture(slatsTexture({ base: '#8A6242', n: 10, size: 256, seed: 6 })), roughness: 0.6 });
    for (const s of [-1, 1]) at(box(0.06, 2.3, 0.06, black), s * 0.72, 1.15, 0, medals);
    at(box(1.5, 1.7, 0.05, slat, 0.01), 0, 1.45, 0, medals);
    // encabezado
    const [c, ctx] = makeCanvas(512, 96);
    ctx.fillStyle = '#FAF9F5';
    rrect(ctx, 0, 0, 512, 96, 14);
    ctx.fill();
    ctx.fillStyle = '#141413';
    ctx.textAlign = 'center';
    ctx.font = `800 40px ${FONT_TITLE}`;
    ctx.fillText('MEDALLAS', 256, 50);
    ctx.fillStyle = '#B5531B';
    ctx.font = `700 22px ${FONT_TECH}`;
    ctx.fillText('DISCIPLINA · ORDEN', 256, 82);
    const head = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.146), new THREE.MeshStandardMaterial({ map: toTexture(c), roughness: 0.7 }));
    head.position.set(0, 2.15, 0.028);
    medals.add(head);
    const kinds = ['gold', 'gold', 'gold', 'gold', 'silver', 'gold', 'bronze', 'gold', 'silver'];
    const ribbons = [['#1F2F52', '#E0702E'], ['#E0702E', '#F6F1E6'], ['#2B4C86', '#D8A842']];
    const faces = {};
    kinds.forEach((k, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = -0.46 + col * 0.46;
      const y = 1.86 - row * 0.5;
      const rb = ribbons[(col + row) % 3];
      const rMat = new THREE.MeshStandardMaterial({ map: ribbonTexture(rb[0], rb[1]), roughness: 0.8, side: THREE.DoubleSide });
      for (const s of [-1, 1]) {
        const r = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.22), rMat);
        r.position.set(x + s * 0.032, y - 0.1, 0.035);
        r.rotation.z = s * 0.28;
        medals.add(r);
      }
      at(cyl(0.008, 0.008, 0.03, std(0xd8a842, { metalness: 1 }), 8), x, y, 0.04, medals).rotation.x = Math.PI / 2;
      faces[k] = faces[k] || new THREE.MeshStandardMaterial({ map: medalFaceTexture(k), metalness: 0.85, roughness: 0.3, envMapIntensity: 1.5 });
      const rim = std(k === 'gold' ? 0xc9932e : k === 'silver' ? 0xaeb5bf : 0xa8653a, { metalness: 1, roughness: 0.3 });
      const medalGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.014, 16);
      const medal = new THREE.Mesh(medalGeo, groupByMaterial(medalGeo, [rim, faces[k], rim]));
      medal.rotation.x = Math.PI / 2;
      medal.position.set(x, y - 0.25, 0.045);
      medals.add(medal);
      medalMeshes.push({ m: medal, ph: i * 0.7 });
    });
  }
  medals.position.set(-3.0, 0, -2.6);
  zone.add(medals);
  tagInteractive(medals, 'medals_wall');

  // ----- Trofeo de videojuegos -----
  const gamer = new THREE.Group();
  let pad;
  let rgbRing;
  {
    const plinth = cyl(0.34, 0.38, 0.86, std(0x15171c, { metalness: 0.4, roughness: 0.25 }), 48);
    plinth.position.y = 0.43;
    gamer.add(plinth);
    rgbRing = tor(0.345, 0.012, glow(0x7ec4ff, 2.6), 8, 64);
    rgbRing.rotation.x = Math.PI / 2;
    rgbRing.position.y = 0.84;
    rgbRing.userData.noShadow = true;
    gamer.add(rgbRing);
    const chrome = new THREE.MeshStandardMaterial({ color: 0x2a2e38, metalness: 1, roughness: 0.18, envMapIntensity: 1.6 });
    at(box(0.22, 0.08, 0.22, black, 0.01), 0, 0.9, 0, gamer);
    const profile = [
      [0, 0], [0.045, 0], [0.04, 0.02], [0.018, 0.05], [0.015, 0.14], [0.04, 0.17], [0.11, 0.25], [0.13, 0.36], [0.12, 0.36], [0.1, 0.27]
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), chrome);
    cup.position.y = 0.94;
    gamer.add(cup);
    const lip = tor(0.126, 0.007, glow(0x58f03a, 2.6), 8, 48);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = 1.3;
    gamer.add(lip);
    pad = gamepad();
    pad.position.y = 1.62;
    gamer.add(pad);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.3, 0.1),
      new THREE.MeshStandardMaterial({ map: plaqueTexture('GAMER', 'NIVEL PRO'), metalness: 0.6, roughness: 0.35 })
    );
    plaque.position.set(0, 0.62, 0.37);
    plaque.rotation.x = -0.05;
    gamer.add(plaque);
    const pool = lightPool(0.75, 0x7ec4ff, 0.2);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.004, 0.1);
    gamer.add(pool);
  }
  gamer.position.set(2.85, 0, -1.7);
  gamer.scale.setScalar(1.2);
  zone.add(gamer);
  tagInteractive(gamer, 'gaming_trophy');

  labelAnchors.push(
    { itemId: 'basketball_trophies', pos: new THREE.Vector3(X0, 2.62, -2.3) },
    { itemId: 'gaming_trophy', pos: new THREE.Vector3(X0 + 2.85, 2.35, -1.7) },
    { itemId: 'medals_wall', pos: new THREE.Vector3(X0 - 3.0, 2.55, -2.6) }
  );

  return {
    group: zone,
    update(t) {
      banners.forEach((b, i) => (b.rotation.z = Math.sin(t * 0.7 + i) * 0.025));
      capBall.rotation.y = t * 0.8;
      capBall.rotation.x = Math.sin(t * 0.5) * 0.2;
      capBall.position.y = 1.32 + Math.sin(t * 1.6) * 0.04;
      halo.position.y = capBall.position.y;
      halo.rotation.x = Math.PI / 2 + Math.sin(t * 0.9) * 0.25;
      halo.rotation.y = t * 0.6;
      pad.rotation.y = Math.sin(t * 0.8) * 0.6;
      pad.rotation.x = 0.35 + Math.sin(t * 1.1) * 0.08;
      pad.position.y = 1.62 + Math.sin(t * 1.7) * 0.035;
      rgbRing.material.emissive.setHSL((t * 0.1) % 1, 0.85, 0.55);
      medalMeshes.forEach(({ m, ph }) => (m.rotation.z = Math.sin(t * 1.2 + ph) * 0.05));
    }
  };
}
