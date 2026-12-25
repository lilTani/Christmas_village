import * as THREE from 'three';

function makeCanvas(w = 512, h = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createSnowTextures() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#dde7f4';
  ctx.fillRect(0, 0, 512, 512);

  // Soft snow drifts
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 24 + Math.random() * 68;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = Math.random() > 0.45;
    g.addColorStop(0, bright ? 'rgba(255,255,255,0.22)' : 'rgba(176,198,228,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Micro frost sparkles
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const s = Math.random() * 1.8 + 0.4;
    ctx.fillStyle = Math.random() > 0.2 ? 'rgba(255,255,255,0.55)' : 'rgba(195,220,255,0.45)';
    ctx.fillRect(x, y, s, s);
  }

  const bump = makeCanvas(512, 512);
  bump.ctx.fillStyle = '#808080';
  bump.ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 110; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 18 + Math.random() * 52;
    const g = bump.ctx.createRadialGradient(x, y, 0, x, y, r);
    const v = Math.random() > 0.5 ? 215 : 55;
    g.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    bump.ctx.fillStyle = g;
    bump.ctx.beginPath();
    bump.ctx.arc(x, y, r, 0, Math.PI * 2);
    bump.ctx.fill();
  }

  return {
    map: finalizeTexture(canvas, { repeatX: 12, repeatY: 12, srgb: true }),
    bumpMap: finalizeTexture(bump.canvas, { repeatX: 12, repeatY: 12, srgb: false }),
  };
}

export function createCobblestoneTextures() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const bump = makeCanvas(512, 512);

  // Frosty mortar base
  ctx.fillStyle = '#c8d4e3';
  ctx.fillRect(0, 0, 512, 512);
  bump.ctx.fillStyle = '#282828';
  bump.ctx.fillRect(0, 0, 512, 512);

  const rows = 12;
  const cols = 8;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset + 3;
      const y = r * rh + 3;
      const w = cw - 6;
      const h = rh - 6;

      const shade = 104 + Math.floor(Math.random() * 44);
      const warm = Math.floor(Math.random() * 14);
      const rCol = shade + warm;
      const gCol = shade + Math.floor(warm * 0.5);
      const bCol = shade + 10;

      ctx.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
      roundRect(ctx, x, y, w, h, 8);
      ctx.fill();

      // Subtle snow dusting on edges
      if (Math.random() > 0.35) {
        ctx.fillStyle = 'rgba(235, 244, 255, 0.32)';
        roundRect(ctx, x + 2, y + 2, w - 4, h * 0.42, 6);
        ctx.fill();
      }

      const bv = 175 + Math.floor(Math.random() * 65);
      bump.ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      roundRect(bump.ctx, x, y, w, h, 8);
      bump.ctx.fill();
    }
  }

  return {
    map: finalizeTexture(canvas, { repeatX: 7, repeatY: 7, srgb: true }),
    bumpMap: finalizeTexture(bump.canvas, { repeatX: 7, repeatY: 7, srgb: false }),
  };
}

export function createStoneWallTexture(repeatX = 2, repeatY = 1) {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#5a5f6b';
  ctx.fillRect(0, 0, 512, 256);

  const rows = 8;
  const cols = 6;
  const rh = 256 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const s = 92 + Math.floor(Math.random() * 52);
      const w = Math.floor(Math.random() * 16);
      ctx.fillStyle = `rgb(${s + w},${s + Math.floor(w * 0.5)},${s})`;
      roundRect(ctx, c * cw + off + 2, r * rh + 2, cw - 4, rh - 4, 4);
      ctx.fill();
    }
  }
  return finalizeTexture(canvas, { repeatX, repeatY, srgb: true });
}

export function createWoodTexture(baseHex = '#6c472e', repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const planks = 6;
  const ph = 256 / planks;
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,220,180,0.06)';
    ctx.fillRect(0, i * ph, 256, ph);
    ctx.fillStyle = 'rgba(20,10,5,0.45)';
    ctx.fillRect(0, i * ph, 256, 2);

    // Wood grain lines
    for (let g = 0; g < 18; g++) {
      ctx.strokeStyle =
        Math.random() > 0.5 ? 'rgba(255,215,175,0.09)' : 'rgba(30,15,5,0.12)';
      ctx.lineWidth = 1 + Math.random();
      ctx.beginPath();
      const y0 = i * ph + Math.random() * ph;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(
        85,
        y0 + (Math.random() - 0.5) * 6,
        170,
        y0 + (Math.random() - 0.5) * 6,
        256,
        y0 + (Math.random() - 0.5) * 4
      );
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas, { repeatX, repeatY, srgb: true });
}

export function createRoofShingleTexture(color = '#443540') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 10;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const a = 0.06 + Math.random() * 0.14;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a * 0.4})` : `rgba(0,0,0,${a})`;
      roundRect(ctx, c * cw + off + 1, r * rh + 1, cw - 2, rh - 2, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.32)';
      ctx.stroke();
    }
    // Light frost line
    ctx.fillStyle = 'rgba(232,242,255,0.18)';
    ctx.fillRect(0, r * rh + 1, 256, 2.5);
  }
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2, srgb: true });
}

export function createStuccoTimberTexture(wallColor = '#efe2cd', timberColor = '#4a2e1d') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = wallColor;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle stucco noise
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(110,80,50,0.07)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }

  // Timber beams
  ctx.fillStyle = timberColor;
  const t = 14;
  ctx.fillRect(0, 0, 256, t);
  ctx.fillRect(0, 256 - t, 256, t);
  ctx.fillRect(0, 128 - t * 0.5, 256, t);
  ctx.fillRect(0, 0, t, 256);
  ctx.fillRect(256 - t, 0, t, 256);
  ctx.fillRect(128 - t * 0.5, 0, t, 256);

  // Diagonal braces
  ctx.strokeStyle = timberColor;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(128, 128);
  ctx.moveTo(256, 0);
  ctx.lineTo(128, 128);
  ctx.stroke();

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createGlowWindowTexture(warmHex = '#ffcf74') {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 58, 8, 64, 64, 78);
  g.addColorStop(0, '#fff7d6');
  g.addColorStop(0.5, warmHex);
  g.addColorStop(1, '#d97828');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  // Cozy crimson curtains hint
  ctx.fillStyle = 'rgba(130,28,36,0.38)';
  ctx.fillRect(0, 0, 22, 128);
  ctx.fillRect(106, 0, 22, 128);

  // Mullions
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(0, 0, 128, 8);
  ctx.fillRect(0, 120, 128, 8);
  ctx.fillRect(0, 0, 8, 128);
  ctx.fillRect(120, 0, 8, 128);
  ctx.fillRect(60, 0, 8, 128);
  ctx.fillRect(0, 60, 128, 8);

  return finalizeTexture(canvas, { srgb: true });
}

export function createStripedTexture(colorA = '#c92f3e', colorB = '#faf3e4', stripes = 8) {
  const { canvas, ctx } = makeCanvas(256, 256);
  const w = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * w, 0, w, 256);
  }
  return finalizeTexture(canvas, { srgb: true });
}

export function createCarouselCanopyTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const stripes = 12;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#a82231' : '#f7ecd3';
    ctx.fillRect(i * sw, 0, sw, 256);
  }
  // Ornate gold band & scallops along bottom edge
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, 198, 512, 16);
  ctx.fillStyle = '#8b1a28';
  ctx.fillRect(0, 214, 512, 42);
  ctx.fillStyle = '#f4c860';
  for (let i = 0; i < stripes; i++) {
    const cx = i * sw + sw * 0.5;
    ctx.beginPath();
    ctx.arc(cx, 224, sw * 0.36, 0, Math.PI, false);
    ctx.fill();
  }
  // Tiny star accents
  ctx.fillStyle = '#ffe59c';
  for (let i = 0; i < stripes; i++) {
    const cx = i * sw + sw * 0.5;
    ctx.beginPath();
    ctx.arc(cx, 150, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, { srgb: true });
}

export function createCandyCaneTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#fff8f2';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#d62839';
  ctx.lineWidth = 30;
  for (let i = -256; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  ctx.strokeStyle = '#e8b959';
  ctx.lineWidth = 4;
  for (let i = -256; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i + 18, 0);
    ctx.lineTo(i + 274, 256);
    ctx.stroke();
  }
  return finalizeTexture(canvas, { repeatX: 1, repeatY: 2, srgb: true });
}

export function createGiftWrapTexture(bg = '#c8323e', ribbon = '#f4ca64') {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 128);
  // Subtle polka dots
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let y = 16; y < 128; y += 32) {
    for (let x = 16; x < 128; x += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = ribbon;
  ctx.fillRect(54, 0, 20, 128);
  ctx.fillRect(0, 54, 128, 20);
  return finalizeTexture(canvas, { srgb: true });
}

export function createMarketSignTexture(text = 'CHRISTMAS MARKET') {
  const { canvas, ctx } = makeCanvas(512, 128);
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#6a1520');
  g.addColorStop(1, '#3c0b12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#f4ca64';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#fff0c2';
  ctx.font = 'bold 42px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255, 205, 95, 0.8)';
  ctx.shadowBlur = 12;
  ctx.fillText(text, 256, 66);

  return finalizeTexture(canvas, { srgb: true });
}

export function createClockFaceTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  g.addColorStop(0, '#fff7d8');
  g.addColorStop(0.75, '#f2d38a');
  g.addColorStop(1, '#b8832d');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#3a220e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 116, 0, Math.PI * 2);
  ctx.stroke();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#2d190a';
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
    ctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
    ctx.stroke();
  }

  // Hands (set to ~11:55 Christmas Eve!)
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1d1007';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(-Math.PI / 2 - 0.1) * 58, 128 + Math.sin(-Math.PI / 2 - 0.1) * 58);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(-Math.PI / 2 - 0.5) * 82, 128 + Math.sin(-Math.PI / 2 - 0.5) * 82);
  ctx.stroke();

  return finalizeTexture(canvas, { srgb: true });
}

export function createGlowSpriteTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,220,140,0)') {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.28, inner.replace('1)', '0.72)'));
  g.addColorStop(0.65, outer.replace('0)', '0.22)'));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSnowflakeSpriteTexture() {
  const { canvas, ctx } = makeCanvas(64, 64);
  ctx.translate(32, 32);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 28);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.45, 'rgba(235,245,255,0.6)');
  g.addColorStop(1, 'rgba(235,245,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -22);
    ctx.moveTo(0, -11);
    ctx.lineTo(-5, -16);
    ctx.moveTo(0, -11);
    ctx.lineTo(5, -16);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
