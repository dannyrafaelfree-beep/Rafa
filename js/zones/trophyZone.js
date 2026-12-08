import * as THREE from 'three';

function tagInteractive(obj, itemId) {
  obj.traverse((child) => {
    if (child.isMesh) child.userData.itemId = itemId;
  });
}

function createTrophyMesh(goldMat, darkMat, scale = 1) {
  const tGroup = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 16), darkMat);
  base.position.y = 0.08;
  tGroup.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.24, 16), goldMat);
  stem.position.y = 0.28;
  tGroup.add(stem);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.11, 0.34, 24), goldMat);
  cup.position.y = 0.56;
  tGroup.add(cup);

  [-0.24, 0.24].forEach((hx) => {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 16), goldMat);
    handle.position.set(hx, 0.58, 0);
    tGroup.add(handle);
  });

  tGroup.scale.setScalar(scale);
  return tGroup;
}

function createGamepadMesh() {
  const gp = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.45,
    metalness: 0.65,
    roughness: 0.2
  });
  const btnMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // Center bridge
  const center = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.12), bodyMat);
  gp.add(center);

  // Left & Right grips
  [-0.24, 0.24].forEach((gx, idx) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.3, 14), bodyMat);
    grip.position.set(gx, -0.09, 0);
    grip.rotation.z = idx === 0 ? 0.32 : -0.32;
    gp.add(grip);
  });

  // D-pad & Action buttons
  const dpad = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.04), btnMat);
  dpad.position.set(-0.14, 0.02, 0.065);
  gp.add(dpad);

  [
    [0.14, 0.06],
    [0.19, 0.01],
    [0.14, -0.04],
    [0.09, 0.01]
  ].forEach(([bx, by]) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12), btnMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(bx, by, 0.065);
    gp.add(btn);
  });

  return gp;
}

export function createTrophyZone(scene, labelAnchors) {
  const zone = new THREE.Group();
  zone.position.set(12, 0, 0);

  // Platform
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.4, 0.12, 40),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.35 })
  );
  pad.position.set(0, 0.06, 0.2);
  zone.add(pad);

  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(4.15, 4.28, 64),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(0, 0.13, 0.2);
  zone.add(padRing);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.88,
    roughness: 0.18,
    emissive: 0x78350f,
    emissiveIntensity: 0.25
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });

  // 1. Basketball Trophies (3 Consecutive Years) - Left & Center
  const trophiesGroup = new THREE.Group();
  const xOffsets = [-2.05, -0.95, 0.15];
  const heights = [0.9, 1.25, 0.9];

  xOffsets.forEach((tx, idx) => {
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, heights[idx], 0.72),
      new THREE.MeshStandardMaterial({ color: 0x253559, metalness: 0.65, roughness: 0.25 })
    );
    ped.position.set(tx, heights[idx] / 2 + 0.12, 0.3);
    trophiesGroup.add(ped);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.05, 0.76),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    trim.position.set(tx, heights[idx] + 0.12, 0.3);
    trophiesGroup.add(trim);

    const trophy = createTrophyMesh(goldMat, darkMat, idx === 1 ? 1.2 : 0.95);
    trophy.position.set(tx, heights[idx] + 0.15, 0.3);
    trophiesGroup.add(trophy);
  });

  // Floating Captain's Basketball
  const ballGroup = new THREE.Group();
  ballGroup.position.set(-0.95, 2.55, 0.3);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5, metalness: 0.1 })
  );
  ballGroup.add(ball);

  [0, Math.PI / 2].forEach((rot) => {
    const seam = new THREE.Mesh(
      new THREE.TorusGeometry(0.352, 0.012, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0x111827 })
    );
    seam.rotation.y = rot;
    ballGroup.add(seam);
  });

  const captainHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.018, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  captainHalo.rotation.x = Math.PI / 2.4;
  ballGroup.add(captainHalo);

  trophiesGroup.add(ballGroup);
  tagInteractive(trophiesGroup, 'basketball_trophies');
  zone.add(trophiesGroup);
  labelAnchors.push({ itemId: 'basketball_trophies', text: '🏀 Trofeos Básquet (x3)', pos: new THREE.Vector3(11.05, 3.2, 0.3) });

  // 2. Gaming / Videojuegos Trophy Showcase - Right Side
  const gamingGroup = new THREE.Group();
  gamingGroup.position.set(1.95, 0.12, 0.35);

  const gPed = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.1, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x253559, metalness: 0.7, roughness: 0.25 })
  );
  gPed.position.y = 0.55;
  gamingGroup.add(gPed);

  const gTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.05, 0.98),
    new THREE.MeshBasicMaterial({ color: 0xa855f7 })
  );
  gTrim.position.y = 1.1;
  gamingGroup.add(gTrim);

  // Trophy cup + floating 3D Gamepad above it
  const gTrophy = createTrophyMesh(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.2, emissive: 0x0284c7, emissiveIntensity: 0.3 }),
    darkMat,
    1.05
  );
  gTrophy.position.y = 1.12;
  gamingGroup.add(gTrophy);

  const gamepad = createGamepadMesh();
  gamepad.position.set(0, 2.25, 0);
  gamingGroup.add(gamepad);

  const gHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.018, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  gHalo.rotation.x = Math.PI / 2.3;
  gHalo.position.set(0, 2.25, 0);
  gamingGroup.add(gHalo);

  tagInteractive(gamingGroup, 'gaming_trophy');
  zone.add(gamingGroup);
  labelAnchors.push({ itemId: 'gaming_trophy', text: '🎮 Trofeo Videojuegos', pos: new THREE.Vector3(13.95, 2.9, 0.35) });

  // 3. Organized Wall of Medals (Back Showcase)
  const medalsGroup = new THREE.Group();
  medalsGroup.position.set(0, 0.12, -1.85);

  const wallFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 2.4, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x162244, metalness: 0.7, roughness: 0.28 })
  );
  wallFrame.position.y = 1.3;
  medalsGroup.add(wallFrame);

  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6 });

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const mx = -1.4 + col * 0.7;
      const my = 1.9 - row * 0.8;

      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.04), ribbonMat);
      ribbon.position.set(mx, my + 0.18, 0.12);
      medalsGroup.add(ribbon);

      const medal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.04, 24),
        row === 0 ? goldMat : silverMat
      );
      medal.rotation.x = Math.PI / 2;
      medal.position.set(mx, my, 0.13);
      medalsGroup.add(medal);
    }
  }

  tagInteractive(medalsGroup, 'medals_wall');
  zone.add(medalsGroup);
  labelAnchors.push({ itemId: 'medals_wall', text: '🥇 Muro de Medallas', pos: new THREE.Vector3(12, 2.75, -1.75) });

  scene.add(zone);

  return {
    update(t) {
      ball.rotation.y = t * 0.9;
      ball.rotation.x = Math.sin(t * 0.7) * 0.2;
      ballGroup.position.y = 2.55 + Math.sin(t * 2) * 0.08;
      captainHalo.rotation.z = t * 0.8;

      gamepad.rotation.y = Math.sin(t * 1.1) * 0.45;
      gamepad.position.y = 2.25 + Math.cos(t * 2.1) * 0.07;
      gHalo.rotation.z = -t * 0.9;
    }
  };
}
