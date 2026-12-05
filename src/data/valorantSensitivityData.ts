/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ValorantYawGameId =
  | 'valorant'
  | 'cs2'
  | 'csgo'
  | 'apex'
  | 'tf2'
  | 'overwatch2'
  | 'cod';

export interface ValorantYawGameInfo {
  id: ValorantYawGameId;
  name: string;
  shortName: string;
  yaw: number;
  yawGroupLabel: string;
  precisionHint: string;
}

// Verified §4 yaw constants (degrees per mouse count at sensitivity 1.0) ONLY.
export const VALORANT_YAW_GAMES: ValorantYawGameInfo[] = [
  {
    id: 'valorant',
    name: 'Valorant',
    shortName: 'Valorant',
    yaw: 0.07,
    yawGroupLabel: '0.07° / count',
    precisionHint: 'Riot tactical shooter yaw',
  },
  {
    id: 'cs2',
    name: 'Counter-Strike 2 (CS2)',
    shortName: 'CS2',
    yaw: 0.022,
    yawGroupLabel: '0.022° / count',
    precisionHint: '1:1 with CS:GO, Apex Legends & TF2 at equal DPI',
  },
  {
    id: 'csgo',
    name: 'Counter-Strike: Global Offensive (CS:GO)',
    shortName: 'CS:GO',
    yaw: 0.022,
    yawGroupLabel: '0.022° / count',
    precisionHint: '1:1 with CS2, Apex Legends & TF2 at equal DPI',
  },
  {
    id: 'apex',
    name: 'Apex Legends',
    shortName: 'Apex Legends',
    yaw: 0.022,
    yawGroupLabel: '0.022° / count',
    precisionHint: '1:1 with CS2, CS:GO & TF2 at equal DPI',
  },
  {
    id: 'tf2',
    name: 'Team Fortress 2 (TF2)',
    shortName: 'TF2',
    yaw: 0.022,
    yawGroupLabel: '0.022° / count',
    precisionHint: '1:1 with CS2, CS:GO & Apex Legends at equal DPI',
  },
  {
    id: 'overwatch2',
    name: 'Overwatch 2',
    shortName: 'Overwatch 2',
    yaw: 0.0066,
    yawGroupLabel: '0.0066° / count',
    precisionHint: '1:1 with Call of Duty at equal DPI',
  },
  {
    id: 'cod',
    name: 'Call of Duty (CoD)',
    shortName: 'Call of Duty',
    yaw: 0.0066,
    yawGroupLabel: '0.0066° / count',
    precisionHint: '1:1 with Overwatch 2 at equal DPI',
  },
];

export const VALORANT_EDPI_PRO_REFERENCE = {
  sourceLabel: 'ProSettings via SteamDB',
  checkedDate: '1 Dec 2026',
  sampleSize: 100,
  medianCm360: 60.5,
  middleHalfMinCm360: 46.7,
  middleHalfMaxCm360: 72.9,
  disclaimer:
    'Descriptive reference only (100 tracked Valorant pros via ProSettings / SteamDB, 1 Dec 2026) — not a recommended sensitivity or "best settings" target.',
};

export const VALORANT_COMMON_DPI_STEPS = [400, 800, 1600] as const;

export const VALORANT_DPI_REFERENCE_CM_TARGETS = [
  { id: 'fast-edge', label: 'Middle-Half Lower Bound', cm360: 46.7 },
  { id: 'median', label: 'Tracked Pro Median', cm360: 60.5 },
  { id: 'slow-edge', label: 'Middle-Half Upper Bound', cm360: 72.9 },
] as const;

export function getYawGameById(id: ValorantYawGameId): ValorantYawGameInfo {
  return VALORANT_YAW_GAMES.find((g) => g.id === id) ?? VALORANT_YAW_GAMES[0];
}

export function calculateEdpi(dpi: number, sensitivity: number): number {
  return dpi * sensitivity;
}

export function calculateInchesPer360(
  yaw: number,
  sensitivity: number,
  dpi: number
): number {
  const denom = yaw * sensitivity * dpi;
  if (!Number.isFinite(denom) || denom <= 0) return 0;
  return 360 / denom;
}

export function calculateCmPer360(
  yaw: number,
  sensitivity: number,
  dpi: number
): number {
  return calculateInchesPer360(yaw, sensitivity, dpi) * 2.54;
}

export function solveValorantSensForCm360(
  targetCm360: number,
  dpi: number,
  yaw = 0.07
): number {
  const denom = yaw * dpi * targetCm360;
  if (!Number.isFinite(denom) || denom <= 0) return 0;
  return (360 * 2.54) / denom;
}

export interface SensitivityConversionInput {
  fromGameId: ValorantYawGameId;
  toGameId: ValorantYawGameId;
  sourceSensitivity: number;
  sourceDpi: number;
  targetDpi: number;
}

export interface ConvertedGameRow {
  game: ValorantYawGameInfo;
  convertedSensitivity: number;
  convertedSensitivity3dp: string;
  convertedSensitivity2dp: string;
  targetDpi: number;
  targetEdpi: number;
  cmPer360: number;
  inchesPer360: number;
  isOneToOneWithSource: boolean;
}

export interface SensitivityConversionResult {
  sourceGame: ValorantYawGameInfo;
  targetGame: ValorantYawGameInfo;
  sourceSensitivity: number;
  sourceDpi: number;
  targetDpi: number;
  convertedSensitivity: number;
  convertedSensitivity3dp: string;
  convertedSensitivity2dp: string;
  sourceEdpi: number;
  targetEdpi: number;
  sourceCmPer360: number;
  targetCmPer360: number;
  sourceInchesPer360: number;
  targetInchesPer360: number;
  allGamesTable: ConvertedGameRow[];
}

export function convertValorantYawSensitivity(
  input: SensitivityConversionInput
): SensitivityConversionResult {
  const sourceGame = getYawGameById(input.fromGameId);
  const targetGame = getYawGameById(input.toGameId);

  const safeSens = Math.max(0.0001, input.sourceSensitivity);
  const safeSourceDpi = Math.max(50, input.sourceDpi);
  const safeTargetDpi = Math.max(50, input.targetDpi);

  // §4: converted sens = sens × (yaw_from ÷ yaw_to) × (DPI_from ÷ DPI_to)
  const convertedSensitivity =
    safeSens * (sourceGame.yaw / targetGame.yaw) * (safeSourceDpi / safeTargetDpi);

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

  const allGamesTable: ConvertedGameRow[] = VALORANT_YAW_GAMES.map((game) => {
    const sens =
      safeSens * (sourceGame.yaw / game.yaw) * (safeSourceDpi / safeTargetDpi);
    const cm = calculateCmPer360(game.yaw, sens, safeTargetDpi);
    const inches = calculateInchesPer360(game.yaw, sens, safeTargetDpi);
    return {
      game,
      convertedSensitivity: sens,
      convertedSensitivity3dp: sens.toFixed(3),
      convertedSensitivity2dp: sens.toFixed(2),
      targetDpi: safeTargetDpi,
      targetEdpi: calculateEdpi(safeTargetDpi, sens),
      cmPer360: cm,
      inchesPer360: inches,
      isOneToOneWithSource:
        Math.abs(sourceGame.yaw - game.yaw) < 1e-9 && safeSourceDpi === safeTargetDpi,
    };
  });

  return {
    sourceGame,
    targetGame,
    sourceSensitivity: safeSens,
    sourceDpi: safeSourceDpi,
    targetDpi: safeTargetDpi,
    convertedSensitivity,
    convertedSensitivity3dp: convertedSensitivity.toFixed(3),
    convertedSensitivity2dp: convertedSensitivity.toFixed(2),
    sourceEdpi: calculateEdpi(safeSourceDpi, safeSens),
    targetEdpi: calculateEdpi(safeTargetDpi, convertedSensitivity),
    sourceCmPer360,
    targetCmPer360,
    sourceInchesPer360,
    targetInchesPer360,
    allGamesTable,
  };
}

export type ProRangeBandPosition = 'below' | 'inside' | 'above';

export interface ValorantEdpiResult {
  dpi: number;
  sensitivity: number;
  edpi: number;
  cmPer360: number;
  inchesPer360: number;
  cmPer180: number;
  proBandPosition: ProRangeBandPosition;
  proBandHeadline: string;
  proBandDescription: string;
  deltaFromMedianCm: number;
}

export function calculateValorantEdpiMetrics(
  dpiInput: number,
  sensitivityInput: number
): ValorantEdpiResult {
  const dpi = Math.max(50, dpiInput);
  const sensitivity = Math.max(0.0001, sensitivityInput);
  const edpi = calculateEdpi(dpi, sensitivity);
  const cmPer360 = calculateCmPer360(0.07, sensitivity, dpi);
  const inchesPer360 = calculateInchesPer360(0.07, sensitivity, dpi);
  const displayedCm = Number(cmPer360.toFixed(1));

  let proBandPosition: ProRangeBandPosition;
  let proBandHeadline: string;
  let proBandDescription: string;

  if (displayedCm < VALORANT_EDPI_PRO_REFERENCE.middleHalfMinCm360) {
    proBandPosition = 'below';
    proBandHeadline = 'Below Middle-Half Range (< 46.7 cm/360)';
    proBandDescription =
      'Shorter turn distance (higher turn speed) than the 46.7–72.9 cm/360 middle half observed across 100 tracked pros.';
  } else if (displayedCm <= VALORANT_EDPI_PRO_REFERENCE.middleHalfMaxCm360) {
    proBandPosition = 'inside';
    proBandHeadline = 'Inside Middle-Half Range (46.7–72.9 cm/360)';
    proBandDescription =
      'Falls within the 46.7–72.9 cm/360 middle half observed across 100 tracked pros (descriptive comparison only).';
  } else {
    proBandPosition = 'above';
    proBandHeadline = 'Above Middle-Half Range (> 72.9 cm/360)';
    proBandDescription =
      'Longer turn distance (lower turn speed) than the 46.7–72.9 cm/360 middle half observed across 100 tracked pros.';
  }

  return {
    dpi,
    sensitivity,
    edpi,
    cmPer360,
    inchesPer360,
    cmPer180: cmPer360 / 2,
    proBandPosition,
    proBandHeadline,
    proBandDescription,
    deltaFromMedianCm: cmPer360 - VALORANT_EDPI_PRO_REFERENCE.medianCm360,
  };
}

export interface DpiReferenceRow {
  dpi: number;
  sensAt46_7: number;
  edpiAt46_7: number;
  sensAt60_5: number;
  edpiAt60_5: number;
  sensAt72_9: number;
  edpiAt72_9: number;
}

export function buildCommonDpiReferenceRows(): DpiReferenceRow[] {
  return VALORANT_COMMON_DPI_STEPS.map((dpi) => {
    const sensAt46_7 = solveValorantSensForCm360(46.7, dpi, 0.07);
    const sensAt60_5 = solveValorantSensForCm360(60.5, dpi, 0.07);
    const sensAt72_9 = solveValorantSensForCm360(72.9, dpi, 0.07);
    return {
      dpi,
      sensAt46_7,
      edpiAt46_7: dpi * sensAt46_7,
      sensAt60_5,
      edpiAt60_5: dpi * sensAt60_5,
      sensAt72_9,
      edpiAt72_9: dpi * sensAt72_9,
    };
  });
}
