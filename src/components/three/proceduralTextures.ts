import * as THREE from 'three';
import type { ProjectItem } from '../../types/portfolio';

export interface BrushedMetalTextures {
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

function setupRepeatingTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, srgb = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createBrushedMetalTextures(): BrushedMetalTextures {
  const size = 512;
  const rand = seededRand(42);

  const roughCanvas = makeCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#5a5a5a';
  rCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 1) {
    const streak = 72 + Math.floor(rand() * 48);
    const alpha = 0.08 + rand() * 0.16;
    rCtx.fillStyle = `rgba(${streak},${streak},${streak},${alpha})`;
    rCtx.fillRect(0, y, size, 1);

    const bVal = 100 + Math.floor(rand() * 58);
    bCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.35)`;
    bCtx.fillRect(0, y, size, 1);
  }

  for (let i = 0; i < 180; i += 1) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const w = 60 + Math.floor(rand() * 220);
    rCtx.fillStyle = rand() > 0.5 ? 'rgba(180,180,180,0.08)' : 'rgba(28,28,28,0.12)';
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

export function createPcbCircuitTextures(): PcbCircuitTextures {
  const size = 512;
  const rand = seededRand(1337);

  const mapCanvas = makeCanvas(size, size);
  const mCtx = mapCanvas.getContext('2d')!;
  mCtx.fillStyle = '#0d0d0d';
  mCtx.fillRect(0, 0, size, size);

  const emCanvas = makeCanvas(size, size);
  const eCtx = emCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);

  // Subtle substrate grid
  mCtx.strokeStyle = 'rgba(255,255,255,0.03)';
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

  // Orthogonal & 45-degree metallic PCB traces
  for (let i = 0; i < 64; i += 1) {
    const startX = Math.floor(rand() * 16) * 32 + 16;
    const startY = Math.floor(rand() * 16) * 32 + 16;
    const dir = Math.floor(rand() * 4);
    const len1 = (1 + Math.floor(rand() * 4)) * 32;
    const diag = rand() > 0.45 ? 24 : 0;
    const len2 = (1 + Math.floor(rand() * 3)) * 28;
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
      const elbowX = midX + (dir % 2 === 0 ? diag : diag);
      const elbowY = midY + (dir % 2 === 1 ? diag : -diag);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(elbowX + (dir % 2 === 0 ? len2 : 0), elbowY + (dir % 2 === 1 ? len2 : 0));
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(startX, startY, width + 1.5, 0, Math.PI * 2);
      ctx.fill();
    };

    strokeTrace(mCtx, isCrimsonBus ? '#991b1b' : '#2e2e2e', isCrimsonBus ? 2.6 : 1.5);
    strokeTrace(bCtx, '#d8d8d8', isCrimsonBus ? 3 : 2);
    if (isCrimsonBus) {
      strokeTrace(eCtx, '#ef4444', 2.4);
    }
  }

  // IC chip pads
  const pads = [
    { x: 112, y: 120, w: 96, h: 64 },
    { x: 300, y: 260, w: 110, h: 74 },
    { x: 96, y: 340, w: 72, h: 72 },
    { x: 310, y: 88, w: 68, h: 96 },
  ];
  for (const pad of pads) {
    mCtx.fillStyle = '#1b1b1b';
    mCtx.fillRect(pad.x, pad.y, pad.w, pad.h);
    mCtx.strokeStyle = '#404040';
    mCtx.lineWidth = 2;
    mCtx.strokeRect(pad.x, pad.y, pad.w, pad.h);
    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(pad.x, pad.y, pad.w, pad.h);

    mCtx.fillStyle = '#a3a3a3';
    for (let px = pad.x + 8; px < pad.x + pad.w - 4; px += 12) {
      mCtx.fillRect(px, pad.y - 5, 4, 5);
      mCtx.fillRect(px, pad.y + pad.h, 4, 5);
    }
    eCtx.strokeStyle = 'rgba(220,38,38,0.55)';
    eCtx.lineWidth = 1.5;
    eCtx.strokeRect(pad.x + 6, pad.y + 6, pad.w - 12, pad.h - 12);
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
  const size = 256;

  const mapCanvas = makeCanvas(size, size);
  const mCtx = mapCanvas.getContext('2d')!;
  mCtx.fillStyle = '#252525';
  mCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#e0e0e0';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 10; y < size; y += 16) {
    for (let x = 8; x < size; x += 32) {
      mCtx.fillStyle = '#070707';
      mCtx.fillRect(x, y, 22, 7);
      bCtx.fillStyle = '#181818';
      bCtx.fillRect(x, y, 22, 7);
    }
  }

  const map = setupRepeatingTexture(mapCanvas, 2, 1, true);
  const bumpMap = setupRepeatingTexture(bumpCanvas, 2, 1);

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
  const ox = 56;
  const oy = 250;
  const w = 912;
  const h = 230;

  ctx.fillStyle = '#121212';
  ctx.fillRect(ox, oy, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 2;
  ctx.strokeRect(ox, oy, w, h);

  // Subtle corner ticks
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 3;
  const tk = 16;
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
    ctx.fillStyle = accent ? 'rgba(185,28,28,0.16)' : '#1a1a1a';
    ctx.fillRect(x, y, nw, nh);
    ctx.strokeStyle = accent ? '#ef4444' : '#525252';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, nw, nh);
    ctx.fillStyle = accent ? '#ffffff' : '#d4d4d4';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + nw / 2, y + nh / 2);
  };

  const drawLink = (x1: number, y1: number, x2: number, y2: number, crimson = true) => {
    ctx.strokeStyle = crimson ? '#dc2626' : '#525252';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.fillStyle = crimson ? '#ef4444' : '#737373';
    ctx.beginPath();
    ctx.arc(x2, y2, 4.5, 0, Math.PI * 2);
    ctx.fill();
  };

  const cy = oy + h / 2;
  if (layer === 'frontend') {
    drawNode(120, cy - 38, 185, 76, 'UI / SPA', true);
    drawNode(420, cy - 72, 185, 58, 'STATE / CACHE');
    drawNode(420, cy + 14, 185, 58, 'COMPONENTS');
    drawNode(720, cy - 38, 185, 76, 'API / PWA', true);
    drawLink(305, cy - 12, 420, cy - 43);
    drawLink(305, cy + 12, 420, cy + 43, false);
    drawLink(605, cy - 43, 720, cy - 12);
    drawLink(605, cy + 43, 720, cy + 12);
  } else if (layer === 'backend') {
    drawNode(110, cy - 38, 170, 76, 'CLIENT');
    drawNode(370, cy - 48, 220, 96, 'REST API CORE', true);
    drawNode(695, cy - 76, 200, 56, 'SSO / AUTH');
    drawNode(695, cy + 20, 200, 56, 'POSTGRESQL', true);
    drawLink(280, cy, 370, cy);
    drawLink(590, cy - 16, 695, cy - 48, false);
    drawLink(590, cy + 16, 695, cy + 48);
  } else if (layer === 'database') {
    drawNode(115, cy - 38, 180, 76, 'WEB / CMS');
    drawNode(415, cy - 38, 190, 76, 'GO / API', true);
    drawNode(720, cy - 82, 185, 54, 'POSTGRES', true);
    drawNode(720, cy - 16, 185, 54, 'STORAGE');
    drawNode(720, cy + 50, 185, 42, 'SQLITE DEV');
    drawLink(295, cy, 415, cy);
    drawLink(605, cy - 16, 720, cy - 55);
    drawLink(605, cy, 720, cy + 11, false);
    drawLink(605, cy + 18, 720, cy + 71, false);
  } else {
    drawNode(105, cy - 38, 165, 76, 'LARAVEL', true);
    drawNode(330, cy - 38, 165, 76, 'ODOO 14');
    drawNode(555, cy - 38, 165, 76, 'CI / CD', true);
    drawNode(780, cy - 38, 140, 76, 'PROD');
    drawLink(270, cy, 330, cy);
    drawLink(495, cy, 555, cy);
    drawLink(720, cy, 780, cy);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#737373';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText(`ARCHITECTURE // ${layer.toUpperCase()} LAYER`, ox + 16, oy + 24);
}

export function createProjectDisplayTexture(project: ProjectItem): THREE.CanvasTexture {
  const width = 1024;
  const height = 640;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d')!;

  // Matte obsidian screen base
  ctx.fillStyle = '#0c0c0c';
  ctx.fillRect(0, 0, width, height);

  // Top crimson signal strip
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, width, 8);

  // Subtle top metadata row
  ctx.fillStyle = '#ef4444';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${project.code}  //  ${project.statusLabel.toUpperCase()}`, 56, 62);

  ctx.fillStyle = '#a3a3a3';
  ctx.textAlign = 'right';
  ctx.fillText(project.year, width - 56, 62);

  // Hairline divider
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 86);
  ctx.lineTo(width - 56, 86);
  ctx.stroke();

  // Title & subtitle
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 50px "Montserrat", system-ui, sans-serif';
  const titleText = project.title.length > 26 ? `${project.title.slice(0, 25)}…` : project.title;
  ctx.fillText(titleText, 56, 152);

  ctx.fillStyle = '#a3a3a3';
  ctx.font = '500 24px "Montserrat", system-ui, sans-serif';
  ctx.fillText(project.subtitle, 56, 198);

  // Architecture schematic
  drawSchematic(ctx, project.architectureLayer);

  // Bottom stack chips
  let chipX = 56;
  const chipY = 528;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  for (const tech of project.techStack.slice(0, 6)) {
    const textW = ctx.measureText(tech).width;
    const boxW = textW + 30;
    if (chipX + boxW > width - 56) break;
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(chipX, chipY, boxW, 42);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(chipX, chipY, boxW, 42);
    ctx.fillStyle = '#f5f5f5';
    ctx.textBaseline = 'middle';
    ctx.fillText(tech, chipX + 15, chipY + 21);
    chipX += boxW + 12;
  }

  // Faint footer cue
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#525252';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('CLICK SLAB TO CYCLE PROJECT', width - 56, height - 22);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
