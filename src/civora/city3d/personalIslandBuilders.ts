import * as THREE from 'three';
import { CityTextures } from './cityMaterials';
import { IslandBuildingId, PersonalIslandState } from '../types';

export interface IslandPlotDef {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  radius: number;
}

export const ISLAND_PLOTS: IslandPlotDef[] = [
  { id: 'plot-center', label: 'Trung tâm Đảo', x: 0, y: 2.35, z: -0.6, radius: 2.35 },
  { id: 'plot-nw', label: 'Đồi Tây Bắc', x: -6.4, y: 2.7, z: -4.8, radius: 2.1 },
  { id: 'plot-ne', label: 'Đồi Đông Bắc', x: 6.4, y: 2.7, z: -4.8, radius: 2.1 },
  { id: 'plot-n', label: 'Đỉnh Bắc', x: 0, y: 3.15, z: -7.5, radius: 2.15 },
  { id: 'plot-w', label: 'Vườn Tây', x: -7.6, y: 2.15, z: 1.2, radius: 2.0 },
  { id: 'plot-e', label: 'Vườn Đông', x: 7.6, y: 2.15, z: 1.2, radius: 2.0 },
  { id: 'plot-sw', label: 'Bãi Tây Nam', x: -5.4, y: 1.95, z: 6.4, radius: 2.0 },
  { id: 'plot-se', label: 'Bãi Đông Nam', x: 5.4, y: 1.95, z: 6.4, radius: 2.0 },
  { id: 'plot-s', label: 'Quảng trường Nam', x: 0, y: 2.05, z: 5.5, radius: 2.0 },
  { id: 'plot-far-e', label: 'Mũi Hải Đăng', x: 10.2, y: 1.7, z: 5.8, radius: 1.95 },
  { id: 'plot-far-w', label: 'Vịnh Bến Thuyền', x: -10.2, y: 1.55, z: 5.2, radius: 1.95 },
  { id: 'plot-ridge', label: 'Đồi Gió Cao', x: -3.2, y: 3.0, z: -7.2, radius: 1.9 },
];

export interface StructureAnimHandles {
  windRotors: THREE.Object3D[];
  lighthouseBeams: THREE.Object3D[];
  fountainJets: THREE.Object3D[];
  swayGroups: THREE.Object3D[];
  bobbingBoats: THREE.Object3D[];
  glowMats: THREE.MeshStandardMaterial[];
}

export interface BuiltPersonalIslandBase {
  root: THREE.Group;
  plotMeshes: Map<string, { pad: THREE.Mesh; ring: THREE.Mesh; hitProxy: THREE.Mesh }>;
  hitProxies: THREE.Mesh[];
  clouds: { group: THREE.Group; baseX: number; baseY: number; speed: number; phase: number; drift: number }[];
  birds: {
    group: THREE.Group;
    wingL: THREE.Object3D;
    wingR: THREE.Object3D;
    radius: number;
    height: number;
    speed: number;
    phase: number;
  }[];
  waterfallMesh: THREE.Mesh;
  grassMeshes: THREE.Mesh[];
  heroGroup: THREE.Group;
  heroLegL: THREE.Object3D;
  heroLegR: THREE.Object3D;
  heroArmL: THREE.Object3D;
  heroArmR: THREE.Object3D;
}

const THEME_PALETTES: Record<
  PersonalIslandState['theme'],
  { grassTop: number; grassMid: number; cliff: number; accentBloom: number }
> = {
  emerald: { grassTop: 0xf4fff2, grassMid: 0xe6fae4, cliff: 0x8b7760, accentBloom: 0xf4a261 },
  sakura: { grassTop: 0xffeef4, grassMid: 0xfce0ea, cliff: 0x8f7b72, accentBloom: 0xf47299 },
  coastal: { grassTop: 0xe8fbff, grassMid: 0xd8f4fa, cliff: 0x9b8667, accentBloom: 0x38bdf8 },
};

function setShadowFlags(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function applyIslandThemeColors(
  grassMeshes: THREE.Mesh[],
  theme: PersonalIslandState['theme']
) {
  const pal = THEME_PALETTES[theme];
  grassMeshes.forEach((m, idx) => {
    const mat = m.material as THREE.MeshStandardMaterial;
    if (mat && mat.color) {
      mat.color.setHex(idx % 2 === 0 ? pal.grassTop : pal.grassMid);
    }
  });
}

export function buildPersonalIslandBase(
  textures: CityTextures,
  theme: PersonalIslandState['theme']
): BuiltPersonalIslandBase {
  const root = new THREE.Group();
  const pal = THEME_PALETTES[theme];
  const grassMeshes: THREE.Mesh[] = [];

  // 1. Expansive Tropical Ocean Plane
  const oceanMat = new THREE.MeshStandardMaterial({
    map: textures.oceanWater,
    color: 0x38b6d9,
    roughness: 0.24,
    metalness: 0.12,
  });
  const ocean = new THREE.Mesh(new THREE.CircleGeometry(155, 64), oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = 0;
  ocean.receiveShadow = true;
  root.add(ocean);

  // Shallow turquoise lagoon ring around personal island
  const lagoonMat = new THREE.MeshBasicMaterial({
    color: 0x7be9f5,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const lagoon = new THREE.Mesh(new THREE.RingGeometry(13.2, 18.8, 48), lagoonMat);
  lagoon.rotation.x = -Math.PI / 2;
  lagoon.position.y = 0.04;
  root.add(lagoon);

  // 2. Organic Sculpted Heightmap Personal Island (Continuous Terrain with Beaches, Cliffs & Alpine Ridge)
  const cliffMat = new THREE.MeshStandardMaterial({
    map: textures.cliffRock,
    color: pal.cliff,
    roughness: 0.88,
    metalness: 0.04,
  });

  const getPersonalHeight = (x: number, z: number): number => {
    const warp = Math.sin(x * 0.24 + 1.2) * 1.15 + Math.cos(z * 0.22 - 0.8) * 1.15;
    const dist = Math.hypot((x + warp * 0.45) / 14.2, (z + warp * 0.35) / 12.6);
    const mask = 1 - THREE.MathUtils.smoothstep(dist, 0.62, 1.06);
    if (mask <= 0.002) return -1.8;

    const undulation = Math.sin(x * 0.32) * Math.cos(z * 0.28) * 0.45;
    let h = -1.8 + mask * (4.15 + undulation);

    // Scenic Northern Alpine Ridge peaks
    const p1 = Math.exp(-((x + 4.4) * (x + 4.4) / 12 + (z + 10.6) * (z + 10.6) / 10)) * 5.8;
    const p2 = Math.exp(-((x - 0.5) * (x - 0.5) / 16 + (z + 11.4) * (z + 11.4) / 11)) * 7.2;
    const p3 = Math.exp(-((x - 5.2) * (x - 5.2) / 11 + (z + 10.1) * (z + 10.1) / 10)) * 5.4;
    h += p1 + p2 + p3;

    // Smoothly terrace exact ground pads under every one of the 12 buildable plots
    for (let i = 0; i < ISLAND_PLOTS.length; i += 1) {
      const pl = ISLAND_PLOTS[i];
      const pd = Math.hypot(x - pl.x, z - pl.z);
      if (pd < pl.radius * 2.15) {
        const k = 1 - THREE.MathUtils.smoothstep(pd, pl.radius * 1.05, pl.radius * 2.15);
        h = THREE.MathUtils.lerp(h, pl.y - 0.14, k);
      }
    }
    return h;
  };

  const tGeo = new THREE.PlaneGeometry(42, 42, 74, 74);
  tGeo.rotateX(-Math.PI / 2);
  const tPos = tGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < tPos.count; i += 1) {
    tPos.setY(i, getPersonalHeight(tPos.getX(i), tPos.getZ(i)));
  }
  tGeo.computeVertexNormals();

  const tNorm = tGeo.attributes.normal as THREE.BufferAttribute;
  const tCols = new Float32Array(tPos.count * 3);
  const tmpC = new THREE.Color();
  const cBed = new THREE.Color(0x165e73);
  const cSand = new THREE.Color(0xf2d798);
  const cGrass = new THREE.Color(0x7ec878);
  const cLush = new THREE.Color(0x52a862);
  const cCliff = new THREE.Color(0x887968);
  const cPeak = new THREE.Color(0xeef5fa);

  for (let i = 0; i < tPos.count; i += 1) {
    const x = tPos.getX(i);
    const y = tPos.getY(i);
    const z = tPos.getZ(i);
    const ny = tNorm.getY(i);

    if (y < -0.25) {
      tmpC.copy(cBed);
    } else if (y < 0.85) {
      tmpC.copy(cSand).lerp(cGrass, THREE.MathUtils.smoothstep(y, 0.25, 0.85));
    } else {
      const mixN = 0.5 + 0.5 * Math.sin(x * 0.35 + z * 0.3);
      tmpC.copy(cLush).lerp(cGrass, mixN);
      if (y > 5.8) {
        tmpC.lerp(cPeak, THREE.MathUtils.smoothstep(y, 5.8, 8.2));
      }
    }
    if (ny < 0.82 && y > 0.35) {
      tmpC.lerp(cCliff, THREE.MathUtils.smoothstep(0.82 - ny, 0, 0.3));
    }
    tCols[i * 3] = tmpC.r;
    tCols[i * 3 + 1] = tmpC.g;
    tCols[i * 3 + 2] = tmpC.b;
  }
  tGeo.setAttribute('color', new THREE.BufferAttribute(tCols, 3));

  const mainGrassMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: textures.islandGrass,
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.02,
  });
  const terrainMesh = new THREE.Mesh(tGeo, mainGrassMat);
  terrainMesh.castShadow = true;
  terrainMesh.receiveShadow = true;
  root.add(terrainMesh);
  grassMeshes.push(terrainMesh);

  // Stylized Jagged Alpine Pines & Faceted Coastal Oaks framing the personal island (zero sphere trees!)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.9 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1e6b43, roughness: 0.78, flatShading: true });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0x35964a, roughness: 0.74, flatShading: true });
  const decorTreePos: [number, number, 'pine' | 'oak', number][] = [
    [-11.2, -3.5, 'pine', 1.15],
    [-9.6, -7.8, 'pine', 1.25],
    [-6.2, -9.2, 'pine', 1.1],
    [6.8, -9.0, 'pine', 1.2],
    [10.4, -5.8, 'pine', 1.15],
    [11.4, -0.8, 'oak', 1.05],
    [-11.0, 1.4, 'oak', 1.0],
    [9.2, 8.4, 'oak', 0.95],
    [-8.6, 8.2, 'oak', 0.95],
  ];
  decorTreePos.forEach(([tx, tz, kind, sc], idx) => {
    const ty = getPersonalHeight(tx, tz);
    if (ty < 0.75) return;
    const tg = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 1.35, 6), trunkMat);
    tr.position.y = 0.65;
    tg.add(tr);
    if (kind === 'pine') {
      for (let tier = 0; tier < 3; tier += 1) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.92 - tier * 0.22, 1.15 - tier * 0.14, 7),
          pineMat
        );
        cone.position.y = 1.25 + tier * 0.65;
        cone.rotation.y = tier * 0.55 + idx;
        tg.add(cone);
      }
    } else {
      const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), oakMat);
      b1.scale.set(1.25, 0.85, 1.15);
      b1.position.set(0, 1.65, 0);
      const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), oakMat);
      b2.position.set(0.42, 1.85, 0.28);
      tg.add(b1, b2);
    }
    tg.position.set(tx, ty - 0.08, tz);
    tg.scale.setScalar(sc);
    setShadowFlags(tg);
    root.add(tg);
  });

  // Animated Waterfall cascading from northern alpine ridge into a crystal spring pond
  const wfMat = new THREE.MeshStandardMaterial({
    map: textures.waterfallFlow,
    color: 0xbbf4ff,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
    roughness: 0.15,
    transparent: true,
    opacity: 0.88,
  });
  const waterfallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 4.0), wfMat);
  waterfallMesh.position.set(2.8, 4.1, -9.2);
  waterfallMesh.rotation.x = 0.24;
  root.add(waterfallMesh);

  const pondMat = new THREE.MeshPhysicalMaterial({
    color: 0x32cbe2,
    roughness: 0.12,
    metalness: 0.12,
    clearcoat: 0.85,
  });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(2.15, 24), pondMat);
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(2.8, 2.38, -7.6);
  root.add(pond);

  // Stratified coastal cliff boulders
  const rockGeo = new THREE.DodecahedronGeometry(0.72, 0);
  const rockPositions = [
    [-12.6, 0.45, -2.5],
    [-12.0, 0.4, 2.2],
    [12.4, 0.5, -1.8],
    [11.8, 0.45, 7.6],
    [-7.8, 0.45, 9.6],
    [6.8, 0.4, 9.8],
  ];
  rockPositions.forEach(([rx, ry, rz], i) => {
    const rk = new THREE.Mesh(rockGeo, cliffMat);
    rk.position.set(rx, ry, rz);
    rk.scale.set(1.25 + (i % 3) * 0.28, 0.72, 1.05);
    rk.rotation.y = i * 1.1;
    rk.castShadow = true;
    rk.receiveShadow = true;
    root.add(rk);
  });

  // Central stone courtyard & cobblestone paths connecting plots
  const stonePathMat = new THREE.MeshStandardMaterial({
    map: textures.stoneRoad,
    color: 0xefe3c8,
    roughness: 0.78,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const courtyard = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.55, 0.16, 28), stonePathMat);
  courtyard.position.set(0, 2.22, -0.6);
  courtyard.receiveShadow = true;
  root.add(courtyard);

  const pathLinks: [number, number, number, number][] = [
    [0, -0.6, 0, 5.5],
    [0, -0.6, -7.6, 1.2],
    [0, -0.6, 7.6, 1.2],
    [0, 5.5, -5.4, 6.4],
    [0, 5.5, 5.4, 6.4],
  ];
  pathLinks.forEach(([x1, z1, x2, z2]) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, len), stonePathMat);
    strip.position.set((x1 + x2) / 2, 2.18, (z1 + z2) / 2);
    strip.rotation.y = Math.atan2(dx, dz);
    strip.receiveShadow = true;
    root.add(strip);
  });

  // 3. Interactive 12 Buildable Plot Pads + Hit Proxies
  const plotMeshes = new Map<string, { pad: THREE.Mesh; ring: THREE.Mesh; hitProxy: THREE.Mesh }>();
  const hitProxies: THREE.Mesh[] = [];

  ISLAND_PLOTS.forEach((plot) => {
    // Low stone/grass pad for every plot
    const padMat = new THREE.MeshStandardMaterial({
      color: 0xe9dec2,
      roughness: 0.75,
    });
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(plot.radius * 0.88, plot.radius * 0.96, 0.18, 22),
      padMat
    );
    pad.position.set(plot.x, plot.y - 0.08, plot.z);
    pad.receiveShadow = true;
    root.add(pad);

    // Interactive highlight ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfbd26b,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(plot.radius * 0.84, plot.radius * 1.02, 28),
      ringMat
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(plot.x, plot.y + 0.06, plot.z);
    root.add(ring);

    // Invisible raycast hit cylinder covering ground + structure height
    const hitProxy = new THREE.Mesh(
      new THREE.CylinderGeometry(plot.radius * 0.98, plot.radius * 0.98, 4.2, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitProxy.position.set(plot.x, plot.y + 1.8, plot.z);
    hitProxy.userData.plotId = plot.id;
    root.add(hitProxy);
    hitProxies.push(hitProxy);

    plotMeshes.set(plot.id, { pad, ring, hitProxy });
  });

  // 4. Stylized Sculpted Volumetric 3D Clouds
  const clouds: BuiltPersonalIslandBase['clouds'] = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe6f6ff,
    emissiveIntensity: 0.14,
    roughness: 0.92,
    flatShading: true,
  });
  const cloudCoords = [
    [-18, 13.5, -15, 4.4, 0.14, 0],
    [16, 14.5, -17, 4.0, 0.12, 1.8],
    [20, 12.2, 2, 3.6, 0.14, 3.2],
    [-20, 12.6, 6, 3.8, 0.13, 4.5],
  ];
  cloudCoords.forEach(([cx, cy, cz, drift, speed, phase]) => {
    const cg = new THREE.Group();
    const puffs: [number, number, number, number, number, number][] = [
      [0, 0.2, 0, 1.8, 0.82, 1.35],
      [-1.4, -0.08, 0.2, 1.35, 0.68, 1.05],
      [1.45, -0.1, -0.1, 1.4, 0.7, 1.1],
      [0.3, 0.52, -0.2, 1.15, 0.68, 0.95],
    ];
    puffs.forEach(([px, py, pz, sx, sy, sz]) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), cloudMat);
      m.position.set(px, py, pz);
      m.scale.set(sx, sy, sz);
      cg.add(m);
    });
    cg.position.set(cx, cy, cz);
    root.add(cg);
    clouds.push({ group: cg, baseX: cx, baseY: cy, drift, speed, phase });
  });

  // 5. Circling Animated Sea Birds
  const birds: BuiltPersonalIslandBase['birds'] = [];
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.55 });
  for (let i = 0; i < 4; i += 1) {
    const bg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 6), birdMat);
    body.rotation.x = Math.PI / 2;
    bg.add(body);

    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.22), birdMat);
    wingL.position.set(-0.32, 0.02, 0);
    bg.add(wingL);

    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.22), birdMat);
    wingR.position.set(0.32, 0.02, 0);
    bg.add(wingR);

    root.add(bg);
    birds.push({
      group: bg,
      wingL,
      wingR,
      radius: 10.5 + i * 2.2,
      height: 8.6 + (i % 2) * 1.8,
      speed: 0.38 + i * 0.06,
      phase: i * 1.55,
    });
  }

  // 6. Cute Articulated 3D Student Explorer strolling on the personal island!
  const heroGroup = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd5b5, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.6 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.8 });

  const heroLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.48, 8), pantsMat);
  heroLegL.position.set(-0.14, 0.24, 0);
  heroGroup.add(heroLegL);

  const heroLegR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.48, 8), pantsMat);
  heroLegR.position.set(0.14, 0.24, 0);
  heroGroup.add(heroLegR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.56, 10), shirtMat);
  torso.position.y = 0.72;
  heroGroup.add(torso);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 16), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.98;
  heroGroup.add(scarf);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), skinMat);
  head.position.y = 1.24;
  heroGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.285, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hair.position.y = 1.27;
  heroGroup.add(hair);

  // Explorer cap brim
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.08, 14), scarfMat);
  cap.position.set(0, 1.38, 0.04);
  heroGroup.add(cap);

  const heroArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.44, 8), shirtMat);
  heroArmL.position.set(-0.33, 0.76, 0);
  heroGroup.add(heroArmL);

  const heroArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.44, 8), shirtMat);
  heroArmR.position.set(0.33, 0.76, 0);
  heroGroup.add(heroArmR);

  heroGroup.position.set(2.4, 2.28, 1.8);
  setShadowFlags(heroGroup);
  root.add(heroGroup);

  return {
    root,
    plotMeshes,
    hitProxies,
    clouds,
    birds,
    waterfallMesh,
    grassMeshes,
    heroGroup,
    heroLegL,
    heroLegR,
    heroArmL,
    heroArmR,
  };
}

/**
 * Composite 3-12 part procedural 3D structures for every Personal Island building!
 * Bottom-center pivot sits cleanly at y = 0 so it grounds flush on any plot pad.
 */
export function buildPersonalStructure(
  buildingId: IslandBuildingId,
  level: number,
  handles: StructureAnimHandles
): THREE.Group {
  const g = new THREE.Group();
  const scaleBoost = 1 + (Math.max(1, level) - 1) * 0.11;

  const creamWall = new THREE.MeshStandardMaterial({ color: 0xfff5e0, roughness: 0.72 });
  const warmTimber = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.78 });
  const terraRoof = new THREE.MeshStandardMaterial({ color: 0xd96342, roughness: 0.62 });
  const emeraldRoof = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.45, metalness: 0.15 });
  const goldAccent = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.26, metalness: 0.72 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.82 });
  const glowWin = new THREE.MeshStandardMaterial({
    color: 0xffefaa,
    emissive: 0xffb732,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  handles.glowMats.push(glowWin);

  switch (buildingId) {
    case 'island-cottage': {
      const foundation = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.34, 2.2), stoneMat);
      foundation.position.y = 0.17;
      g.add(foundation);

      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.45, 1.9), creamWall);
      body.position.y = 1.05;
      g.add(body);

      // Pitched terracotta roof
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.92, 1.25, 4), terraRoof);
      roof.position.y = 2.38;
      roof.rotation.y = Math.PI / 4;
      g.add(roof);

      // Chimney
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.9, 0.36), stoneMat);
      chimney.position.set(0.62, 2.45, -0.35);
      g.add(chimney);

      // Arched wooden door & glowing windows
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.88, 0.1), warmTimber);
      door.position.set(0, 0.76, 0.96);
      g.add(door);

      [-0.68, 0.68].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.08), glowWin);
        win.position.set(wx, 1.18, 0.96);
        g.add(win);
      });

      // Garden flower boxes
      const bushMat = new THREE.MeshStandardMaterial({ color: 0x2ca04c, roughness: 0.85 });
      [-0.95, 0.95].forEach((bx) => {
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), bushMat);
        bush.position.set(bx, 0.35, 1.08);
        g.add(bush);
      });

      if (level >= 2) {
        const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldAccent);
        spire.position.y = 3.16;
        g.add(spire);
      }
      break;
    }

    case 'island-library': {
      const steps = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.32, 8), stoneMat);
      steps.position.y = 0.16;
      g.add(steps);

      const hall = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, 1.65, 8), creamWall);
      hall.position.y = 1.14;
      g.add(hall);

      // Emerald Dome
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(1.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        emeraldRoof
      );
      dome.position.y = 1.92;
      g.add(dome);

      // Golden Book Emblem Finial
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.55, 8), goldAccent);
      finial.position.y = 3.42;
      g.add(finial);
      const bookGlow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.12), goldAccent);
      bookGlow.position.y = 3.72;
      g.add(bookGlow);

      // 4 Columns & glowing arched windows
      for (let i = 0; i < 4; i += 1) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.82, 0.12), glowWin);
        win.position.set(Math.sin(ang) * 1.44, 1.16, Math.cos(ang) * 1.44);
        win.rotation.y = ang;
        g.add(win);
      }
      break;
    }

    case 'island-garden': {
      const lawn = new THREE.Mesh(
        new THREE.CylinderGeometry(1.65, 1.75, 0.18, 20),
        new THREE.MeshStandardMaterial({ color: 0x3eb45c, roughness: 0.86 })
      );
      lawn.position.y = 0.09;
      g.add(lawn);

      // Wooden floral arch pergola
      [-1.05, 1.05].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.95, 8), warmTimber);
        post.position.set(px, 1.0, 0);
        g.add(post);
      });
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(1.05, 0.11, 8, 20, Math.PI),
        warmTimber
      );
      arch.position.set(0, 1.92, 0);
      g.add(arch);

      // Vibrant flower clusters
      const flowerColors = [0xf43f5e, 0xfbbf24, 0xec4899, 0xa855f7, 0xf97316];
      const swayGroup = new THREE.Group();
      for (let i = 0; i < 9; i += 1) {
        const a = (i / 9) * Math.PI * 2;
        const r = i % 2 === 0 ? 1.15 : 0.62;
        const fMat = new THREE.MeshStandardMaterial({
          color: flowerColors[i % flowerColors.length],
          roughness: 0.55,
        });
        const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), fMat);
        bloom.position.set(Math.cos(a) * r, 0.36 + (i % 2) * 0.12, Math.sin(a) * r);
        swayGroup.add(bloom);
      }
      g.add(swayGroup);
      handles.swayGroups.push(swayGroup);
      break;
    }

    case 'island-fountain': {
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.72, 0.42, 20), stoneMat);
      basin.position.y = 0.21;
      g.add(basin);

      const waterPool = new THREE.Mesh(
        new THREE.CylinderGeometry(1.36, 1.36, 0.14, 20),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.22 })
      );
      waterPool.position.y = 0.4;
      g.add(waterPool);

      const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.1, 12), stoneMat);
      tier1.position.y = 0.95;
      g.add(tier1);

      const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.38, 0.34, 16), stoneMat);
      upperBowl.position.y = 1.5;
      g.add(upperBowl);

      const jet = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 1.25, 12),
        new THREE.MeshStandardMaterial({
          color: 0xe0f7ff,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.82,
        })
      );
      jet.position.y = 2.15;
      g.add(jet);
      handles.fountainJets.push(jet);

      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldAccent);
      crystal.position.y = 2.95;
      g.add(crystal);
      break;
    }

    case 'island-pavilion': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.34, 2.55), stoneMat);
      base.position.y = 0.17;
      g.add(base);

      const redPillarMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.52 });
      const offsets = [-0.92, 0.92];
      offsets.forEach((px) =>
        offsets.forEach((pz) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.5, 10), redPillarMat);
          col.position.set(px, 1.06, pz);
          g.add(col);
        })
      );

      // Double-tier curved Vietnamese pavilion roof
      const roof1 = new THREE.Mesh(new THREE.ConeGeometry(2.2, 0.85, 4), terraRoof);
      roof1.position.y = 2.15;
      roof1.rotation.y = Math.PI / 4;
      g.add(roof1);

      const roof2 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.8, 4), terraRoof);
      roof2.position.y = 2.82;
      roof2.rotation.y = Math.PI / 4;
      g.add(roof2);

      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), glowWin);
      lantern.position.y = 1.5;
      g.add(lantern);

      const lotusFinial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), goldAccent);
      lotusFinial.position.y = 3.3;
      g.add(lotusFinial);
      break;
    }

    case 'island-turbine': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 0.45, 12), stoneMat);
      base.position.y = 0.22;
      g.add(base);

      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.18 });
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 3.6, 12), whiteMat);
      tower.position.y = 2.15;
      g.add(tower);

      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), emeraldRoof);
      hub.position.set(0, 3.9, 0.22);
      g.add(hub);

      // Spinning 3-blade rotor
      const rotor = new THREE.Group();
      rotor.position.set(0, 3.9, 0.35);
      for (let i = 0; i < 3; i += 1) {
        const bladePivot = new THREE.Group();
        bladePivot.rotation.z = (i * Math.PI * 2) / 3;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.55, 0.06), whiteMat);
        blade.position.y = 0.82;
        bladePivot.add(blade);
        rotor.add(bladePivot);
      }
      g.add(rotor);
      handles.windRotors.push(rotor);

      // Companion Solar Panel beside base
      const solar = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.08, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.2, metalness: 0.65 })
      );
      solar.position.set(1.05, 0.56, 0.65);
      solar.rotation.x = 0.45;
      g.add(solar);
      break;
    }

    case 'island-lighthouse': {
      const rockBase = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.5, 0.5, 14), stoneMat);
      rockBase.position.y = 0.25;
      g.add(rockBase);

      const redStripe = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.52 });
      const whitePaint = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.5 });

      const tiers = [
        { y: 0.85, rT: 0.78, rB: 0.9, mat: whitePaint },
        { y: 1.55, rT: 0.68, rB: 0.78, mat: redStripe },
        { y: 2.25, rT: 0.58, rB: 0.68, mat: whitePaint },
        { y: 2.95, rT: 0.5, rB: 0.58, mat: redStripe },
      ];
      tiers.forEach((tr) => {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(tr.rT, tr.rB, 0.72, 16), tr.mat);
        cyl.position.y = tr.y;
        g.add(cyl);
      });

      const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.62, 0.14, 16), stoneMat);
      deck.position.y = 3.36;
      g.add(deck);

      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.55, 14), glowWin);
      lamp.position.y = 3.7;
      g.add(lamp);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.65, 14), redStripe);
      cap.position.y = 4.28;
      g.add(cap);

      // Rotating light beam cone
      const beamGroup = new THREE.Group();
      beamGroup.position.y = 3.72;
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(1.1, 4.4, 12, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfff0a0,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.rotation.z = Math.PI / 2;
      beam.position.x = 2.2;
      beamGroup.add(beam);
      g.add(beamGroup);
      handles.lighthouseBeams.push(beamGroup);
      break;
    }

    case 'island-treehouse': {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.74, 2.2, 10), warmTimber);
      trunk.position.y = 1.1;
      g.add(trunk);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 1.95), warmTimber);
      deck.position.y = 2.0;
      g.add(deck);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 1.35), creamWall);
      cabin.position.y = 2.62;
      g.add(cabin);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.38, 0.9, 4), terraRoof);
      roof.position.y = 3.58;
      roof.rotation.y = Math.PI / 4;
      g.add(roof);

      const canopyMat = new THREE.MeshStandardMaterial({ color: 0x2f9e44, roughness: 0.84 });
      const canopyGroup = new THREE.Group();
      [
        [-1.0, 2.7, -0.4, 0.95],
        [1.05, 2.8, -0.3, 0.9],
        [0, 3.65, -0.9, 1.05],
      ].forEach(([cx, cy, cz, cr]) => {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), canopyMat);
        puff.position.set(cx, cy, cz);
        canopyGroup.add(puff);
      });
      g.add(canopyGroup);
      handles.swayGroups.push(canopyGroup);

      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), glowWin);
      lantern.position.set(0.85, 1.78, 0.85);
      g.add(lantern);
      break;
    }

    case 'island-sakura': {
      const pink1 = new THREE.MeshStandardMaterial({ color: 0xf47299, roughness: 0.78 });
      const pink2 = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.8 });
      const treeSpecs = [
        { x: -0.55, z: -0.35, s: 1.08 },
        { x: 0.75, z: 0.25, s: 0.92 },
        { x: -0.1, z: 0.75, s: 0.78 },
      ];
      const swayGroup = new THREE.Group();
      treeSpecs.forEach((ts, idx) => {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14 * ts.s, 0.22 * ts.s, 1.35 * ts.s, 8),
          warmTimber
        );
        trunk.position.set(ts.x, 0.68 * ts.s, ts.z);
        g.add(trunk);

        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.86 * ts.s, 1),
          idx % 2 === 0 ? pink1 : pink2
        );
        crown.position.set(ts.x, 1.55 * ts.s, ts.z);
        swayGroup.add(crown);
      });
      g.add(swayGroup);
      handles.swayGroups.push(swayGroup);
      break;
    }

    case 'island-pine-grove': {
      const pine1 = new THREE.MeshStandardMaterial({ color: 0x1b6b3a, roughness: 0.86 });
      const pine2 = new THREE.MeshStandardMaterial({ color: 0x2c8a4b, roughness: 0.84 });
      const swayGroup = new THREE.Group();
      [
        { x: -0.65, z: -0.4, s: 1.1 },
        { x: 0.7, z: -0.2, s: 0.96 },
        { x: 0.05, z: 0.68, s: 0.86 },
      ].forEach((ps, idx) => {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12 * ps.s, 0.18 * ps.s, 0.75 * ps.s, 7),
          warmTimber
        );
        trunk.position.set(ps.x, 0.36 * ps.s, ps.z);
        g.add(trunk);

        const pMat = idx % 2 === 0 ? pine1 : pine2;
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.75 * ps.s, 1.25 * ps.s, 7), pMat);
        c1.position.set(ps.x, 1.12 * ps.s, ps.z);
        swayGroup.add(c1);

        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.55 * ps.s, 1.05 * ps.s, 7), pMat);
        c2.position.set(ps.x, 1.82 * ps.s, ps.z);
        swayGroup.add(c2);
      });
      g.add(swayGroup);
      handles.swayGroups.push(swayGroup);
      break;
    }

    case 'island-clocktower': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.5, 1.55), stoneMat);
      base.position.y = 0.25;
      g.add(base);

      const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.55, 1.15), creamWall);
      shaft.position.y = 1.72;
      g.add(shaft);

      // Glowing Clock Faces on 4 sides
      for (let i = 0; i < 4; i += 1) {
        const ang = (i * Math.PI) / 2;
        const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16), glowWin);
        dial.rotation.x = Math.PI / 2;
        dial.rotation.z = ang;
        dial.position.set(Math.sin(ang) * 0.58, 2.45, Math.cos(ang) * 0.58);
        g.add(dial);
      }

      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.35, 4), emeraldRoof);
      spire.position.y = 3.65;
      spire.rotation.y = Math.PI / 4;
      g.add(spire);

      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), goldAccent);
      tip.position.y = 4.4;
      g.add(tip);
      break;
    }

    case 'island-dock-boat': {
      // Wooden pier planks
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 2.6), warmTimber);
      deck.position.set(0, 0.45, 0.2);
      g.add(deck);

      [-0.55, 0.55].forEach((px) =>
        [-0.95, 0.2, 1.25].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.9, 8), warmTimber);
          post.position.set(px, 0.26, pz);
          g.add(post);
        })
      );

      // Cute bobbing sailboat tied to dock
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.34, 1.55),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
      );
      boat.add(hull);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.55, 8), warmTimber);
      mast.position.y = 0.85;
      boat.add(mast);
      const sail = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 1.25, 3),
        new THREE.MeshStandardMaterial({ color: 0xfffdf5, roughness: 0.65 })
      );
      sail.position.set(0, 0.92, 0.18);
      sail.rotation.y = Math.PI / 2;
      boat.add(sail);

      boat.position.set(1.18, 0.36, 1.0);
      g.add(boat);
      handles.bobbingBoats.push(boat);
      break;
    }
  }

  // Upgrade Golden Star Crown indicator for Level 3 structures
  if (level >= 3) {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.06, 8, 28), goldAccent);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 0.12;
    g.add(crown);
  }

  g.scale.setScalar(scaleBoost);
  setShadowFlags(g);
  return g;
}
