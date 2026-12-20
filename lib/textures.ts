import * as THREE from 'three';

/** Deterministic PRNG so the grain looks the same on every load. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type WoodOptions = {
  size?: number;
  base: string;
  dark: string;
  light: string;
  lines?: number;
  waviness?: number;
  seed?: number;
  /** Flame / figure bands across the grain (maple). */
  figure?: number;
};

/**
 * Paints flowing wood grain onto a canvas. Grain runs along +V (the guitar's
 * length). The texture is near-neutral so the lacquer colour of each finish can
 * be applied via material.color.
 */
export function createWoodTexture({
  size = 1024,
  base,
  dark,
  light,
  lines = 140,
  waviness = 1,
  seed = 7,
  figure = 0,
}: WoodOptions): THREE.CanvasTexture {
  const rand = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Broad tonal variation.
  for (let i = 0; i < 8; i++) {
    const x = rand() * size;
    const g = ctx.createLinearGradient(x - size * 0.25, 0, x + size * 0.25, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, rand() > 0.5 ? hexA(light, 0.25) : hexA(dark, 0.18));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Grain lines: long vertical strokes with low-frequency sideways drift.
  for (let i = 0; i < lines; i++) {
    const x0 = rand() * size;
    const amp = (6 + rand() * 22) * waviness;
    const freq = 0.002 + rand() * 0.004;
    const phase = rand() * Math.PI * 2;
    const width = 0.6 + rand() * 2.6;
    ctx.strokeStyle = hexA(rand() > 0.25 ? dark : light, 0.12 + rand() * 0.35);
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let y = -10; y <= size + 10; y += 8) {
      const x = x0 + Math.sin(y * freq + phase) * amp + Math.sin(y * freq * 3.1 + phase * 2) * amp * 0.25;
      if (y === -10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Pores / fine speckle.
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 14;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);

  // Optional flame figure: soft horizontal shimmer bands across the grain.
  if (figure > 0) {
    for (let y = 0; y < size; y += 6 + rand() * 10) {
      const g = ctx.createLinearGradient(0, y, 0, y + 10);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, `rgba(255,240,220,${0.05 * figure + rand() * 0.07 * figure})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, size, 10);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function hexA(hex: string, a: number) {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a.toFixed(3)})`;
}

/** Soft round sprite used by the particle system. */
export function createSoftDotTexture(size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft, cloudy alpha texture for drifting haze layers. */
export function createHazeTexture(width = 512, height = 256, seed = 21) {
  const rand = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < 70; i++) {
    const x = rand() * width;
    const y = height * (0.25 + rand() * 0.6);
    const r = 40 + rand() * 140;
    const a = 0.05 + rand() * 0.08;
    // Draw each blob three times (wrapped) so the texture tiles horizontally.
    for (const dx of [-width, 0, width]) {
      const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, r);
      g.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x + dx, y, r * 1.8, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Vertical envelope: fully transparent at top and bottom edges.
  ctx.globalCompositeOperation = 'destination-in';
  const env = ctx.createLinearGradient(0, 0, 0, height);
  env.addColorStop(0, 'rgba(0,0,0,0)');
  env.addColorStop(0.35, 'rgba(0,0,0,1)');
  env.addColorStop(0.7, 'rgba(0,0,0,1)');
  env.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = env;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
