import * as THREE from 'three';
import type { RoomId } from '../data/rooms';
import {
  createContactShadow,
  createCopperKettle,
  createDeskChair,
  createEspressoMachine,
  createFloorMirror,
  createFramedWallArt,
  createFruitBowl,
  createKnifeBlock,
  createLathePlateGeometry,
  createLoungeArmchair,
  createPottedPlant,
  createSculptedBarStool,
  createVaseMesh,
} from './furniture';
import type { ProceduralTexturePack } from './textures';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface RoomToggleAction {
  id: string;
  labelOn: string;
  labelOff: string;
  isOn: () => boolean;
  toggle: () => void;
  worldPos: THREE.Vector3;
  maxDist: number;
  spotIds?: string[];
}

export interface InteractiveSpot3D {
  id: string;
  hitbox: THREE.Mesh;
  worldPos: THREE.Vector3;
  maxDist: number;
  progress: number;
  beacon: THREE.Mesh;
  requiresToggleId?: string;
  subLabel?: () => string;
  updateVisual: (
    progress: number,
    isWorking: boolean,
    dt: number,
    elapsed: number,
  ) => void;
}

export interface BuiltRoom3D {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  spawnYaw: number;
  roomBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  colliders: ColliderBox[];
  spots: InteractiveSpot3D[];
  toggles: RoomToggleAction[];
  hitboxes: THREE.Mesh[];
  sparkleAnchor: (id: string) => THREE.Vector3;
  updateAmbient: (dt: number, elapsed: number, playerPos: THREE.Vector3) => void;
}

function makeSpotBeacon(pos: THREE.Vector3): THREE.Mesh {
  const geo = new THREE.OctahedronGeometry(0.095, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xe5a00d,
    emissive: 0xe5a00d,
    emissiveIntensity: 0.7,
    roughness: 0.25,
    metalness: 0.35,
    transparent: true,
    opacity: 0.9,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(pos);
  return mesh;
}

function makeHitbox(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  spotId: string,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshBasicMaterial({ visible: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.userData.spotId = spotId;
  return mesh;
}

function addBaseArchitecture(
  root: THREE.Group,
  textures: ProceduralTexturePack,
  wallColor: number,
  trimColor: number,
) {
  const W = 9.4;
  const D = 9.4;
  const H = 3.25;

  // Oak Floor with Bump + Roughness Maps & Satin Varnish
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({
      map: textures.oakFloor,
      bumpMap: textures.oakBump,
      bumpScale: 0.015,
      roughnessMap: textures.oakRoughness,
      roughness: 0.62,
      metalness: 0.05,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Ceiling + Crown Molding
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ color: 0xf4f5ef, roughness: 0.92 }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  root.add(ceiling);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a354,
    metalness: 0.85,
    roughness: 0.25,
  });

  // Architectural Pendant Chandelier
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16),
    brassMat,
  );
  canopy.position.set(0, H - 0.02, 0);
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.48, 10),
    brassMat,
  );
  rod.position.set(0, H - 0.26, 0);
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.36, 0.22, 24, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x263428,
      roughness: 0.42,
      metalness: 0.3,
      side: THREE.DoubleSide,
    }),
  );
  shade.position.set(0, H - 0.52, 0);
  const innerShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.34, 0.2, 24, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xf0d290,
      emissive: 0xffd78a,
      emissiveIntensity: 0.55,
      roughness: 0.4,
      side: THREE.DoubleSide,
    }),
  );
  innerShade.position.set(0, H - 0.525, 0);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 14, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfff8e2,
      emissive: 0xffe2a8,
      emissiveIntensity: 1.5,
      roughness: 0.15,
    }),
  );
  bulb.position.set(0, H - 0.57, 0);
  root.add(canopy, rod, shade, innerShade, bulb);

  // 4 Recessed Architectural Ceiling Downlights
  const downlightLensMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xffdf9e,
    emissiveIntensity: 0.72,
    roughness: 0.25,
  });
  const downlightTrimMat = new THREE.MeshStandardMaterial({
    color: 0xeaece6,
    roughness: 0.35,
    metalness: 0.25,
  });
  for (const [dlx, dlz] of [
    [-2.4, -2.2],
    [2.4, -2.2],
    [-2.4, 2.2],
    [2.4, 2.2],
  ]) {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.016, 20),
      downlightTrimMat,
    );
    ring.position.set(dlx, H - 0.008, dlz);
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.02, 18),
      downlightLensMat,
    );
    lens.position.set(dlx, H - 0.01, dlz);
    root.add(ring, lens);
  }

  const wallMat = new THREE.MeshStandardMaterial({
    color: wallColor,
    map: textures.wallPlaster,
    roughness: 0.88,
  });

  const northWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
  northWall.position.set(0, H / 2, -D / 2);
  northWall.receiveShadow = true;

  const southWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
  southWall.position.set(0, H / 2, D / 2);
  southWall.rotation.y = Math.PI;
  southWall.receiveShadow = true;

  const westWall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), wallMat);
  westWall.position.set(-W / 2, H / 2, 0);
  westWall.rotation.y = Math.PI / 2;
  westWall.receiveShadow = true;

  const eastWall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), wallMat);
  eastWall.position.set(W / 2, H / 2, 0);
  eastWall.rotation.y = -Math.PI / 2;
  eastWall.receiveShadow = true;

  root.add(northWall, southWall, westWall, eastWall);

  // Baseboards + Crown Molding
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimColor,
    roughness: 0.6,
  });
  const moldings: Array<[number, number, number, number, number, number]> = [
    [W, 0.14, 0.04, 0, 0.07, -D / 2 + 0.02],
    [W, 0.14, 0.04, 0, 0.07, D / 2 - 0.02],
    [0.04, 0.14, D, -W / 2 + 0.02, 0.07, 0],
    [0.04, 0.14, D, W / 2 - 0.02, 0.07, 0],
    [W, 0.09, 0.05, 0, H - 0.045, -D / 2 + 0.025],
    [W, 0.09, 0.05, 0, H - 0.045, D / 2 - 0.025],
    [0.05, 0.09, D, -W / 2 + 0.025, H - 0.045, 0],
    [0.05, 0.09, D, W / 2 - 0.025, H - 0.045, 0],
  ];
  moldings.forEach(([bw, bh, bd, bx, by, bz]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), trimMat);
    m.position.set(bx, by, bz);
    root.add(m);
  });

  // Detailed South Entrance Door with Brass Handle
  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 2.24, 0.08),
    trimMat,
  );
  doorFrame.position.set(2.4, 1.12, D / 2 - 0.03);
  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 2.16, 0.05),
    new THREE.MeshStandardMaterial({
      map: textures.walnutWood,
      roughness: 0.55,
    }),
  );
  doorPanel.position.set(2.4, 1.08, D / 2 - 0.05);
  const doorTrimMat = new THREE.MeshStandardMaterial({
    map: textures.walnutWood,
    color: 0x6f4a2e,
    roughness: 0.52,
  });
  for (const py of [1.58, 0.62]) {
    const inset = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.72, 0.02),
      doorTrimMat,
    );
    inset.position.set(2.4, py, D / 2 - 0.072);
    root.add(inset);
  }
  const doorPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.16, 0.015),
    brassMat,
  );
  doorPlate.position.set(2.02, 1.02, D / 2 - 0.08);
  const doorLever = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.022, 0.03),
    brassMat,
  );
  doorLever.position.set(2.06, 1.02, D / 2 - 0.1);
  // Wall Light Switch Plate beside Door
  const switchPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.14, 0.014),
    trimMat,
  );
  switchPlate.position.set(1.62, 1.18, D / 2 - 0.01);
  const switchRocker = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 0.044, 0.018),
    new THREE.MeshStandardMaterial({ color: 0xfbfcf8, roughness: 0.35 }),
  );
  switchRocker.position.set(1.62, 1.18, D / 2 - 0.018);
  root.add(doorFrame, doorPanel, doorPlate, doorLever, switchPlate, switchRocker);

  // Sunlit Garden Window on East Wall with Sheer Linen Curtains & Brass Rod
  const winGroup = new THREE.Group();
  winGroup.position.set(W / 2 - 0.04, 1.78, 0.25);
  winGroup.rotation.y = -Math.PI / 2;

  const gardenPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 1.55),
    new THREE.MeshBasicMaterial({ map: textures.gardenView }),
  );
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 1.55),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1.0,
    }),
  );
  glassPane.position.z = 0.015;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f0, roughness: 0.45 });
  const winTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 0.09), frameMat);
  winTop.position.set(0, 0.81, 0.02);
  const winBot = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.09, 0.16), frameMat);
  winBot.position.set(0, -0.81, 0.05);
  const winL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.62, 0.09), frameMat);
  winL.position.set(-1.21, 0, 0.02);
  const winR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.62, 0.09), frameMat);
  winR.position.set(1.21, 0, 0.02);
  const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.55, 0.06), frameMat);
  mullion.position.set(0, 0, 0.02);

  // Brass Curtain Rod & Draped Linen Curtains
  const curtainRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 2.95, 12),
    brassMat,
  );
  curtainRod.rotation.z = Math.PI / 2;
  curtainRod.position.set(0, 0.98, 0.08);
  const curtainMat = new THREE.MeshStandardMaterial({
    map: textures.linenFabric,
    color: 0xebe7dc,
    roughness: 0.92,
  });
  for (const cx of [-1.22, 1.22]) {
    for (let fold = -1; fold <= 1; fold++) {
      const panel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, 2.38, 10),
        curtainMat,
      );
      panel.position.set(cx + fold * 0.08, -0.22, 0.09);
      panel.castShadow = true;
      winGroup.add(panel);
    }
  }
  winGroup.add(gardenPlane, glassPane, winTop, winBot, winL, winR, mullion, curtainRod);
  root.add(winGroup);

  // Soft Volumetric Window Sunbeam Shafts spilling diagonally across floor
  const sunbeamMat = new THREE.MeshBasicMaterial({
    map: textures.sunbeamGrad,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  for (const sz of [-0.28, 0.72]) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.92, 3.25, 18, 1, true),
      sunbeamMat,
    );
    beam.position.set(3.4, 1.14, sz);
    beam.rotation.z = -0.82;
    root.add(beam);
  }
}

function buildKitchenRoom(
  textures: ProceduralTexturePack,
  completedIds: Set<string>,
): BuiltRoom3D {
  const root = new THREE.Group();
  addBaseArchitecture(root, textures, 0xe8ece2, 0xf2f3ee);

  const colliders: ColliderBox[] = [];
  const spots: InteractiveSpot3D[] = [];
  const toggles: RoomToggleAction[] = [];
  const hitboxes: THREE.Mesh[] = [];

  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0x38573d,
    roughness: 0.52,
    metalness: 0.04,
  });
  const shakerInsetMat = new THREE.MeshStandardMaterial({
    color: 0x2f4b34,
    roughness: 0.58,
  });
  const marbleMat = new THREE.MeshPhysicalMaterial({
    map: textures.marble,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd5dad6,
    roughness: 0.22,
    metalness: 0.88,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a354,
    roughness: 0.25,
    metalness: 0.88,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: textures.walnutWood,
    roughness: 0.45,
  });
  const boucleMat = new THREE.MeshStandardMaterial({
    map: textures.linenFabric,
    color: 0xe6e0d2,
    roughness: 0.9,
  });

  // North Shaker Counter Run
  const counterBase = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 0.9, 0.86),
    cabinetMat,
  );
  counterBase.position.set(0.7, 0.45, -4.22);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  root.add(counterBase);

  // Recessed Shaker Doors + Brass Pulls along counter front
  for (let d = 0; d < 7; d++) {
    const dx = -2.2 + d * 0.92;
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.72, 0.025),
      shakerInsetMat,
    );
    door.position.set(dx, 0.46, -3.78);
    const pull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8),
      brassMat,
    );
    pull.position.set(dx + 0.32, 0.65, -3.755);
    root.add(door, pull);
  }

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(7.08, 0.06, 0.92),
    marbleMat,
  );
  counterTop.position.set(0.7, 0.93, -4.2);
  counterTop.receiveShadow = true;
  root.add(counterTop);

  // Textured Subway Tile Backsplash with Grout Bump Map
  const backsplash = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 1.15),
    new THREE.MeshStandardMaterial({
      map: textures.subwayTile,
      bumpMap: textures.subwayBump,
      bumpScale: 0.012,
      roughness: 0.25,
    }),
  );
  backsplash.position.set(0.7, 1.54, -4.68);
  root.add(backsplash);

  // Upper Shaker Wall Cabinets + Recessed Panels + Under-Cabinet LED Strip + Range Hood
  for (const cx of [-1.7, 3.35]) {
    const upperCab = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.88, 0.42),
      cabinetMat,
    );
    upperCab.position.set(cx, 2.52, -4.45);
    upperCab.castShadow = true;
    root.add(upperCab);

    for (const dx of [-0.42, 0.42]) {
      const uDoor = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.76, 0.024),
        shakerInsetMat,
      );
      uDoor.position.set(cx + dx, 2.52, -4.23);
      const uKnob = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 10, 10),
        brassMat,
      );
      uKnob.position.set(cx + dx + (dx < 0 ? 0.28 : -0.28), 2.24, -4.21);
      root.add(uDoor, uKnob);
    }

    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.014, 0.04),
      new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0xffdf9e,
        emissiveIntensity: 0.95,
      }),
    );
    ledStrip.position.set(cx, 2.075, -4.54);
    root.add(ledStrip);
  }
  const underCabGlow = new THREE.PointLight(0xffe4b3, 0.6, 3.2, 2);
  underCabGlow.position.set(1.6, 1.85, -4.15);
  root.add(underCabGlow);

  const hoodChimney = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.35), steelMat);
  hoodChimney.position.set(0.3, 2.75, -4.48);
  const hoodCanopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.62, 0.36, 4),
    steelMat,
  );
  hoodCanopy.rotation.y = Math.PI / 4;
  hoodCanopy.position.set(0.3, 2.15, -4.32);
  root.add(hoodChimney, hoodCanopy);

  // French-Door Stainless Refrigerator with Dispenser, Handles & Contact Shadow
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.32, 0.92), steelMat);
  fridge.position.set(-3.45, 1.16, -4.2);
  fridge.castShadow = true;
  const fridgeShadow = createContactShadow(textures.contactShadow, 1.38, 1.12, 0.45);
  fridgeShadow.position.set(-3.45, 0.004, -4.2);
  const dispenser = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.34, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x222624, roughness: 0.3, metalness: 0.6 }),
  );
  dispenser.position.set(-3.68, 1.4, -3.73);
  for (const hx of [-3.38, -3.52]) {
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.85, 8), steelMat);
    h.position.set(hx, 1.52, -3.7);
    root.add(h);
  }
  root.add(fridge, fridgeShadow, dispenser);
  colliders.push({ minX: -4.6, maxX: 4.6, minZ: -4.65, maxZ: -3.6 });

  // Countertop Real-World Appliances: Stainless Espresso Machine & Walnut Knife Block
  const espresso = createEspressoMachine(steelMat);
  espresso.position.set(-1.95, 0.96, -4.18);
  const knifeBlock = createKnifeBlock(walnutMat, steelMat);
  knifeBlock.position.set(-1.02, 0.96, -4.26);
  root.add(espresso, knifeBlock);

  // Center Waterfall Calacatta Marble Island + 3 Sculpted Bar Stools + Contact Shadow
  const islandShadow = createContactShadow(textures.contactShadow, 3.3, 1.7, 0.46);
  islandShadow.position.set(0, 0.004, -0.5);
  const islandBase = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.9, 1.25), cabinetMat);
  islandBase.position.set(0, 0.45, -0.5);
  islandBase.castShadow = true;
  islandBase.receiveShadow = true;
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.075, 1.38), marbleMat);
  islandTop.position.set(0, 0.935, -0.5);
  islandTop.castShadow = true;
  islandTop.receiveShadow = true;
  // Waterfall Marble Side Panels
  for (const wx of [-1.42, 1.42]) {
    const sideSlab = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.94, 1.38), marbleMat);
    sideSlab.position.set(wx, 0.47, -0.5);
    sideSlab.castShadow = true;
    root.add(sideSlab);
  }
  // Walnut Cutting Board & Ceramic Fruit Bowl on Island
  const cuttingBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.022, 0.32),
    walnutMat,
  );
  cuttingBoard.position.set(-0.88, 0.984, -0.45);
  cuttingBoard.castShadow = true;
  const fruitBowl = createFruitBowl();
  fruitBowl.position.set(0.82, 0.972, -0.46);
  root.add(islandShadow, islandBase, islandTop, cuttingBoard, fruitBowl);
  colliders.push({ minX: -1.6, maxX: 1.6, minZ: -1.3, maxZ: 0.32 });

  for (const sx of [-0.88, 0, 0.88]) {
    const stool = createSculptedBarStool(
      walnutMat,
      boucleMat,
      brassMat,
      textures.contactShadow,
    );
    stool.position.set(sx, 0, 0.48);
    root.add(stool);
  }

  // --- SPOT 1: FARMHOUSE SINK, INTERACTIVE PIPE/TAP & PLACEABLE PLATES ---
  const sinkCenter = new THREE.Vector3(2.45, 0.98, -4.16);
  const sinkBasin = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.26, 0.66),
    new THREE.MeshPhysicalMaterial({ color: 0xf8f8f5, roughness: 0.14, clearcoat: 0.8 }),
  );
  sinkBasin.position.set(2.45, 0.88, -4.16);
  const sinkApron = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.24, 0.06),
    new THREE.MeshPhysicalMaterial({ color: 0xfafaf6, roughness: 0.14, clearcoat: 0.8 }),
  );
  sinkApron.position.set(2.45, 0.86, -3.76);

  // Curved Gooseneck Faucet Pipe (TubeGeometry) + Turnable Lever Handle
  const faucetPipeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.038, 0.14, 14),
    steelMat,
  );
  faucetPipeBase.position.set(2.45, 1.03, -4.46);
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.45, 1.08, -4.46),
    new THREE.Vector3(2.45, 1.36, -4.46),
    new THREE.Vector3(2.45, 1.44, -4.34),
    new THREE.Vector3(2.45, 1.38, -4.22),
    new THREE.Vector3(2.45, 1.28, -4.21),
  ]);
  const faucetNeck = new THREE.Mesh(
    new THREE.TubeGeometry(neckCurve, 22, 0.017, 12, false),
    steelMat,
  );
  faucetNeck.castShadow = true;

  const faucetLeverPivot = new THREE.Group();
  faucetLeverPivot.position.set(2.58, 1.04, -4.46);
  const tapHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.05, 12),
    steelMat,
  );
  tapHub.rotation.z = Math.PI / 2;
  const tapHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.014, 0.11, 10),
    steelMat,
  );
  tapHandle.position.set(0.02, 0.05, 0);
  faucetLeverPivot.add(tapHub, tapHandle);

  // Running Water Stream + Basin Ripples + Soap Foam
  const waterStreamMat = new THREE.MeshPhysicalMaterial({
    color: 0xa6e5ff,
    emissive: 0x3b96b8,
    emissiveIntensity: 0.22,
    roughness: 0.05,
    transparent: true,
    opacity: 0.72,
  });
  const waterStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.024, 0.36, 12),
    waterStreamMat,
  );
  waterStream.position.set(2.45, 1.11, -4.21);
  waterStream.visible = false;

  const sinkWaterPool = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.56),
    new THREE.MeshStandardMaterial({
      color: 0x80d4f5,
      roughness: 0.08,
      transparent: true,
      opacity: 0,
    }),
  );
  sinkWaterPool.rotation.x = -Math.PI / 2;
  sinkWaterPool.position.set(2.45, 0.965, -4.16);

  const rippleRing = new THREE.Mesh(
    new THREE.RingGeometry(0.04, 0.065, 24),
    new THREE.MeshBasicMaterial({
      color: 0xe6f9ff,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    }),
  );
  rippleRing.rotation.x = -Math.PI / 2;
  rippleRing.position.set(2.45, 0.97, -4.21);
  rippleRing.visible = false;

  // Dish Drying Rack on the right side of the sink
  const rackBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.025, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x363b36, roughness: 0.5, metalness: 0.4 }),
  );
  rackBase.position.set(3.45, 0.975, -4.16);
  // Dish rack wire ribs
  for (let r = 0; r < 5; r++) {
    const wire = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.005, 6, 16, Math.PI),
      steelMat,
    );
    wire.rotation.y = Math.PI / 2;
    wire.position.set(3.26 + r * 0.095, 0.99, -4.16);
    root.add(wire);
  }

  // Soap Bottle beside sink
  const soapBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.042, 0.14, 14),
    new THREE.MeshStandardMaterial({ color: 0x5ca472, roughness: 0.35 }),
  );
  soapBottle.position.set(2.85, 1.03, -4.46);

  // Soap Bubbles inside sink
  const bubbleGroup = new THREE.Group();
  bubbleGroup.position.set(2.45, 1.0, -4.2);
  const bubbles: THREE.Mesh[] = [];
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0xd8f3ff,
    emissiveIntensity: 0.25,
    roughness: 0.08,
    transparent: true,
    opacity: 0.85,
  });
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.018 + (i % 3) * 0.008, 8, 8),
      bubbleMat,
    );
    b.position.set(((i % 6) - 2.5) * 0.07, 0, (Math.floor(i / 6) - 0.5) * 0.14);
    bubbleGroup.add(b);
    bubbles.push(b);
  }
  bubbleGroup.visible = false;

  // 4 Sculpted Lathe-Turned Ceramic Plates:
  // Stacked dirty on counter -> Placed one-by-one under running water -> Stacked upright in dish rack!
  const plateGeo = createLathePlateGeometry();
  const plateMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbfaf6,
    roughness: 0.18,
    clearcoat: 0.65,
  });
  const plates: Array<{
    mesh: THREE.Mesh;
    grime: THREE.Mesh;
    dirtyPos: THREE.Vector3;
    dirtyRot: THREE.Euler;
    washPos: THREE.Vector3;
    cleanPos: THREE.Vector3;
    cleanRot: THREE.Euler;
  }> = [];

  for (let i = 0; i < 4; i++) {
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.castShadow = true;
    const grime = new THREE.Mesh(
      new THREE.CircleGeometry(0.115, 18),
      new THREE.MeshBasicMaterial({
        map: textures.plateGrime,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      }),
    );
    grime.rotation.x = -Math.PI / 2;
    grime.position.y = 0.016;
    plate.add(grime);
    root.add(plate);

    plates.push({
      mesh: plate,
      grime,
      dirtyPos: new THREE.Vector3(1.68 + (i % 2) * 0.02, 0.965 + i * 0.032, -4.16),
      dirtyRot: new THREE.Euler(0.02 * (i - 1.5), i * 0.4, 0.03 * (i % 2 ? 1 : -1)),
      washPos: new THREE.Vector3(2.45, 1.01, -4.21),
      cleanPos: new THREE.Vector3(3.31 + i * 0.095, 1.13, -4.16),
      cleanRot: new THREE.Euler(0, 0, Math.PI / 2 - 0.14),
    });
  }

  root.add(
    sinkBasin,
    sinkApron,
    faucetPipeBase,
    faucetNeck,
    faucetLeverPivot,
    waterStream,
    sinkWaterPool,
    rippleRing,
    rackBase,
    soapBottle,
    bubbleGroup,
  );

  let isTapOn = false;
  toggles.push({
    id: 'k_tap',
    labelOn: 'Turn Off Tap [E]',
    labelOff: 'Turn On Tap [E]',
    isOn: () => isTapOn,
    toggle: () => {
      isTapOn = !isTapOn;
    },
    worldPos: new THREE.Vector3(2.45, 1.18, -4.22),
    maxDist: 3.1,
    spotIds: ['k_sink'],
  });

  const sinkHitbox = makeHitbox(1.9, 1.0, 1.0, 2.45, 1.15, -4.16, 'k_sink');
  root.add(sinkHitbox);
  hitboxes.push(sinkHitbox);
  const sinkBeacon = makeSpotBeacon(new THREE.Vector3(2.45, 1.72, -4.16));
  root.add(sinkBeacon);

  const sinkInitial = completedIds.has('k_sink') ? 1 : 0;
  const applySink = (p: number, isWorking: boolean, _dt: number, elapsed: number) => {
    // Auto turn off tap once all 4 plates are placed in rack unless user turns it back on
    if (p >= 1 && isWorking) {
      isTapOn = false;
    }

    const tapActive = isTapOn;
    waterStream.visible = tapActive;
    rippleRing.visible = tapActive;
    bubbleGroup.visible = tapActive && isWorking && p < 1;
    faucetLeverPivot.rotation.z = THREE.MathUtils.lerp(
      faucetLeverPivot.rotation.z,
      tapActive ? -0.78 : 0,
      0.25,
    );
    (sinkWaterPool.material as THREE.MeshStandardMaterial).opacity = tapActive
      ? 0.52 + Math.sin(elapsed * 7) * 0.06
      : 0;

    if (tapActive) {
      waterStream.scale.set(
        1 + Math.sin(elapsed * 26) * 0.09,
        1,
        1 + Math.cos(elapsed * 22) * 0.09,
      );
      const rip = (elapsed * 1.4) % 1;
      rippleRing.scale.setScalar(1 + rip * 2.6);
      (rippleRing.material as THREE.MeshBasicMaterial).opacity = (1 - rip) * 0.7;
    }
    if (bubbleGroup.visible) {
      bubbles.forEach((b, idx) => {
        b.position.y = (elapsed * 0.45 + idx * 0.14) % 0.3;
        b.scale.setScalar(0.8 + Math.sin(elapsed * 6 + idx) * 0.25);
      });
    }

    // Sequentially place and wash each of the 4 plates (0..0.25, 0.25..0.5, 0.5..0.75, 0.75..1.0)
    const slice = 0.25;
    plates.forEach((pl, i) => {
      const start = i * slice;
      const local = THREE.MathUtils.clamp((p - start) / slice, 0, 1);

      if (local <= 0) {
        pl.mesh.position.copy(pl.dirtyPos);
        pl.mesh.rotation.copy(pl.dirtyRot);
        (pl.grime.material as THREE.MeshBasicMaterial).opacity = 0.95;
        pl.grime.visible = true;
      } else if (local < 0.22) {
        // Lift & place plate under faucet stream
        const t = local / 0.22;
        pl.mesh.position.lerpVectors(pl.dirtyPos, pl.washPos, t);
        pl.mesh.position.y += Math.sin(t * Math.PI) * 0.12;
        pl.mesh.rotation.set(
          THREE.MathUtils.lerp(pl.dirtyRot.x, 0, t),
          THREE.MathUtils.lerp(pl.dirtyRot.y, 0, t),
          THREE.MathUtils.lerp(pl.dirtyRot.z, 0, t),
        );
        (pl.grime.material as THREE.MeshBasicMaterial).opacity = 0.95;
        pl.grime.visible = true;
      } else if (local < 0.75) {
        // Scrubbing under running water! Plate tilts gently as grime fades
        const scrubT = (local - 0.22) / 0.53;
        pl.mesh.position.copy(pl.washPos);
        pl.mesh.position.x += Math.sin(elapsed * 14) * 0.015;
        pl.mesh.rotation.set(0.18 * Math.sin(elapsed * 10), 0, 0.16 * Math.cos(elapsed * 12));
        (pl.grime.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.95 * (1 - scrubT));
        pl.grime.visible = scrubT < 0.95;
      } else if (local < 1) {
        // Move clean plate into dish drying rack!
        const placeT = (local - 0.75) / 0.25;
        pl.mesh.position.lerpVectors(pl.washPos, pl.cleanPos, placeT);
        pl.mesh.position.y += Math.sin(placeT * Math.PI) * 0.16;
        pl.mesh.rotation.set(
          0,
          0,
          THREE.MathUtils.lerp(0, pl.cleanRot.z, placeT),
        );
        pl.grime.visible = false;
      } else {
        pl.mesh.position.copy(pl.cleanPos);
        pl.mesh.rotation.copy(pl.cleanRot);
        pl.grime.visible = false;
      }
    });

    sinkBeacon.visible = p < 1;
  };
  applySink(sinkInitial, false, 0, 0);
  spots.push({
    id: 'k_sink',
    hitbox: sinkHitbox,
    worldPos: sinkCenter,
    maxDist: 3.0,
    progress: sinkInitial,
    beacon: sinkBeacon,
    requiresToggleId: 'k_tap',
    subLabel: () => {
      const washed = Math.min(4, Math.floor(sinkInitial >= 1 ? 4 : spots[0]?.progress * 4 || 0));
      return isTapOn
        ? `Tap ON · Place & wash plates (${washed}/4)`
        : `Step 1: Press [E] to turn on tap pipe`;
    },
    updateVisual: applySink,
  });

  // --- SPOT 2: MARBLE ISLAND SPILLS, CUTTING BOARD & DIRTY MUGS (Towel) ---
  const islandSpills: THREE.Mesh[] = [];
  for (const [sx, sz, sc] of [
    [-0.65, -0.58, 0.52],
    [0.52, -0.35, 0.42],
    [0.05, -0.78, 0.36],
  ]) {
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(sc, sc),
      new THREE.MeshBasicMaterial({
        map: textures.messySpill,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      }),
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(sx, 0.976, sz);
    root.add(decal);
    islandSpills.push(decal);
  }
  const islandCrumbs: THREE.Mesh[] = [];
  const crumbMat = new THREE.MeshStandardMaterial({ color: 0xb88b58, roughness: 0.95 });
  for (let c = 0; c < 12; c++) {
    const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.015, 0), crumbMat);
    cr.position.set(-0.9 + (c % 6) * 0.36, 0.985, -0.72 + Math.floor(c / 6) * 0.42);
    root.add(cr);
    islandCrumbs.push(cr);
  }

  const strayMugs: THREE.Group[] = [];
  for (const [mx, mz, col] of [
    [-0.45, -0.3, 0xc26e4a],
    [0.72, -0.68, 0x4b7458],
  ] as Array<[number, number, number]>) {
    const mg = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.042, 0.105, 16),
      new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, clearcoat: 0.6 }),
    );
    cup.position.y = 0.052;
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.028, 0.007, 8, 12, Math.PI),
      new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25 }),
    );
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.048, 0.055, 0);
    mg.add(cup, handle);
    mg.position.set(mx, 0.975, mz);
    root.add(mg);
    strayMugs.push(mg);
  }

  // Sculpted Herb Plant Centerpiece on Island
  const islandHerb = createPottedPlant(0.45);
  islandHerb.position.set(0, 0.975, -0.5);
  root.add(islandHerb);

  const islandHitbox = makeHitbox(2.7, 0.65, 1.35, 0, 1.05, -0.5, 'k_island');
  root.add(islandHitbox);
  hitboxes.push(islandHitbox);
  const islandBeacon = makeSpotBeacon(new THREE.Vector3(0, 1.58, -0.5));
  root.add(islandBeacon);
  const islandInitial = completedIds.has('k_island') ? 1 : 0;
  const applyIsland = (p: number) => {
    islandSpills.forEach((s) => {
      (s.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
      s.visible = p < 0.98;
    });
    islandCrumbs.forEach((cr, idx) => {
      const s = Math.max(0.001, 1 - Math.max(0, (p - (idx / 12) * 0.3) * 1.5));
      cr.scale.setScalar(s);
      cr.visible = s > 0.02;
    });
    strayMugs.forEach((m) => {
      m.scale.setScalar(Math.max(0.001, 1 - p));
      m.visible = p < 0.96;
    });
    islandBeacon.visible = p < 1;
  };
  applyIsland(islandInitial);
  spots.push({
    id: 'k_island',
    hitbox: islandHitbox,
    worldPos: new THREE.Vector3(0, 0.98, -0.5),
    maxDist: 2.9,
    progress: islandInitial,
    beacon: islandBeacon,
    updateVisual: applyIsland,
  });

  // --- SPOT 3: PANTRY SHELVES ON WEST WALL (Hand) ---
  colliders.push({ minX: -4.65, maxX: -3.65, minZ: -2.0, maxZ: 1.5 });
  const shelfUnit = new THREE.Group();
  shelfUnit.position.set(-4.3, 0, -0.25);
  for (const sz of [-1.15, 1.15]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.3, 0.06), walnutMat);
    post.position.set(0, 1.15, sz);
    post.castShadow = true;
    shelfUnit.add(post);
  }
  const shelfHeights = [0.65, 1.25, 1.85];
  shelfHeights.forEach((sy) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 2.35), walnutMat);
    plank.position.set(0, sy, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelfUnit.add(plank);
  });
  root.add(shelfUnit);

  const jars: Array<{
    mesh: THREE.Group;
    messyPos: THREE.Vector3;
    messyRot: THREE.Euler;
    cleanPos: THREE.Vector3;
  }> = [];
  const jarColors = [0xd48c46, 0x4e7c59, 0xb8524c, 0xe0b958, 0x5c7c99, 0x9c6c46];
  for (let row = 0; row < 2; row++) {
    const sy = shelfHeights[row + 1] + 0.025;
    for (let j = 0; j < 4; j++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        j % 2 === 0
          ? new THREE.BoxGeometry(0.14, 0.24, 0.16)
          : new THREE.CylinderGeometry(0.065, 0.065, 0.2, 14),
        new THREE.MeshPhysicalMaterial({
          color: jarColors[(row * 4 + j) % jarColors.length],
          roughness: 0.35,
          clearcoat: 0.4,
        }),
      );
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.025, 14),
        brassMat,
      );
      lid.position.y = j % 2 === 0 ? 0.13 : 0.11;
      g.add(body, lid);

      const hOffset = j % 2 === 0 ? 0.12 : 0.1;
      const cleanPos = new THREE.Vector3(-4.28, sy + hOffset, -0.82 + j * 0.5);
      const messyPos = new THREE.Vector3(
        -4.18 + ((j % 2) - 0.5) * 0.07,
        sy + (j === 1 ? 0.065 : hOffset),
        -0.85 + j * 0.48 + (row === 0 ? 0.08 : -0.06),
      );
      const messyRot = new THREE.Euler(
        j === 1 ? Math.PI / 2 - 0.1 : (j - 1.5) * 0.24,
        (j - 1) * 0.45,
        j === 2 ? 0.32 : -0.25,
      );
      root.add(g);
      jars.push({ mesh: g, messyPos, messyRot, cleanPos });
    }
  }
  const shelfHitbox = makeHitbox(0.85, 1.9, 2.35, -4.25, 1.35, -0.25, 'k_shelf');
  root.add(shelfHitbox);
  hitboxes.push(shelfHitbox);
  const shelfBeacon = makeSpotBeacon(new THREE.Vector3(-3.88, 2.18, -0.25));
  root.add(shelfBeacon);
  const shelfInitial = completedIds.has('k_shelf') ? 1 : 0;
  const applyShelf = (p: number) => {
    jars.forEach((jr) => {
      jr.mesh.position.lerpVectors(jr.messyPos, jr.cleanPos, p);
      jr.mesh.rotation.set(
        THREE.MathUtils.lerp(jr.messyRot.x, 0, p),
        THREE.MathUtils.lerp(jr.messyRot.y, 0, p),
        THREE.MathUtils.lerp(jr.messyRot.z, 0, p),
      );
    });
    shelfBeacon.visible = p < 1;
  };
  applyShelf(shelfInitial);
  spots.push({
    id: 'k_shelf',
    hitbox: shelfHitbox,
    worldPos: new THREE.Vector3(-4.1, 1.35, -0.25),
    maxDist: 2.9,
    progress: shelfInitial,
    beacon: shelfBeacon,
    updateVisual: applyShelf,
  });

  // --- SPOT 4: GAS RANGE & STOVE (Sponge) ---
  const stoveBody = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.94, 0.9), steelMat);
  stoveBody.position.set(0.3, 0.47, -4.18);
  const ovenWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.46),
    new THREE.MeshPhysicalMaterial({ color: 0x161918, roughness: 0.1, clearcoat: 1.0 }),
  );
  ovenWindow.position.set(0.3, 0.52, -3.725);
  root.add(stoveBody, ovenWindow);

  const grateMat = new THREE.MeshStandardMaterial({ color: 0x1e201e, roughness: 0.75 });
  for (const [bx, bz] of [
    [0.04, -4.34],
    [0.56, -4.34],
    [0.04, -4.02],
    [0.56, -4.02],
  ]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), grateMat);
    b.position.set(bx, 0.96, bz);
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.018), grateMat);
    bar1.position.set(bx, 0.972, bz);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.28), grateMat);
    bar2.position.set(bx, 0.972, bz);
    root.add(b, bar1, bar2);
  }
  // Stove Front Control Knobs
  for (let k = 0; k < 4; k++) {
    const knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.03, 14),
      steelMat,
    );
    knob.rotation.x = Math.PI / 2;
    knob.position.set(-0.04 + k * 0.22, 0.87, -3.72);
    root.add(knob);
  }
  // Copper Whistling Kettle on Rear-Right Burner
  const kettle = createCopperKettle();
  kettle.position.set(0.56, 0.98, -4.34);
  kettle.rotation.y = -0.45;
  root.add(kettle);

  const skillet = new THREE.Group();
  const pan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.14, 0.045, 20),
    new THREE.MeshStandardMaterial({ color: 0x262827, roughness: 0.35, metalness: 0.78 }),
  );
  const panHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.02, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x262827, roughness: 0.4, metalness: 0.75 }),
  );
  panHandle.position.set(0.24, 0.015, 0);
  skillet.add(pan, panHandle);
  const skilletDirty = new THREE.Vector3(0.2, 0.99, -4.12);
  const skilletClean = new THREE.Vector3(0.04, 0.99, -4.02);
  root.add(skillet);

  const stoveGrime: THREE.Mesh[] = [];
  for (const [gx, gz] of [
    [0.45, -4.2],
    [-0.05, -4.3],
  ]) {
    const g = new THREE.Mesh(
      new THREE.PlaneGeometry(0.35, 0.35),
      new THREE.MeshBasicMaterial({
        map: textures.messySpill,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      }),
    );
    g.rotation.x = -Math.PI / 2;
    g.position.set(gx, 0.955, gz);
    root.add(g);
    stoveGrime.push(g);
  }

  const stoveHitbox = makeHitbox(1.2, 0.9, 0.95, 0.3, 1.1, -4.18, 'k_stove');
  root.add(stoveHitbox);
  hitboxes.push(stoveHitbox);
  const stoveBeacon = makeSpotBeacon(new THREE.Vector3(0.3, 1.62, -4.18));
  root.add(stoveBeacon);
  const stoveInitial = completedIds.has('k_stove') ? 1 : 0;
  const applyStove = (p: number) => {
    stoveGrime.forEach((g) => {
      (g.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
      g.visible = p < 0.98;
    });
    skillet.position.lerpVectors(skilletDirty, skilletClean, p);
    skillet.rotation.y = THREE.MathUtils.lerp(0.65, 0, p);
    stoveBeacon.visible = p < 1;
  };
  applyStove(stoveInitial);
  spots.push({
    id: 'k_stove',
    hitbox: stoveHitbox,
    worldPos: new THREE.Vector3(0.3, 1.0, -4.18),
    maxDist: 2.9,
    progress: stoveInitial,
    beacon: stoveBeacon,
    updateVisual: applyStove,
  });

  // --- SPOT 5: REALISTIC KITCHEN FLOOR DUST PATCHES & CRUMBS (Broom) ---
  const flourPatches: THREE.Mesh[] = [];
  for (const [px, pz, ps] of [
    [-0.45, 1.45, 0.72],
    [0.42, 1.65, 0.65],
    [0.05, 1.28, 0.55],
  ]) {
    const dp = new THREE.Mesh(
      new THREE.PlaneGeometry(ps, ps),
      new THREE.MeshBasicMaterial({
        map: textures.dustPatch,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    dp.rotation.x = -Math.PI / 2;
    dp.position.set(px, 0.006, pz);
    root.add(dp);
    flourPatches.push(dp);
  }
  const floorDebris: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i++) {
    const c = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.025 + (i % 3) * 0.012, 0),
      crumbMat,
    );
    c.position.set(
      -0.85 + ((i * 37) % 26) * 0.075,
      0.016,
      1.15 + ((i * 53) % 16) * 0.06,
    );
    root.add(c);
    floorDebris.push(c);
  }
  const floorHitbox = makeHitbox(2.4, 0.45, 1.5, 0.05, 0.22, 1.55, 'k_floor');
  root.add(floorHitbox);
  hitboxes.push(floorHitbox);
  const floorBeacon = makeSpotBeacon(new THREE.Vector3(0.05, 0.72, 1.55));
  root.add(floorBeacon);
  const floorInitial = completedIds.has('k_floor') ? 1 : 0;
  const applyFloor = (p: number) => {
    flourPatches.forEach((fp) => {
      (fp.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 * (1 - p));
      fp.visible = p < 0.98;
    });
    floorDebris.forEach((c, idx) => {
      const threshold = idx / floorDebris.length;
      const localScale = Math.max(0.001, 1 - Math.max(0, (p - threshold * 0.35) * 1.55));
      c.scale.setScalar(localScale);
      c.visible = localScale > 0.02;
    });
    floorBeacon.visible = p < 1;
  };
  applyFloor(floorInitial);
  spots.push({
    id: 'k_floor',
    hitbox: floorHitbox,
    worldPos: new THREE.Vector3(0.05, 0.1, 1.55),
    maxDist: 3.1,
    progress: floorInitial,
    beacon: floorBeacon,
    updateVisual: applyFloor,
  });

  // Botanical Wall Art & Potted Floor Plant with Contact Shadow
  const art = createFramedWallArt(0.85, 0.65, walnutMat, textures.paintingBotanical);
  art.position.set(-4.66, 1.8, 2.2);
  art.rotation.y = Math.PI / 2;
  const cornerPlant = createPottedPlant(1.1);
  cornerPlant.position.set(3.9, 0, -2.5);
  const plantShadow = createContactShadow(textures.contactShadow, 0.92, 0.92, 0.42);
  plantShadow.position.set(3.9, 0.004, -2.5);
  root.add(art, cornerPlant, plantShadow);

  return {
    root,
    spawnPos: new THREE.Vector3(0, 1.58, 3.0),
    spawnYaw: 0,
    roomBounds: { minX: -4.3, maxX: 4.3, minZ: -4.3, maxZ: 4.3 },
    colliders,
    spots,
    toggles,
    hitboxes,
    sparkleAnchor: (id) =>
      spots.find((s) => s.id === id)?.worldPos ?? new THREE.Vector3(),
    updateAmbient: (_dt, elapsed) => {
      spots.forEach((s, idx) => {
        if (s.beacon.visible) {
          s.beacon.rotation.y = elapsed * 1.6 + idx;
        }
      });
    },
  };
}

function buildBedroomRoom(
  textures: ProceduralTexturePack,
  completedIds: Set<string>,
): BuiltRoom3D {
  const root = new THREE.Group();
  addBaseArchitecture(root, textures, 0xe4e7df, 0xf2f2ec);

  const colliders: ColliderBox[] = [];
  const spots: InteractiveSpot3D[] = [];
  const toggles: RoomToggleAction[] = [];
  const hitboxes: THREE.Mesh[] = [];

  const walnutMat = new THREE.MeshStandardMaterial({
    map: textures.walnutWood,
    roughness: 0.48,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a354,
    metalness: 0.85,
    roughness: 0.25,
  });
  const linenMat = new THREE.MeshStandardMaterial({
    map: textures.linenFabric,
    color: 0xede9df,
    roughness: 0.9,
  });
  const sageMat = new THREE.MeshStandardMaterial({
    map: textures.linenFabric,
    color: 0x4b6a4f,
    roughness: 0.85,
  });

  // Woven Rug under bed
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.02, 3.0),
    new THREE.MeshStandardMaterial({ map: textures.wovenRug, roughness: 0.95 }),
  );
  rug.position.set(0, 0.01, -1.7);
  rug.receiveShadow = true;
  root.add(rug);

  // --- SPOT 1: SCULPTED QUEEN BED + 2 WALNUT NIGHTSTANDS + INTERACTIVE BEDSIDE LAMP ---
  const bedShadow = createContactShadow(textures.contactShadow, 2.45, 2.55, 0.46);
  bedShadow.position.set(0, 0.022, -3.2);
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.3, 2.3), walnutMat);
  bedFrame.position.set(0, 0.22, -3.2);
  bedFrame.castShadow = true;
  for (const [lx, lz] of [
    [-0.95, -4.22],
    [0.95, -4.22],
    [-0.95, -2.18],
    [0.95, -2.18],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.16, 10), walnutMat);
    leg.position.set(lx, 0.08, lz);
    root.add(leg);
  }
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.2, 0.12), walnutMat);
  headboard.position.set(0, 0.68, -4.34);
  headboard.castShadow = true;
  const tuftedPanel = new THREE.Mesh(
    new THREE.BoxGeometry(2.02, 0.88, 0.06),
    linenMat,
  );
  tuftedPanel.position.set(0, 0.74, -4.26);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 2.16), linenMat);
  mattress.position.set(0, 0.48, -3.2);
  mattress.receiveShadow = true;
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.09, 1.54), sageMat);
  duvet.position.set(0, 0.61, -2.85);
  duvet.castShadow = true;
  const sheetCollar = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.098, 0.26), linenMat);
  sheetCollar.position.set(0, 0.615, -3.52);

  const rumple = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), sageMat);
  rumple.position.set(0.18, 0.68, -2.8);
  rumple.scale.set(1.35, 0.36, 1.12);

  const pillowL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.42), linenMat);
  const pillowR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.42), linenMat);
  const throwMat = new THREE.MeshStandardMaterial({
    map: textures.linenFabric,
    color: 0xd9b05c,
    roughness: 0.85,
  });
  const throwPillowL = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.34), throwMat);
  const throwPillowR = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.34), throwMat);
  root.add(
    bedShadow,
    bedFrame,
    headboard,
    tuftedPanel,
    mattress,
    duvet,
    sheetCollar,
    rumple,
    pillowL,
    pillowR,
    throwPillowL,
    throwPillowR,
  );
  colliders.push({ minX: -1.75, maxX: 1.75, minZ: -4.5, maxZ: -1.95 });

  // Matching Walnut Nightstands + Bedside Lamps + Book & Alarm Clock
  let lampOn = true;
  const lampLight = new THREE.PointLight(0xffd79b, 1.35, 5.5, 1.8);
  lampLight.position.set(1.42, 0.98, -4.02);
  root.add(lampLight);
  const lampShades: THREE.Mesh[] = [];
  for (const nx of [-1.42, 1.42]) {
    const nsShadow = createContactShadow(textures.contactShadow, 0.68, 0.64, 0.42);
    nsShadow.position.set(nx, 0.022, -4.02);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.46), walnutMat);
    stand.position.set(nx, 0.28, -4.02);
    stand.castShadow = true;
    const lampBase = createVaseMesh(0x4b6a4f, 0.65);
    lampBase.position.set(nx, 0.56, -4.02);
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0xf4ede0,
      emissive: 0xffd28c,
      emissiveIntensity: 0.45,
      roughness: 0.85,
    });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.2, 18), shadeMat);
    shade.position.set(nx, 0.84, -4.02);
    lampShades.push(shade);
    root.add(nsShadow, stand, lampBase, shade);
  }
  const nightBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.032, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x3b5878, roughness: 0.65 }),
  );
  nightBook.position.set(-1.32, 0.576, -3.9);
  const alarmClock = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.065, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x1e201f, roughness: 0.4 }),
  );
  alarmClock.position.set(-1.5, 0.592, -3.88);
  const clockFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.085, 0.038),
    new THREE.MeshBasicMaterial({ color: 0xffe09c }),
  );
  clockFace.position.set(-1.5, 0.595, -3.854);
  root.add(nightBook, alarmClock, clockFace);

  toggles.push({
    id: 'b_lamp',
    labelOn: 'Turn Off Lamps [E]',
    labelOff: 'Turn On Lamps [E]',
    isOn: () => lampOn,
    toggle: () => {
      lampOn = !lampOn;
      lampLight.intensity = lampOn ? 1.35 : 0;
      lampShades.forEach((sh) => {
        (sh.material as THREE.MeshStandardMaterial).emissiveIntensity = lampOn ? 0.45 : 0;
      });
    },
    worldPos: new THREE.Vector3(1.42, 0.85, -4.02),
    maxDist: 3.3,
  });

  const bedHitbox = makeHitbox(2.2, 0.95, 2.25, 0, 0.78, -3.2, 'b_bed');
  root.add(bedHitbox);
  hitboxes.push(bedHitbox);
  const bedBeacon = makeSpotBeacon(new THREE.Vector3(0, 1.42, -3.1));
  root.add(bedBeacon);
  const bedInitial = completedIds.has('b_bed') ? 1 : 0;
  const applyBed = (p: number) => {
    rumple.scale.set(1.35, Math.max(0.02, 0.36 * (1 - p)), 1.12);
    rumple.visible = p < 0.95;
    pillowL.position.set(
      THREE.MathUtils.lerp(-0.54, -0.48, p),
      THREE.MathUtils.lerp(0.65, 0.68, p),
      THREE.MathUtils.lerp(-3.62, -3.96, p),
    );
    pillowL.rotation.set(
      THREE.MathUtils.lerp(0.15, 0.25, p),
      THREE.MathUtils.lerp(0.55, 0, p),
      THREE.MathUtils.lerp(-0.2, 0, p),
    );
    pillowR.position.set(
      THREE.MathUtils.lerp(0.35, 0.48, p),
      THREE.MathUtils.lerp(0.69, 0.68, p),
      THREE.MathUtils.lerp(-3.4, -3.96, p),
    );
    pillowR.rotation.set(
      THREE.MathUtils.lerp(-0.18, 0.25, p),
      THREE.MathUtils.lerp(-0.65, 0, p),
      THREE.MathUtils.lerp(0.28, 0, p),
    );
    throwPillowL.position.set(
      THREE.MathUtils.lerp(-0.72, -0.44, p),
      THREE.MathUtils.lerp(0.66, 0.68, p),
      THREE.MathUtils.lerp(-3.12, -3.72, p),
    );
    throwPillowL.rotation.set(
      THREE.MathUtils.lerp(0.4, 0.32, p),
      THREE.MathUtils.lerp(-0.7, 0.08, p),
      0,
    );
    throwPillowR.position.set(
      THREE.MathUtils.lerp(0.75, 0.44, p),
      THREE.MathUtils.lerp(0.66, 0.68, p),
      THREE.MathUtils.lerp(-2.95, -3.72, p),
    );
    throwPillowR.rotation.set(
      THREE.MathUtils.lerp(-0.35, 0.32, p),
      THREE.MathUtils.lerp(0.8, -0.08, p),
      0,
    );
    bedBeacon.visible = p < 1;
  };
  applyBed(bedInitial);
  spots.push({
    id: 'b_bed',
    hitbox: bedHitbox,
    worldPos: new THREE.Vector3(0, 0.85, -3.1),
    maxDist: 3.1,
    progress: bedInitial,
    beacon: bedBeacon,
    updateVisual: applyBed,
  });

  // --- SPOT 2: WARDROBE WITH HINGED SWINGING DOORS & FOLDED CLOTHES (Hand) ---
  colliders.push({ minX: -4.65, maxX: -3.55, minZ: -2.4, maxZ: 0.4 });
  const wardGroup = new THREE.Group();
  wardGroup.position.set(-4.2, 0, -1.0);
  const wardBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.32, 2.04), walnutMat);
  wardBack.position.set(-0.35, 1.16, 0);
  const wardSideL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.32, 0.06), walnutMat);
  wardSideL.position.set(0, 1.16, -1.0);
  const wardSideR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.32, 0.06), walnutMat);
  wardSideR.position.set(0, 1.16, 1.0);
  const wardTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 2.1), walnutMat);
  wardTop.position.set(0, 2.34, 0);
  wardGroup.add(wardBack, wardSideL, wardSideR, wardTop);

  const wardShelves = [0.65, 1.25, 1.78];
  wardShelves.forEach((sy) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.04, 1.94), walnutMat);
    sh.position.set(0, sy, 0);
    wardGroup.add(sh);
  });

  // Brass Hanging Rod + 3 Shirts on Hangers in Upper Wardrobe Compartment
  const hangerRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 1.92, 10),
    brassMat,
  );
  hangerRod.rotation.x = Math.PI / 2;
  hangerRod.position.set(0.02, 2.21, 0);
  wardGroup.add(hangerRod);
  for (const [hz, hcol] of [
    [-0.55, 0x4c7c59],
    [-0.22, 0x627c9c],
    [0.12, 0xd8a84e],
  ] as Array<[number, number]>) {
    const hanger = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8),
      walnutMat,
    );
    hanger.rotation.z = Math.PI / 2;
    hanger.position.set(0.02, 2.15, hz);
    const shirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.32, 0.055),
      new THREE.MeshStandardMaterial({ map: textures.linenFabric, color: hcol, roughness: 0.85 }),
    );
    shirt.position.set(0.02, 1.98, hz);
    wardGroup.add(hanger, shirt);
  }

  // Hinged Closet Doors (swing open smoothly when player walks close!)
  const doorPivotL = new THREE.Group();
  doorPivotL.position.set(0.35, 1.16, -0.97);
  const doorMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.2, 0.96), walnutMat);
  doorMeshL.position.set(0, 0, 0.48);
  const doorKnobL = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), brassMat);
  doorKnobL.position.set(0.035, 0, 0.85);
  doorPivotL.add(doorMeshL, doorKnobL);

  const doorPivotR = new THREE.Group();
  doorPivotR.position.set(0.35, 1.16, 0.97);
  const doorMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.2, 0.96), walnutMat);
  doorMeshR.position.set(0, 0, -0.48);
  const doorKnobR = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), brassMat);
  doorKnobR.position.set(0.035, 0, -0.85);
  doorPivotR.add(doorMeshR, doorKnobR);
  wardGroup.add(doorPivotL, doorPivotR);
  root.add(wardGroup);

  const foldedStacks: Array<{
    mesh: THREE.Mesh;
    messyPos: THREE.Vector3;
    messyRot: THREE.Euler;
    cleanPos: THREE.Vector3;
  }> = [];
  const shirtCols = [0x4c7c59, 0xd8a84e, 0x627c9c, 0xc46b54, 0x89a882, 0xd4cfc4];
  for (let i = 0; i < 6; i++) {
    const sh = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.075, 0.36),
      new THREE.MeshStandardMaterial({
        map: textures.linenFabric,
        color: shirtCols[i],
        roughness: 0.85,
      }),
    );
    const shelfIdx = i < 3 ? 0 : 1;
    const slotIdx = i % 3;
    const cleanPos = new THREE.Vector3(
      -4.15,
      wardShelves[shelfIdx] + 0.06 + (slotIdx % 2) * 0.075,
      -1.55 + slotIdx * 0.52,
    );
    const messyPos = new THREE.Vector3(
      -4.02 + (i % 2) * 0.06,
      wardShelves[shelfIdx] + 0.07,
      -1.6 + slotIdx * 0.5,
    );
    const messyRot = new THREE.Euler(0.25 * (i % 2 ? 1 : -1), 0.55 - i * 0.2, 0.32);
    root.add(sh);
    foldedStacks.push({ mesh: sh, messyPos, messyRot, cleanPos });
  }

  const wardHitbox = makeHitbox(0.95, 2.0, 2.1, -4.15, 1.25, -1.0, 'b_wardrobe');
  root.add(wardHitbox);
  hitboxes.push(wardHitbox);
  const wardBeacon = makeSpotBeacon(new THREE.Vector3(-3.68, 2.02, -1.0));
  root.add(wardBeacon);
  const wardInitial = completedIds.has('b_wardrobe') ? 1 : 0;
  const applyWardrobe = (p: number) => {
    foldedStacks.forEach((fs) => {
      fs.mesh.position.lerpVectors(fs.messyPos, fs.cleanPos, p);
      fs.mesh.rotation.set(
        THREE.MathUtils.lerp(fs.messyRot.x, 0, p),
        THREE.MathUtils.lerp(fs.messyRot.y, 0, p),
        THREE.MathUtils.lerp(fs.messyRot.z, 0, p),
      );
    });
    wardBeacon.visible = p < 1;
  };
  applyWardrobe(wardInitial);
  spots.push({
    id: 'b_wardrobe',
    hitbox: wardHitbox,
    worldPos: new THREE.Vector3(-3.95, 1.25, -1.0),
    maxDist: 3.0,
    progress: wardInitial,
    beacon: wardBeacon,
    updateVisual: applyWardrobe,
  });

  // --- SPOT 3: WALNUT STUDY DESK + SCULPTED ERGONOMIC DESK CHAIR + LAPTOP (Towel) ---
  colliders.push({ minX: 3.25, maxX: 4.6, minZ: -2.25, maxZ: 0.45 });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.055, 1.9), walnutMat);
  deskTop.position.set(4.1, 0.76, -0.9);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  root.add(deskTop);
  for (const lz of [-1.74, -0.06]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.75, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x222620, roughness: 0.4, metalness: 0.6 }),
    );
    leg.position.set(4.1, 0.375, lz);
    root.add(leg);
  }
  // Sculpted Swivel Desk Chair tucked beside desk + Contact Shadow
  const deskChair = createDeskChair(
    walnutMat,
    sageMat,
    new THREE.MeshStandardMaterial({ color: 0x282c28, metalness: 0.75, roughness: 0.3 }),
    textures.contactShadow,
  );
  deskChair.position.set(3.25, 0, -0.9);
  deskChair.rotation.y = Math.PI / 2 - 0.35;
  root.add(deskChair);

  // Desk Blotter, Glowing Laptop Screen, Mouse, Ceramic Mug & Brass Task Lamp
  const deskBlotter = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.006, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x2c362e, roughness: 0.85 }),
  );
  deskBlotter.position.set(4.12, 0.79, -0.95);
  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.014, 0.38),
    new THREE.MeshStandardMaterial({ color: 0xc2c6c3, metalness: 0.85, roughness: 0.25 }),
  );
  laptopBase.position.set(4.18, 0.798, -0.95);
  const laptopScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.24, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x1e2224, roughness: 0.2, metalness: 0.5 }),
  );
  laptopScreen.position.set(4.33, 0.91, -0.95);
  laptopScreen.rotation.z = -0.18;
  const laptopDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, 0.21),
    new THREE.MeshStandardMaterial({
      map: textures.laptopScreen,
      emissiveMap: textures.laptopScreen,
      emissive: 0xffffff,
      emissiveIntensity: 0.52,
      roughness: 0.18,
    }),
  );
  laptopDisplay.position.set(-0.008, 0, 0);
  laptopDisplay.rotation.y = -Math.PI / 2;
  laptopScreen.add(laptopDisplay);

  const deskMouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.022, 0.055),
    new THREE.MeshStandardMaterial({ color: 0xd8dcd8, roughness: 0.3 }),
  );
  deskMouse.position.set(4.14, 0.802, -0.66);
  const taskLampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.085, 0.02, 16),
    brassMat,
  );
  taskLampBase.position.set(4.24, 0.8, -1.56);
  const taskLampStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.38, 8),
    brassMat,
  );
  taskLampStem.position.set(4.24, 0.99, -1.56);
  const taskLampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.095, 0.11, 16),
    new THREE.MeshStandardMaterial({ color: 0x38573d, roughness: 0.4 }),
  );
  taskLampShade.position.set(4.14, 1.15, -1.48);
  taskLampShade.rotation.z = 0.55;
  root.add(deskBlotter, laptopBase, laptopScreen, deskMouse, taskLampBase, taskLampStem, taskLampShade);

  const deskStain = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    new THREE.MeshBasicMaterial({
      map: textures.messySpill,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }),
  );
  deskStain.rotation.x = -Math.PI / 2;
  deskStain.position.set(3.92, 0.795, -0.65);
  root.add(deskStain);

  const deskHitbox = makeHitbox(1.05, 0.85, 1.95, 4.05, 0.95, -0.9, 'b_desk');
  root.add(deskHitbox);
  hitboxes.push(deskHitbox);
  const deskBeacon = makeSpotBeacon(new THREE.Vector3(3.88, 1.38, -0.9));
  root.add(deskBeacon);
  const deskInitial = completedIds.has('b_desk') ? 1 : 0;
  const applyDesk = (p: number) => {
    (deskStain.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
    deskStain.visible = p < 0.98;
    deskBeacon.visible = p < 1;
  };
  applyDesk(deskInitial);
  spots.push({
    id: 'b_desk',
    hitbox: deskHitbox,
    worldPos: new THREE.Vector3(3.95, 0.95, -0.9),
    maxDist: 2.9,
    progress: deskInitial,
    beacon: deskBeacon,
    updateVisual: applyDesk,
  });

  // --- SPOT 4: SCATTERED CLOTHES -> HAMPER (Hand) ---
  const hamper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.58, 18),
    new THREE.MeshStandardMaterial({ map: textures.wovenRug, color: 0xc2ab88, roughness: 0.92 }),
  );
  hamper.position.set(-2.3, 0.29, 1.65);
  hamper.castShadow = true;
  root.add(hamper);
  const floorClothes: Array<{
    mesh: THREE.Mesh;
    dirtyPos: THREE.Vector3;
    cleanPos: THREE.Vector3;
  }> = [];
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.06, 0.26),
      new THREE.MeshStandardMaterial({
        map: textures.linenFabric,
        color: shirtCols[i],
        roughness: 0.9,
      }),
    );
    c.rotation.y = i * 0.8;
    root.add(c);
    floorClothes.push({
      mesh: c,
      dirtyPos: new THREE.Vector3(-1.45 + (i % 2) * 0.55, 0.03, 1.15 + i * 0.28),
      cleanPos: new THREE.Vector3(-2.3, 0.45 + i * 0.03, 1.65),
    });
  }
  const clothesHitbox = makeHitbox(1.5, 0.6, 1.4, -1.6, 0.35, 1.45, 'b_clothes');
  root.add(clothesHitbox);
  hitboxes.push(clothesHitbox);
  const clothesBeacon = makeSpotBeacon(new THREE.Vector3(-1.5, 0.82, 1.45));
  root.add(clothesBeacon);
  const clothesInitial = completedIds.has('b_clothes') ? 1 : 0;
  const applyClothes = (p: number) => {
    floorClothes.forEach((fc) => {
      fc.mesh.position.lerpVectors(fc.dirtyPos, fc.cleanPos, p);
      fc.mesh.scale.setScalar(Math.max(0.55, 1 - p * 0.45));
    });
    clothesBeacon.visible = p < 1;
  };
  applyClothes(clothesInitial);
  spots.push({
    id: 'b_clothes',
    hitbox: clothesHitbox,
    worldPos: new THREE.Vector3(-1.5, 0.3, 1.45),
    maxDist: 3.0,
    progress: clothesInitial,
    beacon: clothesBeacon,
    updateVisual: applyClothes,
  });

  // --- SPOT 5: BEDROOM FLOOR DUST BUNNIES & DUST PATCHES (Broom) ---
  const bDustPatches: THREE.Mesh[] = [];
  for (const [dx, dz] of [
    [1.4, 0.7],
    [2.05, 1.25],
  ]) {
    const dp = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.68),
      new THREE.MeshBasicMaterial({
        map: textures.dustPatch,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    );
    dp.rotation.x = -Math.PI / 2;
    dp.position.set(dx, 0.006, dz);
    root.add(dp);
    bDustPatches.push(dp);
  }
  const bDust: THREE.Mesh[] = [];
  const dustMat = new THREE.MeshStandardMaterial({ color: 0x9b978d, roughness: 0.98 });
  for (let i = 0; i < 14; i++) {
    const d = new THREE.Mesh(new THREE.DodecahedronGeometry(0.048, 0), dustMat);
    d.position.set(1.15 + (i % 4) * 0.38, 0.026, 0.45 + Math.floor(i / 4) * 0.44);
    root.add(d);
    bDust.push(d);
  }
  const bFloorHitbox = makeHitbox(2.0, 0.45, 1.6, 1.75, 0.25, 1.0, 'b_floor');
  root.add(bFloorHitbox);
  hitboxes.push(bFloorHitbox);
  const bFloorBeacon = makeSpotBeacon(new THREE.Vector3(1.75, 0.72, 1.0));
  root.add(bFloorBeacon);
  const bFloorInitial = completedIds.has('b_floor') ? 1 : 0;
  const applyBFloor = (p: number) => {
    bDustPatches.forEach((dp) => {
      (dp.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.88 * (1 - p));
      dp.visible = p < 0.98;
    });
    bDust.forEach((d, idx) => {
      const s = Math.max(0.001, 1 - Math.max(0, (p - (idx / 14) * 0.35) * 1.55));
      d.scale.setScalar(s);
      d.visible = s > 0.02;
    });
    bFloorBeacon.visible = p < 1;
  };
  applyBFloor(bFloorInitial);
  spots.push({
    id: 'b_floor',
    hitbox: bFloorHitbox,
    worldPos: new THREE.Vector3(1.75, 0.1, 1.0),
    maxDist: 3.1,
    progress: bFloorInitial,
    beacon: bFloorBeacon,
    updateVisual: applyBFloor,
  });

  // Plant + Contact Shadows + Framed Landscape Art + Brass Floor Mirror
  const hamperShadow = createContactShadow(textures.contactShadow, 0.65, 0.65, 0.42);
  hamperShadow.position.set(-2.3, 0.004, 1.65);
  const bedPlant = createPottedPlant(1.15);
  bedPlant.position.set(-3.7, 0, 2.4);
  const bedPlantShadow = createContactShadow(textures.contactShadow, 0.96, 0.96, 0.44);
  bedPlantShadow.position.set(-3.7, 0.004, 2.4);
  const art = createFramedWallArt(1.1, 0.75, walnutMat, textures.paintingLandscape);
  art.position.set(0, 1.95, -4.66);
  const floorMirror = createFloorMirror(brassMat);
  floorMirror.position.set(3.85, 0, 2.75);
  floorMirror.rotation.y = -Math.PI * 0.76;
  floorMirror.rotation.x = -0.05;
  root.add(hamperShadow, bedPlant, bedPlantShadow, art, floorMirror);

  return {
    root,
    spawnPos: new THREE.Vector3(0, 1.58, 3.1),
    spawnYaw: 0,
    roomBounds: { minX: -4.3, maxX: 4.3, minZ: -4.3, maxZ: 4.3 },
    colliders,
    spots,
    toggles,
    hitboxes,
    sparkleAnchor: (id) =>
      spots.find((s) => s.id === id)?.worldPos ?? new THREE.Vector3(),
    updateAmbient: (_dt, elapsed, playerPos) => {
      // Smoothly swing closet doors open as player approaches the wardrobe!
      const distWard = Math.hypot(playerPos.x + 3.9, playerPos.z + 1.0);
      const targetAngle = distWard < 3.4 ? 1.35 : 0.18;
      doorPivotL.rotation.y = THREE.MathUtils.lerp(doorPivotL.rotation.y, -targetAngle, 0.08);
      doorPivotR.rotation.y = THREE.MathUtils.lerp(doorPivotR.rotation.y, targetAngle, 0.08);

      spots.forEach((s, idx) => {
        if (s.beacon.visible) {
          s.beacon.rotation.y = elapsed * 1.6 + idx;
        }
      });
    },
  };
}

function buildLivingRoom(
  textures: ProceduralTexturePack,
  completedIds: Set<string>,
): BuiltRoom3D {
  const root = new THREE.Group();
  addBaseArchitecture(root, textures, 0xe8eae0, 0xf2f2ec);

  const colliders: ColliderBox[] = [];
  const spots: InteractiveSpot3D[] = [];
  const toggles: RoomToggleAction[] = [];
  const hitboxes: THREE.Mesh[] = [];

  const walnutMat = new THREE.MeshStandardMaterial({
    map: textures.walnutWood,
    roughness: 0.45,
  });
  const marbleMat = new THREE.MeshPhysicalMaterial({
    map: textures.marble,
    roughness: 0.18,
    clearcoat: 0.58,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a354,
    metalness: 0.85,
    roughness: 0.24,
  });
  const sofaMat = new THREE.MeshStandardMaterial({
    map: textures.linenFabric,
    color: 0x4f6852,
    roughness: 0.88,
  });
  const chairFabricMat = new THREE.MeshStandardMaterial({
    map: textures.linenFabric,
    color: 0xdcc7a4,
    roughness: 0.9,
  });

  // --- SPOT 1: WALNUT BOOKSHELF ON WEST WALL (Hand) ---
  colliders.push({ minX: -4.65, maxX: -3.65, minZ: -2.4, maxZ: 0.6 });
  const shelfFrame = new THREE.Group();
  shelfFrame.position.set(-4.25, 0, -0.9);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.28, 2.34), walnutMat);
  back.position.set(-0.24, 1.14, 0);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.28, 0.05), walnutMat);
  sideL.position.set(0, 1.14, -1.16);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.28, 0.05), walnutMat);
  sideR.position.set(0, 1.14, 1.16);
  shelfFrame.add(back, sideL, sideR);
  const tiers = [0.22, 0.78, 1.34, 1.9];
  tiers.forEach((ty) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 2.28), walnutMat);
    p.position.set(0, ty, 0);
    p.castShadow = true;
    p.receiveShadow = true;
    shelfFrame.add(p);
  });
  root.add(shelfFrame);

  // Decorative Lathe Vase & Ceramic Bowl on Shelves
  const shelfVase = createVaseMesh(0xd99b4e, 0.85);
  shelfVase.position.set(-4.22, 1.925, -0.35);
  const shelfBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.08, 0.09, 18),
    new THREE.MeshPhysicalMaterial({ color: 0x4b6a4f, roughness: 0.25, clearcoat: 0.6 }),
  );
  shelfBowl.position.set(-4.22, 0.285, -1.25);
  const bookend = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.16, 0.03),
    brassMat,
  );
  bookend.position.set(-4.22, 1.44, -0.56);
  root.add(shelfVase, shelfBowl, bookend);

  const books: Array<{
    mesh: THREE.Mesh;
    messyPos: THREE.Vector3;
    messyRot: THREE.Euler;
    cleanPos: THREE.Vector3;
  }> = [];
  const bookColors = [0xb34c42, 0xd4a442, 0x3b6e52, 0x3b5878, 0x8f5b3a, 0xc7bfb2];
  for (let t = 1; t <= 2; t++) {
    const baseY = tiers[t] + 0.145;
    for (let b = 0; b < 6; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.24, 0.055),
        new THREE.MeshStandardMaterial({
          color: bookColors[(t * 6 + b) % bookColors.length],
          roughness: 0.65,
        }),
      );
      const cleanPos = new THREE.Vector3(-4.22, baseY, -1.6 + b * 0.18);
      const isTilted = b % 2 === 1;
      const messyPos = new THREE.Vector3(
        -4.16,
        isTilted ? baseY - 0.03 : baseY,
        -1.55 + b * 0.2,
      );
      const messyRot = new THREE.Euler(
        isTilted ? 0.45 * (b % 3 === 1 ? 1 : -1) : 0,
        (b % 3 - 1) * 0.35,
        0,
      );
      root.add(book);
      books.push({ mesh: book, messyPos, messyRot, cleanPos });
    }
  }
  const shelfHitbox = makeHitbox(0.85, 2.0, 2.35, -4.2, 1.25, -0.9, 'l_shelf');
  root.add(shelfHitbox);
  hitboxes.push(shelfHitbox);
  const shelfBeacon = makeSpotBeacon(new THREE.Vector3(-3.75, 2.18, -0.9));
  root.add(shelfBeacon);
  const lShelfInit = completedIds.has('l_shelf') ? 1 : 0;
  const applyLShelf = (p: number) => {
    books.forEach((bk) => {
      bk.mesh.position.lerpVectors(bk.messyPos, bk.cleanPos, p);
      bk.mesh.rotation.set(
        THREE.MathUtils.lerp(bk.messyRot.x, 0, p),
        THREE.MathUtils.lerp(bk.messyRot.y, 0, p),
        THREE.MathUtils.lerp(bk.messyRot.z, 0, p),
      );
    });
    shelfBeacon.visible = p < 1;
  };
  applyLShelf(lShelfInit);
  spots.push({
    id: 'l_shelf',
    hitbox: shelfHitbox,
    worldPos: new THREE.Vector3(-3.95, 1.3, -0.9),
    maxDist: 3.0,
    progress: lShelfInit,
    beacon: shelfBeacon,
    updateVisual: applyLShelf,
  });

  // --- SPOT 2: SCULPTED MODULAR SOFA + ACCENT ARMCHAIR + INTERACTIVE ARC LAMP ---
  colliders.push({ minX: -1.85, maxX: 1.85, minZ: -4.35, maxZ: -2.75 });
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.22, 1.08), sofaMat);
  sofaBase.position.set(0, 0.23, -3.5);
  sofaBase.castShadow = true;
  for (const [lx, lz] of [
    [-1.45, -3.95],
    [1.45, -3.95],
    [-1.45, -3.05],
    [1.45, -3.05],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.14, 10), walnutMat);
    leg.position.set(lx, 0.07, lz);
    root.add(leg);
  }
  for (let s = -1; s <= 1; s++) {
    const seatCush = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.88), sofaMat);
    seatCush.position.set(s * 0.94, 0.41, -3.44);
    seatCush.castShadow = true;
    const backCush = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.48, 0.18), sofaMat);
    backCush.position.set(s * 0.94, 0.68, -3.86);
    backCush.rotation.x = -0.14;
    root.add(seatCush, backCush);
  }
  const sofaBackFrame = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.56, 0.16), sofaMat);
  sofaBackFrame.position.set(0, 0.52, -3.98);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 1.08), sofaMat);
  armL.position.set(-1.53, 0.41, -3.5);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 1.08), sofaMat);
  armR.position.set(1.53, 0.41, -3.5);
  const sofaShadow = createContactShadow(textures.contactShadow, 3.6, 1.45, 0.45);
  sofaShadow.position.set(0, 0.022, -3.5);
  const throwBlanket = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.16, 0.56),
    new THREE.MeshStandardMaterial({ map: textures.wovenRug, color: 0xe6dcc8, roughness: 0.94 }),
  );
  throwBlanket.position.set(1.53, 0.68, -3.45);
  throwBlanket.rotation.z = -0.08;
  root.add(sofaShadow, sofaBase, sofaBackFrame, armL, armR, throwBlanket);

  // Sculpted Accent Armchair + Round Walnut Side Table
  const loungeChair = createLoungeArmchair(
    walnutMat,
    chairFabricMat,
    textures.contactShadow,
  );
  loungeChair.position.set(-2.35, 0, -2.05);
  loungeChair.rotation.y = Math.PI / 3;
  const sideTableTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.032, 22),
    walnutMat,
  );
  sideTableTop.position.set(-2.72, 0.52, -2.92);
  sideTableTop.castShadow = true;
  const sideTableLeg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.02, 0.51, 10),
    brassMat,
  );
  sideTableLeg.position.set(-2.72, 0.255, -2.92);
  const sideTableCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.035, 0.085, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xf4f1ea, roughness: 0.2, clearcoat: 0.7 }),
  );
  sideTableCup.position.set(-2.72, 0.578, -2.92);
  root.add(loungeChair, sideTableTop, sideTableLeg, sideTableCup);
  colliders.push({ minX: -2.75, maxX: -1.9, minZ: -2.45, maxZ: -1.65 });

  // Brass Arc Floor Lamp next to Sofa + Toggle [E]
  let floorLampOn = true;
  const arcLight = new THREE.PointLight(0xffd79b, 1.4, 6, 1.7);
  arcLight.position.set(2.15, 1.85, -3.0);
  root.add(arcLight);
  const lampBaseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.24, 0.04, 20),
    marbleMat,
  );
  lampBaseDisc.position.set(2.45, 0.02, -3.7);
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.45, 0.04, -3.7),
    new THREE.Vector3(2.45, 1.4, -3.6),
    new THREE.Vector3(2.3, 2.08, -3.28),
    new THREE.Vector3(2.15, 1.98, -3.0),
  ]);
  const arcPole = new THREE.Mesh(
    new THREE.TubeGeometry(arcCurve, 24, 0.015, 10, false),
    brassMat,
  );
  const arcShade = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
    new THREE.MeshStandardMaterial({
      color: 0xf4ede0,
      emissive: 0xffd28c,
      emissiveIntensity: 0.5,
      side: THREE.DoubleSide,
    }),
  );
  arcShade.position.set(2.15, 1.92, -3.0);
  root.add(lampBaseDisc, arcPole, arcShade);

  toggles.push({
    id: 'l_lamp',
    labelOn: 'Turn Off Floor Lamp [E]',
    labelOff: 'Turn On Floor Lamp [E]',
    isOn: () => floorLampOn,
    toggle: () => {
      floorLampOn = !floorLampOn;
      arcLight.intensity = floorLampOn ? 1.4 : 0;
      (arcShade.material as THREE.MeshStandardMaterial).emissiveIntensity =
        floorLampOn ? 0.5 : 0;
    },
    worldPos: new THREE.Vector3(2.25, 1.1, -3.35),
    maxDist: 3.4,
  });

  const cushionMat = new THREE.MeshStandardMaterial({
    map: textures.linenFabric,
    color: 0xe5c16c,
    roughness: 0.85,
  });
  const cushion1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.14), cushionMat);
  const cushion2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.14), cushionMat);
  root.add(cushion1, cushion2);

  const sofaHitbox = makeHitbox(3.3, 0.95, 1.25, 0, 0.65, -3.45, 'l_sofa');
  root.add(sofaHitbox);
  hitboxes.push(sofaHitbox);
  const sofaBeacon = makeSpotBeacon(new THREE.Vector3(0, 1.32, -3.45));
  root.add(sofaBeacon);
  const lSofaInit = completedIds.has('l_sofa') ? 1 : 0;
  const applyLSofa = (p: number) => {
    cushion1.position.set(
      THREE.MathUtils.lerp(-0.98, -1.15, p),
      THREE.MathUtils.lerp(0.24, 0.62, p),
      THREE.MathUtils.lerp(-2.5, -3.6, p),
    );
    cushion1.rotation.set(
      THREE.MathUtils.lerp(1.2, 0.2, p),
      THREE.MathUtils.lerp(0.6, 0.35, p),
      THREE.MathUtils.lerp(0.4, 0, p),
    );
    cushion2.position.set(
      THREE.MathUtils.lerp(0.45, 1.15, p),
      THREE.MathUtils.lerp(0.5, 0.62, p),
      THREE.MathUtils.lerp(-3.2, -3.6, p),
    );
    cushion2.rotation.set(
      THREE.MathUtils.lerp(-0.95, 0.2, p),
      THREE.MathUtils.lerp(-0.4, -0.35, p),
      THREE.MathUtils.lerp(-0.5, 0, p),
    );
    sofaBeacon.visible = p < 1;
  };
  applyLSofa(lSofaInit);
  spots.push({
    id: 'l_sofa',
    hitbox: sofaHitbox,
    worldPos: new THREE.Vector3(0, 0.6, -3.45),
    maxDist: 3.1,
    progress: lSofaInit,
    beacon: sofaBeacon,
    updateVisual: applyLSofa,
  });

  // --- SPOT 3: SCULPTED MARBLE & BRASS COFFEE TABLE + VASE (Towel) ---
  colliders.push({ minX: -1.0, maxX: 1.0, minZ: -2.0, maxZ: -0.68 });
  const tableShadow = createContactShadow(textures.contactShadow, 1.95, 1.22, 0.44);
  tableShadow.position.set(0, 0.022, -1.32);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 0.98), marbleMat);
  tableTop.position.set(0, 0.45, -1.32);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  const brassApron = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.03, 0.84), brassMat);
  brassApron.position.set(0, 0.41, -1.32);
  root.add(tableShadow, tableTop, brassApron);
  for (const [lx, lz] of [
    [-0.72, -1.7],
    [0.72, -1.7],
    [-0.72, -0.94],
    [0.72, -0.94],
  ]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.014, 0.41, 10),
      brassMat,
    );
    leg.position.set(lx, 0.205, lz);
    root.add(leg);
  }
  const tableTray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.21, 0.018, 22),
    walnutMat,
  );
  tableTray.position.set(-0.5, 0.488, -1.32);
  const tableVase = createVaseMesh(0x4b6a4f, 0.72);
  tableVase.position.set(-0.54, 0.495, -1.4);
  const candleJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.042, 0.085, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xf6eedc, roughness: 0.2, clearcoat: 0.7 }),
  );
  candleJar.position.set(-0.42, 0.538, -1.24);
  const candleGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd27a }),
  );
  candleGlow.position.set(-0.42, 0.59, -1.24);
  root.add(tableTray, tableVase, candleJar, candleGlow);

  const tableStain = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    new THREE.MeshBasicMaterial({
      map: textures.messySpill,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }),
  );
  tableStain.rotation.x = -Math.PI / 2;
  tableStain.position.set(-0.18, 0.485, -1.24);
  root.add(tableStain);
  const mags: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const mag = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.015, 0.32),
      new THREE.MeshStandardMaterial({ color: bookColors[i], roughness: 0.55 }),
    );
    root.add(mag);
    mags.push(mag);
  }
  const tableHitbox = makeHitbox(1.75, 0.55, 1.05, 0, 0.55, -1.32, 'l_table');
  root.add(tableHitbox);
  hitboxes.push(tableHitbox);
  const tableBeacon = makeSpotBeacon(new THREE.Vector3(0, 1.02, -1.32));
  root.add(tableBeacon);
  const lTableInit = completedIds.has('l_table') ? 1 : 0;
  const applyLTable = (p: number) => {
    (tableStain.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
    tableStain.visible = p < 0.98;
    mags.forEach((m, idx) => {
      m.position.set(
        THREE.MathUtils.lerp(0.22 + idx * 0.12, 0.48, p),
        0.49 + idx * 0.016,
        THREE.MathUtils.lerp(-1.45 + idx * 0.14, -1.32, p),
      );
      m.rotation.y = THREE.MathUtils.lerp((idx - 1) * 0.55, 0.05 * idx, p);
    });
    tableBeacon.visible = p < 1;
  };
  applyLTable(lTableInit);
  spots.push({
    id: 'l_table',
    hitbox: tableHitbox,
    worldPos: new THREE.Vector3(0, 0.55, -1.32),
    maxDist: 2.9,
    progress: lTableInit,
    beacon: tableBeacon,
    updateVisual: applyLTable,
  });

  // --- SPOT 4: SLATTED ACOUSTIC MEDIA WALL, 4K TV & CONSOLE ON EAST WALL (Towel) ---
  colliders.push({ minX: 3.45, maxX: 4.65, minZ: -2.55, maxZ: 0.3 });
  const consoleShadow = createContactShadow(textures.contactShadow, 0.95, 2.45, 0.44);
  consoleShadow.position.set(4.18, 0.004, -1.1);
  const consoleBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.46, 2.25), walnutMat);
  consoleBody.position.set(4.18, 0.34, -1.1);
  consoleBody.castShadow = true;
  for (const [cx, cz] of [
    [3.92, -2.1],
    [4.42, -2.1],
    [3.92, -0.1],
    [4.42, -0.1],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.014, 0.12, 8), brassMat);
    leg.position.set(cx, 0.06, cz);
    root.add(leg);
  }
  // Acoustic Slatted Walnut Backing Panel behind 4K TV
  const acousticBacking = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 2.15, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x222421, roughness: 0.92 }),
  );
  acousticBacking.position.set(4.66, 1.32, -1.1);
  root.add(acousticBacking);
  for (let sl = 0; sl < 22; sl++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 2.12, 0.055),
      walnutMat,
    );
    slat.position.set(4.645, 1.32, -2.12 + sl * 0.097);
    root.add(slat);
  }

  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.78, 1.38),
    new THREE.MeshPhysicalMaterial({
      color: 0x151817,
      roughness: 0.12,
      metalness: 0.3,
      clearcoat: 0.9,
    }),
  );
  tvScreen.position.set(4.36, 1.12, -1.1);
  const tvDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.71),
    new THREE.MeshStandardMaterial({
      map: textures.tvScreen,
      emissiveMap: textures.tvScreen,
      emissive: 0xffffff,
      emissiveIntensity: 0.62,
      roughness: 0.16,
    }),
  );
  tvDisplay.position.set(4.332, 1.12, -1.1);
  tvDisplay.rotation.y = -Math.PI / 2;

  const soundbar = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.07, 0.92),
    new THREE.MeshStandardMaterial({ color: 0x1e201f, roughness: 0.45, metalness: 0.4 }),
  );
  soundbar.position.set(4.15, 0.605, -1.1);

  const consoleDust = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 2.1),
    new THREE.MeshBasicMaterial({
      map: textures.dustPatch,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
  );
  consoleDust.rotation.x = -Math.PI / 2;
  consoleDust.position.set(4.12, 0.576, -1.1);
  root.add(consoleShadow, consoleBody, tvScreen, tvDisplay, soundbar, consoleDust);

  const consoleHitbox = makeHitbox(0.85, 0.9, 2.25, 4.1, 0.65, -1.1, 'l_console');
  root.add(consoleHitbox);
  hitboxes.push(consoleHitbox);
  const consoleBeacon = makeSpotBeacon(new THREE.Vector3(3.75, 1.2, -1.1));
  root.add(consoleBeacon);
  const lConsoleInit = completedIds.has('l_console') ? 1 : 0;
  const applyLConsole = (p: number) => {
    (consoleDust.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.78 * (1 - p));
    consoleDust.visible = p < 0.98;
    consoleBeacon.visible = p < 1;
  };
  applyLConsole(lConsoleInit);
  spots.push({
    id: 'l_console',
    hitbox: consoleHitbox,
    worldPos: new THREE.Vector3(4.0, 0.6, -1.1),
    maxDist: 3.0,
    progress: lConsoleInit,
    beacon: consoleBeacon,
    updateVisual: applyLConsole,
  });

  // --- SPOT 5: WOVEN LIVING RUG WITH REALISTIC CRUMBS & DUST (Broom) ---
  const livingRug = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.02, 2.55),
    new THREE.MeshStandardMaterial({ map: textures.wovenRug, roughness: 0.95 }),
  );
  livingRug.position.set(0, 0.01, -1.25);
  livingRug.receiveShadow = true;
  root.add(livingRug);

  const rugDustPatches: THREE.Mesh[] = [];
  for (const [rx, rz] of [
    [-0.55, 0.05],
    [0.52, 0.12],
  ]) {
    const rdp = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.75),
      new THREE.MeshBasicMaterial({
        map: textures.dustPatch,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    rdp.rotation.x = -Math.PI / 2;
    rdp.position.set(rx, 0.022, rz);
    root.add(rdp);
    rugDustPatches.push(rdp);
  }

  const rugCrumbs: THREE.Mesh[] = [];
  const rugCrumbMat = new THREE.MeshStandardMaterial({ color: 0x7e6a50, roughness: 0.95 });
  for (let i = 0; i < 16; i++) {
    const rc = new THREE.Mesh(new THREE.DodecahedronGeometry(0.032, 0), rugCrumbMat);
    rc.position.set(-1.1 + (i % 5) * 0.55, 0.032, -0.35 + Math.floor(i / 5) * 0.34);
    root.add(rc);
    rugCrumbs.push(rc);
  }
  const rugHitbox = makeHitbox(2.6, 0.45, 1.5, 0, 0.25, 0.1, 'l_rug');
  root.add(rugHitbox);
  hitboxes.push(rugHitbox);
  const rugBeacon = makeSpotBeacon(new THREE.Vector3(0, 0.65, 0.1));
  root.add(rugBeacon);
  const lRugInit = completedIds.has('l_rug') ? 1 : 0;
  const applyLRug = (p: number) => {
    rugDustPatches.forEach((rdp) => {
      (rdp.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.85 * (1 - p));
      rdp.visible = p < 0.98;
    });
    rugCrumbs.forEach((rc, idx) => {
      const s = Math.max(0.001, 1 - Math.max(0, (p - (idx / 16) * 0.35) * 1.55));
      rc.scale.setScalar(s);
      rc.visible = s > 0.02;
    });
    rugBeacon.visible = p < 1;
  };
  applyLRug(lRugInit);
  spots.push({
    id: 'l_rug',
    hitbox: rugHitbox,
    worldPos: new THREE.Vector3(0, 0.1, 0.1),
    maxDist: 3.1,
    progress: lRugInit,
    beacon: rugBeacon,
    updateVisual: applyLRug,
  });

  // Living Room Art, Contact Shadow & Large Fiddle-Leaf Plant
  const livingPlant = createPottedPlant(1.25);
  livingPlant.position.set(-3.75, 0, 2.25);
  const livingPlantShadow = createContactShadow(textures.contactShadow, 1.05, 1.05, 0.44);
  livingPlantShadow.position.set(-3.75, 0.004, 2.25);
  const wallArt = createFramedWallArt(1.35, 0.88, walnutMat, textures.paintingLandscape);
  wallArt.position.set(0, 2.02, -4.66);
  const sideArt = createFramedWallArt(0.68, 0.68, walnutMat, textures.paintingBotanical);
  sideArt.position.set(-4.66, 1.85, 2.2);
  sideArt.rotation.y = Math.PI / 2;
  root.add(livingPlant, livingPlantShadow, wallArt, sideArt);

  return {
    root,
    spawnPos: new THREE.Vector3(0, 1.58, 3.0),
    spawnYaw: 0,
    roomBounds: { minX: -4.3, maxX: 4.3, minZ: -4.3, maxZ: 4.3 },
    colliders,
    spots,
    toggles,
    hitboxes,
    sparkleAnchor: (id) =>
      spots.find((s) => s.id === id)?.worldPos ?? new THREE.Vector3(),
    updateAmbient: (_dt, elapsed) => {
      spots.forEach((s, idx) => {
        if (s.beacon.visible) {
          s.beacon.rotation.y = elapsed * 1.6 + idx;
        }
      });
    },
  };
}

export function buildRoom3D(
  roomId: RoomId,
  textures: ProceduralTexturePack,
  completedIds: Set<string>,
): BuiltRoom3D {
  if (roomId === 'kitchen') return buildKitchenRoom(textures, completedIds);
  if (roomId === 'bedroom') return buildBedroomRoom(textures, completedIds);
  return buildLivingRoom(textures, completedIds);
}
