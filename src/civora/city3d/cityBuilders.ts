import * as THREE from 'three';
import { CityTextures } from './cityMaterials';
import { buildStylizedFoliage, BuiltFoliageWorld } from './foliageBuilders';
import {
  buildAlpineAcademyMonument,
  buildCentralPlazaMonument,
  buildMysteryLandmarks,
  buildRealmMonument,
} from './monumentBuilders';
import {
  ACADEMY_SITE,
  buildAdventureTerrain,
  BuiltTerrainSystem,
  getTerrainHeight,
  PLAZA_SITE,
  REALM_SITES,
} from './terrainEngine';

export { getTerrainHeight };

export interface DistrictAnchor {
  realmIndex: number;
  position: THREE.Vector3;
  labelOffsetY: number;
  accentHex: number;
}

export interface BuiltDistrictNode {
  realmId: string;
  order: number;
  group: THREE.Group;
  buildingGroup: THREE.Group;
  hitProxy: THREE.Mesh;
  ringMesh: THREE.Mesh;
  beaconGroup: THREE.Group;
  position: THREE.Vector3;
  labelOffsetY: number;
  accentHex: number;
  baseY: number;
}

export interface AnimatedBoat {
  group: THREE.Group;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  baseY: number;
}

export interface AnimatedCloud {
  group: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  driftRange: number;
  speed: number;
  phase: number;
}

export interface AnimatedBird {
  group: THREE.Group;
  wingL: THREE.Object3D;
  wingR: THREE.Object3D;
  centerX: number;
  centerZ: number;
  radius: number;
  height: number;
  speed: number;
  phase: number;
}

export interface BuiltCityWorld {
  root: THREE.Group;
  terrain: BuiltTerrainSystem;
  foliage: BuiltFoliageWorld;
  districts: BuiltDistrictNode[];
  hitProxies: THREE.Mesh[];
  academyHitProxy: THREE.Mesh;
  academyPosition: THREE.Vector3;
  boats: AnimatedBoat[];
  clouds: AnimatedCloud[];
  birds: AnimatedBird[];
  windRotors: THREE.Object3D[];
  hotAirBalloon: THREE.Object3D;
  plazaGlobe: THREE.Object3D;
  academyCrown: THREE.Object3D;
  fountainJet: THREE.Object3D;
  lighthouseBeam: THREE.Object3D;
  clockHands: THREE.Object3D[];
  truthCrystal: THREE.Object3D | null;
  mysteryCrystal: THREE.Object3D | null;
  banners: THREE.Object3D[];
  treeCrownGroup: THREE.Group;
}

/**
 * 7 Spacious Adventure Biome Anchors derived directly from the sculpted heightmap.
 */
export const DISTRICT_COORDS: DistrictAnchor[] = REALM_SITES.map((s, idx) => ({
  realmIndex: s.realmIndex ?? idx,
  position: new THREE.Vector3(s.x, getTerrainHeight(s.x, s.z), s.z),
  labelOffsetY: s.labelOffsetY,
  accentHex: s.accentHex,
}));

export const PLAZA_CENTER = new THREE.Vector3(
  PLAZA_SITE.x,
  getTerrainHeight(PLAZA_SITE.x, PLAZA_SITE.z),
  PLAZA_SITE.z
);

export const ACADEMY_SUMMIT = new THREE.Vector3(
  ACADEMY_SITE.x,
  getTerrainHeight(ACADEMY_SITE.x, ACADEMY_SITE.z),
  ACADEMY_SITE.z
);

function buildCoastalSailboat(hullColor: number, sailColor: number): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.58 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const sailMat = new THREE.MeshStandardMaterial({
    color: sailColor,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });

  // Tapered boat hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 2.7), hullMat);
  hull.position.y = 0.16;
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.1, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.2, 1.78);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 2.3), trimMat);
  deck.position.y = 0.4;

  // Mast + Main Sail + Jib Sail
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.07, 3.1, 6),
    new THREE.MeshStandardMaterial({ color: 0x7c4f2a, roughness: 0.8 })
  );
  mast.position.set(0, 1.9, 0.1);
  const mainSail = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.35, 3), sailMat);
  mainSail.scale.set(0.14, 1, 0.95);
  mainSail.position.set(0, 2.15, -0.45);
  const jibSail = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.65, 3), sailMat);
  jibSail.scale.set(0.12, 1, 0.85);
  jibSail.position.set(0, 1.65, 0.82);

  g.add(hull, bow, deck, mast, mainSail, jibSail);
  g.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return g;
}

function buildStylizedCloudCluster(scale: number): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe6f6ff,
    emissiveIntensity: 0.18,
    roughness: 0.92,
    metalness: 0,
    flatShading: true,
  });

  // Sculpted faceted multi-lobe volumetric cloud bank (not simple round balls)
  const puffs: [number, number, number, number, number, number][] = [
    [0, 0.35, 0, 2.6, 1.15, 1.9],
    [-2.0, -0.05, 0.3, 1.9, 0.88, 1.45],
    [2.1, -0.08, -0.25, 2.1, 0.92, 1.55],
    [-0.9, 0.72, -0.5, 1.65, 0.95, 1.35],
    [1.1, 0.62, 0.45, 1.55, 0.88, 1.25],
    [0, -0.22, 0, 3.2, 0.42, 1.85], // flat atmospheric cloud base
  ];

  puffs.forEach(([x, y, z, sx, sy, sz]) => {
    const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mat);
    lobe.position.set(x, y, z);
    lobe.scale.set(sx, sy, sz);
    g.add(lobe);
  });
  g.scale.setScalar(scale);
  return g;
}

function buildHotAirBalloon(textures: CityTextures): THREE.Group {
  const g = new THREE.Group();
  const envMat = new THREE.MeshStandardMaterial({
    map: textures.balloonStripes,
    roughness: 0.45,
    metalness: 0.05,
  });
  const basketMat = new THREE.MeshStandardMaterial({ color: 0x9c6230, roughness: 0.85 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd9c298, roughness: 0.9 });

  const envelope = new THREE.Mesh(new THREE.SphereGeometry(2.35, 24, 18), envMat);
  envelope.scale.set(1, 1.22, 1);
  envelope.position.y = 3.2;
  const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.55, 0.9, 14), envMat);
  throat.position.y = 0.65;
  const basket = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 1.15), basketMat);
  basket.position.y = -0.85;

  [
    [-0.45, -0.45],
    [0.45, -0.45],
    [-0.45, 0.45],
    [0.45, 0.45],
  ].forEach(([rx, rz]) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 4), ropeMat);
    rope.position.set(rx, -0.05, rz);
    g.add(rope);
  });

  g.add(envelope, throat, basket);
  g.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) c.castShadow = true;
  });
  return g;
}

function buildSoaringBird(color: number): {
  group: THREE.Group;
  wingL: THREE.Object3D;
  wingR: THREE.Object3D;
} {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 6), mat);
  body.rotation.x = Math.PI / 2;

  const wingL = new THREE.Group();
  const wlMesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.28), mat);
  wlMesh.position.x = -0.38;
  wingL.add(wlMesh);

  const wingR = new THREE.Group();
  const wrMesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.28), mat);
  wrMesh.position.x = 0.38;
  wingR.add(wrMesh);

  group.add(body, wingL, wingR);
  return { group, wingL, wingR };
}

/**
 * Orchestrates the complete high-detail 3D Fantasy Adventure Island World for CIVORA:
 * - Sculpted multi-elevation heightmap terrain, rivers, waterfalls, ocean & sky dome
 * - Multi-species stylized instanced forest (pines, oaks, sakura, palms, boulders, petals)
 * - 7 distinct monumental GDCD landmarks + Quảng Trường CIVORA + Alpine Academy + 2 Mystery Sites
 * - Volumetric drifting clouds, soaring birds, sailboats, and hot-air explorer balloon
 */
export function buildCivoraCityWorld(
  realmList: { id: string; order: number }[],
  textures: CityTextures,
  _isSoftwareGl: boolean
): BuiltCityWorld {
  const root = new THREE.Group();

  // 1. Sculpted 3D Adventure Terrain, Waterfalls, Bridges & Sky Dome
  const terrain = buildAdventureTerrain(textures);
  root.add(terrain.group);

  // 2. Natural Stylized Multi-Species Forest & Cliff Formations
  const foliage = buildStylizedFoliage();
  root.add(foliage.group);

  // 3. Central Quảng Trường CIVORA Monument
  const plazaBuilt = buildCentralPlazaMonument(textures);
  plazaBuilt.group.position.copy(PLAZA_CENTER);
  root.add(plazaBuilt.group);

  // 4. Northern Alpine Summit — Học Viện Công Dân
  const academyBuilt = buildAlpineAcademyMonument(textures);
  academyBuilt.group.position.copy(ACADEMY_SUMMIT);
  root.add(academyBuilt.group);

  const academyHitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.8, 9.5, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  academyHitProxy.position.set(ACADEMY_SUMMIT.x, ACADEMY_SUMMIT.y + 4.5, ACADEMY_SUMMIT.z);
  academyHitProxy.userData = { isAcademy: true };
  root.add(academyHitProxy);

  // 5. Two Mystery Exploration Landmarks (Standing Stones & Crystal Cove)
  const mysteryBuilt = buildMysteryLandmarks();
  root.add(mysteryBuilt.group);

  // 6. Seven Unique Monumental GDCD Realms
  const sortedRealms = [...realmList].sort((a, b) => a.order - b.order);
  const districts: BuiltDistrictNode[] = [];
  const hitProxies: THREE.Mesh[] = [];
  const windRotors: THREE.Object3D[] = [];
  const clockHands: THREE.Object3D[] = [];
  const banners: THREE.Object3D[] = [];
  let lighthouseBeam: THREE.Object3D = new THREE.Object3D();
  let truthCrystal: THREE.Object3D | null = null;

  sortedRealms.forEach((realm, idx) => {
    const anchor = DISTRICT_COORDS[idx % DISTRICT_COORDS.length];
    const group = new THREE.Group();
    group.position.copy(anchor.position);

    const built = buildRealmMonument(idx, textures);
    const buildingGroup = built.group;
    // Gently orient each monument toward the central plaza & south-facing viewer
    const angleToCenter = Math.atan2(
      PLAZA_CENTER.x - anchor.position.x,
      PLAZA_CENTER.z - anchor.position.z
    );
    buildingGroup.rotation.y = angleToCenter * 0.32;
    group.add(buildingGroup);

    if (built.handles.windRotors) windRotors.push(...built.handles.windRotors);
    if (built.handles.clockHands) clockHands.push(...built.handles.clockHands);
    if (built.handles.banners) banners.push(...built.handles.banners);
    if (built.handles.lighthouseBeam) lighthouseBeam = built.handles.lighthouseBeam;
    if (built.handles.truthCrystal) truthCrystal = built.handles.truthCrystal;

    // Grounded glowing selection aura ring flush around monument plinth
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(5.8, 6.45, 36),
      new THREE.MeshBasicMaterial({
        color: anchor.accentHex,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.26;
    group.add(ringMesh);

    // Subtle floating mission crystal beacon above unlocked monuments
    const beaconGroup = new THREE.Group();
    beaconGroup.position.y = anchor.labelOffsetY - 1.2;
    const beaconGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffe484,
        emissive: anchor.accentHex,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.4,
      })
    );
    beaconGroup.add(beaconGem);
    group.add(beaconGroup);

    // Generous invisible raycast hit proxy for effortless clicking/hovering
    const hitProxy = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.5, 11.5, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitProxy.position.set(anchor.position.x, anchor.position.y + 5.2, anchor.position.z);
    hitProxy.userData = { realmId: realm.id };
    root.add(hitProxy);
    hitProxies.push(hitProxy);

    root.add(group);
    districts.push({
      realmId: realm.id,
      order: realm.order,
      group,
      buildingGroup,
      hitProxy,
      ringMesh,
      beaconGroup,
      position: anchor.position.clone(),
      labelOffsetY: anchor.labelOffsetY,
      accentHex: anchor.accentHex,
      baseY: anchor.position.y,
    });
  });

  // 7. Animated Explorer Hot-Air Balloon drifting peacefully over the Western Vista
  const hotAirBalloon = buildHotAirBalloon(textures);
  hotAirBalloon.position.set(-46, 22.5, -24);
  root.add(hotAirBalloon);

  // 8. Coastal Sailboats gliding around the sparkling archipelago bays
  const boats: AnimatedBoat[] = [];
  const boatSpecs = [
    { cx: 18, cz: 46, rx: 11, rz: 4.5, spd: 0.14, phase: 0.4, hull: 0xc25b32, sail: 0xfffdf7 },
    { cx: -32, cz: 43, rx: 10, rz: 4.2, spd: -0.12, phase: 2.1, hull: 0x16788f, sail: 0xfef3c7 },
    { cx: 52, cz: 10, rx: 4.8, rz: 12, spd: 0.13, phase: 3.7, hull: 0xb93838, sail: 0xffffff },
    { cx: -52, cz: -5, rx: 5.0, rz: 11, spd: -0.11, phase: 5.0, hull: 0xd98a29, sail: 0xf8fafc },
  ];
  boatSpecs.forEach((bs) => {
    const bMesh = buildCoastalSailboat(bs.hull, bs.sail);
    bMesh.position.set(bs.cx + bs.rx, 0.05, bs.cz);
    root.add(bMesh);
    boats.push({
      group: bMesh,
      centerX: bs.cx,
      centerZ: bs.cz,
      radiusX: bs.rx,
      radiusZ: bs.rz,
      speed: bs.spd,
      phase: bs.phase,
      baseY: 0.08,
    });
  });

  // 9. Atmospheric Volumetric Cloud Banks Ringing the Horizon Sky
  const clouds: AnimatedCloud[] = [];
  const cloudSpecs: [number, number, number, number, number, number][] = [
    [-64, 28, -42, 7, 0.08, 0.2],
    [-22, 32, -56, 8, 0.07, 1.4],
    [28, 30, -54, 7.5, 0.075, 2.5],
    [68, 27, -34, 6.5, 0.085, 3.8],
    [72, 24, 18, 6.0, 0.09, 4.9],
    [-70, 25, 16, 6.5, 0.082, 5.6],
    [0, 35, -68, 9.0, 0.06, 0.9],
  ];
  cloudSpecs.forEach(([cx, cy, cz, range, spd, ph], idx) => {
    const cGroup = buildStylizedCloudCluster(2.2 + (idx % 3) * 0.45);
    cGroup.position.set(cx, cy, cz);
    root.add(cGroup);
    clouds.push({
      group: cGroup,
      baseX: cx,
      baseY: cy,
      baseZ: cz,
      driftRange: range,
      speed: spd,
      phase: ph,
    });
  });

  // 10. Soaring Seagulls & Highland Swallows circling above the peaks & bays
  const birds: AnimatedBird[] = [];
  const birdSpecs = [
    { cx: 4, cz: -14, r: 18, h: 17.5, spd: 0.36, ph: 0.0, col: 0xffffff },
    { cx: 5, cz: -13, r: 19.5, h: 18.2, spd: 0.35, ph: 0.35, col: 0xf1f5f9 },
    { cx: -24, cz: 4, r: 14, h: 13.5, spd: -0.4, ph: 1.8, col: 0xffffff },
    { cx: 28, cz: 14, r: 15, h: 14.8, spd: 0.38, ph: 3.1, col: 0xfef3c7 },
    { cx: 29, cz: 15, r: 16, h: 15.3, spd: 0.37, ph: 3.45, col: 0xffffff },
    { cx: -6, cz: 26, r: 13, h: 11.8, spd: -0.42, ph: 4.7, col: 0xf8fafc },
  ];
  birdSpecs.forEach((bs) => {
    const bird = buildSoaringBird(bs.col);
    bird.group.scale.setScalar(1.35);
    root.add(bird.group);
    birds.push({
      group: bird.group,
      wingL: bird.wingL,
      wingR: bird.wingR,
      centerX: bs.cx,
      centerZ: bs.cz,
      radius: bs.r,
      height: bs.h,
      speed: bs.spd,
      phase: bs.ph,
    });
  });

  return {
    root,
    terrain,
    foliage,
    districts,
    hitProxies,
    academyHitProxy,
    academyPosition: ACADEMY_SUMMIT.clone(),
    boats,
    clouds,
    birds,
    windRotors,
    hotAirBalloon,
    plazaGlobe: plazaBuilt.handles.plazaGlobe ?? new THREE.Object3D(),
    academyCrown: academyBuilt.handles.academyCrown ?? new THREE.Object3D(),
    fountainJet: plazaBuilt.handles.fountainJet ?? new THREE.Object3D(),
    lighthouseBeam,
    clockHands,
    truthCrystal,
    mysteryCrystal: mysteryBuilt.handles.mysteryCrystal ?? null,
    banners,
    treeCrownGroup: foliage.swayCanopyGroup,
  };
}
