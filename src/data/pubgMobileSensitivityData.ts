/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PubgSliderGroupId =
  | 'free_look'
  | 'camera'
  | 'ads'
  | 'gyroscope'
  | 'ads_gyroscope';

export type PubgGyroMode = 'off' | 'scope_on' | 'always_on';
export type PubgFpsOption = 40 | 60 | 90 | 120;
export type PubgFingerCount = 2 | 3 | 4 | 5;
export type PubgPlaystyle = 'balanced';
export type Pubg6xZoomMode = '6x' | '3x';

export type PubgScopeRowId =
  | 'tpp_no_scope'
  | 'fpp_no_scope'
  | 'tpp_aim'
  | 'fpp_aim'
  | 'red_dot'
  | '2x'
  | '3x'
  | '4x'
  | '6x'
  | '8x';

export type PubgFreeLookRowId =
  | 'tpp_character_vehicle'
  | 'fpp_character'
  | 'parachuting';

export type PubgSanityBandKey =
  | 'no_scope'
  | 'red_dot'
  | '2x'
  | '3x'
  | '4x'
  | '6x'
  | '8x';

export interface PubgSliderGroupMeta {
  id: PubgSliderGroupId;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  description: string;
}

export interface PubgSanityBounds {
  min: number;
  max: number;
}

export interface PubgSanityRangeEntry {
  band: PubgSanityBandKey;
  label: string;
  camera: PubgSanityBounds;
  ads: PubgSanityBounds;
  gyro: PubgSanityBounds;
}

export interface PubgScopeReferenceRow {
  id: PubgScopeRowId;
  label: string;
  shortLabel: string;
  sanityBand: PubgSanityBandKey | null;
  camera: number;
  ads: number;
  gyroscope: number;
  adsGyroscope: number;
}

export interface PubgFreeLookReferenceRow {
  id: PubgFreeLookRowId;
  label: string;
  presetRangeLabel: string;
  presetMin: number;
  presetMax: number;
  defaultValue: number;
  isPreset: true;
}

export interface PubgSensitivityCellResult {
  rawValue: number;
  value: number;
  clamped: boolean;
  clampReason: 'none' | 'system_bounds' | 'sanity_range';
  sanityRange: PubgSanityBounds | null;
  systemBounds: PubgSanityBounds;
  presetSanityNote?: string;
}

export interface PubgGeneratedScopeRow {
  id: PubgScopeRowId;
  label: string;
  shortLabel: string;
  sanityBand: PubgSanityBandKey | null;
  activeSanityLabel: string | null;
  camera: PubgSensitivityCellResult;
  ads: PubgSensitivityCellResult;
  gyroscope: PubgSensitivityCellResult;
  adsGyroscope: PubgSensitivityCellResult;
}

export interface PubgGeneratedFreeLookRow {
  id: PubgFreeLookRowId;
  label: string;
  presetRangeLabel: string;
  value: number;
  systemBounds: PubgSanityBounds;
  isPreset: true;
}

export interface PubgGeneratorInput {
  screenSizeInches: number;
  fps: PubgFpsOption;
  fingers: PubgFingerCount;
  gyroMode: PubgGyroMode;
  playstyle: PubgPlaystyle;
  zoom6xMode: Pubg6xZoomMode;
  /** Single-source rule of thumb: non-gyro ADS runs 15–25% higher (default 20%). */
  nonGyroAdsBoostPct?: number;
  /** Whether to clamp generated outputs to §1b sanity ranges (default true). */
  enforceSanityRanges?: boolean;
}

export interface PubgGeneratorOutput {
  input: Required<PubgGeneratorInput>;
  isExactCommunityPreset: boolean;
  modelMultipliers: {
    cameraAdsFpsFactor: number;
    gyroFpsFactor: number;
    screenFactor: number;
    fingerFactor: number;
    nonGyroAdsFactor: number;
  };
  freeLookRows: PubgGeneratedFreeLookRow[];
  scopeRows: PubgGeneratedScopeRow[];
  clampedEntries: Array<{
    rowId: PubgScopeRowId;
    rowLabel: string;
    group: 'Camera' | 'ADS' | 'Gyroscope' | 'ADS Gyroscope';
    rawValue: number;
    clampedValue: number;
    min: number;
    max: number;
  }>;
}

export const PUBG_SYSTEM_BOUNDS = {
  cameraMin: 1,
  cameraMax: 300,
  adsMin: 1,
  adsMax: 300,
  gyroMin: 1,
  gyroMax: 400,
} as const;

export const PUBG_FPS_OPTIONS: ReadonlyArray<PubgFpsOption> = [40, 60, 90, 120];
export const PUBG_FINGER_OPTIONS: ReadonlyArray<PubgFingerCount> = [2, 3, 4, 5];

export const PUBG_GYRO_MODES: ReadonlyArray<{
  id: PubgGyroMode;
  label: string;
  description: string;
}> = [
  {
    id: 'off',
    label: 'Off',
    description: 'Gyroscope disabled; aiming and recoil rely on thumb/finger ADS swipes.',
  },
  {
    id: 'scope_on',
    label: 'Scope On',
    description: 'Gyroscope activates only while scoped in / aiming.',
  },
  {
    id: 'always_on',
    label: 'Always On',
    description: 'Gyroscope stays active for both hipfire camera and scoped ADS.',
  },
];

export const PUBG_SLIDER_GROUPS: ReadonlyArray<PubgSliderGroupMeta> = [
  {
    id: 'free_look',
    label: 'Camera Sensitivity (Free Look)',
    shortLabel: 'Free Look',
    min: PUBG_SYSTEM_BOUNDS.cameraMin,
    max: PUBG_SYSTEM_BOUNDS.cameraMax,
    description: 'Eye icon look-around camera for Character, Vehicle, and Parachuting (1–300%).',
  },
  {
    id: 'camera',
    label: 'Camera Sensitivity',
    shortLabel: 'Camera',
    min: PUBG_SYSTEM_BOUNDS.cameraMin,
    max: PUBG_SYSTEM_BOUNDS.cameraMax,
    description: 'Swipe speed when looking around or panning while scoped without firing (1–300%).',
  },
  {
    id: 'ads',
    label: 'ADS Sensitivity',
    shortLabel: 'ADS',
    min: PUBG_SYSTEM_BOUNDS.adsMin,
    max: PUBG_SYSTEM_BOUNDS.adsMax,
    description: 'Swipe sensitivity while actively firing / spraying to pull down recoil (1–300%).',
  },
  {
    id: 'gyroscope',
    label: 'Gyroscope Sensitivity',
    shortLabel: 'Gyroscope',
    min: PUBG_SYSTEM_BOUNDS.gyroMin,
    max: PUBG_SYSTEM_BOUNDS.gyroMax,
    description: 'Device tilt sensitivity while not firing; modes: Off / Scope On / Always On (1–400%).',
  },
  {
    id: 'ads_gyroscope',
    label: 'ADS Gyroscope Sensitivity',
    shortLabel: 'ADS Gyro',
    min: PUBG_SYSTEM_BOUNDS.gyroMin,
    max: PUBG_SYSTEM_BOUNDS.gyroMax,
    description: 'Device tilt sensitivity while actively firing / spraying (1–400%).',
  },
];

/**
 * §1a Reference profile — COMMUNITY PRESET
 * Starting values (not official Krafton defaults; Krafton publishes no recommended values).
 * Standard 6.5" phone, 90 FPS, 4 fingers, gyroscope Always On, balanced playstyle.
 */
export const PUBG_COMMUNITY_PRESET_DEFAULT_INPUT: Required<PubgGeneratorInput> = {
  screenSizeInches: 6.5,
  fps: 90,
  fingers: 4,
  gyroMode: 'always_on',
  playstyle: 'balanced',
  zoom6xMode: '6x',
  nonGyroAdsBoostPct: 20,
  enforceSanityRanges: true,
};

export const PUBG_FREE_LOOK_PRESET_ROWS: ReadonlyArray<PubgFreeLookReferenceRow> = [
  {
    id: 'tpp_character_vehicle',
    label: '3rd Person (Character, Vehicle)',
    presetRangeLabel: '≈129–133%',
    presetMin: 129,
    presetMax: 133,
    defaultValue: 131,
    isPreset: true,
  },
  {
    id: 'fpp_character',
    label: '1st Person (Character)',
    presetRangeLabel: '≈110–113%',
    presetMin: 110,
    presetMax: 113,
    defaultValue: 112,
    isPreset: true,
  },
  {
    id: 'parachuting',
    label: 'Camera (Parachuting)',
    presetRangeLabel: '≈115–118%',
    presetMin: 115,
    presetMax: 118,
    defaultValue: 116,
    isPreset: true,
  },
];

export const PUBG_COMMUNITY_PRESET_ROWS: ReadonlyArray<PubgScopeReferenceRow> = [
  {
    id: 'tpp_no_scope',
    label: 'TPP No Scope',
    shortLabel: 'TPP No Scope',
    sanityBand: 'no_scope',
    camera: 120,
    ads: 100,
    gyroscope: 300,
    adsGyroscope: 300,
  },
  {
    id: 'fpp_no_scope',
    label: 'FPP No Scope',
    shortLabel: 'FPP No Scope',
    sanityBand: 'no_scope',
    camera: 105,
    ads: 92,
    gyroscope: 300,
    adsGyroscope: 300,
  },
  {
    id: 'tpp_aim',
    label: 'TPP Aim',
    shortLabel: 'TPP Aim',
    sanityBand: null,
    camera: 105,
    ads: 100,
    gyroscope: 300,
    adsGyroscope: 300,
  },
  {
    id: 'fpp_aim',
    label: 'FPP Aim',
    shortLabel: 'FPP Aim',
    sanityBand: null,
    camera: 92,
    ads: 92,
    gyroscope: 300,
    adsGyroscope: 300,
  },
  {
    id: 'red_dot',
    label: 'Red Dot / Holographic / Iron Sight / Canted Sight',
    shortLabel: 'Red Dot / 1x',
    sanityBand: 'red_dot',
    camera: 55,
    ads: 52,
    gyroscope: 290,
    adsGyroscope: 290,
  },
  {
    id: '2x',
    label: '2x',
    shortLabel: '2x',
    sanityBand: '2x',
    camera: 35,
    ads: 36,
    gyroscope: 280,
    adsGyroscope: 280,
  },
  {
    id: '3x',
    label: '3x (incl. Win94)',
    shortLabel: '3x / Win94',
    sanityBand: '3x',
    camera: 25,
    ads: 26,
    gyroscope: 230,
    adsGyroscope: 230,
  },
  {
    id: '4x',
    label: '4x (incl. VSS)',
    shortLabel: '4x / VSS',
    sanityBand: '4x',
    camera: 19,
    ads: 21,
    gyroscope: 190,
    adsGyroscope: 190,
  },
  {
    id: '6x',
    label: '6x',
    shortLabel: '6x',
    sanityBand: '6x',
    camera: 12,
    ads: 14,
    gyroscope: 110,
    adsGyroscope: 115,
  },
  {
    id: '8x',
    label: '8x',
    shortLabel: '8x',
    sanityBand: '8x',
    camera: 9,
    ads: 11,
    gyroscope: 85,
    adsGyroscope: 90,
  },
];

/**
 * §1b Sanity ranges (used to bound generator output and flag out-of-range values)
 */
export const PUBG_SANITY_RANGES: Record<PubgSanityBandKey, PubgSanityRangeEntry> = {
  no_scope: {
    band: 'no_scope',
    label: 'No Scope',
    camera: { min: 100, max: 150 },
    ads: { min: 90, max: 130 },
    gyro: { min: 300, max: 400 },
  },
  red_dot: {
    band: 'red_dot',
    label: 'Red Dot / 1x',
    camera: { min: 30, max: 70 },
    ads: { min: 50, max: 70 },
    gyro: { min: 250, max: 365 },
  },
  '2x': {
    band: '2x',
    label: '2x',
    camera: { min: 25, max: 50 },
    ads: { min: 35, max: 50 },
    gyro: { min: 220, max: 330 },
  },
  '3x': {
    band: '3x',
    label: '3x',
    camera: { min: 20, max: 40 },
    ads: { min: 25, max: 35 },
    gyro: { min: 170, max: 275 },
  },
  '4x': {
    band: '4x',
    label: '4x',
    camera: { min: 15, max: 30 },
    ads: { min: 20, max: 30 },
    gyro: { min: 140, max: 250 },
  },
  '6x': {
    band: '6x',
    label: '6x',
    camera: { min: 10, max: 25 },
    ads: { min: 15, max: 25 },
    gyro: { min: 100, max: 180 },
  },
  '8x': {
    band: '8x',
    label: '8x',
    camera: { min: 6, max: 18 },
    ads: { min: 10, max: 15 },
    gyro: { min: 55, max: 120 },
  },
};

export const PUBG_SOURCED_GUIDANCE = {
  communityPresetNote:
    'Starting values are a Community Preset for a standard 6.5″ phone at 90 FPS, 4 fingers, gyroscope Always On, and balanced playstyle — not official Krafton defaults (Krafton publishes no recommended values).',
  builderModelNote:
    'Per-input adjustment coefficients (screen size, FPS, finger count) are a transparent builder’s interpolation model — no source publishes a complete formula.',
  fpsSourcedBehavior:
    'Sourced behavior: higher FPS raises sensitivity values slightly (published per-FPS columns for one device show TPP No Scope Camera moving 111 @40 FPS → 114 @60 FPS → 118 @90 FPS).',
  nonGyroAdsRuleOfThumb:
    'Non-gyro players: ADS typically runs 15–25% higher than gyro profiles to compensate for thumb-only recoil control (single-source rule of thumb).',
  zoom6xNote:
    'The 6x scope can be zoomed down to 3x in-game. Always confirm whether your 6x row is tuned for full 6x magnification or for zoomed-down 3x AR sprays.',
  cloudShareCodeTitle: 'How 19-Digit Cloud Share Codes Work',
  cloudShareCodeExplanation:
    '19-digit cloud share codes are issued exclusively by Krafton’s servers when a player uploads a layout from inside PUBG Mobile or BGMI; no external website can mint a valid Krafton cloud code. Enter the numeric values below in-game, then upload your layout to generate your personal code.',
  cloudShareCodePath: 'Settings → Sensitivity → Cloud Management → Search Method',
  testAndFixRule:
    'Adjust one slider at a time in ±5% steps and re-test in Training Ground before changing another scope.',
} as const;

export function clampToBounds(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function getSanityBoundsForCell(
  band: PubgSanityBandKey | null,
  column: 'camera' | 'ads' | 'gyroscope' | 'adsGyroscope'
): PubgSanityBounds | null {
  if (!band) return null;
  const entry = PUBG_SANITY_RANGES[band];
  if (column === 'camera') return entry.camera;
  if (column === 'ads') return entry.ads;
  return entry.gyro;
}

export function getSystemBoundsForColumn(
  column: 'camera' | 'ads' | 'gyroscope' | 'adsGyroscope'
): PubgSanityBounds {
  if (column === 'camera') {
    return { min: PUBG_SYSTEM_BOUNDS.cameraMin, max: PUBG_SYSTEM_BOUNDS.cameraMax };
  }
  if (column === 'ads') {
    return { min: PUBG_SYSTEM_BOUNDS.adsMin, max: PUBG_SYSTEM_BOUNDS.adsMax };
  }
  return { min: PUBG_SYSTEM_BOUNDS.gyroMin, max: PUBG_SYSTEM_BOUNDS.gyroMax };
}

export function evaluateAndClampCell(
  rawFloat: number,
  band: PubgSanityBandKey | null,
  column: 'camera' | 'ads' | 'gyroscope' | 'adsGyroscope',
  enforceSanity: boolean
): PubgSensitivityCellResult {
  const systemBounds = getSystemBoundsForColumn(column);
  const sanityRange = getSanityBoundsForCell(band, column);
  const roundedRaw = Math.round(rawFloat);

  let value = roundedRaw;
  let clamped = false;
  let clampReason: PubgSensitivityCellResult['clampReason'] = 'none';

  // First enforce §1b sanity range if enabled and available
  if (enforceSanity && sanityRange) {
    if (value < sanityRange.min) {
      value = sanityRange.min;
      clamped = true;
      clampReason = 'sanity_range';
    } else if (value > sanityRange.max) {
      value = sanityRange.max;
      clamped = true;
      clampReason = 'sanity_range';
    }
  }

  // Always enforce system hard bounds (1–300% Camera/ADS, 1–400% Gyro)
  if (value < systemBounds.min) {
    value = systemBounds.min;
    clamped = true;
    clampReason = 'system_bounds';
  } else if (value > systemBounds.max) {
    value = systemBounds.max;
    clamped = true;
    clampReason = 'system_bounds';
  }

  return {
    rawValue: roundedRaw,
    value,
    clamped,
    clampReason,
    sanityRange,
    systemBounds,
  };
}

/**
 * Builder's interpolation coefficients anchored to:
 * 1) Default §1a inputs (6.5", 90 FPS, 4 fingers, Always On, Balanced) -> exact 1.000 multipliers
 * 2) Sourced FPS progression (111 @40 -> 114 @60 -> 118 @90 => 0.941 / 0.966 / 1.000)
 * 3) Published reference device check (6.7", 60 FPS, gyro on -> Red Dot Cam 53%, 3x Cam 24%, 3x ADS 25%, 8x ADS Gyro 89%)
 */
export function getBuilderModelMultipliers(input: Required<PubgGeneratorInput>) {
  const clampedScreen = Math.min(13.0, Math.max(4.7, input.screenSizeInches));

  const cameraAdsFpsMap: Record<PubgFpsOption, number> = {
    40: 0.941,
    60: 0.966,
    90: 1.0,
    120: 1.025,
  };

  const gyroFpsMap: Record<PubgFpsOption, number> = {
    40: 0.975,
    60: 0.988,
    90: 1.0,
    120: 1.015,
  };

  const fingerFactorMap: Record<PubgFingerCount, number> = {
    2: 1.04,
    3: 1.02,
    4: 1.0,
    5: 0.98,
  };

  const cameraAdsFpsFactor = cameraAdsFpsMap[input.fps];
  const gyroFpsFactor = gyroFpsMap[input.fps];
  const screenFactor = Number((1 + (6.5 - clampedScreen) * 0.02).toFixed(4));
  const fingerFactor = fingerFactorMap[input.fingers];

  const boundedBoost = Math.min(25, Math.max(15, input.nonGyroAdsBoostPct));
  const nonGyroAdsFactor = input.gyroMode === 'off' ? 1 + boundedBoost / 100 : 1.0;

  return {
    cameraAdsFpsFactor,
    gyroFpsFactor,
    screenFactor,
    fingerFactor,
    nonGyroAdsFactor,
  };
}

export function generatePubgSensitivityProfile(
  rawInput: PubgGeneratorInput
): PubgGeneratorOutput {
  const input: Required<PubgGeneratorInput> = {
    screenSizeInches: Math.min(13.0, Math.max(4.7, Number(rawInput.screenSizeInches) || 6.5)),
    fps: rawInput.fps,
    fingers: rawInput.fingers,
    gyroMode: rawInput.gyroMode,
    playstyle: 'balanced',
    zoom6xMode: rawInput.zoom6xMode,
    nonGyroAdsBoostPct: Math.min(25, Math.max(15, rawInput.nonGyroAdsBoostPct ?? 20)),
    enforceSanityRanges: rawInput.enforceSanityRanges ?? true,
  };

  const isExactCommunityPreset =
    Math.abs(input.screenSizeInches - 6.5) < 0.001 &&
    input.fps === 90 &&
    input.fingers === 4 &&
    input.gyroMode === 'always_on' &&
    input.playstyle === 'balanced' &&
    input.zoom6xMode === '6x';

  const modelMultipliers = getBuilderModelMultipliers(input);
  const {
    cameraAdsFpsFactor,
    gyroFpsFactor,
    screenFactor,
    fingerFactor,
    nonGyroAdsFactor,
  } = modelMultipliers;

  const freeLookRows: PubgGeneratedFreeLookRow[] = PUBG_FREE_LOOK_PRESET_ROWS.map((row) => ({
    id: row.id,
    label: row.label,
    presetRangeLabel: row.presetRangeLabel,
    value: clampToBounds(
      row.defaultValue,
      PUBG_SYSTEM_BOUNDS.cameraMin,
      PUBG_SYSTEM_BOUNDS.cameraMax
    ),
    systemBounds: {
      min: PUBG_SYSTEM_BOUNDS.cameraMin,
      max: PUBG_SYSTEM_BOUNDS.cameraMax,
    },
    isPreset: true,
  }));

  const ref3xRow = PUBG_COMMUNITY_PRESET_ROWS.find((r) => r.id === '3x')!;
  const clampedEntries: PubgGeneratorOutput['clampedEntries'] = [];

  const scopeRows: PubgGeneratedScopeRow[] = PUBG_COMMUNITY_PRESET_ROWS.map((refRow) => {
    // If 6x row is explicitly set for "Zoomed down to 3x", evaluate against the 3x optic target & 3x sanity band
    const is6xZoomedTo3x = refRow.id === '6x' && input.zoom6xMode === '3x';
    const sourceRow = is6xZoomedTo3x ? ref3xRow : refRow;
    const effectiveSanityBand: PubgSanityBandKey | null = is6xZoomedTo3x
      ? '3x'
      : refRow.sanityBand;

    // Preserve §1a Community Preset verbatim on exact default inputs (including 6x ADS = 14%, noted against §1b 15–25%)
    if (isExactCommunityPreset) {
      const cameraCell = evaluateAndClampCell(refRow.camera, effectiveSanityBand, 'camera', false);
      const adsCell = evaluateAndClampCell(refRow.ads, effectiveSanityBand, 'ads', false);
      if (refRow.id === '6x' && adsCell.sanityRange && adsCell.value < adsCell.sanityRange.min) {
        adsCell.presetSanityNote = `Exact §1a Community Preset (${adsCell.value}%); §1b general sanity range is ${adsCell.sanityRange.min}–${adsCell.sanityRange.max}%.`;
      }
      const gyroCell = evaluateAndClampCell(refRow.gyroscope, effectiveSanityBand, 'gyroscope', false);
      const adsGyroCell = evaluateAndClampCell(
        refRow.adsGyroscope,
        effectiveSanityBand,
        'adsGyroscope',
        false
      );

      return {
        id: refRow.id,
        label: refRow.label,
        shortLabel: refRow.shortLabel,
        sanityBand: effectiveSanityBand,
        activeSanityLabel: effectiveSanityBand ? PUBG_SANITY_RANGES[effectiveSanityBand].label : null,
        camera: cameraCell,
        ads: adsCell,
        gyroscope: gyroCell,
        adsGyroscope: adsGyroCell,
      };
    }

    const rawCamera = sourceRow.camera * cameraAdsFpsFactor * screenFactor * fingerFactor;
    const rawAds =
      sourceRow.ads * cameraAdsFpsFactor * screenFactor * fingerFactor * nonGyroAdsFactor;
    const rawGyro = sourceRow.gyroscope * gyroFpsFactor;
    const rawAdsGyro = sourceRow.adsGyroscope * gyroFpsFactor;

    const cameraCell = evaluateAndClampCell(
      rawCamera,
      effectiveSanityBand,
      'camera',
      input.enforceSanityRanges
    );
    const adsCell = evaluateAndClampCell(
      rawAds,
      effectiveSanityBand,
      'ads',
      input.enforceSanityRanges
    );
    const gyroCell = evaluateAndClampCell(
      rawGyro,
      effectiveSanityBand,
      'gyroscope',
      input.enforceSanityRanges
    );
    const adsGyroCell = evaluateAndClampCell(
      rawAdsGyro,
      effectiveSanityBand,
      'adsGyroscope',
      input.enforceSanityRanges
    );

    const displayLabel = is6xZoomedTo3x ? '6x (Set for Zoomed-Down 3x)' : refRow.label;

    if (cameraCell.clamped && cameraCell.sanityRange) {
      clampedEntries.push({
        rowId: refRow.id,
        rowLabel: displayLabel,
        group: 'Camera',
        rawValue: cameraCell.rawValue,
        clampedValue: cameraCell.value,
        min: cameraCell.sanityRange.min,
        max: cameraCell.sanityRange.max,
      });
    }
    if (adsCell.clamped && adsCell.sanityRange) {
      clampedEntries.push({
        rowId: refRow.id,
        rowLabel: displayLabel,
        group: 'ADS',
        rawValue: adsCell.rawValue,
        clampedValue: adsCell.value,
        min: adsCell.sanityRange.min,
        max: adsCell.sanityRange.max,
      });
    }
    if (input.gyroMode !== 'off') {
      if (gyroCell.clamped && gyroCell.sanityRange) {
        clampedEntries.push({
          rowId: refRow.id,
          rowLabel: displayLabel,
          group: 'Gyroscope',
          rawValue: gyroCell.rawValue,
          clampedValue: gyroCell.value,
          min: gyroCell.sanityRange.min,
          max: gyroCell.sanityRange.max,
        });
      }
      if (adsGyroCell.clamped && adsGyroCell.sanityRange) {
        clampedEntries.push({
          rowId: refRow.id,
          rowLabel: displayLabel,
          group: 'ADS Gyroscope',
          rawValue: adsGyroCell.rawValue,
          clampedValue: adsGyroCell.value,
          min: adsGyroCell.sanityRange.min,
          max: adsGyroCell.sanityRange.max,
        });
      }
    }

    return {
      id: refRow.id,
      label: displayLabel,
      shortLabel: is6xZoomedTo3x ? '6x (3x zoom)' : refRow.shortLabel,
      sanityBand: effectiveSanityBand,
      activeSanityLabel: effectiveSanityBand ? PUBG_SANITY_RANGES[effectiveSanityBand].label : null,
      camera: cameraCell,
      ads: adsCell,
      gyroscope: gyroCell,
      adsGyroscope: adsGyroCell,
    };
  });

  return {
    input,
    isExactCommunityPreset,
    modelMultipliers,
    freeLookRows,
    scopeRows,
    clampedEntries,
  };
}

// ============================================================================
// §3 Device-to-Device Sensitivity Converter (Community Model)
// ============================================================================

export type PubgDeviceClass = 'compact_phone' | 'baseline_phone' | 'large_phone' | 'tablet';

export type PubgTabletGyroStrategy =
  | 'same_as_touch'
  | 'worked_217g_088'
  | 'gamingsensi_090'
  | 'bgmisensi_cap';

export interface PubgDevicePreset {
  id: string;
  label: string;
  inches: number;
  deviceClass: PubgDeviceClass;
  note: string;
}

export const PUBG_DEVICE_PRESETS: ReadonlyArray<PubgDevicePreset> = [
  {
    id: 'phone_6_1',
    label: '6.1″ Compact Phone',
    inches: 6.1,
    deviceClass: 'compact_phone',
    note: 'Compact phone class (6.1–6.3″ · ×1.08–1.12 vs. baseline)',
  },
  {
    id: 'phone_6_5',
    label: '6.5″ Reference Phone',
    inches: 6.5,
    deviceClass: 'baseline_phone',
    note: '§1a Reference phone size (6.5–6.7″ baseline = ×1.00)',
  },
  {
    id: 'phone_6_7',
    label: '6.7″ Phone',
    inches: 6.7,
    deviceClass: 'baseline_phone',
    note: 'Standard large baseline phone (6.5–6.7″ = ×1.00)',
  },
  {
    id: 'phone_6_78',
    label: '6.78″ Phone',
    inches: 6.78,
    deviceClass: 'large_phone',
    note: '6.78″ class',
  },
  {
    id: 'phone_6_9',
    label: '6.9″ Phone',
    inches: 6.9,
    deviceClass: 'large_phone',
    note: 'Large phone class (6.1″ 125% → 6.9″ 112% damped camera anchor)',
  },
  {
    id: 'tablet_8_3',
    label: '8.3″ Tablet (iPad Mini class)',
    inches: 8.3,
    deviceClass: 'tablet',
    note: '8.3″ compact tablet anchor (×0.85 Camera/ADS vs. baseline)',
  },
  {
    id: 'tablet_11_0',
    label: '11″ Tablet (iPad Air/Pro class)',
    inches: 11.0,
    deviceClass: 'tablet',
    note: '10.9–11″ tablet anchor (×0.75–0.80 Camera/ADS vs. baseline)',
  },
];

export const PUBG_TABLET_GYRO_STRATEGIES: ReadonlyArray<{
  id: PubgTabletGyroStrategy;
  label: string;
  summary: string;
}> = [
  {
    id: 'same_as_touch',
    label: 'Same Damped Factor as Touch (Default · Adjust to Taste)',
    summary:
      'Applies the exact same damped device factor to Gyroscope & ADS Gyroscope as Camera/ADS. Avoids any unverified +15% tablet jump.',
  },
  {
    id: 'worked_217g_088',
    label: '217G Worked Example (×0.88 Gyro Factor)',
    summary:
      'Applies 217G’s 6.1″ → 11″ worked table ×0.88 decrease factor directly to Gyroscope & ADS Gyroscope.',
  },
  {
    id: 'gamingsensi_090',
    label: 'gamingsensi Tablet Factor (×0.90 Gyro Factor)',
    summary: 'Applies the ×0.90 tablet gyroscope factor cited by gamingsensi.',
  },
  {
    id: 'bgmisensi_cap',
    label: 'bgmisensitivity Tablet Cap (TPP Gyro Capped 200–260%)',
    summary:
      'Uses the damped touch factor on gyroscope and caps No Scope / Aim gyroscope rows at the 260% upper tablet threshold (200–260% range).',
  },
];

export const PUBG_217G_TABLET_GYRO_WORKED_ROWS: ReadonlyArray<{
  scopeLabel: string;
  base61Phone: number;
  exact088: number;
  published11Tablet: number;
}> = [
  { scopeLabel: 'TPP / FPP No Scope (400%)', base61Phone: 400, exact088: 352, published11Tablet: 353 },
  { scopeLabel: 'Red Dot / Holo (400% max or 380%)', base61Phone: 380, exact088: 334, published11Tablet: 335 },
  { scopeLabel: '2x Scope', base61Phone: 350, exact088: 308, published11Tablet: 309 },
  { scopeLabel: '3x Scope', base61Phone: 285, exact088: 251, published11Tablet: 251 },
  { scopeLabel: '4x Scope', base61Phone: 220, exact088: 194, published11Tablet: 194 },
  { scopeLabel: '6x Scope', base61Phone: 140, exact088: 123, published11Tablet: 123 },
  { scopeLabel: '8x Scope', base61Phone: 85, exact088: 75, published11Tablet: 75 },
];

export const PUBG_CONVERTER_GUIDANCE = {
  communityModelLabel:
    'Community Model (Labelled): Aims to preserve physical thumb travel per degree of turn across different display diagonals.',
  fpsNotLookedUpNote:
    'Per-device refresh-rate/FPS support is not looked up from a hardware table. Select your actual Source FPS and Target FPS manually (40 / 60 / 90 / 120 FPS).',
  tabletGyroConflictTitle: 'Gyroscope on Tablets — Conflicting Published Sources',
  tabletGyroConflictBody:
    'Sources conflict on tablet gyroscope direction: 217G’s prose mentions +15% gyro on tablets, yet 217G’s own worked 6.1″ → 11″ table applies ×0.88 (a decrease: 400% → 352/353%); gamingsensi uses ×0.90; bgmisensitivity caps tablet TPP gyro lower at 200–260%. Because +15% contradicts the worked tables, this converter ships gyroscope with the same damped factor as touch by default and never hard-codes a +15% increase — adjust to taste in Training Ground.',
} as const;

export interface PubgDeviceConverterInput {
  sourceInches: number;
  targetInches: number;
  sourceFps: PubgFpsOption;
  targetFps: PubgFpsOption;
  gyroMode: PubgGyroMode;
  zoom6xMode: Pubg6xZoomMode;
  /** Verified 10.9–11" tablet anchor range is 0.75–0.80; default midpoint 0.78. */
  largeTabletTouchAnchor?: number;
  tabletGyroStrategy?: PubgTabletGyroStrategy;
  enforceSanityRanges?: boolean;
  /** Optional custom numeric profile starting values per scope row (defaults to §1a preset). */
  sourceProfileOverrides?: Partial<
    Record<
      PubgScopeRowId,
      {
        camera: number;
        ads: number;
        gyroscope: number;
        adsGyroscope: number;
      }
    >
  >;
  sourceFreeLookOverrides?: Partial<Record<PubgFreeLookRowId, number>>;
}

export interface PubgConvertedScopeRow {
  id: PubgScopeRowId;
  label: string;
  shortLabel: string;
  sanityBand: PubgSanityBandKey | null;
  activeSanityLabel: string | null;
  sourceValues: {
    camera: number;
    ads: number;
    gyroscope: number;
    adsGyroscope: number;
  };
  camera: PubgSensitivityCellResult;
  ads: PubgSensitivityCellResult;
  gyroscope: PubgSensitivityCellResult;
  adsGyroscope: PubgSensitivityCellResult;
}

export interface PubgConvertedFreeLookRow {
  id: PubgFreeLookRowId;
  label: string;
  presetRangeLabel: string;
  sourceValue: number;
  convertedValue: number;
  clamped: boolean;
  systemBounds: PubgSanityBounds;
}

export interface PubgDeviceConversionResult {
  sourceInches: number;
  targetInches: number;
  sourceIsTablet: boolean;
  targetIsTablet: boolean;
  touchScreenFactor: number;
  gyroScreenFactor: number;
  cameraAdsFpsRatio: number;
  gyroFpsRatio: number;
  combinedTouchFactor: number;
  combinedGyroFactor: number;
  tabletGyroStrategy: PubgTabletGyroStrategy;
  largeTabletTouchAnchor: number;
  freeLookRows: PubgConvertedFreeLookRow[];
  scopeRows: PubgConvertedScopeRow[];
  clampedEntries: Array<{
    rowId: PubgScopeRowId;
    rowLabel: string;
    group: 'Camera' | 'ADS' | 'Gyroscope' | 'ADS Gyroscope';
    rawValue: number;
    clampedValue: number;
    min: number;
    max: number;
  }>;
}

const CAMERA_ADS_FPS_MAP: Record<PubgFpsOption, number> = {
  40: 0.941,
  60: 0.966,
  90: 1.0,
  120: 1.025,
};

const GYRO_FPS_MAP: Record<PubgFpsOption, number> = {
  40: 0.975,
  60: 0.988,
  90: 1.0,
  120: 1.015,
};

/**
 * Relative device multiplier vs. the 6.5–6.7" baseline phone (= 1.00):
 * - 6.5–6.7": 1.00
 * - 6.1–6.3": 1.10 at 6.1" tapering to 1.08 at 6.3" (compact phones: ×1.08–1.12 vs. baseline)
 * - 6.9": 0.9852 so that 6.1" -> 6.9" yields 0.9852 / 1.10 = 0.89565 (125% -> 112% exactly)
 * - 8.3" tablet: ×0.85
 * - 10.9–11" tablet: ×0.75–0.80 (default midpoint 0.78)
 */
export function getRelativeDeviceFactor(
  inches: number,
  largeTabletAnchor: number = 0.78
): number {
  const clamped = Math.min(14.0, Math.max(4.7, inches));
  const boundedTabletAnchor = Math.min(0.8, Math.max(0.75, largeTabletAnchor));

  // Tablet sizes (>= 7.5")
  if (clamped >= 7.5) {
    if (clamped <= 8.3) {
      // Smooth transition from large phone edge (0.94 at 7.5") to 8.3" anchor (0.85)
      const t = (clamped - 7.5) / (8.3 - 7.5);
      return 0.94 + t * (0.85 - 0.94);
    }
    if (clamped <= 10.9) {
      const t = (clamped - 8.3) / (10.9 - 8.3);
      return 0.85 + t * (boundedTabletAnchor - 0.85);
    }
    if (clamped <= 11.1) {
      return boundedTabletAnchor;
    }
    // Gentle decrease above 11.1"
    const extraSlope = (boundedTabletAnchor - 0.85) / (11.0 - 8.3);
    return Math.max(0.68, boundedTabletAnchor + (clamped - 11.1) * extraSlope * 0.5);
  }

  // Phone sizes (< 7.5")
  if (clamped < 6.1) {
    // Damped inverse ratio below 6.1"
    return 1.1 * (1 + 0.9 * (6.1 / clamped - 1));
  }
  if (clamped <= 6.3) {
    // Compact phones: 6.1" -> 1.10 tapering to 6.3" -> 1.08
    const t = (clamped - 6.1) / 0.2;
    return 1.1 - t * 0.02;
  }
  if (clamped < 6.5) {
    const t = (clamped - 6.3) / 0.2;
    return 1.08 - t * 0.08;
  }
  if (clamped <= 6.7) {
    return 1.0;
  }
  if (clamped <= 6.9) {
    // 6.7" -> 1.00 tapering to 6.9" -> 0.985215 (matches 6.1" 125% -> 6.9" 112%)
    const t = (clamped - 6.7) / 0.2;
    return 1.0 - t * (1.0 - 0.985215);
  }
  return Math.max(0.92, 0.985215 * (1 + 0.9 * (6.9 / clamped - 1)));
}

export function convertPubgDeviceSensitivity(
  rawInput: PubgDeviceConverterInput
): PubgDeviceConversionResult {
  const sourceInches = Math.min(14.0, Math.max(4.7, Number(rawInput.sourceInches) || 6.5));
  const targetInches = Math.min(14.0, Math.max(4.7, Number(rawInput.targetInches) || 6.5));
  const largeTabletTouchAnchor = Math.min(
    0.8,
    Math.max(0.75, rawInput.largeTabletTouchAnchor ?? 0.78)
  );
  const enforceSanityRanges = rawInput.enforceSanityRanges ?? false;
  const sourceIsTablet = sourceInches >= 7.5;
  const targetIsTablet = targetInches >= 7.5;
  const tabletGyroStrategy: PubgTabletGyroStrategy =
    rawInput.tabletGyroStrategy ?? 'same_as_touch';

  const sourceTouchRel = getRelativeDeviceFactor(sourceInches, largeTabletTouchAnchor);
  const targetTouchRel = getRelativeDeviceFactor(targetInches, largeTabletTouchAnchor);
  const touchScreenFactor =
    Math.abs(sourceInches - targetInches) < 0.01 ? 1.0 : targetTouchRel / sourceTouchRel;

  // Gyro screen factor: ships with same damped factor as touch by default;
  // when converting to a tablet, explicit conflict strategies let user pick ×0.88, ×0.90, or 200-260% cap.
  let gyroScreenFactor = touchScreenFactor;
  if (targetIsTablet && !sourceIsTablet) {
    if (tabletGyroStrategy === 'worked_217g_088') {
      gyroScreenFactor = 0.88;
    } else if (tabletGyroStrategy === 'gamingsensi_090') {
      gyroScreenFactor = 0.9;
    }
  }

  const cameraAdsFpsRatio =
    CAMERA_ADS_FPS_MAP[rawInput.targetFps] / CAMERA_ADS_FPS_MAP[rawInput.sourceFps];
  const gyroFpsRatio = GYRO_FPS_MAP[rawInput.targetFps] / GYRO_FPS_MAP[rawInput.sourceFps];

  const combinedTouchFactor = touchScreenFactor * cameraAdsFpsRatio;
  const combinedGyroFactor = gyroScreenFactor * gyroFpsRatio;

  const freeLookRows: PubgConvertedFreeLookRow[] = PUBG_FREE_LOOK_PRESET_ROWS.map((row) => {
    const srcVal = clampToBounds(
      rawInput.sourceFreeLookOverrides?.[row.id] ?? row.defaultValue,
      PUBG_SYSTEM_BOUNDS.cameraMin,
      PUBG_SYSTEM_BOUNDS.cameraMax
    );
    const rawConverted = Math.round(srcVal * combinedTouchFactor);
    const convertedValue = clampToBounds(
      rawConverted,
      PUBG_SYSTEM_BOUNDS.cameraMin,
      PUBG_SYSTEM_BOUNDS.cameraMax
    );
    return {
      id: row.id,
      label: row.label,
      presetRangeLabel: row.presetRangeLabel,
      sourceValue: srcVal,
      convertedValue,
      clamped: convertedValue !== rawConverted,
      systemBounds: {
        min: PUBG_SYSTEM_BOUNDS.cameraMin,
        max: PUBG_SYSTEM_BOUNDS.cameraMax,
      },
    };
  });

  const clampedEntries: PubgDeviceConversionResult['clampedEntries'] = [];

  const scopeRows: PubgConvertedScopeRow[] = PUBG_COMMUNITY_PRESET_ROWS.map((refRow) => {
    const customSrc = rawInput.sourceProfileOverrides?.[refRow.id];
    const sourceValues = {
      camera: clampToBounds(
        customSrc?.camera ?? refRow.camera,
        PUBG_SYSTEM_BOUNDS.cameraMin,
        PUBG_SYSTEM_BOUNDS.cameraMax
      ),
      ads: clampToBounds(
        customSrc?.ads ?? refRow.ads,
        PUBG_SYSTEM_BOUNDS.adsMin,
        PUBG_SYSTEM_BOUNDS.adsMax
      ),
      gyroscope: clampToBounds(
        customSrc?.gyroscope ?? refRow.gyroscope,
        PUBG_SYSTEM_BOUNDS.gyroMin,
        PUBG_SYSTEM_BOUNDS.gyroMax
      ),
      adsGyroscope: clampToBounds(
        customSrc?.adsGyroscope ?? refRow.adsGyroscope,
        PUBG_SYSTEM_BOUNDS.gyroMin,
        PUBG_SYSTEM_BOUNDS.gyroMax
      ),
    };

    const is6xZoomedTo3x = refRow.id === '6x' && rawInput.zoom6xMode === '3x';
    const effectiveSanityBand: PubgSanityBandKey | null = is6xZoomedTo3x
      ? '3x'
      : refRow.sanityBand;
    const displayLabel = is6xZoomedTo3x ? '6x (Set for Zoomed-Down 3x)' : refRow.label;

    const cameraCell = evaluateAndClampCell(
      sourceValues.camera * combinedTouchFactor,
      effectiveSanityBand,
      'camera',
      enforceSanityRanges
    );
    const adsCell = evaluateAndClampCell(
      sourceValues.ads * combinedTouchFactor,
      effectiveSanityBand,
      'ads',
      enforceSanityRanges
    );

    let rawGyro = sourceValues.gyroscope * combinedGyroFactor;
    let rawAdsGyro = sourceValues.adsGyroscope * combinedGyroFactor;

    const isNoScopeOrAim =
      refRow.id === 'tpp_no_scope' ||
      refRow.id === 'fpp_no_scope' ||
      refRow.id === 'tpp_aim' ||
      refRow.id === 'fpp_aim';

    if (targetIsTablet && tabletGyroStrategy === 'bgmisensi_cap' && isNoScopeOrAim) {
      rawGyro = Math.min(260, Math.max(200, rawGyro));
      rawAdsGyro = Math.min(260, Math.max(200, rawAdsGyro));
    }

    const gyroCell = evaluateAndClampCell(
      rawGyro,
      effectiveSanityBand,
      'gyroscope',
      enforceSanityRanges
    );
    const adsGyroCell = evaluateAndClampCell(
      rawAdsGyro,
      effectiveSanityBand,
      'adsGyroscope',
      enforceSanityRanges
    );

    if (cameraCell.clamped && cameraCell.sanityRange) {
      clampedEntries.push({
        rowId: refRow.id,
        rowLabel: displayLabel,
        group: 'Camera',
        rawValue: cameraCell.rawValue,
        clampedValue: cameraCell.value,
        min: cameraCell.sanityRange.min,
        max: cameraCell.sanityRange.max,
      });
    }
    if (adsCell.clamped && adsCell.sanityRange) {
      clampedEntries.push({
        rowId: refRow.id,
        rowLabel: displayLabel,
        group: 'ADS',
        rawValue: adsCell.rawValue,
        clampedValue: adsCell.value,
        min: adsCell.sanityRange.min,
        max: adsCell.sanityRange.max,
      });
    }
    if (rawInput.gyroMode !== 'off') {
      if (gyroCell.clamped && gyroCell.sanityRange) {
        clampedEntries.push({
          rowId: refRow.id,
          rowLabel: displayLabel,
          group: 'Gyroscope',
          rawValue: gyroCell.rawValue,
          clampedValue: gyroCell.value,
          min: gyroCell.sanityRange.min,
          max: gyroCell.sanityRange.max,
        });
      }
      if (adsGyroCell.clamped && adsGyroCell.sanityRange) {
        clampedEntries.push({
          rowId: refRow.id,
          rowLabel: displayLabel,
          group: 'ADS Gyroscope',
          rawValue: adsGyroCell.rawValue,
          clampedValue: adsGyroCell.value,
          min: adsGyroCell.sanityRange.min,
          max: adsGyroCell.sanityRange.max,
        });
      }
    }

    return {
      id: refRow.id,
      label: displayLabel,
      shortLabel: is6xZoomedTo3x ? '6x (3x zoom)' : refRow.shortLabel,
      sanityBand: effectiveSanityBand,
      activeSanityLabel: effectiveSanityBand ? PUBG_SANITY_RANGES[effectiveSanityBand].label : null,
      sourceValues,
      camera: cameraCell,
      ads: adsCell,
      gyroscope: gyroCell,
      adsGyroscope: adsGyroCell,
    };
  });

  return {
    sourceInches,
    targetInches,
    sourceIsTablet,
    targetIsTablet,
    touchScreenFactor: Number(touchScreenFactor.toFixed(4)),
    gyroScreenFactor: Number(gyroScreenFactor.toFixed(4)),
    cameraAdsFpsRatio: Number(cameraAdsFpsRatio.toFixed(4)),
    gyroFpsRatio: Number(gyroFpsRatio.toFixed(4)),
    combinedTouchFactor: Number(combinedTouchFactor.toFixed(4)),
    combinedGyroFactor: Number(combinedGyroFactor.toFixed(4)),
    tabletGyroStrategy,
    largeTabletTouchAnchor,
    freeLookRows,
    scopeRows,
    clampedEntries,
  };
}

// ============================================================================
// §4 Emulator Sensitivity Helper (GameLoop · Verified Empirical DPI Table)
// ============================================================================

export type PubgEmulatorDpi = 400 | 800 | 1200;

export interface PubgEmulatorScopePresetRow {
  id: 'red_dot' | '2x' | '3x' | '4x' | '6x' | '8x';
  label: string;
  dpi400: number;
  dpi800: number;
  dpi1200: number;
}

export const PUBG_EMULATOR_DPI_OPTIONS: ReadonlyArray<PubgEmulatorDpi> = [400, 800, 1200];

/**
 * Single-source community preset: GameLoop per-scope ADS by mouse DPI
 * (playpubgmobile pro-settings table, from interviews with 12 Indian pro players).
 */
export const PUBG_EMULATOR_GAMELOOP_PRESETS: ReadonlyArray<PubgEmulatorScopePresetRow> = [
  { id: 'red_dot', label: 'Red Dot / Holo', dpi400: 42, dpi800: 36, dpi1200: 28 },
  { id: '2x', label: '2x', dpi400: 38, dpi800: 32, dpi1200: 24 },
  { id: '3x', label: '3x', dpi400: 34, dpi800: 28, dpi1200: 20 },
  { id: '4x', label: '4x', dpi400: 28, dpi800: 22, dpi1200: 16 },
  { id: '6x', label: '6x', dpi400: 22, dpi800: 18, dpi1200: 12 },
  { id: '8x', label: '8x', dpi400: 16, dpi800: 12, dpi1200: 8 },
];

export const PUBG_EMULATOR_GUIDANCE = {
  emulatorOverview:
    'GameLoop is the official emulator (Krafton / Level Infinite), and emulator players are matchmaking-separated from mobile players. In-emulator sensitivity uses the same in-game sliders (1–300%) combined with your mouse DPI.',
  singleSourcePresetLabel:
    'Single-Source Editable Community Preset: GameLoop per-scope ADS values by mouse DPI (playpubgmobile pro-settings table, based on interviews with 12 Indian pro players).',
  corroboratingFreeLookNote:
    'Camera (Free Look) starting range: 80–120% — start at 100% and tune to comfort.',
  corroboratingSecondGuideNote:
    'Second guide overlapping emulator baselines (DPI 800–1200): Camera TPP 80–90% and Red Dot ADS 35–40%.',
  inverseDpiRuleTitle: 'Inverse-DPI Scaling Rule vs. Empirical Preset Table',
  inverseDpiRuleBody:
    'As a general rule of thumb, doubling mouse DPI roughly halves the needed in-game slider percentage. However, the verified empirical pro-settings table is NOT strictly inverse-proportional (for example, Red Dot / Holo moves 42 → 36 → 28 across 400 / 800 / 1200 DPI, whereas strict halving from 42 at 400 DPI would predict 21 at 800 DPI). This helper presents the verified table as-is and lets you edit every value.',
  unverifiedMobileFormulaTitle: 'Why There Is No Mobile → Emulator Numeric Converter',
  unverifiedMobileFormulaBody:
    'The published mobile-to-emulator formula [Emulator Sens = (Mobile % / base coefficient) × (800 / DPI)] relies on a base coefficient whose value could not be verified. Rather than invent an unverified coefficient, this tool ships the verified GameLoop DPI preset table and corroborating Camera baselines directly.',
} as const;

