import * as THREE from 'three';
import { getTerrainHeight } from './terrainEngine';

export type StudentActivityMode = 'walk' | 'wave' | 'study' | 'help' | 'plant' | 'celebrate';

export interface ExpressiveStudentRig {
  group: THREE.Group;
  head: THREE.Group;
  torso: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  basePos: THREE.Vector3;
  baseRotY: number;
  patrolRadius: number;
  mode: StudentActivityMode;
  phase: number;
  speed: number;
  prop?: THREE.Object3D;
}

export interface ButterflyActor {
  group: THREE.Group;
  wingL: THREE.Object3D;
  wingR: THREE.Object3D;
  center: THREE.Vector3;
  radiusX: number;
  radiusZ: number;
  baseY: number;
  speed: number;
  phase: number;
}

export interface SwayingFlowerCluster {
  group: THREE.Group;
  phase: number;
  baseRotZ: number;
}

export interface IslandLantern {
  bulbMat: THREE.MeshStandardMaterial;
  haloMesh: THREE.Mesh;
}

export interface ParticleMistSystem {
  points: THREE.Points;
  velocities: Float32Array;
  origins: Float32Array;
  maxRise: Float32Array;
}

export interface FireworkBurst {
  points: THREE.Points;
  velocities: Float32Array;
  age: number;
  maxAge: number;
}

export interface UnlockGateVisual {
  group: THREE.Group;
  leftDoor: THREE.Object3D;
  rightDoor: THREE.Object3D;
  beamMesh: THREE.Mesh;
  openProgress: number;
}

export interface BuiltLivingWorldExtras {
  root: THREE.Group;
  students: ExpressiveStudentRig[];
  butterflies: ButterflyActor[];
  flowerClusters: SwayingFlowerCluster[];
  lanterns: IslandLantern[];
  mistSystem: ParticleMistSystem;
  fireflyPoints: THREE.Points;
  fireflyBasePositions: Float32Array;
  unlockGates: Record<string, UnlockGateVisual>;
  heroExplorer: ExpressiveStudentRig;
  guideHalo: THREE.Mesh;
  dispose: () => void;
}

function makeCapsuleOrBoxLimb(
  radius: number,
  length: number,
  color: number,
  roughness = 0.65
): THREE.Mesh {
  const geo = new THREE.CapsuleGeometry(radius, Math.max(0.06, length - radius * 2), 6, 10);
  const mat = new THREE.MeshStandardMaterial({ color, roughness });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds an expressive stylized 3D CIVORA student with face, uniform/adventure outfit,
 * hair/cap, backpack, and articulated limbs for walking, waving, studying, planting & celebrating.
 */
export function buildExpressiveStudent3D(opts: {
  shirtColor: number;
  pantsColor: number;
  hairColor: number;
  skinColor?: number;
  scarfColor?: number;
  backpackColor?: number;
  hasCap?: boolean;
  capColor?: number;
  ponytail?: boolean;
  scale?: number;
  propType?: 'book' | 'wateringCan' | 'flag' | 'none';
}): Omit<ExpressiveStudentRig, 'basePos' | 'baseRotY' | 'patrolRadius' | 'mode' | 'phase' | 'speed'> {
  const sc = opts.scale ?? 1;
  const skin = opts.skinColor ?? 0xffd5b5;
  const group = new THREE.Group();

  const legL = new THREE.Group();
  legL.position.set(-0.14, 0.54, 0);
  const legLMesh = makeCapsuleOrBoxLimb(0.095, 0.5, opts.pantsColor, 0.72);
  legLMesh.position.y = -0.22;
  const shoeL = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.12, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 })
  );
  shoeL.position.set(0, -0.47, 0.04);
  shoeL.castShadow = true;
  legL.add(legLMesh, shoeL);

  const legR = new THREE.Group();
  legR.position.set(0.14, 0.54, 0);
  const legRMesh = makeCapsuleOrBoxLimb(0.095, 0.5, opts.pantsColor, 0.72);
  legRMesh.position.y = -0.22;
  const shoeR = shoeL.clone();
  legR.add(legRMesh, shoeR);

  const torso = new THREE.Group();
  torso.position.y = 0.56;
  const bodyMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.27, 0.58, 12),
    new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.55 })
  );
  bodyMesh.position.y = 0.29;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  torso.add(bodyMesh);

  const scarf = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: opts.scarfColor ?? 0xef4444, roughness: 0.5 })
  );
  scarf.rotation.x = Math.PI;
  scarf.position.set(0, 0.48, 0.14);
  scarf.scale.set(0.95, 1, 0.45);
  torso.add(scarf);

  if (opts.backpackColor !== undefined) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.42, 0.22),
      new THREE.MeshStandardMaterial({ color: opts.backpackColor, roughness: 0.6 })
    );
    pack.position.set(0, 0.32, -0.26);
    pack.castShadow = true;
    torso.add(pack);
  }

  const armL = new THREE.Group();
  armL.position.set(-0.31, 0.52, 0);
  const armLMesh = makeCapsuleOrBoxLimb(0.08, 0.42, opts.shirtColor, 0.58);
  armLMesh.position.y = -0.18;
  const handL = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 10, 10),
    new THREE.MeshStandardMaterial({ color: skin, roughness: 0.55 })
  );
  handL.position.y = -0.39;
  armL.add(armLMesh, handL);

  const armR = new THREE.Group();
  armR.position.set(0.31, 0.52, 0);
  const armRMesh = makeCapsuleOrBoxLimb(0.08, 0.42, opts.shirtColor, 0.58);
  armRMesh.position.y = -0.18;
  const handR = handL.clone();
  armR.add(armRMesh, handR);

  let prop: THREE.Object3D | undefined;
  if (opts.propType === 'book') {
    const bookGroup = new THREE.Group();
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.06, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45 })
    );
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.075, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xfffdf5, roughness: 0.7 })
    );
    pages.position.y = 0.01;
    bookGroup.add(cover, pages);
    bookGroup.position.set(0, -0.38, 0.16);
    bookGroup.rotation.x = 0.45;
    armR.add(bookGroup);
    prop = bookGroup;
  } else if (opts.propType === 'wateringCan') {
    const canGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35, metalness: 0.2 })
    );
    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.04, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 })
    );
    spout.position.set(0, 0.04, 0.14);
    spout.rotation.x = 1.0;
    canGroup.add(body, spout);
    canGroup.position.set(0, -0.38, 0.14);
    armR.add(canGroup);
    prop = canGroup;
  } else if (opts.propType === 'flag') {
    const flagGroup = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.95, 6),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.4 })
    );
    pole.position.y = 0.25;
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.26, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xfbd26b, roughness: 0.45 })
    );
    banner.position.set(0.21, 0.56, 0);
    flagGroup.add(pole, banner);
    flagGroup.position.set(0, -0.32, 0.1);
    armR.add(flagGroup);
    prop = flagGroup;
  }

  torso.add(armL, armR);

  const head = new THREE.Group();
  head.position.y = 0.84;
  const headSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 14),
    new THREE.MeshStandardMaterial({ color: skin, roughness: 0.52 })
  );
  headSphere.castShadow = true;
  head.add(headSphere);

  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.72 });
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairTop.position.y = 0.03;
  hairTop.rotation.x = -0.18;
  head.add(hairTop);

  if (opts.ponytail) {
    const bunL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), hairMat);
    bunL.position.set(-0.28, 0.14, -0.1);
    const bunR = bunL.clone();
    bunR.position.x = 0.28;
    head.add(bunL, bunR);
  }

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.12 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.55 });

  [-0.11, 0.11].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), eyeMat);
    eye.position.set(ex, 0.01, 0.285);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), glintMat);
    glint.position.set(ex + 0.016, 0.025, 0.32);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), cheekMat);
    cheek.scale.set(1.2, 0.7, 0.3);
    cheek.position.set(ex * 1.55, -0.065, 0.27);
    head.add(eye, glint, cheek);
  });

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.015, 6, 12, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x9a3412 })
  );
  smile.position.set(0, -0.065, 0.295);
  smile.rotation.z = Math.PI;
  head.add(smile);

  if (opts.hasCap) {
    const capMat = new THREE.MeshStandardMaterial({
      color: opts.capColor ?? 0xfbd26b,
      roughness: 0.45,
    });
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
      capMat
    );
    capDome.position.y = 0.08;
    const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.05, 16), capMat);
    capBrim.position.set(0, 0.14, 0.14);
    capBrim.rotation.x = 0.12;
    head.add(capDome, capBrim);
  }

  torso.add(head);
  group.add(legL, legR, torso);
  group.scale.setScalar(sc);

  return { group, head, torso, armL, armR, legL, legR, prop };
}

/**
 * Populates the expansive ~110x95 sculpted 3D CIVORA Adventure Island with grounded
 * expressive student squads, fluttering butterflies, swaying wildflowers, glowing lanterns,
 * cascading waterfall mist, golden fireflies, animated unlock gates & our Hero Explorer.
 */
export function buildLivingWorldExtras(
  realmList: { id: string; order: number }[],
  districtCoords: { position: THREE.Vector3 }[],
  plazaCenter: THREE.Vector3
): BuiltLivingWorldExtras {
  const root = new THREE.Group();
  const students: ExpressiveStudentRig[] = [];

  // Helper to place any actor relative to a landmark anchor on exact terrain height
  const atRealm = (idx: number, dx: number, dz: number): [number, number, number] => {
    const base = districtCoords[idx % districtCoords.length]?.position ?? plazaCenter;
    const x = base.x + dx;
    const z = base.z + dz;
    return [x, getTerrainHeight(x, z) + 0.06, z];
  };

  // 1. EXPRESSIVE ANIMATED 3D STUDENTS ACROSS ALL 7 BIOME MONUMENTS + PLAZA
  const studentBlueprints: {
    pos: [number, number, number];
    rotY: number;
    patrolRadius: number;
    mode: StudentActivityMode;
    shirt: number;
    pants: number;
    hair: number;
    scarf?: number;
    pack?: number;
    ponytail?: boolean;
    prop?: 'book' | 'wateringCan' | 'flag' | 'none';
  }[] = [
    // 0. Miền Đất Tôn Trọng
    { pos: atRealm(0, -3.2, 5.2), rotY: 0.45, patrolRadius: 0, mode: 'study', shirt: 0xffffff, pants: 0x1e3a8a, hair: 0x1e293b, scarf: 0xef4444, pack: 0xf59e0b, prop: 'book' },
    { pos: atRealm(0, 3.6, 4.9), rotY: -0.4, patrolRadius: 0, mode: 'wave', shirt: 0xffffff, pants: 0x1d4ed8, hair: 0x451a03, scarf: 0xef4444, ponytail: true },
    { pos: atRealm(0, 5.8, 1.5), rotY: 1.1, patrolRadius: 2.1, mode: 'walk', shirt: 0x38bdf8, pants: 0x1e293b, hair: 0x0f172a, pack: 0x22c55e },

    // 1. Thung Lũng Yêu Thương
    { pos: atRealm(1, -4.4, 4.2), rotY: 1.2, patrolRadius: 0, mode: 'help', shirt: 0xf472b6, pants: 0x334155, hair: 0x3b1f0f, ponytail: true, prop: 'book' },
    { pos: atRealm(1, 4.2, 4.5), rotY: -1.1, patrolRadius: 0, mode: 'wave', shirt: 0x34d399, pants: 0x1e3a8a, hair: 0x0f172a, scarf: 0xf59e0b },

    // 2. Thành Trì Trung Thực
    { pos: atRealm(2, -4.8, 4.8), rotY: -0.6, patrolRadius: 2.2, mode: 'walk', shirt: 0xe84c5c, pants: 0x1e293b, hair: 0x1e293b, prop: 'flag' },
    { pos: atRealm(2, 4.4, 4.4), rotY: -0.9, patrolRadius: 0, mode: 'wave', shirt: 0xfbbf24, pants: 0x1e3a8a, hair: 0x3b1f0f, ponytail: true },

    // 3. Vương Quốc Giữ Chữ Tín
    { pos: atRealm(3, -4.5, 4.8), rotY: 0.6, patrolRadius: 2.2, mode: 'walk', shirt: 0xf59e0b, pants: 0x1e3a8a, hair: 0x1e293b, pack: 0x0ea5e9 },
    { pos: atRealm(3, 4.2, 4.2), rotY: -0.9, patrolRadius: 0, mode: 'study', shirt: 0x60a5fa, pants: 0x334155, hair: 0x451a03, ponytail: true, prop: 'book' },

    // 4. Phố Trách Nhiệm
    { pos: atRealm(4, 4.8, 3.6), rotY: 0.3, patrolRadius: 2.3, mode: 'walk', shirt: 0x10b981, pants: 0x1e293b, hair: 0x0f172a, pack: 0xf97316 },
    { pos: atRealm(4, -4.8, 3.8), rotY: 0.9, patrolRadius: 0, mode: 'wave', shirt: 0xfbbf24, pants: 0x1e3a8a, hair: 0x3b1f0f, ponytail: true },

    // 5. Miền Đất Di Sản
    { pos: atRealm(5, -4.2, 5.4), rotY: -2.8, patrolRadius: 0, mode: 'study', shirt: 0xdc2626, pants: 0x1e293b, hair: 0x0f172a, scarf: 0xfbd26b, prop: 'book' },
    { pos: atRealm(5, 4.6, 5.1), rotY: -2.4, patrolRadius: 2.0, mode: 'walk', shirt: 0xf97316, pants: 0x1e3a8a, hair: 0x451a03, ponytail: true },

    // 6. Đảo Sinh Thái
    { pos: atRealm(6, -4.4, 4.6), rotY: 0.7, patrolRadius: 0, mode: 'plant', shirt: 0x22c55e, pants: 0x14532d, hair: 0x1e293b, prop: 'wateringCan' },
    { pos: atRealm(6, 4.2, 5.0), rotY: -0.8, patrolRadius: 0, mode: 'plant', shirt: 0x14b8a6, pants: 0x1e3a8a, hair: 0x3b1f0f, ponytail: true, prop: 'wateringCan' },

    // Quảng Trường CIVORA Explorers
    { pos: [plazaCenter.x - 5.2, getTerrainHeight(plazaCenter.x - 5.2, plazaCenter.z + 4.8) + 0.06, plazaCenter.z + 4.8], rotY: 0.5, patrolRadius: 2.0, mode: 'walk', shirt: 0x0ea5e9, pants: 0x1e3a8a, hair: 0x1e293b, pack: 0xfbbf24 },
  ];

  studentBlueprints.forEach((bp, idx) => {
    const built = buildExpressiveStudent3D({
      shirtColor: bp.shirt,
      pantsColor: bp.pants,
      hairColor: bp.hair,
      scarfColor: bp.scarf,
      backpackColor: bp.pack,
      ponytail: bp.ponytail,
      propType: bp.prop ?? 'none',
      scale: 1.38,
    });
    const basePos = new THREE.Vector3(bp.pos[0], bp.pos[1], bp.pos[2]);
    built.group.position.copy(basePos);
    built.group.rotation.y = bp.rotY;
    root.add(built.group);
    students.push({
      ...built,
      basePos,
      baseRotY: bp.rotY,
      patrolRadius: bp.patrolRadius,
      mode: bp.mode,
      phase: idx * 0.93,
      speed: 2.1 + (idx % 3) * 0.45,
    });
  });

  // Hero Explorer Guide Character (walks/runs along sculpted hills to chosen monument!)
  const heroBuilt = buildExpressiveStudent3D({
    shirtColor: 0x0e6f68,
    pantsColor: 0x1e3a8a,
    hairColor: 0x1c1917,
    scarfColor: 0xfbd26b,
    backpackColor: 0xf59e0b,
    hasCap: true,
    capColor: 0xfbd26b,
    scale: 1.72,
    propType: 'none',
  });
  const guideHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.15, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfbd26b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    })
  );
  guideHalo.rotation.x = -Math.PI / 2;
  guideHalo.position.y = 0.06;
  heroBuilt.group.add(guideHalo);
  const hx = plazaCenter.x;
  const hz = plazaCenter.z + 6.4;
  const heroStart = new THREE.Vector3(hx, getTerrainHeight(hx, hz) + 0.08, hz);
  heroBuilt.group.position.copy(heroStart);
  root.add(heroBuilt.group);

  const heroExplorer: ExpressiveStudentRig = {
    ...heroBuilt,
    basePos: heroStart,
    baseRotY: 0,
    patrolRadius: 0,
    mode: 'wave',
    phase: 0,
    speed: 3.0,
  };

  // 2. FLUTTERING 3D BUTTERFLIES AROUND SAKURA VALLEY, PLAZA & GARDENS
  const butterflies: ButterflyActor[] = [];
  const butterflyColors = [0xf472b6, 0xfbbf24, 0x38bdf8, 0xc084fc, 0xfb923c, 0x4ade80];
  const butterflyXZ: [number, number][] = [
    [-16, 1], [-10, 6], [-12, -2], [-18, 7],
    [-30, -10], [-38, -11],
    [-4, 13], [5, 13],
    [32, 11], [38, 24],
    [6, 36], [-24, 29],
  ];
  const wingGeo = new THREE.CircleGeometry(0.3, 6);
  butterflyXZ.forEach(([bx, bz], idx) => {
    const by = getTerrainHeight(bx, bz) + 2.2 + (idx % 3) * 0.45;
    const bg = new THREE.Group();
    const wMat = new THREE.MeshStandardMaterial({
      color: butterflyColors[idx % butterflyColors.length],
      emissive: butterflyColors[idx % butterflyColors.length],
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
      roughness: 0.35,
    });
    const wingL = new THREE.Group();
    const wLMesh = new THREE.Mesh(wingGeo, wMat);
    wLMesh.position.x = -0.22;
    wLMesh.rotation.x = -Math.PI / 2;
    wingL.add(wLMesh);

    const wingR = new THREE.Group();
    const wRMesh = new THREE.Mesh(wingGeo, wMat);
    wRMesh.position.x = 0.22;
    wRMesh.rotation.x = -Math.PI / 2;
    wingR.add(wRMesh);

    bg.add(wingL, wingR);
    bg.position.set(bx, by, bz);
    root.add(bg);
    butterflies.push({
      group: bg,
      wingL,
      wingR,
      center: new THREE.Vector3(bx, by, bz),
      radiusX: 2.2 + (idx % 3) * 0.85,
      radiusZ: 1.8 + (idx % 4) * 0.65,
      baseY: by,
      speed: 0.85 + (idx % 3) * 0.25,
      phase: idx * 1.37,
    });
  });

  // 3. SWAYING 3D WILDFLOWER CLUSTERS ACROSS ISLAND MEADOWS
  const flowerClusters: SwayingFlowerCluster[] = [];
  const flowerXZ: [number, number][] = [
    [-19, 4], [-8, 0], [-15, 9],
    [-27, -14], [-39, -9],
    [-7, 12], [7, 12], [0, 16],
    [28, 7], [40, 12],
    [-22, 24], [-35, 29],
    [-5, 32], [9, 34],
    [29, 31], [41, 34], [34, 21],
  ];
  const stemGeo = new THREE.CylinderGeometry(0.04, 0.055, 0.68, 5);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x22a853, roughness: 0.8 });
  const petalGeo = new THREE.DodecahedronGeometry(0.2, 0);
  const petalPalette = [0xf43f5e, 0xfbbf24, 0xec4899, 0x38bdf8, 0xa855f7, 0xfb923c];

  flowerXZ.forEach(([fx, fz], idx) => {
    const fy = getTerrainHeight(fx, fz);
    if (fy < 0.8) return;
    const cluster = new THREE.Group();
    cluster.position.set(fx, fy, fz);
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + idx * 0.5;
      const r = 0.4 + (k % 2) * 0.24;
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(Math.cos(a) * r, 0.34, Math.sin(a) * r);
      const blossom = new THREE.Mesh(
        petalGeo,
        new THREE.MeshStandardMaterial({
          color: petalPalette[(idx + k) % petalPalette.length],
          roughness: 0.5,
        })
      );
      blossom.position.set(Math.cos(a) * r, 0.7, Math.sin(a) * r);
      cluster.add(stem, blossom);
    }
    root.add(cluster);
    flowerClusters.push({ group: cluster, phase: idx * 0.85, baseRotZ: 0 });
  });

  // 4. TRAIL & MONUMENT LANTERNS (Warmly illuminate at Sunset / Evening!)
  const lanterns: IslandLantern[] = [];
  const lanternXZ: [number, number][] = [
    [-7.5, 9.5], [7.5, 9.5], [0, 15.5], [0, 1.5],
    [-27, -12], [-34, -8],
    [-12, 9.5], [27, -14],
    [29, 7], [36, 13],
    [-22, 23], [-29, 31],
    [-4, 30], [8, 30],
    [29, 28], [39, 35],
  ];
  const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 });
  const postGeo = new THREE.CylinderGeometry(0.08, 0.11, 2.35, 6);
  const bulbGeo = new THREE.SphereGeometry(0.24, 10, 10);
  const haloGeo = new THREE.SphereGeometry(0.62, 10, 10);

  lanternXZ.forEach(([lx, lz]) => {
    const ly = getTerrainHeight(lx, lz);
    if (ly < 0.7) return;
    const lGroup = new THREE.Group();
    lGroup.position.set(lx, ly, lz);
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.y = 1.18;
    post.castShadow = true;

    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff5d6,
      emissive: 0xffb733,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.y = 2.42;

    const haloMesh = new THREE.Mesh(
      haloGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    );
    haloMesh.position.y = 2.42;

    lGroup.add(post, bulb, haloMesh);
    root.add(lGroup);
    lanterns.push({ bulbMat, haloMesh });
  });

  // 5. WATERFALL MIST SPRAY AT ALL 4 NEW WATERFALL BASES + PLAZA FOUNTAIN
  const mistCount = 220;
  const mistPos = new Float32Array(mistCount * 3);
  const mistOrigins = new Float32Array(mistCount * 3);
  const mistVel = new Float32Array(mistCount * 3);
  const mistMaxRise = new Float32Array(mistCount);

  const waterfallBases: [number, number, number][] = [
    [0.6, 1.75, -19.2],     // Grand Alpine Waterfall splash
    [-2.4, 1.75, -18.8],    // Secondary Alpine Waterfall splash
    [-13.6, 0.3, 21.0],     // River Rapids Cascade splash
    [42.2, 0.25, -14.2],    // Honesty Cliff Waterfall splash
    [plazaCenter.x, plazaCenter.y + 1.8, plazaCenter.z], // Plaza fountain mist
  ];

  for (let i = 0; i < mistCount; i += 1) {
    const src = waterfallBases[i % waterfallBases.length];
    const spread = i % waterfallBases.length === 4 ? 1.4 : 3.2;
    const ox = src[0] + (Math.random() - 0.5) * spread;
    const oy = src[1] + Math.random() * 0.5;
    const oz = src[2] + (Math.random() - 0.5) * spread;
    mistOrigins[i * 3] = ox;
    mistOrigins[i * 3 + 1] = oy;
    mistOrigins[i * 3 + 2] = oz;
    mistPos[i * 3] = ox;
    mistPos[i * 3 + 1] = oy + Math.random() * 2.6;
    mistPos[i * 3 + 2] = oz;
    mistVel[i * 3] = (Math.random() - 0.5) * 0.55;
    mistVel[i * 3 + 1] = 1.0 + Math.random() * 1.25;
    mistVel[i * 3 + 2] = (Math.random() - 0.5) * 0.55;
    mistMaxRise[i] = 2.6 + Math.random() * 2.2;
  }

  const mistGeo = new THREE.BufferGeometry();
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
  const mistMat = new THREE.PointsMaterial({
    color: 0xe8fbff,
    size: 0.72,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  const mistPoints = new THREE.Points(mistGeo, mistMat);
  mistPoints.frustumCulled = false;
  root.add(mistPoints);

  // 6. FLOATING GOLDEN FIREFLY / SUNLIGHT MOTES ACROSS THE GRAND ISLAND
  const fireflyCount = 120;
  const fireflyBase = new Float32Array(fireflyCount * 3);
  const fireflyPos = new Float32Array(fireflyCount * 3);
  for (let i = 0; i < fireflyCount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const r = 6 + Math.random() * 40;
    const fx = Math.cos(angle) * r;
    const fz = Math.sin(angle) * r * 0.85;
    const fy = Math.max(1.8, getTerrainHeight(fx, fz)) + 1.8 + Math.random() * 6.5;
    fireflyBase[i * 3] = fx;
    fireflyBase[i * 3 + 1] = fy;
    fireflyBase[i * 3 + 2] = fz;
    fireflyPos[i * 3] = fx;
    fireflyPos[i * 3 + 1] = fy;
    fireflyPos[i * 3 + 2] = fz;
  }
  const fireflyGeo = new THREE.BufferGeometry();
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflyMat = new THREE.PointsMaterial({
    color: 0xffe57f,
    size: 0.48,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const fireflyPoints = new THREE.Points(fireflyGeo, fireflyMat);
  fireflyPoints.frustumCulled = false;
  root.add(fireflyPoints);

  // 7. ANIMATED GOLDEN UNLOCK GATES AT EACH MONUMENT APPROACH
  const unlockGates: Record<string, UnlockGateVisual> = {};
  const sortedRealms = [...realmList].sort((a, b) => a.order - b.order);
  const gateGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf4be49,
    emissive: 0xd97706,
    emissiveIntensity: 0.25,
    roughness: 0.3,
    metalness: 0.65,
  });
  const gateDoorMat = new THREE.MeshStandardMaterial({
    color: 0x0e6b62,
    emissive: 0x16a34a,
    emissiveIntensity: 0.2,
    roughness: 0.4,
    metalness: 0.3,
  });

  sortedRealms.forEach((realm, idx) => {
    const anchor = districtCoords[idx % districtCoords.length];
    const gateGroup = new THREE.Group();
    const toPlaza = new THREE.Vector3()
      .subVectors(plazaCenter, anchor.position)
      .setY(0)
      .normalize();
    const gx = anchor.position.x + toPlaza.x * 7.2;
    const gz = anchor.position.z + toPlaza.z * 7.2;
    const gy = getTerrainHeight(gx, gz);
    gateGroup.position.set(gx, gy + 0.05, gz);
    gateGroup.rotation.y = Math.atan2(toPlaza.x, toPlaza.z);

    const pillarGeo = new THREE.CylinderGeometry(0.2, 0.26, 2.8, 8);
    const pL = new THREE.Mesh(pillarGeo, gateGoldMat);
    pL.position.set(-1.3, 1.4, 0);
    const pR = new THREE.Mesh(pillarGeo, gateGoldMat);
    pR.position.set(1.3, 1.4, 0);
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.16, 8, 16, Math.PI),
      gateGoldMat
    );
    arch.position.set(0, 2.75, 0);

    const leftDoor = new THREE.Group();
    leftDoor.position.set(-1.18, 1.25, 0);
    const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.25, 0.12), gateDoorMat);
    leftLeaf.position.x = 0.56;
    leftDoor.add(leftLeaf);

    const rightDoor = new THREE.Group();
    rightDoor.position.set(1.18, 1.25, 0);
    const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.25, 0.12), gateDoorMat);
    rightLeaf.position.x = -0.56;
    rightDoor.add(rightLeaf);

    const beamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.85, 13.5, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe066,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beamMesh.position.y = 6.75;

    gateGroup.add(pL, pR, arch, leftDoor, rightDoor, beamMesh);
    root.add(gateGroup);

    unlockGates[realm.id] = {
      group: gateGroup,
      leftDoor,
      rightDoor,
      beamMesh,
      openProgress: 0,
    };
  });

  const dispose = () => {
    mistGeo.dispose();
    mistMat.dispose();
    fireflyGeo.dispose();
    fireflyMat.dispose();
    wingGeo.dispose();
    stemGeo.dispose();
    stemMat.dispose();
    petalGeo.dispose();
    postGeo.dispose();
    postMat.dispose();
    bulbGeo.dispose();
    haloGeo.dispose();
    gateGoldMat.dispose();
    gateDoorMat.dispose();
  };

  return {
    root,
    students,
    butterflies,
    flowerClusters,
    lanterns,
    mistSystem: {
      points: mistPoints,
      velocities: mistVel,
      origins: mistOrigins,
      maxRise: mistMaxRise,
    },
    fireflyPoints,
    fireflyBasePositions: fireflyBase,
    unlockGates,
    heroExplorer,
    guideHalo,
    dispose,
  };
}

/**
 * Spawns a real 3D multi-color particle firework burst above a world point.
 */
export function spawnFireworkBurst(
  parent: THREE.Object3D,
  origin: THREE.Vector3,
  colorHex: number
): FireworkBurst {
  const count = 64;
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = origin.x;
    positions[i * 3 + 1] = origin.y;
    positions[i * 3 + 2] = origin.z;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 4.2 + Math.random() * 5.6;
    velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
    velocities[i * 3 + 1] = Math.cos(phi) * speed + 2.4;
    velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    size: 0.72,
    transparent: true,
    opacity: 1,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  parent.add(points);

  return {
    points,
    velocities,
    age: 0,
    maxAge: 1.75,
  };
}

/**
 * Animates an expressive 3D student character grounded smoothly onto terrain contours.
 */
export function updateStudentAnimation(
  student: ExpressiveStudentRig,
  t: number,
  overrideMode?: StudentActivityMode
) {
  const mode = overrideMode ?? student.mode;
  const p = t * student.speed + student.phase;

  if (mode === 'walk' && student.patrolRadius > 0.05) {
    const orbitAngle = t * 0.48 + student.phase;
    const nx = student.basePos.x + Math.cos(orbitAngle) * student.patrolRadius;
    const nz = student.basePos.z + Math.sin(orbitAngle) * student.patrolRadius;
    const dx = nx - student.group.position.x;
    const dz = nz - student.group.position.z;
    student.group.position.x = nx;
    student.group.position.z = nz;
    if (dx * dx + dz * dz > 0.00001) {
      student.group.rotation.y = Math.atan2(dx, dz);
    }
    const groundY = Math.max(0.5, getTerrainHeight(nx, nz));
    student.group.position.y = groundY + 0.06 + Math.abs(Math.sin(p * 1.9)) * 0.14;
    student.legL.rotation.x = Math.sin(p * 1.9) * 0.55;
    student.legR.rotation.x = -Math.sin(p * 1.9) * 0.55;
    student.armL.rotation.x = -Math.sin(p * 1.9) * 0.45;
    student.armR.rotation.x = Math.sin(p * 1.9) * 0.45;
    student.armR.rotation.z = 0;
    student.head.rotation.y = Math.sin(t * 1.2 + student.phase) * 0.18;
    student.torso.rotation.x = 0.05;
  } else if (mode === 'wave') {
    student.group.position.y = student.basePos.y + Math.abs(Math.sin(p * 0.9)) * 0.06;
    student.legL.rotation.x = 0;
    student.legR.rotation.x = 0;
    student.armL.rotation.x = 0.1;
    student.armR.rotation.x = -2.45;
    student.armR.rotation.z = -0.25 + Math.sin(p * 2.8) * 0.35;
    student.head.rotation.z = Math.sin(p * 1.4) * 0.12;
    student.head.rotation.y = Math.sin(p * 0.7) * 0.22;
    student.torso.rotation.x = 0;
  } else if (mode === 'study') {
    student.group.position.y = student.basePos.y;
    student.armR.rotation.x = -0.95 + Math.sin(p * 0.8) * 0.06;
    student.armL.rotation.x = -0.78;
    student.armR.rotation.z = 0.22;
    student.head.rotation.x = 0.24 + Math.sin(p * 1.1) * 0.08;
    student.head.rotation.y = Math.sin(p * 0.6) * 0.14;
    student.torso.rotation.x = 0.08;
  } else if (mode === 'help') {
    student.group.position.y = student.basePos.y + Math.abs(Math.sin(p * 1.1)) * 0.06;
    student.armR.rotation.x = -1.05 + Math.sin(p * 1.6) * 0.22;
    student.armL.rotation.x = -0.8 + Math.cos(p * 1.6) * 0.18;
    student.head.rotation.y = Math.sin(p * 1.2) * 0.2;
    student.torso.rotation.x = 0.12;
  } else if (mode === 'plant') {
    const bend = 0.28 + Math.sin(p * 1.1) * 0.12;
    student.torso.rotation.x = bend;
    student.armR.rotation.x = -1.15 - Math.sin(p * 1.8) * 0.24;
    student.armL.rotation.x = -0.5;
    student.head.rotation.x = 0.18;
    student.group.position.y = student.basePos.y;
  } else if (mode === 'celebrate') {
    const jump = Math.abs(Math.sin(t * 6.5));
    student.group.position.y = student.basePos.y + jump * 0.58;
    student.armL.rotation.x = -2.65;
    student.armR.rotation.x = -2.65;
    student.armL.rotation.z = 0.35 + Math.sin(t * 10) * 0.2;
    student.armR.rotation.z = -0.35 - Math.sin(t * 10) * 0.2;
    student.legL.rotation.x = -jump * 0.35;
    student.legR.rotation.x = jump * 0.35;
    student.head.rotation.z = Math.sin(t * 7) * 0.14;
    student.torso.rotation.x = 0;
  }
}
