/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SkinModelType = 'classic' | 'slim';
export type SkinLayerType = 'base' | 'overlay';
export type SkinBodyPartId = 'head' | 'torso' | 'right-arm' | 'left-arm' | 'right-leg' | 'left-leg';
export type SkinFaceName = 'top' | 'bottom' | 'right' | 'front' | 'left' | 'back';

export interface SkinFaceRect {
  face: SkinFaceName;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SkinBoxPart {
  id: SkinBodyPartId;
  name: string;
  shortLabel: string;
  layer: SkinLayerType;
  bounds: { x: number; y: number; w: number; h: number };
  faces: SkinFaceRect[];
  colorClass: string;
  strokeHex: string;
}

function makeCuboidFaces(
  u: number,
  v: number,
  w: number,
  h: number,
  d: number
): SkinFaceRect[] {
  return [
    { face: 'top', label: 'Top', x: u + d, y: v, w, h: d },
    { face: 'bottom', label: 'Bottom', x: u + d + w, y: v, w, h: d },
    { face: 'right', label: 'Right', x: u, y: v + d, w: d, h },
    { face: 'front', label: 'Front', x: u + d, y: v + d, w, h },
    { face: 'left', label: 'Left', x: u + d + w, y: v + d, w: d, h },
    { face: 'back', label: 'Back', x: u + d + w + d, y: v + d, w, h },
  ];
}

export function getSkinRegions(model: SkinModelType): SkinBoxPart[] {
  const armW = model === 'slim' ? 3 : 4;
  const armRowW = armW * 2 + 8; // 2*W + 2*D = 14 (slim) or 16 (classic)

  return [
    // BASE LAYER
    {
      id: 'head',
      name: 'Head',
      shortLabel: 'Head',
      layer: 'base',
      bounds: { x: 0, y: 0, w: 32, h: 16 },
      faces: makeCuboidFaces(0, 0, 8, 8, 8),
      colorClass: 'text-violet-300',
      strokeHex: '#a78bfa',
    },
    {
      id: 'torso',
      name: 'Torso',
      shortLabel: 'Torso',
      layer: 'base',
      bounds: { x: 16, y: 16, w: 24, h: 16 },
      faces: makeCuboidFaces(16, 16, 8, 12, 4),
      colorClass: 'text-cyan-300',
      strokeHex: '#22d3ee',
    },
    {
      id: 'right-arm',
      name: 'Right Arm',
      shortLabel: 'R. Arm',
      layer: 'base',
      bounds: { x: 40, y: 16, w: armRowW, h: 16 },
      faces: makeCuboidFaces(40, 16, armW, 12, 4),
      colorClass: 'text-emerald-300',
      strokeHex: '#34d399',
    },
    {
      id: 'left-arm',
      name: 'Left Arm',
      shortLabel: 'L. Arm',
      layer: 'base',
      bounds: { x: 32, y: 48, w: armRowW, h: 16 },
      faces: makeCuboidFaces(32, 48, armW, 12, 4),
      colorClass: 'text-emerald-300',
      strokeHex: '#34d399',
    },
    {
      id: 'right-leg',
      name: 'Right Leg',
      shortLabel: 'R. Leg',
      layer: 'base',
      bounds: { x: 0, y: 16, w: 16, h: 16 },
      faces: makeCuboidFaces(0, 16, 4, 12, 4),
      colorClass: 'text-amber-300',
      strokeHex: '#fbbf24',
    },
    {
      id: 'left-leg',
      name: 'Left Leg',
      shortLabel: 'L. Leg',
      layer: 'base',
      bounds: { x: 16, y: 48, w: 16, h: 16 },
      faces: makeCuboidFaces(16, 48, 4, 12, 4),
      colorClass: 'text-amber-300',
      strokeHex: '#fbbf24',
    },

    // OVERLAY LAYER
    {
      id: 'head',
      name: 'Hat (Head Overlay)',
      shortLabel: 'Hat',
      layer: 'overlay',
      bounds: { x: 32, y: 0, w: 32, h: 16 },
      faces: makeCuboidFaces(32, 0, 8, 8, 8),
      colorClass: 'text-violet-300',
      strokeHex: '#c4b5fd',
    },
    {
      id: 'torso',
      name: 'Jacket (Torso Overlay)',
      shortLabel: 'Jacket',
      layer: 'overlay',
      bounds: { x: 16, y: 32, w: 24, h: 16 },
      faces: makeCuboidFaces(16, 32, 8, 12, 4),
      colorClass: 'text-cyan-300',
      strokeHex: '#67e8f9',
    },
    {
      id: 'right-arm',
      name: 'Right Sleeve (Overlay)',
      shortLabel: 'R. Sleeve',
      layer: 'overlay',
      bounds: { x: 40, y: 32, w: armRowW, h: 16 },
      faces: makeCuboidFaces(40, 32, armW, 12, 4),
      colorClass: 'text-emerald-300',
      strokeHex: '#6ee7b7',
    },
    {
      id: 'left-arm',
      name: 'Left Sleeve (Overlay)',
      shortLabel: 'L. Sleeve',
      layer: 'overlay',
      bounds: { x: 48, y: 48, w: armRowW, h: 16 },
      faces: makeCuboidFaces(48, 48, armW, 12, 4),
      colorClass: 'text-emerald-300',
      strokeHex: '#6ee7b7',
    },
    {
      id: 'right-leg',
      name: 'Right Pants (Overlay)',
      shortLabel: 'R. Pants',
      layer: 'overlay',
      bounds: { x: 0, y: 32, w: 16, h: 16 },
      faces: makeCuboidFaces(0, 32, 4, 12, 4),
      colorClass: 'text-amber-300',
      strokeHex: '#fcd34d',
    },
    {
      id: 'left-leg',
      name: 'Left Pants (Overlay)',
      shortLabel: 'L. Pants',
      layer: 'overlay',
      bounds: { x: 0, y: 48, w: 16, h: 16 },
      faces: makeCuboidFaces(0, 48, 4, 12, 4),
      colorClass: 'text-amber-300',
      strokeHex: '#fcd34d',
    },
  ];
}

export function findSkinCellAt(
  x: number,
  y: number,
  model: SkinModelType
): { part: SkinBoxPart; face: SkinFaceRect } | null {
  const regions = getSkinRegions(model);
  for (const part of regions) {
    for (const face of part.faces) {
      if (x >= face.x && x < face.x + face.w && y >= face.y && y < face.y + face.h) {
        return { part, face };
      }
    }
  }
  return null;
}

export const BODY_PART_OPTIONS: Array<{ id: 'all' | SkinBodyPartId; label: string }> = [
  { id: 'all', label: 'All Regions (64×64)' },
  { id: 'head', label: 'Head' },
  { id: 'torso', label: 'Torso' },
  { id: 'right-arm', label: 'Right Arm' },
  { id: 'left-arm', label: 'Left Arm' },
  { id: 'right-leg', label: 'Right Leg' },
  { id: 'left-leg', label: 'Left Leg' },
];

export const DEFAULT_SKIN_PALETTE: string[] = [
  '#18181b', '#3f3f46', '#71717a', '#d4d4d8', '#ffffff',
  '#451a03', '#7c2d12', '#b45309', '#e2a773', '#f4c7a1',
  '#991b1b', '#ef4444', '#f97316', '#facc15', '#84cc16',
  '#15803d', '#10b981', '#06b6d4', '#2563eb', '#1e3a8a',
  '#6d28d9', '#8b5cf6', '#c084fc', '#ec4899', '#be185d',
];

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return [r, g, b, 255];
}

export function setPixelRgba(
  buf: Uint8ClampedArray,
  x: number,
  y: number,
  rgba: [number, number, number, number]
) {
  if (x < 0 || x >= 64 || y < 0 || y >= 64) return;
  const idx = (y * 64 + x) * 4;
  buf[idx] = rgba[0];
  buf[idx + 1] = rgba[1];
  buf[idx + 2] = rgba[2];
  buf[idx + 3] = rgba[3];
}

export function getPixelRgba(
  buf: Uint8ClampedArray,
  x: number,
  y: number
): [number, number, number, number] {
  const idx = (y * 64 + x) * 4;
  return [buf[idx], buf[idx + 1], buf[idx + 2], buf[idx + 3]];
}

export function rgbaToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map(n => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0'))
      .join('')
  );
}

function fillRectRgba(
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
      setPixelRgba(buf, px, py, rgba);
    }
  }
}

/**
 * Generates a starter 64x64 Minecraft character skin with clean shading
 * and a subtle Hat/Jacket overlay layer so both layers are easy to test immediately.
 */
export function createStarterSkinBuffer(model: SkinModelType = 'classic'): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(64 * 64 * 4);
  const armW = model === 'slim' ? 3 : 4;

  // Head Base
  fillRectRgba(buf, 8, 0, 8, 8, '#3b2416');   // Top hair
  fillRectRgba(buf, 16, 0, 8, 8, '#dba980');  // Bottom chin
  fillRectRgba(buf, 0, 8, 8, 8, '#3b2416');   // Right side hair
  fillRectRgba(buf, 16, 8, 8, 8, '#3b2416');  // Left side hair
  fillRectRgba(buf, 24, 8, 8, 8, '#321e12');  // Back hair
  fillRectRgba(buf, 8, 8, 8, 8, '#f0be96');   // Face skin
  fillRectRgba(buf, 8, 8, 8, 2, '#3b2416');   // Bangs
  fillRectRgba(buf, 8, 10, 1, 2, '#3b2416');  // Sideburns L
  fillRectRgba(buf, 15, 10, 1, 2, '#3b2416'); // Sideburns R
  // Eyes & smile
  fillRectRgba(buf, 9, 12, 1, 1, '#ffffff');
  fillRectRgba(buf, 10, 12, 1, 1, '#4f46e5');
  fillRectRgba(buf, 13, 12, 1, 1, '#4f46e5');
  fillRectRgba(buf, 14, 12, 1, 1, '#ffffff');
  fillRectRgba(buf, 11, 14, 2, 1, '#b67956');

  // Head Overlay (subtle violet headband + hair tufts)
  fillRectRgba(buf, 40, 9, 8, 1, '#8b5cf6');
  fillRectRgba(buf, 32, 9, 8, 1, '#7c3aed');
  fillRectRgba(buf, 48, 9, 8, 1, '#7c3aed');
  fillRectRgba(buf, 56, 9, 8, 1, '#6d28d9');
  fillRectRgba(buf, 41, 1, 6, 6, '#4c2f1d');

  // Torso Base (teal/violet tunic)
  fillRectRgba(buf, 20, 16, 8, 4, '#2563eb');
  fillRectRgba(buf, 28, 16, 8, 4, '#1e3a8a');
  fillRectRgba(buf, 16, 20, 4, 12, '#1d4ed8');
  fillRectRgba(buf, 20, 20, 8, 12, '#2563eb');
  fillRectRgba(buf, 28, 20, 4, 12, '#1d4ed8');
  fillRectRgba(buf, 32, 20, 8, 12, '#1e40af');
  // Torso chest highlight + belt
  fillRectRgba(buf, 22, 22, 4, 6, '#3b82f6');
  fillRectRgba(buf, 20, 30, 8, 2, '#334155');
  fillRectRgba(buf, 23, 30, 2, 2, '#f59e0b');

  // Torso Overlay (subtle open hoodie/jacket trim)
  fillRectRgba(buf, 20, 36, 2, 10, '#1e293b');
  fillRectRgba(buf, 26, 36, 2, 10, '#1e293b');
  fillRectRgba(buf, 32, 36, 8, 10, '#1e293b');

  // Right Arm & Left Arm (sleeve top + skin forearm)
  const paintArm = (u: number, v: number) => {
    fillRectRgba(buf, u + 4, v, armW, 4, '#2563eb');
    fillRectRgba(buf, u + 4 + armW, v, armW, 4, '#dba980');
    fillRectRgba(buf, u, v + 4, 4, 5, '#1d4ed8');
    fillRectRgba(buf, u + 4, v + 4, armW, 5, '#2563eb');
    fillRectRgba(buf, u + 4 + armW, v + 4, 4, 5, '#1d4ed8');
    fillRectRgba(buf, u + 8 + armW, v + 4, armW, 5, '#1e40af');
    fillRectRgba(buf, u, v + 9, 4, 7, '#e5b38c');
    fillRectRgba(buf, u + 4, v + 9, armW, 7, '#f0be96');
    fillRectRgba(buf, u + 4 + armW, v + 9, 4, 7, '#e5b38c');
    fillRectRgba(buf, u + 8 + armW, v + 9, armW, 7, '#dba980');
  };
  paintArm(40, 16);
  paintArm(32, 48);

  // Right Leg & Left Leg (pants + boots)
  const paintLeg = (u: number, v: number) => {
    fillRectRgba(buf, u + 4, v, 4, 4, '#1e293b');
    fillRectRgba(buf, u + 8, v, 4, 4, '#0f172a');
    fillRectRgba(buf, u, v + 4, 16, 9, '#1e293b');
    fillRectRgba(buf, u + 4, v + 4, 4, 9, '#334155');
    fillRectRgba(buf, u, v + 13, 16, 3, '#0f172a');
    fillRectRgba(buf, u + 4, v + 14, 4, 1, '#475569');
  };
  paintLeg(0, 16);
  paintLeg(16, 48);

  return buf;
}

function flipRectHorizontal(
  src: Uint8ClampedArray,
  srcW: number,
  dst: Uint8ClampedArray,
  sx: number,
  sy: number,
  dx: number,
  dy: number,
  w: number,
  h: number
) {
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const sIdx = ((sy + row) * srcW + (sx + (w - 1 - col))) * 4;
      const dIdx = ((dy + row) * 64 + (dx + col)) * 4;
      dst[dIdx] = src[sIdx];
      dst[dIdx + 1] = src[sIdx + 1];
      dst[dIdx + 2] = src[sIdx + 2];
      dst[dIdx + 3] = src[sIdx + 3];
    }
  }
}

/**
 * Converts a legacy 64x32 Minecraft skin RGBA buffer to the modern 64x64 format
 * by copying the upper 64x32 half and mirroring Right Leg / Right Arm into Left Leg / Left Arm.
 */
export function convertLegacy64x32To64x64(legacyBuf: Uint8ClampedArray): Uint8ClampedArray {
  const out = new Uint8ClampedArray(64 * 64 * 4);
  // Copy top 64x32 verbatim
  out.set(legacyBuf.subarray(0, 64 * 32 * 4), 0);

  // Mirror Right Leg (0, 16) -> Left Leg (16, 48)
  flipRectHorizontal(legacyBuf, 64, out, 4, 16, 20, 48, 4, 4);   // Top
  flipRectHorizontal(legacyBuf, 64, out, 8, 16, 24, 48, 4, 4);   // Bottom
  flipRectHorizontal(legacyBuf, 64, out, 0, 20, 24, 52, 4, 12);  // Right -> Left
  flipRectHorizontal(legacyBuf, 64, out, 4, 20, 20, 52, 4, 12);  // Front
  flipRectHorizontal(legacyBuf, 64, out, 8, 20, 16, 52, 4, 12);  // Left -> Right
  flipRectHorizontal(legacyBuf, 64, out, 12, 20, 28, 52, 4, 12); // Back

  // Mirror Right Arm (40, 16) -> Left Arm (32, 48)
  flipRectHorizontal(legacyBuf, 64, out, 44, 16, 36, 48, 4, 4);  // Top
  flipRectHorizontal(legacyBuf, 64, out, 48, 16, 40, 48, 4, 4);  // Bottom
  flipRectHorizontal(legacyBuf, 64, out, 40, 20, 40, 52, 4, 12); // Right -> Left
  flipRectHorizontal(legacyBuf, 64, out, 44, 20, 36, 52, 4, 12); // Front
  flipRectHorizontal(legacyBuf, 64, out, 48, 20, 32, 52, 4, 12); // Left -> Right
  flipRectHorizontal(legacyBuf, 64, out, 52, 20, 44, 52, 4, 12); // Back

  return out;
}

export function exportSkinBufferToPngBlob(buf: Uint8ClampedArray): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('2D canvas context unavailable'));
      return;
    }
    const imgData = new ImageData(new Uint8ClampedArray(buf), 64, 64);
    ctx.putImageData(imgData, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode PNG'));
    }, 'image/png');
  });
}
