import * as THREE from 'three';

/**
 * Soft contact grounding plane beneath furniture legs and floor props
 */
export function createContactShadow(
  shadowTex: THREE.Texture,
  w: number,
  d: number,
  opacity = 0.52,
): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.004;
  return m;
}

/**
 * Creates a sculpted ceramic dinner plate using LatheGeometry (authentic rim + foot ring)
 */
export function createLathePlateGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.004),
    new THREE.Vector2(0.08, 0.004),
    new THREE.Vector2(0.095, 0.0),
    new THREE.Vector2(0.115, 0.012),
    new THREE.Vector2(0.148, 0.028),
    new THREE.Vector2(0.152, 0.032),
    new THREE.Vector2(0.144, 0.034),
    new THREE.Vector2(0.105, 0.016),
    new THREE.Vector2(0.0, 0.01),
  ];
  return new THREE.LatheGeometry(pts, 28);
}

/**
 * Creates a sculpted ceramic vase using LatheGeometry
 */
export function createVaseMesh(
  color: number,
  heightScale = 1,
): THREE.Group {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.065, 0.0),
    new THREE.Vector2(0.095, 0.08 * heightScale),
    new THREE.Vector2(0.082, 0.17 * heightScale),
    new THREE.Vector2(0.042, 0.24 * heightScale),
    new THREE.Vector2(0.052, 0.27 * heightScale),
    new THREE.Vector2(0.045, 0.27 * heightScale),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}

/**
 * Brushed Copper Whistling Kettle (Lathe body + curved handle + spout)
 */
export function createCopperKettle(): THREE.Group {
  const group = new THREE.Group();
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xc87544,
    metalness: 0.88,
    roughness: 0.22,
  });
  const darkGripMat = new THREE.MeshStandardMaterial({
    color: 0x242220,
    roughness: 0.75,
  });

  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.115, 0.05),
    new THREE.Vector2(0.085, 0.13),
    new THREE.Vector2(0.055, 0.14),
    new THREE.Vector2(0.055, 0.155),
    new THREE.Vector2(0.0, 0.165),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), copperMat);
  body.castShadow = true;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), darkGripMat);
  knob.position.y = 0.175;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.011, 8, 18, Math.PI),
    darkGripMat,
  );
  handle.position.y = 0.135;
  const spout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.022, 0.11, 10),
    copperMat,
  );
  spout.position.set(0.11, 0.1, 0);
  spout.rotation.z = -0.65;

  group.add(body, knob, handle, spout);
  return group;
}

/**
 * Countertop Stainless Espresso Maker
 */
export function createEspressoMachine(steelMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e201f, roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), steelMat);
  body.position.y = 0.17;
  body.castShadow = true;
  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.12), darkMat);
  dripTray.position.set(0, 0.018, 0.18);
  const groupHead = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 14), steelMat);
  groupHead.position.set(0, 0.22, 0.15);
  const portafilter = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10), darkMat);
  portafilter.rotation.x = Math.PI / 2;
  portafilter.position.set(0, 0.19, 0.22);
  const gauge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.015, 16),
    new THREE.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.3 }),
  );
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0, 0.29, 0.142);
  group.add(body, dripTray, groupHead, portafilter, gauge);
  return group;
}

/**
 * Wooden Knife Block with 4 Brushed Steel Knife Handles
 */
export function createKnifeBlock(woodMat: THREE.Material, steelMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.22, 0.18), woodMat);
  block.position.y = 0.11;
  block.rotation.x = 0.22;
  block.castShadow = true;
  group.add(block);
  for (let i = 0; i < 4; i++) {
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.09, 0.026),
      i % 2 === 0 ? steelMat : new THREE.MeshStandardMaterial({ color: 0x222322, roughness: 0.6 }),
    );
    handle.position.set(-0.036 + i * 0.024, 0.24, 0.01);
    handle.rotation.x = 0.22;
    group.add(handle);
  }
  return group;
}

/**
 * Ceramic Fruit Bowl with Apples & Oranges for Kitchen Island
 */
export function createFruitBowl(): THREE.Group {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.07, 0),
    new THREE.Vector2(0.14, 0.05),
    new THREE.Vector2(0.16, 0.095),
    new THREE.Vector2(0.148, 0.095),
    new THREE.Vector2(0.125, 0.055),
    new THREE.Vector2(0, 0.015),
  ];
  const bowl = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 22),
    new THREE.MeshPhysicalMaterial({ color: 0xf4f1ea, roughness: 0.25, clearcoat: 0.6 }),
  );
  bowl.castShadow = true;
  group.add(bowl);

  const fruits: Array<[number, number, number, number]> = [
    [-0.04, 0.065, 0.02, 0xc43f35],
    [0.05, 0.068, -0.02, 0xda7e2c],
    [0.0, 0.072, 0.05, 0x6c9c44],
    [-0.02, 0.095, -0.03, 0xd44f38],
  ];
  fruits.forEach(([fx, fy, fz, col]) => {
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }),
    );
    f.position.set(fx, fy, fz);
    group.add(f);
  });
  return group;
}

/**
 * Sculpted Bar Stool with 4 splayed tapered wooden legs, brass footrest ring,
 * and curved upholstered bouclé seat + low backrest
 */
export function createSculptedBarStool(
  woodMat: THREE.Material,
  seatMat: THREE.Material,
  brassMat: THREE.Material,
  shadowTex?: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group();
  if (shadowTex) {
    group.add(createContactShadow(shadowTex, 0.56, 0.56, 0.45));
  }

  const legOffsets: Array<[number, number, number, number]> = [
    [-0.14, -0.14, 0.08, -0.08],
    [0.14, -0.14, 0.08, 0.08],
    [-0.14, 0.14, -0.08, -0.08],
    [0.14, 0.14, -0.08, 0.08],
  ];
  legOffsets.forEach(([lx, lz, rx, rz]) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.019, 0.013, 0.66, 10),
      woodMat,
    );
    leg.position.set(lx, 0.33, lz);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true;
    group.add(leg);
  });

  const footRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.01, 8, 24),
    brassMat,
  );
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.22;
  group.add(footRing);

  const seatBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.18, 0.032, 22),
    woodMat,
  );
  seatBase.position.y = 0.65;
  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.188, 0.192, 0.048, 22),
    seatMat,
  );
  cushion.position.y = 0.685;
  cushion.castShadow = true;
  group.add(seatBase, cushion);

  const backSupportL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.22, 8),
    woodMat,
  );
  backSupportL.position.set(-0.13, 0.77, 0.14);
  backSupportL.rotation.x = -0.15;
  const backSupportR = backSupportL.clone();
  backSupportR.position.x = 0.13;
  const backrest = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.2,
      0.2,
      0.12,
      20,
      1,
      true,
      Math.PI * 0.72,
      Math.PI * 0.56,
    ),
    seatMat,
  );
  backrest.position.set(0, 0.86, 0.02);
  group.add(backSupportL, backSupportR, backrest);

  return group;
}

/**
 * Sculpted Mid-Century Ergonomic Study Desk Chair
 */
export function createDeskChair(
  woodMat: THREE.Material,
  fabricMat: THREE.Material,
  metalMat: THREE.Material,
  shadowTex?: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group();
  if (shadowTex) {
    group.add(createContactShadow(shadowTex, 0.68, 0.68, 0.48));
  }

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.38, 12),
    metalMat,
  );
  stem.position.y = 0.24;
  group.add(stem);

  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5;
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.026, 0.28),
      metalMat,
    );
    arm.position.set(Math.sin(a) * 0.13, 0.06, Math.cos(a) * 0.13);
    arm.rotation.y = a;
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.024, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e201f, roughness: 0.7 }),
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.25, 0.026, Math.cos(a) * 0.25);
    group.add(arm, wheel);
  }

  const seatShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.06, 0.48),
    woodMat,
  );
  seatShell.position.y = 0.44;
  seatShell.castShadow = true;
  const seatPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.055, 0.44),
    fabricMat,
  );
  seatPad.position.y = 0.485;
  const backPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.42, 0.04),
    woodMat,
  );
  backPost.position.set(0, 0.66, 0.22);
  backPost.rotation.x = 0.12;
  const backPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.34, 0.065),
    fabricMat,
  );
  backPad.position.set(0, 0.78, 0.22);
  backPad.rotation.x = 0.1;
  backPad.castShadow = true;

  for (const sx of [-0.24, 0.24]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.19, 8),
      metalMat,
    );
    post.position.set(sx, 0.54, 0.02);
    const armRest = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.028, 0.34),
      woodMat,
    );
    armRest.position.set(sx, 0.64, 0.04);
    group.add(post, armRest);
  }

  group.add(seatShell, seatPad, backPost, backPad);
  return group;
}

/**
 * Sculpted Mid-Century Lounge Accent Armchair for Living Room
 */
export function createLoungeArmchair(
  woodMat: THREE.Material,
  fabricMat: THREE.Material,
  shadowTex?: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group();
  if (shadowTex) {
    group.add(createContactShadow(shadowTex, 0.9, 0.9, 0.46));
  }

  for (const [lx, lz] of [
    [-0.3, -0.28],
    [0.3, -0.28],
    [-0.3, 0.28],
    [0.3, 0.28],
  ]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.015, 0.32, 10),
      woodMat,
    );
    leg.position.set(lx, 0.16, lz);
    leg.castShadow = true;
    group.add(leg);
  }

  const baseFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.07, 0.66),
    woodMat,
  );
  baseFrame.position.y = 0.32;
  const seatCushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.14, 0.6),
    fabricMat,
  );
  seatCushion.position.set(0, 0.42, 0.02);
  seatCushion.castShadow = true;
  const backCushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.44, 0.14),
    fabricMat,
  );
  backCushion.position.set(0, 0.66, -0.25);
  backCushion.rotation.x = -0.18;
  backCushion.castShadow = true;

  for (const ax of [-0.34, 0.34]) {
    const armTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.05, 0.64),
      woodMat,
    );
    armTop.position.set(ax, 0.58, 0);
    const armFront = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.26, 0.05),
      woodMat,
    );
    armFront.position.set(ax, 0.45, 0.27);
    const armBack = armFront.clone();
    armBack.position.z = -0.27;
    group.add(armTop, armFront, armBack);
  }

  group.add(baseFrame, seatCushion, backCushion);
  return group;
}

/**
 * Potted Indoor Plant in Ceramic Planter
 */
export function createPottedPlant(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2c5,
    roughness: 0.72,
  });
  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.14, 0),
    new THREE.Vector2(0.18, 0.28),
    new THREE.Vector2(0.19, 0.31),
    new THREE.Vector2(0.16, 0.31),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 20), potMat);
  pot.castShadow = true;
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.02, 16),
    new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.95 }),
  );
  soil.position.y = 0.26;
  group.add(pot, soil);

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4b6036, roughness: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x356b3a,
    roughness: 0.48,
    side: THREE.DoubleSide,
  });

  const leafCount = 11;
  for (let i = 0; i < leafCount; i++) {
    const angle = (Math.PI * 2 * i) / leafCount + 0.3;
    const h = 0.42 + (i % 3) * 0.16;
    const r = 0.16 + (i % 2) * 0.08;
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.26, 0),
      new THREE.Vector3(
        Math.cos(angle) * r * 0.45,
        h * 0.85,
        Math.sin(angle) * r * 0.45,
      ),
      new THREE.Vector3(Math.cos(angle) * r, h, Math.sin(angle) * r),
    ]);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 8, 0.009, 6, false),
      stemMat,
    );
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 8),
      leafMat,
    );
    leaf.scale.set(1.25, 0.14, 0.85);
    leaf.position.set(
      Math.cos(angle) * r * 1.15,
      h,
      Math.sin(angle) * r * 1.15,
    );
    leaf.rotation.set(0.35, -angle, 0.2);
    leaf.castShadow = true;
    group.add(stem, leaf);
  }
  group.scale.setScalar(scale);
  return group;
}

/**
 * Framed Botanical or Landscape Wall Art
 */
export function createFramedWallArt(
  width: number,
  height: number,
  frameMat: THREE.Material,
  paintingTex: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group();
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.03),
    frameMat,
  );
  const matBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.08, height - 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf7f5ee, roughness: 0.9 }),
  );
  matBoard.position.z = 0.017;

  const canvasArt = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.18, height - 0.18),
    new THREE.MeshStandardMaterial({ map: paintingTex, roughness: 0.8 }),
  );
  canvasArt.position.z = 0.019;

  group.add(backing, matBoard, canvasArt);
  return group;
}

/**
 * Full-Length Brass Floor Mirror for Bedroom
 */
export function createFloorMirror(brassMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.72, 0.04), brassMat);
  frame.position.y = 0.88;
  frame.castShadow = true;
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.61, 1.65),
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe3e6,
      metalness: 0.92,
      roughness: 0.06,
      clearcoat: 1.0,
    }),
  );
  glass.position.set(0, 0.88, 0.022);
  group.add(frame, glass);
  return group;
}
