/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MinecraftMapColorDef {
  id: number;
  mapColorName: string;
  blockName: string;
  rgb: [number, number, number];
}

export type MapArtMode = 'flat' | 'staircase';
export type ShadeLevel = 'low' | 'flat' | 'high';

export interface PaletteEntry {
  paletteIndex: number;
  baseId: number;
  mapColorName: string;
  blockName: string;
  shade: ShadeLevel;
  rgb: [number, number, number];
  hex: string;
}

export interface MaterialCountEntry {
  baseId: number;
  blockName: string;
  mapColorName: string;
  count: number;
  stacks: number;
  remainder: number;
  pct: number;
  hex: string;
  rgb: [number, number, number];
}

export interface MapArtConversionResult {
  width: number;
  height: number;
  totalBlocks: number;
  gridIndices: Uint16Array;
  palette: PaletteEntry[];
  renderedRgba: Uint8ClampedArray;
  materials: MaterialCountEntry[];
}

/**
 * Official 61 non-transparent Minecraft MapColor base entries (IDs 1..61)
 * paired with practical survival-build blocks.
 */
export const MINECRAFT_MAP_COLORS: MinecraftMapColorDef[] = [
  { id: 1, mapColorName: 'GRASS', blockName: 'Grass Block / Slime Block', rgb: [127, 178, 56] },
  { id: 2, mapColorName: 'SAND', blockName: 'Sand / Sandstone / Birch Planks', rgb: [247, 233, 163] },
  { id: 3, mapColorName: 'WOOL', blockName: 'Cobweb / Mushroom Stem', rgb: [199, 199, 199] },
  { id: 4, mapColorName: 'FIRE', blockName: 'Redstone Block / TNT', rgb: [255, 0, 0] },
  { id: 5, mapColorName: 'ICE', blockName: 'Packed Ice / Blue Ice', rgb: [160, 160, 255] },
  { id: 6, mapColorName: 'METAL', blockName: 'Iron Block', rgb: [167, 167, 167] },
  { id: 7, mapColorName: 'PLANT', blockName: 'Oak Leaves / Azalea Leaves', rgb: [0, 124, 0] },
  { id: 8, mapColorName: 'SNOW', blockName: 'Snow Block / White Wool / White Concrete', rgb: [255, 255, 255] },
  { id: 9, mapColorName: 'CLAY', blockName: 'Clay Block', rgb: [164, 168, 184] },
  { id: 10, mapColorName: 'DIRT', blockName: 'Dirt / Coarse Dirt / Jungle Planks', rgb: [151, 109, 77] },
  { id: 11, mapColorName: 'STONE', blockName: 'Cobblestone / Stone / Andesite', rgb: [112, 112, 112] },
  { id: 12, mapColorName: 'WATER', blockName: 'Water', rgb: [64, 64, 255] },
  { id: 13, mapColorName: 'WOOD', blockName: 'Oak Planks / Oak Log', rgb: [143, 119, 72] },
  { id: 14, mapColorName: 'QUARTZ', blockName: 'Quartz Block / Diorite', rgb: [255, 252, 245] },
  { id: 15, mapColorName: 'COLOR_ORANGE', blockName: 'Orange Wool / Orange Concrete / Copper', rgb: [216, 127, 51] },
  { id: 16, mapColorName: 'COLOR_MAGENTA', blockName: 'Magenta Wool / Magenta Concrete / Purpur', rgb: [178, 76, 216] },
  { id: 17, mapColorName: 'COLOR_LIGHT_BLUE', blockName: 'Light Blue Wool / Light Blue Concrete', rgb: [102, 153, 216] },
  { id: 18, mapColorName: 'COLOR_YELLOW', blockName: 'Yellow Wool / Yellow Concrete / Hay Bale', rgb: [229, 229, 51] },
  { id: 19, mapColorName: 'COLOR_LIGHT_GREEN', blockName: 'Lime Wool / Lime Concrete / Melon', rgb: [127, 204, 25] },
  { id: 20, mapColorName: 'COLOR_PINK', blockName: 'Pink Wool / Pink Concrete / Cherry Planks', rgb: [242, 127, 165] },
  { id: 21, mapColorName: 'COLOR_GRAY', blockName: 'Gray Wool / Gray Concrete', rgb: [76, 76, 76] },
  { id: 22, mapColorName: 'COLOR_LIGHT_GRAY', blockName: 'Light Gray Wool / Light Gray Concrete', rgb: [153, 153, 153] },
  { id: 23, mapColorName: 'COLOR_CYAN', blockName: 'Cyan Wool / Cyan Concrete / Prismarine', rgb: [76, 127, 153] },
  { id: 24, mapColorName: 'COLOR_PURPLE', blockName: 'Purple Wool / Purple Concrete / Amethyst', rgb: [127, 63, 178] },
  { id: 25, mapColorName: 'COLOR_BLUE', blockName: 'Blue Wool / Blue Concrete', rgb: [51, 76, 178] },
  { id: 26, mapColorName: 'COLOR_BROWN', blockName: 'Brown Wool / Brown Concrete / Dark Oak Planks', rgb: [102, 76, 51] },
  { id: 27, mapColorName: 'COLOR_GREEN', blockName: 'Green Wool / Green Concrete / Dried Kelp', rgb: [102, 127, 51] },
  { id: 28, mapColorName: 'COLOR_RED', blockName: 'Red Wool / Red Concrete / Bricks', rgb: [153, 51, 51] },
  { id: 29, mapColorName: 'COLOR_BLACK', blockName: 'Black Wool / Black Concrete / Obsidian', rgb: [25, 25, 25] },
  { id: 30, mapColorName: 'GOLD', blockName: 'Gold Block / Raw Gold Block', rgb: [250, 238, 77] },
  { id: 31, mapColorName: 'DIAMOND', blockName: 'Diamond Block / Prismarine Bricks', rgb: [92, 219, 213] },
  { id: 32, mapColorName: 'LAPIS', blockName: 'Lapis Lazuli Block', rgb: [74, 128, 255] },
  { id: 33, mapColorName: 'EMERALD', blockName: 'Emerald Block', rgb: [0, 217, 58] },
  { id: 34, mapColorName: 'PODZOL', blockName: 'Spruce Planks / Podzol', rgb: [129, 86, 49] },
  { id: 35, mapColorName: 'NETHER', blockName: 'Netherrack / Nether Bricks', rgb: [112, 2, 0] },
  { id: 36, mapColorName: 'TERRACOTTA_WHITE', blockName: 'White Terracotta / Calcite', rgb: [209, 177, 161] },
  { id: 37, mapColorName: 'TERRACOTTA_ORANGE', blockName: 'Orange Terracotta / Red Sand', rgb: [159, 82, 36] },
  { id: 38, mapColorName: 'TERRACOTTA_MAGENTA', blockName: 'Magenta Terracotta', rgb: [149, 87, 108] },
  { id: 39, mapColorName: 'TERRACOTTA_LIGHT_BLUE', blockName: 'Light Blue Terracotta', rgb: [112, 108, 138] },
  { id: 40, mapColorName: 'TERRACOTTA_YELLOW', blockName: 'Yellow Terracotta', rgb: [186, 133, 36] },
  { id: 41, mapColorName: 'TERRACOTTA_LIGHT_GREEN', blockName: 'Lime Terracotta', rgb: [103, 117, 53] },
  { id: 42, mapColorName: 'TERRACOTTA_PINK', blockName: 'Pink Terracotta', rgb: [160, 77, 78] },
  { id: 43, mapColorName: 'TERRACOTTA_GRAY', blockName: 'Gray Terracotta / Tuff', rgb: [57, 41, 35] },
  { id: 44, mapColorName: 'TERRACOTTA_LIGHT_GRAY', blockName: 'Light Gray Terracotta / Exposed Copper', rgb: [135, 107, 98] },
  { id: 45, mapColorName: 'TERRACOTTA_CYAN', blockName: 'Cyan Terracotta / Mud', rgb: [87, 92, 92] },
  { id: 46, mapColorName: 'TERRACOTTA_PURPLE', blockName: 'Purple Terracotta', rgb: [122, 73, 88] },
  { id: 47, mapColorName: 'TERRACOTTA_BLUE', blockName: 'Blue Terracotta', rgb: [76, 62, 92] },
  { id: 48, mapColorName: 'TERRACOTTA_BROWN', blockName: 'Brown Terracotta / Mangrove Roots', rgb: [76, 50, 35] },
  { id: 49, mapColorName: 'TERRACOTTA_GREEN', blockName: 'Green Terracotta', rgb: [76, 82, 42] },
  { id: 50, mapColorName: 'TERRACOTTA_RED', blockName: 'Red Terracotta', rgb: [142, 60, 46] },
  { id: 51, mapColorName: 'TERRACOTTA_BLACK', blockName: 'Black Terracotta', rgb: [37, 22, 16] },
  { id: 52, mapColorName: 'CRIMSON_NYLIUM', blockName: 'Crimson Nylium', rgb: [189, 48, 49] },
  { id: 53, mapColorName: 'CRIMSON_STEM', blockName: 'Crimson Planks / Crimson Stem', rgb: [148, 63, 97] },
  { id: 54, mapColorName: 'CRIMSON_HYPHAE', blockName: 'Crimson Hyphae / Nether Wart Block', rgb: [92, 25, 29] },
  { id: 55, mapColorName: 'WARPED_NYLIUM', blockName: 'Warped Nylium / Oxidized Copper', rgb: [22, 126, 134] },
  { id: 56, mapColorName: 'WARPED_STEM', blockName: 'Warped Planks / Warped Stem', rgb: [58, 142, 140] },
  { id: 57, mapColorName: 'WARPED_HYPHAE', blockName: 'Warped Hyphae', rgb: [86, 44, 62] },
  { id: 58, mapColorName: 'WARPED_WART_BLOCK', blockName: 'Warped Wart Block', rgb: [20, 180, 133] },
  { id: 59, mapColorName: 'DEEPSLATE', blockName: 'Deepslate / Cobbled Deepslate', rgb: [100, 100, 100] },
  { id: 60, mapColorName: 'RAW_IRON', blockName: 'Raw Iron Block', rgb: [216, 175, 147] },
  { id: 61, mapColorName: 'GLOW_LICHEN', blockName: 'Verdant Froglight / Glow Lichen', rgb: [127, 167, 150] },
];

const SHADE_MULTIPLIERS: Record<ShadeLevel, number> = {
  low: 180 / 255,
  flat: 220 / 255,
  high: 255 / 255,
};

function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function buildPaletteEntries(mode: MapArtMode): PaletteEntry[] {
  const shades: ShadeLevel[] = mode === 'flat' ? ['flat'] : ['low', 'flat', 'high'];
  const entries: PaletteEntry[] = [];
  let idx = 0;
  for (const base of MINECRAFT_MAP_COLORS) {
    for (const shade of shades) {
      const m = SHADE_MULTIPLIERS[shade];
      const r = Math.floor(base.rgb[0] * m);
      const g = Math.floor(base.rgb[1] * m);
      const b = Math.floor(base.rgb[2] * m);
      entries.push({
        paletteIndex: idx++,
        baseId: base.id,
        mapColorName: base.mapColorName,
        blockName: base.blockName,
        shade,
        rgb: [r, g, b],
        hex: rgbToHex(r, g, b),
      });
    }
  }
  return entries;
}

/**
 * Perceptual redmean weighted squared RGB distance.
 */
function findNearestPaletteIndex(r: number, g: number, b: number, palette: PaletteEntry[]): number {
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

export function convertImageDataToMapGrid(
  imageData: ImageData,
  mode: MapArtMode,
  useDithering: boolean
): MapArtConversionResult {
  const { width, height, data } = imageData;
  const totalBlocks = width * height;
  const palette = buildPaletteEntries(mode);
  const gridIndices = new Uint16Array(totalBlocks);
  const renderedRgba = new Uint8ClampedArray(totalBlocks * 4);

  // Working float buffer for Floyd-Steinberg dithering; composite transparent pixels over white
  const work = new Float32Array(totalBlocks * 3);
  for (let i = 0; i < totalBlocks; i++) {
    const alpha = data[i * 4 + 3] / 255;
    work[i * 3] = data[i * 4] * alpha + 255 * (1 - alpha);
    work[i * 3 + 1] = data[i * 4 + 1] * alpha + 255 * (1 - alpha);
    work[i * 3 + 2] = data[i * 4 + 2] * alpha + 255 * (1 - alpha);
  }

  const countsByBaseId = new Map<number, number>();

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pIdx = y * width + x;
      const wIdx = pIdx * 3;
      const oldR = Math.max(0, Math.min(255, work[wIdx]));
      const oldG = Math.max(0, Math.min(255, work[wIdx + 1]));
      const oldB = Math.max(0, Math.min(255, work[wIdx + 2]));

      const palIdx = findNearestPaletteIndex(oldR, oldG, oldB, palette);
      const chosen = palette[palIdx];
      gridIndices[pIdx] = palIdx;

      const [newR, newG, newB] = chosen.rgb;
      renderedRgba[pIdx * 4] = newR;
      renderedRgba[pIdx * 4 + 1] = newG;
      renderedRgba[pIdx * 4 + 2] = newB;
      renderedRgba[pIdx * 4 + 3] = 255;

      countsByBaseId.set(chosen.baseId, (countsByBaseId.get(chosen.baseId) ?? 0) + 1);

      if (useDithering) {
        const errR = oldR - newR;
        const errG = oldG - newG;
        const errB = oldB - newB;

        const distribute = (nx: number, ny: number, factor: number) => {
          if (nx < 0 || nx >= width || ny >= height) return;
          const nIdx = (ny * width + nx) * 3;
          work[nIdx] += errR * factor;
          work[nIdx + 1] += errG * factor;
          work[nIdx + 2] += errB * factor;
        };

        distribute(x + 1, y, 7 / 16);
        distribute(x - 1, y + 1, 3 / 16);
        distribute(x, y + 1, 5 / 16);
        distribute(x + 1, y + 1, 1 / 16);
      }
    }
  }

  const materials: MaterialCountEntry[] = [];
  for (const [baseId, count] of countsByBaseId.entries()) {
    const def = MINECRAFT_MAP_COLORS.find((c) => c.id === baseId);
    if (!def) continue;
    const flatR = Math.floor(def.rgb[0] * SHADE_MULTIPLIERS.flat);
    const flatG = Math.floor(def.rgb[1] * SHADE_MULTIPLIERS.flat);
    const flatB = Math.floor(def.rgb[2] * SHADE_MULTIPLIERS.flat);
    materials.push({
      baseId,
      blockName: def.blockName,
      mapColorName: def.mapColorName,
      count,
      stacks: Math.floor(count / 64),
      remainder: count % 64,
      pct: (count / totalBlocks) * 100,
      rgb: [flatR, flatG, flatB],
      hex: rgbToHex(flatR, flatG, flatB),
    });
  }

  materials.sort((a, b) => b.count - a.count);

  return {
    width,
    height,
    totalBlocks,
    gridIndices,
    palette,
    renderedRgba,
    materials,
  };
}

/**
 * Generates an offline sample artwork image in memory so users see an instant
 * working map art preview & 16,384-block breakdown before uploading their own file.
 */
export function createSampleSourceCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  // Twilight violet -> sunset amber sky
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, '#1e1b4b');
  sky.addColorStop(0.45, '#6d28d9');
  sky.addColorStop(0.78, '#ec4899');
  sky.addColorStop(1, '#fb923c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 256);

  // Sun disc
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(128, 120, 44, 0, Math.PI * 2);
  ctx.fill();

  // Stars
  ctx.fillStyle = '#ffffff';
  const stars = [
    [28, 22], [65, 38], [105, 19], [168, 28], [214, 42], [235, 16], [42, 62], [192, 66],
  ];
  for (const [sx, sy] of stars) {
    ctx.fillRect(sx, sy, 3, 3);
  }

  // Far mountain ridge
  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.moveTo(0, 175);
  ctx.lineTo(52, 118);
  ctx.lineTo(106, 158);
  ctx.lineTo(164, 108);
  ctx.lineTo(222, 156);
  ctx.lineTo(256, 132);
  ctx.lineTo(256, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();

  // Foreground emerald/teal foothills & lake
  ctx.fillStyle = '#065f46';
  ctx.beginPath();
  ctx.moveTo(0, 194);
  ctx.lineTo(78, 166);
  ctx.lineTo(156, 202);
  ctx.lineTo(256, 174);
  ctx.lineTo(256, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 212, 256, 44);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(96, 220, 64, 6);
  ctx.fillRect(108, 232, 40, 5);

  return c;
}
