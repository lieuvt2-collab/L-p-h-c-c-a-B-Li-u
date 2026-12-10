import * as THREE from 'three';
import {
  ACADEMY_SITE,
  getTerrainHeight,
  MYSTERY_STONES_POS,
  PLAZA_SITE,
  REALM_SITES,
} from './terrainEngine';

/**
 * Stylized Non-Spherical Forest, Rocks, Wildflowers & Grass Engine.
 * Uses InstancedMesh for silky-smooth frame rates with rich multi-tier silhouettes:
 * - Sculpted Jagged Alpine Pines (3 stacked irregular star-frond cones)
 * - Asymmetric Multi-Canopy Stylized Oaks (faceted angular bough clusters, NOT balls!)
 * - Sweeping Wind-Bent Sakura Blossom Trees (in Love Valley & Heritage groves)
 * - Arched Coastal Palms (along sandy coves & Eco Island)
 * - Faceted Stratified Cliff Boulders & Mossy Rocks
 */

export interface BuiltFoliageWorld {
  group: THREE.Group;
  swayCanopyGroup: THREE.Group;
  petalParticles: THREE.Points;
  petalBase: Float32Array;
}

// Seeded PRNG so the adventure forest is lush, artistic, and deterministic
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Creates a jagged star-lobed pine tier geometry (NOT a smooth toy cone)
 */
function createJaggedPineTierGeometry(radius: number, height: number, lobes = 7): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, lobes * 2, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.05) {
      const angle = Math.atan2(z, x);
      const starFactor = 0.8 + 0.28 * Math.cos(angle * lobes);
      const droop = y < 0 ? -0.14 * (r / radius) : 0;
      pos.setXYZ(i, x * starFactor, y + droop, z * starFactor);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates an asymmetric faceted stylized foliage bough tuft (sculpted game-art canopy, NOT a sphere)
 */
function createFacetedCanopyGeometry(radius: number): THREE.BufferGeometry {
  const geo = new THREE.DodecahedronGeometry(radius, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const ridge = 0.84 + 0.22 * Math.sin(angle * 3.0 + y * 2.1) + 0.14 * Math.cos(angle * 5.0 - z);
    // Flatten underside slightly like painted Ghibli/Zelda foliage clouds
    const ny = y < 0 ? y * 0.62 : y * 0.88;
    pos.setXYZ(i, x * ridge * 1.15, ny, z * ridge * 1.05);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a faceted angular cliff boulder geometry
 */
function createStylizedBoulderGeometry(): THREE.BufferGeometry {
  const geo = new THREE.DodecahedronGeometry(1.0, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const warp = 0.8 + 0.32 * Math.sin(x * 3.7 + z * 2.9);
    pos.setXYZ(i, x * warp * 1.25, y * 0.72, z * warp);
  }
  geo.computeVertexNormals();
  return geo;
}

function isNearAnyLandmark(x: number, z: number): boolean {
  const sites = [...REALM_SITES, PLAZA_SITE, ACADEMY_SITE];
  for (let i = 0; i < sites.length; i += 1) {
    const s = sites[i];
    if (Math.hypot(x - s.x, z - s.z) < s.flatRadius + 2.6) return true;
  }
  if (Math.hypot(x - MYSTERY_STONES_POS.x, z - MYSTERY_STONES_POS.z) < 5.5) return true;
  return false;
}

export function buildStylizedFoliage(): BuiltFoliageWorld {
  const group = new THREE.Group();
  const swayCanopyGroup = new THREE.Group();
  group.add(swayCanopyGroup);

  const rand = mulberry32(720261);

  interface TreeTransform {
    x: number;
    y: number;
    z: number;
    scale: number;
    rotY: number;
    tiltX: number;
    tiltZ: number;
    colorHex: number;
  }

  const pines: TreeTransform[] = [];
  const oaks: TreeTransform[] = [];
  const sakuras: TreeTransform[] = [];
  const palms: TreeTransform[] = [];
  const boulders: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rotY: number; colorHex: number }[] = [];

  const pinePalette = [0x1c5c42, 0x246b4b, 0x184e3b, 0x2b7a52, 0x1e6049];
  const oakPalette = [0x358c44, 0x45a349, 0x2b783e, 0x56b047, 0x62a83c, 0x2d7f50];
  const sakuraPalette = [0xf48fb1, 0xf8a5c2, 0xe86b99, 0xffb7ce];
  const rockPalette = [0x6e7680, 0x7e766b, 0x5c646d, 0x8b7e6d];

  // 1. Scatter 320 trees organically across elevation bands & biomes
  for (let attempt = 0; attempt < 1100; attempt += 1) {
    const x = (rand() - 0.5) * 116;
    const z = (rand() - 0.5) * 98;
    const y = getTerrainHeight(x, z);
    if (y < 0.9 || y > 13.8) continue;
    if (isNearAnyLandmark(x, z)) continue;

    // Avoid steep cliff faces for trees (put boulders there instead)
    const slope = Math.max(
      Math.abs(getTerrainHeight(x + 1.2, z) - y),
      Math.abs(getTerrainHeight(x, z + 1.2) - y)
    );
    if (slope > 0.95) {
      if (boulders.length < 85 && rand() < 0.45) {
        boulders.push({
          x,
          y: y - 0.25,
          z,
          sx: 0.7 + rand() * 1.4,
          sy: 0.6 + rand() * 1.1,
          sz: 0.7 + rand() * 1.3,
          rotY: rand() * Math.PI * 2,
          colorHex: rockPalette[Math.floor(rand() * rockPalette.length)],
        });
      }
      continue;
    }

    // Distance to Love Valley (Sakura Biome)
    const dLove = Math.hypot(x + 13, z - 3);
    // Distance to Eco Island or sandy shoreline
    const dEco = Math.hypot(x - 35, z - 29);

    if (dLove < 18 && sakuras.length < 44) {
      sakuras.push({
        x,
        y,
        z,
        scale: 0.85 + rand() * 0.55,
        rotY: rand() * Math.PI * 2,
        tiltX: (rand() - 0.5) * 0.14,
        tiltZ: (rand() - 0.5) * 0.14,
        colorHex: sakuraPalette[Math.floor(rand() * sakuraPalette.length)],
      });
    } else if ((y < 2.2 || dEco < 16) && palms.length < 42 && z > 2) {
      palms.push({
        x,
        y,
        z,
        scale: 0.85 + rand() * 0.45,
        rotY: rand() * Math.PI * 2,
        tiltX: (rand() - 0.5) * 0.16,
        tiltZ: (rand() - 0.5) * 0.16,
        colorHex: 0x3ba852,
      });
    } else if ((y > 5.0 || z < -12 || x < -26) && pines.length < 130) {
      pines.push({
        x,
        y,
        z,
        scale: 0.8 + rand() * 0.72,
        rotY: rand() * Math.PI * 2,
        tiltX: (rand() - 0.5) * 0.08,
        tiltZ: (rand() - 0.5) * 0.08,
        colorHex: pinePalette[Math.floor(rand() * pinePalette.length)],
      });
    } else if (oaks.length < 110) {
      oaks.push({
        x,
        y,
        z,
        scale: 0.82 + rand() * 0.58,
        rotY: rand() * Math.PI * 2,
        tiltX: (rand() - 0.5) * 0.1,
        tiltZ: (rand() - 0.5) * 0.1,
        colorHex: oakPalette[Math.floor(rand() * oakPalette.length)],
      });
    }
  }

  // Add guaranteed ring of Sakura blossom trees around Love Valley & Heritage pond
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2 + 0.2;
    const r = 8.4 + (i % 3) * 1.8;
    const sx = -13 + Math.cos(a) * r;
    const sz = 3 + Math.sin(a) * r;
    const sy = getTerrainHeight(sx, sz);
    if (sy > 1.4) {
      sakuras.push({
        x: sx,
        y: sy,
        z: sz,
        scale: 0.95 + (i % 3) * 0.22,
        rotY: a,
        tiltX: 0.06,
        tiltZ: -0.05,
        colorHex: sakuraPalette[i % sakuraPalette.length],
      });
    }
  }

  // Add scenic coastal rock formations around shoreline & cliffs
  for (let i = 0; i < 42; i += 1) {
    const a = (i / 42) * Math.PI * 2;
    const rad = 43 + (i % 4) * 3.5;
    const rx = Math.cos(a) * rad * 1.05;
    const rz = Math.sin(a) * rad * 0.88;
    const ry = getTerrainHeight(rx, rz);
    if (ry > -1.2 && ry < 3.2) {
      boulders.push({
        x: rx,
        y: ry - 0.2,
        z: rz,
        sx: 1.0 + (i % 3) * 0.75,
        sy: 0.8 + (i % 4) * 0.5,
        sz: 1.0 + ((i + 1) % 3) * 0.65,
        rotY: a * 1.7,
        colorHex: rockPalette[i % rockPalette.length],
      });
    }
  }

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  // --- A. INSTANCED ALPINE PINES (Tapered bark trunk + 3 stacked jagged star tiers) ---
  if (pines.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.34, 2.3, 6);
    trunkGeo.translate(0, 1.15, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.92 });
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, pines.length);
    trunkInst.castShadow = true;
    trunkInst.receiveShadow = true;

    const tier1Geo = createJaggedPineTierGeometry(1.55, 2.2, 7);
    tier1Geo.translate(0, 2.45, 0);
    const tier2Geo = createJaggedPineTierGeometry(1.22, 1.95, 7);
    tier2Geo.translate(0, 3.65, 0);
    const tier3Geo = createJaggedPineTierGeometry(0.82, 1.55, 6);
    tier3Geo.translate(0, 4.75, 0);

    const pineMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.82,
      flatShading: true,
    });
    const t1Inst = new THREE.InstancedMesh(tier1Geo, pineMat, pines.length);
    const t2Inst = new THREE.InstancedMesh(tier2Geo, pineMat, pines.length);
    const t3Inst = new THREE.InstancedMesh(tier3Geo, pineMat, pines.length);
    [t1Inst, t2Inst, t3Inst].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });

    pines.forEach((p, idx) => {
      dummy.position.set(p.x, p.y - 0.12, p.z);
      dummy.rotation.set(p.tiltX, p.rotY, p.tiltZ);
      dummy.scale.set(p.scale, p.scale * (0.95 + (idx % 3) * 0.12), p.scale);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);
      t1Inst.setMatrixAt(idx, dummy.matrix);
      dummy.rotation.y += 0.45;
      dummy.updateMatrix();
      t2Inst.setMatrixAt(idx, dummy.matrix);
      dummy.rotation.y += 0.45;
      dummy.updateMatrix();
      t3Inst.setMatrixAt(idx, dummy.matrix);

      color.setHex(p.colorHex);
      t1Inst.setColorAt(idx, color);
      t2Inst.setColorAt(idx, color.clone().offsetHSL(0.01, 0.03, 0.04));
      t3Inst.setColorAt(idx, color.clone().offsetHSL(0.015, 0.05, 0.08));
    });

    [trunkInst, t1Inst, t2Inst, t3Inst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    });

    group.add(trunkInst);
    swayCanopyGroup.add(t1Inst, t2Inst, t3Inst);
  }

  // --- B. INSTANCED STYLIZED OAKS (Twisted Trunk + 3 Asymmetric Faceted Foliage Boughs) ---
  if (oaks.length > 0) {
    const oakTrunkGeo = new THREE.CylinderGeometry(0.18, 0.38, 2.4, 6);
    oakTrunkGeo.translate(0, 1.2, 0);
    const oakTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.9 });
    const oakTrunkInst = new THREE.InstancedMesh(oakTrunkGeo, oakTrunkMat, oaks.length);
    oakTrunkInst.castShadow = true;
    oakTrunkInst.receiveShadow = true;

    const mainBoughGeo = createFacetedCanopyGeometry(1.38);
    const sideBoughGeo = createFacetedCanopyGeometry(0.95);
    const oakLeafMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      flatShading: true,
    });

    const b1Inst = new THREE.InstancedMesh(mainBoughGeo, oakLeafMat, oaks.length);
    const b2Inst = new THREE.InstancedMesh(sideBoughGeo, oakLeafMat, oaks.length);
    const b3Inst = new THREE.InstancedMesh(sideBoughGeo, oakLeafMat, oaks.length);
    [b1Inst, b2Inst, b3Inst].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });

    oaks.forEach((o, idx) => {
      dummy.position.set(o.x, o.y - 0.1, o.z);
      dummy.rotation.set(o.tiltX, o.rotY, o.tiltZ);
      dummy.scale.setScalar(o.scale);
      dummy.updateMatrix();
      oakTrunkInst.setMatrixAt(idx, dummy.matrix);

      // Offset asymmetric bough clusters for natural painterly tree silhouette
      dummy.position.set(o.x, o.y + 2.85 * o.scale, o.z);
      dummy.scale.set(o.scale * 1.05, o.scale * 0.85, o.scale);
      dummy.updateMatrix();
      b1Inst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(
        o.x + Math.cos(o.rotY) * 0.85 * o.scale,
        o.y + 2.35 * o.scale,
        o.z + Math.sin(o.rotY) * 0.85 * o.scale
      );
      dummy.scale.setScalar(o.scale * 0.92);
      dummy.updateMatrix();
      b2Inst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(
        o.x - Math.cos(o.rotY + 0.8) * 0.75 * o.scale,
        o.y + 2.55 * o.scale,
        o.z - Math.sin(o.rotY + 0.8) * 0.75 * o.scale
      );
      dummy.scale.setScalar(o.scale * 0.82);
      dummy.updateMatrix();
      b3Inst.setMatrixAt(idx, dummy.matrix);

      color.setHex(o.colorHex);
      b1Inst.setColorAt(idx, color.clone().offsetHSL(0, 0.03, 0.05));
      b2Inst.setColorAt(idx, color);
      b3Inst.setColorAt(idx, color.clone().offsetHSL(-0.01, -0.02, -0.04));
    });

    [oakTrunkInst, b1Inst, b2Inst, b3Inst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    });
    group.add(oakTrunkInst);
    swayCanopyGroup.add(b1Inst, b2Inst, b3Inst);
  }

  // --- C. INSTANCED SAKURA BLOSSOM TREES (Sweeping wide layered canopies) ---
  if (sakuras.length > 0) {
    const sakTrunkGeo = new THREE.CylinderGeometry(0.16, 0.34, 2.3, 6);
    sakTrunkGeo.translate(0, 1.15, 0);
    const sakTrunkMat = new THREE.MeshStandardMaterial({ color: 0x523428, roughness: 0.9 });
    const sakTrunkInst = new THREE.InstancedMesh(sakTrunkGeo, sakTrunkMat, sakuras.length);
    sakTrunkInst.castShadow = true;

    const sakCrownGeo = createFacetedCanopyGeometry(1.55);
    const sakLeafMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      flatShading: true,
    });
    const sakC1 = new THREE.InstancedMesh(sakCrownGeo, sakLeafMat, sakuras.length);
    const sakC2 = new THREE.InstancedMesh(sakCrownGeo, sakLeafMat, sakuras.length);
    sakC1.castShadow = true;
    sakC2.castShadow = true;

    sakuras.forEach((s, idx) => {
      dummy.position.set(s.x, s.y - 0.1, s.z);
      dummy.rotation.set(s.tiltX, s.rotY, s.tiltZ);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      sakTrunkInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(s.x, s.y + 2.65 * s.scale, s.z);
      dummy.scale.set(s.scale * 1.22, s.scale * 0.62, s.scale * 1.15);
      dummy.updateMatrix();
      sakC1.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(
        s.x + Math.cos(s.rotY) * 0.9 * s.scale,
        s.y + 2.25 * s.scale,
        s.z + Math.sin(s.rotY) * 0.9 * s.scale
      );
      dummy.scale.set(s.scale * 0.85, s.scale * 0.52, s.scale * 0.85);
      dummy.updateMatrix();
      sakC2.setMatrixAt(idx, dummy.matrix);

      color.setHex(s.colorHex);
      sakC1.setColorAt(idx, color);
      sakC2.setColorAt(idx, color.clone().offsetHSL(0, 0.04, 0.07));
    });

    [sakTrunkInst, sakC1, sakC2].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    });
    group.add(sakTrunkInst);
    swayCanopyGroup.add(sakC1, sakC2);
  }

  // --- D. COASTAL PALMS (Curved Tube Trunk + 6 Arched Fronds) ---
  if (palms.length > 0) {
    const palmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.25, 1.4, 0.08),
      new THREE.Vector3(0.55, 2.8, 0.15),
      new THREE.Vector3(0.7, 3.8, 0.12),
    ]);
    const palmTrunkGeo = new THREE.TubeGeometry(palmCurve, 7, 0.16, 6, false);
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x8a613b, roughness: 0.88 });
    const palmFrondMat = new THREE.MeshStandardMaterial({
      color: 0x3ca34d,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const frondGeo = new THREE.ConeGeometry(0.45, 2.2, 4);
    frondGeo.scale(1, 1, 0.25);
    frondGeo.rotateZ(-Math.PI * 0.42);
    frondGeo.translate(1.0, 0.1, 0);

    palms.forEach((p) => {
      const pg = new THREE.Group();
      const trunk = new THREE.Mesh(palmTrunkGeo, palmTrunkMat);
      trunk.castShadow = true;
      pg.add(trunk);

      const crown = new THREE.Group();
      crown.position.set(0.7, 3.8, 0.12);
      for (let f = 0; f < 6; f += 1) {
        const frond = new THREE.Mesh(frondGeo, palmFrondMat);
        frond.rotation.y = (f / 6) * Math.PI * 2;
        frond.rotation.x = 0.22;
        frond.castShadow = true;
        crown.add(frond);
      }
      pg.add(crown);
      pg.position.set(p.x, p.y - 0.15, p.z);
      pg.rotation.y = p.rotY;
      pg.scale.setScalar(p.scale);
      swayCanopyGroup.add(pg);
    });
  }

  // --- E. FACETED STRATIFIED CLIFF BOULDERS ---
  if (boulders.length > 0) {
    const boulderGeo = createStylizedBoulderGeometry();
    const boulderMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      flatShading: true,
    });
    const boulderInst = new THREE.InstancedMesh(boulderGeo, boulderMat, boulders.length);
    boulderInst.castShadow = true;
    boulderInst.receiveShadow = true;

    boulders.forEach((b, idx) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(0.15 * (idx % 3), b.rotY, 0.1 * ((idx + 1) % 3));
      dummy.scale.set(b.sx, b.sy, b.sz);
      dummy.updateMatrix();
      boulderInst.setMatrixAt(idx, dummy.matrix);
      boulderInst.setColorAt(idx, color.setHex(b.colorHex));
    });
    boulderInst.instanceMatrix.needsUpdate = true;
    if (boulderInst.instanceColor) boulderInst.instanceColor.needsUpdate = true;
    boulderInst.computeBoundingSphere();
    group.add(boulderInst);
  }

  // --- F. DRIFTING SAKURA BLOSSOM PETALS IN LOVE VALLEY ---
  const petalCount = 70;
  const petalPos = new Float32Array(petalCount * 3);
  const petalBase = new Float32Array(petalCount * 3);
  for (let i = 0; i < petalCount; i += 1) {
    const a = rand() * Math.PI * 2;
    const r = 2 + rand() * 14;
    const px = -13 + Math.cos(a) * r;
    const pz = 3 + Math.sin(a) * r;
    const py = getTerrainHeight(px, pz) + 1.2 + rand() * 5.0;
    petalPos[i * 3] = px;
    petalPos[i * 3 + 1] = py;
    petalPos[i * 3 + 2] = pz;
    petalBase[i * 3] = px;
    petalBase[i * 3 + 1] = py;
    petalBase[i * 3 + 2] = pz;
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
  const petalMat = new THREE.PointsMaterial({
    color: 0xffb7d5,
    size: 0.34,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const petalParticles = new THREE.Points(petalGeo, petalMat);
  group.add(petalParticles);

  return {
    group,
    swayCanopyGroup,
    petalParticles,
    petalBase,
  };
}
