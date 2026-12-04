/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// §1 Free Fire & Free Fire MAX Sensitivity System (Shared by §2, §3, §4)
// Scale: 0–200 (since 16 Apr 2024 patch / OB44)
// NOTE: Free Fire has NO gyroscope sensitivity option anywhere.
// ============================================================================

export type FreeFireSliderId =
  | 'general'
  | 'red_dot'
  | '2x'
  | '4x'
  | 'sniper'
  | 'free_look';

export type FreeFireRamTierId = 'reference_1a' | '2-3gb' | '4-6gb' | '8-12gb';
export type FreeFireFpsOption = 30 | 40 | 60 | 90 | 120;
export type FreeFireFingerCount = 2 | 3 | 4 | 5;
export type FreeFirePlaystyle =
  | 'balanced'
  | 'one_tap'
  | 'drag_headshot'
  | 'rusher'
  | 'sniper';

export type FreeFireTunerSymptomId =
  | 'drag_over_head'
  | 'drag_stops_chest'
  | 'scope_shake'
  | 'slow_to_track'
  | 'too_high';

export interface FreeFireBounds {
  min: number;
  max: number;
}

export interface FreeFireSliderMeta {
  id: FreeFireSliderId;
  label: string;
  shortLabel: string;
  role: string;
  sanityRange: FreeFireBounds;
}

export const FREE_FIRE_SYSTEM_BOUNDS: Readonly<FreeFireBounds> = {
  min: 0,
  max: 200,
};

export const FREE_FIRE_FIRE_BUTTON_BOUNDS = {
  min: 30,
  max: 60,
  defaultValue: 49,
} as const;

export const FREE_FIRE_FPS_OPTIONS: ReadonlyArray<FreeFireFpsOption> = [
  30, 40, 60, 90, 120,
];

export const FREE_FIRE_FINGER_OPTIONS: ReadonlyArray<FreeFireFingerCount> = [
  2, 3, 4, 5,
];

export const FREE_FIRE_SLIDERS: ReadonlyArray<FreeFireSliderMeta> = [
  {
    id: 'general',
    label: 'General',
    shortLabel: 'General',
    role: 'Hip fire / no scope camera & drag speed',
    sanityRange: { min: 170, max: 190 },
  },
  {
    id: 'red_dot',
    label: 'Red Dot',
    shortLabel: 'Red Dot',
    role: 'Red Dot & 1x iron-sight aim/drag',
    sanityRange: { min: 160, max: 185 },
  },
  {
    id: '2x',
    label: '2x Scope',
    shortLabel: '2x Scope',
    role: 'Close-to-mid range 2x magnified optic',
    sanityRange: { min: 145, max: 170 },
  },
  {
    id: '4x',
    label: '4x Scope',
    shortLabel: '4x Scope',
    role: 'Mid-to-long range 4x magnified optic',
    sanityRange: { min: 120, max: 145 },
  },
  {
    id: 'sniper',
    label: 'Sniper Scope',
    shortLabel: 'Sniper',
    role: 'AWM / M82B / Kar98k scoped precision',
    sanityRange: { min: 70, max: 95 },
  },
  {
    id: 'free_look',
    label: 'Free Look',
    shortLabel: 'Free Look',
    role: 'Eye-button 360° camera glance (widest verified guide band 70–130)',
    sanityRange: { min: 70, max: 130 },
  },
];

// §1b Sanity ranges (2+ guide sources agree — UniPin 2026 / freefiremania / SensiAI Pro)
export const FREE_FIRE_SANITY_RANGES: Record<FreeFireSliderId, FreeFireBounds> = {
  general: { min: 170, max: 190 },
  red_dot: { min: 160, max: 185 },
  '2x': { min: 145, max: 170 },
  '4x': { min: 120, max: 145 },
  sniper: { min: 70, max: 95 },
  free_look: { min: 70, max: 130 },
};

// §1a Reference profile — COMMUNITY PRESET (starting values, not official defaults)
// Standard 6.5" phone, 60 FPS, 3 fingers, balanced playstyle.
export const FREE_FIRE_REFERENCE_PRESET_1A: Record<FreeFireSliderId, number> = {
  general: 180,
  red_dot: 172,
  '2x': 160,
  '4x': 145,
  sniper: 90,
  free_look: 75,
};

export interface FreeFireRamTierConfig {
  id: FreeFireRamTierId;
  label: string;
  shortLabel: string;
  androidDpiRange: string;
  description: string;
  ranges: Record<FreeFireSliderId, FreeFireBounds> | null;
}

// §1c RAM-tier baseline table — COMMUNITY PRESET (SensiAI Pro, direction corroborated)
export const FREE_FIRE_RAM_TIERS: ReadonlyArray<FreeFireRamTierConfig> = [
  {
    id: 'reference_1a',
    label: '§1a Community Reference (6.5″ / 60 FPS)',
    shortLabel: '§1a Reference',
    androidDpiRange: 'Standard 6.5″ baseline',
    description:
      'COMMUNITY PRESET starting anchor (General 180, Red Dot 172, 2x 160, 4x 145, Sniper 90, Free Look 75, Fire Button 49%).',
    ranges: null,
  },
  {
    id: '2-3gb',
    label: '2–3 GB RAM (Low-End)',
    shortLabel: '2–3 GB',
    androidDpiRange: '~390–460',
    description:
      'Higher values offset touch latency and lower frame pacing (SensiAI Pro community tier table).',
    ranges: {
      general: { min: 190, max: 196 },
      red_dot: { min: 186, max: 192 },
      '2x': { min: 182, max: 188 },
      '4x': { min: 175, max: 180 },
      sniper: { min: 110, max: 115 },
      free_look: { min: 86, max: 90 },
    },
  },
  {
    id: '4-6gb',
    label: '4–6 GB RAM (Mid-Range)',
    shortLabel: '4–6 GB',
    androidDpiRange: '~480–580',
    description:
      'Balanced community tier ranges for mid-range phones running steady 60 FPS.',
    ranges: {
      general: { min: 178, max: 184 },
      red_dot: { min: 172, max: 178 },
      '2x': { min: 165, max: 171 },
      '4x': { min: 158, max: 163 },
      sniper: { min: 95, max: 100 },
      free_look: { min: 78, max: 84 },
    },
  },
  {
    id: '8-12gb',
    label: '8–12 GB+ RAM (Flagship)',
    shortLabel: '8–12 GB+',
    androidDpiRange: '~640',
    description:
      'Lower values suit responsive high-refresh flagship touch digitizers.',
    ranges: {
      general: { min: 168, max: 175 },
      red_dot: { min: 162, max: 168 },
      '2x': { min: 155, max: 160 },
      '4x': { min: 145, max: 152 },
      sniper: { min: 85, max: 92 },
      free_look: { min: 70, max: 77 },
    },
  },
];

export const FREE_FIRE_PLAYSTYLES: ReadonlyArray<{
  id: FreeFirePlaystyle;
  label: string;
  description: string;
  fireButtonHint: string;
}> = [
  {
    id: 'balanced',
    label: 'Balanced',
    description: 'Neutral starting baseline matching §1a / §1c presets.',
    fireButtonHint: '49% default fire button size.',
  },
  {
    id: 'one_tap',
    label: 'One-Tap',
    description: 'Crisp initial General/Red Dot flick with tighter Sniper control.',
    fireButtonHint: '45–49% fire button helps fast upward flicks.',
  },
  {
    id: 'drag_headshot',
    label: 'Drag Headshot',
    description: 'Slight close/mid-range lift for vertical drag-to-head recoil.',
    fireButtonHint: '45–50% fire button leaves drag room near thumb.',
  },
  {
    id: 'rusher',
    label: 'Rusher',
    description: 'Faster hip-fire turn and Free Look speed for close-quarters fights.',
    fireButtonHint: '49–55% fire button reduces missed taps in CQCs.',
  },
  {
    id: 'sniper',
    label: 'Sniper',
    description: 'Steadier Sniper & 4x tracking for AWM / M82B quick-scopes.',
    fireButtonHint: '49% balanced fire button.',
  },
];

export const FREE_FIRE_TUNER_SYMPTOMS: ReadonlyArray<{
  id: FreeFireTunerSymptomId;
  symptomLabel: string;
  ruleSummary: string;
  requiresTargetScope: boolean;
  deltaPerScope: Partial<Record<FreeFireSliderId, number>> | 'selected_minus_5' | 'selected_minus_10' | 'selected_plus_5' | 'all_minus_5';
}> = [
  {
    id: 'drag_over_head',
    symptomLabel: 'Drag flies over the head',
    ruleSummary: '−5 on that scope',
    requiresTargetScope: true,
    deltaPerScope: 'selected_minus_5',
  },
  {
    id: 'drag_stops_chest',
    symptomLabel: 'Drag stops at the chest',
    ruleSummary: '+5 on General & Red Dot',
    requiresTargetScope: false,
    deltaPerScope: { general: 5, red_dot: 5 },
  },
  {
    id: 'scope_shake',
    symptomLabel: 'Scope shake / hard to control',
    ruleSummary: '−10 on that scope',
    requiresTargetScope: true,
    deltaPerScope: 'selected_minus_10',
  },
  {
    id: 'slow_to_track',
    symptomLabel: 'Slow to track',
    ruleSummary: '+5 on that scope',
    requiresTargetScope: true,
    deltaPerScope: 'selected_plus_5',
  },
  {
    id: 'too_high',
    symptomLabel: 'Sensitivity feels too high',
    ruleSummary: '−5 on all scopes',
    requiresTargetScope: false,
    deltaPerScope: 'all_minus_5',
  },
];

export const FREE_FIRE_SOURCED_GUIDANCE = {
  communityPresetBanner:
    'COMMUNITY PRESET — Free Fire & Free Fire MAX publish no official default sensitivity values. Starting baselines come from verified community preset tables (§1a & §1c).',
  scaleOb44Note:
    'All six sliders run on the 0–200 scale introduced in the 16 Apr 2024 patch (OB44). Settings are stored per-device (not synced per-account).',
  noGyroscopeNote:
    'No Gyroscope in Free Fire: Officially, Free Fire & Free Fire MAX have only these six sensitivity sliders and no gyroscope sensitivity setting.',
  directionRuleNote:
    'Verified Direction Rule (4 sources): Lower RAM / lower FPS devices scale HIGHER to offset touch latency and lower frame pacing; higher-end flagship devices scale LOWER.',
  tunerSourceNote:
    'Headshot & Drag Tuner rules are cross-verified across TalkEsport, redgame, and sensitivitygenerator/Trucoman diagnostics.',
} as const;

// ============================================================================
// Pure Math, Midpoints & Bounds Clamping
// ============================================================================

/** Half-up rounding for positive numbers (e.g. 177.5 -> 178, 112.5 -> 113). */
export function roundHalfUp(n: number): number {
  return Math.floor(n + 0.5);
}

export function clampToFreeFireBounds(
  value: number,
  min: number = FREE_FIRE_SYSTEM_BOUNDS.min,
  max: number = FREE_FIRE_SYSTEM_BOUNDS.max
): number {
  return Math.min(max, Math.max(min, roundHalfUp(value)));
}

export interface FreeFireCellResult {
  sliderId: FreeFireSliderId;
  rawValue: number;
  value: number;
  clamped: boolean;
  clampReason: 'none' | 'system_bounds' | 'sanity_range';
  sanityRange: FreeFireBounds;
  systemBounds: FreeFireBounds;
}

export function evaluateAndClampFreeFireCell(
  rawNumeric: number,
  sliderId: FreeFireSliderId,
  enforceSanityRanges: boolean = true
): FreeFireCellResult {
  const rawValue = roundHalfUp(rawNumeric);
  const sanityRange = FREE_FIRE_SANITY_RANGES[sliderId];
  const systemBounds: FreeFireBounds = { ...FREE_FIRE_SYSTEM_BOUNDS };

  const systemClamped = clampToFreeFireBounds(
    rawValue,
    systemBounds.min,
    systemBounds.max
  );

  if (enforceSanityRanges) {
    const sanityClamped = clampToFreeFireBounds(
      systemClamped,
      sanityRange.min,
      sanityRange.max
    );
    const clamped = sanityClamped !== rawValue;
    const clampReason: FreeFireCellResult['clampReason'] = !clamped
      ? 'none'
      : systemClamped !== rawValue &&
          (systemClamped < sanityRange.min || systemClamped > sanityRange.max)
        ? 'sanity_range'
        : sanityClamped !== systemClamped
          ? 'sanity_range'
          : 'system_bounds';
    return {
      sliderId,
      rawValue,
      value: sanityClamped,
      clamped,
      clampReason,
      sanityRange,
      systemBounds,
    };
  }

  return {
    sliderId,
    rawValue,
    value: systemClamped,
    clamped: systemClamped !== rawValue,
    clampReason: systemClamped !== rawValue ? 'system_bounds' : 'none',
    sanityRange,
    systemBounds,
  };
}

export function getRamTierMidpoints(
  ramTierId: Exclude<FreeFireRamTierId, 'reference_1a'>
): {
  values: Record<FreeFireSliderId, number>;
  androidDpiRange: string;
} {
  const tier = FREE_FIRE_RAM_TIERS.find((t) => t.id === ramTierId)!;
  const ranges = tier.ranges!;
  return {
    values: {
      general: roundHalfUp((ranges.general.min + ranges.general.max) / 2),
      red_dot: roundHalfUp((ranges.red_dot.min + ranges.red_dot.max) / 2),
      '2x': roundHalfUp((ranges['2x'].min + ranges['2x'].max) / 2),
      '4x': roundHalfUp((ranges['4x'].min + ranges['4x'].max) / 2),
      sniper: roundHalfUp((ranges.sniper.min + ranges.sniper.max) / 2),
      free_look: roundHalfUp((ranges.free_look.min + ranges.free_look.max) / 2),
    },
    androidDpiRange: tier.androidDpiRange,
  };
}

// ============================================================================
// §2 Sensitivity Generator Engine
// ============================================================================

export interface FreeFireGeneratorInput {
  ramTier: FreeFireRamTierId;
  screenSizeInches: number;
  fps: FreeFireFpsOption;
  fingers: FreeFireFingerCount;
  playstyle: FreeFirePlaystyle;
  fireButtonSize?: number;
  enforceSanityRanges?: boolean;
}

export const FREE_FIRE_DEFAULT_INPUT: Required<FreeFireGeneratorInput> = {
  ramTier: 'reference_1a',
  screenSizeInches: 6.5,
  fps: 60,
  fingers: 3,
  playstyle: 'balanced',
  fireButtonSize: FREE_FIRE_FIRE_BUTTON_BOUNDS.defaultValue,
  enforceSanityRanges: true,
};

const FPS_FACTORS: Record<FreeFireFpsOption, number> = {
  30: 1.04,
  40: 1.02,
  60: 1.0,
  90: 0.97,
  120: 0.95,
};

const FINGER_FACTORS: Record<FreeFireFingerCount, number> = {
  2: 1.03,
  3: 1.0,
  4: 0.98,
  5: 0.96,
};

const PLAYSTYLE_FACTORS: Record<
  FreeFirePlaystyle,
  Record<FreeFireSliderId, number>
> = {
  balanced: {
    general: 1,
    red_dot: 1,
    '2x': 1,
    '4x': 1,
    sniper: 1,
    free_look: 1,
  },
  one_tap: {
    general: 1.04,
    red_dot: 1.04,
    '2x': 1.01,
    '4x': 0.98,
    sniper: 0.95,
    free_look: 1,
  },
  drag_headshot: {
    general: 1.05,
    red_dot: 1.05,
    '2x': 1.03,
    '4x': 1.0,
    sniper: 0.97,
    free_look: 1.02,
  },
  rusher: {
    general: 1.05,
    red_dot: 1.04,
    '2x': 1.02,
    '4x': 0.98,
    sniper: 0.94,
    free_look: 1.08,
  },
  sniper: {
    general: 0.98,
    red_dot: 0.98,
    '2x': 0.96,
    '4x': 0.94,
    sniper: 0.92,
    free_look: 1,
  },
};

export function getScreenSizeFactor(screenInches: number): number {
  const clamped = Math.min(13.0, Math.max(4.7, Number(screenInches) || 6.5));
  if (Math.abs(clamped - 6.5) < 0.01) return 1.0;
  if (clamped < 6.5) {
    // Compact phones scale gently higher (max ~1.04 at 4.7")
    const factor = 1 + (6.5 - clamped) * 0.022;
    return Number(Math.min(1.05, factor).toFixed(4));
  }
  if (clamped <= 7.5) {
    const factor = 1 - (clamped - 6.5) * 0.02;
    return Number(Math.max(0.95, factor).toFixed(4));
  }
  // Tablets (7.5"–13.0") scale gently down (~0.88 around 11.0")
  const factor = 0.98 - (clamped - 7.5) * 0.0285;
  return Number(Math.max(0.82, factor).toFixed(4));
}

export interface FreeFireGeneratedRow extends FreeFireSliderMeta {
  ramTierRangeLabel: string | null;
  ramTierMidpoint: number | null;
  cell: FreeFireCellResult;
}

export interface FreeFireGeneratorOutput {
  input: Required<FreeFireGeneratorInput>;
  isExactReferencePreset1a: boolean;
  isExactRamTierMidpoint: boolean;
  androidDpiHint: string;
  multipliers: {
    fpsFactor: number;
    screenFactor: number;
    fingerFactor: number;
  };
  fireButtonSize: number;
  rows: FreeFireGeneratedRow[];
  clampedRows: FreeFireGeneratedRow[];
}

export function generateFreeFireSensitivityProfile(
  rawInput: Partial<FreeFireGeneratorInput> = {}
): FreeFireGeneratorOutput {
  const input: Required<FreeFireGeneratorInput> = {
    ramTier: rawInput.ramTier ?? FREE_FIRE_DEFAULT_INPUT.ramTier,
    screenSizeInches: Math.min(
      13.0,
      Math.max(4.7, Number(rawInput.screenSizeInches ?? 6.5) || 6.5)
    ),
    fps: rawInput.fps ?? FREE_FIRE_DEFAULT_INPUT.fps,
    fingers: rawInput.fingers ?? FREE_FIRE_DEFAULT_INPUT.fingers,
    playstyle: rawInput.playstyle ?? FREE_FIRE_DEFAULT_INPUT.playstyle,
    fireButtonSize: clampToFreeFireBounds(
      rawInput.fireButtonSize ?? FREE_FIRE_FIRE_BUTTON_BOUNDS.defaultValue,
      FREE_FIRE_FIRE_BUTTON_BOUNDS.min,
      FREE_FIRE_FIRE_BUTTON_BOUNDS.max
    ),
    enforceSanityRanges:
      rawInput.enforceSanityRanges ?? FREE_FIRE_DEFAULT_INPUT.enforceSanityRanges,
  };

  const tierCfg =
    FREE_FIRE_RAM_TIERS.find((t) => t.id === input.ramTier) ??
    FREE_FIRE_RAM_TIERS[0];

  const isExactReferencePreset1a =
    input.ramTier === 'reference_1a' &&
    Math.abs(input.screenSizeInches - 6.5) < 0.01 &&
    input.fps === 60 &&
    input.fingers === 3 &&
    input.playstyle === 'balanced';

  const isExactRamTierMidpoint =
    input.ramTier !== 'reference_1a' &&
    Math.abs(input.screenSizeInches - 6.5) < 0.01 &&
    input.fps === 60 &&
    input.fingers === 3 &&
    input.playstyle === 'balanced';

  const fpsFactor = FPS_FACTORS[input.fps];
  const screenFactor = getScreenSizeFactor(input.screenSizeInches);
  const fingerFactor = FINGER_FACTORS[input.fingers];
  const styleFactors = PLAYSTYLE_FACTORS[input.playstyle];

  const ramMidpoints =
    input.ramTier !== 'reference_1a' ? getRamTierMidpoints(input.ramTier) : null;

  const rows: FreeFireGeneratedRow[] = FREE_FIRE_SLIDERS.map((slider) => {
    const baseVal =
      ramMidpoints !== null
        ? ramMidpoints.values[slider.id]
        : FREE_FIRE_REFERENCE_PRESET_1A[slider.id];

    const tierBounds = tierCfg.ranges ? tierCfg.ranges[slider.id] : null;
    const rawScaled =
      baseVal *
      fpsFactor *
      screenFactor *
      fingerFactor *
      styleFactors[slider.id];

    const cell = evaluateAndClampFreeFireCell(
      rawScaled,
      slider.id,
      input.enforceSanityRanges
    );

    return {
      ...slider,
      ramTierRangeLabel: tierBounds ? `${tierBounds.min}–${tierBounds.max}` : null,
      ramTierMidpoint: ramMidpoints ? ramMidpoints.values[slider.id] : null,
      cell,
    };
  });

  const clampedRows = rows.filter((r) => r.cell.clamped);

  return {
    input,
    isExactReferencePreset1a,
    isExactRamTierMidpoint,
    androidDpiHint: tierCfg.androidDpiRange,
    multipliers: {
      fpsFactor,
      screenFactor,
      fingerFactor,
    },
    fireButtonSize: input.fireButtonSize,
    rows,
    clampedRows,
  };
}

// ============================================================================
// §2 / Audit #5 Headshot & Drag Sensitivity Tuner Engine
// ============================================================================

export interface FreeFireTunerChange {
  sliderId: FreeFireSliderId;
  sliderLabel: string;
  delta: number;
  previousValue: number;
  rawNextValue: number;
  nextValue: number;
  clamped: boolean;
  clampReason: FreeFireCellResult['clampReason'];
  sanityRange: FreeFireBounds;
}

export interface FreeFireTunerApplicationResult {
  symptomId: FreeFireTunerSymptomId;
  symptomLabel: string;
  ruleSummary: string;
  nextValues: Record<FreeFireSliderId, number>;
  changes: FreeFireTunerChange[];
}

export function applyFreeFireHeadshotTunerSymptom(params: {
  currentValues: Record<FreeFireSliderId, number>;
  symptomId: FreeFireTunerSymptomId;
  targetScope?: FreeFireSliderId;
  enforceSanityRanges?: boolean;
}): FreeFireTunerApplicationResult {
  const symptom =
    FREE_FIRE_TUNER_SYMPTOMS.find((s) => s.id === params.symptomId) ??
    FREE_FIRE_TUNER_SYMPTOMS[0];
  const targetScope: FreeFireSliderId = params.targetScope ?? 'red_dot';
  const enforceSanity = params.enforceSanityRanges ?? true;

  const deltas: Partial<Record<FreeFireSliderId, number>> = {};

  if (symptom.deltaPerScope === 'selected_minus_5') {
    deltas[targetScope] = -5;
  } else if (symptom.deltaPerScope === 'selected_minus_10') {
    deltas[targetScope] = -10;
  } else if (symptom.deltaPerScope === 'selected_plus_5') {
    deltas[targetScope] = 5;
  } else if (symptom.deltaPerScope === 'all_minus_5') {
    for (const s of FREE_FIRE_SLIDERS) {
      deltas[s.id] = -5;
    }
  } else {
    Object.assign(deltas, symptom.deltaPerScope);
  }

  const nextValues: Record<FreeFireSliderId, number> = {
    ...params.currentValues,
  };
  const changes: FreeFireTunerChange[] = [];

  for (const slider of FREE_FIRE_SLIDERS) {
    const delta = deltas[slider.id];
    if (delta === undefined || delta === 0) continue;
    const prev = params.currentValues[slider.id];
    const rawNext = prev + delta;
    const evaluated = evaluateAndClampFreeFireCell(
      rawNext,
      slider.id,
      enforceSanity
    );
    nextValues[slider.id] = evaluated.value;
    changes.push({
      sliderId: slider.id,
      sliderLabel: slider.label,
      delta,
      previousValue: prev,
      rawNextValue: evaluated.rawValue,
      nextValue: evaluated.value,
      clamped: evaluated.clamped,
      clampReason: evaluated.clampReason,
      sanityRange: evaluated.sanityRange,
    });
  }

  return {
    symptomId: symptom.id,
    symptomLabel: symptom.symptomLabel,
    ruleSummary: symptom.ruleSummary,
    nextValues,
    changes,
  };
}

// ============================================================================
// §3 Sensitivity Scale Converter (0–100 <-> 0–200 OB44 Patch, 16 Apr 2024)
// NOT linear and NOT one ratio for all sliders — piecewise-linear per slider
// through (0 -> 0), anchor pair(s), and (100 -> 200).
// ============================================================================

export type FreeFireScaleDirection = 'old_to_new' | 'new_to_old';

export interface FreeFireScaleAnchorSpec {
  sliderId: FreeFireSliderId;
  label: string;
  publishedPairLabel: string;
  /** Strictly increasing knot pairs [oldVal_0_to_100, newVal_0_to_200]. */
  knots: ReadonlyArray<readonly [number, number]>;
}

export const FREE_FIRE_SCALE_ANCHORS: ReadonlyArray<FreeFireScaleAnchorSpec> = [
  {
    sliderId: 'general',
    label: 'General',
    publishedPairLabel: '95–96 → 185',
    knots: [
      [0, 0],
      [95, 185],
      [100, 200],
    ],
  },
  {
    sliderId: 'red_dot',
    label: 'Red Dot',
    publishedPairLabel: '92–94 → 175–180',
    knots: [
      [0, 0],
      [92, 175],
      [94, 180],
      [100, 200],
    ],
  },
  {
    sliderId: '2x',
    label: '2x Scope',
    publishedPairLabel: '82–88 → 160',
    knots: [
      [0, 0],
      [85, 160],
      [100, 200],
    ],
  },
  {
    sliderId: '4x',
    label: '4x Scope',
    publishedPairLabel: '72–78 → 140',
    knots: [
      [0, 0],
      [75, 140],
      [100, 200],
    ],
  },
  {
    sliderId: 'sniper',
    label: 'Sniper Scope',
    publishedPairLabel: '37–45 → 85–90',
    knots: [
      [0, 0],
      [37, 85],
      [45, 90],
      [100, 200],
    ],
  },
  {
    sliderId: 'free_look',
    label: 'Free Look',
    publishedPairLabel: '82–85 → 120',
    knots: [
      [0, 0],
      [85, 120],
      [100, 200],
    ],
  },
];

export const FREE_FIRE_SCALE_CONVERTER_NOTES = {
  historicalFact:
    'Free Fire switched sensitivity sliders from 0–100 to 0–200 on 16 Apr 2024 (OB44 patch). Published dual-scale tables (redgame + Trucoman) show the mapping is NOT pure 2× doubling and differs per slider (e.g. Free Look old 85 → 120, NOT 170).',
  builderModelLabel:
    'Builder’s Approximation Model: Piecewise-linear interpolation per slider through (0 → 0), the published anchor pair(s), and (100 → 200).',
  noGyroscopeNote:
    'No Gyroscope: Free Fire has only these six sliders on both 0–100 and 0–200 scales.',
} as const;

export const FREE_FIRE_DEFAULT_OLD_PROFILE: Record<FreeFireSliderId, number> = {
  general: 95,
  red_dot: 93,
  '2x': 85,
  '4x': 75,
  sniper: 41,
  free_look: 85,
};

export interface FreeFireScaleRowResult {
  sliderId: FreeFireSliderId;
  label: string;
  publishedPairLabel: string;
  inputValue: number;
  rawConverted: number;
  convertedValue: number;
  unclampedNewScaleValue: number;
  sanityRange: FreeFireBounds;
  outsideSanity: boolean;
  clampedToSanity: boolean;
  sanityClampedValue: number;
}

function interpolatePiecewise(
  x: number,
  knots: ReadonlyArray<readonly [number, number]>,
  reverse: boolean
): number {
  const xIdx = reverse ? 1 : 0;
  const yIdx = reverse ? 0 : 1;

  if (x <= knots[0][xIdx]) return knots[0][yIdx];
  const last = knots[knots.length - 1];
  if (x >= last[xIdx]) return last[yIdx];

  for (let i = 0; i < knots.length - 1; i++) {
    const x0 = knots[i][xIdx];
    const y0 = knots[i][yIdx];
    const x1 = knots[i + 1][xIdx];
    const y1 = knots[i + 1][yIdx];
    if (x >= x0 && x <= x1) {
      if (x1 === x0) return y0;
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return last[yIdx];
}

export function convertFreeFireScaleSingle(params: {
  sliderId: FreeFireSliderId;
  value: number;
  direction: FreeFireScaleDirection;
  enforceSanityRanges?: boolean;
}): FreeFireScaleRowResult {
  const spec =
    FREE_FIRE_SCALE_ANCHORS.find((a) => a.sliderId === params.sliderId) ??
    FREE_FIRE_SCALE_ANCHORS[0];
  const maxInput = params.direction === 'old_to_new' ? 100 : 200;
  const maxOutput = params.direction === 'old_to_new' ? 200 : 100;
  const clampedInput = clampToFreeFireBounds(params.value, 0, maxInput);

  const rawConverted = interpolatePiecewise(
    clampedInput,
    spec.knots,
    params.direction === 'new_to_old'
  );
  const roundedOutput = clampToFreeFireBounds(rawConverted, 0, maxOutput);

  const newScaleVal =
    params.direction === 'old_to_new' ? roundedOutput : clampedInput;
  const sanityEval = evaluateAndClampFreeFireCell(newScaleVal, spec.sliderId, true);

  const finalValue =
    params.direction === 'old_to_new' && params.enforceSanityRanges
      ? sanityEval.value
      : roundedOutput;

  return {
    sliderId: spec.sliderId,
    label: spec.label,
    publishedPairLabel: spec.publishedPairLabel,
    inputValue: clampedInput,
    rawConverted: Number(rawConverted.toFixed(1)),
    convertedValue: finalValue,
    unclampedNewScaleValue: roundedOutput,
    sanityRange: FREE_FIRE_SANITY_RANGES[spec.sliderId],
    outsideSanity: sanityEval.clamped,
    clampedToSanity:
      params.direction === 'old_to_new' &&
      Boolean(params.enforceSanityRanges) &&
      sanityEval.clamped,
    sanityClampedValue: sanityEval.value,
  };
}

export function convertFreeFireScaleProfile(params: {
  values: Partial<Record<FreeFireSliderId, number>>;
  direction: FreeFireScaleDirection;
  enforceSanityRanges?: boolean;
}): FreeFireScaleRowResult[] {
  const defaults =
    params.direction === 'old_to_new'
      ? FREE_FIRE_DEFAULT_OLD_PROFILE
      : FREE_FIRE_REFERENCE_PRESET_1A;

  return FREE_FIRE_SLIDERS.map((slider) =>
    convertFreeFireScaleSingle({
      sliderId: slider.id,
      value: params.values[slider.id] ?? defaults[slider.id],
      direction: params.direction,
      enforceSanityRanges: params.enforceSanityRanges,
    })
  );
}

// ============================================================================
// §4 Device-to-Device Sensitivity Converter (0–200 OB44 Scale)
// Community model preserving physical thumb travel adjusted by FPS deltas.
// ============================================================================

export interface FreeFireDeviceAnchorPreset {
  id: string;
  name: string;
  screenInches: number;
  fps: FreeFireFpsOption;
  values: Record<FreeFireSliderId, number>;
  sourceNote: string;
}

export const FREE_FIRE_DEVICE_ANCHOR_PRESETS: ReadonlyArray<FreeFireDeviceAnchorPreset> =
  [
    {
      id: 'iphone_14_pro',
      name: 'iPhone 14 Pro (6.1″ · 120 FPS)',
      screenInches: 6.1,
      fps: 120,
      values: {
        general: 170,
        red_dot: 162,
        '2x': 149,
        '4x': 137,
        sniper: 82,
        free_look: 72,
      },
      sourceNote: '§4 Anchor: General 170 · Red Dot 162 · 4x 137',
    },
    {
      id: 'iphone_14_pro_max',
      name: 'iPhone 14 Pro Max (6.7″ · 120 FPS)',
      screenInches: 6.7,
      fps: 120,
      values: {
        general: 164,
        red_dot: 156,
        '2x': 144,
        '4x': 132,
        sniper: 79,
        free_look: 69,
      },
      sourceNote: '§4 Anchor: General 164 · Red Dot 156 · 4x 132',
    },
    {
      id: 'iphone_15',
      name: 'iPhone 15 (6.1″ · 60 FPS)',
      screenInches: 6.1,
      fps: 60,
      values: {
        general: 185,
        red_dot: 176,
        '2x': 162,
        '4x': 149,
        sniper: 90,
        free_look: 79,
      },
      sourceNote: '§4 Anchor: General 185 · Red Dot 176 · 4x 149',
    },
    {
      id: 'iphone_15_plus',
      name: 'iPhone 15 Plus (6.7″ · 60 FPS)',
      screenInches: 6.7,
      fps: 60,
      values: {
        general: 178,
        red_dot: 170,
        '2x': 156,
        '4x': 143,
        sniper: 87,
        free_look: 76,
      },
      sourceNote: '§4 Anchor: General 178 · Red Dot 170 · 4x 143',
    },
    {
      id: 'standard_65_60',
      name: 'Standard Phone §1a Reference (6.5″ · 60 FPS)',
      screenInches: 6.5,
      fps: 60,
      values: { ...FREE_FIRE_REFERENCE_PRESET_1A },
      sourceNote: '§1a Community Preset: 180 / 172 / 160 / 145 / 90 / 75',
    },
  ];

export const FREE_FIRE_DEVICE_CONVERTER_NOTES = {
  communityModelLabel:
    'Community Model (Direction corroborated by TalkEsport): Preserves physical thumb travel per turn across screen sizes, adjusted by FPS deltas derived from verified §4 device anchors.',
  derivedDeltasNote:
    'Derived §4 deltas: +0.6″ at same FPS → ≈ −6 General/Red Dot, ≈ −5 4x Scope; 120 FPS → 60 FPS at same screen size → ≈ +15 General, +14 Red Dot, +12 4x Scope.',
  perDeviceNote:
    'Settings save per device in Free Fire (not per account). No gyroscope option exists in Free Fire.',
} as const;

// Per +0.6" screen size delta (exact -6 for General/Red Dot, -5 for 4x)
const DELTA_PER_06_INCHES: Record<FreeFireSliderId, number> = {
  general: -6,
  red_dot: -6,
  '2x': -5.5,
  '4x': -5,
  sniper: -3,
  free_look: -3,
};

// 120 FPS -> 60 FPS step at same screen size (exact +15 General, +14 Red Dot, +12 4x)
const DELTA_120_TO_60_FPS: Record<FreeFireSliderId, number> = {
  general: 15,
  red_dot: 14,
  '2x': 13,
  '4x': 12,
  sniper: 8,
  free_look: 7,
};

/**
 * Relative FPS offset referenced to 120 FPS (= 0).
 * At 60 FPS, returns exact 1.0 × DELTA_120_TO_60_FPS (+15 General, +14 Red Dot, +12 4x).
 */
function getFpsOffsetUnits(fps: FreeFireFpsOption): number {
  if (fps === 120) return 0;
  if (fps === 90) return 0.5;
  if (fps === 60) return 1.0;
  if (fps === 40) return 1.25;
  return 1.38; // 30 FPS
}

export interface FreeFireDeviceConversionInput {
  sourceScreenInches: number;
  targetScreenInches: number;
  sourceFps: FreeFireFpsOption;
  targetFps: FreeFireFpsOption;
  sourceValues: Partial<Record<FreeFireSliderId, number>>;
  enforceSanityRanges?: boolean;
}

export interface FreeFireDeviceConvertedRow {
  sliderId: FreeFireSliderId;
  label: string;
  sourceValue: number;
  screenDelta: number;
  fpsDelta: number;
  rawTargetValue: number;
  value: number;
  sanityRange: FreeFireBounds;
  outsideSanity: boolean;
  clamped: boolean;
  clampReason: FreeFireCellResult['clampReason'];
  sanityClampedValue: number;
}

export interface FreeFireDeviceConversionResult {
  sourceScreenInches: number;
  targetScreenInches: number;
  sourceFps: FreeFireFpsOption;
  targetFps: FreeFireFpsOption;
  rows: FreeFireDeviceConvertedRow[];
  clampedRows: FreeFireDeviceConvertedRow[];
  outOfSanityRows: FreeFireDeviceConvertedRow[];
}

export function convertFreeFireDeviceSensitivity(
  rawInput: FreeFireDeviceConversionInput
): FreeFireDeviceConversionResult {
  const sourceScreenInches = Math.min(
    13.0,
    Math.max(4.7, Number(rawInput.sourceScreenInches) || 6.1)
  );
  const targetScreenInches = Math.min(
    13.0,
    Math.max(4.7, Number(rawInput.targetScreenInches) || 6.7)
  );
  const screenDiff06Steps = (targetScreenInches - sourceScreenInches) / 0.6;
  const fpsOffsetDiff =
    getFpsOffsetUnits(rawInput.targetFps) - getFpsOffsetUnits(rawInput.sourceFps);
  const enforceSanity = rawInput.enforceSanityRanges ?? false;

  const rows: FreeFireDeviceConvertedRow[] = FREE_FIRE_SLIDERS.map((slider) => {
    const src = clampToFreeFireBounds(
      rawInput.sourceValues[slider.id] ??
        FREE_FIRE_DEVICE_ANCHOR_PRESETS[0].values[slider.id],
      FREE_FIRE_SYSTEM_BOUNDS.min,
      FREE_FIRE_SYSTEM_BOUNDS.max
    );
    const screenDelta = screenDiff06Steps * DELTA_PER_06_INCHES[slider.id];
    const fpsDelta = fpsOffsetDiff * DELTA_120_TO_60_FPS[slider.id];
    const rawTarget = src + screenDelta + fpsDelta;

    const evaluated = evaluateAndClampFreeFireCell(
      rawTarget,
      slider.id,
      enforceSanity
    );
    const sanityCheck = evaluateAndClampFreeFireCell(rawTarget, slider.id, true);

    return {
      sliderId: slider.id,
      label: slider.label,
      sourceValue: src,
      screenDelta: Number(screenDelta.toFixed(1)),
      fpsDelta: Number(fpsDelta.toFixed(1)),
      rawTargetValue: roundHalfUp(rawTarget),
      value: evaluated.value,
      sanityRange: evaluated.sanityRange,
      outsideSanity: sanityCheck.clamped,
      clamped: evaluated.clamped,
      clampReason: evaluated.clampReason,
      sanityClampedValue: sanityCheck.value,
    };
  });

  return {
    sourceScreenInches,
    targetScreenInches,
    sourceFps: rawInput.sourceFps,
    targetFps: rawInput.targetFps,
    rows,
    clampedRows: rows.filter((r) => r.clamped),
    outOfSanityRows: rows.filter((r) => r.outsideSanity),
  };
}

