/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CodYawGameId = 'cod' | 'cs2' | 'valorant' | 'apex' | 'overwatch2';

export interface CodYawGameInfo {
  id: CodYawGameId;
  name: string;
  shortName: string;
  yaw: number;
  yawLabel: string;
  note: string;
}

// === VERIFIED DATA §1 - SENSITIVITY & CM/360 ===
// Yaw (degrees per mouse count at sens 1.0):
// Call of Duty (all current titles + Warzone) / Overwatch 2: 0.0066
// CS2 / CS:GO / Apex Legends / TF2: 0.022
// Valorant: 0.07
// cm/360 = 360 / (yaw * sens * DPI) * 2.54 = 914.4 / (yaw * sens * DPI)
// For CoD this is 138,545.45 / (DPI * sens)
// Converted sens = sens * (yaw_from / yaw_to) * (DPI_from / DPI_to)

export const COD_YAW_GAMES: ReadonlyArray<CodYawGameInfo> = [
  {
    id: 'cod',
    name: 'Call of Duty (BO7 / MW4 / Warzone)',
    shortName: 'Call of Duty',
    yaw: 0.0066,
    yawLabel: '0.0066° / count',
    note: 'BO7, MW4, and Warzone share the exact 0.0066°/count mouse yaw (cm/360 = 138,545.45 ÷ eDPI)',
  },
  {
    id: 'cs2',
    name: 'CS2 (Counter-Strike 2)',
    shortName: 'CS2',
    yaw: 0.022,
    yawLabel: '0.022° / count',
    note: 'Source 2 engine m_yaw 0.022 (CoD sens = CS2 × 3.3333 at equal DPI)',
  },
  {
    id: 'valorant',
    name: 'Valorant',
    shortName: 'Valorant',
    yaw: 0.07,
    yawLabel: '0.070° / count',
    note: 'Riot tactical shooter yaw 0.07 (CoD sens = Valorant × 10.6061 at equal DPI)',
  },
  {
    id: 'apex',
    name: 'Apex Legends',
    shortName: 'Apex Legends',
    yaw: 0.022,
    yawLabel: '0.022° / count',
    note: 'Uses 0.022°/count yaw (matches CS2 1:1; CoD sens = Apex × 3.3333 at equal DPI)',
  },
  {
    id: 'overwatch2',
    name: 'Overwatch 2',
    shortName: 'Overwatch 2',
    yaw: 0.0066,
    yawLabel: '0.0066° / count',
    note: '1:1 identical 0.0066°/count yaw with Call of Duty at equal DPI',
  },
];

export const COD_CONTROLLER_NOTE =
  "CoD's controller stick sensitivity is a 0–20 scale driving response curves, not a yaw multiplier — there is no honest numeric conversion to/from it.";

export const COD_SHARED_YAW_NOTE =
  'BO7, MW4, and Warzone all share yaw 0.0066, so the same sensitivity + DPI produces the exact same cm/360 across all three titles.';

export const COD_COMMON_DPI_STEPS = [400, 800, 1200, 1600, 3200] as const;

export function getCodYawGameById(id: CodYawGameId): CodYawGameInfo {
  return COD_YAW_GAMES.find((g) => g.id === id) ?? COD_YAW_GAMES[0];
}

export function calculateCodEdpi(dpi: number, sensitivity: number): number {
  return dpi * sensitivity;
}

export function calculateCmPer360(yaw: number, sensitivity: number, dpi: number): number {
  const denom = yaw * sensitivity * dpi;
  if (!Number.isFinite(denom) || denom <= 0) return 0;
  return 914.4 / denom;
}

export function calculateInchesPer360(yaw: number, sensitivity: number, dpi: number): number {
  const denom = yaw * sensitivity * dpi;
  if (!Number.isFinite(denom) || denom <= 0) return 0;
  return 360 / denom;
}

export interface CodSensitivityInput {
  fromGameId: CodYawGameId;
  toGameId: CodYawGameId;
  sourceSensitivity: number;
  sourceDpi: number;
  targetDpi: number;
}

export interface CodMatrixRow {
  game: CodYawGameInfo;
  convertedSensitivity: number;
  convertedSensitivity2dp: string;
  convertedSensitivity3dp: string;
  targetDpi: number;
  targetEdpi: number;
  cmPer360: number;
  inchesPer360: number;
  isOneToOne: boolean;
}

export interface CodSensitivityResult {
  sourceGame: CodYawGameInfo;
  targetGame: CodYawGameInfo;
  sourceSensitivity: number;
  sourceDpi: number;
  targetDpi: number;
  convertedSensitivity: number;
  convertedSensitivity2dp: string;
  convertedSensitivity3dp: string;
  sourceEdpi: number;
  targetEdpi: number;
  sourceCmPer360: number;
  targetCmPer360: number;
  sourceInchesPer360: number;
  targetInchesPer360: number;
  isExactPhysicalMatch: boolean;
  matrixRows: CodMatrixRow[];
}

export function convertCodSensitivity(input: CodSensitivityInput): CodSensitivityResult {
  const sourceGame = getCodYawGameById(input.fromGameId);
  const targetGame = getCodYawGameById(input.toGameId);

  const safeSens = Math.max(0.0001, input.sourceSensitivity);
  const safeSourceDpi = Math.max(50, input.sourceDpi);
  const safeTargetDpi = Math.max(50, input.targetDpi);

  // Converted sens = sens * (yaw_from / yaw_to) * (DPI_from / DPI_to)
  const convertedSensitivity =
    safeSens * (sourceGame.yaw / targetGame.yaw) * (safeSourceDpi / safeTargetDpi);

  // Compute cm/360 using unrounded conversion so both sides match exactly
  const sourceCmPer360 = calculateCmPer360(sourceGame.yaw, safeSens, safeSourceDpi);
  const targetCmPer360 = calculateCmPer360(
    targetGame.yaw,
    convertedSensitivity,
    safeTargetDpi
  );

  const sourceInchesPer360 = calculateInchesPer360(
    sourceGame.yaw,
    safeSens,
    safeSourceDpi
  );
  const targetInchesPer360 = calculateInchesPer360(
    targetGame.yaw,
    convertedSensitivity,
    safeTargetDpi
  );

  const sourceEdpi = calculateCodEdpi(safeSourceDpi, safeSens);
  const targetEdpi = calculateCodEdpi(safeTargetDpi, convertedSensitivity);

  const isExactPhysicalMatch = Math.abs(sourceCmPer360 - targetCmPer360) < 0.001;

  const matrixRows: CodMatrixRow[] = COD_YAW_GAMES.map((game) => {
    const sens =
      safeSens * (sourceGame.yaw / game.yaw) * (safeSourceDpi / safeTargetDpi);
    const cm = calculateCmPer360(game.yaw, sens, safeTargetDpi);
    const inches = calculateInchesPer360(game.yaw, sens, safeTargetDpi);
    return {
      game,
      convertedSensitivity: sens,
      convertedSensitivity2dp: sens.toFixed(2),
      convertedSensitivity3dp: sens.toFixed(3),
      targetDpi: safeTargetDpi,
      targetEdpi: calculateCodEdpi(safeTargetDpi, sens),
      cmPer360: cm,
      inchesPer360: inches,
      isOneToOne: game.yaw === sourceGame.yaw && safeSourceDpi === safeTargetDpi,
    };
  });

  return {
    sourceGame,
    targetGame,
    sourceSensitivity: safeSens,
    sourceDpi: safeSourceDpi,
    targetDpi: safeTargetDpi,
    convertedSensitivity,
    convertedSensitivity2dp: convertedSensitivity.toFixed(2),
    convertedSensitivity3dp: convertedSensitivity.toFixed(3),
    sourceEdpi,
    targetEdpi,
    sourceCmPer360,
    targetCmPer360,
    sourceInchesPer360,
    targetInchesPer360,
    isExactPhysicalMatch,
    matrixRows,
  };
}

export const COD_COMMON_EQUIVALENT_DPIS = [400, 800, 1600, 3200] as const;

export type CodCmBandId = 'very-fast' | 'fast' | 'balanced' | 'slow' | 'very-slow';

export interface CodDescriptiveCmBand {
  id: CodCmBandId;
  label: string;
  rangeLabel: string;
  minCm: number;
  maxCm: number;
  description: string;
}

// Tool's own descriptive UI categories only — NOT recommendations and NOT pro data
export const COD_DESCRIPTIVE_CM360_BANDS: ReadonlyArray<CodDescriptiveCmBand> = [
  {
    id: 'very-fast',
    label: 'Very fast',
    rangeLabel: '15–25 cm/360',
    minCm: 15,
    maxCm: 25,
    description: 'Compact wrist-dominant swipe range (15–25 cm per full 360° turn).',
  },
  {
    id: 'fast',
    label: 'Fast',
    rangeLabel: '25–35 cm/360',
    minCm: 25,
    maxCm: 35,
    description: 'Agile turn range (25–35 cm per full 360° turn).',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    rangeLabel: '35–50 cm/360',
    minCm: 35,
    maxCm: 50,
    description: 'Mid-length arm/wrist range (35–50 cm per full 360° turn).',
  },
  {
    id: 'slow',
    label: 'Slow',
    rangeLabel: '50–70 cm/360',
    minCm: 50,
    maxCm: 70,
    description: 'Wide low-sensitivity arm sweep range (50–70 cm per full 360° turn).',
  },
  {
    id: 'very-slow',
    label: 'Very slow',
    rangeLabel: '70–100 cm/360',
    minCm: 70,
    maxCm: 100,
    description: 'Extra-wide full-pad sweep range (70–100 cm per full 360° turn).',
  },
];

export interface CodBandClassification {
  band: CodDescriptiveCmBand;
  outOfRangeNote: 'below-15' | 'above-100' | null;
}

export function classifyCodCmPer360Band(cmPer360: number): CodBandClassification {
  if (cmPer360 < 15) {
    return { band: COD_DESCRIPTIVE_CM360_BANDS[0], outOfRangeNote: 'below-15' };
  }
  if (cmPer360 < 25) {
    return { band: COD_DESCRIPTIVE_CM360_BANDS[0], outOfRangeNote: null };
  }
  if (cmPer360 < 35) {
    return { band: COD_DESCRIPTIVE_CM360_BANDS[1], outOfRangeNote: null };
  }
  if (cmPer360 < 50) {
    return { band: COD_DESCRIPTIVE_CM360_BANDS[2], outOfRangeNote: null };
  }
  if (cmPer360 < 70) {
    return { band: COD_DESCRIPTIVE_CM360_BANDS[3], outOfRangeNote: null };
  }
  if (cmPer360 <= 100) {
    return { band: COD_DESCRIPTIVE_CM360_BANDS[4], outOfRangeNote: null };
  }
  return { band: COD_DESCRIPTIVE_CM360_BANDS[4], outOfRangeNote: 'above-100' };
}

export function formatCodSensSmart(sens: number): string {
  const rounded2 = Number(sens.toFixed(2));
  if (Math.abs(rounded2 - Math.round(rounded2)) < 1e-6) {
    return rounded2.toFixed(1);
  }
  return String(rounded2);
}

export interface CodDpiEquivalentRow {
  dpi: number;
  sensitivity: number;
  sensitivityDisplay: string;
  sensitivity2dp: string;
  edpi: number;
  cmPer360: number;
}

export function buildCodDpiEquivalentRows(
  dpi: number,
  sensitivity: number
): CodDpiEquivalentRow[] {
  const edpi = calculateCodEdpi(dpi, sensitivity);
  const cmPer360 = calculateCmPer360(0.0066, sensitivity, dpi);
  return COD_COMMON_EQUIVALENT_DPIS.map((rowDpi) => {
    const equivSens = edpi / rowDpi;
    return {
      dpi: rowDpi,
      sensitivity: equivSens,
      sensitivityDisplay: formatCodSensSmart(equivSens),
      sensitivity2dp: equivSens.toFixed(2),
      edpi,
      cmPer360,
    };
  });
}

export interface CodEdpiMetrics {
  dpi: number;
  sensitivity: number;
  edpi: number;
  cmPer360: number;
  cmPer360Formatted: string;
  inchesPer360: number;
  bandClassification: CodBandClassification;
  dpiEquivalentRows: CodDpiEquivalentRow[];
}

export function calculateCodEdpiMetrics(dpi: number, sensitivity: number): CodEdpiMetrics {
  const safeDpi = Math.max(50, dpi);
  const safeSens = Math.max(0.0001, sensitivity);
  const edpi = calculateCodEdpi(safeDpi, safeSens);
  const cmPer360 = calculateCmPer360(0.0066, safeSens, safeDpi);
  const inchesPer360 = calculateInchesPer360(0.0066, safeSens, safeDpi);

  return {
    dpi: safeDpi,
    sensitivity: safeSens,
    edpi,
    cmPer360,
    cmPer360Formatted: cmPer360.toFixed(2),
    inchesPer360,
    bandClassification: classifyCodCmPer360Band(cmPer360),
    dpiEquivalentRows: buildCodDpiEquivalentRows(safeDpi, safeSens),
  };
}

export interface CodAdsInput {
  baseSensitivity: number;
  dpi: number;
  lowZoomMultiplier: number;
  highZoomMultiplier: number;
}

export interface CodAdsProfileMetrics {
  label: string;
  multiplier: number;
  effectiveSensitivity: number;
  effectiveSensitivityDisplay: string;
  effectiveSensitivity2dp: string;
  effectiveEdpi: number;
  cmPer360: number;
  cmPer360Formatted: string;
  inchesPer360: number;
  deltaFromHipfireCm: number;
  isIdenticalToHipfire: boolean;
}

export interface CodAdsResult {
  dpi: number;
  hipfire: CodAdsProfileMetrics;
  lowZoom: CodAdsProfileMetrics;
  highZoom: CodAdsProfileMetrics;
}

export function calculateCodAdsMetrics(input: CodAdsInput): CodAdsResult {
  const safeDpi = Math.max(50, input.dpi);
  const safeBaseSens = Math.max(0.0001, input.baseSensitivity);
  const safeLowMult = Math.max(0.01, input.lowZoomMultiplier);
  const safeHighMult = Math.max(0.01, input.highZoomMultiplier);

  const hipfireCm = calculateCmPer360(0.0066, safeBaseSens, safeDpi);

  const buildProfile = (label: string, multiplier: number): CodAdsProfileMetrics => {
    const effectiveSensitivity = safeBaseSens * multiplier;
    const cmPer360 = calculateCmPer360(0.0066, effectiveSensitivity, safeDpi);
    const inchesPer360 = calculateInchesPer360(0.0066, effectiveSensitivity, safeDpi);
    const isIdenticalToHipfire = Math.abs(multiplier - 1) < 1e-6;
    return {
      label,
      multiplier,
      effectiveSensitivity,
      effectiveSensitivityDisplay: formatCodSensSmart(effectiveSensitivity),
      effectiveSensitivity2dp: effectiveSensitivity.toFixed(2),
      effectiveEdpi: calculateCodEdpi(safeDpi, effectiveSensitivity),
      cmPer360,
      cmPer360Formatted: cmPer360.toFixed(2),
      inchesPer360,
      deltaFromHipfireCm: cmPer360 - hipfireCm,
      isIdenticalToHipfire,
    };
  };

  return {
    dpi: safeDpi,
    hipfire: buildProfile('Hipfire (Base)', 1.0),
    lowZoom: buildProfile('Low-Zoom ADS', safeLowMult),
    highZoom: buildProfile('High-Zoom ADS', safeHighMult),
  };
}

export type CodFinderBandChoice = CodCmBandId | 'custom';

export interface CodFinderInput {
  bandChoice: CodFinderBandChoice;
  customMinCm?: number;
  customMaxCm?: number;
  dpi: number;
}

export interface CodFinderResult {
  dpi: number;
  bandChoice: CodFinderBandChoice;
  bandLabel: string;
  minCm: number;
  maxCm: number;
  theoreticalMinSens: number;
  theoreticalMaxSens: number;
  theoreticalMinSens2dp: string;
  theoreticalMaxSens2dp: string;
  sensitivity: number;
  sensitivity2dp: string;
  edpi: number;
  cmPer360: number;
  cmPer360Formatted: string;
  inchesPer360: number;
  cs2EquivalentSens: number;
  cs2EquivalentSens2dp: string;
  cs2EquivalentSens3dp: string;
  valorantEquivalentSens: number;
  valorantEquivalentSens2dp: string;
  valorantEquivalentSens3dp: string;
}

export function getCodFinderBandBounds(
  bandChoice: CodFinderBandChoice,
  customMin?: number,
  customMax?: number
): { minCm: number; maxCm: number; label: string } {
  if (bandChoice === 'custom') {
    const rawMin = Math.max(5, customMin ?? 35);
    const rawMax = Math.max(rawMin + 1, customMax ?? 50);
    return {
      minCm: rawMin,
      maxCm: rawMax,
      label: `Custom (${rawMin.toFixed(0)}–${rawMax.toFixed(0)} cm/360)`,
    };
  }

  const band =
    COD_DESCRIPTIVE_CM360_BANDS.find((b) => b.id === bandChoice) ??
    COD_DESCRIPTIVE_CM360_BANDS[2]; // Balanced
  return {
    minCm: band.minCm,
    maxCm: band.maxCm,
    label: `${band.label} (${band.rangeLabel})`,
  };
}

export function generateCodSensitivityFinderResult(input: CodFinderInput): CodFinderResult {
  const safeDpi = Math.max(50, input.dpi);
  const { minCm, maxCm, label } = getCodFinderBandBounds(
    input.bandChoice,
    input.customMinCm,
    input.customMaxCm
  );

  // sensMin occurs at maxCm; sensMax occurs at minCm
  const theoreticalMinSens = 138545.45454545 / (safeDpi * maxCm);
  const theoreticalMaxSens = 138545.45454545 / (safeDpi * minCm);

  // For 2-decimal in-game values, ensure cmPer360 stays strictly inside [minCm, maxCm]
  const min2dp = Math.ceil(theoreticalMinSens * 100) / 100;
  const max2dp = Math.floor(theoreticalMaxSens * 100) / 100;

  let sens: number;
  if (min2dp <= max2dp) {
    const steps = Math.round((max2dp - min2dp) * 100);
    const step = Math.floor(Math.random() * (steps + 1));
    sens = Number((min2dp + step * 0.01).toFixed(2));
  } else {
    sens = Number(
      (theoreticalMinSens + Math.random() * (theoreticalMaxSens - theoreticalMinSens)).toFixed(3)
    );
  }

  const cmPer360 = calculateCmPer360(0.0066, sens, safeDpi);
  const inchesPer360 = calculateInchesPer360(0.0066, sens, safeDpi);
  const edpi = calculateCodEdpi(safeDpi, sens);

  // CS2 (yaw 0.022): Sens_CS2 = Sens_CoD * (0.0066 / 0.022) = Sens_CoD * 0.3
  const cs2Sens = sens * (0.0066 / 0.022);

  // Valorant (yaw 0.07): Sens_Val = Sens_CoD * (0.0066 / 0.07) = Sens_CoD * (33 / 350)
  const valSens = sens * (0.0066 / 0.07);

  return {
    dpi: safeDpi,
    bandChoice: input.bandChoice,
    bandLabel: label,
    minCm,
    maxCm,
    theoreticalMinSens,
    theoreticalMaxSens,
    theoreticalMinSens2dp: theoreticalMinSens.toFixed(2),
    theoreticalMaxSens2dp: theoreticalMaxSens.toFixed(2),
    sensitivity: sens,
    sensitivity2dp: sens.toFixed(2),
    edpi,
    cmPer360,
    cmPer360Formatted: cmPer360.toFixed(2),
    inchesPer360,
    cs2EquivalentSens: cs2Sens,
    cs2EquivalentSens2dp: cs2Sens.toFixed(2),
    cs2EquivalentSens3dp: cs2Sens.toFixed(3),
    valorantEquivalentSens: valSens,
    valorantEquivalentSens2dp: valSens.toFixed(2),
    valorantEquivalentSens3dp: valSens.toFixed(3),
  };
}


