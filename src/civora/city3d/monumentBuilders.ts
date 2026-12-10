import * as THREE from 'three';
import { CityTextures } from './cityMaterials';
import { getTerrainHeight, MYSTERY_COVE_POS, MYSTERY_STONES_POS } from './terrainEngine';

export interface AnimatedMonumentHandles {
  windRotors: THREE.Object3D[];
  lighthouseBeam: THREE.Object3D | null;
  clockHands: THREE.Object3D[];
  plazaGlobe: THREE.Object3D | null;
  fountainJet: THREE.Object3D | null;
  academyCrown: THREE.Object3D | null;
  truthCrystal: THREE.Object3D | null;
  mysteryCrystal: THREE.Object3D | null;
  banners: THREE.Object3D[];
}

export interface BuiltMonumentResult {
  group: THREE.Group;
  handles: Partial<AnimatedMonumentHandles>;
}

function enableShadows(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function makeMat(
  color: number,
  roughness = 0.65,
  metalness = 0.06,
  extra?: Partial<THREE.MeshStandardMaterialParameters>
) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  });
}

/**
 * 0. MIỀN ĐẤT TÔN TRỌNG
 * Grand Neoclassical Crescent Colonnade & Ribbed-Dome Rotunda Academy
 */
function buildRespectRotunda(textures: CityTextures): BuiltMonumentResult {
  const g = new THREE.Group();
  const banners: THREE.Object3D[] = [];

  const marble = makeMat(0xf7efe0, 0.52, 0.04);
  const creamStone = makeMat(0xe8d7ba, 0.68, 0.04);
  const domeMat = makeMat(0xd45b38, 0.56, 0.08, { map: textures.roofTilePattern });
  const emerald = makeMat(0x168a52, 0.48, 0.08);
  const gold = makeMat(0xf0b435, 0.28, 0.68);
  const facadeMat = makeMat(0xffffff, 0.55, 0.04, { map: textures.windowFacadeRespect });

  // Grounded circular stepped marble plinth (extends below y=0 to seal into terrain)
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 1.3, 28), creamStone);
  skirt.position.y = -0.35;
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.3, 0.35, 28), marble);
  step1.position.y = 0.42;
  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.5, 0.32, 28), marble);
  step2.position.y = 0.74;
  g.add(skirt, step1, step2);

  // Central Rotunda Drum
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.75, 3.1, 20), facadeMat);
  drum.position.y = 2.4;
  g.add(drum);

  // Entablature Cornice Ring
  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.05, 0.42, 24), marble);
  cornice.position.y = 4.05;
  g.add(cornice);

  // Peristyle Ionic Columns around the Rotunda
  const colGeo = new THREE.CylinderGeometry(0.16, 0.19, 3.1, 10);
  const capGeo = new THREE.BoxGeometry(0.46, 0.16, 0.46);
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const cx = Math.cos(a) * 3.0;
    const cz = Math.sin(a) * 3.0;
    const col = new THREE.Mesh(colGeo, marble);
    col.position.set(cx, 2.42, cz);
    const cap = new THREE.Mesh(capGeo, gold);
    cap.position.set(cx, 3.92, cz);
    g.add(col, cap);
  }

  // Ribbed Terracotta Dome + Golden Cupola Lantern
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.85, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    domeMat
  );
  dome.position.y = 4.22;
  g.add(dome);

  // Gold ribs over dome
  for (let i = 0; i < 8; i += 1) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(2.86, 0.055, 6, 18, Math.PI * 0.5), gold);
    rib.position.y = 4.22;
    rib.rotation.y = (i * Math.PI) / 4;
    g.add(rib);
  }

  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.85, 10), marble);
  lanternBase.position.y = 7.2;
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.95, 10), gold);
  lanternCap.position.y = 8.08;
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), gold);
  finial.position.y = 8.72;
  g.add(lanternBase, lanternCap, finial);

  // Sweeping Crescent Gallery Wings (left & right curving forward)
  [-1, 1].forEach((side) => {
    const wing = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 1.85), facadeMat);
    body.position.y = 1.6;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 1.1, 4), domeMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.0, 1.0, 0.75);
    roof.position.y = 3.12;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.22, 2.05), marble);
    trim.position.y = 2.6;
    wing.add(body, roof, trim);
    wing.position.set(side * 3.85, 0.25, 1.25);
    wing.rotation.y = -side * 0.42;
    g.add(wing);

    // Emerald & gold fluttering banners on tall poles
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 6), gold);
    pole.position.set(side * 4.5, 2.5, 2.8);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.06), emerald);
    flag.position.set(side * 4.5 + 0.55, 4.15, 2.8);
    g.add(pole, flag);
    banners.push(flag);
  });

  // Sculptural Golden Olive Tree Emblem in front forecourt
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.6, 12), marble);
  ped.position.set(0, 1.05, 3.9);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.2, 8), gold);
  trunk.position.set(0, 1.75, 3.9);
  const emblemCrown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), emerald);
  emblemCrown.position.set(0, 2.55, 3.9);
  g.add(ped, trunk, emblemCrown);

  enableShadows(g);
  return { group: g, handles: { banners } };
}

/**
 * 1. THUNG LŨNG YÊU THƯƠNG
 * Crimson-Timber Sakura Pavilion, Tranquil Lotus Basin & Arched Moon-Gate
 */
function buildLoveSanctuary(): BuiltMonumentResult {
  const g = new THREE.Group();

  const stoneMat = makeMat(0xdfd3be, 0.75, 0.04);
  const crimsonMat = makeMat(0xc43248, 0.46, 0.08);
  const roseRoofMat = makeMat(0xe85a82, 0.52, 0.06);
  const goldMat = makeMat(0xf4be44, 0.3, 0.62);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x3ecae0,
    roughness: 0.1,
    metalness: 0.1,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.88,
  });
  const lanternMat = makeMat(0xffe7a8, 0.28, 0.05, {
    emissive: 0xff9b3d,
    emissiveIntensity: 0.85,
  });

  // Grounded stone terrace & circular lotus pond
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.8, 1.2, 24), stoneMat);
  skirt.position.y = -0.35;
  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(4.45, 0.38, 8, 28), stoneMat);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.y = 0.42;
  const pond = new THREE.Mesh(new THREE.CircleGeometry(4.35, 28), waterMat);
  pond.rotation.x = -Math.PI / 2;
  pond.position.y = 0.36;
  g.add(skirt, basinRim, pond);

  // Floating jade lily pads & pink lotus blossoms on basin
  const padMat = makeMat(0x289953, 0.65);
  const lotusMat = makeMat(0xf9a8d4, 0.42, 0.04, { emissive: 0xec4899, emissiveIntensity: 0.18 });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const r = 2.85 + (i % 2) * 0.75;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 10), padMat);
    pad.position.set(Math.cos(a) * r, 0.4, Math.sin(a) * r);
    g.add(pad);
    if (i % 2 === 0) {
      const lotus = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), lotusMat);
      lotus.scale.set(1.2, 0.7, 1.2);
      lotus.position.set(Math.cos(a) * r, 0.52, Math.sin(a) * r);
      g.add(lotus);
    }
  }

  // Central Octagonal Island Deck inside the Lotus Basin
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.55, 0.72, 8), stoneMat);
  deck.position.y = 0.62;
  g.add(deck);

  // 8 Crimson Pavilion Columns + Sweeping Double-Tier Pagoda Roof
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.55, 8), crimsonMat);
    col.position.set(Math.cos(a) * 1.85, 2.25, Math.sin(a) * 1.85);
    g.add(col);

    // Suspended warm paper lanterns on every second corner
    if (i % 2 === 0) {
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lanternMat);
      lantern.scale.set(0.9, 1.25, 0.9);
      lantern.position.set(Math.cos(a) * 2.55, 3.05, Math.sin(a) * 2.55);
      g.add(lantern);
    }
  }

  // Lower curved-flare roof tier
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(3.55, 1.45, 8), roseRoofMat);
  roof1.position.y = 4.18;
  roof1.rotation.y = Math.PI / 8;
  const trim1 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.1, 6, 8), goldMat);
  trim1.rotation.x = Math.PI / 2;
  trim1.rotation.z = Math.PI / 8;
  trim1.position.y = 3.5;

  // Upper lantern tier + swept finial roof
  const upperBody = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.45, 1.1, 8), crimsonMat);
  upperBody.position.y = 5.1;
  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.55, 8), roseRoofMat);
  roof2.position.y = 6.28;
  roof2.rotation.y = Math.PI / 8;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.0, 8), goldMat);
  spire.position.y = 7.4;
  const heartGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
  heartGem.position.y = 7.98;
  g.add(roof1, trim1, upperBody, roof2, spire, heartGem);

  // Arched Red Timber Moon-Gate & Footbridge at Southern Entry
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0.4, 4.4);
  const moonArch = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.22, 10, 24, Math.PI), crimsonMat);
  moonArch.position.y = 1.65;
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.8, 8), crimsonMat);
  postL.position.set(-1.65, 0.9, 0);
  const postR = postL.clone();
  postR.position.x = 1.65;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 0.45), goldMat);
  beam.position.set(0, 3.35, 0);
  const footBridge = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 2.3), crimsonMat);
  footBridge.position.set(0, 0.35, -1.2);
  gateGroup.add(moonArch, postL, postR, beam, footBridge);
  g.add(gateGroup);

  enableShadows(g);
  return { group: g, handles: {} };
}

/**
 * 2. THÀNH TRÌ TRUNG THỰC
 * Towering Medieval Limestone Cliff Citadel with 4 Spired Watchtowers & Floating Truth Crystal
 */
function buildHonestyCitadel(textures: CityTextures): BuiltMonumentResult {
  const g = new THREE.Group();
  const banners: THREE.Object3D[] = [];

  const stoneMat = makeMat(0xeae2d3, 0.72, 0.05, { map: textures.windowFacadeCastle });
  const darkStone = makeMat(0xb8ae9c, 0.8, 0.05);
  const crimsonRoof = makeMat(0xc83737, 0.48, 0.1, { map: textures.roofTilePattern });
  const goldMat = makeMat(0xf4be3f, 0.26, 0.72);
  const gateWood = makeMat(0x4b2e1e, 0.85, 0.05);

  // Heavy Fortified Curtain Bastion Base
  const bastion = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 6.0, 2.2, 8), darkStone);
  bastion.position.y = 0.2;
  g.add(bastion);

  // Main Keep Fortress Walls
  const mainWall = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.6, 5.2), stoneMat);
  mainWall.position.y = 2.95;
  g.add(mainWall);

  // Battlement Crenellations along wall top
  for (let i = -2; i <= 2; i += 1) {
    [-2.55, 2.55].forEach((cz) => {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.42), darkStone);
      merlon.position.set(i * 1.15, 4.98, cz);
      g.add(merlon);
    });
  }

  // Central Tall Octagonal Keep Spire
  const keepTower = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.0, 5.6, 8), stoneMat);
  keepTower.position.set(0, 6.2, -0.4);
  const keepCrown = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.85, 0.65, 8), darkStone);
  keepCrown.position.set(0, 9.15, -0.4);
  const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(2.25, 2.8, 8), crimsonRoof);
  keepRoof.position.set(0, 10.85, -0.4);
  g.add(keepTower, keepCrown, keepRoof);

  // Luminous Floating Truth Crystal above the Central Keep!
  const truthCrystal = new THREE.Group();
  truthCrystal.position.set(0, 13.0, -0.4);
  const crystalCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.72, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0xffe57f,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.72,
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
    })
  );
  crystalCore.scale.set(0.85, 1.45, 0.85);
  const crystalRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 8, 24), goldMat);
  crystalRing.rotation.x = Math.PI / 3;
  truthCrystal.add(crystalCore, crystalRing);
  g.add(truthCrystal);

  // 4 Corner Watchtowers with Pointed Crimson Spires & Fluttering Pennants
  const towerOffsets: [number, number, number][] = [
    [-3.1, -2.6, 5.4],
    [3.1, -2.6, 5.8],
    [-3.1, 2.6, 4.9],
    [3.1, 2.6, 5.1],
  ];
  towerOffsets.forEach(([tx, tz, th], idx) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, th, 12), stoneMat);
    shaft.position.set(tx, 1.1 + th * 0.5, tz);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.02, 0.45, 12), darkStone);
    collar.position.set(tx, 1.1 + th, tz);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.32, 2.35, 12), crimsonRoof);
    roof.position.set(tx, 1.1 + th + 1.38, tz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.35, 6), goldMat);
    pole.position.set(tx, 1.1 + th + 2.9, tz);
    const pennant = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.42, 0.05),
      idx % 2 === 0 ? goldMat : crimsonRoof
    );
    pennant.position.set(tx + 0.48, 1.1 + th + 3.3, tz);
    g.add(shaft, collar, roof, pole, pennant);
    banners.push(pennant);
  });

  // Grand Arched Gatehouse & Golden Shield Crest at Front
  const gatehouse = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.8, 1.3), darkStone);
  gatehouse.position.set(0, 2.4, 2.9);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.85, 0.25), gateWood);
  door.position.set(0, 1.95, 3.52);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.14, 6), goldMat);
  shield.rotation.x = Math.PI / 2;
  shield.position.set(0, 3.45, 3.6);
  g.add(gatehouse, door, shield);

  enableShadows(g);
  return { group: g, handles: { truthCrystal, banners } };
}

/**
 * 3. VƯƠNG QUỐC GIỮ CHỮ TÍN
 * Grand Golden-Sandstone Clock Tower, Vaulted Sapphire Guildhall & Golden Scales Monument
 */
function buildPromiseKingdom(textures: CityTextures): BuiltMonumentResult {
  const g = new THREE.Group();
  const clockHands: THREE.Object3D[] = [];

  const sandstone = makeMat(0xf5dfad, 0.62, 0.05, { map: textures.windowFacadeKingdom });
  const warmTrim = makeMat(0xdca854, 0.52, 0.16);
  const sapphireRoof = makeMat(0x165e8c, 0.42, 0.18, { map: textures.roofTilePattern });
  const goldMat = makeMat(0xf5bc38, 0.26, 0.72);
  const clockFaceMat = makeMat(0xfffdf5, 0.25, 0.05, {
    emissive: 0xffe49e,
    emissiveIntensity: 0.45,
  });
  const handMat = makeMat(0x1e293b, 0.3, 0.6);

  // Stepped Sandstone Terrace
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.4, 8.2), warmTrim);
  base.position.y = -0.15;
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.42, 7.4), sandstone);
  terrace.position.y = 0.68;
  g.add(base, terrace);

  // Vaulted Guildhall Wing (East/Back)
  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 4.2), sandstone);
  hall.position.set(1.2, 2.45, -0.7);
  // Pitched prism roof (triangular cross-section extruded via 3-sided cylinder)
  const hallRoof = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.85, 6.1, 3), sapphireRoof);
  hallRoof.rotation.z = Math.PI / 2;
  hallRoof.rotation.x = Math.PI / 6;
  hallRoof.scale.set(0.85, 1.0, 1.05);
  hallRoof.position.set(1.2, 4.88, -0.7);
  g.add(hall, hallRoof);

  // Soaring Square Sandstone Clock Tower (West focal silhouette!)
  const tower = new THREE.Mesh(new THREE.BoxGeometry(2.55, 7.8, 2.55), sandstone);
  tower.position.set(-2.35, 4.75, 0.35);
  const belfryCornice = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.45, 2.95), warmTrim);
  belfryCornice.position.set(-2.35, 8.75, 0.35);
  const towerSpire = new THREE.Mesh(new THREE.ConeGeometry(2.05, 3.2, 4), sapphireRoof);
  towerSpire.rotation.y = Math.PI / 4;
  towerSpire.position.set(-2.35, 10.55, 0.35);
  const spireTip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), goldMat);
  spireTip.position.set(-2.35, 12.2, 0.35);
  g.add(tower, belfryCornice, towerSpire, spireTip);

  // Illuminated Clock Faces on 4 sides + Animated Rotating Hands
  const faceDirs: [number, number, number][] = [
    [0, 1.32, 0],
    [0, -1.32, Math.PI],
    [1.32, 0, Math.PI / 2],
    [-1.32, 0, -Math.PI / 2],
  ];
  faceDirs.forEach(([ox, oz, ry]) => {
    const faceGroup = new THREE.Group();
    faceGroup.position.set(-2.35 + ox, 7.25, 0.35 + oz);
    faceGroup.rotation.y = ry;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.1, 8, 20), goldMat);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.84, 20), clockFaceMat);
    const handPivot = new THREE.Group();
    handPivot.position.z = 0.05;
    const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.04), handMat);
    minuteHand.position.y = 0.25;
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.04), goldMat);
    hourHand.rotation.z = -1.1;
    hourHand.position.set(0.16, 0.08, 0.02);
    handPivot.add(minuteHand, hourHand);
    faceGroup.add(rim, dial, handPivot);
    g.add(faceGroup);
    clockHands.push(handPivot);
  });

  // Golden Scales of Promise Monument on Front Forecourt
  const scalesGroup = new THREE.Group();
  scalesGroup.position.set(1.6, 0.9, 2.45);
  const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 0.6, 8), warmTrim);
  sBase.position.y = 0.3;
  const sPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.0, 8), goldMat);
  sPillar.position.y = 1.5;
  const sBeam = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.12), goldMat);
  sBeam.position.y = 2.45;
  [-0.85, 0.85].forEach((px) => {
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.2, 0.18, 12), goldMat);
    pan.position.set(px, 1.85, 0);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4), goldMat);
    cord.position.set(px, 2.15, 0);
    scalesGroup.add(pan, cord);
  });
  scalesGroup.add(sBase, sPillar, sBeam);
  g.add(scalesGroup);

  enableShadows(g);
  return { group: g, handles: { clockHands } };
}

/**
 * 4. PHỐ TRÁCH NHIỆM
 * Terraced Mediterranean Civic Plaza, Multi-Arch Stone Aqueduct & Coastal Harbor Jetty
 */
function buildResponsibilityHarbor(textures: CityTextures): BuiltMonumentResult {
  const g = new THREE.Group();

  const plasterIvory = makeMat(0xf8f0df, 0.62, 0.04, { map: textures.windowFacadeCivic });
  const plasterOchre = makeMat(0xf0be6f, 0.64, 0.04, { map: textures.windowFacadeCivic });
  const terracotta = makeMat(0xd4603c, 0.56, 0.06, { map: textures.roofTilePattern });
  const tealRoof = makeMat(0x168077, 0.48, 0.1, { map: textures.roofTilePattern });
  const stoneMat = makeMat(0xd4c6ae, 0.78, 0.04);
  const timberMat = makeMat(0x7c4f2a, 0.86, 0.04);
  const waterMat = makeMat(0x2cc8df, 0.16, 0.12, { emissive: 0x0ea5e9, emissiveIntensity: 0.25 });

  // Grounded cobble civic plaza deck
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.35, 9.0), stoneMat);
  skirt.position.y = -0.25;
  g.add(skirt);

  // Staggered Multi-Story Mediterranean Civic Townhouses (different heights, colors, orientations)
  const houses = [
    { x: -2.9, z: -1.8, w: 2.8, h: 3.1, d: 2.5, wall: plasterIvory, roof: terracotta },
    { x: 0.4, z: -2.4, w: 2.6, h: 3.8, d: 2.6, wall: plasterOchre, roof: tealRoof },
    { x: 3.2, z: -1.2, w: 2.4, h: 2.7, d: 2.4, wall: plasterIvory, roof: terracotta },
    { x: -3.2, z: 1.5, w: 2.3, h: 2.3, d: 2.2, wall: plasterOchre, roof: tealRoof },
  ];
  houses.forEach((h) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(h.w, h.h, h.d), h.wall);
    body.position.set(h.x, 0.4 + h.h * 0.5, h.z);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(h.w, h.d) * 0.78, 1.25, 4),
      h.roof
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.set(h.x, 0.4 + h.h + 0.62, h.z);
    g.add(body, roof);
  });

  // Slender Civic Bell Tower overlooking the harbor square
  const bellShaft = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.2, 1.5), plasterIvory);
  bellShaft.position.set(2.5, 3.5, 1.65);
  const bellCap = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.85, 4), tealRoof);
  bellCap.rotation.y = Math.PI / 4;
  bellCap.position.set(2.5, 7.52, 1.65);
  g.add(bellShaft, bellCap);

  // Dramatic 4-Arch Stone Aqueduct framing the northern edge with gleaming water channel
  const aqGroup = new THREE.Group();
  aqGroup.position.set(0, 0.4, -4.1);
  for (let i = 0; i < 5; i += 1) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.7, 0.7), stoneMat);
    pillar.position.set(-3.8 + i * 1.9, 1.35, 0);
    aqGroup.add(pillar);
  }
  const aqDeck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.45, 0.85), stoneMat);
  aqDeck.position.set(0, 2.85, 0);
  const aqWater = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.16, 0.5), waterMat);
  aqWater.position.set(0, 3.12, 0);
  aqGroup.add(aqDeck, aqWater);
  g.add(aqGroup);

  // Central Stepped Civic Fountain in the Courtyard
  const fRim = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 0.45, 14), stoneMat);
  fRim.position.set(-0.2, 0.65, 1.3);
  const fWater = new THREE.Mesh(new THREE.CircleGeometry(1.12, 14), waterMat);
  fWater.rotation.x = -Math.PI / 2;
  fWater.position.set(-0.2, 0.9, 1.3);
  g.add(fRim, fWater);

  // Weathered Timber Harbor Jetty projecting out to the southern bay
  const jetty = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.25, 3.2), timberMat);
  jetty.position.set(-0.2, 0.48, 5.4);
  g.add(jetty);
  [-0.85, 0.85].forEach((px) => {
    [4.4, 6.6].forEach((pz) => {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.3, 8), timberMat);
      bollard.position.set(-0.2 + px, 0.2, pz);
      g.add(bollard);
    });
  });

  enableShadows(g);
  return { group: g, handles: {} };
}

/**
 * 5. MIỀN ĐẤT DI SẢN
 * Authentic Vietnamese Heritage Sanctuary: Triple-Arched Tam Quan Gate & Khuê Văn Các Pavilion
 */
function buildHeritageSanctuary(textures: CityTextures): BuiltMonumentResult {
  const g = new THREE.Group();

  const stoneMat = makeMat(0xded2bc, 0.78, 0.04);
  const vermilion = makeMat(0xa8251c, 0.46, 0.08);
  const crimsonWall = makeMat(0xffffff, 0.56, 0.04, { map: textures.windowFacadeHeritage });
  const tileRoof = makeMat(0xb93c23, 0.52, 0.08, { map: textures.roofTilePattern });
  const antiqueGold = makeMat(0xedb638, 0.3, 0.64);
  const pondMat = new THREE.MeshPhysicalMaterial({
    color: 0x2cb8c9,
    roughness: 0.14,
    metalness: 0.1,
    clearcoat: 0.8,
  });

  // Grounded Courtyard Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.35, 9.6), stoneMat);
  plinth.position.y = -0.25;
  g.add(plinth);

  // Tranquil Rectangular Reflecting Pond (Thiên Quang Tỉnh)
  const pondBorder = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.3, 2.9), stoneMat);
  pondBorder.position.set(0, 0.5, 0.85);
  const pondWater = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.4), pondMat);
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.set(0, 0.68, 0.85);
  g.add(pondBorder, pondWater);

  // Iconic Khuê Văn Các Double-Tier Upturned Curved-Eave Pavilion (Rear Focus)
  const pavGroup = new THREE.Group();
  pavGroup.position.set(0, 0.45, -2.35);

  // Lower 4-pillar brick-red gallery
  const pavBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.5, 3.8), stoneMat);
  pavBase.position.y = 0.25;
  pavGroup.add(pavBase);
  [-1.35, 1.35].forEach((px) => {
    [-1.35, 1.35].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 2.4, 10), vermilion);
      col.position.set(px, 1.65, pz);
      pavGroup.add(col);
    });
  });

  // Sweeping Lower Eaves Roof with Upturned Corner Finials
  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(3.45, 1.25, 4), tileRoof);
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.position.y = 3.35;
  pavGroup.add(lowerRoof);

  // Upper Sanctuary Chamber with Iconic Circular Golden Sun-Window (Khuê Văn Các!)
  const upperChamber = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.95, 2.6), crimsonWall);
  upperChamber.position.y = 4.65;
  const sunRingF = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 8, 20), antiqueGold);
  sunRingF.position.set(0, 4.72, 1.34);
  const sunCore = new THREE.Mesh(
    new THREE.CircleGeometry(0.52, 20),
    makeMat(0xfde68a, 0.3, 0.2, { emissive: 0xf59e0b, emissiveIntensity: 0.45 })
  );
  sunCore.position.set(0, 4.72, 1.32);

  // Upper Tier Sweeping Roof + Golden Dragon Ridge Crest
  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.65, 4), tileRoof);
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.position.y = 6.38;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, 0.22), antiqueGold);
  ridge.position.y = 7.22;
  pavGroup.add(upperChamber, sunRingF, sunCore, upperRoof, ridge);

  // Upturned curved roof corner horns on both tiers
  [3.05, 5.85].forEach((ry, tIdx) => {
    const rDist = tIdx === 0 ? 2.45 : 1.95;
    [-1, 1].forEach((sx) => {
      [-1, 1].forEach((sz) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 6), antiqueGold);
        horn.position.set(sx * rDist, ry, sz * rDist);
        horn.rotation.z = -sx * 0.65;
        horn.rotation.x = sz * 0.65;
        pavGroup.add(horn);
      });
    });
  });
  g.add(pavGroup);

  // Majestic Triple-Arched TAM QUAN Ceremonial Gate (Southern Front)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0.45, 3.65);
  [-3.2, -1.25, 1.25, 3.2].forEach((px, idx) => {
    const h = idx === 1 || idx === 2 ? 3.2 : 2.45;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, h, 0.62), vermilion);
    pillar.position.set(px, h * 0.5, 0);
    gateGroup.add(pillar);
  });
  // Center gate pagoda roof
  const cGateBeam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 0.8), vermilion);
  cGateBeam.position.set(0, 3.15, 0);
  const cGateRoof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.15, 4), tileRoof);
  cGateRoof.rotation.y = Math.PI / 4;
  cGateRoof.scale.set(1.25, 1, 0.65);
  cGateRoof.position.set(0, 3.92, 0);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.14), antiqueGold);
  plaque.position.set(0, 3.15, 0.44);
  gateGroup.add(cGateBeam, cGateRoof, plaque);

  // Side gate roofs
  [-2.25, 2.25].forEach((sx) => {
    const sRoof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.85, 4), tileRoof);
    sRoof.rotation.y = Math.PI / 4;
    sRoof.scale.set(1.1, 1, 0.68);
    sRoof.position.set(sx, 2.82, 0);
    gateGroup.add(sRoof);
  });
  g.add(gateGroup);

  // Flanking Scholar Steles (Bia Tiến Sĩ)
  [-3.6, 3.6].forEach((sx) => {
    const baseStele = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.45, 0.75), stoneMat);
    baseStele.position.set(sx, 0.65, 0.85);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.45, 0.25), stoneMat);
    slab.position.set(sx, 1.55, 0.85);
    g.add(baseStele, slab);
  });

  enableShadows(g);
  return { group: g, handles: {} };
}

/**
 * 6. ĐẢO SINH THÁI
 * Tall Striped Coastal Lighthouse (Rotating Beam), 3 Spinning Wind Turbines,
 * Geodesic Glass Botanical Dome & Solar Panel Array
 */
function buildEcoIslandObservatory(textures: CityTextures): BuiltMonumentResult {
  const g = new THREE.Group();
  const windRotors: THREE.Object3D[] = [];

  const stoneBase = makeMat(0xcac1b0, 0.82, 0.04);
  const lighthouseMat = makeMat(0xffffff, 0.45, 0.08, { map: textures.lighthouseStripes });
  const redCap = makeMat(0xd63636, 0.42, 0.14);
  const whiteTurbine = makeMat(0xf8fafc, 0.34, 0.22);
  const glassDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0x7ae7d5,
    roughness: 0.12,
    metalness: 0.1,
    transmission: 0.35,
    transparent: true,
    opacity: 0.76,
    clearcoat: 1.0,
  });
  const solarBlue = makeMat(0x134e8c, 0.22, 0.55, { emissive: 0x0c3461, emissiveIntensity: 0.22 });
  const frameWhite = makeMat(0xe2e8f0, 0.4, 0.4);

  // Natural coastal cliff terrace footing
  const footing = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 1.4, 16), stoneBase);
  footing.position.y = -0.3;
  g.add(footing);

  // 1. Tall Tapered Striped Coastal Lighthouse
  const lhGroup = new THREE.Group();
  lhGroup.position.set(2.55, 0.4, -0.8);
  const lhPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.75, 1.2, 16), stoneBase);
  lhPedestal.position.y = 0.6;
  const lhTower = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.38, 6.8, 18), lighthouseMat);
  lhTower.position.y = 4.6;
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.12, 0.35, 16), redCap);
  gallery.position.y = 8.05;
  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 1.2, 14),
    makeMat(0xfff6b8, 0.15, 0.1, { emissive: 0xffd147, emissiveIntensity: 0.95 })
  );
  lanternGlass.position.y = 8.8;
  const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.35, 16), redCap);
  lhRoof.position.y = 10.02;

  // Rotating Volumetric Light Beam!
  const lighthouseBeam = new THREE.Group();
  lighthouseBeam.position.y = 8.8;
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff099,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.8, 12.0, 14, 1, true), beamMat);
  cone1.rotation.z = -Math.PI / 2;
  cone1.position.x = 6.0;
  const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.8, 12.0, 14, 1, true), beamMat);
  cone2.rotation.z = Math.PI / 2;
  cone2.position.x = -6.0;
  lighthouseBeam.add(cone1, cone2);

  lhGroup.add(lhPedestal, lhTower, gallery, lanternGlass, lhRoof, lighthouseBeam);
  g.add(lhGroup);

  // 2. Geodesic Glass Botanical Conservatory Dome (Center-Left)
  const bioGroup = new THREE.Group();
  bioGroup.position.set(-1.35, 0.4, 1.25);
  const bioRing = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.5, 0.65, 12), frameWhite);
  bioRing.position.y = 0.32;
  const bioDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.3, 1),
    glassDomeMat
  );
  bioDome.scale.set(1, 0.85, 1);
  bioDome.position.y = 1.05;
  const bioWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.34, 1),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, wireframe: true, roughness: 0.4 })
  );
  bioWire.scale.set(1, 0.85, 1);
  bioWire.position.y = 1.05;
  // Lush miniature emerald grove glowing inside the glass dome
  const innerPlant = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.15, 0),
    makeMat(0x1f9d55, 0.6)
  );
  innerPlant.position.y = 1.1;
  bioGroup.add(bioRing, bioDome, bioWire, innerPlant);
  g.add(bioGroup);

  // 3. Three Sleek Tall Spinning Wind Turbines
  const turbineSpecs: [number, number, number][] = [
    [-3.6, -2.5, 6.2],
    [-0.9, -3.5, 7.2],
    [1.6, -3.8, 5.6],
  ];
  turbineSpecs.forEach(([tx, tz, th]) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, th, 10), whiteTurbine);
    mast.position.set(tx, 0.4 + th * 0.5, tz);
    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.78), whiteTurbine);
    nacelle.position.set(tx, 0.4 + th, tz + 0.1);

    const rotor = new THREE.Group();
    rotor.position.set(tx, 0.4 + th, tz + 0.52);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), redCap);
    rotor.add(hub);
    for (let b = 0; b < 3; b += 1) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.35, 0.06), whiteTurbine);
      blade.position.y = 1.25;
      bladePivot.add(blade);
      rotor.add(bladePivot);
    }
    g.add(mast, nacelle, rotor);
    windRotors.push(rotor);
  });

  // 4. Angled Cobalt Solar Panel Array
  for (let i = 0; i < 3; i += 1) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.8, 6), frameWhite);
    stand.position.set(1.6 + i * 1.35, 0.8, 2.8);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.88), solarBlue);
    panel.position.set(1.6 + i * 1.35, 1.22, 2.8);
    panel.rotation.x = 0.42;
    g.add(stand, panel);
  }

  enableShadows(g);
  return { group: g, handles: { windRotors, lighthouseBeam } };
}

/**
 * Dispatcher for all 7 distinct GDCD Realm Monuments.
 */
export function buildRealmMonument(realmIndex: number, textures: CityTextures): BuiltMonumentResult {
  switch (realmIndex) {
    case 0:
      return buildRespectRotunda(textures);
    case 1:
      return buildLoveSanctuary();
    case 2:
      return buildHonestyCitadel(textures);
    case 3:
      return buildPromiseKingdom(textures);
    case 4:
      return buildResponsibilityHarbor(textures);
    case 5:
      return buildHeritageSanctuary(textures);
    case 6:
    default:
      return buildEcoIslandObservatory(textures);
  }
}

/**
 * QUẢNG TRƯỜNG CIVORA — Central Compass Amphitheater & Crystalline Earth-Sprout Emblem
 */
export function buildCentralPlazaMonument(textures: CityTextures): BuiltMonumentResult {
  const g = new THREE.Group();

  const marble = makeMat(0xf8f0dc, 0.55, 0.05);
  const gold = makeMat(0xf2b938, 0.28, 0.68);
  const emerald = makeMat(0x22a853, 0.45, 0.12);
  const compassMat = makeMat(0xffffff, 0.48, 0.06, { map: textures.plazaCompass });

  // Grounded circular tiered marble amphitheater
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.8, 1.5, 32), marble);
  skirt.position.y = -0.5;
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.7, 0.35, 32), compassMat);
  deck.position.y = 0.32;
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.24, 10, 28), marble);
  innerRim.rotation.x = Math.PI / 2;
  innerRim.position.y = 0.62;

  const fountainWater = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x35d0e8,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 0.9,
    })
  );
  fountainWater.rotation.x = -Math.PI / 2;
  fountainWater.position.y = 0.62;

  // Animated water fountain jet column
  const fountainJet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.65, 1.8, 14),
    new THREE.MeshBasicMaterial({
      color: 0xbaf6ff,
      transparent: true,
      opacity: 0.65,
    })
  );
  fountainJet.position.y = 1.4;

  // Floating Crystalline Earth & Sprout Monument
  const plazaGlobe = new THREE.Group();
  plazaGlobe.position.y = 3.25;
  const globeSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 2),
    new THREE.MeshPhysicalMaterial({
      color: 0x169bd7,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.22,
      roughness: 0.18,
      metalness: 0.18,
      clearcoat: 0.95,
    })
  );
  const goldenOrbit = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.09, 8, 28), gold);
  goldenOrbit.rotation.x = Math.PI / 3;
  // Twin emerald leaves cradling the globe
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.55, 6), emerald);
    leaf.position.set(side * 0.95, -0.75, 0);
    leaf.rotation.z = -side * 0.65;
    plazaGlobe.add(leaf);
  });
  plazaGlobe.add(globeSphere, goldenOrbit);

  // 6 Ornamental Marble Obelisks around the compass ring
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const ox = Math.cos(a) * 4.85;
    const oz = Math.sin(a) * 4.85;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.35, 8), marble);
    pillar.position.set(ox, 1.5, oz);
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      makeMat(0xffe082, 0.25, 0.2, { emissive: 0xf59e0b, emissiveIntensity: 0.65 })
    );
    orb.position.set(ox, 2.9, oz);
    g.add(pillar, orb);
  }

  g.add(skirt, deck, innerRim, fountainWater, fountainJet, plazaGlobe);
  enableShadows(g);
  return { group: g, handles: { plazaGlobe, fountainJet } };
}

/**
 * HỌC VIỆN CÔNG DÂN — Grand White-Marble & Sapphire-Domed Alpine Summit Observatory
 */
export function buildAlpineAcademyMonument(textures: CityTextures): BuiltMonumentResult {
  const g = new THREE.Group();

  const marble = makeMat(0xfaf6ed, 0.45, 0.08, { map: textures.windowFacadeAcademy });
  const pureMarble = makeMat(0xffffff, 0.42, 0.08);
  const sapphire = makeMat(0x1c96d4, 0.22, 0.38, {
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.28,
  });
  const gold = makeMat(0xf5bf3b, 0.22, 0.78, {
    emissive: 0xd97706,
    emissiveIntensity: 0.22,
  });

  const foundation = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.5, 2.0, 20), pureMarble);
  foundation.position.y = -0.35;
  const hall = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.65, 3.3, 18), marble);
  hall.position.y = 2.25;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(3.25, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    sapphire
  );
  dome.position.y = 3.9;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.1, 8), gold);
  spire.position.y = 7.95;

  // Flanking Colonnaded Wings
  [-3.85, 3.85].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.35, 2.6), marble);
    wing.position.set(wx, 1.8, 0.55);
    const wingDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      sapphire
    );
    wingDome.position.set(wx, 2.98, 0.55);
    g.add(wing, wingDome);
  });

  // Floating Golden Sun-Crown Halo above the Summit Spire
  const academyCrown = new THREE.Group();
  academyCrown.position.y = 9.4;
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.12, 8, 24), gold);
  halo.rotation.x = Math.PI / 2;
  const sunStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), gold);
  academyCrown.add(halo, sunStar);

  g.add(foundation, hall, dome, spire, academyCrown);
  enableShadows(g);
  return { group: g, handles: { academyCrown } };
}

/**
 * TWO MYSTERY EXPLORATION LANDMARKS
 * 1. Vòng Đá Cổ Đại (Ancient Standing-Stone Ring with glowing turquoise rune crystal)
 * 2. Bến Thuyền & Hang Pha Lê (Crystal Spire Outcrop + Explorer Dock & Moored Skiff)
 */
export function buildMysteryLandmarks(): BuiltMonumentResult {
  const g = new THREE.Group();

  // --- 1. ANCIENT STANDING STONES AT MYSTERY_STONES_POS ---
  const stoneRing = new THREE.Group();
  const sY = getTerrainHeight(MYSTERY_STONES_POS.x, MYSTERY_STONES_POS.z);
  stoneRing.position.set(MYSTERY_STONES_POS.x, sY, MYSTERY_STONES_POS.z);

  const monolithMat = makeMat(0x636e72, 0.88, 0.05);
  const runeMat = makeMat(0x2dd4bf, 0.2, 0.3, {
    emissive: 0x14b8a6,
    emissiveIntensity: 0.9,
  });

  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2;
    const h = 2.6 + (i % 3) * 0.85;
    const monolith = new THREE.Mesh(new THREE.BoxGeometry(0.85, h, 0.55), monolithMat);
    monolith.position.set(Math.cos(a) * 3.4, h * 0.42, Math.sin(a) * 3.4);
    monolith.rotation.y = -a + Math.PI / 2;
    monolith.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
    const runeBand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.6), runeMat);
    runeBand.position.y = 0.25;
    monolith.add(runeBand);
    stoneRing.add(monolith);
  }

  const mysteryCrystal = new THREE.Group();
  mysteryCrystal.position.set(0, 2.35, 0);
  const crystalMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), runeMat);
  crystalMesh.scale.set(0.8, 1.5, 0.8);
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 6, 20), runeMat);
  orbitRing.rotation.x = Math.PI / 2.5;
  mysteryCrystal.add(crystalMesh, orbitRing);
  stoneRing.add(mysteryCrystal);
  g.add(stoneRing);

  // --- 2. CRYSTAL COVE & EXPLORER DOCK AT MYSTERY_COVE_POS ---
  const coveGroup = new THREE.Group();
  const cY = Math.max(0.1, getTerrainHeight(MYSTERY_COVE_POS.x, MYSTERY_COVE_POS.z));
  coveGroup.position.set(MYSTERY_COVE_POS.x, cY, MYSTERY_COVE_POS.z);

  const amethystMat = new THREE.MeshPhysicalMaterial({
    color: 0xa855f7,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.48,
    roughness: 0.15,
    metalness: 0.2,
    clearcoat: 1.0,
  });
  const cyanCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.52,
    roughness: 0.15,
    metalness: 0.2,
    clearcoat: 1.0,
  });

  const crystalSpecs = [
    { x: -1.4, z: 0.5, h: 3.4, r: 0.55, rx: 0.22, rz: -0.18, mat: amethystMat },
    { x: -0.5, z: -0.4, h: 4.2, r: 0.62, rx: -0.15, rz: 0.12, mat: cyanCrystalMat },
    { x: 0.7, z: 0.2, h: 2.8, r: 0.48, rx: 0.18, rz: 0.25, mat: amethystMat },
    { x: -2.1, z: -0.6, h: 2.3, r: 0.42, rx: -0.25, rz: -0.2, mat: cyanCrystalMat },
  ];
  crystalSpecs.forEach((c) => {
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, c.r, c.h, 6), c.mat);
    spire.position.set(c.x, c.h * 0.42, c.z);
    spire.rotation.set(c.rx, 0, c.rz);
    coveGroup.add(spire);
  });

  // Small weathered timber explorer pier
  const pierMat = makeMat(0x7c4f2a, 0.86, 0.04);
  const pier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.22, 3.6), pierMat);
  pier.position.set(2.4, 0.45, -1.6);
  coveGroup.add(pier);

  g.add(coveGroup);
  enableShadows(g);

  return { group: g, handles: { mysteryCrystal } };
}
