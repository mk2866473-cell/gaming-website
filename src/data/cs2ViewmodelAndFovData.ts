/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §3 - VIEWMODEL ===
// Commands and defaults: viewmodel_fov default 60 · viewmodel_offset_x default 1 · viewmodel_offset_y default 1 · viewmodel_offset_z default -1.
// Ranges: fov 54–68 · offset_x -2.5 to 2.5 · offset_y -2 to 2 · offset_z -2 to 2.
// Presets: viewmodel_presetpos 1 = Desktop (60 / 1 / 1 / -1) · 2 = Classic. The Couch preset was deprecated by Valve on 25 Apr 2024 — never offer it.
// Hand: cl_righthand does NOT exist in CS2. cl_prefer_lefthanded 0 = right (default), 1 = left. switchhands command (default key H) toggles in-game.
// Community "pro" preset (label it as a community preset, not game data): 68 / 2.5 / 0 / -1.5.
// The viewmodel never changes recoil, spread, accuracy or camera FOV.

export interface Cs2ViewmodelRange {
  min: number;
  max: number;
  defaultValue: number;
  step: number;
  label: string;
  cvar: string;
}

export const CS2_VIEWMODEL_RANGES: Record<'fov' | 'offsetX' | 'offsetY' | 'offsetZ', Cs2ViewmodelRange> = {
  fov: {
    min: 54,
    max: 68,
    defaultValue: 60,
    step: 0.5,
    label: 'Viewmodel FOV',
    cvar: 'viewmodel_fov',
  },
  offsetX: {
    min: -2.5,
    max: 2.5,
    defaultValue: 1,
    step: 0.1,
    label: 'Offset X (Left / Right)',
    cvar: 'viewmodel_offset_x',
  },
  offsetY: {
    min: -2,
    max: 2,
    defaultValue: 1,
    step: 0.1,
    label: 'Offset Y (Forward / Back)',
    cvar: 'viewmodel_offset_y',
  },
  offsetZ: {
    min: -2,
    max: 2,
    defaultValue: -1,
    step: 0.1,
    label: 'Offset Z (Up / Down)',
    cvar: 'viewmodel_offset_z',
  },
};

export interface Cs2ViewmodelPreset {
  id: 'desktop' | 'community-pro';
  label: string;
  badgeText: string;
  description: string;
  fov: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  isCommunityPreset: boolean;
}

export const CS2_VIEWMODEL_PRESETS: Cs2ViewmodelPreset[] = [
  {
    id: 'desktop',
    label: 'Desktop (viewmodel_presetpos 1)',
    badgeText: 'Official Default',
    description: 'Valve official Desktop preset: 60 / 1 / 1 / −1',
    fov: 60,
    offsetX: 1,
    offsetY: 1,
    offsetZ: -1,
    isCommunityPreset: false,
  },
  {
    id: 'community-pro',
    label: 'Community "Pro" Preset',
    badgeText: 'Community Preset (Not Game Data)',
    description: 'Popular community competitive viewmodel: 68 / 2.5 / 0 / −1.5',
    fov: 68,
    offsetX: 2.5,
    offsetY: 0,
    offsetZ: -1.5,
    isCommunityPreset: true,
  },
];

export type Cs2HandPreference = 0 | 1; // 0 = Right (default), 1 = Left

export interface ClampedNumericValue {
  rawValue: number;
  clampedValue: number;
  wasClamped: boolean;
  clampDirection: 'none' | 'below-min' | 'above-max';
}

export function clampViewmodelValue(
  rawInput: string,
  range: Cs2ViewmodelRange
): ClampedNumericValue {
  const parsed = parseFloat(rawInput);
  if (!Number.isFinite(parsed)) {
    return {
      rawValue: range.defaultValue,
      clampedValue: range.defaultValue,
      wasClamped: false,
      clampDirection: 'none',
    };
  }

  if (parsed < range.min) {
    return {
      rawValue: parsed,
      clampedValue: range.min,
      wasClamped: true,
      clampDirection: 'below-min',
    };
  }

  if (parsed > range.max) {
    return {
      rawValue: parsed,
      clampedValue: range.max,
      wasClamped: true,
      clampDirection: 'above-max',
    };
  }

  // Round cleanly to avoid float drift while preserving 0.5 / 0.1 precision
  const rounded = Math.round(parsed * 100) / 100;
  return {
    rawValue: parsed,
    clampedValue: Object.is(rounded, -0) ? 0 : rounded,
    wasClamped: false,
    clampDirection: 'none',
  };
}

export function formatViewmodelNum(val: number): string {
  const clean = Math.round(val * 100) / 100;
  const zeroSafe = Object.is(clean, -0) ? 0 : clean;
  return Number(zeroSafe.toFixed(2)).toString();
}

export function buildViewmodelConsoleCommand(params: {
  fov: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  preferLefthanded: Cs2HandPreference;
}): string {
  return [
    `viewmodel_fov ${formatViewmodelNum(params.fov)}`,
    `viewmodel_offset_x ${formatViewmodelNum(params.offsetX)}`,
    `viewmodel_offset_y ${formatViewmodelNum(params.offsetY)}`,
    `viewmodel_offset_z ${formatViewmodelNum(params.offsetZ)}`,
    `cl_prefer_lefthanded ${params.preferLefthanded}`,
  ].join('; ');
}

// === VERIFIED DATA §10 - ASPECT RATIO & FOV ===
// CS2 camera FOV is fixed in matchmaking. The engine renders 90° horizontal FOV at 4:3 and widens horizontally with aspect ratio:
// hFOV = 2 × atan( tan(45°) × (aspect ÷ (4/3)) ), aspect = width ÷ height.
// Reference values: 5:4 → 86.30° · 4:3 → 90.00° · 3:2 → 96.73° · 16:10 → 100.39° · 16:9 → 106.26° · 21:9 → 120.51°.
// Stretched mode: models scale horizontally by display aspect ÷ render aspect (4:3 on 16:9 = 1.3333, models 33.3% wider);
// the render hFOV stays the render-aspect value. Black-bars mode: factor 1.0.
// Reference only: 1280×960 (4:3 stretched) is used by 53% of pros (ProSettings, Nov 2026).

export type Cs2DisplayMode = 'native' | 'stretched' | 'black-bars';

export interface Cs2QuickResolution {
  id: string;
  label: string;
  width: number;
  height: number;
  nominalAspectLabel: string;
  proUsageNote?: string;
}

export const CS2_QUICK_RESOLUTIONS: Cs2QuickResolution[] = [
  {
    id: '1280x960',
    label: '1280×960 (4:3)',
    width: 1280,
    height: 960,
    nominalAspectLabel: '4:3',
    proUsageNote: '53% of CS2 pros (ProSettings, Nov 2026)',
  },
  {
    id: '1920x1080',
    label: '1920×1080 (16:9)',
    width: 1920,
    height: 1080,
    nominalAspectLabel: '16:9',
  },
  {
    id: '1680x1050',
    label: '1680×1050 (16:10)',
    width: 1680,
    height: 1050,
    nominalAspectLabel: '16:10',
  },
  {
    id: '2560x1080',
    label: '2560×1080 (21:9)',
    width: 2560,
    height: 1080,
    nominalAspectLabel: '21:9',
  },
];

export interface Cs2MonitorAspectOption {
  id: string;
  label: string;
  ratio: number;
}

export const CS2_MONITOR_ASPECTS: Cs2MonitorAspectOption[] = [
  { id: '16:9', label: '16:9 Widescreen (Standard)', ratio: 16 / 9 },
  { id: '16:10', label: '16:10 Widescreen', ratio: 16 / 10 },
  { id: '21:9', label: '21:9 Ultrawide', ratio: 21 / 9 },
  { id: '4:3', label: '4:3 Standard', ratio: 4 / 3 },
  { id: '5:4', label: '5:4 Square-ish', ratio: 5 / 4 },
];

export interface Cs2ReferenceAspectRow {
  aspectLabel: string;
  decimalRatio: string;
  exampleResolution: string;
  hFovDeg: number;
  stretchedOn169Factor: string;
  notes: string;
}

export function calculateCs2HorizontalFov(aspectRatio: number): number {
  if (!Number.isFinite(aspectRatio) || aspectRatio <= 0) return 90;
  // hFOV = 2 * atan(tan(45 deg) * (aspect / (4/3)))
  const rad = 2 * Math.atan(Math.tan(Math.PI / 4) * (aspectRatio / (4 / 3)));
  return (rad * 180) / Math.PI;
}

export const CS2_REFERENCE_ASPECT_TABLE: Cs2ReferenceAspectRow[] = [
  {
    aspectLabel: '5:4',
    decimalRatio: (5 / 4).toFixed(4),
    exampleResolution: '1280×1024',
    hFovDeg: Number(calculateCs2HorizontalFov(5 / 4).toFixed(2)), // 86.30
    stretchedOn169Factor: ((16 / 9) / (5 / 4)).toFixed(4),
    notes: 'Narrowest competitive ratio; slightly tighter horizontal peripheral view',
  },
  {
    aspectLabel: '4:3',
    decimalRatio: (4 / 3).toFixed(4),
    exampleResolution: '1280×960',
    hFovDeg: Number(calculateCs2HorizontalFov(4 / 3).toFixed(2)), // 90.00
    stretchedOn169Factor: ((16 / 9) / (4 / 3)).toFixed(4), // 1.3333
    notes: 'Base 90.00° CS2 reference FOV; 1280×960 stretched used by 53% of pros (Nov 2026)',
  },
  {
    aspectLabel: '3:2',
    decimalRatio: (3 / 2).toFixed(4),
    exampleResolution: '1440×960',
    hFovDeg: Number(calculateCs2HorizontalFov(3 / 2).toFixed(2)), // 96.73
    stretchedOn169Factor: ((16 / 9) / (3 / 2)).toFixed(4),
    notes: 'Intermediate ratio between 4:3 and 16:10',
  },
  {
    aspectLabel: '16:10',
    decimalRatio: (16 / 10).toFixed(4),
    exampleResolution: '1680×1050',
    hFovDeg: Number(calculateCs2HorizontalFov(16 / 10).toFixed(2)), // 100.39
    stretchedOn169Factor: ((16 / 9) / (16 / 10)).toFixed(4),
    notes: 'Balanced stretch factor (11.1% wider models on 16:9) with wider FOV than 4:3',
  },
  {
    aspectLabel: '16:9',
    decimalRatio: (16 / 9).toFixed(4),
    exampleResolution: '1920×1080',
    hFovDeg: Number(calculateCs2HorizontalFov(16 / 9).toFixed(2)), // 106.26
    stretchedOn169Factor: '1.0000',
    notes: 'Modern native widescreen standard with full 106.26° horizontal FOV',
  },
  {
    aspectLabel: '21:9',
    decimalRatio: (21 / 9).toFixed(4),
    exampleResolution: '2560×1080',
    hFovDeg: Number(calculateCs2HorizontalFov(21 / 9).toFixed(2)), // 120.51
    stretchedOn169Factor: '0.7500',
    notes: 'Ultrawide horizontal FOV expansion (~120.51° at 21:9)',
  },
];

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export interface Cs2FovCalculationResult {
  width: number;
  height: number;
  pixelAspectRatio: number;
  simplifiedAspectLabel: string;
  nominalAspectLabel: string;
  renderHFovDeg: number;
  nominal219HFovDeg: number | null;
  displayMode: Cs2DisplayMode;
  monitorAspectLabel: string;
  monitorAspectRatio: number;
  modelWidthFactor: number;
  widerPercentage: number;
  is2560x1080: boolean;
}

export function calculateCs2FovMetrics(params: {
  width: number;
  height: number;
  displayMode: Cs2DisplayMode;
  monitorAspectId: string;
}): Cs2FovCalculationResult {
  const safeW = Math.max(320, Math.round(params.width));
  const safeH = Math.max(240, Math.round(params.height));
  const pixelAspect = safeW / safeH;

  const divisor = gcd(safeW, safeH);
  const simpW = safeW / divisor;
  const simpH = safeH / divisor;
  const simplifiedAspectLabel = `${simpW}:${simpH}`;

  // Identify nominal label (noting 2560x1080 is commonly referred to as 21:9 ultrawide)
  let nominalAspectLabel = simplifiedAspectLabel;
  if (Math.abs(pixelAspect - 4 / 3) < 0.005) nominalAspectLabel = '4:3';
  else if (Math.abs(pixelAspect - 16 / 9) < 0.005) nominalAspectLabel = '16:9';
  else if (Math.abs(pixelAspect - 16 / 10) < 0.005) nominalAspectLabel = '16:10';
  else if (Math.abs(pixelAspect - 5 / 4) < 0.005) nominalAspectLabel = '5:4';
  else if (Math.abs(pixelAspect - 3 / 2) < 0.005) nominalAspectLabel = '3:2';
  else if (safeW === 2560 && safeH === 1080) nominalAspectLabel = '21:9';
  else if (Math.abs(pixelAspect - 21 / 9) < 0.05) nominalAspectLabel = '21:9';

  const is2560x1080 = safeW === 2560 && safeH === 1080;
  // For 2560x1080 (marketed 21:9), also compute nominal 21:9 (120.51°) vs exact 64:27 (121.28°)
  const exactHFov = calculateCs2HorizontalFov(pixelAspect);
  const nominal219HFovDeg = is2560x1080 ? calculateCs2HorizontalFov(21 / 9) : null;

  const monitorOpt =
    CS2_MONITOR_ASPECTS.find((m) => m.id === params.monitorAspectId) ??
    CS2_MONITOR_ASPECTS[0];

  let modelWidthFactor = 1.0;
  let effectiveMonitorRatio = pixelAspect;
  let effectiveMonitorLabel = nominalAspectLabel;

  if (params.displayMode === 'stretched') {
    effectiveMonitorRatio = monitorOpt.ratio;
    effectiveMonitorLabel = monitorOpt.id;
    modelWidthFactor = monitorOpt.ratio / pixelAspect;
  } else if (params.displayMode === 'black-bars') {
    effectiveMonitorRatio = monitorOpt.ratio;
    effectiveMonitorLabel = monitorOpt.id;
    modelWidthFactor = 1.0;
  }

  const widerPercentage = (modelWidthFactor - 1) * 100;

  return {
    width: safeW,
    height: safeH,
    pixelAspectRatio: pixelAspect,
    simplifiedAspectLabel,
    nominalAspectLabel,
    renderHFovDeg: exactHFov,
    nominal219HFovDeg,
    displayMode: params.displayMode,
    monitorAspectLabel: effectiveMonitorLabel,
    monitorAspectRatio: effectiveMonitorRatio,
    modelWidthFactor,
    widerPercentage,
    is2560x1080,
  };
}
