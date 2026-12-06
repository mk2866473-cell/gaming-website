/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Cs2YawGameId =
  | 'cs2'
  | 'csgo'
  | 'valorant'
  | 'apex'
  | 'overwatch2'
  | 'cod'
  | 'tf2';

export interface Cs2YawGameInfo {
  id: Cs2YawGameId;
  name: string;
  shortName: string;
  yaw: number;
  yawGroupLabel: string;
  precisionHint: string;
}

// === VERIFIED DATA §2 - SENSITIVITY & EDPI ===
// Yaw (degrees per mouse count at sens 1.0):
// CS2 / CS:GO / Apex Legends / TF2 = 0.022 · Valorant = 0.07 · Overwatch 2 / CoD = 0.0066.
export const CS2_YAW_GAMES: Cs2YawGameInfo[] = [
  {
    id: 'cs2',
    name: 'Counter-Strike 2 (CS2)',
    shortName: 'CS2',
    yaw: 0.022,
    yawGroupLabel: '0.022° / count',
    precisionHint: 'Native Source 2 engine m_yaw',
  },
  {
    id: 'valorant',
    name: 'Valorant',
    shortName: 'Valorant',
    yaw: 0.07,
    yawGroupLabel: '0.070° / count',
    precisionHint: 'Riot tactical shooter yaw (CS2 sens ≈ Val × 3.1818)',
  },
  {
    id: 'apex',
    name: 'Apex Legends',
    shortName: 'Apex Legends',
    yaw: 0.022,
    yawGroupLabel: '0.022° / count',
    precisionHint: '1:1 with CS2 & TF2 at equal DPI (Source engine heritage)',
  },
  {
    id: 'overwatch2',
    name: 'Overwatch 2',
    shortName: 'Overwatch 2',
    yaw: 0.0066,
    yawGroupLabel: '0.0066° / count',
    precisionHint: '1:1 with Call of Duty (CS2 sens ≈ OW2 ÷ 3.3333)',
  },
  {
    id: 'cod',
    name: 'Call of Duty (Warzone / MW3)',
    shortName: 'Call of Duty',
    yaw: 0.0066,
    yawGroupLabel: '0.0066° / count',
    precisionHint: '1:1 with Overwatch 2 at equal DPI',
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
    id: 'csgo',
    name: 'CS:GO (Legacy)',
    shortName: 'CS:GO',
    yaw: 0.022,
    yawGroupLabel: '0.022° / count',
    precisionHint: '1:1 identical m_yaw (0.022) with CS2',
  },
];

// Verified Pro Reference (ProSettings via SteamDB, 1 Dec 2026, 100 CS2 pros):
// median eDPI 832; median cm/360 51.7 cm; middle half 42.2–54.7 cm/360; most common DPIs 800 (48%) and 400 (45%).
// Reference only, not a target.
export const CS2_EDPI_PRO_REFERENCE = {
  sourceLabel: 'ProSettings data, 100 pros, Dec 2026 — reference only, not a target',
  checkedDate: '1 Dec 2026',
  sampleSize: 100,
  medianEdpi: 832,
  medianCm360: 51.7,
  middleHalfMinCm360: 42.2,
  middleHalfMaxCm360: 54.7,
  mostCommonDpis: [
    { dpi: 800, sharePct: 48, label: '800 DPI (48% of pros)' },
    { dpi: 400, sharePct: 45, label: '400 DPI (45% of pros)' },
  ],
  disclaimer:
    'ProSettings data, 100 pros, Dec 2026 — reference only, not a target. Personal comfort, mousepad dimensions, and grip style matter far more than copying pro configurations.',
};

export const CS2_COMMON_DPI_STEPS = [400, 800, 1200, 1600, 3200] as const;

export function getCs2YawGameById(id: Cs2YawGameId): Cs2YawGameInfo {
  return CS2_YAW_GAMES.find((g) => g.id === id) ?? CS2_YAW_GAMES[0];
}

// eDPI = DPI × in-game sens
export function calculateEdpi(dpi: number, sensitivity: number): number {
  return dpi * sensitivity;
}

// Inches per 360 = 360 ÷ (yaw × sens × DPI)
export function calculateInchesPer360(
  yaw: number,
  sensitivity: number,
  dpi: number
): number {
  const denom = yaw * sensitivity * dpi;
  if (!Number.isFinite(denom) || denom <= 0) return 0;
  return 360 / denom;
}

// cm/360 = 360 ÷ (yaw × sens × DPI) × 2.54.
// For CS2: cm/360 = 41,563.64 ÷ eDPI
export function calculateCmPer360(
  yaw: number,
  sensitivity: number,
  dpi: number
): number {
  return calculateInchesPer360(yaw, sensitivity, dpi) * 2.54;
}

export function calculateCs2CmPer360(edpi: number): number {
  if (!Number.isFinite(edpi) || edpi <= 0) return 0;
  return 41563.63636363636 / edpi;
}

export interface SensitivityConversionInput {
  fromGameId: Cs2YawGameId;
  toGameId: Cs2YawGameId;
  sourceSensitivity: number;
  sourceDpi: number;
  targetDpi: number;
}

export interface ConvertedGameRow {
  game: Cs2YawGameInfo;
  convertedSensitivity: number;
  convertedSensitivity2dp: string;
  convertedSensitivity3dp: string;
  targetDpi: number;
  targetEdpi: number;
  cmPer360: number;
  inchesPer360: number;
  isOneToOneWithSource: boolean;
}

export interface SensitivityConversionResult {
  sourceGame: Cs2YawGameInfo;
  targetGame: Cs2YawGameInfo;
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
  cmDifference: number;
  isExactPhysicalMatch: boolean;
  allGamesTable: ConvertedGameRow[];
}

// Converted sens = sens × (yaw_from ÷ yaw_to) × (DPI_from ÷ DPI_to); same DPI → DPI factor 1.
export function convertCs2YawSensitivity(
  input: SensitivityConversionInput
): SensitivityConversionResult {
  const sourceGame = getCs2YawGameById(input.fromGameId);
  const targetGame = getCs2YawGameById(input.toGameId);

  const safeSens = Math.max(0.0001, input.sourceSensitivity);
  const safeSourceDpi = Math.max(50, input.sourceDpi);
  const safeTargetDpi = Math.max(50, input.targetDpi);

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

  const sourceEdpi = calculateEdpi(safeSourceDpi, safeSens);
  const targetEdpi = calculateEdpi(safeTargetDpi, convertedSensitivity);

  const cmDifference = Math.abs(sourceCmPer360 - targetCmPer360);
  const isExactPhysicalMatch = cmDifference < 0.001;

  const allGamesTable: ConvertedGameRow[] = CS2_YAW_GAMES.map((game) => {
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
      targetEdpi: calculateEdpi(safeTargetDpi, sens),
      cmPer360: cm,
      inchesPer360: inches,
      isOneToOneWithSource:
        game.yaw === sourceGame.yaw && safeSourceDpi === safeTargetDpi,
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
    cmDifference,
    isExactPhysicalMatch,
    allGamesTable,
  };
}

export interface Cs2EdpiMetricsResult {
  dpi: number;
  sensitivity: number;
  edpi: number;
  cmPer360: number;
  cmPer360Formatted: string; // e.g. "51.95" (shows ≈ 52.0)
  cmPer360Approx: string; // "52.0"
  inchesPer360: number;
  proComparisonBand: 'faster-than-iqr' | 'in-middle-half' | 'slower-than-iqr';
  proComparisonLabel: string;
  diffFromMedianPct: number;
  diffFromMedianDirection: 'faster' | 'slower' | 'equal';
}

export function calculateCs2EdpiMetrics(
  dpi: number,
  sensitivity: number
): Cs2EdpiMetricsResult {
  const safeDpi = Math.max(50, dpi);
  const safeSens = Math.max(0.001, sensitivity);

  const edpi = calculateEdpi(safeDpi, safeSens);
  const cmPer360 = calculateCs2CmPer360(edpi);
  const inchesPer360 = cmPer360 / 2.54;

  const medianCm = CS2_EDPI_PRO_REFERENCE.medianCm360;
  const q1Cm = CS2_EDPI_PRO_REFERENCE.middleHalfMinCm360; // 42.2 cm (faster turn)
  const q3Cm = CS2_EDPI_PRO_REFERENCE.middleHalfMaxCm360; // 54.7 cm (slower turn)

  let proComparisonBand: 'faster-than-iqr' | 'in-middle-half' | 'slower-than-iqr' =
    'in-middle-half';
  let proComparisonLabel = 'Within the tracked pro middle-half (42.2–54.7 cm/360)';

  if (cmPer360 < q1Cm) {
    proComparisonBand = 'faster-than-iqr';
    proComparisonLabel = `Faster than the pro middle-half (< 42.2 cm/360; +${((q1Cm - cmPer360) / q1Cm * 100).toFixed(0)}% speed)`;
  } else if (cmPer360 > q3Cm) {
    proComparisonBand = 'slower-than-iqr';
    proComparisonLabel = `Slower than the pro middle-half (> 54.7 cm/360; +${((cmPer360 - q3Cm) / q3Cm * 100).toFixed(0)}% arm distance)`;
  }

  const diffFromMedian = cmPer360 - medianCm;
  const diffFromMedianPct = Math.abs((diffFromMedian / medianCm) * 100);
  const diffFromMedianDirection =
    Math.abs(diffFromMedian) < 0.2
      ? 'equal'
      : diffFromMedian < 0
      ? 'faster'
      : 'slower';

  return {
    dpi: safeDpi,
    sensitivity: safeSens,
    edpi,
    cmPer360,
    cmPer360Formatted: cmPer360.toFixed(2),
    cmPer360Approx: cmPer360.toFixed(1),
    inchesPer360,
    proComparisonBand,
    proComparisonLabel,
    diffFromMedianPct,
    diffFromMedianDirection,
  };
}

export interface DpiHelperRow {
  dpi: number;
  sensitivity: number;
  edpi: number;
  cmPer360: number;
  isPopularProDpi: boolean;
  proShareLabel?: string;
}

export function buildCs2DpiEquivalentRows(
  targetCm360: number
): DpiHelperRow[] {
  return CS2_COMMON_DPI_STEPS.map((dpi) => {
    // cm/360 = 41563.6364 / (dpi * sens) => sens = 41563.6364 / (dpi * cm)
    const sens = 41563.63636363636 / (dpi * targetCm360);
    const edpi = dpi * sens;
    const is800 = dpi === 800;
    const is400 = dpi === 400;

    return {
      dpi,
      sensitivity: sens,
      edpi,
      cmPer360: targetCm360,
      isPopularProDpi: is800 || is400,
      proShareLabel: is800 ? '48% of pros' : is400 ? '45% of pros' : undefined,
    };
  });
}
