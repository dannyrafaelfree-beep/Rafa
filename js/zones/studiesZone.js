import * as THREE from 'three';

function tagInteractive(obj, itemId) {
  obj.traverse((child) => {
    if (child.isMesh) child.userData.itemId = itemId;
  });
}

export function createStudiesZone(scene, labelAnchors) {
  const zone = new THREE.Group();
  zone.position.set(36, 0, 0);

  // Platform
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.4, 0.12, 40),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 })
  );
  pad.position.set(0, 0.06, 0.2);
  zone.add(pad);

  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(4.15, 4.28, 64),
    new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(0, 0.13, 0.2);
  zone.add(padRing);

  // 1. University & Future Career Portal
  const portalGroup = new THREE.Group();
  portalGroup.position.set(-0.9, 0.12, -0.5);

  const archMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.2 });
  const portalArch = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.12, 16, 48, Math.PI), archMat);
  portalArch.position.y = 1.2;
  portalGroup.add(portalArch);

  [-1.45, 1.45].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.2, 16), archMat);
    col.position.set(px, 0.6, 0);
    portalGroup.add(col);
  });

  // Glowing Hologram Disc inside Portal
  const holoDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.32, 40, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  holoDisc.position.y = 1.2;
  portalGroup.add(holoDisc);

  // Floating 3D Graduation Cap inside the Portal
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 1.55, 0.1);
  const capBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.05, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.5, roughness: 0.3 })
  );
  capBoard.rotation.y = Math.PI / 4;
  capGroup.add(capBoard);

  const capCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.24, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0x312e81 })
  );
  capCrown.position.y = -0.1;
  capGroup.add(capCrown);

  const tassel = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  tassel.position.set(0.32, -0.06, 0);
  capGroup.add(tassel);

  portalGroup.add(capGroup);
  tagInteractive(portalGroup, 'studies_portal');
  zone.add(portalGroup);
  labelAnchors.push({ itemId: 'studies_portal', text: '🎓 Universidad & Carrera', pos: new THREE.Vector3(35.1, 3.0, -0.5) });

  // 2. Rocket & Finish Line Podium ("Llegar a la Meta y Disfrutar el Triunfo")
  const goalGroup = new THREE.Group();
  goalGroup.position.set(1.9, 0.12, 0.55);

  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.78, 0.75, 24),
    new THREE.MeshStandardMaterial({ color: 0x162244, metalness: 0.8, roughness: 0.25 })
  );
  podium.position.y = 0.375;
  goalGroup.add(podium);

  // Rocket
  const rocket = new THREE.Group();
  rocket.position.y = 1.45;
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.85, 20),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.25 })
  );
  rocket.add(body);

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.35, 20),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
  );
  nose.position.y = 0.6;
  rocket.add(nose);

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.35, 16),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  flame.rotation.x = Math.PI;
  flame.position.y = -0.58;
  rocket.add(flame);

  goalGroup.add(rocket);
  tagInteractive(goalGroup, 'finish_line');
  zone.add(goalGroup);
  labelAnchors.push({ itemId: 'finish_line', text: '🚀 Meta & Triunfo', pos: new THREE.Vector3(37.9, 2.75, 0.55) });

  scene.add(zone);

  return {
    update(t) {
      capGroup.rotation.y = t * 0.7;
      capGroup.position.y = 1.55 + Math.sin(t * 1.8) * 0.08;

      rocket.position.y = 1.45 + Math.sin(t * 2.5) * 0.1;
      rocket.rotation.y = t * 0.6;
      flame.scale.y = 0.85 + Math.sin(t * 18) * 0.25;
    }
  };
}
