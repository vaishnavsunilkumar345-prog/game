import * as THREE from 'three';

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface ProceduralTexturePack {
  oakFloor: THREE.CanvasTexture;
  oakBump: THREE.CanvasTexture;
  oakRoughness: THREE.CanvasTexture;
  walnutWood: THREE.CanvasTexture;
  marble: THREE.CanvasTexture;
  subwayTile: THREE.CanvasTexture;
  subwayBump: THREE.CanvasTexture;
  wovenRug: THREE.CanvasTexture;
  linenFabric: THREE.CanvasTexture;
  wallPlaster: THREE.CanvasTexture;
  messySpill: THREE.CanvasTexture;
  dustPatch: THREE.CanvasTexture;
  plateGrime: THREE.CanvasTexture;
  gardenView: THREE.CanvasTexture;
  tvScreen: THREE.CanvasTexture;
  laptopScreen: THREE.CanvasTexture;
  paintingBotanical: THREE.CanvasTexture;
  paintingLandscape: THREE.CanvasTexture;
  sunbeamGrad: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(
  anisotropy: number,
): ProceduralTexturePack {
  // 1. Warm Oak Plank Floor + Paired Bump & Roughness Maps
  const oak = makeCanvas(512, 512);
  const oakB = makeCanvas(512, 512);
  const oakR = makeCanvas(512, 512);
  oak.ctx.fillStyle = '#8e6744';
  oak.ctx.fillRect(0, 0, 512, 512);
  oakB.ctx.fillStyle = '#a0a0a0';
  oakB.ctx.fillRect(0, 0, 512, 512);
  oakR.ctx.fillStyle = '#787878';
  oakR.ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      const shade = 126 + ((row * 19 + col * 37) % 28) - 14;
      oak.ctx.fillStyle = `rgb(${shade + 28}, ${shade - 8}, ${shade - 44})`;
      oak.ctx.fillRect(x + 2, y + 2, 252, plankH - 4);
      oakB.ctx.fillStyle = '#cccccc';
      oakB.ctx.fillRect(x + 2, y + 2, 252, plankH - 4);
      const roughVal = 95 + ((row * 13 + col * 23) % 35);
      oakR.ctx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      oakR.ctx.fillRect(x + 2, y + 2, 252, plankH - 4);

      for (let g = 0; g < 10; g++) {
        const gy = y + 5 + g * 6;
        oak.ctx.strokeStyle =
          g % 2 === 0 ? 'rgba(55, 30, 12, 0.16)' : 'rgba(180, 138, 92, 0.13)';
        oak.ctx.lineWidth = 1.2;
        oak.ctx.beginPath();
        oak.ctx.moveTo(x + 4, gy);
        oak.ctx.bezierCurveTo(
          x + 80,
          gy + ((row + g) % 3) - 1,
          x + 170,
          gy - ((col + g) % 3) + 1,
          x + 250,
          gy,
        );
        oak.ctx.stroke();
      }
      oak.ctx.fillStyle = 'rgba(35, 20, 8, 0.54)';
      oak.ctx.fillRect(x, y, 2, plankH);
      oakB.ctx.fillStyle = '#2c2c2c';
      oakB.ctx.fillRect(x, y, 2, plankH);
      oakR.ctx.fillStyle = '#e8e8e8';
      oakR.ctx.fillRect(x, y, 2, plankH);
    }
    oak.ctx.fillStyle = 'rgba(35, 20, 8, 0.52)';
    oak.ctx.fillRect(0, y, 512, 2);
    oakB.ctx.fillStyle = '#2c2c2c';
    oakB.ctx.fillRect(0, y, 512, 2);
    oakR.ctx.fillStyle = '#e8e8e8';
    oakR.ctx.fillRect(0, y, 512, 2);
  }
  const oakFloor = finalizeTexture(oak.canvas, anisotropy, 4.5, 4.5, true);
  const oakBump = finalizeTexture(oakB.canvas, anisotropy, 4.5, 4.5, false);
  const oakRoughness = finalizeTexture(oakR.canvas, anisotropy, 4.5, 4.5, false);

  // 2. Rich Dark Walnut Wood
  const wal = makeCanvas(512, 512);
  wal.ctx.fillStyle = '#5a3a22';
  wal.ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 110; i++) {
    const wy = (i * 4.7) % 512;
    wal.ctx.strokeStyle =
      i % 3 === 0 ? 'rgba(30, 16, 7, 0.36)' : 'rgba(124, 84, 50, 0.24)';
    wal.ctx.lineWidth = 1.4 + (i % 3);
    wal.ctx.beginPath();
    wal.ctx.moveTo(0, wy);
    wal.ctx.bezierCurveTo(
      170,
      wy + Math.sin(i) * 8,
      340,
      wy - Math.cos(i) * 8,
      512,
      wy,
    );
    wal.ctx.stroke();
  }
  const walnutWood = finalizeTexture(wal.canvas, anisotropy, 2, 2, true);

  // 3. Calacatta Marble
  const marb = makeCanvas(512, 512);
  marb.ctx.fillStyle = '#f4f2ee';
  marb.ctx.fillRect(0, 0, 512, 512);
  for (let c = 0; c < 22; c++) {
    const gx = (c * 97) % 512;
    const gy = (c * 149) % 512;
    const rg = marb.ctx.createRadialGradient(gx, gy, 10, gx, gy, 125);
    rg.addColorStop(0, 'rgba(212, 208, 200, 0.24)');
    rg.addColorStop(1, 'rgba(212, 208, 200, 0)');
    marb.ctx.fillStyle = rg;
    marb.ctx.fillRect(0, 0, 512, 512);
  }
  for (let i = 0; i < 16; i++) {
    marb.ctx.strokeStyle =
      i % 3 === 0 ? 'rgba(176, 152, 114, 0.32)' : 'rgba(124, 124, 122, 0.28)';
    marb.ctx.lineWidth = i % 2 === 0 ? 2.6 : 1.3;
    marb.ctx.beginPath();
    let vx = (i * 53) % 512;
    let vy = 0;
    marb.ctx.moveTo(vx, vy);
    for (let s = 0; s < 7; s++) {
      vx += ((i * 37 + s * 61) % 88) - 44;
      vy += 76;
      marb.ctx.lineTo(vx, vy);
    }
    marb.ctx.stroke();
  }
  const marble = finalizeTexture(marb.canvas, anisotropy, 2, 2, true);

  // 4. Ceramic Subway Backsplash Tile + Bump Map
  const tile = makeCanvas(256, 256);
  const tileB = makeCanvas(256, 256);
  tile.ctx.fillStyle = '#c4c9be';
  tile.ctx.fillRect(0, 0, 256, 256);
  tileB.ctx.fillStyle = '#383838';
  tileB.ctx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      tile.ctx.fillStyle = r % 2 === 0 ? '#f2f4ee' : '#eaede6';
      tile.ctx.fillRect(c * 64 + off + 2, r * 32 + 2, 60, 28);
      tileB.ctx.fillStyle = '#e8e8e8';
      tileB.ctx.fillRect(c * 64 + off + 2, r * 32 + 2, 60, 28);
    }
  }
  const subwayTile = finalizeTexture(tile.canvas, anisotropy, 4.5, 2, true);
  const subwayBump = finalizeTexture(tileB.canvas, anisotropy, 4.5, 2, false);

  // 5. Woven Herringbone Rug
  const rug = makeCanvas(256, 256);
  rug.ctx.fillStyle = '#d4cbb8';
  rug.ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    for (let x = 0; x < 256; x += 6) {
      const alt = ((x + y) / 6) % 2 === 0;
      rug.ctx.fillStyle = alt ? '#c2b69e' : '#e0d8c7';
      rug.ctx.fillRect(x, y, 5, 5);
    }
  }
  const wovenRug = finalizeTexture(rug.canvas, anisotropy, 7, 5, true);

  // 6. Soft Boucle / Linen Upholstery Texture
  const lin = makeCanvas(256, 256);
  lin.ctx.fillStyle = '#e7e4dc';
  lin.ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    lin.ctx.fillStyle =
      y % 8 === 0 ? 'rgba(0,0,0,0.038)' : 'rgba(255,255,255,0.055)';
    lin.ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 4) {
    lin.ctx.fillStyle =
      x % 8 === 0 ? 'rgba(0,0,0,0.032)' : 'rgba(255,255,255,0.045)';
    lin.ctx.fillRect(x, 0, 2, 256);
  }
  const linenFabric = finalizeTexture(lin.canvas, anisotropy, 4, 4, true);

  // 7. Plaster Wall with subtle top/bottom architectural AO shading
  const wall = makeCanvas(256, 512);
  const wGrad = wall.ctx.createLinearGradient(0, 0, 0, 512);
  wGrad.addColorStop(0, '#d5dad0');
  wGrad.addColorStop(0.12, '#eceee7');
  wGrad.addColorStop(0.88, '#e8ebe3');
  wGrad.addColorStop(1, '#cfd4ca');
  wall.ctx.fillStyle = wGrad;
  wall.ctx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) {
    const wx = (i * 97) % 256;
    const wy = (i * 53) % 512;
    wall.ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(170,175,165,0.1)';
    wall.ctx.fillRect(wx, wy, 3, 3);
  }
  const wallPlaster = finalizeTexture(wall.canvas, anisotropy, 3, 1, true);

  // 8. Organic Coffee / Sauce Spill Decal
  const spill = makeCanvas(256, 256);
  spill.ctx.clearRect(0, 0, 256, 256);
  const grad = spill.ctx.createRadialGradient(128, 128, 12, 128, 128, 108);
  grad.addColorStop(0, 'rgba(68, 36, 12, 0.88)');
  grad.addColorStop(0.55, 'rgba(98, 56, 24, 0.58)');
  grad.addColorStop(0.85, 'rgba(116, 74, 34, 0.24)');
  grad.addColorStop(1, 'rgba(116, 74, 34, 0)');
  spill.ctx.fillStyle = grad;
  spill.ctx.beginPath();
  spill.ctx.arc(128, 128, 108, 0, Math.PI * 2);
  spill.ctx.fill();
  spill.ctx.strokeStyle = 'rgba(54, 24, 8, 0.78)';
  spill.ctx.lineWidth = 4.5;
  spill.ctx.beginPath();
  spill.ctx.arc(118, 120, 42, 0, Math.PI * 2);
  spill.ctx.stroke();
  for (let d = 0; d < 20; d++) {
    const a = (d * 2.4) % (Math.PI * 2);
    const rad = 52 + ((d * 29) % 54);
    spill.ctx.fillStyle = 'rgba(74, 40, 14, 0.72)';
    spill.ctx.beginPath();
    spill.ctx.arc(
      128 + Math.cos(a) * rad,
      128 + Math.sin(a) * rad,
      3 + (d % 5),
      0,
      Math.PI * 2,
    );
    spill.ctx.fill();
  }
  const messySpill = finalizeTexture(spill.canvas, anisotropy, 1, 1, true);

  // 9. Fine Dust & Flour Patch
  const dust = makeCanvas(256, 256);
  dust.ctx.clearRect(0, 0, 256, 256);
  const dGrad = dust.ctx.createRadialGradient(128, 128, 10, 128, 128, 118);
  dGrad.addColorStop(0, 'rgba(195, 188, 174, 0.76)');
  dGrad.addColorStop(0.6, 'rgba(182, 174, 158, 0.38)');
  dGrad.addColorStop(1, 'rgba(182, 174, 158, 0)');
  dust.ctx.fillStyle = dGrad;
  dust.ctx.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 95; p++) {
    const px = ((p * 73) % 216) + 20;
    const py = ((p * 119) % 216) + 20;
    dust.ctx.fillStyle =
      p % 2 === 0 ? 'rgba(130, 120, 104, 0.58)' : 'rgba(235, 228, 214, 0.75)';
    dust.ctx.beginPath();
    dust.ctx.arc(px, py, 1.5 + (p % 3), 0, Math.PI * 2);
    dust.ctx.fill();
  }
  const dustPatch = finalizeTexture(dust.canvas, anisotropy, 1, 1, true);

  // 10. Dirty Plate Food & Grease Stain
  const pg = makeCanvas(256, 256);
  pg.ctx.clearRect(0, 0, 256, 256);
  const sGrad = pg.ctx.createRadialGradient(120, 132, 8, 128, 128, 105);
  sGrad.addColorStop(0, 'rgba(156, 54, 24, 0.88)');
  sGrad.addColorStop(0.5, 'rgba(184, 108, 36, 0.54)');
  sGrad.addColorStop(1, 'rgba(184, 108, 36, 0)');
  pg.ctx.fillStyle = sGrad;
  pg.ctx.beginPath();
  pg.ctx.arc(128, 128, 106, 0, Math.PI * 2);
  pg.ctx.fill();
  for (let k = 0; k < 16; k++) {
    pg.ctx.fillStyle =
      k % 2 === 0 ? 'rgba(92, 36, 12, 0.75)' : 'rgba(196, 148, 52, 0.68)';
    pg.ctx.beginPath();
    pg.ctx.arc(
      65 + ((k * 37) % 126),
      65 + ((k * 59) % 126),
      4 + (k % 6),
      0,
      Math.PI * 2,
    );
    pg.ctx.fill();
  }
  const plateGrime = finalizeTexture(pg.canvas, anisotropy, 1, 1, true);

  // 11. Sunlit Garden Scenery Backdrop outside window
  const gar = makeCanvas(512, 512);
  const sky = gar.ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#7ebfe6');
  sky.addColorStop(1, '#dcf0f9');
  gar.ctx.fillStyle = sky;
  gar.ctx.fillRect(0, 0, 512, 512);
  gar.ctx.fillStyle = '#6da659';
  gar.ctx.fillRect(0, 310, 512, 202);
  for (let t = 0; t < 11; t++) {
    gar.ctx.fillStyle = t % 2 === 0 ? '#497d3d' : '#5f9850';
    gar.ctx.beginPath();
    gar.ctx.arc(
      25 + t * 50,
      295 - (t % 3) * 18,
      46 + (t % 2) * 14,
      0,
      Math.PI * 2,
    );
    gar.ctx.fill();
  }
  const gardenView = finalizeTexture(gar.canvas, anisotropy, 1, 1, true);

  // 12. 4K Living Room TV Scenic Screensaver
  const tv = makeCanvas(512, 288);
  const tvSky = tv.ctx.createLinearGradient(0, 0, 0, 220);
  tvSky.addColorStop(0, '#1e3547');
  tvSky.addColorStop(0.55, '#c97b54');
  tvSky.addColorStop(1, '#f2c37c');
  tv.ctx.fillStyle = tvSky;
  tv.ctx.fillRect(0, 0, 512, 288);
  tv.ctx.fillStyle = '#2d4639';
  tv.ctx.beginPath();
  tv.ctx.moveTo(0, 288);
  tv.ctx.lineTo(0, 195);
  tv.ctx.lineTo(145, 130);
  tv.ctx.lineTo(275, 190);
  tv.ctx.lineTo(410, 118);
  tv.ctx.lineTo(512, 175);
  tv.ctx.lineTo(512, 288);
  tv.ctx.fill();
  tv.ctx.fillStyle = 'rgba(255, 240, 210, 0.85)';
  tv.ctx.font = '600 22px sans-serif';
  tv.ctx.fillText('09:42', 26, 260);
  const tvScreen = finalizeTexture(tv.canvas, anisotropy, 1, 1, true);

  // 13. Bedroom Laptop Productivity Screen
  const lap = makeCanvas(256, 160);
  const lapBg = lap.ctx.createLinearGradient(0, 0, 256, 160);
  lapBg.addColorStop(0, '#1f3b2c');
  lapBg.addColorStop(1, '#39614a');
  lap.ctx.fillStyle = lapBg;
  lap.ctx.fillRect(0, 0, 256, 160);
  lap.ctx.fillStyle = 'rgba(255,255,255,0.92)';
  lap.ctx.fillRect(26, 22, 130, 96);
  lap.ctx.fillStyle = '#e5a00d';
  lap.ctx.fillRect(168, 22, 62, 44);
  lap.ctx.fillStyle = 'rgba(255,255,255,0.75)';
  lap.ctx.fillRect(168, 76, 62, 42);
  const laptopScreen = finalizeTexture(lap.canvas, anisotropy, 1, 1, true);

  // 14. Framed Botanical & Landscape Artwork
  const pBot = makeCanvas(256, 256);
  pBot.ctx.fillStyle = '#f4f0e4';
  pBot.ctx.fillRect(0, 0, 256, 256);
  pBot.ctx.strokeStyle = '#3b5c40';
  pBot.ctx.lineWidth = 5;
  pBot.ctx.beginPath();
  pBot.ctx.moveTo(128, 225);
  pBot.ctx.quadraticCurveTo(118, 135, 135, 45);
  pBot.ctx.stroke();
  for (let lf = 0; lf < 7; lf++) {
    const ly = 72 + lf * 22;
    const dir = lf % 2 === 0 ? 1 : -1;
    pBot.ctx.fillStyle = lf % 2 === 0 ? '#4d7c54' : '#6a976c';
    pBot.ctx.beginPath();
    pBot.ctx.ellipse(128 + dir * 28, ly, 24, 10, dir * 0.45, 0, Math.PI * 2);
    pBot.ctx.fill();
  }
  const paintingBotanical = finalizeTexture(pBot.canvas, anisotropy, 1, 1, true);

  const pLand = makeCanvas(256, 192);
  const ls = pLand.ctx.createLinearGradient(0, 0, 0, 120);
  ls.addColorStop(0, '#f2d9b1');
  ls.addColorStop(1, '#d89b6c');
  pLand.ctx.fillStyle = ls;
  pLand.ctx.fillRect(0, 0, 256, 192);
  pLand.ctx.fillStyle = '#c26b48';
  pLand.ctx.beginPath();
  pLand.ctx.arc(178, 66, 24, 0, Math.PI * 2);
  pLand.ctx.fill();
  pLand.ctx.fillStyle = '#5c7258';
  pLand.ctx.beginPath();
  pLand.ctx.moveTo(0, 192);
  pLand.ctx.lineTo(0, 118);
  pLand.ctx.quadraticCurveTo(75, 86, 145, 122);
  pLand.ctx.quadraticCurveTo(210, 102, 256, 130);
  pLand.ctx.lineTo(256, 192);
  pLand.ctx.fill();
  const paintingLandscape = finalizeTexture(pLand.canvas, anisotropy, 1, 1, true);

  // 15. Soft Volumetric Sunbeam Gradient
  const sb = makeCanvas(128, 256);
  const sbGrad = sb.ctx.createLinearGradient(0, 0, 0, 256);
  sbGrad.addColorStop(0, 'rgba(255, 244, 210, 0.28)');
  sbGrad.addColorStop(0.65, 'rgba(255, 240, 196, 0.1)');
  sbGrad.addColorStop(1, 'rgba(255, 240, 196, 0)');
  sb.ctx.fillStyle = sbGrad;
  sb.ctx.fillRect(0, 0, 128, 256);
  const sunbeamGrad = finalizeTexture(sb.canvas, anisotropy, 1, 1, true);

  // 16. Soft Radial Contact Shadow Texture (grounds furniture cleanly)
  const cs = makeCanvas(128, 128);
  const csGrad = cs.ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  csGrad.addColorStop(0, 'rgba(18, 16, 12, 0.42)');
  csGrad.addColorStop(0.65, 'rgba(18, 16, 12, 0.16)');
  csGrad.addColorStop(1, 'rgba(18, 16, 12, 0)');
  cs.ctx.fillStyle = csGrad;
  cs.ctx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeTexture(cs.canvas, anisotropy, 1, 1, true);

  return {
    oakFloor,
    oakBump,
    oakRoughness,
    walnutWood,
    marble,
    subwayTile,
    subwayBump,
    wovenRug,
    linenFabric,
    wallPlaster,
    messySpill,
    dustPatch,
    plateGrime,
    gardenView,
    tvScreen,
    laptopScreen,
    paintingBotanical,
    paintingLandscape,
    sunbeamGrad,
    contactShadow,
    dispose: () => {
      oakFloor.dispose();
      oakBump.dispose();
      oakRoughness.dispose();
      walnutWood.dispose();
      marble.dispose();
      subwayTile.dispose();
      subwayBump.dispose();
      wovenRug.dispose();
      linenFabric.dispose();
      wallPlaster.dispose();
      messySpill.dispose();
      dustPatch.dispose();
      plateGrime.dispose();
      gardenView.dispose();
      tvScreen.dispose();
      laptopScreen.dispose();
      paintingBotanical.dispose();
      paintingLandscape.dispose();
      sunbeamGrad.dispose();
      contactShadow.dispose();
    },
  };
}
