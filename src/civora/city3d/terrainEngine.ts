import * as THREE from 'three';
import { CityTextures } from './cityMaterials';

export interface WorldBiomeSite {
  id: string;
  realmIndex?: number;
  x: number;
  z: number;
  targetY: number;
  flatRadius: number;
  blendRadius: number;
  accentHex: number;
  labelOffsetY: number;
}

/**
 * Spacious, non-overlapping adventure island layout spanning ~110x95 world units.
 * Each of the 7 GDCD realms occupies its own distinct geographical region & elevation.
 */
export const REALM_SITES: WorldBiomeSite[] = [
  {
    id: 'respect',
    realmIndex: 0,
    x: -34,
    z: -15,
    targetY: 4.8,
    flatRadius: 6.4,
    blendRadius: 13.5,
    accentHex: 0x22a853,
    labelOffsetY: 9.2,
  },
  {
    id: 'love',
    realmIndex: 1,
    x: -13,
    z: 3,
    targetY: 2.9,
    flatRadius: 5.8,
    blendRadius: 11.5,
    accentHex: 0xec4899,
    labelOffsetY: 8.0,
  },
  {
    id: 'honesty',
    realmIndex: 2,
    x: 32,
    z: -20,
    targetY: 8.6,
    flatRadius: 6.6,
    blendRadius: 14.5,
    accentHex: 0xd9463e,
    labelOffsetY: 12.2,
  },
  {
    id: 'promise',
    realmIndex: 3,
    x: 36,
    z: 6,
    targetY: 5.4,
    flatRadius: 6.2,
    blendRadius: 13.0,
    accentHex: 0xe9a42c,
    labelOffsetY: 11.4,
  },
  {
    id: 'responsibility',
    realmIndex: 4,
    x: -29,
    z: 24,
    targetY: 3.1,
    flatRadius: 6.6,
    blendRadius: 13.0,
    accentHex: 0x178f75,
    labelOffsetY: 9.2,
  },
  {
    id: 'heritage',
    realmIndex: 5,
    x: 2,
    z: 31,
    targetY: 2.7,
    flatRadius: 6.8,
    blendRadius: 13.5,
    accentHex: 0xc84332,
    labelOffsetY: 9.6,
  },
  {
    id: 'ecology',
    realmIndex: 6,
    x: 35,
    z: 29,
    targetY: 2.6,
    flatRadius: 6.8,
    blendRadius: 13.0,
    accentHex: 0x1f9d55,
    labelOffsetY: 11.8,
  },
];

export const PLAZA_SITE: WorldBiomeSite = {
  id: 'plaza',
  x: 0,
  z: 8.5,
  targetY: 3.4,
  flatRadius: 5.2,
  blendRadius: 10.5,
  accentHex: 0xe9b44c,
  labelOffsetY: 7.0,
};

export const ACADEMY_SITE: WorldBiomeSite = {
  id: 'academy',
  x: 1,
  z: -33,
  targetY: 12.6,
  flatRadius: 5.5,
  blendRadius: 13.0,
  accentHex: 0xf5b335,
  labelOffsetY: 10.5,
};

export const MYSTERY_STONES_POS = { x: -40, z: 7 };
export const MYSTERY_COVE_POS = { x: -16, z: -29 };

// Deterministic 2D smooth value noise for continuous organic terrain
function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    value += amp * (smoothNoise(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.48;
  }
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) return Math.hypot(px - ax, pz - az);
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - bx, pz - bz);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

// Winding river path from Central Emerald Lake out to Southern Bay (between Responsibility & Heritage)
const RIVER_POINTS: [number, number][] = [
  [1.0, -32.0],
  [0.5, -22.0],
  [-0.8, -11.5],
  [-2.5, -4.5],
  [-6.8, 3.0],
  [-11.5, 13.5],
  [-14.5, 22.5],
  [-15.2, 34.0],
  [-15.8, 46.0],
];

// Channel separating Eco Island (SE) from Main Archipelago
const ECO_STRAIT_SEG: [number, number, number, number] = [21.5, 14.5, 20.0, 44.0];

/**
 * Exact deterministic heightmap for the entire CIVORA 3D Adventure Island.
 * Every landmark, tree, boulder, bridge, path, and character queries this function
 * so everything sits 100% flush on natural sculpted ground.
 */
export function getTerrainHeight(x: number, z: number): number {
  // 1. Multi-lobed organic archipelago landmass envelope
  const warpX = fbm2(x * 0.032 + 3.1, z * 0.032 - 1.7, 3) * 7.5;
  const warpZ = fbm2(x * 0.032 - 4.2, z * 0.032 + 2.4, 3) * 7.5;
  const wx = x + warpX;
  const wz = z + warpZ;

  // Main island body (broad heart/crescent continent)
  const mainDist = Math.hypot(wx / 49, wz / 42);
  let islandMask = 1 - smoothstep(0.68, 1.06, mainDist);

  // Southern Heritage Peninsula lobe
  const southDist = Math.hypot((wx - 2) / 18, (wz - 31) / 15);
  islandMask = Math.max(islandMask, 1 - smoothstep(0.55, 1.05, southDist));

  // Southwest Harbor Promontory lobe
  const swDist = Math.hypot((wx + 30) / 18, (wz - 24) / 16);
  islandMask = Math.max(islandMask, 1 - smoothstep(0.55, 1.04, swDist));

  // Separate Southeastern Eco Island lobe
  const ecoDist = Math.hypot((wx - 36) / 16.5, (wz - 30) / 15.5);
  const ecoMask = 1 - smoothstep(0.56, 1.04, ecoDist);

  // Carve turquoise strait between main island and Eco Island
  const straitD = distToSegment(x, z, ...ECO_STRAIT_SEG);
  const straitCarve = 1 - smoothstep(2.8, 7.6, straitD);
  islandMask = Math.max(islandMask * (1 - straitCarve * 0.92), ecoMask);

  // Subtle offshore rocky islets
  const islet1 = 1 - smoothstep(2.5, 6.2, Math.hypot(x + 48, z - 15));
  const islet2 = 1 - smoothstep(2.2, 5.8, Math.hypot(x - 50, z + 14));
  islandMask = Math.max(islandMask, islet1 * 0.65, islet2 * 0.65);

  if (islandMask <= 0.002) {
    return -3.2;
  }

  // 2. Base rolling elevation + terraced hill stratification
  const broadNoise = fbm2(x * 0.028, z * 0.028, 4);
  const detailNoise = fbm2(x * 0.085 + 11.4, z * 0.085 - 7.2, 3);
  let h = -3.2 + islandMask * (6.2 + broadNoise * 2.8 + detailNoise * 0.95);

  // 3. Dramatic Northern Alpine Mountain Range & Twin Peaks
  const ridge1 = Math.exp(-((x + 15) * (x + 15) / 190 + (z + 37) * (z + 37) / 110)) * 16.5;
  const ridge2 = Math.exp(-((x - 16) * (x - 16) / 170 + (z + 38) * (z + 38) / 105)) * 18.0;
  const ridgeCenter = Math.exp(-((x - 1) * (x - 1) / 240 + (z + 34) * (z + 34) / 115)) * 11.5;
  const eastCrag = Math.exp(-((x - 33) * (x - 33) / 210 + (z + 21) * (z + 21) / 175)) * 7.6;
  const westPeak = Math.exp(-((x + 42) * (x + 42) / 160 + (z + 25) * (z + 25) / 150)) * 9.5;
  const cragDetail = Math.abs(fbm2(x * 0.075 + 4, z * 0.075 - 3, 3)) * 3.4;

  const mountainBoost = ridge1 + ridge2 + ridgeCenter + eastCrag + westPeak;
  if (mountainBoost > 0.2) {
    h += mountainBoost + (mountainBoost / 16) * cragDetail;
  }

  // 4. Carve Central Emerald Lake basin & Alpine Waterfall Gorge
  const lakeDist = Math.hypot((x + 1.5) / 8.8, (z + 8.0) / 7.2);
  const lakeCarve = 1 - smoothstep(0.55, 1.18, lakeDist);
  if (lakeCarve > 0) {
    h = THREE.MathUtils.lerp(h, 0.55, lakeCarve * 0.92);
  }

  // Winding southern river canyon
  let minRiverDist = 999;
  for (let i = 0; i < RIVER_POINTS.length - 1; i += 1) {
    const [ax, az] = RIVER_POINTS[i];
    const [bx, bz] = RIVER_POINTS[i + 1];
    const d = distToSegment(x, z, ax, az, bx, bz);
    if (d < minRiverDist) minRiverDist = d;
  }
  const riverWidth = z < -14 ? 2.4 : 3.2;
  const riverCarve = 1 - smoothstep(riverWidth * 0.48, riverWidth * 1.6, minRiverDist);
  if (riverCarve > 0 && z > -24) {
    const bedY = z < -12 ? 3.2 : z < 10 ? 0.55 : -0.65;
    h = THREE.MathUtils.lerp(h, bedY, riverCarve * 0.88);
  }

  // Northern Cove inlet (for Mystery Crystal Cove)
  const coveDist = Math.hypot((x + 17) / 8.0, (z + 30) / 6.5);
  const coveCarve = 1 - smoothstep(0.45, 1.0, coveDist);
  if (coveCarve > 0) {
    h = THREE.MathUtils.lerp(h, -0.5, coveCarve * 0.72);
  }

  // 5. Smoothly terrace & flatten natural clearings for all 7 Realms + Plaza + Academy
  const allSites = [...REALM_SITES, PLAZA_SITE, ACADEMY_SITE];
  for (let i = 0; i < allSites.length; i += 1) {
    const s = allSites[i];
    const d = Math.hypot(x - s.x, z - s.z);
    if (d < s.blendRadius) {
      const k = 1 - smoothstep(s.flatRadius, s.blendRadius, d);
      h = THREE.MathUtils.lerp(h, s.targetY, k);
    }
  }

  // Mystery standing-stone forest clearing
  const mystD = Math.hypot(x - MYSTERY_STONES_POS.x, z - MYSTERY_STONES_POS.z);
  if (mystD < 9.5) {
    const k = 1 - smoothstep(4.2, 9.5, mystD);
    h = THREE.MathUtils.lerp(h, 3.6, k);
  }

  return h;
}

export interface SkyDomeRig {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  setPalette: (zenith: THREE.Color, mid: THREE.Color, horizon: THREE.Color, sunDir: THREE.Vector3) => void;
}

export function buildSkyDome(): SkyDomeRig {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: new THREE.Color(0x2878c8) },
      uMid: { value: new THREE.Color(0x63b8e8) },
      uHorizon: { value: new THREE.Color(0xdcf3fa) },
      uSunDir: { value: new THREE.Vector3(0.42, 0.55, -0.72).normalize() },
      uSunColor: { value: new THREE.Color(0xfff5d4) },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldDir;
      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uZenith, smoothstep(0.24, 0.85, h));
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 14.0) * 0.42;
        col += uSunColor * pow(sunAmt, 220.0) * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), mat);
  return {
    mesh,
    material: mat,
    setPalette: (zenith, mid, horizon, sunDir) => {
      mat.uniforms.uZenith.value.lerp(zenith, 0.08);
      mat.uniforms.uMid.value.lerp(mid, 0.08);
      mat.uniforms.uHorizon.value.lerp(horizon, 0.08);
      mat.uniforms.uSunDir.value.copy(sunDir).normalize();
    },
  };
}

export interface BuiltTerrainSystem {
  group: THREE.Group;
  oceanMesh: THREE.Mesh;
  oceanBaseY: Float32Array;
  riverMeshes: THREE.Mesh[];
  waterfallMeshes: THREE.Mesh[];
  skyDome: SkyDomeRig;
}

/**
 * Builds the entire sculpted heightmap island, vertex-colored biome terrain,
 * animated ocean with turquoise coastal shallows, highland lakes, river canyon,
 * multi-tier waterfalls, adventure trails, and arched bridges.
 */
export function buildAdventureTerrain(textures: CityTextures): BuiltTerrainSystem {
  const group = new THREE.Group();

  // 1. Sky Dome
  const skyDome = buildSkyDome();
  group.add(skyDome.mesh);

  // 2. High-Resolution Sculpted Heightmap Island Mesh (144x144 units, 136x136 grid)
  const size = 148;
  const segs = 136;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const vertCount = posAttr.count;
  for (let i = 0; i < vertCount; i += 1) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, getTerrainHeight(x, z));
  }
  terrainGeo.computeVertexNormals();

  // Rich Stylized Biome Vertex Coloring based on elevation, slope normal, and region
  const normAttr = terrainGeo.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(vertCount * 3);
  const c = new THREE.Color();

  const colDeepBed = new THREE.Color(0x0c4a63);
  const colSand = new THREE.Color(0xeed292);
  const colWetSand = new THREE.Color(0xcfb172);
  const colMeadow = new THREE.Color(0x4ba84f);
  const colLushGreen = new THREE.Color(0x2f8748);
  const colDeepForest = new THREE.Color(0x1f5f3c);
  const colGoldenGrass = new THREE.Color(0x7cb342);
  const colCliffWarm = new THREE.Color(0x8c7760);
  const colCliffSlate = new THREE.Color(0x5b646e);
  const colAlpineRock = new THREE.Color(0x6b7480);
  const colSnowPeak = new THREE.Color(0xf2f7fb);

  for (let i = 0; i < vertCount; i += 1) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const ny = normAttr.getY(i);
    const patch = smoothNoise(x * 0.09 + 5, z * 0.09 - 4);

    if (y < -0.5) {
      c.copy(colDeepBed);
    } else if (y < 0.35) {
      c.copy(colWetSand).lerp(colSand, smoothstep(-0.5, 0.35, y));
    } else if (y < 1.35) {
      c.copy(colSand).lerp(colMeadow, smoothstep(0.45, 1.35, y));
    } else {
      // Biome-specific grass richness
      c.copy(colLushGreen).lerp(colMeadow, patch);

      // Deeper emerald forest in western/northern woods
      if (x < -16 && z < 16) {
        c.lerp(colDeepForest, 0.32 * (1 - patch));
      }
      // Warm sunlit highland meadow around Vương Quốc Giữ Chữ Tín
      const promiseDist = Math.hypot(x - 36, z - 6);
      if (promiseDist < 17) {
        c.lerp(colGoldenGrass, (1 - promiseDist / 17) * 0.45);
      }
      // Soft mossy emerald + subtle petal carpet around Thung Lũng Yêu Thương
      const loveDist = Math.hypot(x + 13, z - 3);
      if (loveDist < 13) {
        c.lerp(new THREE.Color(0x5bb864), (1 - loveDist / 13) * 0.42);
      }
      // Elevated highland transition
      if (y > 8.0) {
        c.lerp(colAlpineRock, smoothstep(8.0, 14.0, y) * 0.72);
      }
      if (y > 14.5) {
        c.lerp(colSnowPeak, smoothstep(14.5, 18.2, y));
      }
    }

    // Steep slope rock stratification (cliffs & crags!)
    if (ny < 0.84 && y > 0.35) {
      const rockMix = smoothstep(0.84, 0.56, ny);
      const strata = 0.5 + 0.5 * Math.sin(y * 1.9 + patch * 2.5);
      const cliffCol = colCliffSlate.clone().lerp(colCliffWarm, strata * 0.65);
      c.lerp(cliffCol, rockMix);
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: textures.islandGrass,
    roughness: 0.88,
    metalness: 0.02,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;
  group.add(terrainMesh);

  // 3. Expansive Animated Ocean with Deep Sapphire -> Turquoise Coastal Feel
  const oceanGeo = new THREE.PlaneGeometry(540, 540, 56, 56);
  oceanGeo.rotateX(-Math.PI / 2);
  const oPos = oceanGeo.attributes.position as THREE.BufferAttribute;
  const oceanBaseY = new Float32Array(oPos.count);
  const oColors = new Float32Array(oPos.count * 3);
  const shallowWater = new THREE.Color(0x28b8cc);
  const midOcean = new THREE.Color(0x167fa6);
  const deepOcean = new THREE.Color(0x0d4f78);
  const tmpW = new THREE.Color();

  for (let i = 0; i < oPos.count; i += 1) {
    const ox = oPos.getX(i);
    const oz = oPos.getZ(i);
    oceanBaseY[i] = 0.0;
    const d = Math.hypot(ox / 58, oz / 50);
    if (d < 1.18) {
      tmpW.copy(shallowWater).lerp(midOcean, smoothstep(0.65, 1.18, d));
    } else {
      tmpW.copy(midOcean).lerp(deepOcean, smoothstep(1.18, 2.6, d));
    }
    oColors[i * 3] = tmpW.r;
    oColors[i * 3 + 1] = tmpW.g;
    oColors[i * 3 + 2] = tmpW.b;
  }
  oceanGeo.setAttribute('color', new THREE.BufferAttribute(oColors, 3));

  const oceanMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: textures.oceanWater,
    roughness: 0.16,
    metalness: 0.12,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.92,
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.y = 0.0;
  oceanMesh.receiveShadow = true;
  group.add(oceanMesh);

  // 4. Elevated Central Emerald Lake + Alpine Headwater Pond + Flowing River Ribbon
  const riverMeshes: THREE.Mesh[] = [];
  const lakeWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x35c9dc,
    map: textures.oceanWater,
    roughness: 0.12,
    metalness: 0.14,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.88,
  });

  // Central Emerald Lake
  const centralLake = new THREE.Mesh(new THREE.CircleGeometry(9.6, 36), lakeWaterMat);
  centralLake.rotation.x = -Math.PI / 2;
  centralLake.scale.set(1.06, 0.84, 1);
  centralLake.position.set(-1.5, 1.55, -8.0);
  centralLake.receiveShadow = true;
  group.add(centralLake);
  riverMeshes.push(centralLake);

  // Alpine Spring Pond near Academy Summit
  const alpinePond = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), lakeWaterMat);
  alpinePond.rotation.x = -Math.PI / 2;
  alpinePond.position.set(0.8, 11.4, -29.2);
  group.add(alpinePond);
  riverMeshes.push(alpinePond);

  // Flowing Southern River Ribbon from Central Lake to Bay
  const riverSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.5, 1.52, -3.5),
    new THREE.Vector3(-6.8, 1.48, 3.0),
    new THREE.Vector3(-11.4, 1.38, 13.5),
    new THREE.Vector3(-14.4, 0.82, 22.5),
    new THREE.Vector3(-15.2, 0.25, 33.5),
    new THREE.Vector3(-15.8, 0.08, 43.0),
  ]);
  const riverRibbon = buildSplineRibbon(riverSpline, 44, 3.2, lakeWaterMat);
  group.add(riverRibbon);
  riverMeshes.push(riverRibbon);

  // 5. Dramatic Cascading Waterfalls (Northern Alpine Falls + Eastern Citadel Cliff Falls)
  const waterfallMeshes: THREE.Mesh[] = [];
  const wfMat = new THREE.MeshStandardMaterial({
    map: textures.waterfallFlow,
    color: 0xcbf6ff,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.28,
    roughness: 0.18,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });

  const wfFoamMat = new THREE.MeshBasicMaterial({
    color: 0xf0fcff,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });

  const addWaterfall = (
    x: number,
    topY: number,
    bottomY: number,
    z: number,
    width: number,
    rotY = 0,
    tiltX = 0.26
  ) => {
    const h = Math.max(1.5, topY - bottomY);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(width, h, 4, 8), wfMat);
    sheet.position.set(x, bottomY + h * 0.5, z);
    sheet.rotation.set(tiltX, rotY, 0);
    group.add(sheet);
    waterfallMeshes.push(sheet);

    // Frothy splash rings at base
    const splash = new THREE.Mesh(new THREE.CircleGeometry(width * 0.82, 20), wfFoamMat);
    splash.rotation.x = -Math.PI / 2;
    splash.position.set(x + Math.sin(rotY) * (h * 0.14), bottomY + 0.12, z + Math.cos(rotY) * (h * 0.14));
    group.add(splash);
  };

  // Grand Twin Alpine Waterfall plunging into Central Emerald Lake
  addWaterfall(0.6, 11.4, 1.55, -21.2, 3.8, 0.05, 0.34);
  addWaterfall(-2.4, 9.6, 1.55, -20.2, 2.2, 0.18, 0.38);
  // River Rapids Cascade into Southern Bay
  addWaterfall(-13.6, 1.48, 0.15, 20.4, 3.0, -0.22, 0.45);
  // Eastern Cliff Waterfall below Honesty Citadel
  addWaterfall(41.5, 6.2, 0.05, -14.5, 2.4, 1.15, 0.28);

  // 6. Terrain-Conforming Adventure Trails Connecting All 7 Realms + Plaza
  const trailMat = new THREE.MeshStandardMaterial({
    map: textures.stoneRoad,
    color: 0xe6d4b3,
    roughness: 0.85,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const trailPaths: [number, number][][] = [
    // Plaza -> Love Valley -> Respect Plateau
    [
      [0, 8.5],
      [-7, 6.0],
      [-13, 3.0],
      [-23, -5.0],
      [-34, -15],
    ],
    // Plaza -> Promise Kingdom -> Honesty Citadel
    [
      [0, 8.5],
      [14, 9.0],
      [25, 7.5],
      [36, 6.0],
      [35, -7.0],
      [32, -20],
    ],
    // Plaza -> Heritage Peninsula
    [
      [0, 8.5],
      [1, 19.5],
      [2, 31],
    ],
    // Heritage -> Responsibility Harbor (via Southern River Bridge)
    [
      [2, 31],
      [-14.5, 25.5],
      [-29, 24],
    ],
    // Heritage -> Eco Island (via Coastal Strait Bridge)
    [
      [2, 31],
      [19.5, 30.0],
      [35, 29],
    ],
    // Love Valley -> Responsibility Harbor
    [
      [-13, 3.0],
      [-21, 12.0],
      [-29, 24],
    ],
    // Respect Plateau -> Northern Alpine Switchback -> Academy
    [
      [-34, -15],
      [-22, -24],
      [-10, -28],
      [1, -33],
    ],
  ];

  trailPaths.forEach((pts) => {
    const vecs = pts.map(([tx, tz]) => new THREE.Vector3(tx, getTerrainHeight(tx, tz) + 0.12, tz));
    const curve = new THREE.CatmullRomCurve3(vecs);
    const trail = buildTerrainConformingTrail(curve, 36, 1.55, trailMat);
    group.add(trail);
  });

  // 7. Handcrafted Arched Stone & Timber Bridges
  const bridgeSpecs = [
    // Love Valley river bridge
    { ax: -3.5, az: 5.5, bx: -10.5, bz: 2.5, width: 2.1, archHeight: 1.35, style: 'timber' as const },
    // Southern River Stone Arch Bridge (Responsibility <-> Heritage)
    { ax: -19.2, az: 24.8, bx: -9.8, bz: 26.8, width: 2.5, archHeight: 2.0, style: 'stone' as const },
    // Grand Turquoise Strait Bridge (Heritage <-> Eco Island)
    { ax: 14.2, az: 30.2, bx: 26.2, bz: 29.5, width: 2.7, archHeight: 2.4, style: 'stone' as const },
    // Northern Highland Gorge Bridge
    { ax: 12.0, az: -26.0, bx: 23.0, bz: -23.0, width: 2.1, archHeight: 1.8, style: 'timber' as const },
  ];

  bridgeSpecs.forEach((b) => {
    const bridge = buildAdventureBridge(b.ax, b.az, b.bx, b.bz, b.width, b.archHeight, b.style);
    group.add(bridge);
  });

  return {
    group,
    oceanMesh,
    oceanBaseY,
    riverMeshes,
    waterfallMeshes,
    skyDome,
  };
}

function buildSplineRibbon(
  curve: THREE.CatmullRomCurve3,
  steps: number,
  halfWidth: number,
  material: THREE.Material
): THREE.Mesh {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3();

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    side.crossVectors(tan, up).normalize();
    const w = halfWidth * (0.85 + t * 0.45);
    positions.push(p.x - side.x * w, p.y, p.z - side.z * w);
    positions.push(p.x + side.x * w, p.y, p.z + side.z * w);
    uvs.push(0, t * 5, 1, t * 5);
    if (i < steps) {
      const idx = i * 2;
      indices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

function buildTerrainConformingTrail(
  curve: THREE.CatmullRomCurve3,
  steps: number,
  halfWidth: number,
  material: THREE.Material
): THREE.Mesh {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3();

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    side.crossVectors(tan, up).normalize();

    const lx = p.x - side.x * halfWidth;
    const lz = p.z - side.z * halfWidth;
    const rx = p.x + side.x * halfWidth;
    const rz = p.z + side.z * halfWidth;

    const ly = Math.max(0.35, getTerrainHeight(lx, lz) + 0.1);
    const ry = Math.max(0.35, getTerrainHeight(rx, rz) + 0.1);

    positions.push(lx, ly, lz);
    positions.push(rx, ry, rz);
    uvs.push(0, t * 14, 1, t * 14);
    if (i < steps) {
      const idx = i * 2;
      indices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

function buildAdventureBridge(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  width: number,
  archHeight: number,
  style: 'stone' | 'timber'
): THREE.Group {
  const g = new THREE.Group();
  const ay = Math.max(1.3, getTerrainHeight(ax, az));
  const by = Math.max(1.3, getTerrainHeight(bx, bz));
  const midX = (ax + bx) / 2;
  const midZ = (az + bz) / 2;
  const len = Math.hypot(bx - ax, bz - az);
  const yaw = Math.atan2(bz - az, bx - ax);

  const deckMat = new THREE.MeshStandardMaterial({
    color: style === 'stone' ? 0xd9cbb0 : 0x9c6638,
    roughness: style === 'stone' ? 0.8 : 0.86,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: style === 'stone' ? 0xb5a489 : 0x6b3e1f,
    roughness: 0.78,
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffe08a,
    emissive: 0xffb336,
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });

  const steps = 11;
  for (let i = 0; i < steps; i += 1) {
    const u = i / (steps - 1);
    const localX = (u - 0.5) * len;
    const baseY = THREE.MathUtils.lerp(ay, by, u);
    const archY = baseY + Math.sin(u * Math.PI) * archHeight;
    const slope = (by - ay) / len + (Math.cos(u * Math.PI) * Math.PI * archHeight) / len;
    const segLen = len / steps + 0.25;

    const plank = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.34, width), deckMat);
    plank.position.set(localX, archY, 0);
    plank.rotation.z = Math.atan(slope);
    plank.castShadow = true;
    plank.receiveShadow = true;
    g.add(plank);

    // Side balustrades & posts
    [-width * 0.46, width * 0.46].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.24, 0.16), railMat);
      rail.position.set(localX, archY + 0.55, rz);
      rail.rotation.z = plank.rotation.z;
      rail.castShadow = true;
      g.add(rail);

      if (i % 2 === 0) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.22), railMat);
        post.position.set(localX, archY + 0.36, rz);
        post.castShadow = true;
        g.add(post);

        if (i === 0 || i === steps - 1 || i === Math.floor(steps / 2)) {
          const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), lanternMat);
          lamp.position.set(localX, archY + 0.85, rz);
          g.add(lamp);
        }
      }
    });
  }

  // Stone piers anchoring bridge into river/sea bed
  [-len * 0.44, 0, len * 0.44].forEach((px, idx) => {
    const pierH = idx === 1 ? archHeight + 2.4 : 2.6;
    const pier = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.65, pierH, 8),
      railMat
    );
    pier.position.set(px, (ay + by) * 0.5 - pierH * 0.35, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);
  });

  g.position.set(midX, 0, midZ);
  g.rotation.y = -yaw;
  return g;
}
