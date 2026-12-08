import * as THREE from 'three';

function tagInteractive(obj, itemId) {
  obj.traverse((child) => {
    if (child.isMesh) child.userData.itemId = itemId;
  });
}

function createSkillCardTexture(title, subtitle, colorHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(0, 0, 256, 112);

  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 104);

  ctx.fillStyle = colorHex;
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 46);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px sans-serif';
  ctx.fillText(subtitle, 128, 78);

  return new THREE.CanvasTexture(canvas);
}

function createLionEmblem() {
  const lionGroup = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.78,
    roughness: 0.22,
    emissive: 0x92400e,
    emissiveIntensity: 0.35
  });
  const maneMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.65,
    roughness: 0.3,
    emissive: 0x78350f,
    emissiveIntensity: 0.3
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // Outer Shield / Crest Ring
  const shield = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 0.14, 6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 })
  );
  shield.rotation.x = Math.PI / 2;
  lionGroup.add(shield);

  const shieldRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.045, 10, 6),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  lionGroup.add(shieldRim);

  // Sculpted Geometric Lion Mane (12 radial spikes)
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), maneMat);
    spike.position.set(Math.cos(angle) * 0.56, Math.sin(angle) * 0.56, 0.12);
    spike.rotation.z = angle - Math.PI / 2;
    lionGroup.add(spike);
  }

  // Lion Face / Head
  const face = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), goldMat);
  face.scale.set(1.0, 1.12, 0.65);
  face.position.set(0, 0, 0.18);
  lionGroup.add(face);

  // Ears
  [-0.28, 0.28].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 4), goldMat);
    ear.position.set(ex, 0.42, 0.2);
    lionGroup.add(ear);
  });

  // Glowing Cyan Eyes
  [-0.14, 0.14].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.05), eyeMat);
    eye.position.set(ex, 0.1, 0.44);
    eye.rotation.z = ex < 0 ? -0.2 : 0.2;
    lionGroup.add(eye);
  });

  // Snout / Nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 3), maneMat);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.z = Math.PI;
  nose.position.set(0, -0.06, 0.46);
  lionGroup.add(nose);

  return lionGroup;
}

export function createSkillsZone(scene, labelAnchors) {
  const zone = new THREE.Group();
  zone.position.set(24, 0, 0);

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

  // 1. Central 3D Lion Emblem + Skill Cards Around It
  const coreGroup = new THREE.Group();
  coreGroup.position.set(-0.2, 1.85, 0);

  const lionEmblem = createLionEmblem();
  coreGroup.add(lionEmblem);

  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.02, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  orbitRing.rotation.x = Math.PI / 2.6;
  coreGroup.add(orbitRing);

  // 4 Floating Skill Cards around the Lion Emblem
  const skillsData = [
    { title: '💻 Programación', sub: 'Código & Proyectos', col: '#38bdf8', pos: [-1.85, 0.75, 0.35] },
    { title: '🏀 Básquet', sub: 'Capitán Tricampeón', col: '#f97316', pos: [1.85, 0.75, 0.35] },
    { title: '🎮 Videojuegos', sub: 'Estrategia & Nivel Pro', col: '#a855f7', pos: [-1.75, -0.75, 0.55] },
    { title: '🦁 Disciplina', sub: 'Orden & Cumplimiento', col: '#fbbf24', pos: [1.75, -0.75, 0.55] }
  ];

  const skillCards = skillsData.map((sk) => {
    const tex = createSkillCardTexture(sk.title, sk.sub, sk.col);
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(1.28, 0.56),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    card.position.set(sk.pos[0], sk.pos[1], sk.pos[2]);
    card.userData.baseY = sk.pos[1];
    coreGroup.add(card);
    return card;
  });

  tagInteractive(coreGroup, 'skills_core');
  zone.add(coreGroup);
  labelAnchors.push({ itemId: 'skills_core', text: '🦁 Núcleo León & Habilidades', pos: new THREE.Vector3(23.8, 3.15, 0) });

  // 2. Music & Focus 3D Equalizer Station (Lolabúm - Ventana)
  const eqGroup = new THREE.Group();
  eqGroup.position.set(2.75, 0.12, 0.7);

  const eqBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.25, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x253559, metalness: 0.7, roughness: 0.28 })
  );
  eqBase.position.y = 0.125;
  eqGroup.add(eqBase);

  const eqBars = [];
  for (let i = 0; i < 6; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 1.0, 0.13),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x34d399 : 0x38bdf8,
        emissive: i % 2 === 0 ? 0x059669 : 0x0284c7,
        emissiveIntensity: 0.55
      })
    );
    bar.position.set(-0.46 + i * 0.185, 0.75, 0);
    eqGroup.add(bar);
    eqBars.push(bar);
  }

  tagInteractive(eqGroup, 'music_skill');
  zone.add(eqGroup);
  labelAnchors.push({ itemId: 'music_skill', text: '🎧 Lolabúm - Ventana', pos: new THREE.Vector3(26.75, 1.85, 0.7) });

  scene.add(zone);

  return {
    update(t) {
      lionEmblem.rotation.y = Math.sin(t * 0.7) * 0.28;
      lionEmblem.position.y = Math.sin(t * 1.4) * 0.06;
      orbitRing.rotation.z = t * 0.45;

      skillCards.forEach((card, idx) => {
        card.position.y = card.userData.baseY + Math.sin(t * 1.8 + idx) * 0.06;
      });

      eqBars.forEach((bar, i) => {
        const s = 0.35 + Math.abs(Math.sin(t * 4.5 + i * 0.8)) * 0.95;
        bar.scale.y = s;
        bar.position.y = 0.25 + s * 0.5;
      });
    }
  };
}
