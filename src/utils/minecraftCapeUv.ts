/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import JSZip from 'jszip';

export interface CapeRegionGuide {
  id: string;
  name: string;
  shortLabel: string;
  bounds: { x: number; y: number; w: number; h: number };
  color: string;
  description: string;
}

/**
 * Official 64x32 Minecraft Cape & Elytra UV Guide Boundaries.
 * Cape Cuboid: Width 10, Height 16, Depth 1.
 * Elytra Wing: Width 10, Height 20, Depth 2.
 */
export const CAPE_REGIONS: CapeRegionGuide[] = [
  // Cape Sections (Left half)
  {
    id: 'cape-back',
    name: 'Cape Back (Primary Visible Panel)',
    shortLabel: 'Cape Back (10×16)',
    bounds: { x: 1, y: 1, w: 10, h: 16 },
    color: '#a78bfa', // Violet
    description: 'The main visible back of the cape seen when walking or standing.',
  },
  {
    id: 'cape-front',
    name: 'Cape Front (Inner Lining)',
    shortLabel: 'Cape Front (10×16)',
    bounds: { x: 12, y: 1, w: 10, h: 16 },
    color: '#22d3ee', // Cyan
    description: 'The inside lining facing the player’s torso.',
  },
  {
    id: 'cape-top',
    name: 'Cape Top Edge',
    shortLabel: 'Top (10×1)',
    bounds: { x: 1, y: 0, w: 10, h: 1 },
    color: '#fbbf24', // Amber
    description: 'Top edge across shoulders.',
  },
  {
    id: 'cape-bottom',
    name: 'Cape Bottom Edge',
    shortLabel: 'Bottom (10×1)',
    bounds: { x: 11, y: 0, w: 10, h: 1 },
    color: '#fbbf24',
    description: 'Bottom trim edge.',
  },
  {
    id: 'cape-right',
    name: 'Cape Right Edge',
    shortLabel: 'R Edge (1×16)',
    bounds: { x: 0, y: 1, w: 1, h: 16 },
    color: '#f59e0b',
    description: 'Outer right edge seam.',
  },
  {
    id: 'cape-left',
    name: 'Cape Left Edge',
    shortLabel: 'L Edge (1×16)',
    bounds: { x: 11, y: 1, w: 1, h: 16 },
    color: '#f59e0b',
    description: 'Outer left edge seam.',
  },

  // Elytra Sections (Right half)
  {
    id: 'elytra-outside',
    name: 'Elytra Wing Outside (Top Surface in Flight)',
    shortLabel: 'Elytra Wing Out (10×20)',
    bounds: { x: 36, y: 2, w: 10, h: 20 },
    color: '#34d399', // Emerald
    description: 'The upper aerodynamic surface seen while gliding.',
  },
  {
    id: 'elytra-inside',
    name: 'Elytra Wing Underside (Bottom Surface)',
    shortLabel: 'Elytra Underside (10×20)',
    bounds: { x: 48, y: 2, w: 10, h: 20 },
    color: '#818cf8', // Indigo
    description: 'The underside surface facing down in flight.',
  },
  {
    id: 'elytra-top-edge',
    name: 'Elytra Top Edge',
    shortLabel: 'Elytra Top (10×2)',
    bounds: { x: 36, y: 0, w: 10, h: 2 },
    color: '#f472b6', // Pink
    description: 'Upper wing bone edge.',
  },
  {
    id: 'elytra-bottom-edge',
    name: 'Elytra Bottom Edge',
    shortLabel: 'Elytra Bottom (10×2)',
    bounds: { x: 46, y: 0, w: 10, h: 2 },
    color: '#f472b6',
    description: 'Wing tip edge.',
  },
  {
    id: 'elytra-outer-edge',
    name: 'Elytra Outer Edge',
    shortLabel: 'Elytra Out Edge (2×20)',
    bounds: { x: 34, y: 2, w: 2, h: 20 },
    color: '#f472b6',
    description: 'Leading edge wing spar.',
  },
  {
    id: 'elytra-inner-edge',
    name: 'Elytra Inner Edge',
    shortLabel: 'Elytra In Edge (2×20)',
    bounds: { x: 46, y: 2, w: 2, h: 20 },
    color: '#f472b6',
    description: 'Trailing edge seam.',
  },
];

export const CAPE_PALETTE_PRESETS: string[] = [
  '#0f172a', '#1e293b', '#475569', '#94a3b8', '#ffffff',
  '#dc2626', '#ea580c', '#d97706', '#ca8a04', '#16a34a',
  '#059669', '#0891b2', '#2563eb', '#4f46e5', '#7c3aed',
  '#9333ea', '#c026d3', '#db2777', '#78350f', '#3b2416',
];

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
    255,
  ];
}

export function rgbaToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function setCapePixel(
  buf: Uint8ClampedArray,
  x: number,
  y: number,
  rgba: [number, number, number, number]
) {
  if (x < 0 || x >= 64 || y < 0 || y >= 32) return;
  const idx = (y * 64 + x) * 4;
  buf[idx] = rgba[0];
  buf[idx + 1] = rgba[1];
  buf[idx + 2] = rgba[2];
  buf[idx + 3] = rgba[3];
}

export function getCapePixel(
  buf: Uint8ClampedArray,
  x: number,
  y: number
): [number, number, number, number] {
  if (x < 0 || x >= 64 || y < 0 || y >= 32) return [0, 0, 0, 0];
  const idx = (y * 64 + x) * 4;
  return [buf[idx], buf[idx + 1], buf[idx + 2], buf[idx + 3]];
}

export function fillCapeRect(
  buf: Uint8ClampedArray,
  x: number,
  y: number,
  w: number,
  h: number,
  hex: string
) {
  const rgba = hexToRgba(hex);
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      setCapePixel(buf, px, py, rgba);
    }
  }
}

/**
 * Creates a starter 64x32 cape with a classic Founders/Creeper motif
 * that properly fills both Cape (left) and Elytra (right) UV regions.
 */
export function createStarterCapeBuffer(): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(64 * 32 * 4);

  // Cape Base (Deep Cobalt Blue #1e3a8a with Navy Border #0f172a)
  fillCapeRect(buf, 0, 0, 22, 17, '#0f172a');
  fillCapeRect(buf, 1, 1, 10, 16, '#1e3a8a');  // Cape back
  fillCapeRect(buf, 12, 1, 10, 16, '#172554'); // Cape front lining

  // Creeper emblem on Cape Back (x: 1..10, y: 1..16)
  // Gold Creeper face at x=3..8, y=4..10
  fillCapeRect(buf, 3, 4, 6, 6, '#eab308');
  // Eyes
  fillCapeRect(buf, 4, 5, 1, 2, '#0f172a');
  fillCapeRect(buf, 7, 5, 1, 2, '#0f172a');
  // Nose & mouth
  fillCapeRect(buf, 5, 6, 2, 3, '#0f172a');
  fillCapeRect(buf, 4, 8, 1, 2, '#0f172a');
  fillCapeRect(buf, 7, 8, 1, 2, '#0f172a');

  // Bottom gold trim
  fillCapeRect(buf, 1, 15, 10, 2, '#ca8a04');

  // Elytra Base (matching dark cobalt theme with gold feather spine)
  fillCapeRect(buf, 34, 0, 24, 22, '#0f172a');
  fillCapeRect(buf, 36, 2, 10, 20, '#1e3a8a'); // Outside wing
  fillCapeRect(buf, 48, 2, 10, 20, '#172554'); // Inside wing
  // Elytra gold wing feather streaks
  fillCapeRect(buf, 38, 5, 2, 12, '#eab308');
  fillCapeRect(buf, 40, 8, 4, 2, '#ca8a04');
  fillCapeRect(buf, 37, 18, 8, 2, '#ca8a04');

  return buf;
}

/**
 * Copies the 10x16 Cape Back design onto the 10x20 Elytra Wing Outside
 * with vertical proportional scaling and complementary edge padding.
 */
export function syncCapeToElytra(buf: Uint8ClampedArray) {
  // Cape back is at x=1..10 (w=10), y=1..16 (h=16)
  // Elytra outside is at x=36..45 (w=10), y=2..21 (h=20)
  for (let ey = 0; ey < 20; ey++) {
    // Map ey (0..19) -> cy (0..15)
    const cy = Math.min(15, Math.floor((ey / 20) * 16));
    for (let x = 0; x < 10; x++) {
      const srcPx = getCapePixel(buf, 1 + x, 1 + cy);
      setCapePixel(buf, 36 + x, 2 + ey, srcPx); // Elytra outside
      // Dim slightly for underside
      const dim: [number, number, number, number] = [
        Math.round(srcPx[0] * 0.82),
        Math.round(srcPx[1] * 0.82),
        Math.round(srcPx[2] * 0.82),
        srcPx[3],
      ];
      setCapePixel(buf, 48 + x, 2 + ey, dim); // Elytra underside
    }
  }

  // Sync edge borders
  const topColor = getCapePixel(buf, 1, 0);
  fillCapeRect(buf, 36, 0, 10, 2, rgbaToHex(topColor[0], topColor[1], topColor[2]));
  const botColor = getCapePixel(buf, 11, 0);
  fillCapeRect(buf, 46, 0, 10, 2, rgbaToHex(botColor[0], botColor[1], botColor[2]));
  const sideColor = getCapePixel(buf, 0, 1);
  fillCapeRect(buf, 34, 2, 2, 20, rgbaToHex(sideColor[0], sideColor[1], sideColor[2]));
  fillCapeRect(buf, 46, 2, 2, 20, rgbaToHex(sideColor[0], sideColor[1], sideColor[2]));
}

/**
 * Fits an uploaded image onto the 10x16 Cape Back panel
 * with optional auto-sync to Elytra.
 */
export function fitImageToCapeBack(
  buf: Uint8ClampedArray,
  sourceImg: HTMLCanvasElement | HTMLImageElement,
  alsoSyncElytra = true
) {
  const c = document.createElement('canvas');
  c.width = 10;
  c.height = 16;
  const ctx = c.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sourceImg, 0, 0, 10, 16);
  const imgData = ctx.getImageData(0, 0, 10, 16).data;

  // Set cape back (1, 1, 10x16)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 10; x++) {
      const idx = (y * 10 + x) * 4;
      setCapePixel(buf, 1 + x, 1 + y, [
        imgData[idx],
        imgData[idx + 1],
        imgData[idx + 2],
        imgData[idx + 3] === 0 ? 0 : 255,
      ]);
    }
  }

  // Derive edge seams from outer pixels
  const topRgb = getCapePixel(buf, 5, 1);
  fillCapeRect(buf, 1, 0, 10, 1, rgbaToHex(topRgb[0], topRgb[1], topRgb[2]));
  const botRgb = getCapePixel(buf, 5, 16);
  fillCapeRect(buf, 11, 0, 10, 1, rgbaToHex(botRgb[0], botRgb[1], botRgb[2]));
  const lRgb = getCapePixel(buf, 1, 8);
  fillCapeRect(buf, 0, 1, 1, 16, rgbaToHex(lRgb[0], lRgb[1], lRgb[2]));
  const rRgb = getCapePixel(buf, 10, 8);
  fillCapeRect(buf, 11, 1, 1, 16, rgbaToHex(rRgb[0], rRgb[1], rRgb[2]));

  // Auto-fill inner front lining with darker complement
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 10; x++) {
      const bp = getCapePixel(buf, 1 + x, 1 + y);
      setCapePixel(buf, 12 + x, 1 + y, [
        Math.round(bp[0] * 0.65),
        Math.round(bp[1] * 0.65),
        Math.round(bp[2] * 0.65),
        bp[3],
      ]);
    }
  }

  if (alsoSyncElytra) {
    syncCapeToElytra(buf);
  }
}

/**
 * Exports the 64x32 cape buffer to a standard PNG Blob.
 */
export function exportCapeBufferToPngBlob(buf: Uint8ClampedArray): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('2D canvas context unavailable'));
      return;
    }
    const imgData = new ImageData(new Uint8ClampedArray(buf), 64, 32);
    ctx.putImageData(imgData, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode 64x32 PNG'));
    }, 'image/png');
  });
}

function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Builds an official Bedrock .mcpack skin pack containing the cape design.
 * Pack imports directly into Minecraft Bedrock Edition Dressing Room on Windows, iOS, and Android.
 */
export async function createBedrockCapeMcPack(
  capeBuf: Uint8ClampedArray,
  packName = 'Custom Cape Pack'
): Promise<Blob> {
  const zip = new JSZip();

  const headerUuid = generateUuid();
  const moduleUuid = generateUuid();

  const manifest = {
    format_version: 1,
    header: {
      name: packName,
      description: 'Custom cape created with GamingToolsHub Minecraft Cape & Elytra Designer',
      version: [1, 0, 0],
      uuid: headerUuid,
    },
    modules: [
      {
        type: 'skin_pack',
        version: [1, 0, 0],
        uuid: moduleUuid,
      },
    ],
  };

  const skinsJson = {
    skins: [
      {
        localization_name: 'CustomCapeExplorer',
        geometry: 'geometry.humanoid.custom',
        texture: 'skin.png',
        cape: 'cape.png',
        type: 'free',
      },
    ],
    serialize_name: 'CustomCapePack',
    localization_name: 'CustomCapePack',
  };

  const enLang = `skinpack.CustomCapePack=${packName}
skin.CustomCapePack.CustomCapeExplorer=Cape Explorer
`;

  // Encode 64x32 cape.png
  const capeBlob = await exportCapeBufferToPngBlob(capeBuf);
  const capeArrayBuffer = await capeBlob.arrayBuffer();

  // Create standard 64x64 skin.png (clean explorer base skin)
  const skinCanvas = document.createElement('canvas');
  skinCanvas.width = 64;
  skinCanvas.height = 64;
  const sctx = skinCanvas.getContext('2d');
  if (sctx) {
    // Head
    sctx.fillStyle = '#451a03';
    sctx.fillRect(8, 0, 8, 8); // Top hair
    sctx.fillStyle = '#f0be96';
    sctx.fillRect(8, 8, 8, 8); // Face
    sctx.fillStyle = '#2563eb';
    sctx.fillRect(9, 12, 2, 1);
    sctx.fillRect(13, 12, 2, 1); // Eyes
    // Torso (Cobalt tunic)
    sctx.fillStyle = '#1e3a8a';
    sctx.fillRect(20, 20, 8, 12);
    // Arms
    sctx.fillStyle = '#1e40af';
    sctx.fillRect(44, 20, 4, 12);
    sctx.fillRect(36, 52, 4, 12);
    // Legs
    sctx.fillStyle = '#0f172a';
    sctx.fillRect(4, 20, 4, 12);
    sctx.fillRect(20, 52, 4, 12);
  }
  const skinBlob: Blob = await new Promise((res) => skinCanvas.toBlob((b) => res(b!), 'image/png'));
  const skinArrayBuffer = await skinBlob.arrayBuffer();

  // Pack icon (128x128 preview with cape crest)
  const iconCanvas = document.createElement('canvas');
  iconCanvas.width = 128;
  iconCanvas.height = 128;
  const ictx = iconCanvas.getContext('2d');
  if (ictx) {
    const bg = ictx.createLinearGradient(0, 0, 128, 128);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(1, '#090913');
    ictx.fillStyle = bg;
    ictx.fillRect(0, 0, 128, 128);

    // Draw scaled cape in center
    const capeImg = document.createElement('canvas');
    capeImg.width = 64;
    capeImg.height = 32;
    const cctx = capeImg.getContext('2d');
    if (cctx) {
      const dt = cctx.createImageData(64, 32);
      dt.data.set(capeBuf);
      cctx.putImageData(dt, 0, 0);
      ictx.imageSmoothingEnabled = false;
      // Draw cape back panel (1, 1, 10x16) enlarged in center
      ictx.drawImage(capeImg, 1, 1, 10, 16, 34, 14, 60, 96);
      ictx.strokeStyle = '#a78bfa';
      ictx.lineWidth = 2;
      ictx.strokeRect(33, 13, 62, 98);
    }
  }
  const iconBlob: Blob = await new Promise((res) => iconCanvas.toBlob((b) => res(b!), 'image/png'));
  const iconArrayBuffer = await iconBlob.arrayBuffer();

  zip.file('manifest.json', JSON.stringify(manifest, null, 2));
  zip.file('skins.json', JSON.stringify(skinsJson, null, 2));
  zip.file('texts/en_US.lang', enLang);
  zip.file('cape.png', capeArrayBuffer);
  zip.file('skin.png', skinArrayBuffer);
  zip.file('pack_icon.png', iconArrayBuffer);

  return zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
}
