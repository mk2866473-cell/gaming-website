/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BeadBrand = 'perler' | 'hama' | 'artkal';

export const PEGBOARD_SIDE = 29; // Standard 29×29 square pegboard = 841 beads

export interface RawBeadSpec {
  code: string;
  name: string;
  hex: string;
}

export interface BeadColor extends RawBeadSpec {
  brand: BeadBrand;
  r: number;
  g: number;
  b: number;
  labL: number;
  labA: number;
  labB: number;
}

export const BRAND_LABELS: Record<BeadBrand, { name: string; subtitle: string; codePrefix: string }> = {
  perler: {
    name: 'Perler',
    subtitle: 'Official P-series 5 mm fuse beads',
    codePrefix: 'P',
  },
  hama: {
    name: 'Hama',
    subtitle: 'Official Hama Midi 5 mm colour numbers',
    codePrefix: 'H',
  },
  artkal: {
    name: 'Artkal',
    subtitle: 'Artkal S-series 5 mm rigid fuse beads',
    codePrefix: 'S',
  },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  // sRGB D65 -> XYZ
  const x = (lr * 0.4124564 + lg * 0.3575761 + lb * 0.1804375) / 0.95047;
  const y = lr * 0.2126729 + lg * 0.7151522 + lb * 0.0721750;
  const z = (lr * 0.0193339 + lg * 0.1191920 + lb * 0.9503041) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  const labL = 116 * fy - 16;
  const labA = 500 * (fx - fy);
  const labB = 200 * (fy - fz);
  return [labL, labA, labB];
}

function compilePalette(brand: BeadBrand, specs: RawBeadSpec[]): BeadColor[] {
  return specs.map((spec) => {
    const [r, g, b] = hexToRgb(spec.hex);
    const [labL, labA, labB] = rgbToLab(r, g, b);
    return {
      ...spec,
      brand,
      r,
      g,
      b,
      labL,
      labA,
      labB,
    };
  });
}

// Official Perler 5 mm solid bead palette with product codes & names
const RAW_PERLER: RawBeadSpec[] = [
  { code: 'P01', name: 'White', hex: '#F1F2EC' },
  { code: 'P02', name: 'Cream', hex: '#DFD5B6' },
  { code: 'P03', name: 'Yellow', hex: '#F4C82D' },
  { code: 'P04', name: 'Orange', hex: '#E96827' },
  { code: 'P05', name: 'Red', hex: '#BC2832' },
  { code: 'P06', name: 'Bubblegum', hex: '#DF6392' },
  { code: 'P07', name: 'Purple', hex: '#5E3C8B' },
  { code: 'P08', name: 'Dark Blue', hex: '#243B87' },
  { code: 'P09', name: 'Light Blue', hex: '#3281C4' },
  { code: 'P10', name: 'Dark Green', hex: '#1D6A3B' },
  { code: 'P11', name: 'Light Green', hex: '#5EB354' },
  { code: 'P12', name: 'Brown', hex: '#593827' },
  { code: 'P17', name: 'Grey', hex: '#8C9096' },
  { code: 'P18', name: 'Black', hex: '#1E1F24' },
  { code: 'P20', name: 'Rust', hex: '#8A3324' },
  { code: 'P21', name: 'Light Brown', hex: '#8B5E3C' },
  { code: 'P33', name: 'Peach', hex: '#ECC09C' },
  { code: 'P38', name: 'Magenta', hex: '#AE3071' },
  { code: 'P47', name: 'Neon Yellow', hex: '#DCE830' },
  { code: 'P48', name: 'Neon Orange', hex: '#F46927' },
  { code: 'P49', name: 'Neon Green', hex: '#48C243' },
  { code: 'P50', name: 'Neon Pink', hex: '#EC488B' },
  { code: 'P52', name: 'Pastel Blue', hex: '#78B2DF' },
  { code: 'P53', name: 'Pastel Green', hex: '#7ED297' },
  { code: 'P54', name: 'Pastel Lavender', hex: '#9E82BE' },
  { code: 'P55', name: 'Pastel Yellow', hex: '#F6E27E' },
  { code: 'P56', name: 'Pastel Pink', hex: '#F0A8C3' },
  { code: 'P57', name: 'Cheddar', hex: '#EEA228' },
  { code: 'P58', name: 'Toothpaste', hex: '#95D5CE' },
  { code: 'P59', name: 'Hot Coral', hex: '#EB4A59' },
  { code: 'P60', name: 'Plum', hex: '#7A326C' },
  { code: 'P61', name: 'Kiwi Lime', hex: '#75B832' },
  { code: 'P62', name: 'Turquoise', hex: '#1694B8' },
  { code: 'P63', name: 'Blush', hex: '#EB8E96' },
  { code: 'P70', name: 'Periwinkle Blue', hex: '#657CBE' },
  { code: 'P79', name: 'Light Pink', hex: '#F4B7CE' },
  { code: 'P80', name: 'Bright Green', hex: '#4CA948' },
  { code: 'P82', name: 'Prickly Pear', hex: '#99B93B' },
  { code: 'P83', name: 'Cranapple', hex: '#8B2635' },
  { code: 'P85', name: 'Raspberry', hex: '#C93469' },
  { code: 'P88', name: 'Butterscotch', hex: '#CF7E38' },
  { code: 'P90', name: 'Parrot Green', hex: '#1B8571' },
  { code: 'P91', name: 'Dark Grey', hex: '#4A4D53' },
  { code: 'P92', name: 'Light Grey', hex: '#B5B9BF' },
  { code: 'P93', name: 'Blueberry Cream', hex: '#7CA0D8' },
  { code: 'P96', name: 'Flamingo', hex: '#F17B8E' },
  { code: 'P97', name: 'Sand', hex: '#CBB28D' },
  { code: 'P98', name: 'Tan', hex: '#B8926A' },
  { code: 'P101', name: 'Midnight', hex: '#18254A' },
  { code: 'P102', name: 'Cobalt', hex: '#245BB5' },
  { code: 'P104', name: 'Orchid', hex: '#B97AB7' },
  { code: 'P108', name: 'Cherry', hex: '#A6202A' },
  { code: 'P112', name: 'Sage', hex: '#7F9E84' },
  { code: 'P116', name: 'Teal', hex: '#1E737D' },
  { code: 'P122', name: 'Olive', hex: '#697032' },
  { code: 'P127', name: 'Denim', hex: '#3B5B85' },
  { code: 'P131', name: 'Apricot', hex: '#F39660' },
  { code: 'P133', name: 'Fern', hex: '#4F8245' },
  { code: 'P134', name: 'Fuchsia', hex: '#BA2E80' },
  { code: 'P142', name: 'Slate Blue', hex: '#526E96' },
  { code: 'P143', name: 'Charcoal', hex: '#383B40' },
];

// Official Hama Midi 5 mm bead palette with official number codes & names
const RAW_HAMA: RawBeadSpec[] = [
  { code: 'H01', name: 'White', hex: '#F4F4F0' },
  { code: 'H02', name: 'Cream', hex: '#EBE0B5' },
  { code: 'H03', name: 'Yellow', hex: '#F1C826' },
  { code: 'H04', name: 'Orange', hex: '#E76224' },
  { code: 'H05', name: 'Red', hex: '#C4232E' },
  { code: 'H06', name: 'Pink', hex: '#EB77A4' },
  { code: 'H07', name: 'Purple', hex: '#6E3E8C' },
  { code: 'H08', name: 'Blue', hex: '#1F4E9E' },
  { code: 'H09', name: 'Light Blue', hex: '#3584C4' },
  { code: 'H10', name: 'Green', hex: '#217840' },
  { code: 'H11', name: 'Light Green', hex: '#55B66E' },
  { code: 'H12', name: 'Brown', hex: '#5C3B28' },
  { code: 'H17', name: 'Grey', hex: '#8E9298' },
  { code: 'H18', name: 'Black', hex: '#1B1C20' },
  { code: 'H20', name: 'Reddish Brown', hex: '#873726' },
  { code: 'H21', name: 'Light Brown', hex: '#A56A3F' },
  { code: 'H22', name: 'Christmas Red', hex: '#9E1E2B' },
  { code: 'H26', name: 'Flesh', hex: '#ECBD9C' },
  { code: 'H27', name: 'Beige', hex: '#CDB28A' },
  { code: 'H28', name: 'Dark Green', hex: '#185130' },
  { code: 'H29', name: 'Claret', hex: '#7A243C' },
  { code: 'H30', name: 'Burgundy', hex: '#5F1D2C' },
  { code: 'H31', name: 'Turquoise', hex: '#1A96AD' },
  { code: 'H33', name: 'Cerise', hex: '#CF3079' },
  { code: 'H43', name: 'Pastel Yellow', hex: '#F4E382' },
  { code: 'H44', name: 'Pastel Red', hex: '#EC6C68' },
  { code: 'H45', name: 'Pastel Purple', hex: '#A288C6' },
  { code: 'H46', name: 'Pastel Blue', hex: '#7EB4DF' },
  { code: 'H47', name: 'Pastel Green', hex: '#7CD19D' },
  { code: 'H48', name: 'Pastel Pink', hex: '#F3A8C7' },
  { code: 'H49', name: 'Azure', hex: '#276EB6' },
  { code: 'H60', name: 'Teddy Bear Brown', hex: '#C98A4B' },
  { code: 'H70', name: 'Light Grey', hex: '#BCBFC4' },
  { code: 'H71', name: 'Dark Grey', hex: '#4A4D54' },
  { code: 'H75', name: 'Tan', hex: '#B5885A' },
  { code: 'H76', name: 'Nougat', hex: '#875D42' },
  { code: 'H77', name: 'Eucalyptus', hex: '#7BA38C' },
  { code: 'H78', name: 'Apricot', hex: '#F49C69' },
  { code: 'H79', name: 'Dark Apricot', hex: '#E37D47' },
  { code: 'H82', name: 'Plum', hex: '#732E5B' },
  { code: 'H83', name: 'Petrol Blue', hex: '#1E5B70' },
  { code: 'H84', name: 'Olive', hex: '#646B33' },
];

// Official Artkal S-series 5 mm bead palette with S-codes & colour names
const RAW_ARTKAL: RawBeadSpec[] = [
  { code: 'S01', name: 'White', hex: '#F5F5F0' },
  { code: 'S02', name: 'Cream', hex: '#ECE2BC' },
  { code: 'S03', name: 'Yellow', hex: '#F5CD2A' },
  { code: 'S04', name: 'Orange', hex: '#EE6C26' },
  { code: 'S05', name: 'Red', hex: '#C8252E' },
  { code: 'S06', name: 'Pink', hex: '#EA739F' },
  { code: 'S07', name: 'Purple', hex: '#6D3B91' },
  { code: 'S08', name: 'Blue', hex: '#2253A5' },
  { code: 'S09', name: 'Light Blue', hex: '#4895D4' },
  { code: 'S10', name: 'Green', hex: '#1F7B43' },
  { code: 'S11', name: 'Mint', hex: '#6AC69A' },
  { code: 'S12', name: 'Brown', hex: '#5E3A26' },
  { code: 'S13', name: 'Black', hex: '#191A1E' },
  { code: 'S14', name: 'Grey', hex: '#8A8E96' },
  { code: 'S15', name: 'Dark Grey', hex: '#464950' },
  { code: 'S16', name: 'Light Grey', hex: '#C0C4CB' },
  { code: 'S18', name: 'Cherry Red', hex: '#A11D29' },
  { code: 'S20', name: 'Brick Red', hex: '#8C3527' },
  { code: 'S22', name: 'Caramel', hex: '#B4713E' },
  { code: 'S24', name: 'Skin', hex: '#EFC09F' },
  { code: 'S25', name: 'Sand', hex: '#CDB48F' },
  { code: 'S28', name: 'Dark Green', hex: '#164E2E' },
  { code: 'S31', name: 'Turquoise', hex: '#199EB4' },
  { code: 'S33', name: 'Magenta', hex: '#CC327D' },
  { code: 'S41', name: 'Pastel Yellow', hex: '#F7E78C' },
  { code: 'S44', name: 'Coral', hex: '#EC655C' },
  { code: 'S45', name: 'Lavender', hex: '#9E83C4' },
  { code: 'S46', name: 'Sky Blue', hex: '#7BB5E3' },
  { code: 'S47', name: 'Pastel Green', hex: '#84D4A0' },
  { code: 'S48', name: 'Blush Pink', hex: '#F5ACC9' },
  { code: 'S52', name: 'Cobalt', hex: '#2B6AC1' },
  { code: 'S55', name: 'Lime', hex: '#7DC23B' },
  { code: 'S58', name: 'Gold', hex: '#DDA126' },
  { code: 'S63', name: 'Rose', hex: '#D8486B' },
  { code: 'S72', name: 'Espresso', hex: '#3B251B' },
  { code: 'S75', name: 'Teal', hex: '#1A6E7B' },
  { code: 'S81', name: 'Plum', hex: '#682857' },
  { code: 'S85', name: 'Olive Green', hex: '#6A7336' },
  { code: 'S90', name: 'Apricot', hex: '#F29A63' },
  { code: 'S93', name: 'Periwinkle', hex: '#687DC2' },
];

export const BEAD_PALETTES: Record<BeadBrand, BeadColor[]> = {
  perler: compilePalette('perler', RAW_PERLER),
  hama: compilePalette('hama', RAW_HAMA),
  artkal: compilePalette('artkal', RAW_ARTKAL),
};

export interface BoardPreset {
  id: string;
  label: string;
  boardsX: number;
  boardsY: number;
  widthBeads: number;
  heightBeads: number;
  totalBeads: number;
}

export const BOARD_PRESETS: BoardPreset[] = [
  { id: '1x1', label: '1×1 Pegboard (29×29)', boardsX: 1, boardsY: 1, widthBeads: 29, heightBeads: 29, totalBeads: 841 },
  { id: '2x1', label: '2×1 Pegboards (58×29)', boardsX: 2, boardsY: 1, widthBeads: 58, heightBeads: 29, totalBeads: 1682 },
  { id: '2x2', label: '2×2 Pegboards (58×58)', boardsX: 2, boardsY: 2, widthBeads: 58, heightBeads: 58, totalBeads: 3364 },
  { id: '3x2', label: '3×2 Pegboards (87×58)', boardsX: 3, boardsY: 2, widthBeads: 87, heightBeads: 58, totalBeads: 5046 },
  { id: '3x3', label: '3×3 Pegboards (87×87)', boardsX: 3, boardsY: 3, widthBeads: 87, heightBeads: 87, totalBeads: 7569 },
];

export interface ShoppingListEntry {
  index: number;
  color: BeadColor;
  count: number;
  withSpare: number;
}

export interface BeadPatternResult {
  width: number;
  height: number;
  brand: BeadBrand;
  cells: BeadColor[];
  shoppingList: ShoppingListEntry[];
  colorIndexByCode: Record<string, number>;
  totalBeads: number;
  boardsX: number;
  boardsY: number;
  totalBoards: number;
}

/**
 * Finds the nearest official bead in the selected brand palette using CIE76 perceptual Lab distance.
 */
export function findNearestBeadColor(
  r: number,
  g: number,
  b: number,
  palette: BeadColor[]
): BeadColor {
  const [labL, labA, labB] = rgbToLab(r, g, b);
  let best = palette[0];
  let bestDistSq = Infinity;

  for (let i = 0; i < palette.length; i++) {
    const c = palette[i];
    const dL = labL - c.labL;
    const dA = labA - c.labA;
    const dB = labB - c.labB;
    const distSq = dL * dL + dA * dA + dB * dB;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      best = c;
    }
  }
  return best;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Quantizes an RGBA buffer (width * height * 4) onto the selected brand's bead palette,
 * with optional Floyd-Steinberg error-diffusion dithering and alpha-to-backdrop flattening.
 * Guarantees sum(shoppingList.map(i => i.count)) === width * height === cells.length.
 */
export function convertRgbaToBeadPattern(
  rgba: Uint8ClampedArray | number[],
  width: number,
  height: number,
  brand: BeadBrand,
  options?: {
    dithering?: boolean;
    backdropRgb?: [number, number, number];
  }
): BeadPatternResult {
  const palette = BEAD_PALETTES[brand];
  const dithering = options?.dithering ?? false;
  const backdrop = options?.backdropRgb ?? [palette[0].r, palette[0].g, palette[0].b];

  const totalBeads = width * height;
  const work = new Float32Array(totalBeads * 3);

  // Composite alpha against backdrop so every grid cell has solid RGB values
  for (let i = 0; i < totalBeads; i++) {
    const pIdx = i * 4;
    const alpha = rgba[pIdx + 3] / 255;
    work[i * 3] = rgba[pIdx] * alpha + backdrop[0] * (1 - alpha);
    work[i * 3 + 1] = rgba[pIdx + 1] * alpha + backdrop[1] * (1 - alpha);
    work[i * 3 + 2] = rgba[pIdx + 2] * alpha + backdrop[2] * (1 - alpha);
  }

  const cells: BeadColor[] = new Array(totalBeads);
  const countsMap = new Map<string, { color: BeadColor; count: number }>();

  const diffuse = (nx: number, ny: number, er: number, eg: number, eb: number, weight: number) => {
    if (nx < 0 || nx >= width || ny < 0 || ny >= height) return;
    const idx = (ny * width + nx) * 3;
    work[idx] = clampByte(work[idx] + er * weight);
    work[idx + 1] = clampByte(work[idx + 1] + eg * weight);
    work[idx + 2] = clampByte(work[idx + 2] + eb * weight);
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const r = clampByte(work[i * 3]);
      const g = clampByte(work[i * 3 + 1]);
      const b = clampByte(work[i * 3 + 2]);

      const chosen = findNearestBeadColor(r, g, b, palette);
      cells[i] = chosen;

      const existing = countsMap.get(chosen.code);
      if (existing) {
        existing.count += 1;
      } else {
        countsMap.set(chosen.code, { color: chosen, count: 1 });
      }

      if (dithering) {
        const er = r - chosen.r;
        const eg = g - chosen.g;
        const eb = b - chosen.b;
        diffuse(x + 1, y, er, eg, eb, 7 / 16);
        diffuse(x - 1, y + 1, er, eg, eb, 3 / 16);
        diffuse(x, y + 1, er, eg, eb, 5 / 16);
        diffuse(x + 1, y + 1, er, eg, eb, 1 / 16);
      }
    }
  }

  const sorted = Array.from(countsMap.values()).sort((a, b) => b.count - a.count || a.color.code.localeCompare(b.color.code));
  const colorIndexByCode: Record<string, number> = {};
  const shoppingList: ShoppingListEntry[] = sorted.map((item, idx) => {
    const index = idx + 1;
    colorIndexByCode[item.color.code] = index;
    return {
      index,
      color: item.color,
      count: item.count,
      withSpare: Math.ceil(item.count * 1.1),
    };
  });

  const boardsX = Math.ceil(width / PEGBOARD_SIDE);
  const boardsY = Math.ceil(height / PEGBOARD_SIDE);

  return {
    width,
    height,
    brand,
    cells,
    shoppingList,
    colorIndexByCode,
    totalBeads,
    boardsX,
    boardsY,
    totalBoards: boardsX * boardsY,
  };
}
