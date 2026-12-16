/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Bath,
  CheckCircle2,
  Clock,
  HeartPulse,
  Info,
  RotateCcw,
  Utensils,
} from 'lucide-react';

export type WorkIntensity = 'relaxed' | 'normal' | 'hard';

export interface PalFoodOption {
  id: string;
  name: string;
  approxSan: number;
  note: string;
}

export const PAL_FOOD_OPTIONS: PalFoodOption[] = [
  {
    id: 'baked_berries',
    name: 'Baked Berries',
    approxSan: 1,
    note: 'Minimal SAN (+1 approx.) — starter ration only',
  },
  {
    id: 'jam_bun',
    name: 'Jam-filled Bun',
    approxSan: 8,
    note: 'Early-game staple (+8 approx., Wheat + Berries)',
  },
  {
    id: 'salad',
    name: 'Salad',
    approxSan: 11,
    note: 'Popular base food (+11 approx. + Work Speed buff)',
  },
  {
    id: 'omelet',
    name: 'Omelet',
    approxSan: 13,
    note: 'Good SAN recovery (+13 approx., Tomato + Egg)',
  },
  {
    id: 'pizza',
    name: 'Pizza',
    approxSan: 23,
    note: 'High SAN sustain (+23 approx., reduces hunger rate)',
  },
  {
    id: 'cake',
    name: 'Cake',
    approxSan: 32,
    note: 'Highest SAN (+32 approx.) — usually saved for breeding',
  },
];

export interface WorkIntensityOption {
  id: WorkIntensity;
  label: string;
  approxDrainPerHour: number;
  note: string;
}

export const WORK_INTENSITIES: WorkIntensityOption[] = [
  {
    id: 'relaxed',
    label: 'Relaxed',
    approxDrainPerHour: 1.0,
    note: '~1.0 SAN/hr (approx.) — slow, low stress',
  },
  {
    id: 'normal',
    label: 'Normal',
    approxDrainPerHour: 2.2,
    note: '~2.2 SAN/hr (approx.) — default base pace',
  },
  {
    id: 'hard',
    label: 'Hard Work',
    approxDrainPerHour: 4.2,
    note: '~4.2 SAN/hr (approx.) — faster work, steep SAN drop',
  },
];

export const HOT_SPRING_APPROX_DAILY_SAN = 14;
export const STARTING_SAN = 100;

export interface PalworldSanityInput {
  intensity: WorkIntensity;
  hoursWorked: number; // 1..24
  foodId: string;
  mealsPerDay: number; // 0..12
  hotSpringEnabled: boolean;
}

export interface PalworldSanityResult {
  valid: boolean;
  error?: string;
  intensityInfo: WorkIntensityOption;
  foodInfo: PalFoodOption;
  approxDrainPerDay: number;
  approxFoodGainPerDay: number;
  approxHotSpringGainPerDay: number;
  approxTotalGainPerDay: number;
  approxDailyBalance: number;
  daysUntilZero: number | null; // null if balance >= 0 (sustainable)
  status: 'sustainable' | 'caution' | 'critical';
  recommendations: string[];
}

function round1(val: number): number {
  const rounded = Math.round(val * 10) / 10;
  return rounded === 0 ? 0 : rounded;
}

export function estimateDaysUntilZero(
  dailyBalance: number,
  startingSan: number = STARTING_SAN
): number | null {
  if (!Number.isFinite(dailyBalance) || dailyBalance >= 0) {
    return null;
  }
  return round1(startingSan / Math.abs(dailyBalance));
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function calculatePalworldSanity(
  input: PalworldSanityInput
): PalworldSanityResult {
  const { intensity, hoursWorked, foodId, mealsPerDay, hotSpringEnabled } =
    input;

  const intensityInfo =
    WORK_INTENSITIES.find((w) => w.id === intensity) ?? WORK_INTENSITIES[1];
  const foodInfo =
    PAL_FOOD_OPTIONS.find((f) => f.id === foodId) ?? PAL_FOOD_OPTIONS[2];

  if (!Number.isFinite(hoursWorked) || hoursWorked < 1 || hoursWorked > 24) {
    return {
      valid: false,
      error: 'Hours worked per day must be between 1 and 24.',
      intensityInfo,
      foodInfo,
      approxDrainPerDay: 0,
      approxFoodGainPerDay: 0,
      approxHotSpringGainPerDay: 0,
      approxTotalGainPerDay: 0,
      approxDailyBalance: 0,
      daysUntilZero: null,
      status: 'caution',
      recommendations: [],
    };
  }

  if (!Number.isFinite(mealsPerDay) || mealsPerDay < 0 || mealsPerDay > 12) {
    return {
      valid: false,
      error: 'Meals per day must be between 0 and 12.',
      intensityInfo,
      foodInfo,
      approxDrainPerDay: 0,
      approxFoodGainPerDay: 0,
      approxHotSpringGainPerDay: 0,
      approxTotalGainPerDay: 0,
      approxDailyBalance: 0,
      daysUntilZero: null,
      status: 'caution',
      recommendations: [],
    };
  }

  // Night shift (>16 hrs/day) implies working through night hours with extra stress (~+15% approx.)
  const nightOvertimeMultiplier = hoursWorked > 16 ? 1.15 : 1.0;
  const approxDrainPerDay = round1(
    hoursWorked * intensityInfo.approxDrainPerHour * nightOvertimeMultiplier
  );

  const approxFoodGainPerDay = round1(mealsPerDay * foodInfo.approxSan);
  const approxHotSpringGainPerDay = hotSpringEnabled
    ? HOT_SPRING_APPROX_DAILY_SAN
    : 0;
  const approxTotalGainPerDay = round1(
    approxFoodGainPerDay + approxHotSpringGainPerDay
  );
  const approxDailyBalance = round1(approxTotalGainPerDay - approxDrainPerDay);

  const daysUntilZero = estimateDaysUntilZero(approxDailyBalance, STARTING_SAN);

  const status: 'sustainable' | 'caution' | 'critical' =
    approxDailyBalance >= 0
      ? 'sustainable'
      : daysUntilZero !== null && daysUntilZero <= 3
        ? 'critical'
        : 'caution';

  const recommendations: string[] = [];
  if (approxDailyBalance < 0) {
    if (!hotSpringEnabled) {
      recommendations.push(
        'Build a Hot Spring (or High-Quality Hot Spring) so resting Pals passively recover SAN between tasks.'
      );
    }
    if (foodInfo.approxSan <= 8) {
      recommendations.push(
        `Upgrade from ${foodInfo.name} (+${foodInfo.approxSan} SAN approx.) to Salad (+11), Omelet (+13), or Pizza (+23).`
      );
    }
    if (intensity === 'hard') {
      recommendations.push(
        'Lower your Monitoring Stand work mode from Hard Work to Normal or Relaxed.'
      );
    }
    if (hoursWorked > 16) {
      recommendations.push(
        'Working past 16 hours/day cuts into night rest; provide quality beds and shorten active shift hours.'
      );
    }
    if (mealsPerDay < 3) {
      recommendations.push(
        'Keep the Feed Box stocked so Pals eat consistently (3+ meals/day) instead of starving or eating raw berries.'
      );
    }
  } else {
    recommendations.push(
      'Estimated daily SAN balance is positive — Pals should stay healthy under normal base conditions (watch for stuck pathing near cliffs or mines).'
    );
  }

  return {
    valid: true,
    intensityInfo,
    foodInfo,
    approxDrainPerDay,
    approxFoodGainPerDay,
    approxHotSpringGainPerDay,
    approxTotalGainPerDay,
    approxDailyBalance,
    daysUntilZero,
    status,
    recommendations,
  };
}

export default function PalworldSanityCalculator() {
  const [intensity, setIntensity] = useState<WorkIntensity>('normal');
  const [hoursText, setHoursText] = useState<string>('14');
  const [foodId, setFoodId] = useState<string>('salad');
  const [mealsText, setMealsText] = useState<string>('3');
  const [hotSpringEnabled, setHotSpringEnabled] = useState<boolean>(true);

  const hoursWorked = parseNumStrict(hoursText);
  const mealsPerDay = parseNumStrict(mealsText);

  const isHoursValid =
    Number.isFinite(hoursWorked) && hoursWorked >= 1 && hoursWorked <= 24;
  const isMealsValid =
    Number.isFinite(mealsPerDay) && mealsPerDay >= 0 && mealsPerDay <= 12;

  const result = useMemo(
    () =>
      calculatePalworldSanity({
        intensity,
        hoursWorked,
        foodId,
        mealsPerDay,
        hotSpringEnabled,
      }),
    [intensity, hoursWorked, foodId, mealsPerDay, hotSpringEnabled]
  );

  const handleReset = () => {
    setIntensity('normal');
    setHoursText('14');
    setFoodId('salad');
    setMealsText('3');
    setHotSpringEnabled(true);
  };

  // Balance bar visual geometry: diverging center-zero scale (-60 to +60 SAN/day)
  const balanceScaleMax = 60;
  const balanceHalfPct = Math.min(
    50,
    (Math.abs(result.approxDailyBalance) / balanceScaleMax) * 50
  );
  const isPositiveOrZero = result.approxDailyBalance >= 0;

  return (
    <div className="space-y-6">
      {/* Honest Estimate Banner */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <span>
          <strong>Approximate estimate — varies by Pal and base setup:</strong>{' '}
          Exact SAN drain depends on Pal species, passive traits (like Workaholic
          or Slacker), task type, bed quality, and patch tuning. Use this planner
          to compare food tiers, Hot Spring coverage, and work intensity.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-emerald-400" />
                Base Schedule &amp; Diet
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Configure work load, base food, and Hot Spring access.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-emerald-400/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Work Intensity */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Work Intensity (Monitoring Stand)
            </span>
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
              role="group"
              aria-label="Work intensity"
            >
              {WORK_INTENSITIES.map((opt) => {
                const active = intensity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setIntensity(opt.id)}
                    className={`rounded-xl border p-2.5 text-left transition-all min-h-[58px] ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-emerald-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5">
                      ~{opt.approxDrainPerHour.toFixed(1)} SAN/hr
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              {result.intensityInfo.note}
            </p>
          </div>

          {/* Hours Worked per Day */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="pal-hours-input"
                className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                Hours Worked per Day (1–24)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="pal-hours-input"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={24}
                  step={1}
                  value={hoursText}
                  onChange={(e) => setHoursText(e.target.value)}
                  aria-invalid={!isHoursValid}
                  className={`field w-20 min-h-[38px] text-center font-mono text-xs tabular-nums ${
                    !isHoursValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                  }`}
                />
                <span className="text-[11px] font-mono text-[var(--muted)]">
                  hrs{isHoursValid && hoursWorked > 16 ? ' (night)' : ''}
                </span>
              </div>
            </div>
            <input
              aria-label="Hours worked per day slider"
              type="range"
              min={1}
              max={24}
              step={1}
              value={isHoursValid ? Math.round(hoursWorked) : 14}
              onChange={(e) => setHoursText(e.target.value)}
              className="w-full accent-emerald-400 cursor-pointer min-h-[32px]"
            />
            <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
              <span>1 hr</span>
              <span>12 hrs (Day)</span>
              <span>24 hrs (Nocturnal)</span>
            </div>
            {!isHoursValid && (
              <p className="text-[11px] text-rose-400">
                Enter between 1 and 24 hours per day.
              </p>
            )}
          </div>

          {/* Food Selector + Meals per Day */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="pal-food-select"
                className="block text-xs font-semibold text-[var(--text)] flex items-center gap-1.5"
              >
                <Utensils className="w-3.5 h-3.5 text-amber-400" />
                Base Food Ration (Approximate SAN per Meal)
              </label>
              <select
                id="pal-food-select"
                value={foodId}
                onChange={(e) => setFoodId(e.target.value)}
                className="field w-full min-h-[44px] text-sm"
              >
                {PAL_FOOD_OPTIONS.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name} (+{food.approxSan} SAN approx.)
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[var(--muted)]">
                {result.foodInfo.note}
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="pal-meals-input"
                  className="text-xs font-semibold text-[var(--text)]"
                >
                  Meals Eaten per Day (0–12)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="pal-meals-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={12}
                    step={1}
                    value={mealsText}
                    onChange={(e) => setMealsText(e.target.value)}
                    aria-invalid={!isMealsValid}
                    className={`field w-20 min-h-[38px] text-center font-mono text-xs tabular-nums ${
                      !isMealsValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                    }`}
                  />
                  <span className="text-[11px] font-mono text-[var(--muted)]">
                    /day
                  </span>
                </div>
              </div>
              <input
                aria-label="Meals eaten per day slider"
                type="range"
                min={0}
                max={12}
                step={1}
                value={isMealsValid ? Math.round(mealsPerDay) : 3}
                onChange={(e) => setMealsText(e.target.value)}
                className="w-full accent-amber-400 cursor-pointer min-h-[32px]"
              />
              <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
                <span>0 (Starving)</span>
                <span>4</span>
                <span>8</span>
                <span>12</span>
              </div>
              {!isMealsValid && (
                <p className="text-[11px] text-rose-400">
                  Enter between 0 and 12 meals per day.
                </p>
              )}
            </div>
          </div>

          {/* Hot Spring Toggle */}
          <button
            type="button"
            onClick={() => setHotSpringEnabled((v) => !v)}
            aria-pressed={hotSpringEnabled}
            className={`w-full rounded-xl border p-4 text-left transition-all min-h-[60px] flex items-center justify-between gap-3 ${
              hotSpringEnabled
                ? 'border-sky-400 bg-sky-500/15 text-sky-100 ring-1 ring-sky-400'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-sky-400/40'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Bath className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold">Hot Spring in Base</div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">
                  Adds ~+{HOT_SPRING_APPROX_DAILY_SAN} SAN/day (approximate —
                  High-Quality springs recover faster)
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md border border-current shrink-0">
              {hotSpringEnabled ? 'ON' : 'OFF'}
            </span>
          </button>
        </section>

        {/* Right: Outputs & Recommendations */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)]">
              Estimated Daily SAN Balance &amp; Sustainability
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              All values below are approximate — varies by Pal, passive traits,
              and base setup.
            </p>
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
              {/* Primary Estimate Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`rounded-xl border p-4 space-y-1 ${
                    result.status === 'sustainable'
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : result.status === 'caution'
                        ? 'border-amber-500/40 bg-amber-500/10'
                        : 'border-rose-500/45 bg-rose-500/10'
                  }`}
                >
                  <div className="text-xs font-medium text-[var(--text-soft)]">
                    Estimated Daily SAN Balance (Gain &minus; Drain)
                  </div>
                  <div
                    data-testid="pal-san-balance"
                    className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                      result.status === 'sustainable'
                        ? 'text-emerald-300'
                        : result.status === 'caution'
                          ? 'text-amber-300'
                          : 'text-rose-300'
                    }`}
                  >
                    {result.approxDailyBalance > 0
                      ? `+${result.approxDailyBalance}`
                      : result.approxDailyBalance}{' '}
                    SAN / day
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">
                    Approximate — varies by Pal and base setup
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-1">
                  <div className="text-xs font-medium text-[var(--text-soft)]">
                    Estimated Time Until 0 SAN (from 100)
                  </div>
                  <div
                    data-testid="pal-days-zero"
                    className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                      result.daysUntilZero === null
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {result.daysUntilZero === null
                      ? 'Sustainable'
                      : `~${result.daysUntilZero} days`}
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">
                    {result.daysUntilZero === null
                      ? 'Estimated net gain ≥ 0 keeps workers steady'
                      : 'Low SAN risks Depression, Ulcers, or Slacking'}
                  </div>
                </div>
              </div>

              {/* Green/Red SAN Balance Bar Visual */}
              <div
                data-testid="pal-san-balance-bar"
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text)]">
                    Daily SAN Balance Meter (Estimate)
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      isPositiveOrZero ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {isPositiveOrZero
                      ? `+${result.approxDailyBalance} SAN/day (Surplus)`
                      : `${result.approxDailyBalance} SAN/day (Deficit)`}
                  </span>
                </div>

                <div
                  className="relative h-5 w-full rounded-full bg-[var(--surface-raised)] border border-[var(--border)] overflow-hidden"
                  role="img"
                  aria-label={`SAN balance meter showing ${result.approxDailyBalance} SAN per day`}
                >
                  {/* Center zero line */}
                  <div
                    className="absolute inset-y-0 left-1/2 w-0.5 bg-white/60 z-10"
                    aria-hidden="true"
                  />
                  {isPositiveOrZero ? (
                    <div
                      className="absolute inset-y-0 left-1/2 bg-emerald-500 transition-all duration-300 rounded-r-full"
                      style={{ width: `${Math.max(result.approxDailyBalance > 0 ? 3 : 0, balanceHalfPct)}%` }}
                    />
                  ) : (
                    <div
                      className="absolute inset-y-0 bg-rose-500 transition-all duration-300 rounded-l-full"
                      style={{
                        left: `${50 - Math.max(3, balanceHalfPct)}%`,
                        width: `${Math.max(3, balanceHalfPct)}%`,
                      }}
                    />
                  )}
                </div>

                <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
                  <span className="text-rose-300">-60 Drain Deficit</span>
                  <span>0 (Break-even)</span>
                  <span className="text-emerald-300">+60 Recovery Surplus</span>
                </div>
              </div>

              {/* Gain vs Drain Breakdown */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <h3 className="text-xs font-semibold text-[var(--text)]">
                  Estimated Daily Breakdown (Approximate)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">
                      Food Recovery ({mealsPerDay}&times; {result.foodInfo.name})
                    </div>
                    <div className="text-base font-bold font-mono text-emerald-300 mt-0.5 tabular-nums">
                      +{result.approxFoodGainPerDay} SAN
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">
                      Hot Spring Recovery
                    </div>
                    <div className="text-base font-bold font-mono text-sky-300 mt-0.5 tabular-nums">
                      +{result.approxHotSpringGainPerDay} SAN
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">
                      Work Drain ({hoursWorked}h {result.intensityInfo.label})
                    </div>
                    <div className="text-base font-bold font-mono text-rose-300 mt-0.5 tabular-nums">
                      &minus;{result.approxDrainPerDay} SAN
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div
                data-testid="pal-san-recommendations"
                className={`rounded-xl border p-4 space-y-2 text-xs ${
                  result.approxDailyBalance < 0
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                    : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {result.approxDailyBalance < 0 ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>Recommendations to Stop SAN Drain</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                      <span>Base SAN Outlook</span>
                    </>
                  )}
                </div>
                <ul className="space-y-1 text-[11px] opacity-90 list-disc pl-4">
                  {result.recommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>

              {/* Food Reference Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Food SAN Recovery Reference (Approximate)
                  </h3>
                  <span className="text-[11px] text-[var(--muted)]">
                    Click to select food
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {PAL_FOOD_OPTIONS.map((food) => {
                    const active = food.id === foodId;
                    return (
                      <button
                        key={food.id}
                        type="button"
                        onClick={() => setFoodId(food.id)}
                        className={`rounded-lg border p-2.5 text-left transition-all min-h-[50px] ${
                          active
                            ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/40'
                        }`}
                      >
                        <div className="font-semibold truncate">{food.name}</div>
                        <div className="text-[11px] font-mono text-amber-300 mt-0.5">
                          +{food.approxSan} SAN (approx.)
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
