/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Bone,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  HelpCircle,
  Info,
  Layers,
  Moon,
  RotateCcw,
  Sparkles,
  Sprout,
  Sun,
  Zap,
} from 'lucide-react';

export type CropType = 'wheat' | 'carrots' | 'potatoes' | 'beetroot';

export interface CropInfo {
  id: CropType;
  name: string;
  stages: number; // 8 for wheat/carrots/potatoes, 4 for beetroot
  transitions: number; // stages - 1 (7 or 3)
  avgYieldPerCrop: number;
  minYieldPerCrop: number;
  maxYieldPerCrop: number;
  yieldItemName: string;
  secondaryItemName?: string;
  avgSecondaryPerCrop?: number;
  minSecondaryPerCrop?: number;
  maxSecondaryPerCrop?: number;
  description: string;
}

export const CROPS_DATA: Record<CropType, CropInfo> = {
  wheat: {
    id: 'wheat',
    name: 'Wheat',
    stages: 8,
    transitions: 7,
    avgYieldPerCrop: 1.0,
    minYieldPerCrop: 1,
    maxYieldPerCrop: 1,
    yieldItemName: 'Wheat',
    secondaryItemName: 'Wheat Seeds',
    avgSecondaryPerCrop: 1.7,
    minSecondaryPerCrop: 0,
    maxSecondaryPerCrop: 3,
    description: '8 growth stages (0–7). Guaranteed 1 wheat + 0–3 seeds (average ~1.7 seeds).',
  },
  carrots: {
    id: 'carrots',
    name: 'Carrots',
    stages: 8,
    transitions: 7,
    avgYieldPerCrop: 3.5,
    minYieldPerCrop: 2,
    maxYieldPerCrop: 5,
    yieldItemName: 'Carrots',
    description: '8 growth stages (0–7). Yields 2–5 carrots (average ~3.5 carrots).',
  },
  potatoes: {
    id: 'potatoes',
    name: 'Potatoes',
    stages: 8,
    transitions: 7,
    avgYieldPerCrop: 3.5,
    minYieldPerCrop: 2,
    maxYieldPerCrop: 5,
    yieldItemName: 'Potatoes',
    secondaryItemName: 'Poisonous Potato (2% drop chance)',
    avgSecondaryPerCrop: 0.02,
    minSecondaryPerCrop: 0,
    maxSecondaryPerCrop: 1,
    description: '8 growth stages (0–7). Yields 2–5 potatoes (average ~3.5) with a 2% chance of a poisonous potato.',
  },
  beetroot: {
    id: 'beetroot',
    name: 'Beetroot',
    stages: 4,
    transitions: 3,
    avgYieldPerCrop: 1.0,
    minYieldPerCrop: 1,
    maxYieldPerCrop: 1,
    yieldItemName: 'Beetroot',
    secondaryItemName: 'Beetroot Seeds',
    avgSecondaryPerCrop: 1.7,
    minSecondaryPerCrop: 0,
    maxSecondaryPerCrop: 3,
    description: '4 growth stages (0–3). Guaranteed 1 beetroot + 0–3 seeds (average ~1.7 seeds).',
  },
};

export interface CropGrowthInput {
  cropType: CropType;
  isHydrated: boolean;
  hasContinuousLight: boolean; // Light level 9+ 24/7 (torches/lanterns)
  hasAlternatingRows: boolean; // Alternating crop pattern eliminates 50% adjacency penalty
  numberOfCrops: number;
  boneMealAvailable: number;
}

export interface CropGrowthResult {
  valid: boolean;
  error?: string;
  crop: CropInfo;
  isHydrated: boolean;
  hasContinuousLight: boolean;
  hasAlternatingRows: boolean;
  numberOfCropsUsed: number;
  boneMealAvailableUsed: number;
  stagesTotal: number;
  expectedMinMinutes: number;
  expectedMaxMinutes: number;
  expectedAvgMinutes: number;
  expectedTimeRangeDisplay: string;
  expectedInGameDaysRange: string;
  boneMealPerCropAvg: number;
  totalBoneMealNeededInstaGrow: number;
  boneMealShortfall: number;
  cropsInstaGrownWithAvailable: number;
  primaryYieldAvg: number;
  primaryYieldMin: number;
  primaryYieldMax: number;
  secondaryYieldAvg: number;
  secondaryYieldMin: number;
  secondaryYieldMax: number;
}

export function calculateCropGrowth(input: CropGrowthInput): CropGrowthResult {
  const {
    cropType,
    isHydrated,
    hasContinuousLight,
    hasAlternatingRows,
    numberOfCrops,
    boneMealAvailable,
  } = input;

  const crop = CROPS_DATA[cropType] || CROPS_DATA.wheat;

  const invalid = (error: string): CropGrowthResult => ({
    valid: false,
    error,
    crop,
    isHydrated,
    hasContinuousLight,
    hasAlternatingRows,
    numberOfCropsUsed: 1,
    boneMealAvailableUsed: 0,
    stagesTotal: crop.stages,
    expectedMinMinutes: 50,
    expectedMaxMinutes: 60,
    expectedAvgMinutes: 55,
    expectedTimeRangeDisplay: '~50–60 minutes (Estimated Range)',
    expectedInGameDaysRange: '~2.5 – 3.0 in-game days',
    boneMealPerCropAvg: 2.67,
    totalBoneMealNeededInstaGrow: 3,
    boneMealShortfall: 3,
    cropsInstaGrownWithAvailable: 0,
    primaryYieldAvg: 1,
    primaryYieldMin: 1,
    primaryYieldMax: 1,
    secondaryYieldAvg: 0,
    secondaryYieldMin: 0,
    secondaryYieldMax: 0,
  });

  if (!Number.isFinite(numberOfCrops) || numberOfCrops < 1) {
    return invalid('Number of crops planted must be at least 1 (e.g. 1 to 10,000).');
  }
  if (numberOfCrops > 10000) {
    return invalid('Number of crops cannot exceed 10,000.');
  }
  if (!Number.isFinite(boneMealAvailable) || boneMealAvailable < 0) {
    return invalid('Bone meal available must be 0 or greater.');
  }
  if (boneMealAvailable > 50000) {
    return invalid('Bone meal available cannot exceed 50,000.');
  }

  // Growth timing model:
  // Random ticks advance each stage with Poisson probability.
  // Average time per stage ≈ 7–8 minutes with hydrated farmland and good light.
  // Roughly double on dry farmland (~14–16 minutes).
  // For 8 stages (wheat, carrots, potatoes):
  // Hydrated + continuous light: ~50–60 minutes range (never an exact single minute!)
  // Dry farmland: roughly double (~100–120 minutes)
  // For 4 stages (beetroot):
  // Hydrated + continuous light: ~20–25 minutes
  // Dry farmland: ~40–50 minutes
  let minMinutes = 0;
  let maxMinutes = 0;

  if (crop.stages === 8) {
    minMinutes = isHydrated ? 50 : 100;
    maxMinutes = isHydrated ? 60 : 120;
  } else {
    minMinutes = isHydrated ? 20 : 40;
    maxMinutes = isHydrated ? 25 : 50;
  }

  if (hasAlternatingRows) {
    minMinutes = Math.round(minMinutes * 0.72);
    maxMinutes = Math.round(maxMinutes * 0.75);
  }

  if (!hasContinuousLight) {
    // Sunlight only: growth halts during night without torches/lanterns
    minMinutes = Math.round(minMinutes * 1.5);
    maxMinutes = Math.round(maxMinutes * 1.5);
  }

  const expectedMinMinutes = minMinutes;
  const expectedMaxMinutes = maxMinutes;
  const expectedAvgMinutes = Math.round((minMinutes + maxMinutes) / 2);
  const expectedTimeRangeDisplay = `~${expectedMinMinutes}–${expectedMaxMinutes} minutes (Estimated Range)`;

  // 1 Minecraft in-game day = 20 real minutes
  const minDays = (expectedMinMinutes / 20).toFixed(1);
  const maxDays = (expectedMaxMinutes / 20).toFixed(1);
  const expectedInGameDaysRange = `~${minDays} – ${maxDays} in-game days`;

  // Bone meal formula:
  // Bone meal advances 2–5 stages per use (average ~3 stages).
  // Total bone meal needed = ceil(numberOfCrops * stages / 3)
  // For 64 wheat: ceil(64 * 8 / 3) = ceil(512 / 3) = 171 bone meal
  const totalBoneMealNeededInstaGrow = Math.ceil((numberOfCrops * crop.stages) / 3);
  const boneMealPerCropAvg = Number((crop.stages / 3).toFixed(2));
  const boneMealShortfall = Math.max(0, totalBoneMealNeededInstaGrow - boneMealAvailable);
  const cropsInstaGrownWithAvailable = Math.min(
    numberOfCrops,
    Math.floor(boneMealAvailable / (crop.stages / 3))
  );

  // Yield calculations (labeled averages)
  const primaryYieldAvg = Number((numberOfCrops * crop.avgYieldPerCrop).toFixed(1));
  const primaryYieldMin = numberOfCrops * crop.minYieldPerCrop;
  const primaryYieldMax = numberOfCrops * crop.maxYieldPerCrop;

  const secondaryYieldAvg = crop.avgSecondaryPerCrop
    ? Number((numberOfCrops * crop.avgSecondaryPerCrop).toFixed(1))
    : 0;
  const secondaryYieldMin = crop.minSecondaryPerCrop
    ? numberOfCrops * crop.minSecondaryPerCrop
    : 0;
  const secondaryYieldMax = crop.maxSecondaryPerCrop
    ? numberOfCrops * crop.maxSecondaryPerCrop
    : 0;

  return {
    valid: true,
    crop,
    isHydrated,
    hasContinuousLight,
    hasAlternatingRows,
    numberOfCropsUsed: numberOfCrops,
    boneMealAvailableUsed: boneMealAvailable,
    stagesTotal: crop.stages,
    expectedMinMinutes,
    expectedMaxMinutes,
    expectedAvgMinutes,
    expectedTimeRangeDisplay,
    expectedInGameDaysRange,
    boneMealPerCropAvg,
    totalBoneMealNeededInstaGrow,
    boneMealShortfall,
    cropsInstaGrownWithAvailable,
    primaryYieldAvg,
    primaryYieldMin,
    primaryYieldMax,
    secondaryYieldAvg,
    secondaryYieldMin,
    secondaryYieldMax,
  };
}

function parseNum(raw: string, defaultVal: number): number {
  const trimmed = raw.trim();
  if (trimmed === '') return defaultVal;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : defaultVal;
}

export default function MinecraftCropGrowthTimer() {
  const [cropType, setCropType] = useState<CropType>('wheat');
  const [isHydrated, setIsHydrated] = useState<boolean>(true);
  const [hasContinuousLight, setHasContinuousLight] = useState<boolean>(true);
  const [hasAlternatingRows, setHasAlternatingRows] = useState<boolean>(false);
  const [numberOfCropsText, setNumberOfCropsText] = useState<string>('64');
  const [boneMealAvailableText, setBoneMealAvailableText] = useState<string>('0');
  const [showFarmingGuide, setShowFarmingGuide] = useState<boolean>(true);

  const numberOfCrops = parseNum(numberOfCropsText, 64);
  const boneMealAvailable = parseNum(boneMealAvailableText, 0);

  const result = useMemo(
    () =>
      calculateCropGrowth({
        cropType,
        isHydrated,
        hasContinuousLight,
        hasAlternatingRows,
        numberOfCrops,
        boneMealAvailable,
      }),
    [
      cropType,
      isHydrated,
      hasContinuousLight,
      hasAlternatingRows,
      numberOfCrops,
      boneMealAvailable,
    ]
  );

  const handleReset = () => {
    setCropType('wheat');
    setIsHydrated(true);
    setHasContinuousLight(true);
    setHasAlternatingRows(false);
    setNumberOfCropsText('64');
    setBoneMealAvailableText('0');
  };

  const setCropCountPreset = (count: number) => {
    setNumberOfCropsText(String(count));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs & Parameters */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sprout className="w-5 h-5 text-emerald-400" />
                Farm &amp; Crop Parameters
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Calculate estimated random tick growth times, bone meal, and average yields.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Crop Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Select Crop
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Crop selector">
              {(Object.keys(CROPS_DATA) as CropType[]).map((cKey) => {
                const c = CROPS_DATA[cKey];
                const isSelected = cropType === cKey;
                return (
                  <button
                    key={cKey}
                    type="button"
                    onClick={() => setCropType(cKey)}
                    className={`rounded-xl border p-2.5 text-center transition-all min-h-[58px] ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-emerald-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold">{c.name}</div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5">
                      {c.stages} stages
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              {CROPS_DATA[cropType].description}
            </p>
          </div>

          {/* Environmental Toggles: Hydration & Light */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-sky-400" />
                Farmland Hydration
              </span>
              <span className="text-xs font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {isHydrated ? 'Hydrated (Water within 4 blocks)' : 'Dry Farmland (2× slower)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Hydration toggle">
              <button
                type="button"
                onClick={() => setIsHydrated(true)}
                className={`rounded-xl border p-2.5 text-left transition-colors min-h-[52px] ${
                  isHydrated
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200 ring-1 ring-sky-400'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-sky-400/40'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-sky-400" />
                  Hydrated Farmland
                </div>
                <div className="text-[10px] text-[var(--muted)] mt-0.5">
                  ~7–8 min/stage (Standard)
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsHydrated(false)}
                className={`rounded-xl border p-2.5 text-left transition-colors min-h-[52px] ${
                  !isHydrated
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-1 ring-amber-400'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/40'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  Dry Farmland
                </div>
                <div className="text-[10px] text-[var(--muted)] mt-0.5">
                  Roughly double time (~2×)
                </div>
              </button>
            </div>

            {/* Light Level Toggle */}
            <div className="pt-2 border-t border-[var(--border)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-400" />
                  Light Level (Light 9+ Required)
                </span>
                <span className="text-xs font-mono text-[var(--muted)]">
                  {hasContinuousLight ? '24/7 Torches/Lanterns' : 'Sunlight Only (Halts Night)'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Light level toggle">
                <button
                  type="button"
                  onClick={() => setHasContinuousLight(true)}
                  className={`rounded-xl border p-2.5 text-left transition-colors min-h-[52px] ${
                    hasContinuousLight
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-1 ring-amber-400'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/40'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    Artificial Light (9+)
                  </div>
                  <div className="text-[10px] text-[var(--muted)] mt-0.5">
                    Grows 24/7 day &amp; night
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setHasContinuousLight(false)}
                  className={`rounded-xl border p-2.5 text-left transition-colors min-h-[52px] ${
                    !hasContinuousLight
                      ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-indigo-400/40'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Moon className="w-3.5 h-3.5 text-indigo-400" />
                    Sunlight Only
                  </div>
                  <div className="text-[10px] text-[var(--muted)] mt-0.5">
                    Halts growth at night
                  </div>
                </button>
              </div>
            </div>

            {/* Alternating Rows Toggle */}
            <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={hasAlternatingRows}
                  onChange={(e) => setHasAlternatingRows(e.target.checked)}
                  className="rounded border-[var(--border)] text-emerald-500 focus:ring-emerald-400 mt-0.5"
                />
                <div>
                  <span className="font-semibold text-[var(--text)]">
                    Alternating Rows Pattern (Speed Bonus)
                  </span>
                  <p className="text-[11px] text-[var(--muted)] mt-0.5">
                    Removes the 50% adjacent crop penalty, reducing growth time by ~25%.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Number of Crops & Bone Meal Inputs */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="mc-num-crops"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Number of Crops Planted
                </label>
                <input
                  id="mc-num-crops"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={10000}
                  step={1}
                  value={numberOfCropsText}
                  onChange={(e) => setNumberOfCropsText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                  placeholder="64"
                />
                {Number.isFinite(numberOfCrops) && (numberOfCrops < 1 || numberOfCrops > 10000) && (
                  <p className="text-xs text-rose-400 mt-1">Crops must be between 1 and 10,000.</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mc-bonemeal-avail"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1 flex items-center gap-1"
                >
                  <Bone className="w-3.5 h-3.5 text-zinc-300" />
                  Bone Meal Available
                </label>
                <input
                  id="mc-bonemeal-avail"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={50000}
                  step={1}
                  value={boneMealAvailableText}
                  onChange={(e) => setBoneMealAvailableText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                  placeholder="0"
                />
                {Number.isFinite(boneMealAvailable) && (boneMealAvailable < 0 || boneMealAvailable > 50000) && (
                  <p className="text-xs text-rose-400 mt-1">Bone meal must be 0 to 50,000.</p>
                )}
              </div>
            </div>

            {/* Quick Plot Size Presets */}
            <div className="space-y-1 pt-1">
              <span className="block text-[11px] font-medium text-[var(--muted)]">
                Farm Plot Presets:
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { count: 9, label: '3×3 (9)' },
                  { count: 64, label: '1 Stack (64)' },
                  { count: 80, label: '9×9 Water (80)' },
                  { count: 320, label: '4 Plots (320)' },
                ].map((item) => (
                  <button
                    key={item.count}
                    type="button"
                    onClick={() => setCropCountPreset(item.count)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold tabular-nums transition-colors min-h-[36px] ${
                      numberOfCrops === item.count
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-emerald-400/40'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right: Results, Random Tick Disclaimers, and Yields */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                Growth &amp; Harvest Estimates
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.numberOfCropsUsed} {result.crop.name} · {result.isHydrated ? 'Hydrated Farmland' : 'Dry Farmland'} · {result.crop.stages} Growth Stages
              </p>
            </div>
            <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
              {result.crop.name} ({result.crop.stages} Stages)
            </span>
          </div>

          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              {/* Primary 3 Metric Cards (Clearly Labeled as Averages/Estimates) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Expected Time to Full Growth (Range, Labelled Estimate) */}
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div className="text-xs text-emerald-200 flex items-center justify-between">
                    <span>Expected Time (Estimate)</span>
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div
                    data-testid="mc-crop-expected-time"
                    className="mt-1.5 text-xl sm:text-2xl font-bold font-mono text-emerald-100 tabular-nums"
                  >
                    ~{result.expectedMinMinutes}–{result.expectedMaxMinutes} mins
                  </div>
                  <div className="text-[11px] text-emerald-300/80 mt-1 tabular-nums">
                    Estimated range (not exact) · {result.expectedInGameDaysRange}
                  </div>
                </div>

                {/* 2. Bone Meal Needed to Insta-Grow All Crops */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Bone Meal Needed (Estimate)</span>
                    <Bone className="w-3.5 h-3.5 text-zinc-400" />
                  </div>
                  <div
                    data-testid="mc-crop-bonemeal-needed"
                    className="mt-1.5 text-xl sm:text-2xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    ~{result.totalBoneMealNeededInstaGrow}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    ceil({result.numberOfCropsUsed} × {result.stagesTotal} / 3) = {result.totalBoneMealNeededInstaGrow} (~{Math.ceil(result.totalBoneMealNeededInstaGrow / 64)} stacks)
                  </div>
                </div>

                {/* 3. Expected Yield (Average Labelled) */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Harvest Yield (Average)</span>
                    <Sprout className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="mc-crop-expected-yield"
                    className="mt-1.5 text-xl sm:text-2xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    ~{result.primaryYieldAvg.toLocaleString()} {result.crop.yieldItemName}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    Estimated range: {result.primaryYieldMin.toLocaleString()}–{result.primaryYieldMax.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Status & Random Growth Guidance Banner */}
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex items-start gap-2.5 text-xs text-emerald-100 leading-relaxed">
                <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-semibold text-[var(--text)]">
                    Random Growth Notice (Estimates Only — Never an Exact Timer):
                  </div>
                  <p className="text-[var(--text-soft)]">
                    Crops in Minecraft grow on <strong>random ticks</strong>. Because each crop block receives ticks independently through Poisson probability, plants in the same plot mature at different times. An entire field matures over a window of <strong>~{result.expectedMinMinutes} to {result.expectedMaxMinutes} minutes</strong> (average ~7–8 mins per stage on {result.isHydrated ? 'hydrated farmland' : 'dry farmland'}). Growth is never a single exact countdown!
                  </p>
                </div>
              </div>

              {/* Harvest Yield & Seeds Breakdown */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <Sprout className="w-4 h-4 text-emerald-400" />
                  Harvest Yield Breakdown for {result.numberOfCropsUsed} Crops (Labelled Averages)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-1">
                    <div className="text-[var(--muted)] flex justify-between">
                      <span>Primary Crop ({result.crop.yieldItemName}):</span>
                      <strong className="text-[var(--text)] font-mono tabular-nums">
                        ~{result.primaryYieldAvg.toLocaleString()} (Average)
                      </strong>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] flex justify-between">
                      <span>Yield Range:</span>
                      <span className="font-mono tabular-nums">
                        {result.primaryYieldMin.toLocaleString()} – {result.primaryYieldMax.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] flex justify-between">
                      <span>Per-Crop Average:</span>
                      <span className="font-mono tabular-nums">
                        ~{result.crop.avgYieldPerCrop} / harvest
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-1">
                    <div className="text-[var(--muted)] flex justify-between">
                      <span>Secondary Drop ({result.crop.secondaryItemName || 'None'}):</span>
                      <strong className="text-amber-300 font-mono tabular-nums">
                        {result.crop.secondaryItemName
                          ? `~${result.secondaryYieldAvg.toLocaleString()} (Average)`
                          : '—'}
                      </strong>
                    </div>
                    {result.crop.secondaryItemName && (
                      <>
                        <div className="text-[11px] text-[var(--muted)] flex justify-between">
                          <span>Secondary Range:</span>
                          <span className="font-mono tabular-nums">
                            {result.secondaryYieldMin.toLocaleString()} – {result.secondaryYieldMax.toLocaleString()}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--muted)] flex justify-between">
                          <span>Per-Crop Average:</span>
                          <span className="font-mono tabular-nums">
                            ~{result.crop.avgSecondaryPerCrop} / harvest
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Bone Meal Insta-Grow Analysis */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <Bone className="w-4 h-4 text-zinc-300" />
                  Bone Meal Insta-Grow Analysis (Estimated Average)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">Bone Meal Needed</div>
                    <div className="text-base font-bold font-mono text-[var(--text)] mt-0.5 tabular-nums">
                      ~{result.totalBoneMealNeededInstaGrow} (Estimate)
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-1">
                      ceil({result.numberOfCropsUsed} × {result.stagesTotal} / 3) = {result.totalBoneMealNeededInstaGrow}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">From Owned ({result.boneMealAvailableUsed})</div>
                    <div className="text-base font-bold font-mono text-emerald-400 mt-0.5 tabular-nums">
                      ~{result.cropsInstaGrownWithAvailable} / {result.numberOfCropsUsed} crops
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-1">
                      Can be fully grown immediately
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">Bone Meal Shortfall</div>
                    <div className="text-base font-bold font-mono text-amber-300 mt-0.5 tabular-nums">
                      {result.boneMealShortfall > 0 ? `+${result.boneMealShortfall}` : '0 (Covered)'}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-1">
                      {result.boneMealShortfall > 0
                        ? `~${Math.ceil(result.boneMealShortfall / 64)} stacks of 64`
                        : 'Sufficient inventory'}
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                  * Each bone meal advances crops by 2 to 5 stages (average ~3 stages). Total estimate = ceil(crops × stages / 3).
                </p>
              </div>

              {/* Mandatory Estimate Disclaimer */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
                <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="text-[var(--text)]">Random Tick Growth Disclaimer:</strong> All
                  maturation timers and harvest numbers are statistical averages and estimated ranges. In Minecraft, crop growth relies entirely on Poisson-distributed random block ticks, meaning individual plants mature at varying rates. Light level must remain 9 or higher, or growth ceases entirely.
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Brief Hydration + Light Requirements Explanation */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowFarmingGuide((prev) => !prev)}
          className="w-full flex items-center justify-between text-left group"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-semibold text-[var(--text)] group-hover:text-emerald-300 transition-colors">
                Hydration &amp; Light Requirements Explained (Minecraft Mechanics)
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Understand how water distance, light levels, and planting layouts maximize growth speed.
              </p>
            </div>
          </div>
          <div className="text-[var(--muted)] group-hover:text-[var(--text)] transition-colors p-1">
            {showFarmingGuide ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        {showFarmingGuide && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2 border-t border-[var(--border)] text-xs text-[var(--text-soft)]">
            {/* Hydration */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">Hydration (4 Blocks Range)</span>
                <span className="font-mono font-bold text-sky-400">9×9 Square</span>
              </div>
              <p className="leading-relaxed">
                A single water source block hydrates farmland up to <strong>4 blocks horizontally</strong> in all directions (including diagonally). One water block waters an entire 9×9 field (80 crops). Hydrated soil stays dark brown and grows crops at standard speed (~7–8 min per stage).
              </p>
            </div>

            {/* Dry Farmland Penalty */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">Dry Farmland (~2× Slower)</span>
                <span className="font-mono font-bold text-amber-300">50% Growth Speed</span>
              </div>
              <p className="leading-relaxed">
                Without nearby water, farmland remains light brown and dry. Dry farmland has roughly <strong>double the growth duration</strong> (~14–16 min per stage) and risks turning back into dirt if jumped on or left empty.
              </p>
            </div>

            {/* Light Level 9+ */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">Light Level 9+ Requirement</span>
                <span className="font-mono font-bold text-amber-400">Torches / Lanterns</span>
              </div>
              <p className="leading-relaxed">
                Crops require a minimum <strong>block or sky light level of 9</strong> to grow. Sunlight provides light 15 by day, but drops to 4 at night. Placing torches (light 14) or lanterns (light 15) keeps crops growing continuously 24/7.
              </p>
            </div>

            {/* Popping Out */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">Popping Out (Light ≤ 7)</span>
                <span className="font-mono font-bold text-rose-300">Crop Destruction</span>
              </div>
              <p className="leading-relaxed">
                If the light level at crop height drops to 7 or lower without direct sky access (e.g. underground or in an unlit room), crops will automatically pop out of the ground as dropped items whenever updated.
              </p>
            </div>

            {/* Alternating Rows */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">Alternating Rows Bonus</span>
                <span className="font-mono font-bold text-emerald-400">No Penalty</span>
              </div>
              <p className="leading-relaxed">
                Minecraft applies a <strong>50% speed penalty</strong> if the same crop is planted directly adjacent horizontally or diagonally. Alternating rows (e.g. Wheat, Carrot, Wheat, Carrot) removes this penalty and yields faster growth.
              </p>
            </div>

            {/* Bone Meal Usage */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">Bone Meal Acceleration</span>
                <span className="font-mono font-bold text-zinc-300">2–5 Stages / Use</span>
              </div>
              <p className="leading-relaxed">
                Bone meal bypasses random ticks entirely, advancing a crop by <strong>2 to 5 stages per use (average ~3 stages)</strong>. A newly planted wheat seed takes on average ~2.67 bone meal (ceil = 3) to reach stage 7 harvest.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
