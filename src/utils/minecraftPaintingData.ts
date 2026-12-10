/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import JSZip from 'jszip';

export type PaintingSizeId = '1x1' | '1x2' | '2x1' | '2x2' | '4x2' | '4x3' | '4x4';

export interface PaintingSizeDef {
  id: PaintingSizeId;
  label: string;
  blocksW: number;
  blocksH: number;
  baseWidthPx: number;
  baseHeightPx: number;
  aspectNote: string;
}

export interface VanillaPaintingDef {
  id: string; // filename without .png under assets/minecraft/textures/painting/
  name: string;
  sizeId: PaintingSizeId;
  editionNote?: string;
}

export interface PaintingVersionTarget {
  id: string;
  label: string;
  packFormat: number;
}

export const PAINTING_JAVA_VERSIONS: PaintingVersionTarget[] = [
  { id: '1.21.4', label: 'Java 1.21.4 (Current)', packFormat: 46 },
  { id: '1.21.2-1.21.3', label: 'Java 1.21.2 – 1.21.3', packFormat: 42 },
  { id: '1.21-1.21.1', label: 'Java 1.21 – 1.21.1', packFormat: 34 },
  { id: '1.20.5-1.20.6', label: 'Java 1.20.5 – 1.20.6', packFormat: 32 },
  { id: '1.20.3-1.20.4', label: 'Java 1.20.3 – 1.20.4', packFormat: 22 },
  { id: '1.20-1.20.2', label: 'Java 1.20 – 1.20.2', packFormat: 18 },
  { id: '1.19.4', label: 'Java 1.19.4', packFormat: 13 },
  { id: '1.18', label: 'Java 1.18 – 1.18.2', packFormat: 8 },
  { id: '1.17', label: 'Java 1.17 – 1.17.1', packFormat: 7 },
  { id: '1.16', label: 'Java 1.16.2 – 1.16.5', packFormat: 6 },
  { id: '1.14-1.15', label: 'Java 1.14 – 1.15.2', packFormat: 4 },
];

export const PAINTING_SIZES: PaintingSizeDef[] = [
  {
    id: '1x1',
    label: '1×1 Block',
    blocksW: 1,
    blocksH: 1,
    baseWidthPx: 16,
    baseHeightPx: 16,
    aspectNote: 'Square (1:1)',
  },
  {
    id: '1x2',
    label: '1×2 Blocks',
    blocksW: 1,
    blocksH: 2,
    baseWidthPx: 16,
    baseHeightPx: 32,
    aspectNote: 'Tall Portrait (1:2)',
  },
  {
    id: '2x1',
    label: '2×1 Blocks',
    blocksW: 2,
    blocksH: 1,
    baseWidthPx: 32,
    baseHeightPx: 16,
    aspectNote: 'Wide Banner (2:1)',
  },
  {
    id: '2x2',
    label: '2×2 Blocks',
    blocksW: 2,
    blocksH: 2,
    baseWidthPx: 32,
    baseHeightPx: 32,
    aspectNote: 'Medium Square (1:1)',
  },
  {
    id: '4x2',
    label: '4×2 Blocks',
    blocksW: 4,
    blocksH: 2,
    baseWidthPx: 64,
    baseHeightPx: 32,
    aspectNote: 'Wide Panorama (2:1)',
  },
  {
    id: '4x3',
    label: '4×3 Blocks',
    blocksW: 4,
    blocksH: 3,
    baseWidthPx: 64,
    baseHeightPx: 48,
    aspectNote: 'Landscape (4:3)',
  },
  {
    id: '4x4',
    label: '4×4 Blocks',
    blocksW: 4,
    blocksH: 4,
    baseWidthPx: 64,
    baseHeightPx: 64,
    aspectNote: 'Large Square (1:1)',
  },
];

export const VANILLA_PAINTINGS: VanillaPaintingDef[] = [
  // 1x1 (16x16)
  { id: 'kebab', name: 'Kebab med tre pepperoni', sizeId: '1x1' },
  { id: 'aztec', name: 'de_aztec', sizeId: '1x1' },
  { id: 'alban', name: 'Albanian', sizeId: '1x1' },
  { id: 'aztec2', name: 'de_aztec 2', sizeId: '1x1' },
  { id: 'bomb', name: 'Target Successfully Bombed', sizeId: '1x1' },
  { id: 'plant', name: 'Paradisträd', sizeId: '1x1' },
  { id: 'wasteland', name: 'Wasteland', sizeId: '1x1' },
  { id: 'meditative', name: 'Meditative', sizeId: '1x1', editionNote: '1.21+' },

  // 1x2 (16x32)
  { id: 'wanderer', name: 'Wanderer', sizeId: '1x2' },
  { id: 'graham', name: 'Graham', sizeId: '1x2' },
  { id: 'prairie_ride', name: 'Prairie Ride', sizeId: '1x2', editionNote: '1.21+' },

  // 2x1 (32x16)
  { id: 'pool', name: 'The Pool', sizeId: '2x1' },
  { id: 'courbet', name: 'Bonjour Monsieur Courbet', sizeId: '2x1' },
  { id: 'sea', name: 'The Sea', sizeId: '2x1' },
  { id: 'sunset', name: 'Sunset', sizeId: '2x1' },
  { id: 'creebet', name: 'Creebet', sizeId: '2x1' },

  // 2x2 (32x32)
  { id: 'match', name: 'Match', sizeId: '2x2' },
  { id: 'bust', name: 'Bust', sizeId: '2x2' },
  { id: 'stage', name: 'The Stage Is Set', sizeId: '2x2' },
  { id: 'void', name: 'The Void', sizeId: '2x2' },
  { id: 'skull_and_roses', name: 'Skull and Roses', sizeId: '2x2' },
  { id: 'wither', name: 'Wither', sizeId: '2x2' },
  { id: 'baroque', name: 'Baroque', sizeId: '2x2', editionNote: '1.21+' },
  { id: 'humble', name: 'Humble', sizeId: '2x2', editionNote: '1.21+' },

  // 4x2 (64x32)
  { id: 'fighters', name: 'Fighters', sizeId: '4x2' },
  { id: 'changing', name: 'Changing', sizeId: '4x2', editionNote: '1.21+' },
  { id: 'finding', name: 'Finding', sizeId: '4x2', editionNote: '1.21+' },
  { id: 'lowmist', name: 'Lowmist', sizeId: '4x2', editionNote: '1.21+' },
  { id: 'passage', name: 'Passage', sizeId: '4x2', editionNote: '1.21+' },

  // 4x3 (64x48)
  { id: 'skeleton', name: 'Mortal Coil', sizeId: '4x3' },
  { id: 'donkey_kong', name: 'Kong', sizeId: '4x3' },

  // 4x4 (64x64)
  { id: 'pointer', name: 'Pointer', sizeId: '4x4' },
  { id: 'pigscene', name: 'Pigscene', sizeId: '4x4' },
  { id: 'burning_skull', name: 'Skull On Fire', sizeId: '4x4' },
  { id: 'orb', name: 'Orb', sizeId: '4x4', editionNote: '1.21+' },
  { id: 'unpacked', name: 'Unpacked', sizeId: '4x4', editionNote: '1.21+' },
];

export function getPaintingsForSize(sizeId: PaintingSizeId): VanillaPaintingDef[] {
  return VANILLA_PAINTINGS.filter((p) => p.sizeId === sizeId);
}

export function getPaintingTexturePath(paintingId: string): string {
  return `assets/minecraft/textures/painting/${paintingId}.png`;
}

export interface CropParams {
  zoom: number; // >= 1
  panX: number; // -1 to 1 (0 = centered)
  panY: number; // -1 to 1 (0 = centered)
  pixelated: boolean;
}

/**
 * Renders the user image cropped/positioned cleanly into targetWidth x targetHeight
 * inside a Canvas2D context.
 */
export function drawCroppedPainting(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement,
  targetW: number,
  targetH: number,
  crop: CropParams
) {
  const srcW = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
  const srcH = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  if (!srcW || !srcH) return;

  ctx.clearRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = !crop.pixelated;
  if (!crop.pixelated) {
    ctx.imageSmoothingQuality = 'high';
  }

  // Cover scale ensures no transparent gaps inside the painting frame
  const coverScale = Math.max(targetW / srcW, targetH / srcH) * Math.max(1, crop.zoom);
  const drawW = srcW * coverScale;
  const drawH = srcH * coverScale;

  // Max pan travel before an edge would uncover the canvas
  const maxOffsetX = Math.max(0, (drawW - targetW) / 2);
  const maxOffsetY = Math.max(0, (drawH - targetH) / 2);

  const clampedPanX = Math.max(-1, Math.min(1, crop.panX));
  const clampedPanY = Math.max(-1, Math.min(1, crop.panY));

  const drawX = (targetW - drawW) / 2 - clampedPanX * maxOffsetX;
  const drawY = (targetH - drawH) / 2 - clampedPanY * maxOffsetY;

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

/**
 * Builds a ready Minecraft Java Edition resource pack .zip containing:
 * - pack.mcmeta (with the chosen pack_format and description)
 * - pack.png (64x64 pack icon)
 * - assets/minecraft/textures/painting/<paintingId>.png
 */
export async function createPaintingResourcePackZip(options: {
  paintingPngBytes: Uint8Array | ArrayBuffer;
  paintingId: string;
  packFormat: number;
  packDescription: string;
  packIconBytes?: Uint8Array | ArrayBuffer;
}): Promise<{ blob: Blob; fileList: string[]; texturePath: string; mcmetaJson: string }> {
  const zip = new JSZip();
  const texturePath = getPaintingTexturePath(options.paintingId);

  const mcmetaObj = {
    pack: {
      pack_format: options.packFormat,
      description: options.packDescription.trim() || `Replaces ${options.paintingId} painting`,
    },
  };
  const mcmetaJson = JSON.stringify(mcmetaObj, null, 2);

  zip.file('pack.mcmeta', mcmetaJson);
  zip.file(texturePath, options.paintingPngBytes);

  const fileList = ['pack.mcmeta', texturePath];
  if (options.packIconBytes) {
    zip.file('pack.png', options.packIconBytes);
    fileList.splice(1, 0, 'pack.png');
  }

  const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
  return { blob, fileList, texturePath, mcmetaJson };
}
