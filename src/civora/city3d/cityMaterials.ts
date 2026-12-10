import * as THREE from 'three';

export interface CityTextures {
  plazaCompass: THREE.CanvasTexture;
  windowFacadeRespect: THREE.CanvasTexture;
  windowFacadeCastle: THREE.CanvasTexture;
  windowFacadeKingdom: THREE.CanvasTexture;
  windowFacadeCivic: THREE.CanvasTexture;
  windowFacadeHeritage: THREE.CanvasTexture;
  windowFacadeAcademy: THREE.CanvasTexture;
  roofTilePattern: THREE.CanvasTexture;
  stoneRoad: THREE.CanvasTexture;
  islandGrass: THREE.CanvasTexture;
  cliffRock: THREE.CanvasTexture;
  oceanWater: THREE.CanvasTexture;
  waterfallFlow: THREE.CanvasTexture;
  balloonStripes: THREE.CanvasTexture;
  lighthouseStripes: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createCityTextures(maxAnisotropy: number): CityTextures {
  // 1. QUẢNG TRƯỜNG CIVORA — Sunlit Ivory Marble + Golden Rays + Turquoise Inner Ring
  const [plazaCanvas, pCtx] = createCanvas(512, 512);
  pCtx.fillStyle = '#FBF2DC';
  pCtx.fillRect(0, 0, 512, 512);
  const cx = 256;
  const cy = 256;
  for (let r = 248; r >= 48; r -= 26) {
    pCtx.beginPath();
    pCtx.arc(cx, cy, r, 0, Math.PI * 2);
    pCtx.strokeStyle = r % 52 === 0 ? '#DFC99B' : '#EFE2C3';
    pCtx.lineWidth = r === 248 ? 14 : 3;
    pCtx.stroke();
  }
  pCtx.strokeStyle = 'rgba(205, 175, 120, 0.42)';
  pCtx.lineWidth = 2;
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI) / 8;
    pCtx.beginPath();
    pCtx.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60);
    pCtx.lineTo(cx + Math.cos(a) * 244, cy + Math.sin(a) * 244);
    pCtx.stroke();
  }
  pCtx.beginPath();
  pCtx.arc(cx, cy, 204, 0, Math.PI * 2);
  pCtx.strokeStyle = '#189AB4';
  pCtx.lineWidth = 14;
  pCtx.stroke();
  pCtx.beginPath();
  pCtx.arc(cx, cy, 184, 0, Math.PI * 2);
  pCtx.strokeStyle = '#F2B83B';
  pCtx.lineWidth = 8;
  pCtx.stroke();

  pCtx.save();
  pCtx.translate(cx, cy);
  for (let i = 0; i < 8; i += 1) {
    pCtx.rotate(Math.PI / 4);
    pCtx.beginPath();
    pCtx.moveTo(0, -158);
    pCtx.lineTo(22, -38);
    pCtx.lineTo(0, 0);
    pCtx.lineTo(-22, -38);
    pCtx.closePath();
    pCtx.fillStyle = i % 2 === 0 ? '#189AB4' : '#F2B83B';
    pCtx.fill();
  }
  pCtx.restore();

  // 2. Respect School Facade — Warm Cream Plaster + Sunlit Sky Windows + Terracotta Trim
  const [resCanvas, rCtx] = createCanvas(256, 256);
  rCtx.fillStyle = '#FFF5DE';
  rCtx.fillRect(0, 0, 256, 256);
  rCtx.fillStyle = '#E8D5B0';
  rCtx.fillRect(0, 0, 256, 18);
  rCtx.fillRect(0, 124, 256, 10);
  rCtx.fillRect(0, 240, 256, 16);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const x = 16 + col * 60;
      const y = 30 + row * 114;
      rCtx.fillStyle = '#22A853';
      rCtx.fillRect(x - 5, y, 5, 62);
      rCtx.fillRect(x + 36, y, 5, 62);
      rCtx.fillStyle = '#FFFFFF';
      rCtx.fillRect(x - 2, y - 2, 40, 66);
      const grad = rCtx.createLinearGradient(x, y, x, y + 62);
      grad.addColorStop(0, '#85D1F5');
      grad.addColorStop(0.55, '#3E94C4');
      grad.addColorStop(1, '#24628A');
      rCtx.fillStyle = grad;
      rCtx.fillRect(x, y, 36, 62);
      rCtx.fillStyle = '#FFFFFF';
      rCtx.fillRect(x + 17, y, 2, 62);
      rCtx.fillRect(x, y + 28, 36, 2);
      rCtx.fillStyle = '#D96446';
      rCtx.fillRect(x - 6, y + 62, 48, 6);
    }
  }

  // 3. Citadel Castle Stone Masonry + Gothic Arched Windows
  const [casCanvas, cCtx] = createCanvas(256, 256);
  cCtx.fillStyle = '#F3ECE0';
  cCtx.fillRect(0, 0, 256, 256);
  cCtx.strokeStyle = 'rgba(130, 118, 100, 0.28)';
  cCtx.lineWidth = 2;
  for (let row = 0; row < 8; row += 1) {
    const y = row * 32;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(256, y);
    cCtx.stroke();
    for (let col = 0; col < 4; col += 1) {
      const x = col * 64 + (row % 2) * 32;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x, y + 32);
      cCtx.stroke();
    }
  }
  for (let col = 0; col < 3; col += 1) {
    const x = 28 + col * 82;
    cCtx.fillStyle = '#D6C2A3';
    cCtx.fillRect(x - 4, 72, 44, 114);
    cCtx.beginPath();
    cCtx.arc(x + 18, 72, 22, Math.PI, 0);
    cCtx.fill();
    cCtx.fillStyle = '#2A4E75';
    cCtx.fillRect(x + 2, 74, 32, 106);
    cCtx.beginPath();
    cCtx.arc(x + 18, 74, 16, Math.PI, 0);
    cCtx.fill();
    cCtx.fillStyle = '#F2B83B';
    cCtx.fillRect(x + 17, 60, 2, 120);
  }

  // 4. Promise Kingdom — Golden-Cream Palace Windows with Warm Terracotta Accents
  const [kngCanvas, kCtx] = createCanvas(256, 256);
  kCtx.fillStyle = '#FCEFD4';
  kCtx.fillRect(0, 0, 256, 256);
  kCtx.fillStyle = '#E8A317';
  kCtx.fillRect(0, 0, 256, 16);
  kCtx.fillRect(0, 126, 256, 8);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const x = 18 + col * 60;
      const y = 28 + row * 116;
      kCtx.fillStyle = '#D96D3B';
      kCtx.fillRect(x - 4, y - 4, 44, 74);
      const grad = kCtx.createLinearGradient(x, y, x, y + 66);
      grad.addColorStop(0, '#96D5F7');
      grad.addColorStop(0.6, '#3D7FA8');
      grad.addColorStop(1, '#1E4A6B');
      kCtx.fillStyle = grad;
      kCtx.fillRect(x, y, 36, 66);
      kCtx.fillStyle = '#FFFDF7';
      kCtx.fillRect(x + 17, y, 2, 66);
      kCtx.fillRect(x, y + 32, 36, 2);
    }
  }

  // 5. Responsibility Civic Street — Bright Ivory Classical Facade + Arched Windows
  const [civCanvas, vCtx] = createCanvas(256, 256);
  vCtx.fillStyle = '#F8F2E4';
  vCtx.fillRect(0, 0, 256, 256);
  vCtx.fillStyle = '#1FA06A';
  vCtx.fillRect(0, 0, 256, 16);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const x = 16 + col * 60;
      const y = 32 + row * 112;
      vCtx.fillStyle = '#E9B44C';
      vCtx.fillRect(x - 3, y - 3, 42, 66);
      const grad = vCtx.createLinearGradient(x, y, x, y + 60);
      grad.addColorStop(0, '#7BC7E8');
      grad.addColorStop(0.6, '#36759E');
      grad.addColorStop(1, '#1E4663');
      vCtx.fillStyle = grad;
      vCtx.fillRect(x, y, 36, 60);
      vCtx.fillStyle = '#FFFFFF';
      vCtx.fillRect(x + 17, y, 2, 60);
      vCtx.fillRect(x, y + 28, 36, 2);
    }
  }

  // 6. Heritage Temple (Văn Miếu) — Crimson Timber + Antique Gold Lattice
  const [herCanvas, hCtx] = createCanvas(256, 256);
  hCtx.fillStyle = '#F6E5C5';
  hCtx.fillRect(0, 0, 256, 256);
  hCtx.fillStyle = '#9E2A20';
  hCtx.fillRect(0, 0, 256, 24);
  hCtx.fillRect(0, 232, 256, 24);
  hCtx.fillStyle = '#F2B83B';
  hCtx.fillRect(0, 24, 256, 7);
  for (let col = 0; col < 4; col += 1) {
    const x = 18 + col * 60;
    hCtx.fillStyle = '#9E2A20';
    hCtx.fillRect(x - 2, 44, 40, 174);
    hCtx.fillStyle = '#F5CF7B';
    hCtx.fillRect(x + 4, 50, 28, 162);
    hCtx.strokeStyle = '#8C2318';
    hCtx.lineWidth = 3;
    for (let bar = 72; bar < 208; bar += 24) {
      hCtx.beginPath();
      hCtx.moveTo(x + 4, bar);
      hCtx.lineTo(x + 32, bar);
      hCtx.stroke();
    }
    hCtx.beginPath();
    hCtx.moveTo(x + 18, 50);
    hCtx.lineTo(x + 18, 212);
    hCtx.stroke();
  }

  // 7. Celestial Citizen Academy — Pure Ivory Marble + Glowing Sky-Blue Arches + Gold Trim
  const [acaCanvas, aCtx] = createCanvas(256, 256);
  aCtx.fillStyle = '#FAF7F0';
  aCtx.fillRect(0, 0, 256, 256);
  aCtx.fillStyle = '#F2B83B';
  aCtx.fillRect(0, 0, 256, 18);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const x = 16 + col * 60;
      const y = 34 + row * 110;
      aCtx.fillStyle = '#F2B83B';
      aCtx.fillRect(x - 3, y - 3, 42, 74);
      const grad = aCtx.createLinearGradient(x, y, x, y + 68);
      grad.addColorStop(0, '#7CE3FF');
      grad.addColorStop(0.5, '#27A5D9');
      grad.addColorStop(1, '#125F8C');
      aCtx.fillStyle = grad;
      aCtx.fillRect(x, y, 36, 68);
      aCtx.fillStyle = 'rgba(255,255,255,0.45)';
      aCtx.fillRect(x + 4, y + 4, 8, 58);
    }
  }

  // 8. Crisp Roof Tile Pattern
  const [roofCanvas, rfCtx] = createCanvas(128, 128);
  rfCtx.fillStyle = '#FFFFFF';
  rfCtx.fillRect(0, 0, 128, 128);
  for (let row = 0; row < 8; row += 1) {
    const y = row * 16;
    rfCtx.fillStyle = row % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
    rfCtx.fillRect(0, y, 128, 16);
    rfCtx.fillStyle = 'rgba(0,0,0,0.2)';
    rfCtx.fillRect(0, y + 14, 128, 2);
    for (let col = 0; col < 8; col += 1) {
      const x = col * 16 + (row % 2) * 8;
      rfCtx.fillStyle = 'rgba(0,0,0,0.14)';
      rfCtx.fillRect(x, y, 2, 16);
    }
  }

  // 9. Warm Cobblestone Adventure Path
  const [roadCanvas, rdCtx] = createCanvas(256, 256);
  rdCtx.fillStyle = '#EAD8B6';
  rdCtx.fillRect(0, 0, 256, 256);
  rdCtx.fillStyle = '#D7C096';
  rdCtx.fillRect(0, 0, 256, 22);
  rdCtx.fillRect(0, 234, 256, 22);
  rdCtx.strokeStyle = 'rgba(154, 122, 76, 0.35)';
  rdCtx.lineWidth = 3;
  for (let row = 0; row < 6; row += 1) {
    const y = 26 + row * 34;
    for (let col = 0; col < 5; col += 1) {
      const x = col * 52 + (row % 2) * 26;
      rdCtx.strokeRect(x, y, 48, 30);
    }
  }

  // 10. Vibrant Lush Fantasy Island Meadow Grass
  const [grassCanvas, gCtx] = createCanvas(512, 512);
  const gGrad = gCtx.createLinearGradient(0, 0, 512, 512);
  gGrad.addColorStop(0, '#55B447');
  gGrad.addColorStop(0.5, '#46A141');
  gGrad.addColorStop(1, '#3B8F42');
  gCtx.fillStyle = gGrad;
  gCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 820; i += 1) {
    const gx = (i * 97) % 512;
    const gy = (i * 163) % 512;
    gCtx.fillStyle =
      i % 5 === 0
        ? '#72C94E'
        : i % 5 === 1
          ? '#35823F'
          : i % 5 === 2
            ? '#64BF49'
            : i % 5 === 3
              ? '#2F753C'
              : '#84D458';
    gCtx.beginPath();
    gCtx.arc(gx, gy, 4 + (i % 10), 0, Math.PI * 2);
    gCtx.fill();
  }

  // 11. Warm Sunlit Cliff Rock Strata
  const [rockCanvas, rkCtx] = createCanvas(256, 256);
  rkCtx.fillStyle = '#8F877A';
  rkCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i += 1) {
    const rx = (i * 61) % 256;
    const ry = (i * 89) % 256;
    rkCtx.fillStyle = i % 3 === 0 ? '#787166' : i % 3 === 1 ? '#A39A8B' : '#656056';
    rkCtx.fillRect(rx, ry, 28 + (i % 34), 10 + (i % 14));
  }

  // 12. Sparkling Cerulean & Turquoise Ocean Water
  const [ocCanvas, oCtx] = createCanvas(512, 512);
  const oGrad = oCtx.createLinearGradient(0, 0, 512, 512);
  oGrad.addColorStop(0, '#1CAAD0');
  oGrad.addColorStop(0.5, '#1393BC');
  oGrad.addColorStop(1, '#1BA4C8');
  oCtx.fillStyle = oGrad;
  oCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i += 1) {
    const wx = (i * 73) % 512;
    const wy = (i * 119) % 512;
    oCtx.strokeStyle = i % 2 === 0 ? 'rgba(186, 245, 255, 0.38)' : 'rgba(255, 255, 255, 0.26)';
    oCtx.lineWidth = 3;
    oCtx.beginPath();
    oCtx.arc(wx, wy, 14 + (i % 24), 0.15, Math.PI * 0.78);
    oCtx.stroke();
  }

  // 13. Cascading Animated Waterfall Foam Texture (scrolls vertically via offset.y!)
  const [wfCanvas, wfCtx] = createCanvas(128, 256);
  const wfGrad = wfCtx.createLinearGradient(0, 0, 128, 0);
  wfGrad.addColorStop(0, '#53C7E8');
  wfGrad.addColorStop(0.25, '#B2F0FF');
  wfGrad.addColorStop(0.5, '#FFFFFF');
  wfGrad.addColorStop(0.75, '#B2F0FF');
  wfGrad.addColorStop(1, '#53C7E8');
  wfCtx.fillStyle = wfGrad;
  wfCtx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 45; i += 1) {
    const fx = (i * 29) % 116 + 4;
    const fy = (i * 43) % 240;
    wfCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(125,222,250,0.65)';
    wfCtx.fillRect(fx, fy, 4 + (i % 6), 24 + (i % 28));
  }

  // 14. Hot Air Balloon Colorful Stripes + Green Leaf Emblem
  const [balCanvas, bCtx] = createCanvas(256, 256);
  const balColors = ['#F06449', '#FBD26B', '#28B463', '#3CA9E2', '#F59E0B', '#E84C5C'];
  const sw = 256 / balColors.length;
  balColors.forEach((c, idx) => {
    bCtx.fillStyle = c;
    bCtx.fillRect(idx * sw, 0, sw + 1, 256);
  });
  bCtx.fillStyle = '#FFFDF7';
  bCtx.beginPath();
  bCtx.arc(128, 128, 42, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.fillStyle = '#22A853';
  bCtx.beginPath();
  bCtx.ellipse(128, 128, 16, 28, -0.35, 0, Math.PI * 2);
  bCtx.fill();

  // 15. Red-and-White Coastal Lighthouse Stripes
  const [lhCanvas, lCtx] = createCanvas(128, 256);
  for (let i = 0; i < 6; i += 1) {
    lCtx.fillStyle = i % 2 === 0 ? '#D93B3B' : '#FFFDF8';
    lCtx.fillRect(0, i * (256 / 6), 128, 256 / 6 + 1);
  }

  // 16. Grounded Contact Shadow
  const [shadowCanvas, sCtx] = createCanvas(128, 128);
  const sGrad = sCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(14, 52, 48, 0.48)');
  sGrad.addColorStop(0.58, 'rgba(14, 52, 48, 0.2)');
  sGrad.addColorStop(1, 'rgba(14, 52, 48, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);

  const plazaCompass = finalizeColorTexture(plazaCanvas, maxAnisotropy);
  const windowFacadeRespect = finalizeColorTexture(resCanvas, maxAnisotropy);
  const windowFacadeCastle = finalizeColorTexture(casCanvas, maxAnisotropy);
  const windowFacadeKingdom = finalizeColorTexture(kngCanvas, maxAnisotropy);
  const windowFacadeCivic = finalizeColorTexture(civCanvas, maxAnisotropy);
  const windowFacadeHeritage = finalizeColorTexture(herCanvas, maxAnisotropy);
  const windowFacadeAcademy = finalizeColorTexture(acaCanvas, maxAnisotropy);
  const roofTilePattern = finalizeColorTexture(roofCanvas, maxAnisotropy, 3, 2);
  const stoneRoad = finalizeColorTexture(roadCanvas, maxAnisotropy, 6, 1);
  const islandGrass = finalizeColorTexture(grassCanvas, maxAnisotropy, 6, 6);
  const cliffRock = finalizeColorTexture(rockCanvas, maxAnisotropy, 4, 2);
  const oceanWater = finalizeColorTexture(ocCanvas, maxAnisotropy, 12, 12);
  const waterfallFlow = finalizeColorTexture(wfCanvas, maxAnisotropy, 1, 2);
  const balloonStripes = finalizeColorTexture(balCanvas, maxAnisotropy);
  const lighthouseStripes = finalizeColorTexture(lhCanvas, maxAnisotropy);
  const contactShadow = finalizeColorTexture(shadowCanvas, 1);

  return {
    plazaCompass,
    windowFacadeRespect,
    windowFacadeCastle,
    windowFacadeKingdom,
    windowFacadeCivic,
    windowFacadeHeritage,
    windowFacadeAcademy,
    roofTilePattern,
    stoneRoad,
    islandGrass,
    cliffRock,
    oceanWater,
    waterfallFlow,
    balloonStripes,
    lighthouseStripes,
    contactShadow,
    dispose: () => {
      plazaCompass.dispose();
      windowFacadeRespect.dispose();
      windowFacadeCastle.dispose();
      windowFacadeKingdom.dispose();
      windowFacadeCivic.dispose();
      windowFacadeHeritage.dispose();
      windowFacadeAcademy.dispose();
      roofTilePattern.dispose();
      stoneRoad.dispose();
      islandGrass.dispose();
      cliffRock.dispose();
      oceanWater.dispose();
      waterfallFlow.dispose();
      balloonStripes.dispose();
      lighthouseStripes.dispose();
      contactShadow.dispose();
    },
  };
}
