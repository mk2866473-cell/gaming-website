/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BlockFamily = 'concrete' | 'concrete_powder' | 'wool' | 'terracotta' | 'extra';

export interface BuildableBlockDef {
  id: string;
  name: string;
  family: BlockFamily;
  rgb: [number, number, number];
  hex: string;
}

export interface PixelArtMaterialEntry {
  legendNum: number;
  block: BuildableBlockDef;
  count: number;
  stacks64: number;
  remainder64: number;
  shulkersExact: number;
  fullShulkers: number;
  shulkerRemainder: number;
  pct: number;
}

export interface PixelArtConversionResult {
  width: number;
  height: number;
  totalBlocks: number;
  /** Stores index into `materials` (legendNum - 1) for every (y * width + x) cell */
  cellMaterialIndex: Uint16Array;
  renderedRgba: Uint8ClampedArray;
  materials: PixelArtMaterialEntry[];
}

function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

function makeBlock(id: string, name: string, family: BlockFamily, rgb: [number, number, number]): BuildableBlockDef {
  return { id, name, family, rgb, hex: rgbToHex(rgb[0], rgb[1], rgb[2]) };
}

/**
 * Full-block flat-colour buildable palette for Minecraft wall/floor pixel art
 * (Concrete, Wool, Terracotta, and key smooth solid blocks — NOT 128x128 MapColor values).
 */
export const BUILDABLE_PIXEL_BLOCKS: BuildableBlockDef[] = [
  // 16 Concrete blocks (cleanest saturated flat tones)
  makeBlock('white_concrete', 'White Concrete', 'concrete', [207, 213, 214]),
  makeBlock('light_gray_concrete', 'Light Gray Concrete', 'concrete', [125, 125, 115]),
  makeBlock('gray_concrete', 'Gray Concrete', 'concrete', [54, 57, 61]),
  makeBlock('black_concrete', 'Black Concrete', 'concrete', [8, 10, 15]),
  makeBlock('brown_concrete', 'Brown Concrete', 'concrete', [96, 60, 32]),
  makeBlock('red_concrete', 'Red Concrete', 'concrete', [142, 33, 33]),
  makeBlock('orange_concrete', 'Orange Concrete', 'concrete', [224, 97, 1]),
  makeBlock('yellow_concrete', 'Yellow Concrete', 'concrete', [241, 175, 21]),
  makeBlock('lime_concrete', 'Lime Concrete', 'concrete', [94, 169, 24]),
  makeBlock('green_concrete', 'Green Concrete', 'concrete', [73, 91, 36]),
  makeBlock('cyan_concrete', 'Cyan Concrete', 'concrete', [21, 119, 136]),
  makeBlock('light_blue_concrete', 'Light Blue Concrete', 'concrete', [36, 137, 199]),
  makeBlock('blue_concrete', 'Blue Concrete', 'concrete', [45, 47, 143]),
  makeBlock('purple_concrete', 'Purple Concrete', 'concrete', [100, 32, 156]),
  makeBlock('magenta_concrete', 'Magenta Concrete', 'concrete', [169, 48, 159]),
  makeBlock('pink_concrete', 'Pink Concrete', 'concrete', [214, 101, 143]),

  // 16 Concrete Powder blocks (slightly brighter powdery shades)
  makeBlock('white_concrete_powder', 'White Concrete Powder', 'concrete_powder', [225, 227, 227]),
  makeBlock('light_gray_concrete_powder', 'Light Gray Concrete Powder', 'concrete_powder', [154, 154, 148]),
  makeBlock('gray_concrete_powder', 'Gray Concrete Powder', 'concrete_powder', [76, 81, 84]),
  makeBlock('black_concrete_powder', 'Black Concrete Powder', 'concrete_powder', [25, 26, 31]),
  makeBlock('brown_concrete_powder', 'Brown Concrete Powder', 'concrete_powder', [125, 84, 53]),
  makeBlock('red_concrete_powder', 'Red Concrete Powder', 'concrete_powder', [168, 54, 50]),
  makeBlock('orange_concrete_powder', 'Orange Concrete Powder', 'concrete_powder', [227, 131, 31]),
  makeBlock('yellow_concrete_powder', 'Yellow Concrete Powder', 'concrete_powder', [233, 199, 54]),
  makeBlock('lime_concrete_powder', 'Lime Concrete Powder', 'concrete_powder', [125, 189, 41]),
  makeBlock('green_concrete_powder', 'Green Concrete Powder', 'concrete_powder', [97, 119, 44]),
  makeBlock('cyan_concrete_powder', 'Cyan Concrete Powder', 'concrete_powder', [36, 147, 157]),
  makeBlock('light_blue_concrete_powder', 'Light Blue Concrete Powder', 'concrete_powder', [74, 180, 213]),
  makeBlock('blue_concrete_powder', 'Blue Concrete Powder', 'concrete_powder', [70, 73, 166]),
  makeBlock('purple_concrete_powder', 'Purple Concrete Powder', 'concrete_powder', [131, 55, 177]),
  makeBlock('magenta_concrete_powder', 'Magenta Concrete Powder', 'concrete_powder', [192, 83, 184]),
  makeBlock('pink_concrete_powder', 'Pink Concrete Powder', 'concrete_powder', [228, 153, 181]),

  // 16 Wool blocks
  makeBlock('white_wool', 'White Wool', 'wool', [234, 236, 237]),
  makeBlock('light_gray_wool', 'Light Gray Wool', 'wool', [142, 142, 134]),
  makeBlock('gray_wool', 'Gray Wool', 'wool', [62, 68, 71]),
  makeBlock('black_wool', 'Black Wool', 'wool', [20, 21, 25]),
  makeBlock('brown_wool', 'Brown Wool', 'wool', [114, 71, 40]),
  makeBlock('red_wool', 'Red Wool', 'wool', [161, 39, 34]),
  makeBlock('orange_wool', 'Orange Wool', 'wool', [240, 118, 19]),
  makeBlock('yellow_wool', 'Yellow Wool', 'wool', [248, 198, 39]),
  makeBlock('lime_wool', 'Lime Wool', 'wool', [112, 185, 25]),
  makeBlock('green_wool', 'Green Wool', 'wool', [84, 109, 27]),
  makeBlock('cyan_wool', 'Cyan Wool', 'wool', [21, 137, 145]),
  makeBlock('light_blue_wool', 'Light Blue Wool', 'wool', [58, 175, 217]),
  makeBlock('blue_wool', 'Blue Wool', 'wool', [53, 57, 157]),
  makeBlock('purple_wool', 'Purple Wool', 'wool', [121, 42, 172]),
  makeBlock('magenta_wool', 'Magenta Wool', 'wool', [189, 68, 179]),
  makeBlock('pink_wool', 'Pink Wool', 'wool', [237, 141, 172]),

  // 17 Terracotta blocks (essential for muted warm/skin tones)
  makeBlock('terracotta', 'Terracotta', 'terracotta', [152, 94, 67]),
  makeBlock('white_terracotta', 'White Terracotta', 'terracotta', [209, 178, 161]),
  makeBlock('light_gray_terracotta', 'Light Gray Terracotta', 'terracotta', [135, 106, 97]),
  makeBlock('gray_terracotta', 'Gray Terracotta', 'terracotta', [57, 42, 35]),
  makeBlock('black_terracotta', 'Black Terracotta', 'terracotta', [37, 22, 16]),
  makeBlock('brown_terracotta', 'Brown Terracotta', 'terracotta', [77, 51, 35]),
  makeBlock('red_terracotta', 'Red Terracotta', 'terracotta', [143, 61, 46]),
  makeBlock('orange_terracotta', 'Orange Terracotta', 'terracotta', [161, 83, 37]),
  makeBlock('yellow_terracotta', 'Yellow Terracotta', 'terracotta', [186, 133, 35]),
  makeBlock('lime_terracotta', 'Lime Terracotta', 'terracotta', [103, 117, 52]),
  makeBlock('green_terracotta', 'Green Terracotta', 'terracotta', [76, 83, 42]),
  makeBlock('cyan_terracotta', 'Cyan Terracotta', 'terracotta', [86, 91, 91]),
  makeBlock('light_blue_terracotta', 'Light Blue Terracotta', 'terracotta', [113, 108, 137]),
  makeBlock('blue_terracotta', 'Blue Terracotta', 'terracotta', [74, 59, 91]),
  makeBlock('purple_terracotta', 'Purple Terracotta', 'terracotta', [118, 70, 86]),
  makeBlock('magenta_terracotta', 'Magenta Terracotta', 'terracotta', [149, 88, 108]),
  makeBlock('pink_terracotta', 'Pink Terracotta', 'terracotta', [161, 78, 78]),

  // Extra flat-colour full blocks (wood planks, stone, minerals)
  makeBlock('snow_block', 'Snow Block', 'extra', [249, 254, 254]),
  makeBlock('quartz_block', 'Smooth Quartz Block', 'extra', [236, 230, 223]),
  makeBlock('calcite', 'Calcite', 'extra', [223, 224, 220]),
  makeBlock('birch_planks', 'Birch Planks', 'extra', [192, 175, 121]),
  makeBlock('oak_planks', 'Oak Planks', 'extra', [162, 130, 78]),
  makeBlock('spruce_planks', 'Spruce Planks', 'extra', [114, 84, 48]),
  makeBlock('dark_oak_planks', 'Dark Oak Planks', 'extra', [66, 43, 20]),
  makeBlock('cherry_planks', 'Cherry Planks', 'extra', [226, 178, 172]),
  makeBlock('crimson_planks', 'Crimson Planks', 'extra', [101, 48, 70]),
  makeBlock('warped_planks', 'Warped Planks', 'extra', [43, 104, 99]),
  makeBlock('smooth_sandstone', 'Smooth Sandstone', 'extra', [223, 214, 170]),
  makeBlock('clay', 'Clay Block', 'extra', [160, 166, 179]),
  makeBlock('stone', 'Smooth Stone / Stone', 'extra', [125, 125, 125]),
  makeBlock('deepslate', 'Cobbled Deepslate', 'extra', [77, 77, 80]),
  makeBlock('obsidian', 'Obsidian', 'extra', [15, 10, 24]),
  makeBlock('gold_block', 'Block of Gold', 'extra', [246, 208, 61]),
  makeBlock('diamond_block', 'Block of Diamond', 'extra', [98, 237, 228]),
  makeBlock('emerald_block', 'Block of Emerald', 'extra', [42, 203, 87]),
  makeBlock('lapis_block', 'Lapis Lazuli Block', 'extra', [30, 67, 140]),
  makeBlock('redstone_block', 'Block of Redstone', 'extra', [175, 24, 5]),
];

function findNearestBlockIndex(r: number, g: number, b: number, palette: BuildableBlockDef[]): number {
  let bestIdx = 0;
  let bestDist = Infinity;

  for (let i = 0; i < palette.length; i++) {
    const [pr, pg, pb] = palette[i].rgb;
    const rMean = (r + pr) * 0.5;
    const dr = r - pr;
    const dg = g - pg;
    const db = b - pb;
    const dist =
      (2 + rMean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rMean) / 256) * db * db;
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }

  return bestIdx;
}

export function convertImageToPixelArt(
  imageData: ImageData,
  enabledFamilies: BlockFamily[],
  useDithering: boolean
): PixelArtConversionResult {
  const activePalette = BUILDABLE_PIXEL_BLOCKS.filter((b) => enabledFamilies.includes(b.family));
  const palette = activePalette.length > 0 ? activePalette : BUILDABLE_PIXEL_BLOCKS;

  const { width, height, data } = imageData;
  const totalBlocks = width * height;
  const chosenPaletteIdx = new Uint16Array(totalBlocks);
  const renderedRgba = new Uint8ClampedArray(totalBlocks * 4);

  const work = new Float32Array(totalBlocks * 3);
  for (let i = 0; i < totalBlocks; i++) {
    const alpha = data[i * 4 + 3] / 255;
    work[i * 3] = data[i * 4] * alpha + 255 * (1 - alpha);
    work[i * 3 + 1] = data[i * 4 + 1] * alpha + 255 * (1 - alpha);
    work[i * 3 + 2] = data[i * 4 + 2] * alpha + 255 * (1 - alpha);
  }

  const rawCounts = new Map<number, number>();

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pIdx = y * width + x;
      const wIdx = pIdx * 3;
      const oldR = Math.max(0, Math.min(255, work[wIdx]));
      const oldG = Math.max(0, Math.min(255, work[wIdx + 1]));
      const oldB = Math.max(0, Math.min(255, work[wIdx + 2]));

      const palIdx = findNearestBlockIndex(oldR, oldG, oldB, palette);
      const chosen = palette[palIdx];
      chosenPaletteIdx[pIdx] = palIdx;
      rawCounts.set(palIdx, (rawCounts.get(palIdx) ?? 0) + 1);

      renderedRgba[pIdx * 4] = chosen.rgb[0];
      renderedRgba[pIdx * 4 + 1] = chosen.rgb[1];
      renderedRgba[pIdx * 4 + 2] = chosen.rgb[2];
      renderedRgba[pIdx * 4 + 3] = 255;

      if (useDithering) {
        const errR = oldR - chosen.rgb[0];
        const errG = oldG - chosen.rgb[1];
        const errB = oldB - chosen.rgb[2];

        const spread = (nx: number, ny: number, f: number) => {
          if (nx < 0 || nx >= width || ny >= height) return;
          const nIdx = (ny * width + nx) * 3;
          work[nIdx] += errR * f;
          work[nIdx + 1] += errG * f;
          work[nIdx + 2] += errB * f;
        };

        spread(x + 1, y, 7 / 16);
        spread(x - 1, y + 1, 3 / 16);
        spread(x, y + 1, 5 / 16);
        spread(x + 1, y + 1, 1 / 16);
      }
    }
  }

  // Sort used blocks descending by count and assign 1-based legendNum
  const sortedUsed = Array.from(rawCounts.entries()).sort((a, b) => b[1] - a[1]);
  const paletteIdxToLegendIdx = new Map<number, number>();
  const materials: PixelArtMaterialEntry[] = sortedUsed.map(([palIdx, count], i) => {
    paletteIdxToLegendIdx.set(palIdx, i);
    const block = palette[palIdx];
    return {
      legendNum: i + 1,
      block,
      count,
      stacks64: Math.floor(count / 64),
      remainder64: count % 64,
      shulkersExact: count / 1728,
      fullShulkers: Math.floor(count / 1728),
      shulkerRemainder: count % 1728,
      pct: (count / totalBlocks) * 100,
    };
  });

  const cellMaterialIndex = new Uint16Array(totalBlocks);
  for (let i = 0; i < totalBlocks; i++) {
    cellMaterialIndex[i] = paletteIdxToLegendIdx.get(chosenPaletteIdx[i]) ?? 0;
  }

  return {
    width,
    height,
    totalBlocks,
    cellMaterialIndex,
    renderedRgba,
    materials,
  };
}

export function createSamplePixelArtCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  // Vibrant arcade sword & shield crest sample on gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.65, '#312e81');
  grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Glowing circle halo
  ctx.fillStyle = '#4c1d95';
  ctx.beginPath();
  ctx.arc(64, 64, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8b5cf6';
  ctx.beginPath();
  ctx.arc(64, 64, 34, 0, Math.PI * 2);
  ctx.fill();

  // Golden / diamond pixel crest
  ctx.fillStyle = '#facc15';
  ctx.fillRect(44, 36, 40, 44);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(50, 42, 28, 32);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(56, 48, 10, 10);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(52, 84, 24, 10);

  return c;
}
