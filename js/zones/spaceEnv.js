import * as THREE from 'three';

export function createSpaceEnvironment(scene) {
  const group = new THREE.Group();

  // Brighter night-sky indigo background + soft atmospheric fog so details pop
  scene.background = new THREE.Color(0x0b1630);
  scene.fog = new THREE.FogExp2(0x0b1630, 0.009);

  // 1. Stadium Night Sky Stars (subtle)
  const starCount = 1200;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.3) * 140;
    starPos[i * 3 + 1] = 8 + Math.random() * 45;
    starPos[i * 3 + 2] = -15 - Math.random() * 65;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.12, transparent: true, opacity: 0.65 })
  );
  group.add(stars);

  // 2. Outdoor Basketball Stadium visible behind the panoramic glass (z = -16)
  const stadiumGroup = new THREE.Group();
  stadiumGroup.position.set(18, -1.2, -16);

  // Illuminated Basketball Court Surface
  const court = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.3, 18),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45, metalness: 0.15 })
  );
  stadiumGroup.add(court);

  // Court Border & Center Circle Lines
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.55, 48), lineMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.y = 0.16;
  stadiumGroup.add(centerCircle);

  const midLine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 17.6), lineMat);
  midLine.rotation.x = -Math.PI / 2;
  midLine.position.y = 0.16;
  stadiumGroup.add(midLine);

  // Two Basketball Hoops on the Stadium Court
  [-15, 15].forEach((hx) => {
    const dir = hx < 0 ? 1 : -1;
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 5.2, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
    );
    pole.position.set(hx, 2.6, 0);
    stadiumGroup.add(pole);

    const backboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.5, 2.4),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55, roughness: 0.1 })
    );
    backboard.position.set(hx + dir * 0.9, 4.6, 0);
    stadiumGroup.add(backboard);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.04, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, emissiveIntensity: 0.4 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(hx + dir * 1.35, 4.2, 0);
    stadiumGroup.add(rim);
  });

  // Stadium Bleachers / Stands in the background
  const standMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  for (let tier = 0; tier < 4; tier++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(42, 1.1, 2.2), standMat);
    step.position.set(0, 0.6 + tier * 1.1, -10.5 - tier * 2.0);
    stadiumGroup.add(step);
  }

  // Stadium Floodlight Towers (give real-world logic to the bright lighting!)
  [-18, 0, 18].forEach((tx) => {
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 12, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 })
    );
    tower.position.set(tx, 6, -15);
    stadiumGroup.add(tower);

    const lampPanel = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.0, 0.3),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    lampPanel.position.set(tx, 12.1, -14.6);
    stadiumGroup.add(lampPanel);
  });

  group.add(stadiumGroup);

  // 3. Indoor Studio / Clubhouse Floor (x: -8 to 44) - lighter sleek slate so details are clear
  const deckLength = 54;
  const deckCenterX = 18;

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(deckLength, 0.3, 10.5),
    new THREE.MeshStandardMaterial({ color: 0x172542, metalness: 0.45, roughness: 0.35 })
  );
  floor.position.set(deckCenterX, -0.15, 0.5);
  group.add(floor);

  const grid = new THREE.GridHelper(54, 54, 0x38bdf8, 0x1e3a5f);
  grid.position.set(deckCenterX, 0.01, 0.5);
  grid.scale.z = 10.5 / 54;
  group.add(grid);

  // Glowing horizontal guide rails
  const railGeo = new THREE.BoxGeometry(deckLength - 2, 0.05, 0.08);
  const frontRail = new THREE.Mesh(railGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  frontRail.position.set(deckCenterX, 0.03, 4.4);
  group.add(frontRail);

  const backRail = new THREE.Mesh(railGeo, new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  backRail.position.set(deckCenterX, 0.03, -3.4);
  group.add(backRail);

  // 4. Panoramic Glass Window Frame overlooking the Rainy Stadium
  const archXs = [-5, 6, 18, 30, 41];
  const archMat = new THREE.MeshStandardMaterial({ color: 0x253559, metalness: 0.7, roughness: 0.3 });
  const trimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  archXs.forEach((ax) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.4, 0.45), archMat);
    pillar.position.set(ax, 2.7, -3.8);
    group.add(pillar);

    const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.8, 0.08), trimMat);
    lightStrip.position.set(ax, 2.7, -3.55);
    group.add(lightStrip);
  });

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(deckLength, 0.35, 0.5), archMat);
  topBeam.position.set(deckCenterX, 5.3, -3.8);
  group.add(topBeam);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(deckLength, 5.2),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.07,
      roughness: 0.08,
      side: THREE.DoubleSide
    })
  );
  glass.position.set(deckCenterX, 2.65, -3.78);
  group.add(glass);

  // 5. Realistic Rain Particle System outside the glass (ON by default!)
  const rainCount = 1400;
  const rainGeo = new THREE.BufferGeometry();
  const rainPositions = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = -8 + Math.random() * 54;
    rainPositions[i * 3 + 1] = Math.random() * 12;
    rainPositions[i * 3 + 2] = -4.2 - Math.random() * 18;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));

  const rainParticles = new THREE.Points(
    rainGeo,
    new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.08,
      transparent: true,
      opacity: 0.78
    })
  );
  rainParticles.visible = true;
  group.add(rainParticles);

  scene.add(group);

  return {
    rainParticles,
    update(t, dt) {
      stars.rotation.y = Math.sin(t * 0.01) * 0.015;

      if (rainParticles.visible) {
        const pos = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          pos[i * 3 + 1] -= dt * 10.5;
          pos[i * 3] -= dt * 1.1; // Slight wind slant
          if (pos[i * 3 + 1] < -1.0) {
            pos[i * 3 + 1] = 11.5;
            pos[i * 3] = -8 + Math.random() * 54;
          }
        }
        rainGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
