/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SkinModelType } from './minecraftSkinUv';

export type SkinConvertMode = 'full' | 'head';
export type FullMappingStrategy = 'avatar' | 'direct';
export type BodyOutfitStyle = 'casual' | 'formal' | 'tunic' | 'solid';

export interface SkinConvertOptions {
  mode: SkinConvertMode;
  model: SkinModelType;
  fullStrategy: FullMappingStrategy;
  plainBodyColor: string; // hex string, e.g. '#2563eb'
  outfitStyle: BodyOutfitStyle;
  brightness: number; // -50 to 50
  contrast: number; // -50 to 50
  saturation: number; // 0 to 200
  dithering: boolean;
  generateOverlayHair: boolean;
}

export const DEFAULT_CONVERT_OPTIONS: SkinConvertOptions = {
  mode: 'full',
  model: 'classic',
  fullStrategy: 'avatar',
  plainBodyColor: '#2563eb',
  outfitStyle: 'casual',
  brightness: 0,
  contrast: 0,
  saturation: 100,
  dithering: false,
  generateOverlayHair: true,
};

export const OUTFIT_COLOR_PRESETS = [
  { label: 'Royal Blue', hex: '#2563eb' },
  { label: 'Stealth Black', hex: '#18181b' },
  { label: 'Emerald Tunic', hex: '#059669' },
  { label: 'Crimson Hoodie', hex: '#dc2626' },
  { label: 'Cyber Violet', hex: '#7c3aed' },
  { label: 'Khaki Explorer', hex: '#b45309' },
  { label: 'Slate Gray', hex: '#475569' },
  { label: 'Clean White', hex: '#e2e8f0' },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function adjustColor(
  r: number,
  g: number,
  b: number,
  brightness: number,
  contrast: number,
  saturation: number
): [number, number, number] {
  // Brightness: -50..50 -> -128..128
  let nr = r + brightness * 2.55;
  let ng = g + brightness * 2.55;
  let nb = b + brightness * 2.55;

  // Contrast: -50..50 -> factor 0.5..2.0
  const cFactor = Math.max(0.2, (contrast + 100) / 100);
  nr = (nr - 128) * cFactor + 128;
  ng = (ng - 128) * cFactor + 128;
  nb = (nb - 128) * cFactor + 128;

  // Saturation: 0..200 -> 0.0..2.0
  const sFactor = saturation / 100;
  const gray = 0.299 * nr + 0.587 * ng + 0.114 * nb;
  nr = gray + (nr - gray) * sFactor;
  ng = gray + (ng - gray) * sFactor;
  nb = gray + (nb - gray) * sFactor;

  return [
    Math.max(0, Math.min(255, Math.round(nr))),
    Math.max(0, Math.min(255, Math.round(ng))),
    Math.max(0, Math.min(255, Math.round(nb))),
  ];
}

/**
 * Area-averages pixel colors from a normalized source rectangle [u0, v0, u1, v1]
 */
function sampleSourceRect(
  srcData: ImageData,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  mirrorX = false
): [number, number, number] {
  const { width: sw, height: sh, data } = srcData;
  const minX = Math.max(0, Math.min(sw - 1, Math.floor(Math.min(u0, u1) * sw)));
  const maxX = Math.max(0, Math.min(sw - 1, Math.ceil(Math.max(u0, u1) * sw)));
  const minY = Math.max(0, Math.min(sh - 1, Math.floor(Math.min(v0, v1) * sh)));
  const maxY = Math.max(0, Math.min(sh - 1, Math.ceil(Math.max(v0, v1) * sh)));

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const idx = (y * sw + x) * 4;
      const alpha = data[idx + 3] / 255;
      if (alpha > 0.05) {
        // composite over neutral light gray for transparent PNGs
        rSum += data[idx] * alpha + 240 * (1 - alpha);
        gSum += data[idx + 1] * alpha + 240 * (1 - alpha);
        bSum += data[idx + 2] * alpha + 240 * (1 - alpha);
        count++;
      }
    }
  }

  if (count === 0) return [180, 180, 180];
  return [Math.round(rSum / count), Math.round(gSum / count), Math.round(bSum / count)];
}

function setPixel(
  buf: Uint8ClampedArray,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a = 255
) {
  if (x < 0 || x >= 64 || y < 0 || y >= 64) return;
  const idx = (y * 64 + x) * 4;
  buf[idx] = r;
  buf[idx + 1] = g;
  buf[idx + 2] = b;
  buf[idx + 3] = a;
}

function mapFaceArea(
  buf: Uint8ClampedArray,
  srcData: ImageData,
  destX: number,
  destY: number,
  destW: number,
  destH: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  opts: SkinConvertOptions,
  mirrorX = false
) {
  for (let dy = 0; dy < destH; dy++) {
    const vStep0 = v0 + (dy / destH) * (v1 - v0);
    const vStep1 = v0 + ((dy + 1) / destH) * (v1 - v0);

    for (let dx = 0; dx < destW; dx++) {
      const effDx = mirrorX ? destW - 1 - dx : dx;
      const uStep0 = u0 + (effDx / destW) * (u1 - u0);
      const uStep1 = u0 + ((effDx + 1) / destW) * (u1 - u0);

      const [r, g, b] = sampleSourceRect(srcData, uStep0, vStep0, uStep1, vStep1);
      const [ar, ag, ab] = adjustColor(r, g, b, opts.brightness, opts.contrast, opts.saturation);
      setPixel(buf, destX + dx, destY + dy, ar, ag, ab, 255);
    }
  }
}

function fillSolidRect(
  buf: Uint8ClampedArray,
  x: number,
  y: number,
  w: number,
  h: number,
  rgb: [number, number, number],
  shadeFactor = 1.0
) {
  const r = Math.max(0, Math.min(255, Math.round(rgb[0] * shadeFactor)));
  const g = Math.max(0, Math.min(255, Math.round(rgb[1] * shadeFactor)));
  const b = Math.max(0, Math.min(255, Math.round(rgb[2] * shadeFactor)));

  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      setPixel(buf, px, py, r, g, b, 255);
    }
  }
}

export function convertImageToSkinBuffer(
  sourceCanvas: HTMLCanvasElement,
  options: SkinConvertOptions
): Uint8ClampedArray {
  const skinBuf = new Uint8ClampedArray(64 * 64 * 4);
  const ctx = sourceCanvas.getContext('2d');
  if (!ctx || sourceCanvas.width === 0 || sourceCanvas.height === 0) {
    return skinBuf;
  }

  const srcData = ctx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
  const armW = options.model === 'slim' ? 3 : 4;
  const isHeadOnly = options.mode === 'head';

  if (isHeadOnly) {
    // --- MODE: HEAD ONLY ---
    // Map uploaded photo to head faces
    // Front face (8, 8, 8x8)
    mapFaceArea(skinBuf, srcData, 8, 8, 8, 8, 0.2, 0.2, 0.8, 0.8, options);
    // Top face (8, 0, 8x8) - hair
    mapFaceArea(skinBuf, srcData, 8, 0, 8, 8, 0.2, 0.0, 0.8, 0.25, options);
    // Right face (0, 8, 8x8) - right cheek/ear
    mapFaceArea(skinBuf, srcData, 0, 8, 8, 8, 0.0, 0.2, 0.25, 0.8, options);
    // Left face (16, 8, 8x8) - left cheek/ear
    mapFaceArea(skinBuf, srcData, 16, 8, 8, 8, 0.75, 0.2, 1.0, 0.8, options);
    // Back face (24, 8, 8x8) - back of head hair
    mapFaceArea(skinBuf, srcData, 24, 8, 8, 8, 0.2, 0.0, 0.8, 0.25, options, true);
    // Bottom face (16, 0, 8x8) - chin/neck
    mapFaceArea(skinBuf, srcData, 16, 0, 8, 8, 0.3, 0.75, 0.7, 0.95, options);

    // Body Outfit rendering using selected plainBodyColor
    const bodyRgb = hexToRgb(options.plainBodyColor);
    const darkShade = 0.82;
    const lightShade = 1.12;

    // Sample average skin tone from chin for neck & hands
    const skinRgb = sampleSourceRect(srcData, 0.35, 0.75, 0.65, 0.85);

    // Torso Base (16, 16..40, 32)
    fillSolidRect(skinBuf, 20, 16, 8, 4, bodyRgb, lightShade); // Top shoulders
    fillSolidRect(skinBuf, 28, 16, 8, 4, bodyRgb, darkShade);  // Bottom waist
    fillSolidRect(skinBuf, 16, 20, 4, 12, bodyRgb, darkShade); // Right side
    fillSolidRect(skinBuf, 20, 20, 8, 12, bodyRgb, 1.0);       // Front chest
    fillSolidRect(skinBuf, 28, 20, 4, 12, bodyRgb, darkShade); // Left side
    fillSolidRect(skinBuf, 32, 20, 8, 12, bodyRgb, darkShade); // Back torso

    // Neckline collar & belt details
    if (options.outfitStyle !== 'solid') {
      fillSolidRect(skinBuf, 23, 20, 2, 2, skinRgb, 1.0); // Neck cutout
      fillSolidRect(skinBuf, 20, 30, 8, 2, [36, 41, 47], 1.0); // Belt
      fillSolidRect(skinBuf, 23, 30, 2, 2, [234, 179, 8], 1.0); // Belt buckle
    }

    // Arms
    const paintArm = (u: number, v: number) => {
      fillSolidRect(skinBuf, u + 4, v, armW, 4, bodyRgb, lightShade);
      fillSolidRect(skinBuf, u + 4 + armW, v, armW, 4, skinRgb, 0.9);
      fillSolidRect(skinBuf, u, v + 4, 4, 8, bodyRgb, darkShade);
      fillSolidRect(skinBuf, u + 4, v + 4, armW, 8, bodyRgb, 1.0);
      fillSolidRect(skinBuf, u + 4 + armW, v + 4, 4, 8, bodyRgb, darkShade);
      fillSolidRect(skinBuf, u + 8 + armW, v + 4, armW, 8, bodyRgb, darkShade);
      // Forearm & Hands (skin tone)
      fillSolidRect(skinBuf, u, v + 12, 4, 4, skinRgb, darkShade);
      fillSolidRect(skinBuf, u + 4, v + 12, armW, 4, skinRgb, 1.0);
      fillSolidRect(skinBuf, u + 4 + armW, v + 12, 4, 4, skinRgb, darkShade);
      fillSolidRect(skinBuf, u + 8 + armW, v + 12, armW, 4, skinRgb, darkShade);
    };
    paintArm(40, 16); // Right Arm
    paintArm(32, 48); // Left Arm

    // Legs (dark trousers + boots)
    const pantRgb: [number, number, number] = [
      Math.max(15, Math.round(bodyRgb[0] * 0.45)),
      Math.max(15, Math.round(bodyRgb[1] * 0.45)),
      Math.max(20, Math.round(bodyRgb[2] * 0.45)),
    ];
    const bootRgb: [number, number, number] = [24, 24, 27];

    const paintLeg = (u: number, v: number) => {
      fillSolidRect(skinBuf, u + 4, v, 4, 4, pantRgb, 1.0);
      fillSolidRect(skinBuf, u + 8, v, 4, 4, bootRgb, 1.0);
      fillSolidRect(skinBuf, u, v + 4, 16, 9, pantRgb, 1.0);
      fillSolidRect(skinBuf, u + 4, v + 4, 4, 9, pantRgb, 1.15);
      fillSolidRect(skinBuf, u, v + 13, 16, 3, bootRgb, 1.0);
    };
    paintLeg(0, 16);  // Right Leg
    paintLeg(16, 48); // Left Leg
  } else {
    // --- MODE: FULL CHARACTER ---
    if (options.fullStrategy === 'direct') {
      // Direct 64x64 canvas resize
      mapFaceArea(skinBuf, srcData, 0, 0, 64, 64, 0, 0, 1, 1, options);
    } else {
      // Intelligent Character Avatar Projection
      // Head (Y: 0.00..0.25)
      mapFaceArea(skinBuf, srcData, 8, 8, 8, 8, 0.25, 0.03, 0.75, 0.25, options); // Front
      mapFaceArea(skinBuf, srcData, 8, 0, 8, 8, 0.25, 0.0, 0.75, 0.08, options);  // Top
      mapFaceArea(skinBuf, srcData, 16, 0, 8, 8, 0.35, 0.22, 0.65, 0.28, options); // Bottom chin
      mapFaceArea(skinBuf, srcData, 0, 8, 8, 8, 0.08, 0.03, 0.28, 0.25, options);  // Right
      mapFaceArea(skinBuf, srcData, 16, 8, 8, 8, 0.72, 0.03, 0.92, 0.25, options); // Left
      mapFaceArea(skinBuf, srcData, 24, 8, 8, 8, 0.25, 0.02, 0.75, 0.15, options, true); // Back

      // Torso (Y: 0.25..0.60)
      mapFaceArea(skinBuf, srcData, 20, 20, 8, 12, 0.25, 0.25, 0.75, 0.60, options); // Front
      mapFaceArea(skinBuf, srcData, 20, 16, 8, 4, 0.25, 0.23, 0.75, 0.27, options);  // Top shoulders
      mapFaceArea(skinBuf, srcData, 28, 16, 8, 4, 0.25, 0.58, 0.75, 0.62, options);  // Bottom waist
      mapFaceArea(skinBuf, srcData, 16, 20, 4, 12, 0.18, 0.25, 0.28, 0.60, options); // Right flank
      mapFaceArea(skinBuf, srcData, 28, 20, 4, 12, 0.72, 0.25, 0.82, 0.60, options); // Left flank
      mapFaceArea(skinBuf, srcData, 32, 20, 8, 12, 0.25, 0.25, 0.75, 0.60, options, true); // Back

      // Right Arm (Left of source image, Y: 0.25..0.60)
      mapFaceArea(skinBuf, srcData, 44, 20, armW, 12, 0.05, 0.25, 0.25, 0.60, options); // Front
      mapFaceArea(skinBuf, srcData, 40, 20, 4, 12, 0.0, 0.25, 0.12, 0.60, options);     // Outer
      mapFaceArea(skinBuf, srcData, 44 + armW, 20, 4, 12, 0.18, 0.25, 0.26, 0.60, options); // Inner
      mapFaceArea(skinBuf, srcData, 48 + armW, 20, armW, 12, 0.05, 0.25, 0.25, 0.60, options, true); // Back
      mapFaceArea(skinBuf, srcData, 44, 16, armW, 4, 0.05, 0.22, 0.25, 0.27, options);  // Top shoulder
      mapFaceArea(skinBuf, srcData, 44 + armW, 16, armW, 4, 0.05, 0.58, 0.25, 0.62, options); // Bottom hand

      // Left Arm (Right of source image, Y: 0.25..0.60)
      mapFaceArea(skinBuf, srcData, 36, 52, armW, 12, 0.75, 0.25, 0.95, 0.60, options); // Front
      mapFaceArea(skinBuf, srcData, 36 + armW, 52, 4, 12, 0.88, 0.25, 1.0, 0.60, options); // Outer
      mapFaceArea(skinBuf, srcData, 32, 52, 4, 12, 0.74, 0.25, 0.82, 0.60, options);   // Inner
      mapFaceArea(skinBuf, srcData, 40 + armW, 52, armW, 12, 0.75, 0.25, 0.95, 0.60, options, true); // Back
      mapFaceArea(skinBuf, srcData, 36, 48, armW, 4, 0.75, 0.22, 0.95, 0.27, options);  // Top shoulder
      mapFaceArea(skinBuf, srcData, 36 + armW, 48, armW, 4, 0.75, 0.58, 0.95, 0.62, options); // Bottom hand

      // Right Leg (Y: 0.60..1.00, X: 0.20..0.50)
      mapFaceArea(skinBuf, srcData, 4, 20, 4, 12, 0.22, 0.60, 0.48, 0.95, options);  // Front
      mapFaceArea(skinBuf, srcData, 0, 20, 4, 12, 0.15, 0.60, 0.25, 0.95, options);  // Outer
      mapFaceArea(skinBuf, srcData, 8, 20, 4, 12, 0.42, 0.60, 0.50, 0.95, options);  // Inner
      mapFaceArea(skinBuf, srcData, 12, 20, 4, 12, 0.22, 0.60, 0.48, 0.95, options, true); // Back
      mapFaceArea(skinBuf, srcData, 4, 16, 4, 4, 0.22, 0.58, 0.48, 0.63, options);   // Top
      mapFaceArea(skinBuf, srcData, 8, 16, 4, 4, 0.22, 0.94, 0.48, 1.00, options);   // Bottom sole

      // Left Leg (Y: 0.60..1.00, X: 0.50..0.80)
      mapFaceArea(skinBuf, srcData, 20, 52, 4, 12, 0.52, 0.60, 0.78, 0.95, options); // Front
      mapFaceArea(skinBuf, srcData, 24, 52, 4, 12, 0.75, 0.60, 0.85, 0.95, options); // Outer
      mapFaceArea(skinBuf, srcData, 16, 52, 4, 12, 0.50, 0.60, 0.58, 0.95, options); // Inner
      mapFaceArea(skinBuf, srcData, 28, 52, 4, 12, 0.52, 0.60, 0.78, 0.95, options, true); // Back
      mapFaceArea(skinBuf, srcData, 20, 48, 4, 4, 0.52, 0.58, 0.78, 0.63, options);  // Top
      mapFaceArea(skinBuf, srcData, 24, 48, 4, 4, 0.52, 0.94, 0.78, 1.00, options);  // Bottom sole
    }
  }

  // Generate 3D Hat Overlay hair accents if enabled
  if (options.generateOverlayHair) {
    // Copy top hair & outer sideburns to Hat overlay (32, 0, 32x16), keeping face transparent
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 32; x++) {
        // Only duplicate hair perimeter: top hair (y < 8) or temple edges (x < 3 or x > 4 in face)
        const isFaceHole = x >= 9 && x <= 14 && y >= 10 && y <= 15;
        if (!isFaceHole) {
          const srcIdx = (y * 64 + x) * 4;
          const dstIdx = (y * 64 + (x + 32)) * 4;
          // Apply slight accent brightness
          skinBuf[dstIdx] = Math.min(255, skinBuf[srcIdx] + 12);
          skinBuf[dstIdx + 1] = Math.min(255, skinBuf[srcIdx + 1] + 12);
          skinBuf[dstIdx + 2] = Math.min(255, skinBuf[srcIdx + 2] + 12);
          skinBuf[dstIdx + 3] = skinBuf[srcIdx + 3];
        }
      }
    }
  }

  return skinBuf;
}

export function createSamplePortraitCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  // Rich retro gaming adventurer portrait
  // Gradient backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 320);
  bgGrad.addColorStop(0, '#1e1b4b');
  bgGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 256, 320);

  // Hair & Head shape
  ctx.fillStyle = '#451a03'; // Brown hair
  ctx.beginPath();
  ctx.arc(128, 70, 52, 0, Math.PI * 2);
  ctx.fill();

  // Face skin
  ctx.fillStyle = '#f5c396';
  ctx.beginPath();
  ctx.roundRect(88, 48, 80, 76, 16);
  ctx.fill();

  // Hair bangs
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.roundRect(84, 40, 88, 28, 8);
  ctx.fill();

  // Eyes & smile
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(102, 74, 12, 10);
  ctx.fillRect(142, 74, 12, 10);
  ctx.fillStyle = '#2563eb'; // Blue iris
  ctx.fillRect(106, 76, 8, 8);
  ctx.fillRect(146, 76, 8, 8);
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(118, 98, 20, 4);

  // Neck
  ctx.fillStyle = '#e2aa7a';
  ctx.fillRect(114, 122, 28, 16);

  // Torso / Jacket (Royal Blue with Golden Accent)
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(72, 138, 112, 88);
  ctx.fillStyle = '#1e40af';
  ctx.fillRect(60, 138, 16, 88);
  ctx.fillRect(180, 138, 16, 88);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(124, 138, 8, 88);

  // Belt
  ctx.fillStyle = '#18181b';
  ctx.fillRect(72, 218, 112, 14);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(120, 217, 16, 16);

  // Legs / Jeans
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(76, 232, 48, 70);
  ctx.fillRect(132, 232, 48, 70);

  // Boots
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(72, 296, 54, 24);
  ctx.fillRect(130, 296, 54, 24);

  return c;
}
