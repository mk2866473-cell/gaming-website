/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Calendar,
  Compass,
  Footprints,
  Info,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';

export type BuddyDistanceTier = 1 | 3 | 5 | 20;

export interface BuddyDistanceGroup {
  km: BuddyDistanceTier;
  label: string;
  category: string;
  examples: string;
}

export const BUDDY_DISTANCE_GROUPS: BuddyDistanceGroup[] = [
  {
    km: 1,
    label: '1 km',
    category: 'Fast / Common Evolutions',
    examples: 'Examples: Pikachu, Magikarp, Gyarados, Pidgey, Caterpie',
  },
  {
    km: 3,
    label: '3 km',
    category: 'Starters & Most Species',
    examples: 'Examples: Bulbasaur, Charmander, Squirtle, Machop, Gastly',
  },
  {
    km: 5,
    label: '5 km',
    category: 'Rarer & Pseudo-Legendaries',
    examples: 'Examples: Eevee, Dratini, Larvitar, Beldum, Bagon, Riolu',
  },
  {
    km: 20,
    label: '20 km',
    category: 'Legendaries & Mythicals',
    examples: 'Examples: Mewtwo, Rayquaza, Kyogre, Groudon, Mew',
  },
];

export const APPROX_DAILY_CANDY_CAP_KM = 40;

export interface BuddyDistanceInput {
  baseDistanceKm: BuddyDistanceTier;
  candiesWanted: number;
  isExcited: boolean;
  kmPerDay: number;
}

export interface BuddyDistanceResult {
  valid: boolean;
  error?: string;
  baseDistanceKm: BuddyDistanceTier;
  candiesWantedUsed: number;
  isExcited: boolean;
  kmPerDayUsed: number;
  effectiveKmPerCandy: number;
  totalKmNeeded: number;
  standardTotalKmNeeded: number;
  kmSavedByExcited: number;
  daysNeeded: number;
  daysNeededRoundedUp: number;
  candiesPerDay: number;
  candiesPerWeek: number;
  exceedsApproxDailyCap: boolean;
  approxCappedCandiesPerWeek: number;
}

export function calculateBuddyDistance(input: BuddyDistanceInput): BuddyDistanceResult {
  const { baseDistanceKm, candiesWanted, isExcited, kmPerDay } = input;

  const invalid = (error: string): BuddyDistanceResult => ({
    valid: false,
    error,
    baseDistanceKm: 3,
    candiesWantedUsed: 100,
    isExcited: false,
    kmPerDayUsed: 5,
    effectiveKmPerCandy: 3,
    totalKmNeeded: 300,
    standardTotalKmNeeded: 300,
    kmSavedByExcited: 0,
    daysNeeded: 60,
    daysNeededRoundedUp: 60,
    candiesPerDay: 1.67,
    candiesPerWeek: 11.7,
    exceedsApproxDailyCap: false,
    approxCappedCandiesPerWeek: 11.7,
  });

  if (![1, 3, 5, 20].includes(baseDistanceKm)) {
    return invalid('Buddy distance group must be 1 km, 3 km, 5 km, or 20 km.');
  }
  if (!Number.isFinite(candiesWanted)) {
    return invalid('Please enter a valid number of candies wanted (1 to 5,000).');
  }
  if (!Number.isInteger(candiesWanted) || candiesWanted < 1) {
    return invalid('Candies wanted must be a whole number of at least 1.');
  }
  if (candiesWanted > 5000) {
    return invalid('Candies wanted cannot exceed 5,000.');
  }
  if (!Number.isFinite(kmPerDay)) {
    return invalid('Please enter a valid daily walking pace in km (greater than 0).');
  }
  if (kmPerDay <= 0) {
    return invalid('Kilometers walked per day must be greater than 0.');
  }
  if (kmPerDay > 200) {
    return invalid('Kilometers walked per day cannot exceed 200 km.');
  }

  const effectiveKmPerCandy = isExcited ? baseDistanceKm / 2 : baseDistanceKm;
  const totalKmNeeded = Number((candiesWanted * effectiveKmPerCandy).toFixed(2));
  const standardTotalKmNeeded = Number((candiesWanted * baseDistanceKm).toFixed(2));
  const kmSavedByExcited = Number((standardTotalKmNeeded - totalKmNeeded).toFixed(2));

  const daysNeeded = Number((totalKmNeeded / kmPerDay).toFixed(1));
  const daysNeededRoundedUp = Math.ceil(totalKmNeeded / kmPerDay);

  const candiesPerDay = Number((kmPerDay / effectiveKmPerCandy).toFixed(2));
  const candiesPerWeek = Number(((kmPerDay * 7) / effectiveKmPerCandy).toFixed(1));

  const exceedsApproxDailyCap = kmPerDay > APPROX_DAILY_CANDY_CAP_KM;
  const effectiveDailyKmCapped = Math.min(kmPerDay, APPROX_DAILY_CANDY_CAP_KM);
  const approxCappedCandiesPerWeek = Number(
    ((effectiveDailyKmCapped * 7) / effectiveKmPerCandy).toFixed(1)
  );

  return {
    valid: true,
    baseDistanceKm,
    candiesWantedUsed: candiesWanted,
    isExcited,
    kmPerDayUsed: kmPerDay,
    effectiveKmPerCandy,
    totalKmNeeded,
    standardTotalKmNeeded,
    kmSavedByExcited,
    daysNeeded,
    daysNeededRoundedUp,
    candiesPerDay,
    candiesPerWeek,
    exceedsApproxDailyCap,
    approxCappedCandiesPerWeek,
  };
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function PokemonGoBuddyDistanceCalculator() {
  const [baseDistanceKm, setBaseDistanceKm] = useState<BuddyDistanceTier>(3);
  const [candiesWantedText, setCandiesWantedText] = useState<string>('100');
  const [isExcited, setIsExcited] = useState<boolean>(false);
  const [kmPerDayText, setKmPerDayText] = useState<string>('5');

  const candiesWanted = parseNumStrict(candiesWantedText);
  const kmPerDay = parseNumStrict(kmPerDayText);

  const candiesError = useMemo(() => {
    if (candiesWantedText.trim() === '') return 'Enter how many candies you want (1–5,000).';
    if (!Number.isFinite(candiesWanted)) return 'Must be a valid whole number.';
    if (!Number.isInteger(candiesWanted)) return 'Candies wanted must be a whole number.';
    if (candiesWanted < 1) return 'Must be at least 1 candy.';
    if (candiesWanted > 5000) return 'Maximum supported target is 5,000 candies.';
    return null;
  }, [candiesWantedText, candiesWanted]);

  const paceError = useMemo(() => {
    if (kmPerDayText.trim() === '') return 'Enter daily walking distance in km (> 0).';
    if (!Number.isFinite(kmPerDay)) return 'Must be a valid number.';
    if (kmPerDay <= 0) return 'Daily distance must be greater than 0 km.';
    if (kmPerDay > 200) return 'Daily walking distance cannot exceed 200 km.';
    return null;
  }, [kmPerDayText, kmPerDay]);

  const result = useMemo(
    () =>
      calculateBuddyDistance({
        baseDistanceKm,
        candiesWanted,
        isExcited,
        kmPerDay,
      }),
    [baseDistanceKm, candiesWanted, isExcited, kmPerDay]
  );

  const handleReset = () => {
    setBaseDistanceKm(3);
    setCandiesWantedText('100');
    setIsExcited(false);
    setKmPerDayText('5');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Footprints className="w-5 h-5 text-sky-400" />
                Buddy Walking Parameters
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Pick your buddy distance group, candy goal, and daily walking pace.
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

          {/* Distance Group Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-sm font-medium text-[var(--text-soft)]">
                Buddy Candy Distance Group
              </span>
              <span className="text-[11px] text-[var(--muted)]">Species examples shown</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Buddy distance group selector">
              {BUDDY_DISTANCE_GROUPS.map((group) => {
                const isSelected = baseDistanceKm === group.km;
                const effKm = isExcited ? group.km / 2 : group.km;
                return (
                  <button
                    key={group.km}
                    type="button"
                    onClick={() => setBaseDistanceKm(group.km)}
                    className={`rounded-xl border p-3 text-left transition-all min-h-[68px] ${
                      isSelected
                        ? 'border-sky-400 bg-sky-500/15 text-sky-100 ring-1 ring-sky-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-sky-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-bold text-[var(--text)]">{group.label}</span>
                      <span className="text-[11px] font-mono text-sky-300 font-semibold">
                        {isExcited ? `${effKm} km (Excited)` : `${group.km} km / candy`}
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-[var(--text-soft)] mt-0.5">
                      {group.category}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5 leading-snug">
                      {group.examples}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Excited Buddy Toggle */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--text-soft)] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                Buddy Mood / Poffin Status
              </span>
              <span className="text-xs font-mono font-semibold text-amber-300">
                {isExcited ? `${baseDistanceKm / 2} km / candy` : `${baseDistanceKm} km / candy`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Excited buddy toggle">
              <button
                type="button"
                onClick={() => setIsExcited(false)}
                className={`rounded-xl border p-2.5 text-left transition-colors min-h-[52px] ${
                  !isExcited
                    ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--text)] ring-1 ring-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                }`}
              >
                <div className="text-xs font-bold">Standard Mood</div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">
                  Full {baseDistanceKm} km per candy
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsExcited(true)}
                className={`rounded-xl border p-2.5 text-left transition-colors min-h-[52px] ${
                  isExcited
                    ? 'border-amber-400 bg-amber-500/20 text-amber-100 ring-1 ring-amber-400'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/40'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1 text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Excited / Poffin (½)
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">
                  Halves distance to {baseDistanceKm / 2} km
                </div>
              </button>
            </div>
          </div>

          {/* Candies Wanted & Daily Walking Distance */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
            {/* Candies Wanted */}
            <div className="space-y-2">
              <label
                htmlFor="pogo-buddy-candies"
                className="block text-xs font-semibold text-[var(--text)]"
              >
                Candies Wanted
              </label>
              <input
                id="pogo-buddy-candies"
                type="number"
                inputMode="numeric"
                min={1}
                max={5000}
                step={1}
                value={candiesWantedText}
                onChange={(e) => setCandiesWantedText(e.target.value)}
                aria-invalid={candiesError ? 'true' : 'false'}
                className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                  candiesError ? 'border-rose-500/70 focus:border-rose-400' : ''
                }`}
                placeholder="100"
              />
              {candiesError && (
                <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{candiesError}</span>
                </p>
              )}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[12, 25, 50, 100, 400].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCandiesWantedText(String(c))}
                    className={`rounded-lg border py-1.5 px-2 text-xs font-semibold tabular-nums transition-colors min-h-[38px] ${
                      candiesWanted === c
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-sky-400/40'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Km Walked Per Day */}
            <div className="pt-2 border-t border-[var(--border)] space-y-2">
              <label
                htmlFor="pogo-buddy-km-day"
                className="block text-xs font-semibold text-[var(--text)]"
              >
                Kilometers Walked Per Day (km/day)
              </label>
              <input
                id="pogo-buddy-km-day"
                type="number"
                inputMode="decimal"
                min={0.1}
                max={200}
                step={0.5}
                value={kmPerDayText}
                onChange={(e) => setKmPerDayText(e.target.value)}
                aria-invalid={paceError ? 'true' : 'false'}
                className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                  paceError ? 'border-rose-500/70 focus:border-rose-400' : ''
                }`}
                placeholder="5"
              />
              {paceError && (
                <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{paceError}</span>
                </p>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[2, 5, 10, 20].map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setKmPerDayText(String(km))}
                    className={`rounded-lg border py-1.5 px-2 text-xs font-semibold tabular-nums transition-colors min-h-[38px] ${
                      kmPerDay === km
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-sky-400/40'
                    }`}
                  >
                    {km} km/day
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right: Results & Schedule */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Compass className="w-5 h-5 text-sky-400" />
                Walking &amp; Candy Plan
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `${result.baseDistanceKm} km tier (${result.isExcited ? `Excited: ${result.effectiveKmPerCandy} km/candy` : `${result.effectiveKmPerCandy} km/candy`}) · ${result.candiesWantedUsed} candies target`
                  : 'Correct the highlighted inputs to calculate your walking plan.'}
              </p>
            </div>
            {result.valid && (
              <span
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  result.isExcited
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                }`}
              >
                {result.isExcited
                  ? `Excited (${result.effectiveKmPerCandy} km/candy)`
                  : `Standard (${result.effectiveKmPerCandy} km/candy)`}
              </span>
            )}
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
              {/* 3 Primary Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Total km needed */}
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
                  <div className="text-xs text-sky-200 flex items-center justify-between">
                    <span>Total Distance Needed</span>
                    <Footprints className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div
                    data-testid="pogo-buddy-total-km"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-sky-100 tabular-nums"
                  >
                    {result.totalKmNeeded.toLocaleString()} km
                  </div>
                  <div className="text-[11px] text-sky-300/80 mt-1 tabular-nums">
                    {result.isExcited
                      ? `Saves ${result.kmSavedByExcited.toLocaleString()} km vs standard (${result.standardTotalKmNeeded} km)`
                      : `${result.candiesWantedUsed} × ${result.effectiveKmPerCandy} km`}
                  </div>
                </div>

                {/* 2. Days needed at that pace */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Days Needed at Pace</span>
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div
                    data-testid="pogo-buddy-days-needed"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.daysNeeded}{' '}
                    <span className="text-base font-normal font-sans text-[var(--text-soft)]">days</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    At {result.kmPerDayUsed} km/day ({result.daysNeededRoundedUp} full-day target)
                  </div>
                </div>

                {/* 3. Candies per week */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Candies Earned / Week</span>
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="pogo-buddy-candies-week"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    {result.candiesPerWeek.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    ~{result.candiesPerDay} candies/day ({(result.kmPerDayUsed * 7).toFixed(0)} km/wk)
                  </div>
                </div>
              </div>

              {/* Daily Candy Cap Warning if pace > 40 km/day */}
              {result.exceedsApproxDailyCap && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-2.5 text-xs text-amber-100 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-amber-200">Daily Candy Cap Warning:</strong> Your entered pace ({result.kmPerDayUsed} km/day) exceeds Pokémon GO&apos;s approximate daily candy-earning cap (~{APPROX_DAILY_CANDY_CAP_KM} km per 24 hours). Beyond ~{APPROX_DAILY_CANDY_CAP_KM} km/day, additional walking will stop awarding buddy candy temporarily — capping realistic weekly candy income closer to ~{result.approxCappedCandiesPerWeek} candies/week.
                  </div>
                </div>
              )}

              {/* Standard vs Excited Comparison */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Standard vs. Excited (Poffin) Comparison
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full min-w-[460px] text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Buddy State</th>
                        <th className="py-2.5 px-3 font-semibold">Km / Candy</th>
                        <th className="py-2.5 px-3 font-semibold">Total Km</th>
                        <th className="py-2.5 px-3 font-semibold">Days Needed</th>
                        <th className="py-2.5 px-3 font-semibold">Candies / Week</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      <tr
                        className={
                          !result.isExcited
                            ? 'bg-sky-500/15 font-semibold text-[var(--text)]'
                            : 'text-[var(--text-soft)]'
                        }
                      >
                        <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                          Standard {!result.isExcited && <span className="text-[10px] text-sky-300 ml-1">(Active)</span>}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{result.baseDistanceKm} km</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {(result.candiesWantedUsed * result.baseDistanceKm).toLocaleString()} km
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {((result.candiesWantedUsed * result.baseDistanceKm) / result.kmPerDayUsed).toFixed(1)} d
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {((result.kmPerDayUsed * 7) / result.baseDistanceKm).toFixed(1)}
                        </td>
                      </tr>

                      <tr
                        className={
                          result.isExcited
                            ? 'bg-amber-500/15 font-semibold text-[var(--text)]'
                            : 'text-[var(--text-soft)]'
                        }
                      >
                        <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                          Excited / Poffin {result.isExcited && <span className="text-[10px] text-amber-300 ml-1">(Active)</span>}
                        </td>
                        <td className="py-2.5 px-3 text-amber-300 whitespace-nowrap">
                          {result.baseDistanceKm / 2} km
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {(result.candiesWantedUsed * (result.baseDistanceKm / 2)).toLocaleString()} km
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {((result.candiesWantedUsed * (result.baseDistanceKm / 2)) / result.kmPerDayUsed).toFixed(1)} d
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400 whitespace-nowrap">
                          {((result.kmPerDayUsed * 7) / (result.baseDistanceKm / 2)).toFixed(1)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* All 4 Distance Tiers Overview */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Footprints className="w-4 h-4 text-sky-400" />
                    All Buddy Distance Groups ({result.candiesWantedUsed} Candies Goal)
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    At {result.kmPerDayUsed} km/day ({result.isExcited ? 'Excited' : 'Standard'})
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full min-w-[560px] text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2 px-3 font-semibold">Group</th>
                        <th className="py-2 px-3 font-semibold">Species Examples (Illustrative)</th>
                        <th className="py-2 px-3 font-semibold">Effective Km</th>
                        <th className="py-2 px-3 font-semibold">Total Km</th>
                        <th className="py-2 px-3 font-semibold">Days Needed</th>
                        <th className="py-2 px-3 font-semibold">Candies / Wk</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      {BUDDY_DISTANCE_GROUPS.map((g) => {
                        const isSelected = g.km === result.baseDistanceKm;
                        const eff = result.isExcited ? g.km / 2 : g.km;
                        const totKm = result.candiesWantedUsed * eff;
                        const days = totKm / result.kmPerDayUsed;
                        const wk = (result.kmPerDayUsed * 7) / eff;
                        return (
                          <tr
                            key={g.km}
                            className={
                              isSelected
                                ? 'bg-sky-500/15 font-semibold text-[var(--text)]'
                                : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
                            }
                          >
                            <td className="py-2 px-3 font-sans whitespace-nowrap">
                              {g.label}
                              {isSelected && (
                                <span className="ml-1.5 rounded bg-sky-400/20 text-sky-300 text-[10px] px-1.5 py-0.5 font-bold">
                                  Selected
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 font-sans text-[11px] text-[var(--muted)]">
                              {g.examples.replace(/^Examples:\s*/i, '')}
                            </td>
                            <td className="py-2 px-3 whitespace-nowrap">{eff} km</td>
                            <td className="py-2 px-3 whitespace-nowrap">{totKm.toLocaleString()} km</td>
                            <td className="py-2 px-3 whitespace-nowrap">{days.toFixed(1)} d</td>
                            <td className="py-2 px-3 whitespace-nowrap">{wk.toFixed(1)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Daily Candy Cap Note & Excited Buddy Mechanics */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div>
                    <strong className="text-[var(--text)]">Daily Buddy Candy Cap (Approximate):</strong> Pokémon GO enforces an approximate rolling daily candy-earning cap of around <strong>~40 km of walking per 24 hours</strong> across your buddies. The exact cutoff can vary slightly with distance tracking and rolling windows rather than a fixed per-species candy cap.
                  </div>
                  <div className="text-[var(--muted)]">
                    Tip: You can make a buddy <strong>Excited</strong> (halving candy distance) either immediately with a Poffin or for free by earning emotion points every 30 minutes (playing, feeding berries, taking snapshots, and battling). Trainers at <strong>Level 31+</strong> also have a chance to earn Candy XL per buddy walk interval (~75% chance at Buddy Level 31+).
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
