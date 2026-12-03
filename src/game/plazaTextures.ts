/**
 * Procedural pre-baked pixel-art tile patterns for the Praça do Mercado.
 * Keeps crisp pixel edges (imageSmoothingEnabled = false) and zero per-frame allocations.
 */

export interface PlazaPatterns {
  cobblePattern: CanvasPattern | null;
  wallStonePattern: CanvasPattern | null;
  timberPlasterPattern: CanvasPattern | null;
  slateRoofPattern: CanvasPattern | null;
  alleyStepPattern: CanvasPattern | null;
}

function hash2d(x: number, y: number, seed = 4219): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function createCobblestoneTile(): HTMLCanvasElement {
  const w = 144;
  const h = 96;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.imageSmoothingEnabled = false;

  // Dark weathered earthen mortar base
  ctx.fillStyle = '#3f352a';
  ctx.fillRect(0, 0, w, h);

  const rowH = 12;
  const rows = h / rowH;
  const stoneTones = [
    '#9a866b',
    '#8b785f',
    '#a38f74',
    '#827058',
    '#917e65',
    '#7a6852',
    '#9e8b70',
  ];

  for (let r = 0; r < rows; r++) {
    const py = r * rowH;
    const offset = (r % 2) * 9;
    let x = -offset;
    let colIdx = 0;

    while (x < w) {
      const hVal = hash2d(colIdx, r, 701);
      const stoneW = 14 + Math.floor(hVal * 6); // 14..19 px wide bricks
      const drawX = x + 1;
      const drawW = stoneW - 2;
      const drawY = py + 1;
      const drawH = rowH - 2;

      const tone = stoneTones[Math.floor(hash2d(colIdx * 3, r * 5, 88) * stoneTones.length)];
      ctx.fillStyle = tone;
      ctx.fillRect(drawX, drawY, drawW, drawH);

      // Rounded chiseled corner nicks
      ctx.fillStyle = '#3f352a';
      ctx.fillRect(drawX, drawY, 1, 1);
      ctx.fillRect(drawX + drawW - 1, drawY, 1, 1);
      ctx.fillRect(drawX, drawY + drawH - 1, 1, 1);
      ctx.fillRect(drawX + drawW - 1, drawY + drawH - 1, 1, 1);

      // Sun-warmed upper bevel
      ctx.fillStyle = 'rgba(255, 238, 206, 0.16)';
      ctx.fillRect(drawX + 1, drawY, Math.max(1, drawW - 2), 1);
      ctx.fillRect(drawX, drawY + 1, 1, Math.max(1, drawH - 3));

      // Shaded lower stone rim
      ctx.fillStyle = 'rgba(30, 22, 15, 0.34)';
      ctx.fillRect(drawX + 1, drawY + drawH - 1, Math.max(1, drawW - 2), 1);
      ctx.fillRect(drawX + drawW - 1, drawY + 1, 1, Math.max(1, drawH - 2));

      // Micro surface speckles & worn pebbles
      const speck = hash2d(colIdx + 17, r + 31, 313);
      if (speck > 0.45 && drawW > 6) {
        const sx = drawX + 2 + Math.floor(speck * (drawW - 5));
        const sy = drawY + 3 + Math.floor(hash2d(colIdx, r, 99) * (drawH - 5));
        ctx.fillStyle = speck > 0.78 ? 'rgba(255, 240, 210, 0.14)' : 'rgba(42, 32, 22, 0.25)';
        ctx.fillRect(sx, sy, 2, 1);
      }

      // Occasional tiny moss fleck in mortar
      if (hash2d(colIdx, r, 511) > 0.84) {
        ctx.fillStyle = '#4e5d3a';
        ctx.fillRect(drawX + drawW, drawY + 2, 2, 2);
      }

      x += stoneW;
      colIdx++;
    }
  }

  return c;
}

function createWallStoneTile(): HTMLCanvasElement {
  const w = 96;
  const h = 48;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = '#4d443a';
  ctx.fillRect(0, 0, w, h);

  const rowH = 12;
  const tones = ['#948877', '#897d6d', '#9f9382', '#7e7364'];
  for (let r = 0; r < h / rowH; r++) {
    const offset = (r % 2) * 12;
    const brickW = 24;
    for (let bx = -offset; bx < w; bx += brickW) {
      const tone = tones[(r * 3 + Math.abs(bx)) % tones.length];
      ctx.fillStyle = tone;
      ctx.fillRect(bx + 1, r * rowH + 1, brickW - 2, rowH - 2);
      ctx.fillStyle = 'rgba(255, 245, 224, 0.15)';
      ctx.fillRect(bx + 1, r * rowH + 1, brickW - 2, 1);
      ctx.fillStyle = 'rgba(36, 30, 24, 0.3)';
      ctx.fillRect(bx + 1, r * rowH + rowH - 2, brickW - 2, 1);
    }
  }

  return c;
}

function createTimberPlasterTile(): HTMLCanvasElement {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = '#cbbca3';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const n = hash2d(x, y, 607);
      if (n > 0.76) {
        ctx.fillStyle = 'rgba(128, 108, 84, 0.22)';
        ctx.fillRect(x, y, 2, 2);
      } else if (n < 0.14) {
        ctx.fillStyle = 'rgba(245, 236, 218, 0.28)';
        ctx.fillRect(x, y, 2, 1);
      }
    }
  }

  return c;
}

function createSlateRoofTile(): HTMLCanvasElement {
  const w = 48;
  const h = 32;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = '#252d36';
  ctx.fillRect(0, 0, w, h);

  const rowH = 8;
  const shW = 12;
  const tones = ['#313c47', '#2b3540', '#384452', '#262f3a'];

  for (let r = 0; r < h / rowH; r++) {
    const off = (r % 2) * 6;
    for (let sx = -off; sx < w; sx += shW) {
      ctx.fillStyle = tones[(r * 5 + Math.abs(sx)) % tones.length];
      ctx.fillRect(sx + 1, r * rowH + 1, shW - 2, rowH - 2);
      ctx.fillStyle = 'rgba(164, 186, 210, 0.1)';
      ctx.fillRect(sx + 1, r * rowH + 1, shW - 2, 1);
      ctx.fillStyle = '#192028';
      ctx.fillRect(sx + 1, r * rowH + rowH - 1, shW - 2, 1);
    }
  }

  return c;
}

function createAlleyStepTile(): HTMLCanvasElement {
  const w = 64;
  const h = 32;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = '#2b2622';
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 8) {
    ctx.fillStyle = '#5b5146';
    ctx.fillRect(0, y, w, 6);
    ctx.fillStyle = 'rgba(220, 204, 178, 0.14)';
    ctx.fillRect(0, y, w, 1);
    ctx.fillStyle = '#1f1b18';
    ctx.fillRect(0, y + 6, w, 2);
    // Stone joints on each step
    for (let x = (y * 2) % 16; x < w; x += 16) {
      ctx.fillRect(x, y, 1, 6);
    }
  }

  return c;
}

let cachedPlazaPatterns: PlazaPatterns | null = null;

export function getPlazaPatterns(ctx: CanvasRenderingContext2D): PlazaPatterns {
  if (cachedPlazaPatterns) return cachedPlazaPatterns;
  cachedPlazaPatterns = {
    cobblePattern: ctx.createPattern(createCobblestoneTile(), 'repeat'),
    wallStonePattern: ctx.createPattern(createWallStoneTile(), 'repeat'),
    timberPlasterPattern: ctx.createPattern(createTimberPlasterTile(), 'repeat'),
    slateRoofPattern: ctx.createPattern(createSlateRoofTile(), 'repeat'),
    alleyStepPattern: ctx.createPattern(createAlleyStepTile(), 'repeat'),
  };
  return cachedPlazaPatterns;
}
