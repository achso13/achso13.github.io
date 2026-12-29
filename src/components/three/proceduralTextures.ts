import * as THREE from 'three';
import type { ProjectItem } from '../../types/portfolio';

export interface BrushedMetalTextures {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface CarbonWeaveTextures {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface PcbCircuitTextures {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface VentGrilleTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface SilkscreenFaceplateTexture {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function setupRepeatingTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = false,
  anisotropy = 8,
) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function setupSingleTexture(canvas: HTMLCanvasElement, srgb = true, anisotropy = 8) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = anisotropy;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createBrushedMetalTextures(): BrushedMetalTextures {
  const size = 1024;
  const rand = seededRand(42);

  const roughCanvas = makeCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#525252';
  rCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 1) {
    const streak = 62 + Math.floor(rand() * 58);
    const alpha = 0.08 + rand() * 0.18;
    rCtx.fillStyle = `rgba(${streak},${streak},${streak},${alpha})`;
    rCtx.fillRect(0, y, size, 1);

    const bVal = 96 + Math.floor(rand() * 64);
    bCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.35)`;
    bCtx.fillRect(0, y, size, 1);
  }

  for (let i = 0; i < 420; i += 1) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const w = 90 + Math.floor(rand() * 340);
    rCtx.fillStyle = rand() > 0.5 ? 'rgba(210,210,210,0.09)' : 'rgba(20,20,20,0.14)';
    rCtx.fillRect(x, y, w, 1);
  }

  const roughnessMap = setupRepeatingTexture(roughCanvas, 2, 2);
  const bumpMap = setupRepeatingTexture(bumpCanvas, 2, 2);

  return {
    roughnessMap,
    bumpMap,
    dispose: () => {
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function createCarbonWeaveTextures(): CarbonWeaveTextures {
  const size = 256;
  const cell = 16;

  const mapCanvas = makeCanvas(size, size);
  const mCtx = mapCanvas.getContext('2d')!;
  mCtx.fillStyle = '#1b1b1b';
  mCtx.fillRect(0, 0, size, size);

  const roughCanvas = makeCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const diag = ((x / cell) + (y / cell)) % 2 === 0;
      mCtx.fillStyle = diag ? '#252525' : '#181818';
      mCtx.fillRect(x + 1, y + 1, cell - 2, cell - 2);

      rCtx.fillStyle = diag ? '#787878' : '#a8a8a8';
      rCtx.fillRect(x + 1, y + 1, cell - 2, cell - 2);

      bCtx.fillStyle = diag ? '#a6a6a6' : '#565656';
      bCtx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  const map = setupRepeatingTexture(mapCanvas, 6, 6, true);
  const roughnessMap = setupRepeatingTexture(roughCanvas, 6, 6);
  const bumpMap = setupRepeatingTexture(bumpCanvas, 6, 6);

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function createPcbCircuitTextures(): PcbCircuitTextures {
  const size = 1024;
  const rand = seededRand(1337);

  const mapCanvas = makeCanvas(size, size);
  const mCtx = mapCanvas.getContext('2d')!;
  mCtx.fillStyle = '#0e0e0e';
  mCtx.fillRect(0, 0, size, size);

  const emCanvas = makeCanvas(size, size);
  const eCtx = emCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#585858';
  bCtx.fillRect(0, 0, size, size);

  mCtx.strokeStyle = 'rgba(255,255,255,0.035)';
  mCtx.lineWidth = 1;
  for (let p = 0; p < size; p += 32) {
    mCtx.beginPath();
    mCtx.moveTo(p, 0);
    mCtx.lineTo(p, size);
    mCtx.stroke();
    mCtx.beginPath();
    mCtx.moveTo(0, p);
    mCtx.lineTo(size, p);
    mCtx.stroke();
  }

  for (let i = 0; i < 110; i += 1) {
    const startX = Math.floor(rand() * 32) * 32 + 16;
    const startY = Math.floor(rand() * 32) * 32 + 16;
    const dir = Math.floor(rand() * 4);
    const len1 = (1 + Math.floor(rand() * 5)) * 40;
    const diag = rand() > 0.45 ? 32 : 0;
    const len2 = (1 + Math.floor(rand() * 4)) * 36;
    const isCrimsonBus = i % 5 === 0;

    const strokeTrace = (ctx: CanvasRenderingContext2D, color: string, width: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      const midX = dir % 2 === 0 ? startX + (dir === 0 ? len1 : -len1) : startX;
      const midY = dir % 2 === 1 ? startY + (dir === 1 ? len1 : -len1) : startY;
      ctx.lineTo(midX, midY);
      const elbowX = midX + diag;
      const elbowY = midY + (dir % 2 === 1 ? diag : -diag);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(elbowX + (dir % 2 === 0 ? len2 : 0), elbowY + (dir % 2 === 1 ? len2 : 0));
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(startX, startY, width + 2, 0, Math.PI * 2);
      ctx.fill();
    };

    strokeTrace(mCtx, isCrimsonBus ? '#991b1b' : '#3a3a3a', isCrimsonBus ? 3.5 : 2.0);
    strokeTrace(bCtx, '#dedede', isCrimsonBus ? 4 : 2.5);
    if (isCrimsonBus) {
      strokeTrace(eCtx, '#b91c1c', 3.0);
    }
  }

  const pads = [
    { x: 180, y: 180, w: 180, h: 120 },
    { x: 580, y: 480, w: 200, h: 140 },
    { x: 160, y: 660, w: 150, h: 150 },
    { x: 620, y: 150, w: 140, h: 190 },
  ];
  for (const pad of pads) {
    mCtx.fillStyle = '#1f1f1f';
    mCtx.fillRect(pad.x, pad.y, pad.w, pad.h);
    mCtx.strokeStyle = '#525252';
    mCtx.lineWidth = 3;
    mCtx.strokeRect(pad.x, pad.y, pad.w, pad.h);
    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(pad.x, pad.y, pad.w, pad.h);

    mCtx.fillStyle = '#bdbdbd';
    for (let px = pad.x + 12; px < pad.x + pad.w - 8; px += 18) {
      mCtx.fillRect(px, pad.y - 8, 6, 8);
      mCtx.fillRect(px, pad.y + pad.h, 6, 8);
    }
    eCtx.strokeStyle = 'rgba(185,28,28,0.65)';
    eCtx.lineWidth = 2;
    eCtx.strokeRect(pad.x + 10, pad.y + 10, pad.w - 20, pad.h - 20);
  }

  const map = setupRepeatingTexture(mapCanvas, 1, 1, true);
  const emissiveMap = setupRepeatingTexture(emCanvas, 1, 1, true);
  const bumpMap = setupRepeatingTexture(bumpCanvas, 1, 1);

  return {
    map,
    emissiveMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      emissiveMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function createVentGrilleTextures(): VentGrilleTextures {
  const size = 512;

  const mapCanvas = makeCanvas(size, size);
  const mCtx = mapCanvas.getContext('2d')!;
  mCtx.fillStyle = '#383838';
  mCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#e8e8e8';
  bCtx.fillRect(0, 0, size, size);

  const r = 13;
  const dx = r * 2.15;
  const dy = r * 1.85;

  const drawHex = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      const hx = cx + Math.cos(a) * radius;
      const hy = cy + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fill();
  };

  for (let row = 0; row * dy < size + dy; row += 1) {
    for (let col = 0; col * dx < size + dx; col += 1) {
      const cx = col * dx + (row % 2 === 1 ? dx / 2 : 0);
      const cy = row * dy;
      mCtx.fillStyle = '#080808';
      drawHex(mCtx, cx, cy, r * 0.78);
      bCtx.fillStyle = '#101010';
      drawHex(bCtx, cx, cy, r * 0.78);
    }
  }

  const map = setupRepeatingTexture(mapCanvas, 2, 1.5, true);
  const bumpMap = setupRepeatingTexture(bumpCanvas, 2, 1.5);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createBladeFaceplateTexture(
  code: string,
  label: string,
  sublabel: string,
): SilkscreenFaceplateTexture {
  const width = 1024;
  const height = 180;

  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d')!;

  const bump = makeCanvas(width, height);
  const bCtx = bump.getContext('2d')!;

  // Matte carbon-gunmetal faceplate base
  ctx.fillStyle = '#282828';
  ctx.fillRect(0, 0, width, height);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Machined outer bezel groove
  ctx.strokeStyle = '#525252';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, width - 16, height - 16);
  bCtx.strokeStyle = '#303030';
  bCtx.lineWidth = 6;
  bCtx.strokeRect(8, 8, width - 16, height - 16);

  // Subtle horizontal brushed sheen
  for (let y = 14; y < height - 14; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(14, y, width - 28, 1);
  }

  // Left Torx mounting ears
  const drawTorx = (cx: number, cy: number) => {
    ctx.fillStyle = '#151515';
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#737373';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#525252';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = '#202020';
    bCtx.beginPath();
    bCtx.arc(cx, cy, 13, 0, Math.PI * 2);
    bCtx.fill();
  };
  drawTorx(38, 42);
  drawTorx(38, height - 42);
  drawTorx(width - 38, 42);
  drawTorx(width - 38, height - 42);

  // Module silkscreen code + title
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(74, 34, 6, 112);

  ctx.fillStyle = '#f5f5f5';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(code, 96, 36);

  ctx.fillStyle = '#d4d4d4';
  ctx.font = '700 22px "Montserrat", system-ui, sans-serif';
  ctx.fillText(label.toUpperCase(), 96, 80);

  ctx.fillStyle = '#8a8a8a';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(sublabel, 96, 118);

  // Center honeycomb vent grille window
  const vx = 390;
  const vy = 32;
  const vw = 250;
  const vh = 116;
  ctx.fillStyle = '#111111';
  ctx.fillRect(vx, vy, vw, vh);
  ctx.strokeStyle = '#4a4a4a';
  ctx.lineWidth = 2;
  ctx.strokeRect(vx, vy, vw, vh);
  bCtx.fillStyle = '#1c1c1c';
  bCtx.fillRect(vx, vy, vw, vh);

  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 11; col += 1) {
      const hx = vx + 16 + col * 21 + (row % 2 === 1 ? 10 : 0);
      const hy = vy + 16 + row * 21;
      if (hx < vx + vw - 12) {
        ctx.fillStyle = '#2d2d2d';
        ctx.beginPath();
        ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // SFP+ optical cages & RJ45 port bank
  const portStartX = 674;
  ctx.fillStyle = '#737373';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText('SFP28 // 100G', portStartX, 30);

  for (let i = 0; i < 4; i += 1) {
    const px = portStartX + i * 56;
    const py = 54;
    ctx.fillStyle = '#121212';
    ctx.fillRect(px, py, 44, 34);
    ctx.strokeStyle = '#7a7a7a';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, 44, 34);
    // Inner port pins
    ctx.fillStyle = '#404040';
    ctx.fillRect(px + 6, py + 6, 32, 10);
    // Micro link LED
    ctx.fillStyle = i === 0 ? '#dc2626' : '#4a4a4a';
    ctx.fillRect(px + 34, py + 24, 6, 5);

    bCtx.fillStyle = '#181818';
    bCtx.fillRect(px, py, 44, 34);
  }

  // Diagnostic LED matrix + serial micro-etching
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i < 3 ? '#b91c1c' : '#3f3f3f';
    ctx.fillRect(portStartX + i * 16, 114, 10, 10);
  }
  ctx.fillStyle = '#737373';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText(`SN:${code}-420-IND`, portStartX, 136);

  const map = setupSingleTexture(canvas, true);
  const bumpMap = setupSingleTexture(bump, false);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createRackFaceplateTexture(
  slotCode: string,
  companyShort: string,
  period: string,
): SilkscreenFaceplateTexture {
  const width = 1024;
  const height = 160;

  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d')!;

  const bump = makeCanvas(width, height);
  const bCtx = bump.getContext('2d')!;

  ctx.fillStyle = '#252525';
  ctx.fillRect(0, 0, width, height);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#4d4d4d';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  // Left latch housing
  ctx.fillStyle = '#171717';
  ctx.fillRect(28, 28, 120, height - 56);
  ctx.strokeStyle = '#666666';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 120, height - 56);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(42, 46, 14, 14);
  ctx.fillStyle = '#525252';
  ctx.fillRect(66, 46, 14, 14);

  ctx.fillStyle = '#a3a3a3';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(slotCode, 42, 84);

  // Center brushed label plate
  ctx.fillStyle = '#f5f5f5';
  ctx.font = '700 28px "Montserrat", system-ui, sans-serif';
  ctx.fillText(companyShort.toUpperCase(), 184, 38);

  ctx.fillStyle = '#8c8c8c';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText(period.toUpperCase(), 184, 84);

  // Right precision ventilation slots
  for (let i = 0; i < 14; i += 1) {
    const sx = 635 + i * 24;
    ctx.fillStyle = '#0e0e0e';
    ctx.fillRect(sx, 34, 10, 92);
    bCtx.fillStyle = '#181818';
    bCtx.fillRect(sx, 34, 10, 92);
  }

  const map = setupSingleTexture(canvas, true);
  const bumpMap = setupSingleTexture(bump, false);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

function drawSchematic(ctx: CanvasRenderingContext2D, layer: ProjectItem['architectureLayer']) {
  const ox = 84;
  const oy = 372;
  const w = 1368;
  const h = 344;

  ctx.fillStyle = '#111111';
  ctx.fillRect(ox, oy, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(ox, oy, w, h);

  // Subtle calibration ticks inside diagram
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1.5;
  for (let gx = ox + 114; gx < ox + w; gx += 114) {
    ctx.beginPath();
    ctx.moveTo(gx, oy);
    ctx.lineTo(gx, oy + h);
    ctx.stroke();
  }

  // Deep ruby corner brackets
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4.5;
  const tk = 24;
  const corners: [number, number, number, number][] = [
    [ox, oy, 1, 1],
    [ox + w, oy, -1, 1],
    [ox, oy + h, 1, -1],
    [ox + w, oy + h, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * tk);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * tk, cy);
    ctx.stroke();
  }

  const drawNode = (
    x: number,
    y: number,
    nw: number,
    nh: number,
    label: string,
    accent = false,
  ) => {
    ctx.fillStyle = accent ? 'rgba(185,28,28,0.18)' : '#1c1c1c';
    ctx.fillRect(x, y, nw, nh);
    ctx.strokeStyle = accent ? '#dc2626' : '#636363';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, nw, nh);
    ctx.fillStyle = accent ? '#ffffff' : '#e5e5e5';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + nw / 2, y + nh / 2);
  };

  const drawLink = (x1: number, y1: number, x2: number, y2: number, crimson = true) => {
    ctx.strokeStyle = crimson ? '#dc2626' : '#636363';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.fillStyle = crimson ? '#ef4444' : '#8a8a8a';
    ctx.beginPath();
    ctx.arc(x2, y2, 6.5, 0, Math.PI * 2);
    ctx.fill();
  };

  const cy = oy + h / 2 + 8;
  if (layer === 'frontend') {
    drawNode(176, cy - 56, 276, 112, 'UI / SPA', true);
    drawNode(630, cy - 108, 276, 86, 'STATE / CACHE');
    drawNode(630, cy + 20, 276, 86, 'COMPONENTS');
    drawNode(1080, cy - 56, 276, 112, 'API / PWA', true);
    drawLink(452, cy - 18, 630, cy - 65);
    drawLink(452, cy + 18, 630, cy + 63, false);
    drawLink(906, cy - 65, 1080, cy - 18);
    drawLink(906, cy + 63, 1080, cy + 18);
  } else if (layer === 'backend') {
    drawNode(165, cy - 56, 255, 112, 'CLIENT');
    drawNode(555, cy - 72, 330, 144, 'REST API CORE', true);
    drawNode(1042, cy - 114, 300, 84, 'SSO / AUTH');
    drawNode(1042, cy + 30, 300, 84, 'POSTGRESQL', true);
    drawLink(420, cy, 555, cy);
    drawLink(885, cy - 24, 1042, cy - 72, false);
    drawLink(885, cy + 24, 1042, cy + 72);
  } else if (layer === 'database') {
    drawNode(172, cy - 56, 270, 112, 'WEB / CMS');
    drawNode(622, cy - 56, 285, 112, 'GO / API', true);
    drawNode(1080, cy - 122, 278, 80, 'POSTGRES', true);
    drawNode(1080, cy - 24, 278, 80, 'STORAGE');
    drawNode(1080, cy + 74, 278, 64, 'SQLITE DEV');
    drawLink(442, cy, 622, cy);
    drawLink(907, cy - 24, 1080, cy - 82);
    drawLink(907, cy, 1080, cy + 16, false);
    drawLink(907, cy + 26, 1080, cy + 106, false);
  } else {
    drawNode(156, cy - 56, 248, 112, 'LARAVEL', true);
    drawNode(494, cy - 56, 248, 112, 'ODOO 14');
    drawNode(832, cy - 56, 248, 112, 'CI / CD', true);
    drawNode(1170, cy - 56, 210, 112, 'PROD');
    drawLink(404, cy, 494, cy);
    drawLink(742, cy, 832, cy);
    drawLink(1080, cy, 1170, cy);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#8a8a8a';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(`ARCHITECTURE // ${layer.toUpperCase()} LAYER`, ox + 26, oy + 38);
}

export function createProjectDisplayTexture(project: ProjectItem): THREE.CanvasTexture {
  const width = 1536;
  const height = 960;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d')!;

  // Matte obsidian display base
  ctx.fillStyle = '#0b0b0b';
  ctx.fillRect(0, 0, width, height);

  // Top ruby-crimson signal strip
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, width, 12);

  // Top metadata row
  ctx.fillStyle = '#dc2626';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${project.code}  //  ${project.statusLabel.toUpperCase()}`, 84, 92);

  ctx.fillStyle = '#a3a3a3';
  ctx.textAlign = 'right';
  ctx.fillText(project.year, width - 84, 92);

  // Crisp divider
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(84, 128);
  ctx.lineTo(width - 84, 128);
  ctx.stroke();

  // Ultra-crisp title & subtitle
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 72px "Montserrat", system-ui, sans-serif';
  const titleText = project.title.length > 26 ? `${project.title.slice(0, 25)}…` : project.title;
  ctx.fillText(titleText, 84, 224);

  ctx.fillStyle = '#b0b0b0';
  ctx.font = '500 34px "Montserrat", system-ui, sans-serif';
  ctx.fillText(project.subtitle, 84, 292);

  // Architecture schematic
  drawSchematic(ctx, project.architectureLayer);

  // Stack chips
  let chipX = 84;
  const chipY = 784;
  ctx.font = '600 26px "JetBrains Mono", monospace';
  for (const tech of project.techStack.slice(0, 6)) {
    const textW = ctx.measureText(tech).width;
    const boxW = textW + 44;
    if (chipX + boxW > width - 84) break;
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(chipX, chipY, boxW, 62);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(chipX, chipY, boxW, 62);
    ctx.fillStyle = '#f5f5f5';
    ctx.textBaseline = 'middle';
    ctx.fillText(tech, chipX + 22, chipY + 31);
    chipX += boxW + 18;
  }

  // Footer cue
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#666666';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('CLICK DISPLAY SLAB TO CYCLE PROJECT', width - 84, height - 34);

  return setupSingleTexture(canvas, true, 8);
}
