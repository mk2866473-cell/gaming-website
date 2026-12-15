/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Box,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  HelpCircle,
  Home,
  Info,
  Layers,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';

export interface AdeptalRank {
  rankIndex: number;
  name: string;
  thresholdEnergy: number;
  currencyPerHour: number;
  description: string;
}

export const ADEPTAL_RANKS: AdeptalRank[] = [
  {
    rankIndex: 0,
    name: 'Humble Abode',
    thresholdEnergy: 0,
    currencyPerHour: 8,
    description: 'Initial realm rank. Earns 8 currency/hour.',
  },
  {
    rankIndex: 1,
    name: 'Cozy',
    thresholdEnergy: 2000,
    currencyPerHour: 12,
    description: 'Reached at 2,000 energy. Earns 12 currency/hour.',
  },
  {
    rankIndex: 2,
    name: 'Quality',
    thresholdEnergy: 4500,
    currencyPerHour: 16,
    description: 'Reached at 4,500 energy. Earns 16 currency/hour.',
  },
  {
    rankIndex: 3,
    name: 'Elegant',
    thresholdEnergy: 7000,
    currencyPerHour: 20,
    description: 'Reached at 7,000 energy. Earns 20 currency/hour.',
  },
  {
    rankIndex: 4,
    name: 'Exquisite',
    thresholdEnergy: 10000,
    currencyPerHour: 22,
    description: 'Reached at 10,000 energy. Earns 22 currency/hour.',
  },
  {
    rankIndex: 5,
    name: 'Extraordinary',
    thresholdEnergy: 12000,
    currencyPerHour: 24,
    description: 'Reached at 12,000 energy. Earns 24 currency/hour.',
  },
  {
    rankIndex: 6,
    name: 'Stately',
    thresholdEnergy: 15000,
    currencyPerHour: 26,
    description: 'Reached at 15,000 energy. Earns 26 currency/hour.',
  },
  {
    rankIndex: 7,
    name: 'Luxury',
    thresholdEnergy: 20000,
    currencyPerHour: 30,
    description: 'Maximum generation tier (Fit for a King). Earns 30 currency/hour.',
  },
];

export interface SereniteaPotInput {
  currentAdeptalEnergy: number;
  targetRankIndex: number;
  hoursBetweenCollections: number;
}

export interface SereniteaPotResult {
  valid: boolean;
  error?: string;
  currentEnergyUsed: number;
  currentRank: AdeptalRank;
  targetRank: AdeptalRank;
  hoursBetweenCollectionsUsed: number;
  energyStillNeeded: number;
  isTargetAchieved: boolean;
  currentCurrencyPerHour: number;
  targetCurrencyPerHour: number;
  hourlyDifference: number;
  currentCurrencyDaily: number;
  targetCurrencyDaily: number;
  dailyDifference: number;
  currentCurrencyWeekly: number;
  targetCurrencyWeekly: number;
  weeklyDifference: number;
  currentCollectionEarnings: number;
  targetCollectionEarnings: number;
  hoursToTubCapCurrent: number;
  hoursToTubCapTarget: number;
}

export function getRankFromEnergy(energy: number): AdeptalRank {
  if (energy <= 0) return ADEPTAL_RANKS[0];
  for (let i = ADEPTAL_RANKS.length - 1; i >= 0; i--) {
    if (energy >= ADEPTAL_RANKS[i].thresholdEnergy) {
      return ADEPTAL_RANKS[i];
    }
  }
  return ADEPTAL_RANKS[0];
}

export function calculateSereniteaPot(input: SereniteaPotInput): SereniteaPotResult {
  const { currentAdeptalEnergy, targetRankIndex, hoursBetweenCollections } = input;

  const defaultRank = ADEPTAL_RANKS[0];
  const maxRank = ADEPTAL_RANKS[7];

  const invalid = (error: string): SereniteaPotResult => ({
    valid: false,
    error,
    currentEnergyUsed: 0,
    currentRank: defaultRank,
    targetRank: maxRank,
    hoursBetweenCollectionsUsed: 24,
    energyStillNeeded: maxRank.thresholdEnergy,
    isTargetAchieved: false,
    currentCurrencyPerHour: defaultRank.currencyPerHour,
    targetCurrencyPerHour: maxRank.currencyPerHour,
    hourlyDifference: maxRank.currencyPerHour - defaultRank.currencyPerHour,
    currentCurrencyDaily: defaultRank.currencyPerHour * 24,
    targetCurrencyDaily: maxRank.currencyPerHour * 24,
    dailyDifference: (maxRank.currencyPerHour - defaultRank.currencyPerHour) * 24,
    currentCurrencyWeekly: defaultRank.currencyPerHour * 168,
    targetCurrencyWeekly: maxRank.currencyPerHour * 168,
    weeklyDifference: (maxRank.currencyPerHour - defaultRank.currencyPerHour) * 168,
    currentCollectionEarnings: defaultRank.currencyPerHour * 24,
    targetCollectionEarnings: maxRank.currencyPerHour * 24,
    hoursToTubCapCurrent: Math.round(2400 / defaultRank.currencyPerHour),
    hoursToTubCapTarget: Math.round(2400 / maxRank.currencyPerHour),
  });

  if (!Number.isFinite(currentAdeptalEnergy) || currentAdeptalEnergy < 0) {
    return invalid('Current Adeptal Energy must be 0 or greater.');
  }
  if (currentAdeptalEnergy > 50000) {
    return invalid('Current Adeptal Energy cannot exceed 50,000.');
  }
  if (
    !Number.isFinite(targetRankIndex) ||
    targetRankIndex < 0 ||
    targetRankIndex >= ADEPTAL_RANKS.length
  ) {
    return invalid('Invalid target rank selected.');
  }
  if (!Number.isFinite(hoursBetweenCollections) || hoursBetweenCollections <= 0) {
    return invalid('Hours between collections must be greater than 0.');
  }
  if (hoursBetweenCollections > 720) {
    return invalid('Hours between collections cannot exceed 720 (30 days).');
  }

  const currentRank = getRankFromEnergy(currentAdeptalEnergy);
  const targetRank = ADEPTAL_RANKS[targetRankIndex];

  const energyStillNeeded = Math.max(0, targetRank.thresholdEnergy - currentAdeptalEnergy);
  const isTargetAchieved = energyStillNeeded === 0;

  const currentCurrencyPerHour = currentRank.currencyPerHour;
  const targetCurrencyPerHour = targetRank.currencyPerHour;
  const hourlyDifference = targetCurrencyPerHour - currentCurrencyPerHour;

  const currentCurrencyDaily = currentCurrencyPerHour * 24;
  const targetCurrencyDaily = targetCurrencyPerHour * 24;
  const dailyDifference = targetCurrencyDaily - currentCurrencyDaily;

  const currentCurrencyWeekly = currentCurrencyPerHour * 168;
  const targetCurrencyWeekly = targetCurrencyPerHour * 168;
  const weeklyDifference = targetCurrencyWeekly - currentCurrencyWeekly;

  // Tub storage cap is 2,400 at Trust Rank 10
  const tubCapacity = 2400;
  const rawCollectionCurrent = currentCurrencyPerHour * hoursBetweenCollections;
  const currentCollectionEarnings = Math.min(tubCapacity, Math.round(rawCollectionCurrent));

  const rawCollectionTarget = targetCurrencyPerHour * hoursBetweenCollections;
  const targetCollectionEarnings = Math.min(tubCapacity, Math.round(rawCollectionTarget));

  const hoursToTubCapCurrent = Number((tubCapacity / currentCurrencyPerHour).toFixed(1));
  const hoursToTubCapTarget = Number((tubCapacity / targetCurrencyPerHour).toFixed(1));

  return {
    valid: true,
    currentEnergyUsed: currentAdeptalEnergy,
    currentRank,
    targetRank,
    hoursBetweenCollectionsUsed: hoursBetweenCollections,
    energyStillNeeded,
    isTargetAchieved,
    currentCurrencyPerHour,
    targetCurrencyPerHour,
    hourlyDifference,
    currentCurrencyDaily,
    targetCurrencyDaily,
    dailyDifference,
    currentCurrencyWeekly,
    targetCurrencyWeekly,
    weeklyDifference,
    currentCollectionEarnings,
    targetCollectionEarnings,
    hoursToTubCapCurrent,
    hoursToTubCapTarget,
  };
}

function parseNum(raw: string, defaultVal: number): number {
  const trimmed = raw.trim();
  if (trimmed === '') return defaultVal;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : defaultVal;
}

export default function GenshinSereniteaPotCalculator() {
  const [currentEnergyText, setCurrentEnergyText] = useState<string>('10000');
  const [targetRankIndex, setTargetRankIndex] = useState<number>(7); // Default to Luxury (20,000)
  const [hoursCollectionText, setHoursCollectionText] = useState<string>('24');

  const currentEnergy = parseNum(currentEnergyText, 10000);
  const hoursCollection = parseNum(hoursCollectionText, 24);

  const result = useMemo(
    () =>
      calculateSereniteaPot({
        currentAdeptalEnergy: currentEnergy,
        targetRankIndex,
        hoursBetweenCollections: hoursCollection,
      }),
    [currentEnergy, targetRankIndex, hoursCollection]
  );

  const handleReset = () => {
    setCurrentEnergyText('10000');
    setTargetRankIndex(7);
    setHoursCollectionText('24');
  };

  const setEnergyPreset = (energy: number) => {
    setCurrentEnergyText(String(energy));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs & Target Selection */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Home className="w-5 h-5 text-amber-400" />
                Realm Energy &amp; Currency Planner
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Calculate hourly Realm Currency income and time to reach higher Adeptal Energy ranks.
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

          {/* Current Adeptal Energy Input & Presets */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="gi-pot-current-energy"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Current Adeptal Energy
              </label>
              <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                {result.valid ? `${result.currentRank.name} (${result.currentCurrencyPerHour}/hr)` : '—'}
              </span>
            </div>

            <input
              id="gi-pot-current-energy"
              type="number"
              inputMode="numeric"
              min={0}
              max={50000}
              step={500}
              value={currentEnergyText}
              onChange={(e) => setCurrentEnergyText(e.target.value)}
              className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
              placeholder="10000"
            />
            {Number.isFinite(currentEnergy) && currentEnergy < 0 && (
              <p className="text-xs text-rose-400">Adeptal Energy cannot be negative.</p>
            )}

            {/* Quick Energy Presets */}
            <div className="space-y-1 pt-1">
              <span className="block text-[11px] font-medium text-[var(--muted)]">
                Rank Milestone Presets:
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { energy: 2000, label: '2k Cozy' },
                  { energy: 7000, label: '7k Elegant' },
                  { energy: 10000, label: '10k Exquisite' },
                  { energy: 20000, label: '20k Luxury' },
                ].map((item) => (
                  <button
                    key={item.energy}
                    type="button"
                    onClick={() => setEnergyPreset(item.energy)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold tabular-nums transition-colors min-h-[36px] ${
                      currentEnergy === item.energy
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Target Rank Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Target Adeptal Energy Rank
            </span>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Target Rank selector">
              {ADEPTAL_RANKS.map((r) => {
                const isSelected = targetRankIndex === r.rankIndex;
                const isPassed = currentEnergy >= r.thresholdEnergy;
                return (
                  <button
                    key={r.rankIndex}
                    type="button"
                    onClick={() => setTargetRankIndex(r.rankIndex)}
                    className={`rounded-xl border p-2.5 text-left transition-all min-h-[56px] ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-1 ring-amber-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--text)]">{r.name}</span>
                      {isPassed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5 font-mono tabular-nums">
                      {r.thresholdEnergy.toLocaleString()} Energy · ~{r.currencyPerHour}/hr
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collection Interval */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="gi-pot-hours-collection"
                className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5"
              >
                <Clock className="w-4 h-4 text-[var(--primary-light)]" />
                Hours Between Collections
              </label>
              <span className="text-xs font-mono text-[var(--muted)]">
                {hoursCollection}h ({Number((hoursCollection / 24).toFixed(1))} days)
              </span>
            </div>

            <input
              id="gi-pot-hours-collection"
              type="number"
              inputMode="numeric"
              min={1}
              max={720}
              step={1}
              value={hoursCollectionText}
              onChange={(e) => setHoursCollectionText(e.target.value)}
              className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
              placeholder="24"
            />

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[
                { h: 12, label: '12h' },
                { h: 24, label: '24h (Daily)' },
                { h: 48, label: '48h (2 Days)' },
                { h: 80, label: '80h (Cap)' },
              ].map((item) => (
                <button
                  key={item.h}
                  type="button"
                  onClick={() => setHoursCollectionText(String(item.h))}
                  className={`rounded-lg border py-1 text-xs font-semibold tabular-nums transition-colors min-h-[34px] ${
                    hoursCollection === item.h
                      ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              At 30 coins/hr (20k Luxury rank), the 2,400 Jar of Riches cap fills in exactly 80 hours (3.33 days).
            </p>
          </div>
        </section>

        {/* Right: Results, Comparison, and Load Guidance */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Realm Generation &amp; Rank Breakdown
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Current: {result.currentRank.name} (~{result.currentCurrencyPerHour}/hr) → Target: {result.targetRank.name} (~{result.targetCurrencyPerHour}/hr)
              </p>
            </div>
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                result.isTargetAchieved
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
              }`}
            >
              {result.isTargetAchieved
                ? 'Target Rank Met'
                : `Needs +${result.energyStillNeeded.toLocaleString()} Energy`}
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
              {/* Primary 3 Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Energy Still Needed */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Energy Still Needed</span>
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="gi-pot-energy-needed"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.energyStillNeeded.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    {result.isTargetAchieved
                      ? 'Already achieved target rank'
                      : `To reach ${result.targetRank.name} (${result.targetRank.thresholdEnergy.toLocaleString()})`}
                  </div>
                </div>

                {/* 2. Current Rate (Currency/hour) */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Current Realm Rate</span>
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="gi-pot-current-rate"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    ~{result.currentCurrencyPerHour} <span className="text-base font-normal font-sans text-[var(--text-soft)]">/ hr</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1">
                    Rank: {result.currentRank.name} ({result.currentEnergyUsed.toLocaleString()} energy)
                  </div>
                </div>

                {/* 3. Target Rate (Currency/hour) */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <div className="text-xs text-amber-200 flex items-center justify-between">
                    <span>Target Realm Rate</span>
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="gi-pot-target-rate"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-100 tabular-nums"
                  >
                    ~{result.targetCurrencyPerHour} <span className="text-base font-normal font-sans text-amber-200">/ hr</span>
                  </div>
                  <div className="text-[11px] text-amber-300/80 mt-1 tabular-nums">
                    {result.hourlyDifference > 0
                      ? `+${result.hourlyDifference} coins/hr increase`
                      : 'Same tier as target'}
                  </div>
                </div>
              </div>

              {/* Currency Earned Per Day / Week Table: Current vs Target */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <Coins className="w-4 h-4 text-amber-400" />
                  Currency Earned: Current vs. Target Rank (Approximate)
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Timeframe</th>
                        <th className="py-2.5 px-3 font-semibold">
                          Current ({result.currentRank.name})
                        </th>
                        <th className="py-2.5 px-3 font-semibold">
                          Target ({result.targetRank.name})
                        </th>
                        <th className="py-2.5 px-3 font-semibold">Net Difference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      <tr className="hover:bg-[var(--surface)] transition-colors">
                        <td className="py-2.5 px-3 font-sans font-medium text-[var(--text)]">
                          Per Hour
                        </td>
                        <td className="py-2.5 px-3 text-amber-300">
                          ~{result.currentCurrencyPerHour} coins
                        </td>
                        <td className="py-2.5 px-3 text-amber-300 font-bold">
                          ~{result.targetCurrencyPerHour} coins
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400">
                          {result.hourlyDifference > 0 ? `+${result.hourlyDifference} / hr` : '—'}
                        </td>
                      </tr>

                      <tr className="hover:bg-[var(--surface)] transition-colors">
                        <td className="py-2.5 px-3 font-sans font-medium text-[var(--text)]">
                          Per Day (24 Hours)
                        </td>
                        <td className="py-2.5 px-3">
                          ~{result.currentCurrencyDaily.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[var(--text)]">
                          ~{result.targetCurrencyDaily.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400">
                          {result.dailyDifference > 0
                            ? `+${result.dailyDifference.toLocaleString()} / day`
                            : '—'}
                        </td>
                      </tr>

                      <tr className="hover:bg-[var(--surface)] transition-colors">
                        <td className="py-2.5 px-3 font-sans font-medium text-[var(--text)]">
                          Per Week (168 Hours)
                        </td>
                        <td className="py-2.5 px-3 text-amber-300">
                          ~{result.currentCurrencyWeekly.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 font-bold text-amber-200">
                          ~{result.targetCurrencyWeekly.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400 font-bold">
                          {result.weeklyDifference > 0
                            ? `+${result.weeklyDifference.toLocaleString()} / week`
                            : '—'}
                        </td>
                      </tr>

                      <tr className="bg-[var(--surface)] font-semibold text-[var(--text)]">
                        <td className="py-2.5 px-3 font-sans">
                          Collection ({result.hoursBetweenCollectionsUsed}h window)
                        </td>
                        <td className="py-2.5 px-3">
                          ~{result.currentCollectionEarnings.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 text-amber-300">
                          ~{result.targetCollectionEarnings.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400">
                          {result.targetCollectionEarnings - result.currentCollectionEarnings > 0
                            ? `+${(result.targetCollectionEarnings - result.currentCollectionEarnings).toLocaleString()} coins`
                            : '—'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="text-[11px] text-[var(--muted)] flex flex-wrap justify-between gap-2 pt-1">
                  <span>
                    Weekly Transient Resin (1,200 coins): takes ~{Math.round(1200 / result.currentCurrencyPerHour)}h at current rank vs ~{Math.round(1200 / result.targetCurrencyPerHour)}h at target rank.
                  </span>
                  <span>
                    Storage Cap (2,400 coins): fills in ~{result.hoursToTubCapCurrent}h current vs ~{result.hoursToTubCapTarget}h target.
                  </span>
                </div>
              </div>

              {/* All Adeptal Energy Thresholds Reference Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Award className="w-4 h-4 text-amber-400" />
                    Adeptal Energy Ranks &amp; Income Schedule (Approximate)
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    Official 8 Ranks
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2 px-3 font-semibold">Rank</th>
                        <th className="py-2 px-3 font-semibold">Energy Threshold</th>
                        <th className="py-2 px-3 font-semibold">Currency Rate</th>
                        <th className="py-2 px-3 font-semibold">Daily Income</th>
                        <th className="py-2 px-3 font-semibold">Weekly Income</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      {ADEPTAL_RANKS.map((r) => {
                        const isCurrent = result.currentRank.rankIndex === r.rankIndex;
                        const isTarget = result.targetRank.rankIndex === r.rankIndex;

                        return (
                          <tr
                            key={r.rankIndex}
                            className={`transition-colors ${
                              isCurrent
                                ? 'bg-amber-500/15 font-semibold text-[var(--text)]'
                                : isTarget
                                ? 'bg-[var(--primary)]/10 text-[var(--text)]'
                                : 'hover:bg-[var(--surface)] text-[var(--text-soft)]'
                            }`}
                          >
                            <td className="py-2 px-3 font-sans flex items-center gap-1.5">
                              <span>{r.name}</span>
                              {isCurrent && (
                                <span className="rounded bg-amber-400/20 text-amber-300 text-[10px] px-1.5 py-0.5 font-bold">
                                  Current
                                </span>
                              )}
                              {isTarget && !isCurrent && (
                                <span className="rounded bg-[var(--primary)]/30 text-[var(--primary-light)] text-[10px] px-1.5 py-0.5 font-bold">
                                  Target
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3">{r.thresholdEnergy.toLocaleString()}</td>
                            <td className="py-2 px-3 text-amber-300">~{r.currencyPerHour} / hr</td>
                            <td className="py-2 px-3">~{(r.currencyPerHour * 24).toLocaleString()}</td>
                            <td className="py-2 px-3">~{(r.currencyPerHour * 168).toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Furnishing Load Note (Generic, No Invented Per-Item Table) */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
                <Layers className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="text-[var(--text)]">Furnishing Load &amp; Energy Note:</strong> Each
                  furnishing placed in your Serenitea Pot adds Adeptal Energy (higher rarity furnishings
                  grant more energy) while consuming an area&apos;s invisible &quot;load&quot; budget.
                  Outdoor and indoor rooms have separate load limits. Placing complete furnishing sets
                  provides organized layouts and companion gift rewards. To reach the 20,000 Luxury tier
                  efficiently, prioritize high-energy furnishings across all available rooms and exterior
                  areas without overloading a single zone.
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
