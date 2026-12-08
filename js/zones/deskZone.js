import * as THREE from 'three';

function tagInteractive(obj, itemId) {
  obj.traverse((child) => {
    if (child.isMesh) child.userData.itemId = itemId;
  });
}

function createCodeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const lines = [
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

  let offset = 0;
  function draw() {
    ctx.fillStyle = '#091128';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#13224a';
    ctx.fillRect(0, 0, canvas.width, 28);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(16, 14, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(34, 14, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.beginPath(); ctx.arc(52, 14, 5, 0, Math.PI * 2); ctx.fill();

    ctx.font = '15px monospace';
    for (let i = 0; i < lines.length; i++) {
      const y = 52 + ((i * 20 + offset) % 210);
      ctx.fillStyle = i % 3 === 0 ? '#52e5ff' : i % 3 === 1 ? '#a855f7' : '#34d399';
      ctx.fillText(lines[i], 18, y);
    }
    offset += 0.4;
  }

  draw();
  const texture = new THREE.CanvasTexture(canvas);
  return { texture, draw };
}

function createMonsterCanTexture(accentColor = '#39ff14') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0b0b0e';
  ctx.fillRect(0, 0, 256, 256);

  // Top/bottom metallic rim bands
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 12, 256, 12);
  ctx.fillRect(0, 232, 256, 10);

  // Stylized Monster claw "M"
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  [98, 128, 158].forEach((x, idx) => {
    ctx.beginPath();
    ctx.moveTo(x - 6, 70 + idx * 4);
    ctx.lineTo(x, 125);
    ctx.lineTo(x + 4, 178 - idx * 4);
    ctx.stroke();
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MONSTER', 128, 212);

  return new THREE.CanvasTexture(canvas);
}

function createMonsterCan(accentColor = '#39ff14') {
  const canGroup = new THREE.Group();
  const bodyTex = createMonsterCanTexture(accentColor);
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.22, 20),
    new THREE.MeshStandardMaterial({ map: bodyTex, metalness: 0.65, roughness: 0.25 })
  );
  body.position.y = 0.11;
  canGroup.add(body);

  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.055, 0.02, 20),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 })
  );
  lid.position.y = 0.225;
  canGroup.add(lid);
  return canGroup;
}

function createLolabumAlbumTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Atmospheric window-style indie album art for Lolabúm - Ventana
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#1e3a8a');
  grad.addColorStop(0.55, '#312e81');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Stylized window frame
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 38, 172, 148);
  ctx.beginPath();
  ctx.moveTo(128, 38);
  ctx.lineTo(128, 186);
  ctx.moveTo(42, 112);
  ctx.lineTo(214, 112);
  ctx.stroke();

  // Rain drops inside window
  ctx.fillStyle = '#bae6fd';
  for (let i = 0; i < 16; i++) {
    ctx.fillRect(54 + (i * 23) % 150, 48 + (i * 37) % 125, 3, 10);
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOLABÚM', 128, 218);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '16px sans-serif';
  ctx.fillText('VENTANA', 128, 240);

  return new THREE.CanvasTexture(canvas);
}

export function createDeskZone(scene, labelAnchors) {
  const zone = new THREE.Group();
  zone.position.set(0, 0, 0);

  // Zone Platform Glow
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.4, 0.12, 40),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.35 })
  );
  pad.position.set(0, 0.06, 0.2);
  zone.add(pad);

  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(4.15, 4.28, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(0, 0.13, 0.2);
  zone.add(padRing);

  // 1. Futuristic Desk
  const deskGroup = new THREE.Group();
  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.12, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.28 })
  );
  deskTop.position.set(0, 0.95, 0);
  deskGroup.add(deskTop);

  const deskNeon = new THREE.Mesh(
    new THREE.BoxGeometry(4.44, 0.04, 1.88),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  deskNeon.position.set(0, 0.91, 0);
  deskGroup.add(deskNeon);

  [-1.95, 1.95].forEach((lx) => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.9, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
    );
    leg.position.set(lx, 0.45, 0);
    deskGroup.add(leg);
  });
  zone.add(deskGroup);

  // 2. Gaming Chair & Stylized Programmer Avatar ("Yo programando")
  const avatarGroup = new THREE.Group();
  avatarGroup.position.set(0, 0.12, 1.05);

  const chairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.35 });

  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.08, 20), chairMat);
  chairBase.position.y = 0.06;
  avatarGroup.add(chairBase);

  const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 12), chairMat);
  chairStem.position.y = 0.28;
  avatarGroup.add(chairStem);

  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.62), chairMat);
  chairSeat.position.y = 0.52;
  avatarGroup.add(chairSeat);

  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.1), chairMat);
  chairBack.position.set(0, 1.02, 0.28);
  avatarGroup.add(chairBack);

  const chairStripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.12), accentMat);
  chairStripe.position.set(0, 1.02, 0.28);
  avatarGroup.add(chairStripe);

  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.55 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.7 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.28), hoodieMat);
  torso.position.set(0, 0.88, 0.02);
  avatarGroup.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), skinMat);
  head.position.set(0, 1.35, 0.0);
  avatarGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 1.38, 0.02);
  avatarGroup.add(hair);

  const hpBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.025, 10, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.4 })
  );
  hpBand.position.set(0, 1.36, 0);
  avatarGroup.add(hpBand);

  [-0.21, 0.21].forEach((hx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), accentMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(hx, 1.34, 0);
    avatarGroup.add(cup);
  });

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.48), hoodieMat);
  leftArm.position.set(-0.26, 0.96, -0.25);
  avatarGroup.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.48), hoodieMat);
  rightArm.position.set(0.26, 0.96, -0.25);
  avatarGroup.add(rightArm);

  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.03, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x22d3ee, emissiveIntensity: 0.45 })
  );
  keyboard.position.set(0, 1.03, 0.35);
  zone.add(keyboard);

  tagInteractive(avatarGroup, 'programmer');
  zone.add(avatarGroup);
  labelAnchors.push({ itemId: 'programmer', text: '💻 Yo Programando', pos: new THREE.Vector3(0, 2.25, 0.9) });

  // 3. Dual Curved Monitors
  const codeTex = createCodeTexture();
  const screenMat = new THREE.MeshBasicMaterial({ map: codeTex.texture });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 });

  const monitorGroup = new THREE.Group();
  [-0.58, 0.58].forEach((mx, idx) => {
    const mStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.08), frameMat);
    mStand.position.set(mx, 1.18, -0.45);
    monitorGroup.add(mStand);

    const mPanel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.62, 0.04), frameMat);
    mPanel.position.set(mx, 1.48, -0.4);
    mPanel.rotation.y = idx === 0 ? 0.18 : -0.18;
    monitorGroup.add(mPanel);

    const mScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.54), screenMat);
    mScreen.position.set(mx, 1.48, -0.375);
    mScreen.rotation.y = idx === 0 ? 0.18 : -0.18;
    monitorGroup.add(mScreen);
  });
  tagInteractive(monitorGroup, 'programmer');
  zone.add(monitorGroup);

  // 4. PC Gamer RGB + Laptop
  const pcGroup = new THREE.Group();
  pcGroup.position.set(1.65, 1.01, -0.2);

  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.68, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.25 })
  );
  tower.position.y = 0.34;
  pcGroup.add(tower);

  const glassSide = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.58),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
  );
  glassSide.rotation.y = Math.PI / 2;
  glassSide.position.set(-0.215, 0.34, 0);
  pcGroup.add(glassSide);

  const rgbFans = [];
  [0.18, 0.36, 0.54].forEach((fy, i) => {
    const fan = new THREE.Mesh(
      new THREE.TorusGeometry(0.065, 0.015, 8, 16),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x52e5ff : 0xf43f5e })
    );
    fan.position.set(0, fy, 0.285);
    pcGroup.add(fan);
    rgbFans.push(fan);
  });

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-3.0, 0.01, 0.35);
  laptopGroup.rotation.y = 0.38;

  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.025, 0.36), frameMat);
  laptopGroup.add(lapBase);

  const lapScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.34, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.45 })
  );
  lapScreen.position.set(0, 0.17, -0.17);
  lapScreen.rotation.x = -0.22;
  laptopGroup.add(lapScreen);

  pcGroup.add(laptopGroup);
  tagInteractive(pcGroup, 'gamer_pc');
  zone.add(pcGroup);
  labelAnchors.push({ itemId: 'gamer_pc', text: '🖥️ PC Gamer + Laptop', pos: new THREE.Vector3(1.65, 1.9, -0.2) });

  // 5. Monster Energy Cans on Desk & Shelf!
  const monsterGroup = new THREE.Group();
  const can1 = createMonsterCan('#39ff14'); // Classic Green Monster
  can1.position.set(0.95, 1.01, 0.38);
  monsterGroup.add(can1);

  const can2 = createMonsterCan('#38bdf8'); // Ultra Blue Monster
  can2.position.set(1.12, 1.01, 0.28);
  monsterGroup.add(can2);

  const can3 = createMonsterCan('#39ff14');
  can3.position.set(-0.92, 1.01, 0.42);
  monsterGroup.add(can3);

  tagInteractive(monsterGroup, 'monster_cans');
  zone.add(monsterGroup);
  labelAnchors.push({ itemId: 'monster_cans', text: '⚡ Latas Monster', pos: new THREE.Vector3(1.05, 1.38, 0.35) });

  // 6. Organized LEGO Display Shelf with Basketball LEGO Figure!
  const legoGroup = new THREE.Group();
  legoGroup.position.set(-2.75, 0, -0.8);

  const shelfBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.5, 0.58),
    new THREE.MeshStandardMaterial({ color: 0x253559, metalness: 0.55, roughness: 0.3 })
  );
  shelfBase.position.y = 0.75;
  legoGroup.add(shelfBase);

  // Colorful LEGO bricks stacked neatly
  const legoColors = [0xef4444, 0xfbbf24, 0x3b82f6, 0x22c55e, 0xa855f7];
  legoColors.forEach((col, i) => {
    const brick = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, 0.16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
    );
    brick.position.set(-0.32 + (i % 2) * 0.28, 1.57 + Math.floor(i / 2) * 0.15, 0.08);
    legoGroup.add(brick);

    [-0.06, 0.06].forEach((sx) => {
      const stud = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
      );
      stud.position.set(brick.position.x + sx, brick.position.y + 0.08, brick.position.z);
      legoGroup.add(stud);
    });
  });

  // Basketball LEGO Minifigure!
  const bballLego = new THREE.Group();
  bballLego.position.set(0.3, 1.5, 0.05);

  const legoLegs = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.16, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 }) // Blue shorts
  );
  legoLegs.position.y = 0.08;
  bballLego.add(legoLegs);

  const legoJersey = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 0.13),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 }) // Orange basketball jersey
  );
  legoJersey.position.y = 0.27;
  bballLego.add(legoJersey);

  const jerseyStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.12, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  jerseyStripe.position.y = 0.27;
  bballLego.add(jerseyStripe);

  const legoHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
  );
  legoHead.position.y = 0.45;
  bballLego.add(legoHead);

  const legoStud = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.03, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
  );
  legoStud.position.y = 0.53;
  bballLego.add(legoStud);

  // Mini LEGO Basketball in hand
  const miniBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4 })
  );
  miniBall.position.set(0.16, 0.28, 0.06);
  bballLego.add(miniBall);

  legoGroup.add(bballLego);
  tagInteractive(legoGroup, 'lego_collection');
  zone.add(legoGroup);
  labelAnchors.push({ itemId: 'lego_collection', text: '🧱 LEGO Básquet', pos: new THREE.Vector3(-2.75, 2.2, -0.8) });

  // 7. Lolabúm "Ventana" Vinyl + Rick & Morty Portal + Game of Thrones Dragon Egg (Right Side)
  const sideGroup = new THREE.Group();
  sideGroup.position.set(2.9, 0, -0.8);

  const sidePedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.54, 1.15, 24),
    new THREE.MeshStandardMaterial({ color: 0x253559, metalness: 0.65, roughness: 0.28 })
  );
  sidePedestal.position.y = 0.575;
  sideGroup.add(sidePedestal);

  // Lolabúm - Ventana Album Cover + Vinyl Disc
  const albumGroup = new THREE.Group();
  albumGroup.position.set(-0.22, 1.48, 0.12);
  albumGroup.rotation.y = -0.25;

  const albumTex = createLolabumAlbumTexture();
  const albumCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.55, 0.03),
    new THREE.MeshStandardMaterial({ map: albumTex, roughness: 0.4 })
  );
  albumGroup.add(albumCover);

  const vinyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.015, 32),
    new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.5, roughness: 0.2 })
  );
  vinyl.rotation.x = Math.PI / 2;
  vinyl.position.set(0.2, 0, -0.02);
  albumGroup.add(vinyl);

  tagInteractive(albumGroup, 'lolabum_album');
  sideGroup.add(albumGroup);

  // Rick & Morty Green Portal Ring
  const portal = new THREE.Mesh(
    new THREE.TorusGeometry(0.25, 0.04, 14, 36),
    new THREE.MeshBasicMaterial({ color: 0x4ade80 })
  );
  portal.position.set(0.28, 1.55, -0.12);
  sideGroup.add(portal);

  const portalCore = new THREE.Mesh(
    new THREE.CircleGeometry(0.21, 28),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  portalCore.position.set(0.28, 1.55, -0.12);
  sideGroup.add(portalCore);

  // Game of Thrones Golden Dragon Egg
  const dragonEgg = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.25, emissive: 0x78350f, emissiveIntensity: 0.4 })
  );
  dragonEgg.scale.set(1, 1.35, 1);
  dragonEgg.position.set(0.24, 1.28, 0.22);
  sideGroup.add(dragonEgg);

  tagInteractive(portal, 'series_easter_egg');
  tagInteractive(portalCore, 'series_easter_egg');
  tagInteractive(dragonEgg, 'series_easter_egg');

  zone.add(sideGroup);
  labelAnchors.push({ itemId: 'lolabum_album', text: '💿 Lolabúm - Ventana', pos: new THREE.Vector3(2.35, 1.48, -0.45) });
  labelAnchors.push({ itemId: 'series_easter_egg', text: '🎬 GoT & Rick y Morty', pos: new THREE.Vector3(3.35, 2.28, -0.95) });

  scene.add(zone);

  return {
    update(t) {
      codeTex.draw();
      codeTex.texture.needsUpdate = true;

      leftArm.position.y = 0.96 + Math.sin(t * 10) * 0.02;
      rightArm.position.y = 0.96 + Math.cos(t * 10) * 0.02;
      head.rotation.y = Math.sin(t * 0.9) * 0.08;

      rgbFans.forEach((fan, idx) => {
        fan.rotation.z = t * (4 + idx);
      });

      portal.rotation.z = t * 1.5;
      portalCore.rotation.z = -t * 2;
      vinyl.rotation.y = t * 1.2;
    }
  };
}
