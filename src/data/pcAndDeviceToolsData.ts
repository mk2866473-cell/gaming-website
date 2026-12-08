/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ToolItem } from './types';

export type DistanceUnit = 'inch' | 'cm';

export interface MouseDpiPass {
  id: number;
  counts: number;
  distance: number;
  unit: DistanceUnit;
  measuredDpi: number;
  timestamp: number;
}

/**
 * Calculates measured DPI from raw counts and physical distance.
 * 1 inch = 2.54 cm.
 * DPI = counts / distanceInInches.
 * Rounded to nearest 10 DPI.
 */
export function calculateMeasuredDpi(
  counts: number,
  distance: number,
  unit: DistanceUnit
): number {
  if (counts <= 0 || distance <= 0) return 0;
  const inches = unit === 'inch' ? distance : distance / 2.54;
  const rawDpi = counts / inches;
  return Math.round(rawDpi / 10) * 10;
}

/**
 * Calculates percentage deviation between measured DPI and nominal configured DPI.
 * Deviation % = ((measured - configured) / configured) * 100
 */
export function calculateDpiDeviation(
  measuredDpi: number,
  configuredDpi: number
): number {
  if (configuredDpi <= 0 || measuredDpi <= 0) return 0;
  const deviation = ((measuredDpi - configuredDpi) / configuredDpi) * 100;
  return Math.round(deviation * 10) / 10;
}

/**
 * Calculates compensated in-game sensitivity to maintain identical physical cm/360.
 * Compensated sens = currentSensitivity * (configuredDpi / measuredDpi)
 */
export function calculateCompensatedSensitivity(
  currentSensitivity: number,
  configuredDpi: number,
  measuredDpi: number
): number {
  if (currentSensitivity <= 0 || configuredDpi <= 0 || measuredDpi <= 0) {
    return currentSensitivity;
  }
  const compensated = currentSensitivity * (configuredDpi / measuredDpi);
  return Math.round(compensated * 1000) / 1000;
}

export const CPS_DURATIONS = [1, 5, 10, 30, 60] as const;
export type CpsDuration = (typeof CPS_DURATIONS)[number];

/**
 * Calculates Clicks Per Second (CPS) = total clicks / test duration in seconds,
 * rounded to 1 decimal place per Verified Data §4.
 */
export function calculateCps(clicks: number, durationSeconds: number): number {
  if (clicks <= 0 || durationSeconds <= 0) return 0;
  return Math.round((clicks / durationSeconds) * 10) / 10;
}

export type ClickGapClassification = 'flagged' | 'grey-zone' | 'normal';
export type MouseButtonKey = 'left' | 'right' | 'middle';

/**
 * Classifies inter-click gap (in ms) per Verified Data §4 heuristic:
 * - < 50 ms: suspected chatter ('flagged')
 * - 50–80 ms: grey zone ('grey-zone')
 * - > 80 ms: normal deliberate click ('normal')
 */
export function classifyClickGap(gapMs: number): ClickGapClassification {
  if (gapMs < 50) return 'flagged';
  if (gapMs <= 80) return 'grey-zone';
  return 'normal';
}

export interface ButtonGapSummary {
  totalClicks: number;
  flaggedCount: number;
  greyZoneCount: number;
  normalCount: number;
  smallestGapMs: number | null;
}

/**
 * Summarizes recorded inter-click gaps for a mouse button.
 */
export function summarizeButtonGaps(
  gapsMs: number[],
  totalClicks: number = gapsMs.length > 0 ? gapsMs.length + 1 : 0
): ButtonGapSummary {
  let flaggedCount = 0;
  let greyZoneCount = 0;
  let normalCount = 0;
  let smallestGapMs: number | null = null;

  for (const rawGap of gapsMs) {
    const gap = Math.round(rawGap);
    const kind = classifyClickGap(gap);
    if (kind === 'flagged') flaggedCount += 1;
    else if (kind === 'grey-zone') greyZoneCount += 1;
    else normalCount += 1;

    if (smallestGapMs === null || gap < smallestGapMs) {
      smallestGapMs = gap;
    }
  }

  return {
    totalClicks,
    flaggedCount,
    greyZoneCount,
    normalCount,
    smallestGapMs
  };
}

export interface PollingRateStep {
  hz: number;
  intervalMs: number;
  browserReliable: boolean;
}

/**
 * Verified Data §3B standard polling rate ladder:
 * 125 Hz = 8 ms · 250 Hz = 4 ms · 500 Hz = 2 ms · 1,000 Hz = 1 ms ·
 * 2,000 Hz = 0.5 ms · 4,000 Hz = 0.25 ms · 8,000 Hz = 0.125 ms
 * Browser ceiling: readings reliable for 125–1,000 Hz; above 1,000 Hz is lower bound only.
 */
export const STANDARD_POLLING_LADDER: PollingRateStep[] = [
  { hz: 125, intervalMs: 8, browserReliable: true },
  { hz: 250, intervalMs: 4, browserReliable: true },
  { hz: 500, intervalMs: 2, browserReliable: true },
  { hz: 1000, intervalMs: 1, browserReliable: true },
  { hz: 2000, intervalMs: 0.5, browserReliable: false },
  { hz: 4000, intervalMs: 0.25, browserReliable: false },
  { hz: 8000, intervalMs: 0.125, browserReliable: false }
];

/**
 * Polling rate (Hz) = 1,000 / average gap between reports (ms).
 */
export function calculatePollingRateHz(avgGapMs: number): number {
  if (avgGapMs <= 0) return 0;
  return Math.round(1000 / avgGapMs);
}

/**
 * Finds the nearest standard rate step from STANDARD_POLLING_LADDER.
 */
export function getNearestStandardPollingRate(measuredHz: number): PollingRateStep | null {
  if (measuredHz <= 0) return null;
  let best = STANDARD_POLLING_LADDER[0];
  let bestDiff = Math.abs(measuredHz - best.hz);
  for (const step of STANDARD_POLLING_LADDER) {
    const diff = Math.abs(measuredHz - step.hz);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = step;
    }
  }
  return best;
}

export const HUMAN_BENCHMARK_MEDIAN_MS = 273;
export const HUMAN_BENCHMARK_MEAN_MS = 284;
export const REACTION_ANTICIPATION_FLOOR_MS = 100;

export interface ReactionRoundRecord {
  id: number;
  timeMs: number;
  isAnticipation: boolean;
}

export interface ReactionSessionStats {
  validCount: number;
  anticipationCount: number;
  averageMs: number | null;
  medianMs: number | null;
  bestMs: number | null;
  comparisonText: string | null;
}

/**
 * Computes session average, median, and best from valid (>= 100 ms) reaction rounds.
 * Rounds < 100 ms are flagged as anticipation and excluded per Verified Data §5.
 */
export function computeReactionStats(roundsMs: number[]): ReactionSessionStats {
  const valid = roundsMs.filter((ms) => ms >= REACTION_ANTICIPATION_FLOOR_MS);
  const anticipationCount = roundsMs.length - valid.length;

  if (valid.length === 0) {
    return {
      validCount: 0,
      anticipationCount,
      averageMs: null,
      medianMs: null,
      bestMs: null,
      comparisonText: null
    };
  }

  const sum = valid.reduce((acc, v) => acc + v, 0);
  const averageMs = Math.round(sum / valid.length);
  const sorted = [...valid].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianMs =
    sorted.length % 2 === 1
      ? Math.round(sorted[mid])
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  const bestMs = Math.round(sorted[0]);

  const diff = medianMs - HUMAN_BENCHMARK_MEDIAN_MS;
  let comparisonText = '';
  if (diff < 0) {
    comparisonText = `Session median (${medianMs} ms) is ${Math.abs(diff)} ms faster than the ${HUMAN_BENCHMARK_MEDIAN_MS} ms online median.`;
  } else if (diff === 0) {
    comparisonText = `Session median (${medianMs} ms) matches the ${HUMAN_BENCHMARK_MEDIAN_MS} ms online median.`;
  } else {
    comparisonText = `Session median (${medianMs} ms) is ${diff} ms slower than the ${HUMAN_BENCHMARK_MEDIAN_MS} ms online median.`;
  }

  return {
    validCount: valid.length,
    anticipationCount,
    averageMs,
    medianMs,
    bestMs,
    comparisonText
  };
}

export interface RefreshLadderStep {
  hz: number;
  frameTimeMs: number;
}

/**
 * Verified Data §6B standard refresh rate ladder (exact 7 rungs):
 * 60 Hz = 16.67 ms · 75 Hz = 13.33 ms · 120 Hz = 8.33 ms ·
 * 144 Hz = 6.94 ms · 165 Hz = 6.06 ms · 240 Hz = 4.17 ms · 360 Hz = 2.78 ms
 */
export const STANDARD_REFRESH_LADDER: RefreshLadderStep[] = [
  { hz: 60, frameTimeMs: 16.67 },
  { hz: 75, frameTimeMs: 13.33 },
  { hz: 120, frameTimeMs: 8.33 },
  { hz: 144, frameTimeMs: 6.94 },
  { hz: 165, frameTimeMs: 6.06 },
  { hz: 240, frameTimeMs: 4.17 },
  { hz: 360, frameTimeMs: 2.78 }
];

/**
 * Measured Hz = frames counted / elapsed seconds, rounded to nearest whole number.
 */
export function calculateRefreshRateHz(
  framesCount: number,
  elapsedSeconds: number
): number {
  if (framesCount <= 0 || elapsedSeconds <= 0) return 0;
  return Math.round(framesCount / elapsedSeconds);
}

/**
 * Frame time (ms) = 1,000 / Hz, rounded to 2 decimal places.
 */
export function calculateFrameTimeMs(hz: number): number {
  if (hz <= 0) return 0;
  return Math.round((1000 / hz) * 100) / 100;
}

/**
 * Finds the nearest standard rung from STANDARD_REFRESH_LADDER.
 */
export function getNearestRefreshRung(measuredHz: number): RefreshLadderStep | null {
  if (measuredHz <= 0) return null;
  let best = STANDARD_REFRESH_LADDER[0];
  let bestDiff = Math.abs(measuredHz - best.hz);
  for (const step of STANDARD_REFRESH_LADDER) {
    const diff = Math.abs(measuredHz - step.hz);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = step;
    }
  }
  return best;
}

export interface FrameDeltaSummary {
  totalDeltas: number;
  medianDeltaMs: number | null;
  thresholdMs: number | null;
  irregularCount: number;
}

/**
 * Analyzes rAF timestamp deltas and counts frames whose delta exceeds 1.5x the median delta.
 */
export function analyzeFrameDeltas(deltasMs: number[]): FrameDeltaSummary {
  const valid = deltasMs.filter((d) => Number.isFinite(d) && d > 0);
  if (valid.length === 0) {
    return {
      totalDeltas: 0,
      medianDeltaMs: null,
      thresholdMs: null,
      irregularCount: 0
    };
  }

  const sorted = [...valid].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianDeltaMs =
    sorted.length % 2 === 1
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2;
  const thresholdMs = medianDeltaMs * 1.5;
  const irregularCount = valid.filter((d) => d > thresholdMs).length;

  return {
    totalDeltas: valid.length,
    medianDeltaMs: Math.round(medianDeltaMs * 100) / 100,
    thresholdMs: Math.round(thresholdMs * 100) / 100,
    irregularCount
  };
}

export interface DeadPixelColorField {
  id: 'black' | 'white' | 'red' | 'green' | 'blue' | 'mid-grey';
  name: string;
  hex: string;
  bgClass: string;
  hintTheme: 'light-on-dark' | 'dark-on-light';
  roleNote: string;
}

/**
 * Exact 6 verified colours in stated order:
 * black, white, red (#FF0000), green (#00FF00), blue (#0000FF), mid-grey (#808080)
 */
export const DEAD_PIXEL_COLORS: DeadPixelColorField[] = [
  {
    id: 'black',
    name: 'Black',
    hex: '#000000',
    bgClass: 'bg-[#000000]',
    hintTheme: 'light-on-dark',
    roleNote: 'Spotting bright stuck pixels or subpixels that fail to turn off'
  },
  {
    id: 'white',
    name: 'White',
    hex: '#FFFFFF',
    bgClass: 'bg-[#FFFFFF]',
    hintTheme: 'dark-on-light',
    roleNote: 'Spotting dark dead pixels or tinted dust against all lit subpixels'
  },
  {
    id: 'red',
    name: 'Red',
    hex: '#FF0000',
    bgClass: 'bg-[#FF0000]',
    hintTheme: 'light-on-dark',
    roleNote: 'Isolating red subpixels (a dead red subpixel shows black here)'
  },
  {
    id: 'green',
    name: 'Green',
    hex: '#00FF00',
    bgClass: 'bg-[#00FF00]',
    hintTheme: 'dark-on-light',
    roleNote: 'Isolating green subpixels (a dead green subpixel shows black here)'
  },
  {
    id: 'blue',
    name: 'Blue',
    hex: '#0000FF',
    bgClass: 'bg-[#0000FF]',
    hintTheme: 'light-on-dark',
    roleNote: 'Isolating blue subpixels (a dead blue subpixel shows black here)'
  },
  {
    id: 'mid-grey',
    name: 'Mid-Grey',
    hex: '#808080',
    bgClass: 'bg-[#808080]',
    hintTheme: 'light-on-dark',
    roleNote: 'Checking panel uniformity and faint burn-in / retained images'
  }
];

export function getNextDeadPixelColorIndex(
  currentIndex: number,
  totalColors: number = DEAD_PIXEL_COLORS.length
): number {
  if (totalColors <= 0) return 0;
  return (currentIndex + 1) % totalColors;
}

export function getPrevDeadPixelColorIndex(
  currentIndex: number,
  totalColors: number = DEAD_PIXEL_COLORS.length
): number {
  if (totalColors <= 0) return 0;
  return (currentIndex - 1 + totalColors) % totalColors;
}

/**
 * Verified Data §6C reference dBFS anchors:
 * RMS 1.0 -> 0 dBFS, RMS 0.5 -> -6.02 dBFS, RMS 0.25 -> -12.04 dBFS, RMS 0.1 -> -20.00 dBFS
 */
export const DBFS_REFERENCE_POINTS = [
  { rms: 1.0, dbfs: 0, label: '0 dBFS (loudest recordable digital signal)' },
  { rms: 0.5, dbfs: -6.02, label: '−6.02 dBFS' },
  { rms: 0.25, dbfs: -12.04, label: '−12.04 dBFS' },
  { rms: 0.1, dbfs: -20.0, label: '−20.00 dBFS' }
] as const;

export const MAX_MIC_RECORDING_SECONDS = 30;

/**
 * Computes Root-Mean-Square (RMS) amplitude from normalized time-domain samples [-1, 1].
 */
export function computeRmsFromSamples(samples: ArrayLike<number>): number {
  if (!samples || samples.length === 0) return 0;
  let sumSquares = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i];
    sumSquares += v * v;
  }
  return Math.sqrt(sumSquares / samples.length);
}

/**
 * Computes relative dBFS = 20 * log10(RMS), clamped at 0 dBFS.
 * Returns -Infinity for digital silence (RMS <= 0).
 */
export function calculateDbfsFromRms(rms: number): number {
  if (!Number.isFinite(rms) || rms <= 0) return -Infinity;
  const raw = 20 * Math.log10(rms);
  const clamped = Math.min(0, raw);
  return Math.round(clamped * 100) / 100;
}

/**
 * Formats dBFS cleanly: finite values show "-6.02 dBFS"; -Infinity renders "—" (meter floor).
 */
export function formatDbfsReadout(dbfs: number): string {
  if (!Number.isFinite(dbfs)) return '—';
  return `${dbfs.toFixed(2)} dBFS`;
}

export interface CameraTrackReadout {
  deviceLabel: string;
  resolutionText: string;
  reportedFpsText: string;
}

/**
 * Formats camera settings strictly from what the browser track actually reports.
 * Missing or unavailable fields return "not reported" — never estimated or upscaled.
 */
export function formatCameraTrackReadout(
  settings: { width?: number; height?: number; frameRate?: number } | null | undefined,
  deviceLabel?: string | null
): CameraTrackReadout {
  const cleanLabel = typeof deviceLabel === 'string' ? deviceLabel.trim() : '';
  const hasWidth = typeof settings?.width === 'number' && Number.isFinite(settings.width) && settings.width > 0;
  const hasHeight = typeof settings?.height === 'number' && Number.isFinite(settings.height) && settings.height > 0;
  const hasFps = typeof settings?.frameRate === 'number' && Number.isFinite(settings.frameRate) && settings.frameRate > 0;

  return {
    deviceLabel: cleanLabel.length > 0 ? cleanLabel : 'not reported',
    resolutionText: hasWidth && hasHeight ? `${settings!.width} × ${settings!.height}` : 'not reported',
    reportedFpsText: hasFps ? `${Math.round(settings!.frameRate! * 100) / 100} fps` : 'not reported'
  };
}

export const SPEAKER_REFERENCE_HZ = 440;
export const SPEAKER_SWEEP_START_HZ = 20;
export const SPEAKER_SWEEP_END_HZ = 20000;
export const SPEAKER_SWEEP_DURATION_SEC = 10;

export type SpeakerChannelMode = 'left' | 'centre' | 'right';

export const SPEAKER_CHANNEL_PAN: Record<SpeakerChannelMode, number> = {
  left: -1,
  centre: 0,
  right: 1
};

/**
 * Computes instantaneous exponential frequency (Hz) during a 20 Hz -> 20,000 Hz sweep.
 * Guaranteed monotonically non-decreasing from 20 Hz (t=0) to 20,000 Hz (t=durationSec).
 */
export function calculateSweepFrequencyHz(
  elapsedSec: number,
  durationSec: number = SPEAKER_SWEEP_DURATION_SEC
): number {
  if (durationSec <= 0 || elapsedSec <= 0) return SPEAKER_SWEEP_START_HZ;
  if (elapsedSec >= durationSec) return SPEAKER_SWEEP_END_HZ;
  const progress = elapsedSec / durationSec;
  const freq =
    SPEAKER_SWEEP_START_HZ *
    Math.pow(SPEAKER_SWEEP_END_HZ / SPEAKER_SWEEP_START_HZ, progress);
  return Math.min(
    SPEAKER_SWEEP_END_HZ,
    Math.max(SPEAKER_SWEEP_START_HZ, Math.round(freq))
  );
}

export type HardwareComparisonPick = 'weaker' | 'same' | 'stronger';
export type PartCompatibilityTier = 'below-minimum' | 'meets-minimum' | 'meets-recommended';

export const COMPATIBILITY_CHIP_LABEL: Record<PartCompatibilityTier, string> = {
  'below-minimum': 'Below minimum',
  'meets-minimum': 'Meets minimum',
  'meets-recommended': 'Meets recommended'
};

export const OVERALL_COMPATIBILITY_LABEL: Record<PartCompatibilityTier, string> = {
  'below-minimum': 'Below minimum — the game may not run',
  'meets-minimum': 'Meets minimum',
  'meets-recommended': 'Meets recommended'
};

/**
 * Maps the user's own comparison pick ("Weaker / About the same / Stronger")
 * directly to a part verdict tier without ranking real hardware.
 */
export function mapHardwareComparisonToTier(
  pick: HardwareComparisonPick
): PartCompatibilityTier {
  if (pick === 'weaker') return 'below-minimum';
  if (pick === 'same') return 'meets-minimum';
  return 'meets-recommended';
}

/**
 * Compares user RAM (GB) arithmetically against entered minimum and recommended RAM (GB).
 */
export function evaluateRamTier(
  pcRamGb: number,
  minRamGb: number,
  recRamGb?: number | null
): PartCompatibilityTier {
  if (pcRamGb < minRamGb) return 'below-minimum';
  const recTarget =
    typeof recRamGb === 'number' && Number.isFinite(recRamGb) && recRamGb > 0
      ? Math.max(minRamGb, recRamGb)
      : null;
  if (recTarget !== null && pcRamGb >= recTarget) return 'meets-recommended';
  if (recTarget === null && pcRamGb > minRamGb) return 'meets-recommended';
  return 'meets-minimum';
}

/**
 * Compares user free storage (GB) arithmetically against entered required storage (GB).
 */
export function evaluateStorageTier(
  pcFreeStorageGb: number,
  requiredStorageGb: number
): PartCompatibilityTier {
  return pcFreeStorageGb >= requiredStorageGb ? 'meets-recommended' : 'below-minimum';
}

/**
 * Overall verdict equals the weakest part across CPU, GPU, RAM, and storage.
 */
export function computeOverallCompatibility(partTiers: PartCompatibilityTier[]): {
  tier: PartCompatibilityTier;
  label: string;
} {
  if (partTiers.includes('below-minimum')) {
    return {
      tier: 'below-minimum',
      label: OVERALL_COMPATIBILITY_LABEL['below-minimum']
    };
  }
  if (partTiers.includes('meets-minimum')) {
    return {
      tier: 'meets-minimum',
      label: OVERALL_COMPATIBILITY_LABEL['meets-minimum']
    };
  }
  return {
    tier: 'meets-recommended',
    label: OVERALL_COMPATIBILITY_LABEL['meets-recommended']
  };
}

export const DRIVE_DECIMAL_GB_BYTES = 1_000_000_000;
export const WINDOWS_BINARY_GIB_BYTES = 1_073_741_824;

/**
 * Converts a manufacturer decimal GB figure (1 GB = 1,000,000,000 bytes)
 * to binary GiB as shown in Windows (1 GiB = 1,073,741,824 bytes).
 * Example: 1,000 GB -> 931.32 GiB (≈ 931 GiB).
 */
export function calculateDecimalGbInWindowsGib(decimalGb: number): number {
  if (!Number.isFinite(decimalGb) || decimalGb <= 0) return 0;
  return Math.round(((decimalGb * DRIVE_DECIMAL_GB_BYTES) / WINDOWS_BINARY_GIB_BYTES) * 100) / 100;
}

export interface StorageGameEntry {
  id: string;
  name: string;
  sizeGb: number;
}

export interface StoragePlanSummary {
  totalNeededGb: number;
  fits: boolean;
  spaceLeftGb: number;
  shortfallGb: number;
  sortedGames: StorageGameEntry[];
  removalGames: StorageGameEntry[];
  removalIds: string[];
  removalFreedGb: number;
}

/**
 * Evaluates drive fit, sorts games largest-first, and if totalNeeded > freeSpaceGb,
 * picks games from the top of the largest-first list until the shortfall is covered.
 */
export function analyzeStoragePlan(
  freeSpaceGb: number,
  games: StorageGameEntry[]
): StoragePlanSummary {
  const safeFree = Number.isFinite(freeSpaceGb) && freeSpaceGb >= 0 ? freeSpaceGb : 0;
  const cleanGames = games.filter((g) => Number.isFinite(g.sizeGb) && g.sizeGb > 0);
  const roundGb = (val: number) => Math.round(val * 100) / 100;

  const sortedGames = [...cleanGames].sort((a, b) => {
    if (b.sizeGb !== a.sizeGb) return b.sizeGb - a.sizeGb;
    return a.name.localeCompare(b.name);
  });

  const totalNeededGb = roundGb(sortedGames.reduce((sum, g) => sum + g.sizeGb, 0));
  const fits = totalNeededGb <= safeFree;
  const spaceLeftGb = fits ? roundGb(safeFree - totalNeededGb) : 0;
  const shortfallGb = fits ? 0 : roundGb(totalNeededGb - safeFree);

  const removalGames: StorageGameEntry[] = [];
  const removalIds: string[] = [];
  let removalFreedGb = 0;

  if (!fits && shortfallGb > 0) {
    for (const game of sortedGames) {
      if (removalFreedGb >= shortfallGb) break;
      removalGames.push(game);
      removalIds.push(game.id);
      removalFreedGb = roundGb(removalFreedGb + game.sizeGb);
    }
  }

  return {
    totalNeededGb,
    fits,
    spaceLeftGb,
    shortfallGb,
    sortedGames,
    removalGames,
    removalIds,
    removalFreedGb
  };
}

export type SizeStandard = 'si' | 'iec';
export type FileSizeUnit = 'MB' | 'GB' | 'TB';
export type SpeedUnit = 'Mbps' | 'Gbps' | 'MB/s';

export const DEFAULT_DOWNLOAD_EFFICIENCY_PCT = 90;
export const MIN_DOWNLOAD_EFFICIENCY_PCT = 50;
export const MAX_DOWNLOAD_EFFICIENCY_PCT = 100;
export const MAX_DOWNLOAD_QUEUE_ITEMS = 5;

const SI_UNIT_BYTES: Record<FileSizeUnit, number> = {
  MB: 1_000_000,
  GB: 1_000_000_000,
  TB: 1_000_000_000_000
};

const IEC_UNIT_BYTES: Record<FileSizeUnit, number> = {
  MB: 1_048_576,
  GB: 1_073_741_824,
  TB: 1_099_511_627_776
};

export function fileSizeToBytes(
  value: number,
  unit: FileSizeUnit,
  standard: SizeStandard = 'si'
): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const table = standard === 'iec' ? IEC_UNIT_BYTES : SI_UNIT_BYTES;
  return value * table[unit];
}

export function speedToBitsPerSecond(speed: number, unit: SpeedUnit): number {
  if (!Number.isFinite(speed) || speed <= 0) return 0;
  if (unit === 'Gbps') return speed * 1_000_000_000;
  if (unit === 'MB/s') return speed * 8_000_000;
  return speed * 1_000_000;
}

export interface DownloadTimeResult {
  totalBytes: number;
  effectiveBitsPerSec: number;
  effectiveMbps: number;
  effectiveMBs: number;
  timeSeconds: number;
  hours: number;
  minutes: number;
  seconds: number;
  formattedDuration: string;
}

export function formatDurationHms(totalSecondsRaw: number): {
  hours: number;
  minutes: number;
  seconds: number;
  formattedDuration: string;
} {
  if (!Number.isFinite(totalSecondsRaw) || totalSecondsRaw <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, formattedDuration: '0 s' };
  }
  const roundedTotal = Math.round(totalSecondsRaw);
  const hours = Math.floor(roundedTotal / 3600);
  const minutes = Math.floor((roundedTotal % 3600) / 60);
  const seconds = roundedTotal % 60;

  if (hours > 0) {
    return {
      hours,
      minutes,
      seconds,
      formattedDuration: `${hours} h ${minutes} min ${seconds} s`
    };
  }
  if (minutes > 0) {
    return {
      hours: 0,
      minutes,
      seconds,
      formattedDuration: `${minutes} min ${seconds} s`
    };
  }
  const oneDecimal = Math.round(totalSecondsRaw * 10) / 10;
  return {
    hours: 0,
    minutes: 0,
    seconds: oneDecimal,
    formattedDuration: `${oneDecimal.toFixed(1)} s`
  };
}

/**
 * Calculates download duration per Verified Data §2:
 * Time (s) = bytes * 8 / (speedBitsPerSec * (efficiencyPct / 100))
 */
export function calculateDownloadTimeFromBytes(
  totalBytes: number,
  speedValue: number,
  speedUnit: SpeedUnit,
  efficiencyPct: number = DEFAULT_DOWNLOAD_EFFICIENCY_PCT
): DownloadTimeResult {
  const nominalBps = speedToBitsPerSecond(speedValue, speedUnit);
  const effRatio = Math.max(0.01, Math.min(1, efficiencyPct / 100));
  const effectiveBitsPerSec = nominalBps * effRatio;
  const effectiveMbps = Math.round((effectiveBitsPerSec / 1_000_000) * 100) / 100;
  const effectiveMBs = Math.round((effectiveBitsPerSec / 8_000_000) * 100) / 100;

  if (totalBytes <= 0 || effectiveBitsPerSec <= 0) {
    return {
      totalBytes: 0,
      effectiveBitsPerSec,
      effectiveMbps,
      effectiveMBs,
      timeSeconds: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formattedDuration: '0 s'
    };
  }

  const timeSeconds = (totalBytes * 8) / effectiveBitsPerSec;
  const { hours, minutes, seconds, formattedDuration } = formatDurationHms(timeSeconds);

  return {
    totalBytes,
    effectiveBitsPerSec,
    effectiveMbps,
    effectiveMBs,
    timeSeconds: Math.round(timeSeconds * 10) / 10,
    hours,
    minutes,
    seconds,
    formattedDuration
  };
}

/**
 * Speed-needed mode per Verified Data §2:
 * required speed (Mbps) = bytes * 8 / (deadlineSeconds * (efficiencyPct / 100)) / 1,000,000
 */
export function calculateRequiredSpeedMbps(
  totalBytes: number,
  deadlineSeconds: number,
  efficiencyPct: number = DEFAULT_DOWNLOAD_EFFICIENCY_PCT
): number {
  if (totalBytes <= 0 || deadlineSeconds <= 0 || efficiencyPct <= 0) return 0;
  const effRatio = Math.max(0.01, Math.min(1, efficiencyPct / 100));
  const requiredBps = (totalBytes * 8) / (deadlineSeconds * effRatio);
  return Math.round((requiredBps / 1_000_000) * 10) / 10;
}

export type FovOrientation = 'horizontal' | 'vertical';
export type StandardAspectId = '4:3' | '16:10' | '16:9' | '21:9' | '32:9';

export interface AspectRatioPreset {
  id: StandardAspectId;
  label: string;
  width: number;
  height: number;
  ar: number;
}

export const STANDARD_FOV_ASPECTS: AspectRatioPreset[] = [
  { id: '4:3', label: '4:3', width: 4, height: 3, ar: 4 / 3 },
  { id: '16:10', label: '16:10', width: 16, height: 10, ar: 16 / 10 },
  { id: '16:9', label: '16:9', width: 16, height: 9, ar: 16 / 9 },
  { id: '21:9', label: '21:9', width: 21, height: 9, ar: 21 / 9 },
  { id: '32:9', label: '32:9', width: 32, height: 9, ar: 32 / 9 }
];

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function roundTwo(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * vFOV = 2 * atan( tan(hFOV / 2) / AR )
 */
export function horizontalToVerticalFovDeg(hFovDeg: number, aspectRatio: number): number {
  if (hFovDeg <= 0 || hFovDeg >= 180 || aspectRatio <= 0) return 0;
  const vRad = 2 * Math.atan(Math.tan(degToRad(hFovDeg) / 2) / aspectRatio);
  return roundTwo(radToDeg(vRad));
}

/**
 * hFOV = 2 * atan( tan(vFOV / 2) * AR )
 */
export function verticalToHorizontalFovDeg(vFovDeg: number, aspectRatio: number): number {
  if (vFovDeg <= 0 || vFovDeg >= 180 || aspectRatio <= 0) return 0;
  const hRad = 2 * Math.atan(Math.tan(degToRad(vFovDeg) / 2) * aspectRatio);
  return roundTwo(radToDeg(hRad));
}

export interface FovConversionRow {
  id: string;
  label: string;
  ar: number;
  hFovDeg: number;
  vFovDeg: number;
}

export interface FovConversionMatrix {
  sourceAr: number;
  vFovDeg: number;
  sourceHFovDeg: number;
  rows: FovConversionRow[];
}

/**
 * Converts an input horizontal or vertical FOV at sourceAr into vertical FOV
 * and Hor+ horizontal FOV values across 4:3, 16:10, 16:9, 21:9, and 32:9.
 */
export function computeFovMatrix(
  fovDeg: number,
  orientation: FovOrientation,
  sourceAr: number
): FovConversionMatrix {
  const safeAr = Number.isFinite(sourceAr) && sourceAr > 0 ? sourceAr : 16 / 9;
  const clampedFov = Math.max(1, Math.min(179, Number.isFinite(fovDeg) ? fovDeg : 90));

  // Keep unrounded radian vertical FOV internally for exact Hor+ accuracy across presets
  const vRadExact =
    orientation === 'vertical'
      ? degToRad(clampedFov)
      : 2 * Math.atan(Math.tan(degToRad(clampedFov) / 2) / safeAr);

  const tanHalfV = Math.tan(vRadExact / 2);
  const vFovDeg = roundTwo(radToDeg(vRadExact));
  const sourceHFovDeg =
    orientation === 'horizontal'
      ? roundTwo(clampedFov)
      : roundTwo(radToDeg(2 * Math.atan(tanHalfV * safeAr)));

  const rows: FovConversionRow[] = STANDARD_FOV_ASPECTS.map((preset) => ({
    id: preset.id,
    label: preset.label,
    ar: Math.round(preset.ar * 10000) / 10000,
    hFovDeg: roundTwo(radToDeg(2 * Math.atan(tanHalfV * preset.ar))),
    vFovDeg
  }));

  return {
    sourceAr: Math.round(safeAr * 10000) / 10000,
    vFovDeg,
    sourceHFovDeg,
    rows
  };
}

export const DEFAULT_STICK_DRIFT_THRESHOLD = 0.10;
export const MIN_STICK_DRIFT_THRESHOLD = 0.02;
export const MAX_STICK_DRIFT_THRESHOLD = 0.30;
export const STICK_REST_SETTLE_MS = 2000;

/**
 * Computes stick rest magnitude = sqrt(x^2 + y^2) from reported Gamepad API axes.
 */
export function calculateStickMagnitude(x: number, y: number): number {
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 0;
  return Math.sqrt(safeX * safeX + safeY * safeY);
}

/**
 * Formats an axis coordinate or magnitude strictly to 3 decimal places without altering non-zero precision.
 */
export function formatStickOffset(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const normalized = Math.abs(safe) < 0.0005 ? 0 : safe;
  return normalized.toFixed(3);
}

/**
 * Formats raw Gamepad API button analog (0.00-1.00) or axis (-1.00 to +1.00) value to 2 decimals verbatim.
 */
export function formatGamepadAnalog(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const normalized = Math.abs(safe) < 0.005 ? 0 : safe;
  return normalized.toFixed(2);
}

/**
 * Compares rest magnitude against the user's reference threshold slider (never an official pass/fail verdict).
 */
export function evaluateStickThreshold(
  magnitude: number,
  threshold: number = DEFAULT_STICK_DRIFT_THRESHOLD
): { isAboveThreshold: boolean; statusText: string } {
  const isAboveThreshold = magnitude > threshold;
  return {
    isAboveThreshold,
    statusText: isAboveThreshold
      ? 'Resting offset above your threshold'
      : 'Below your reference threshold'
  };
}

export interface DualRumbleEffectStep {
  startDelay: number;
  duration: number;
  weakMagnitude: number;
  strongMagnitude: number;
}

export const VIBRATION_PATTERNS = {
  weak: {
    id: 'weak' as const,
    label: 'Weak motor',
    summary: 'weakMagnitude 1.0, strongMagnitude 0.0, 500 ms',
    steps: [{ startDelay: 0, duration: 500, weakMagnitude: 1.0, strongMagnitude: 0.0 }]
  },
  strong: {
    id: 'strong' as const,
    label: 'Strong motor',
    summary: 'weakMagnitude 0.0, strongMagnitude 1.0, 500 ms',
    steps: [{ startDelay: 0, duration: 500, weakMagnitude: 0.0, strongMagnitude: 1.0 }]
  },
  both: {
    id: 'both' as const,
    label: 'Both motors',
    summary: 'weakMagnitude 1.0, strongMagnitude 1.0, 500 ms',
    steps: [{ startDelay: 0, duration: 500, weakMagnitude: 1.0, strongMagnitude: 1.0 }]
  },
  pulse: {
    id: 'pulse' as const,
    label: 'Pulse pattern',
    summary: 'Three 150 ms both-motor pulses with 120 ms gaps',
    steps: [
      { startDelay: 0, duration: 150, weakMagnitude: 1.0, strongMagnitude: 1.0 },
      { startDelay: 270, duration: 150, weakMagnitude: 1.0, strongMagnitude: 1.0 },
      { startDelay: 540, duration: 150, weakMagnitude: 1.0, strongMagnitude: 1.0 }
    ]
  }
} as const;

export type VibrationPatternKey = keyof typeof VIBRATION_PATTERNS;

export const AIM_TRAINER_DURATIONS = [30, 60] as const;
export type AimTrainerDuration = (typeof AIM_TRAINER_DURATIONS)[number];
export type AimTrainerMode = 'precision' | 'flick';

export interface AimTrainerStats {
  hits: number;
  misses: number;
  accuracyPct: number | null;
  accuracyText: string;
  avgHitTimeMs: number | null;
  bestHitTimeMs: number | null;
}

/**
 * Computes session-only Aim Trainer stats per Verified Data §6F:
 * accuracy = hits / (hits + misses) * 100; 0 total clicks -> "—"
 * average time per hit = sum(hitTimesMs) / hits
 */
export function computeAimTrainerStats(
  hitTimesMs: number[],
  misses: number
): AimTrainerStats {
  const validHits = hitTimesMs.filter((t) => Number.isFinite(t) && t >= 0);
  const hits = validHits.length;
  const safeMisses = Number.isFinite(misses) && misses >= 0 ? Math.floor(misses) : 0;
  const totalClicks = hits + safeMisses;

  if (totalClicks === 0) {
    return {
      hits: 0,
      misses: 0,
      accuracyPct: null,
      accuracyText: '—',
      avgHitTimeMs: null,
      bestHitTimeMs: null
    };
  }

  const accuracyPct = Math.round(((hits / totalClicks) * 100) * 10) / 10;
  const sumTimes = validHits.reduce((acc, t) => acc + t, 0);
  const avgHitTimeMs = hits > 0 ? Math.round(sumTimes / hits) : null;
  const bestHitTimeMs = hits > 0 ? Math.round(Math.min(...validHits)) : null;

  return {
    hits,
    misses: safeMisses,
    accuracyPct,
    accuracyText: `${accuracyPct.toFixed(1)}%`,
    avgHitTimeMs,
    bestHitTimeMs
  };
}

export const PC_TOOLS: ToolItem[] = [
  {
    id: 'game-compatibility-checker',
    slug: 'game-compatibility-checker',
    name: 'Game Compatibility Checker',
    gameId: 'pc-tools',
    categoryId: 'gaming-utilities',
    icon: 'Cpu',
    badge: 'Live Engine',
    shortDescription: 'Compare your entered PC CPU, GPU, RAM, and free storage against any game’s store-page minimum and recommended specs.',
    description: '100% user-entered PC specification comparison worksheet. Compares RAM (GB) and free storage (GB) arithmetically while using your own weaker/same/stronger assessment for CPU and GPU without invented hardware rankings or FPS promises.',
    rating: 4.9,
    reviewsCount: 38,
    userCount: '15K+ monthly',
    featured: true,
    tags: ['pc tools', 'compatibility', 'system requirements', 'ram gb', 'storage gb', 'store page specs'],
    seoTitle: 'PC Game Compatibility Checker – Compare Store-Page Requirements',
    metaDescription: 'Compare your PC hardware, RAM (GB), and free storage (GB) on paper against minimum and recommended requirements copied from a game’s store page.',
    h1: 'PC Game Compatibility Checker',
    canonicalPath: '/tools/game-compatibility-checker',
    howToGuide: {
      overview: 'Copy the minimum and recommended system requirements straight from your chosen game’s store page, enter your PC specs alongside your CPU/GPU comparison picks, and inspect per-part and overall verdicts.',
      steps: [
        { title: 'Enter Your PC Specs', description: 'Type your CPU and GPU labels for display, select whether each is Weaker, About the same, or Stronger compared with the required part, and enter your RAM (GB) and free storage (GB).' },
        { title: 'Copy Store-Page Requirements', description: 'Enter the game name plus its minimum/recommended CPU and GPU labels, minimum and recommended RAM (GB), and required storage (GB) directly from the store page.' },
        { title: 'Check Per-Part & Overall Verdicts', description: 'View per-part chips (Below minimum / Meets minimum / Meets recommended) and the overall verdict determined strictly by the weakest part.' }
      ]
    },
    formulaExplained: {
      title: 'Weakest-Part Spec Comparison Logic',
      details: 'RAM (GB) and free storage (GB) compare arithmetically against the entered minimum and recommended figures. CPU and GPU verdicts follow your own weaker/same/stronger comparison directly without ranking real hardware. The overall verdict equals the weakest part across all checks, with no FPS, settings, or resolution claims.',
      mathSnippet: 'Overall = weakest(CPU, GPU, RAM, Storage) -> Below minimum | Meets minimum | Meets recommended'
    },
    faqs: [
      {
        question: 'Why does the checker ask me to pick Weaker, About the same, or Stronger for CPU and GPU?',
        answer: 'Rather than guessing from an arbitrary hardware table, CPU and GPU verdicts come directly from your own comparison against the parts listed on the game’s store page.'
      },
      {
        question: 'Does this tool predict FPS, graphics settings, or screen resolution?',
        answer: 'No. This compares specs on paper — it is not a benchmark and cannot promise performance; always read the game’s own store-page requirements.'
      }
    ],
    proTips: [
      'Always copy the exact minimum and recommended numbers straight from the game’s official store page before checking.',
      'Even if CPU, GPU, and RAM meet recommended specs, insufficient free storage (GB) produces "Below minimum — the game may not run".'
    ],
    relatedToolIds: ['game-storage-planner', 'download-time-calculator', 'mouse-dpi-analyzer']
  },
  {
    id: 'game-storage-planner',
    slug: 'game-storage-planner',
    name: 'Game Storage Planner',
    gameId: 'pc-tools',
    categoryId: 'planners',
    icon: 'HardDrive',
    badge: 'Live Engine',
    shortDescription: 'Sum store-page game install sizes (GB), check drive fit, sort largest-first, and identify removals to clear a shortfall.',
    description: '100% user-entered storage budget planner. Add your own game names and GB sizes copied from store pages to check drive fit, remaining space or shortfall, largest-first sorting, and largest-first removal suggestions.',
    rating: 4.9,
    reviewsCount: 22,
    userCount: '8K+ monthly',
    featured: true,
    tags: ['pc tools', 'storage planner', 'drive space', 'gb', 'gib', 'install size'],
    seoTitle: 'Game Storage Planner – Drive Space & Removal Calculator',
    metaDescription: 'Check whether your entered game sizes fit within free drive space, sort games largest-first, and pinpoint removals needed to clear any shortfall.',
    h1: 'PC Game Storage Planner',
    canonicalPath: '/tools/game-storage-planner',
    howToGuide: {
      overview: 'Enter the free space available on your drive in GB, then add each game name and install size copied from its store page to check fit and largest-first removal priorities.',
      steps: [
        { title: 'Enter Drive Free Space', description: 'Type your drive’s available free capacity in GB.' },
        { title: 'Add Games From Store Pages', description: 'Type each game name and copy its install size in GB from the game’s store page into the list.' },
        { title: 'Inspect Fit & Removal Helper', description: 'Check total needed vs. space left (or shortfall) and review the largest-first sort plus which games to remove if space runs short.' }
      ]
    },
    formulaExplained: {
      title: 'Drive Fit & Largest-First Removal Math',
      details: 'Total needed sums all entered game sizes. Your library fits if total needed is less than or equal to free space (space left = free space minus total needed). When total needed exceeds free space, the removal helper walks down the largest-first sorted list until the cumulative freed GB covers the shortfall.',
      mathSnippet: 'Total = sum(sizes); Fits if Total <= Free; Space_Left = Free - Total; Removal = top N largest-first where sum >= Shortfall'
    },
    faqs: [
      {
        question: 'Why does a 1,000 GB drive show around 931 GiB in Windows?',
        answer: 'Drive manufacturers measure capacity in decimal gigabytes (1 GB = 1,000,000,000 bytes), whereas Windows displays binary gibibytes (1 GiB = 1,073,741,824 bytes), so a 1,000 GB drive shows approximately 931 GiB.'
      },
      {
        question: 'How does the removal helper decide which games to list?',
        answer: 'If total needed exceeds your free drive space, it walks down the list sorted largest-first and highlights the fewest top games whose combined size covers the shortfall.'
      }
    ],
    proTips: [
      'Copy each game’s install size directly from its official store page so your total reflects actual current requirements.',
      'Check how much usable binary GiB Windows actually shows before entering your drive’s free GB capacity.'
    ],
    relatedToolIds: ['game-compatibility-checker', 'download-time-calculator', 'mouse-dpi-analyzer']
  },
  {
    id: 'download-time-calculator',
    slug: 'download-time-calculator',
    name: 'Download Time Calculator',
    gameId: 'pc-tools',
    categoryId: 'calculators',
    icon: 'Download',
    badge: 'Live Engine',
    shortDescription: 'Calculate download duration, multi-file queue time, and required Mbps speed using SI/IEC units and 50–100% line efficiency.',
    description: 'Three-mode download estimator supporting Single File Time, a 5-item Download Queue, and Speed-Needed deadline planning. Handles SI decimal (GB) vs. IEC binary (GiB) file sizes, Mbps/Gbps/MB/s speeds, and adjustable 50–100% network efficiency (default 90%).',
    rating: 4.9,
    reviewsCount: 45,
    userCount: '25K+ monthly',
    featured: true,
    tags: ['pc tools', 'download speed', 'mbps', 'bandwidth', 'iec gib', 'time calculator'],
    seoTitle: 'Download Time Calculator – Time, Queue & Required Mbps',
    metaDescription: 'Calculate download duration in h/min/s, queue up to 5 files, or find required Mbps for a deadline with SI/IEC units and 50–100% overhead efficiency.',
    h1: 'Download Time Calculator',
    canonicalPath: '/tools/download-time-calculator',
    howToGuide: {
      overview: 'Estimate how long a download or multi-file queue takes, or calculate the Mbps required to hit a deadline under realistic line efficiency.',
      steps: [
        { title: 'Pick Calculation Mode', description: 'Switch between Single File Time, Multi-File Queue (up to 5 files), or Speed Needed for a deadline.' },
        { title: 'Set Size, Units & Efficiency', description: 'Choose SI decimal (MB/GB/TB) or IEC binary (MiB/GiB/TiB) units, enter speed in Mbps, Gbps, or MB/s, and set line efficiency (50–100%, default 90%).' },
        { title: 'Read Time & Effective Throughput', description: 'Review hours, minutes, seconds, effective speed in Mbps and MB/s, or the exact Mbps speed required to beat your deadline.' }
      ]
    },
    formulaExplained: {
      title: 'Bits-to-Bytes & Efficiency Throughput Formula',
      details: 'Because 1 byte equals 8 bits and Mbps is always decimal (1,000,000 bit/s), download time equals file size in bytes × 8 divided by effective bit/s (entered speed × efficiency %). TCP/IPv4-over-Ethernet framing alone costs ≈ 5.1% and guides advise 5–10% total overhead (default 90% sustained efficiency). Speed-needed mode solves required speed = bytes × 8 ÷ (deadline seconds × efficiency).',
      mathSnippet: 'Time (s) = (Bytes × 8) ÷ (Speed_bps × Efficiency) · Required_bps = (Bytes × 8) ÷ (Deadline_s × Efficiency)'
    },
    faqs: [
      {
        question: 'Why does a 100 Mbps connection not download at 100 MB/s?',
        answer: '1 byte equals 8 bits, and connection speeds in Mbps are decimal megabits per second. Before any framing overhead, 100 Mbps equals 12.5 MB/s theoretical maximum.'
      },
      {
        question: 'What is the difference between SI GB and IEC GiB sizes?',
        answer: 'SI gigabytes use powers of 10 (1 GB = 1,000,000,000 bytes), whereas IEC gibibytes use powers of 2 (1 GiB = 1,073,741,824 bytes), making 1 GiB approximately 7.37% larger than 1 GB.'
      }
    ],
    proTips: [
      'TCP/IPv4-over-Ethernet framing alone costs ≈ 5.1%; real-world lines typically sustain 90–95% of their headline rate (default 90%).',
      'Use the 5-file queue mode to sum patches and base downloads cleanly under either SI decimal or IEC binary sizes.'
    ],
    relatedToolIds: ['game-storage-planner', 'game-compatibility-checker', 'fov-converter']
  },
  {
    id: 'fov-converter',
    slug: 'fov-converter',
    name: 'FOV Converter',
    gameId: 'pc-tools',
    categoryId: 'converters',
    icon: 'Maximize2',
    badge: 'Live Engine',
    shortDescription: 'Convert horizontal or vertical FOV across 4:3, 16:10, 16:9, 21:9, 32:9, and custom aspect ratios using tangent projection math.',
    description: 'Trigonometric Field of View converter computing exact vertical FOV and Hor+ horizontal FOV across 4:3, 16:10, 16:9, 21:9, 32:9, and custom W:H aspect ratios without linear ratio errors.',
    rating: 4.9,
    reviewsCount: 51,
    userCount: '30K+ monthly',
    featured: true,
    tags: ['pc tools', 'fov converter', 'field of view', 'hor+', 'horizontal fov', 'vertical fov'],
    seoTitle: 'FOV Converter – Exact Tangent Math Across 4:3, 16:9 & Ultrawide',
    metaDescription: 'Convert horizontal and vertical Field of View accurately using tangent trigonometry across 4:3, 16:10, 16:9, 21:9, 32:9, and custom aspect ratios.',
    h1: 'Field of View (FOV) Converter',
    canonicalPath: '/tools/fov-converter',
    howToGuide: {
      overview: 'Enter any horizontal or vertical FOV angle and its source aspect ratio to compute the matching vertical FOV and Hor+ horizontal FOV across standard and ultrawide screens.',
      steps: [
        { title: 'Enter FOV & Orientation', description: 'Type your FOV value in degrees and select whether it is Horizontal or Vertical.' },
        { title: 'Pick Source Aspect Ratio', description: 'Select 4:3, 16:10, 16:9, 21:9, 32:9, or enter a custom width and height.' },
        { title: 'Read Tangent-Converted Table', description: 'View the exact vertical FOV plus Hor+ horizontal equivalents for all five standard aspect ratios to 2 decimal places.' }
      ]
    },
    formulaExplained: {
      title: 'Radian Tangent FOV Projection Formula',
      details: 'Internal math runs in radians with AR = width ÷ height. Vertical FOV is 2 × atan(tan(hFOV ÷ 2) ÷ AR), horizontal FOV is 2 × atan(tan(vFOV ÷ 2) × AR), and Hor+ rescaling keeps vertical FOV constant across aspect ratios: newH = 2 × atan(tan(oldH ÷ 2) × (newAR ÷ oldAR)). Simple linear ratios produce incorrect distortion values.',
      mathSnippet: 'vFOV = 2 × atan(tan(hFOV / 2) / AR) · hFOV = 2 × atan(tan(vFOV / 2) × AR)'
    },
    faqs: [
      {
        question: 'What is the difference between Hor+ and Vert− scaling?',
        answer: 'Under Hor+ scaling, vertical FOV stays fixed so wider screens reveal extra horizontal view cleanly. Under Vert− scaling, horizontal FOV stays fixed so wider screens crop the top and bottom.'
      },
      {
        question: 'Why cannot FOV be converted using a simple aspect ratio multiplier?',
        answer: 'Field of view projects across a flat viewing plane using half-angle tangents rather than linear arc length, so multiplying degrees directly by aspect ratio gives inaccurate angles.'
      }
    ],
    proTips: [
      'A 103° horizontal FOV at 16:9 corresponds to 70.53° vertical FOV.',
      'A 90° horizontal FOV at 4:3 corresponds to 73.74° vertical FOV and rescales under Hor+ to 100.39° (16:10), 106.26° (16:9), and 120.51° (21:9).'
    ],
    relatedToolIds: ['download-time-calculator', 'mouse-dpi-analyzer', 'game-compatibility-checker']
  }
];

export const DEVICE_TESTERS_TOOLS: ToolItem[] = [
  {
    id: 'mouse-dpi-analyzer',
    slug: 'mouse-dpi-analyzer',
    name: 'Mouse DPI Analyzer',
    gameId: 'device-testers',
    categoryId: 'converters',
    icon: 'Mouse',
    badge: 'Live Engine',
    shortDescription: 'Measure your mouse true sensor DPI with Pointer Lock dragging, 3-pass averaging, and sensitivity compensation.',
    description: 'Hardware mouse DPI analyzer using the HTML5 Pointer Lock API to capture raw sensor counts over physical drag distances. Calculates true DPI, nominal deviation percentage, 3-pass consistency, and compensated sensitivity.',
    rating: 4.9,
    reviewsCount: 64,
    userCount: '40K+ monthly',
    featured: true,
    tags: ['device testers', 'mouse dpi analyzer', 'true dpi', 'dpi test', 'pointer lock', 'sensor calibration', 'mouse sensitivity'],
    seoTitle: 'Mouse DPI Analyzer – Test True Sensor DPI & Sensitivity',
    metaDescription: 'Measure true mouse DPI using physical distance and Pointer Lock counts. Test sensor deviation, average 3 passes, and calculate compensated sensitivity.',
    h1: 'Mouse True DPI Analyzer & Sensor Benchmark',
    canonicalPath: '/tools/mouse-dpi-analyzer',
    howToGuide: {
      overview: 'Place a physical ruler or measuring tape next to your mousepad. Drag your mouse along a known physical distance while Pointer Lock captures raw unaccelerated sensor counts.',
      steps: [
        { title: 'Set Distance & Nominal DPI', description: 'Enter your physical drag distance in inches or centimeters (e.g. 8 inches or 20 cm) and optional configured DPI (e.g. 800 or 1600).' },
        { title: 'Perform Drag in Pointer Lock', description: 'Click Begin to lock the cursor. Move the mouse slowly and steadily across the measured ruler distance, then click again or press Esc to lock in the pass.' },
        { title: 'Review True DPI & Compensation', description: 'Analyze true measured DPI, deviation percentage, multi-pass average, and your compensated in-game sensitivity.' }
      ]
    },
    formulaExplained: {
      title: 'Measured Sensor DPI & Sensitivity Compensation Formulas',
      details: 'Measured DPI equals raw recorded sensor counts divided by the physical travel distance in inches (1 inch = 2.54 cm), rounded to the nearest 10 DPI. Sensor deviation indicates manufacturing lens tolerance. Compensated sensitivity scales inversely to maintain exact physical cm/360 rotation.',
      mathSnippet: 'MeasuredDPI = round((Counts / Inches) / 10) × 10; Deviation% = ((Measured - Configured) / Configured) × 100; CompSens = CurrentSens × (Configured / Measured)'
    },
    faqs: [
      {
        question: 'Why does my measured DPI differ from what the mouse software shows?',
        answer: 'Real optical sensors commonly deviate between 1% and 6% from rated specifications due to optical lens tolerances, sensor-to-pad distance variance, and mouse skate thickness. This is normal sensor variance, not a defect.'
      },
      {
        question: 'How do I ensure the most accurate measurement?',
        answer: 'Turn off Windows "Enhance pointer precision" (pointer acceleration) in Control Panel > Mouse > Pointer Options. Use a rigid ruler, drag slowly in one smooth linear stroke, and complete 3 passes to average human measurement variance.'
      },
      {
        question: 'Can I use this tool on a laptop trackpad?',
        answer: 'No. Laptop trackpads report virtual screen coordinates modulated by operating system gestures and acceleration curves. This tool is designed specifically for physical optical and laser gaming mice.'
      },
      {
        question: 'What is compensated sensitivity?',
        answer: 'If your mouse is configured to 800 DPI but actually outputs 840 DPI (+5.0% deviation), your in-game aim will rotate 5% faster than intended. Compensated sensitivity scales your in-game slider down (e.g. 0.500 to 0.476) to restore exact physical muscle memory.'
      }
    ],
    proTips: [
      'Worked Check 1: 6,400 counts over 8 inches measures exactly 800 DPI (6400 / 8 = 800).',
      'Worked Check 2: 12,600 counts over 20 cm (7.874 inches) measures exactly 1,600 DPI (12600 / 7.874 = 1600.2 -> 1600 DPI).',
      'Worked Check 3: At 800 configured DPI and 840 measured DPI (+5.0% deviation), a 0.500 sensitivity compensates to 0.476.',
      'Always disable OS mouse acceleration to prevent rapid flicks from registering inflated sensor counts.'
    ],
    relatedToolIds: ['polling-rate-test', 'cps-test', 'fov-converter', 'game-compatibility-checker']
  },
  {
    id: 'cps-test',
    slug: 'cps-test',
    name: 'CPS Test (Clicks Per Second)',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'MousePointerClick',
    badge: 'Live Engine',
    shortDescription: 'Measure clicks per second across 1, 5, 10, 30, and 60 second runs with live pointerdown counting and per-second click charts.',
    description: 'Browser-based CPS measurement tool counting clicks on pointerdown starting from your first click inside the pad across 1, 5, 10, 30, or 60 second durations, displaying live pacing and a per-second breakdown chart.',
    rating: 4.9,
    reviewsCount: 78,
    userCount: '50K+ monthly',
    featured: true,
    tags: ['device testers', 'cps test', 'click speed', 'clicks per second', 'pointerdown', 'click rate'],
    seoTitle: 'CPS Test – Clicks Per Second Speed Measurement',
    metaDescription: 'Measure your clicks per second across 1, 5, 10, 30, and 60 second windows using pointerdown events, live elapsed timing, and a per-second chart.',
    h1: 'CPS Test (Clicks Per Second)',
    canonicalPath: '/tools/cps-test',
    howToGuide: {
      overview: 'Select a test duration (1, 5, 10, 30, or 60 seconds) and click inside the pad. Timing begins on your first pointerdown event.',
      steps: [
        { title: 'Pick Duration', description: 'Choose 1s, 5s, 10s, 30s, or 60s before clicking.' },
        { title: 'Click on the Pad', description: 'Your first click starts the countdown; clicks are counted on pointerdown.' },
        { title: 'Inspect Final Chart', description: 'Review total clicks, final CPS (clicks ÷ seconds), and clicks per second across the run.' }
      ]
    },
    formulaExplained: {
      title: 'Clicks Per Second (CPS) Measurement',
      details: 'CPS equals total pointerdown clicks divided by the selected test duration in seconds, shown to 1 decimal place. CPS measures raw clicking speed only—it is not a skill grade.',
      mathSnippet: 'CPS = total clicks ÷ test duration in seconds'
    },
    faqs: [
      {
        question: 'When does the CPS Test timer start?',
        answer: 'The countdown timer begins immediately on your first pointerdown click inside the click pad, so you can prepare your hand before starting.'
      },
      {
        question: 'Is a higher CPS score a measure of overall gaming skill?',
        answer: 'No. CPS is strictly a raw click-speed measurement over a chosen duration—not a skill grade. Timing, positioning, and accuracy matter far more than raw click speed in most games.'
      },
      {
        question: 'Why does the test count on pointerdown instead of click?',
        answer: 'Counting on pointerdown registers each press as soon as the switch actuates rather than waiting for release, keeping rapid clicks consistent with hardware input timing.'
      }
    ],
    proTips: [
      '42 clicks in a 5-second test equals 8.4 CPS; 60 clicks in 10 seconds equals 6.0 CPS.',
      'Use Restart anytime to clear the pad, timer, and per-second click chart for a clean run.'
    ],
    relatedToolIds: ['mouse-dpi-analyzer', 'double-click-test', 'polling-rate-test']
  },
  {
    id: 'polling-rate-test',
    slug: 'polling-rate-test',
    name: 'Mouse Polling Rate Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Activity',
    badge: 'Live Engine',
    shortDescription: 'Measure mouse report rate (Hz = 1,000 ÷ avg gap ms) using coalesced pointer events across 125–1,000 Hz and higher lower-bound checks.',
    description: 'Measure your mouse USB report frequency in Hz by moving continuously in circles while unpacking coalesced pointer events (getCoalescedEvents) where supported. Displays live reports, average Hz, best sustained 250 ms peak rate, average interval in ms, and the standard polling rate ladder.',
    rating: 4.8,
    reviewsCount: 42,
    userCount: '28K+ monthly',
    featured: true,
    tags: ['device testers', 'polling rate', 'hz test', 'mouse hz', 'coalesced events', 'report interval'],
    seoTitle: 'Mouse Polling Rate Test – Real-Time Hz & Report Interval Checker',
    metaDescription: 'Measure mouse USB polling rate in Hz (125–1,000 Hz reliable range, lower-bound above 1,000 Hz) using coalesced pointer events and sustained 250 ms peak tracking.',
    h1: 'Mouse Polling Rate Test (Hz)',
    canonicalPath: '/tools/polling-rate-test',
    howToGuide: {
      overview: 'Move your mouse rapidly in continuous circles inside the test pad so the sensor transmits an uninterrupted stream of reports.',
      steps: [
        { title: 'Move in Fast Circles', description: 'Keep moving continuously inside the pad; pausing causes the measured rate to drop.' },
        { title: 'Inspect Live Telemetry', description: 'Read reports counted, average polling rate (Hz = 1,000 ÷ avg gap ms), 250 ms peak rate, and average interval in ms.' },
        { title: 'Check Standard Ladder', description: 'Compare against the 125–8,000 Hz ladder, noting the 1,000 Hz browser ceiling.' }
      ]
    },
    formulaExplained: {
      title: 'Polling Rate & Browser Ceiling Formula',
      details: 'Polling rate (Hz) equals reports per second, computed as 1,000 ÷ average gap between reports (ms). Plain pointer events are throttled to display refresh rate, so getCoalescedEvents() is unpacked where supported. Readings are reliable for 125–1,000 Hz mice; above 1,000 Hz the browser caps and coarsens delivery so the reading acts as a lower bound rather than an exact confirmation.',
      mathSnippet: 'Hz = 1,000 ÷ average gap between reports (ms)'
    },
    faqs: [
      {
        question: 'Why does my browser test cap out or read lower than 4,000 Hz or 8,000 Hz?',
        answer: 'Browsers cap and coarsen pointer event delivery and timestamp precision. Because of this browser ceiling, readings are reliable for 125–1,000 Hz mice, while anything above 1,000 Hz reads as a lower bound—never an exact confirmation of 4,000 Hz or 8,000 Hz.'
      },
      {
        question: 'Why does the rate drop if I slow down or use a laptop touchpad?',
        answer: 'Mice only send movement reports while physical sensor motion is occurring, so moving slowly or pausing reduces report density. Laptop touchpads also batch and filter gesture coordinates and are not representative of a physical gaming mouse.'
      },
      {
        question: 'Why does this test unpack getCoalescedEvents()?',
        answer: 'Standard pointermove callbacks are typically throttled to your monitor refresh rate (such as 60 or 144 callbacks per second). Unpacking getCoalescedEvents() extracts all buffered sub-frame hardware reports delivered within each frame where the browser supports it.'
      }
    ],
    proTips: [
      'Standard interval ladder: 125 Hz = 8 ms, 250 Hz = 4 ms, 500 Hz = 2 ms, 1,000 Hz = 1 ms, 2,000 Hz = 0.5 ms, 4,000 Hz = 0.25 ms, 8,000 Hz = 0.125 ms.',
      'Move fast and continuously across the pad with an external mouse rather than a trackpad for stable readings.'
    ],
    relatedToolIds: ['mouse-dpi-analyzer', 'cps-test', 'double-click-test']
  },
  {
    id: 'reaction-time-test',
    slug: 'reaction-time-test',
    name: 'Reaction Time Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Timer',
    badge: 'Live Engine',
    shortDescription: 'Measure visual reaction speed from green flash to click with random 1–5s delays, anticipation detection, and Human Benchmark comparison.',
    description: 'Visual reaction time tester using performance.now() timing from the green frame to pointerdown click after random 1–5 second delays. Tracks valid session average, median, and best alongside Human Benchmark online statistics and calibrated lab context.',
    rating: 4.9,
    reviewsCount: 56,
    userCount: '45K+ monthly',
    featured: true,
    tags: ['device testers', 'reaction time', 'visual reflex', 'ms', 'human benchmark', 'anticipation floor'],
    seoTitle: 'Reaction Time Test – Visual Latency in ms',
    metaDescription: 'Measure visual reaction time in milliseconds after a random 1–5s wait, with session average/median/best, < 100 ms anticipation filtering, and verified reference stats.',
    h1: 'Visual Reaction Time Test (ms)',
    canonicalPath: '/tools/reaction-time-test',
    howToGuide: {
      overview: 'Click the pad to start waiting, hold steady on red, and click as soon as the pad turns green.',
      steps: [
        { title: 'Wait for Green', description: 'After clicking to start, the red pad waits a random 1–5 seconds before turning green.' },
        { title: 'Click on Green', description: 'Round time is measured with performance.now() from the green frame to your pointerdown click.' },
        { title: 'Track Session Stats', description: 'View average, median, and best ms excluding false starts and < 100 ms anticipation rounds.' }
      ]
    },
    formulaExplained: {
      title: 'Reaction Timing, Anticipation Floor & Online Device Lag',
      details: 'Round latency = t_click - t_green_frame (ms). Clicking before green triggers a discarded "Too soon" false start. Genuine simple visual reaction bottoms out around 100–120 ms, so rounds under 100 ms are flagged as anticipation and excluded from average, median, and best. Compare your results only against web medians measured the same way (Human Benchmark — online test statistics: 273 ms median, 284 ms mean across 81M+ recorded clicks), remembering that a computer typically adds 10–50 ms of device lag (about 30 ms typical).',
      mathSnippet: 'Reaction (ms) = t_pointerdown - t_greenFrame (valid if ≥ 100 ms)'
    },
    faqs: [
      {
        question: 'How does an online reaction test compare to calibrated laboratory equipment?',
        answer: 'An online test measures you plus your device: a computer typically adds 10–50 ms (about 30 ms typical for a desktop or laptop; phone taps run slower than mouse clicks). Compare web scores against the Human Benchmark — online test statistics (273 ms median, 284 ms mean from 81M+ clicks), whereas in calibrated lab conditions Woods et al. (2015, 1,469 adults) measured 231 ms raw average and 213 ms after removing equipment delay.'
      },
      {
        question: 'Why are rounds under 100 ms flagged as anticipation and excluded?',
        answer: 'Genuine simple visual reaction bottoms out around 100–120 ms due to nerve conduction and visual processing time. Any response faster than ~100 ms reflects guessing or timing the click rather than reacting to the green screen.'
      },
      {
        question: 'What happens if I click while the pad is still red?',
        answer: 'Clicking before the green signal registers a "Too soon" false start, cancels the pending delay timer, and discards that round without affecting your session statistics.'
      }
    ],
    proTips: [
      'Compare your web session median only with online tests measured the same way (273 ms Human Benchmark median), not calibrated lab studies.',
      'Complete at least 5 valid rounds to establish a stable session median and average.'
    ],
    relatedToolIds: ['mouse-dpi-analyzer', 'cps-test', 'double-click-test']
  },
  {
    id: 'keyboard-ghosting-test',
    slug: 'keyboard-ghosting-test',
    name: 'Keyboard Ghosting & Rollover Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Keyboard',
    badge: 'Live Engine',
    shortDescription: 'Hold key chords to view every simultaneous keypress the OS delivers to your browser and inspect matrix blocking or rollover limits.',
    description: 'Interactive visual keyboard rollover and ghosting tester. Tracks all keys registered simultaneously without auto-repeat skew, logs peak session rollover, and highlights suggested key chords under Verified Data §6A USB HID 6KRO vs. NKRO context.',
    rating: 4.8,
    reviewsCount: 31,
    userCount: '18K+ monthly',
    featured: true,
    tags: ['device testers', 'keyboard ghosting', 'nkro', '6kro', 'rollover', 'switch matrix'],
    seoTitle: 'Keyboard Ghosting Test – Simultaneous Key Rollover Visualizer',
    metaDescription: 'Hold key combinations like W+A+Shift+Space or Q+W+E+R to inspect simultaneous key registration, 6KRO vs NKRO behavior, and hardware matrix blocking.',
    h1: 'Keyboard Ghosting & Rollover Tester',
    canonicalPath: '/tools/keyboard-ghosting-test',
    howToGuide: {
      overview: 'Hold down multi-key combinations simultaneously and check which keys stay lit on the visual keyboard.',
      steps: [
        { title: 'Try Suggested Combinations', description: 'Hold W+A+Shift+Space, Q+W+E+R, or Arrow keys + Z+X together.' },
        { title: 'Read Simultaneous Count', description: 'Check the live rollover counter and session maximum as keys stay illuminated.' },
        { title: 'Spot Matrix Blocking', description: 'If a pressed key never lights up while holding others, your switch matrix blocked that combination.' }
      ]
    },
    formulaExplained: {
      title: 'Simultaneous Key Rollover Count & USB HID Context',
      details: 'Keyboard events report every key the operating system delivers to the browser, tracked by physical KeyboardEvent.code in an active Set. The USB HID boot protocol guarantees only 6 simultaneous non-modifier keys (6KRO) plus modifiers, whereas NKRO keyboards register every key. Ghosting—where a pressed key never registers or a phantom key appears—is a property of the keyboard switch matrix, not a software fault. No pass/fail grade exists because 6KRO and NKRO are legitimate product classes.',
      mathSnippet: 'SimultaneousKeys = ActiveKeyCodes.size (tracked by physical code)'
    },
    faqs: [
      {
        question: 'What is key ghosting or matrix blocking?',
        answer: 'Ghosting occurs when a keyboard switch matrix prevents an extra key press from registering—or registers an unintended phantom key—when specific neighboring keys are held simultaneously. It is a physical matrix design property, not a software defect.'
      },
      {
        question: 'Why does my keyboard stop registering after 6 keys?',
        answer: 'The USB HID boot protocol guarantees 6 simultaneous non-modifier keys plus modifiers (6KRO). Gaming keyboards with N-key rollover (NKRO) use extended HID reports to deliver every key simultaneously, and neither class receives a pass/fail grade.'
      }
    ],
    proTips: [
      'Test combinations you actually hold in games, such as W+A+Shift+Space or Q+W+E+R.',
      'Release keys or click outside if a browser/OS shortcut prevents a keyup event from reaching the tab.'
    ],
    relatedToolIds: ['keyboard-tester', 'double-click-test', 'mouse-dpi-analyzer']
  },
  {
    id: 'double-click-test',
    slug: 'double-click-test',
    name: 'Mouse Double Click Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'MousePointer',
    badge: 'Live Engine',
    shortDescription: 'Measure millisecond inter-click gaps on Left, Right, and Middle mouse buttons to spot suspected switch chatter.',
    description: 'Three-zone mouse button diagnostic testing Left, Right, and Middle clicks independently. Measures millisecond gaps between consecutive clicks on each button and classifies < 50 ms as suspected chatter, 50–80 ms as grey zone, and > 80 ms as normal.',
    rating: 4.9,
    reviewsCount: 39,
    userCount: '22K+ monthly',
    featured: true,
    tags: ['device testers', 'double click test', 'mouse chatter', 'inter-click gap', 'left right middle', 'switch check'],
    seoTitle: 'Mouse Double Click Test – Inter-Click Gap & Chatter Check',
    metaDescription: 'Measure inter-click millisecond gaps separately on Left, Right, and Middle mouse buttons using < 50 ms chatter, 50–80 ms grey zone, and > 80 ms normal heuristics.',
    h1: 'Mouse Double Click Test (Left, Right & Middle)',
    canonicalPath: '/tools/double-click-test',
    howToGuide: {
      overview: 'Click inside the Left, Right, or Middle button zone at your normal speed. Each consecutive click on the same button measures the elapsed gap in milliseconds.',
      steps: [
        { title: 'Click at Normal Speed', description: 'Press the matching mouse button inside its test zone (Left, Right, or Middle).' },
        { title: 'Inspect Millisecond Gaps', description: 'View total clicks, flagged gaps (< 50 ms), grey-zone gaps (50–80 ms), and the smallest gap seen.' },
        { title: 'Check Multiple Buttons', description: 'Test Left, Right, and Middle zones separately to see if rapid unintended gaps repeat.' }
      ]
    },
    formulaExplained: {
      title: 'Inter-Click Gap Classification Heuristic',
      details: 'For each click after the first on a given button, Gap = t_current - t_previous (ms). Gaps under 50 ms are flagged as suspected double-click (chatter), 50–80 ms as grey zone, and over 80 ms as normal deliberate clicks. These thresholds are a detection heuristic, not a hardware diagnosis, and do not depend on your OS double-click speed setting.',
      mathSnippet: 'gap < 50 ms → suspected chatter · 50–80 ms → grey zone · > 80 ms → normal'
    },
    faqs: [
      {
        question: 'Why does a failing mouse switch cause double clicks?',
        answer: 'A worn or failing mouse switch can bounce electrically on a single physical press, causing the mouse to register one press as two closely spaced clicks. This tool measures the exact millisecond gaps between clicks so you can see whether abnormally short gaps are happening.'
      },
      {
        question: 'Are the 50 ms and 80 ms thresholds a definitive hardware diagnosis?',
        answer: 'No. The under 50 ms (suspected chatter), 50–80 ms (grey zone), and over 80 ms (normal) ranges are a detection heuristic based on inter-click timing, not a formal hardware diagnosis.'
      },
      {
        question: 'Does my Windows or macOS double-click speed setting affect this test?',
        answer: 'No. This test measures raw inter-click time gaps directly from pointerdown timestamps and does not use or depend on your operating system double-click speed setting.'
      }
    ],
    proTips: [
      'Example heuristic check: gaps of 32 ms, 65 ms, and 120 ms on one button yield 1 flagged (< 50 ms), 1 grey-zone (50–80 ms), and 1 normal (> 80 ms), with a smallest gap of 32 ms.',
      'Click at a relaxed, normal pace so intentional rapid double-taps do not get mixed up with unintended switch bounce.'
    ],
    relatedToolIds: ['cps-test', 'mouse-dpi-analyzer', 'polling-rate-test']
  },
  {
    id: 'monitor-hz-test',
    slug: 'monitor-hz-test',
    name: 'Monitor Hz Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Monitor',
    badge: 'Live Engine',
    shortDescription: 'Measure the refresh rate (Hz = frames ÷ seconds) and frame time (1,000 ÷ Hz) your browser is currently rendering at.',
    description: 'Real-time requestAnimationFrame refresh rate monitor over a rolling 2-second window with a moving smoothness strip and the 60–360 Hz standard ladder. Reports browser rendering rate honestly without claiming to certify hardware panel specs.',
    rating: 4.8,
    reviewsCount: 46,
    userCount: '35K+ monthly',
    featured: true,
    tags: ['device testers', 'monitor hz test', 'refresh rate', 'frame time', 'requestAnimationFrame', 'display'],
    seoTitle: 'Monitor Hz Test – Browser Rendering Refresh Rate & Frame Time',
    metaDescription: 'Measure the refresh rate (Hz) and frame time (ms) your browser is rendering at over a 2-second rolling window against the standard 60–360 Hz ladder.',
    h1: 'Monitor Refresh Rate (Hz) Test',
    canonicalPath: '/tools/monitor-hz-test',
    howToGuide: {
      overview: 'Keep the browser tab active while the requestAnimationFrame loop measures delivered frames over a rolling 2-second window.',
      steps: [
        { title: 'Observe Live Browser Hz', description: 'Read the rolling 2-second Hz average (frames ÷ elapsed seconds) rounded to the nearest whole number.' },
        { title: 'Check Frame Time & Ladder', description: 'Compare frame time (1,000 ÷ Hz) against the standard 7-rung ladder (60 Hz to 360 Hz).' },
        { title: 'Check OS & Cable Settings', description: 'If your panel supports more than shown, confirm your OS display settings and cable support the higher rate.' }
      ]
    },
    formulaExplained: {
      title: 'Refresh Rate (Hz) & Frame Time Formula',
      details: 'A requestAnimationFrame loop runs at the display refresh rate as delivered to the browser. Measured Hz = frames counted ÷ elapsed seconds (over a rolling 2-second window), and Frame time (ms) = 1,000 ÷ Hz. Standard ladder: 60 Hz = 16.67 ms · 75 Hz = 13.33 ms · 120 Hz = 8.33 ms · 144 Hz = 6.94 ms · 165 Hz = 6.06 ms · 240 Hz = 4.17 ms · 360 Hz = 2.78 ms.',
      mathSnippet: 'Hz = frames ÷ elapsed seconds · Frame time (ms) = 1,000 ÷ Hz'
    },
    faqs: [
      {
        question: 'Does this test certify my monitor panel maximum specification?',
        answer: 'No. This tool measures the refresh rate your browser is actually rendering at right now. If your monitor supports more, check that the higher rate is selected in your OS display settings and that your cable supports it.'
      },
      {
        question: 'How are Hz and frame time calculated?',
        answer: 'Over a rolling 2-second window, measured Hz equals frames counted divided by elapsed seconds rounded to the nearest integer, and frame time equals 1,000 divided by Hz to two decimal places.'
      }
    ],
    proTips: [
      '288 frames counted in 2.000 seconds equals 144 Hz (6.94 ms); 120 frames in 2.000 seconds equals 60 Hz (16.67 ms).',
      'Watch the moving smoothness strip to visually compare motion cadence while keeping the browser tab focused.'
    ],
    relatedToolIds: ['frame-skipping-test', 'dead-pixel-test', 'reaction-time-test']
  },
  {
    id: 'dead-pixel-test',
    slug: 'dead-pixel-test',
    name: 'Dead Pixel Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Scan',
    badge: 'Live Engine',
    shortDescription: 'Put solid black, white, red, green, blue, and mid-grey colour fields full screen to detect dead pixels, stuck pixels, and burn-in.',
    description: 'Full-screen display inspection tool cycling through black, white, red (#FF0000), green (#00FF00), blue (#0000FF), and mid-grey (#808080) to spot dead pixels, stuck pixels, uniformity issues, or retained images. Detects visual defects only—does not fix pixels.',
    rating: 4.9,
    reviewsCount: 37,
    userCount: '20K+ monthly',
    featured: true,
    tags: ['device testers', 'dead pixel test', 'stuck pixel', 'burn-in check', 'uniformity', 'screen test'],
    seoTitle: 'Dead Pixel Test – Full-Screen Pixel & Mid-Grey Uniformity Checker',
    metaDescription: 'Check your screen full-screen across black, white, red, green, blue, and mid-grey to spot dead pixels, stuck pixels, and faint image retention.',
    h1: 'Dead Pixel & Panel Uniformity Test',
    canonicalPath: '/tools/dead-pixel-test',
    howToGuide: {
      overview: 'Clean your screen and dim the room first so dust is not mistaken for a defect, then start the full-screen colour cycle.',
      steps: [
        { title: 'Start Full-Screen Test', description: 'Click "Start test" to place the solid colour field into full screen.' },
        { title: 'Cycle the 6 Colours', description: 'Click or press arrow keys to cycle Black, White, Red, Green, Blue, and Mid-Grey (#808080); press Esc to exit.' },
        { title: 'Inspect Each State', description: 'A dead pixel stays black on every colour; a stuck pixel glows the wrong colour on at least one; faint burn-in shows best on mid-grey.' }
      ]
    },
    formulaExplained: {
      title: '6-Colour Subpixel & Mid-Grey Uniformity Cycle',
      details: 'Cycles six solid colour fields in sequence: black, white, red (#FF0000), green (#00FF00), blue (#0000FF), and mid-grey (#808080), wrapping back to black. This test detects defects and uniformity/retained images visually—it does not fix or repair pixels.',
      mathSnippet: 'Cycle = [Black, White, Red #FF0000, Green #00FF00, Blue #0000FF, Mid-Grey #808080]'
    },
    faqs: [
      {
        question: 'What is the difference between a dead pixel and a stuck pixel?',
        answer: 'A dead pixel stays black on every colour field, whereas a stuck pixel glows the wrong colour on at least one colour field. Note that this tool detects visual defects only and does not fix pixels.'
      },
      {
        question: 'Why does the cycle include mid-grey (#808080)?',
        answer: 'The same solid colour cycle works as a panel uniformity and burn-in check—a faint retained image shows best against mid-grey (#808080).'
      }
    ],
    proTips: [
      'Clean your screen gently and test in a dim room first so dust or reflections are not mistaken for a dead pixel.',
      'Press Esc at any time to exit full-screen mode; move your mouse while in full screen if the navigation hint has hidden.'
    ],
    relatedToolIds: ['monitor-hz-test', 'frame-skipping-test', 'mouse-dpi-analyzer']
  },
  {
    id: 'mic-test',
    slug: 'mic-test',
    name: 'Mic Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Mic',
    badge: 'Live Engine',
    shortDescription: 'Test microphone audio live with a waveform, relative dBFS meter (20 × log₁₀ RMS), and up to 30s local record-and-playback.',
    description: 'Local browser microphone tester using getUserMedia, Web Audio AnalyserNode, relative dBFS metering (clamped at 0 dBFS; never dB SPL), and 30-second MediaRecorder playback. All audio stays on your device and is never uploaded or stored.',
    rating: 4.8,
    reviewsCount: 44,
    userCount: '32K+ monthly',
    featured: true,
    tags: ['device testers', 'mic test', 'microphone', 'dbfs', 'waveform', 'record playback'],
    seoTitle: 'Mic Test – Live Waveform, Relative dBFS Meter & Local Playback',
    metaDescription: 'Check your microphone locally in the browser with an AnalyserNode waveform, uncalibrated relative dBFS level meter, and 30-second record-and-playback.',
    h1: 'Microphone Live Waveform & Local Playback Test',
    canonicalPath: '/tools/mic-test',
    howToGuide: {
      overview: 'Click Start microphone to grant browser audio access—all audio stays strictly on your device and is never uploaded or stored.',
      steps: [
        { title: 'Start Microphone', description: 'Click "Start microphone" and allow permission in your browser prompt.' },
        { title: 'Watch Relative dBFS & Waveform', description: 'Speak at normal volume and watch the meter move; if it stays flat, the mic is muted or the wrong OS device is selected.' },
        { title: 'Record & Play Back', description: 'Record up to 30 seconds locally with MediaRecorder and play it back inside the page.' }
      ]
    },
    formulaExplained: {
      title: 'Relative Digital Full-Scale Level (dBFS)',
      details: 'Level in dBFS = 20 × log₁₀(RMS of the waveform), ranging from −∞ (silence) to 0 dBFS (loudest recordable signal). Reference values: RMS 1.0 → 0 dBFS · RMS 0.5 → −6.02 dBFS · RMS 0.25 → −12.04 dBFS · RMS 0.1 → −20.00 dBFS. dBFS is relative to digital full scale; it is NOT dB SPL and is uncalibrated.',
      mathSnippet: 'dBFS = min(0, 20 × log₁₀(RMS))'
    },
    faqs: [
      {
        question: 'Is any microphone audio sent to a server or stored?',
        answer: 'No. Microphone audio is processed strictly locally in your browser memory and is never uploaded or stored anywhere.'
      },
      {
        question: 'Why does the meter show dBFS instead of room volume in dB SPL?',
        answer: 'Web browsers only receive uncalibrated digital samples between −1.0 and +1.0, not microphone acoustic sensitivity. Therefore dBFS measures relative level to digital full scale (0 dBFS ceiling), never calibrated sound-pressure levels (dB SPL).'
      },
      {
        question: 'Why does the meter stay flat when I speak?',
        answer: 'If the waveform and meter stay flat at the floor (−∞ / "—"), your microphone is physically muted, turned down in OS audio settings, or the wrong input device is active in your operating system.'
      }
    ],
    proTips: [
      'Digital reference anchors: RMS 0.5 = −6.02 dBFS, RMS 0.25 = −12.04 dBFS, RMS 0.1 = −20.00 dBFS, and silence = −∞.',
      'Use the local 30-second recorder to verify clarity and background noise directly from your speakers or headphones.'
    ],
    relatedToolIds: ['speaker-test', 'camera-test', 'gamepad-tester']
  },
  {
    id: 'camera-test',
    slug: 'camera-test',
    name: 'Camera Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Camera',
    badge: 'Live Engine',
    shortDescription: 'Preview your camera mirrored locally and inspect browser-reported resolution, frameRate, device label, and live measured FPS.',
    description: 'Local browser camera diagnostic requesting getUserMedia video with clear permission fallbacks, track getSettings() readouts (or "not reported" if unavailable), a 2-second measured FPS counter, and multi-camera switching. Video stays on-device and is never uploaded or stored.',
    rating: 4.7,
    reviewsCount: 29,
    userCount: '16K+ monthly',
    featured: true,
    tags: ['device testers', 'camera test', 'webcam', 'getSettings', 'measured fps', 'privacy local'],
    seoTitle: 'Camera Test – Local Mirrored Preview, Settings & Measured FPS',
    metaDescription: 'Check your webcam before a call or stream with mirrored local preview, multi-camera switching, browser-reported getSettings(), and 2-second measured FPS.',
    h1: 'Camera Preview & Reported Stream Tester',
    canonicalPath: '/tools/camera-test',
    howToGuide: {
      overview: 'Click Start camera to preview your camera feed locally—all video stays on your device and is never uploaded or stored.',
      steps: [
        { title: 'Start Camera', description: 'Click "Start camera" and grant permission in your browser prompt.' },
        { title: 'Inspect Reported Settings', description: 'Check device label, width × height, reported frameRate, and live 2-second measured FPS.' },
        { title: 'Switch Cameras', description: 'Use the camera selector if more than one video input device is connected.' }
      ]
    },
    formulaExplained: {
      title: 'Track getSettings() & 2-Second Measured FPS',
      details: 'Camera readouts come strictly from the video track getSettings() (width, height, frameRate, device label) and counting delivered frames over a rolling 2-second requestVideoFrameCallback / canvas window. Nothing is estimated or upscaled; unavailable settings show "not reported".',
      mathSnippet: 'Measured FPS = delivered frames ÷ 2s window (unreported fields show "not reported")'
    },
    faqs: [
      {
        question: 'Is my camera video uploaded or stored anywhere?',
        answer: 'No. Camera video is processed strictly locally inside your browser and is never uploaded or stored.'
      },
      {
        question: 'Why are the resolution or FPS numbers lower than my webcam box specification?',
        answer: 'The numbers displayed are what your camera is actually delivering to the browser right now, which can be lower than the box specification if the app or browser negotiated a smaller stream.'
      }
    ],
    proTips: [
      'Use this preview to confirm framing, lighting, and microphone setup before joining a call or starting a stream.',
      'If more than one webcam or capture card is attached, switch devices using the camera dropdown above the preview.'
    ],
    relatedToolIds: ['mic-test', 'speaker-test', 'monitor-hz-test']
  },
  {
    id: 'speaker-test',
    slug: 'speaker-test',
    name: 'Speaker Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Volume2',
    badge: 'Live Engine',
    shortDescription: 'Test Left (−1), Centre (0), and Right (+1) stereo channels with a 440 Hz tone pattern plus a 20 Hz–20,000 Hz sine sweep.',
    description: 'Web Audio StereoPanner speaker and headphone test offering isolated Left (−1), Centre (0), and Right (+1) 440 Hz tone patterns alongside a 20 Hz to 20,000 Hz sine sweep (~10 seconds). Uncalibrated output with no loudness numbers.',
    rating: 4.9,
    reviewsCount: 34,
    userCount: '24K+ monthly',
    featured: true,
    tags: ['device testers', 'speaker test', 'stereo panner', '440 hz', 'frequency sweep', 'left right'],
    seoTitle: 'Speaker Test – Left/Centre/Right StereoPanner & 20–20,000 Hz Sweep',
    metaDescription: 'Verify Left (−1), Centre (0), and Right (+1) speaker/headphone channels at 440 Hz (A4) and run a 20 Hz to 20,000 Hz frequency sweep locally in your browser.',
    h1: 'Speaker & Headphone Stereo Channel & Sweep Test',
    canonicalPath: '/tools/speaker-test',
    howToGuide: {
      overview: 'Start at low volume, then test Left, Centre, and Right stereo separation or run the 20 Hz to 20,000 Hz frequency sweep.',
      steps: [
        { title: 'Check Left, Centre & Right', description: 'Trigger 440 Hz tone patterns panned to Left (−1), Centre (0), or Right (+1).' },
        { title: 'Start Low Before Sweep', description: 'Keep speaker volume low before starting the 10-second 20 Hz to 20,000 Hz sine sweep.' },
        { title: 'Listen Across the Range', description: 'Observe where low bass or high treble drops off on your specific speakers or headphones.' }
      ]
    },
    formulaExplained: {
      title: 'Web Audio StereoPanner & 20 Hz–20,000 Hz Sweep',
      details: 'Speaker channels use a Web Audio OscillatorNode routed through a StereoPannerNode (left = −1, centre = 0, right = +1) at 440 Hz (the standard A4 tuning reference). The conventional range of human hearing is 20 Hz to 20,000 Hz. Speaker output is uncalibrated—no loudness level may be shown.',
      mathSnippet: 'StereoPanner = { left: −1, centre: 0, right: +1 } · Reference = 440 Hz (A4)'
    },
    faqs: [
      {
        question: 'Why does the sweep disappear at very low or very high frequencies?',
        answer: 'The conventional range of human hearing spans 20 Hz to 20,000 Hz, but laptop speakers physically cannot reproduce the lowest frequencies and every headphone model differs. Where the sound fades out reflects a physical property of your playback device.'
      },
      {
        question: 'Why is 440 Hz used for the Left, Centre, and Right tests?',
        answer: '440 Hz (concert A4) is the standard musical tuning reference tone, making stereo channel checks clear and consistent across speakers and headphones.'
      }
    ],
    proTips: [
      'Always start at low volume before running the 20 Hz to 20,000 Hz sweep.',
      'Check OS Mono Audio settings if Left (−1) and Right (+1) play identically in both ears.'
    ],
    relatedToolIds: ['mic-test', 'camera-test', 'gamepad-tester']
  },
  {
    id: 'gamepad-tester',
    slug: 'gamepad-tester',
    name: 'Gamepad Tester',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Gamepad2',
    badge: 'Live Engine',
    shortDescription: 'Inspect every reported controller button (pressed + 0.00–1.00 analog value) and axis (−1.00 to +1.00) live via the Gamepad API.',
    description: 'Browser Gamepad API input monitor displaying the connected controller’s reported ID string, live button states and exact 0.00–1.00 analog trigger values, plus all −1.00 to +1.00 axes polled with requestAnimationFrame.',
    rating: 4.9,
    reviewsCount: 61,
    userCount: '48K+ monthly',
    featured: true,
    tags: ['device testers', 'gamepad tester', 'controller test', 'gamepad api', 'buttons', 'analog triggers'],
    seoTitle: 'Gamepad Tester – Live Controller Buttons, Triggers & Axes',
    metaDescription: 'Check every button, analog trigger (0.00–1.00), and stick axis (−1.00 to +1.00) using exact live values reported by the browser Gamepad API.',
    h1: 'Gamepad & Controller Input Tester',
    canonicalPath: '/tools/gamepad-tester',
    howToGuide: {
      overview: 'Connect your controller and press any button or move a stick so the browser Gamepad API exposes the device, then check each input.',
      steps: [
        { title: 'Connect & Press Any Button', description: 'The Gamepad API exposes a controller to a webpage only after you press a button or move a stick.' },
        { title: 'Check Every Button & Trigger', description: 'Confirm each button lights while pressed and inspect analog trigger travel (0.00 to 1.00) exactly as sent.' },
        { title: 'Check All Axes', description: 'Move thumbsticks and watch every reported axis update live between −1.00 and +1.00.' }
      ]
    },
    formulaExplained: {
      title: 'W3C Gamepad API Raw Readouts',
      details: 'Polls navigator.getGamepads() on each requestAnimationFrame tick and displays every button’s pressed flag and raw analog value (0.00–1.00) alongside every axis value (−1.00 to +1.00). Values are never rescaled, smoothed, or corrected.',
      mathSnippet: 'Button = { pressed, value: 0.00..1.00 } · Axis = -1.00..+1.00'
    },
    faqs: [
      {
        question: 'Why does the page say "Connect your controller and press any button"?',
        answer: 'For privacy, the browser Gamepad API hides connected controllers until you press a button or move a stick on the device.'
      },
      {
        question: 'Are trigger values or stick positions adjusted or smoothed?',
        answer: 'No. Every button value (0.00–1.00) and axis reading (−1.00 to +1.00) shown on screen is exactly what the browser receives from the controller.'
      }
    ],
    proTips: [
      'Use this before a match or after servicing a controller to verify every face button, shoulder button, trigger, and stick axis registers.',
      'If multiple controllers are plugged in, use the connected device selector to switch which gamepad is displayed.'
    ],
    relatedToolIds: ['stick-drift-test', 'controller-vibration-test', 'mouse-dpi-analyzer']
  },
  {
    id: 'stick-drift-test',
    slug: 'stick-drift-test',
    name: 'Stick Drift Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Crosshair',
    badge: 'Live Engine',
    shortDescription: 'Plot live stick X/Y paths and record 2-second untouched rest offset √(x² + y²) against a user-set reference threshold.',
    description: 'Real-time 2D Gamepad API thumbstick plotter displaying live stick coordinates, rotation trails, 2-second untouched resting X/Y and magnitude √(x² + y²) to 3 decimals, and a user-set 0.02–0.30 reference line (no pass/fail verdict).',
    rating: 4.9,
    reviewsCount: 58,
    userCount: '38K+ monthly',
    featured: true,
    tags: ['device testers', 'stick drift test', 'thumbstick offset', 'gamepad api', 'deadzone reference'],
    seoTitle: 'Stick Drift Test – Live 2D Stick Plot & 2-Second Rest Offset',
    metaDescription: 'Measure your controller stick resting X/Y offset and rest magnitude √(x² + y²) over 2 untouched seconds with a live 2D rotation plot and reference slider.',
    h1: 'Controller Stick Drift & Rest Offset Tester',
    canonicalPath: '/tools/stick-drift-test',
    howToGuide: {
      overview: 'Connect your controller and press any button, rotate the sticks to inspect motion trails on the 2D plot, then release both sticks untouched for 2 seconds.',
      steps: [
        { title: 'Connect & Rotate Sticks', description: 'Press any button to reveal the gamepad, then rotate the left and right sticks to trace live 2D movement.' },
        { title: 'Leave Sticks Untouched for 2s', description: 'Release both sticks cleanly for 2 seconds so the tool records resting X, resting Y, and rest magnitude √(x² + y²) to 3 decimals.' },
        { title: 'Compare Against Your Threshold', description: 'Adjust the 0.02–0.30 user reference slider (default 0.10) to check how your resting offset compares to an in-game deadzone.' }
      ]
    },
    formulaExplained: {
      title: 'Euclidean Rest Offset Magnitude',
      details: 'Records reported resting X and Y coordinates once the stick remains untouched for 2 seconds and calculates rest magnitude = √(x² + y²) to 3 decimal places. No official drift threshold exists; the 0.02–0.30 slider is a user-set reference line only, and no pass/fail verdict is printed.',
      mathSnippet: 'Rest Magnitude = √(x² + y²)'
    },
    faqs: [
      {
        question: 'Does this test print a pass or fail hardware verdict?',
        answer: 'No. Sticks and games differ, and the Gamepad API reports only what the controller sends without certifying hardware health. The resting offset number lets you pick an in-game deadzone larger than your stick’s offset.'
      },
      {
        question: 'What does a resting offset above my reference line mean?',
        answer: 'A healthy stick reports values near (0, 0) at rest, while a worn stick reports a constant offset so a character or camera moves on its own unless your game deadzone is larger than that offset.'
      }
    ],
    proTips: [
      'For example, resting axes of x = 0.120 and y = −0.050 equal a rest magnitude of 0.130, which sits above a 0.10 reference threshold and below 0.15.',
      'Choose an in-game deadzone slightly larger than the resting magnitude shown after leaving your stick untouched for 2 seconds.'
    ],
    relatedToolIds: ['gamepad-tester', 'controller-vibration-test', 'mouse-dpi-analyzer']
  },
  {
    id: 'controller-vibration-test',
    slug: 'controller-vibration-test',
    name: 'Controller Vibration Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Radio',
    badge: 'Live Engine',
    shortDescription: 'Test weak (1.0/0.0), strong (0.0/1.0), both-motor, and 3-pulse dual-rumble vibration effects via the Gamepad API.',
    description: 'Browser Gamepad vibrationActuator tester firing distinct Weak motor, Strong motor, Both motors (500 ms), and 3×150 ms pulse patterns with a Stop control. Plainly reports when a controller or browser exposes no vibration actuator.',
    rating: 4.8,
    reviewsCount: 25,
    userCount: '14K+ monthly',
    featured: true,
    tags: ['device testers', 'controller vibration', 'rumble test', 'dual-rumble', 'weak motor', 'strong motor'],
    seoTitle: 'Controller Vibration Test – Weak, Strong & Dual-Rumble Tester',
    metaDescription: 'Confirm both weak and strong controller rumble motors work using Web Gamepad API dual-rumble patterns, with honest detection of missing actuator support.',
    h1: 'Controller Vibration & Dual-Rumble Test',
    canonicalPath: '/tools/controller-vibration-test',
    howToGuide: {
      overview: 'Connect your controller and press any button so the Gamepad API detects it, then fire individual weak, strong, combined, or pulse rumble effects.',
      steps: [
        { title: 'Connect & Press Any Button', description: 'Press any button on your controller so the browser exposes the gamepad object.' },
        { title: 'Check Actuator Availability', description: 'Verify that your controller and browser expose vibrationActuator; if absent, buttons stay disabled cleanly.' },
        { title: 'Test Weak, Strong & Pulse', description: 'Run Weak motor (1.0/0.0, 500 ms), Strong motor (0.0/1.0, 500 ms), Both motors (1.0/1.0, 500 ms), Pulse pattern, or Stop.' }
      ]
    },
    formulaExplained: {
      title: 'Dual-Rumble Actuator Effect Parameters',
      details: 'Calls gamepad.vibrationActuator.playEffect("dual-rumble", { weakMagnitude, strongMagnitude, duration }). weakMagnitude and strongMagnitude range from 0.0 to 1.0 with duration in milliseconds. Support varies by controller and browser; absence is detected and stated honestly rather than simulated.',
      mathSnippet: 'playEffect("dual-rumble", { weakMagnitude: 0.0..1.0, strongMagnitude: 0.0..1.0, duration: ms })'
    },
    faqs: [
      {
        question: 'Why test weak and strong rumble motors separately?',
        answer: 'Games rarely isolate each motor in menus, so a dead weak motor can go unnoticed while the strong motor still rumbles. Separate buttons let you confirm both motors respond.'
      },
      {
        question: 'Why do I see "This controller/browser does not expose vibration to web pages"?',
        answer: 'Dual-rumble support depends on both the controller driver and browser. When vibrationActuator is not exposed, this tool states so plainly and disables the test buttons instead of faking vibration.'
      }
    ],
    proTips: [
      'Weak motor fires weakMagnitude 1.0, strongMagnitude 0.0 for 500 ms; Strong motor fires weakMagnitude 0.0, strongMagnitude 1.0 for 500 ms.',
      'Use Pulse pattern (three 150 ms pulses with 120 ms gaps) to check fast motor start-up and stop response.'
    ],
    relatedToolIds: ['gamepad-tester', 'stick-drift-test', 'speaker-test']
  },
  {
    id: 'frame-skipping-test',
    slug: 'frame-skipping-test',
    name: 'Frame Skipping Test',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Layers',
    badge: 'Live Engine',
    shortDescription: 'Inspect a 60-cell frame sequence grid and moving bar to spot skipped or duplicated frames, alongside browser rAF delta logging.',
    description: 'Visual frame-continuity test lighting one numbered cell per animation frame in sequence plus a moving bar strip. Logs rAF timestamp deltas exceeding 1.5x the median delta as a browser-side observation.',
    rating: 4.8,
    reviewsCount: 27,
    userCount: '15K+ monthly',
    featured: true,
    tags: ['device testers', 'frame skipping test', 'display frames', 'dropped frames', 'refresh rate', 'rAF'],
    seoTitle: 'Frame Skipping Test – 60-Cell Sequence Grid & Moving Bar',
    metaDescription: 'Check display frame continuity with a 60-cell numbered animation grid, moving bar variant, and browser-side rAF irregular-delta counter.',
    h1: 'Frame Skipping Visual Sequence Test',
    canonicalPath: '/tools/frame-skipping-test',
    howToGuide: {
      overview: 'Watch the 60-cell numbered sequence and moving bar advance one step per animation frame to spot breaks, jumps, or repeated cells.',
      steps: [
        { title: 'Watch the 60-Cell Sequence', description: 'Each animation frame lights the next numbered cell in order (1 through 60).' },
        { title: 'Inspect the Moving Bar', description: 'Check for visual jumps, stutters, or gaps in the moving bar trail.' },
        { title: 'Review Browser Deltas', description: 'Monitor irregular frames detected by the browser (> 1.5x median rAF delta).' }
      ]
    },
    formulaExplained: {
      title: 'Sequential Cell Advance & Browser Delta Observation',
      details: 'Advances one active cell per requestAnimationFrame tick while logging rAF timestamp deltas. Counts frames whose delta exceeds 1.5x the median delta as "irregular frames detected by the browser"—a browser-side observation rather than a hardware panel certification. Visual inspection remains the primary test.',
      mathSnippet: 'IrregularFrames = count(deltaMs > 1.5 × medianDeltaMs)'
    },
    faqs: [
      {
        question: 'What is frame skipping?',
        answer: 'Frame skipping happens when a display drops frames that the GPU sent, which can occur on some overclocked monitors or TV panels. Visual inspection of breaks (cells skipped or repeated) in the lit sequence is the primary check.'
      },
      {
        question: 'Are irregular browser frames proof that my monitor is skipping frames?',
        answer: 'No. Irregular frames (> 1.5x median rAF delta) are a browser-side timing observation caused by browser scheduling or OS activity, not a hardware panel certification. Look directly at the lit sequence for skipped or duplicated frames.'
      }
    ],
    proTips: [
      'A continuous visual progression without skipped or repeated cells indicates clean frame presentation.',
      'Use Pause/Reset anytime to restart the rAF delta log in a clean active tab.'
    ],
    relatedToolIds: ['monitor-hz-test', 'dead-pixel-test', 'mouse-dpi-analyzer']
  },
  {
    id: 'keyboard-tester',
    slug: 'keyboard-tester',
    name: 'Keyboard Tester',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Keyboard',
    badge: 'Live Engine',
    shortDescription: 'Check every physical key on a new or repaired keyboard across main block, function row, nav cluster, and numpad.',
    description: 'Full visual ANSI 104-key tester that highlights active presses, records a deduplicated tested set, displays tested vs. total key count, and logs recent KeyboardEvent.code history.',
    rating: 4.9,
    reviewsCount: 53,
    userCount: '42K+ monthly',
    featured: true,
    tags: ['device testers', 'keyboard tester', 'key check', 'mechanical keyboard', 'switch test', 'broken key'],
    seoTitle: 'Keyboard Tester – Check Every Key & Physical Code Value',
    metaDescription: 'Check that every key on a new or repaired keyboard works with live highlights, deduplicated tested counter, and KeyboardEvent.code press history.',
    h1: 'Keyboard Tester & Switch Key Checker',
    canonicalPath: '/tools/keyboard-tester',
    howToGuide: {
      overview: 'Press each key across your keyboard to light it up on screen and add its physical code to your tested set.',
      steps: [
        { title: 'Press Every Key', description: 'Work row by row across the main block, function row, navigation cluster, and numpad.' },
        { title: 'Check Tested Counter', description: 'Watch tested / total keys increment once per unique key regardless of repeat presses.' },
        { title: 'Inspect Press History', description: 'Review the press-history line showing recent keys with their KeyboardEvent.code values.' }
      ]
    },
    formulaExplained: {
      title: 'Unique Key Coverage & Code Tracking',
      details: 'Records each physical key by its KeyboardEvent.code into a unique Set so pressing the same key repeatedly counts only once in the tested total. Keyboard events report every key the operating system delivers to the browser; browser-reserved shortcuts (such as Ctrl+W) cannot be captured.',
      mathSnippet: 'TestedKeys = Set(PhysicalKeyCodes).size'
    },
    faqs: [
      {
        question: 'Why are shortcuts like Ctrl+W not captured?',
        answer: 'Web browsers reserve certain OS and window-management shortcuts (such as Ctrl+W to close a tab or Ctrl+T to open a tab) before keyboard events are passed to web pages, so those shortcuts cannot be intercepted.'
      },
      {
        question: 'Does pressing the same key multiple times inflate my tested count?',
        answer: 'No. Tested keys are stored in a unique Set keyed by KeyboardEvent.code, so pressing the same key three times counts it only once.'
      }
    ],
    proTips: [
      'Check both left and right Shift, Ctrl, and Alt keys independently using their separate physical code readouts.',
      'Use Reset anytime to clear the tested set and press history when inspecting a new or repaired keyboard.'
    ],
    relatedToolIds: ['keyboard-ghosting-test', 'double-click-test', 'mouse-dpi-analyzer']
  },
  {
    id: 'aim-trainer',
    slug: 'aim-trainer',
    name: 'Aim Trainer',
    gameId: 'device-testers',
    categoryId: 'gaming-utilities',
    icon: 'Target',
    badge: 'Live Engine',
    shortDescription: 'Warm-up mouse control arena with Precision and Flick modes across 30s/60s sessions reporting hits, misses, accuracy, average, and best hit time.',
    description: 'Browser mouse warm-up arena offering Precision mode (random positions) and Flick mode (alternating far-left and far-right targets) over 30s or 60s. Reports only your personal session stats with no external ranks or skill grades.',
    rating: 4.9,
    reviewsCount: 72,
    userCount: '55K+ monthly',
    featured: true,
    tags: ['device testers', 'aim trainer', 'precision mode', 'flick mode', 'mouse control', 'accuracy'],
    seoTitle: 'Aim Trainer – Precision & Flick Mode Mouse Warm-Up Arena',
    metaDescription: 'Warm up your mouse control with Precision and Flick target modes over 30s or 60s sessions, measuring accuracy and personal hit speed.',
    h1: 'Mouse Warm-Up Aim Trainer',
    canonicalPath: '/tools/aim-trainer',
    howToGuide: {
      overview: 'Use this warm-up training tool to practice mouse control across Precision and Flick modes and try re-running to beat your own average.',
      steps: [
        { title: 'Choose Mode & Session Length', description: 'Pick Precision (single random target) or Flick (alternating far-left and far-right targets) and choose 30s or 60s.' },
        { title: 'Click Targets Cleanly', description: 'Clicking a target scores a hit and spawns the next; clicking empty arena space scores a miss.' },
        { title: 'Track Personal Results', description: 'Review hits, misses, accuracy %, average hit time (ms), and fastest hit time to compare against your own previous runs.' }
      ]
    },
    formulaExplained: {
      title: 'Session Accuracy & Hit-Time Formulas',
      details: 'Accuracy = hits ÷ (hits + misses) × 100 (or "—" when 0 clicks were made). Average time per hit = total elapsed target time ÷ hits, alongside your fastest single hit (ms). No external benchmark, percentile, or skill grade is computed.',
      mathSnippet: 'Accuracy = hits ÷ (hits + misses) × 100 · Avg Hit Time = total target ms ÷ hits'
    },
    faqs: [
      {
        question: 'Does this aim trainer compare my score to other players or assign a rank?',
        answer: 'No. Scores are purely personal—the trainer tracks only your session hits, misses, accuracy, average hit time, and fastest hit so you can re-run to beat your own average.'
      },
      {
        question: 'What is the difference between Precision and Flick modes?',
        answer: 'Precision mode spawns one circular target at random coordinates inside the arena, while Flick mode alternates targets near the far left and far right edges for wide-angle mouse movements.'
      }
    ],
    proTips: [
      'Example check: 45 hits and 5 misses equal 90.0% accuracy; 0 clicks cleanly display "—" rather than a divide-by-zero.',
      'Run a 30s Precision warm-up before switching to 60s Flick sessions and compare only against your own session averages.'
    ],
    relatedToolIds: ['mouse-dpi-analyzer', 'reaction-time-test', 'cps-test']
  }
];

export const ALL_PC_AND_DEVICE_TOOLS: ToolItem[] = [
  ...PC_TOOLS,
  ...DEVICE_TESTERS_TOOLS
];
