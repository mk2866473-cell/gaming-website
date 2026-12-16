/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Home,
  Info,
  Layers,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';

export interface AdeptalRank {
  rankIndex: number;
  name: string;
  thresholdEnergy: number;
  energyRangeLabel: string;
  currencyPerHour: number;
  description: string;
}

export const ADEPTAL_RANKS: AdeptalRank[] = [
  {
    rankIndex: 0,
    name: 'Humble Abode',
    thresholdEnergy: 0,
    energyRangeLabel: '0 – 1,999',
    currencyPerHour: 8,
    description: 'Initial realm rank (0–1,999 energy). Earns ~8 currency/hour.',
  },
  {
    rankIndex: 1,
    name: 'Cozy',
    thresholdEnergy: 2000,
    energyRangeLabel: '2,000 – 4,499',
    currencyPerHour: 12,
    description: 'Reached at 2,000 energy (2,000–4,499). Earns ~12 currency/hour.',
  },
  {
    rankIndex: 2,
    name: 'Quality',
    thresholdEnergy: 4500,
    energyRangeLabel: '4,500 – 6,999',
    currencyPerHour: 16,
    description: 'Reached at 4,500 energy (4,500–6,999). Earns ~16 currency/hour.',
  },
  {
    rankIndex: 3,
    name: 'Elegant',
    thresholdEnergy: 7000,
    energyRangeLabel: '7,000 – 9,999',
    currencyPerHour: 20,
    description: 'Reached at 7,000 energy (7,000–9,999). Earns ~20 currency/hour.',
  },
  {
    rankIndex: 4,
    name: 'Exquisite',
    thresholdEnergy: 10000,
    energyRangeLabel: '10,000 – 11,999',
    currencyPerHour: 22,
    description: 'Reached at 10,000 energy (10,000–11,999). Earns ~22 currency/hour.',
  },
  {
    rankIndex: 5,
    name: 'Extraordinary',
    thresholdEnergy: 12000,
    energyRangeLabel: '12,000 – 14,999',
    currencyPerHour: 24,
    description: 'Reached at 12,000 energy (12,000–14,999). Earns ~24 currency/hour.',
  },
  {
    rankIndex: 6,
    name: 'Stately',
    thresholdEnergy: 15000,
    energyRangeLabel: '15,000 – 19,999',
    currencyPerHour: 26,
    description: 'Reached at 15,000 energy (15,000–19,999). Earns ~26 currency/hour.',
  },
  {
    rankIndex: 7,
    name: 'Luxury',
    thresholdEnergy: 20000,
    energyRangeLabel: '20,000+',
    currencyPerHour: 30,
    description: 'Maximum generation tier (20,000+ energy / Fit for a King). Earns ~30 currency/hour.',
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
  progressToTargetPct: number;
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
  if (!Number.isFinite(energy) || energy <= 0) return ADEPTAL_RANKS[0];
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
    progressToTargetPct: 0,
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

  if (!Number.isFinite(currentAdeptalEnergy)) {
    return invalid('Please enter a valid number for Current Adeptal Energy (0 to 50,000).');
  }
  if (currentAdeptalEnergy < 0) {
    return invalid('Current Adeptal Energy cannot be negative (must be 0 or greater).');
  }
  if (currentAdeptalEnergy > 50000) {
    return invalid('Current Adeptal Energy cannot exceed 50,000.');
  }
  if (
    !Number.isFinite(targetRankIndex) ||
    targetRankIndex < 0 ||
    targetRankIndex >= ADEPTAL_RANKS.length
  ) {
    return invalid('Please select a valid target Adeptal Energy rank.');
  }
  if (!Number.isFinite(hoursBetweenCollections)) {
    return invalid('Please enter a valid number of hours between collections (1 to 720).');
  }
  if (hoursBetweenCollections <= 0) {
    return invalid('Hours between collections must be greater than 0.');
  }
  if (hoursBetweenCollections > 720) {
    return invalid('Hours between collections cannot exceed 720 hours (30 days).');
  }

  const currentRank = getRankFromEnergy(currentAdeptalEnergy);
  const targetRank = ADEPTAL_RANKS[targetRankIndex];

  const energyStillNeeded = Math.max(0, targetRank.thresholdEnergy - currentAdeptalEnergy);
  const isTargetAchieved = energyStillNeeded === 0;
  const progressToTargetPct =
    targetRank.thresholdEnergy === 0
      ? 100
      : Math.min(100, Math.round((currentAdeptalEnergy / targetRank.thresholdEnergy) * 100));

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
    progressToTargetPct,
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

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function GenshinSereniteaPotCalculator() {
  const [currentEnergyText, setCurrentEnergyText] = useState<string>('10000');
  const [targetRankIndex, setTargetRankIndex] = useState<number>(7); // Default to Luxury (20,000)
  const [hoursCollectionText, setHoursCollectionText] = useState<string>('24');

  const currentEnergy = parseNumStrict(currentEnergyText);
  const hoursCollection = parseNumStrict(hoursCollectionText);

  const energyFieldError = useMemo(() => {
    if (currentEnergyText.trim() === '') return 'Enter your current Adeptal Energy (0–50,000).';
    if (!Number.isFinite(currentEnergy)) return 'Must be a valid number.';
    if (currentEnergy < 0) return 'Adeptal Energy cannot be negative.';
    if (currentEnergy > 50000) return 'Maximum supported Adeptal Energy is 50,000.';
    return null;
  }, [currentEnergyText, currentEnergy]);

  const hoursFieldError = useMemo(() => {
    if (hoursCollectionText.trim() === '') return 'Enter hours between collections (1–720).';
    if (!Number.isFinite(hoursCollection)) return 'Must be a valid number.';
    if (hoursCollection <= 0) return 'Hours must be greater than 0.';
    if (hoursCollection > 720) return 'Cannot exceed 720 hours (30 days).';
    return null;
  }, [hoursCollectionText, hoursCollection]);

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
                Calculate approximate hourly Realm Currency income and energy needed to reach higher ranks.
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
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gi-pot-current-energy"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Current Adeptal Energy
              </label>
              <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                {result.valid
                  ? `${result.currentRank.name} (~${result.currentCurrencyPerHour}/hr)`
                  : 'Invalid input'}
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
              aria-invalid={energyFieldError ? 'true' : 'false'}
              className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                energyFieldError ? 'border-rose-500/70 focus:border-rose-400' : ''
              }`}
              placeholder="10000"
            />
            {energyFieldError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{energyFieldError}</span>
              </p>
            )}

            {/* Quick Energy Presets */}
            <div className="space-y-1.5 pt-1">
              <span className="block text-[11px] font-medium text-[var(--muted)]">
                Quick Energy Examples:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { energy: 2000, label: '2k Cozy' },
                  { energy: 6000, label: '6k Quality' },
                  { energy: 10000, label: '10k Exquisite' },
                  { energy: 20000, label: '20k Luxury' },
                ].map((item) => (
                  <button
                    key={item.energy}
                    type="button"
                    onClick={() => setEnergyPreset(item.energy)}
                    className={`rounded-lg border py-2 px-2 text-xs font-semibold tabular-nums transition-colors min-h-[40px] ${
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
                const isPassed = Number.isFinite(currentEnergy) && currentEnergy >= r.thresholdEnergy;
                return (
                  <button
                    key={r.rankIndex}
                    type="button"
                    onClick={() => setTargetRankIndex(r.rankIndex)}
                    className={`rounded-xl border p-2.5 text-left transition-all min-h-[58px] ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-1 ring-amber-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[var(--text)] truncate">{r.name}</span>
                      {isPassed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5 font-mono tabular-nums">
                      {r.thresholdEnergy.toLocaleString()} · ~{r.currencyPerHour}/hr
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collection Interval */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gi-pot-hours-collection"
                className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5"
              >
                <Clock className="w-4 h-4 text-[var(--primary-light)]" />
                Hours Between Collections
              </label>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                {Number.isFinite(hoursCollection) && hoursCollection > 0
                  ? `${hoursCollection}h (${Number((hoursCollection / 24).toFixed(1))}d)`
                  : '—'}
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
              aria-invalid={hoursFieldError ? 'true' : 'false'}
              className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                hoursFieldError ? 'border-rose-500/70 focus:border-rose-400' : ''
              }`}
              placeholder="24"
            />
            {hoursFieldError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{hoursFieldError}</span>
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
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
                  className={`rounded-lg border py-1.5 px-2 text-xs font-semibold tabular-nums transition-colors min-h-[38px] ${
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
              At ~30 coins/hr (Luxury rank), the 2,400 Jar of Riches cap fills in ~80 hours (3.3 days).
            </p>
          </div>
        </section>

        {/* Right: Results, Comparison, Rank Ladder, and Load Guidance */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Realm Generation &amp; Rank Breakdown
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `Current: ${result.currentRank.name} (${result.currentRank.energyRangeLabel}) · Target: ${result.targetRank.name}`
                  : 'Fix the highlighted input values to view your realm currency breakdown.'}
              </p>
            </div>
            {result.valid && (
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

                {/* 2. Current Rank + Rate (Currency/hour) */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Current Rank &amp; Rate</span>
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="gi-pot-current-rate"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    ~{result.currentCurrencyPerHour}{' '}
                    <span className="text-base font-normal font-sans text-[var(--text-soft)]">/ hr</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1">
                    {result.currentRank.name} ({result.currentRank.energyRangeLabel}) · ~{result.currentCurrencyDaily.toLocaleString()}/day
                  </div>
                </div>

                {/* 3. Target Rate (Currency/hour) */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <div className="text-xs text-amber-200 flex items-center justify-between">
                    <span>Target Rank Rate</span>
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="gi-pot-target-rate"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-100 tabular-nums"
                  >
                    ~{result.targetCurrencyPerHour}{' '}
                    <span className="text-base font-normal font-sans text-amber-200">/ hr</span>
                  </div>
                  <div className="text-[11px] text-amber-300/80 mt-1 tabular-nums">
                    {result.hourlyDifference > 0
                      ? `+${result.hourlyDifference} coins/hr (~${result.targetCurrencyDaily.toLocaleString()}/day)`
                      : `${result.targetRank.name} (~${result.targetCurrencyDaily.toLocaleString()}/day)`}
                  </div>
                </div>
              </div>

              {/* Progress Bar to Target Rank */}
              {result.targetRank.thresholdEnergy > 0 && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--text)]">
                      Progress toward {result.targetRank.name} ({result.targetRank.thresholdEnergy.toLocaleString()} Energy)
                    </span>
                    <span className="font-mono font-bold text-amber-300 tabular-nums">
                      {result.currentEnergyUsed.toLocaleString()} / {result.targetRank.thresholdEnergy.toLocaleString()} ({result.progressToTargetPct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--surface)] overflow-hidden border border-[var(--border)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-300"
                      style={{ width: `${result.progressToTargetPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Currency Earned Per Day / Week Table: Current vs Target */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <Coins className="w-4 h-4 text-amber-400" />
                  Currency Earned: Current vs. Target Rank (Approximate)
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full min-w-[460px] text-left text-xs border-collapse">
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
                        <td className="py-2.5 px-3 font-sans font-medium text-[var(--text)] whitespace-nowrap">
                          Per Hour
                        </td>
                        <td className="py-2.5 px-3 text-amber-300 whitespace-nowrap">
                          ~{result.currentCurrencyPerHour} coins
                        </td>
                        <td className="py-2.5 px-3 text-amber-300 font-bold whitespace-nowrap">
                          ~{result.targetCurrencyPerHour} coins
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400 whitespace-nowrap">
                          {result.hourlyDifference > 0 ? `+${result.hourlyDifference} / hr` : '—'}
                        </td>
                      </tr>

                      <tr className="hover:bg-[var(--surface)] transition-colors">
                        <td className="py-2.5 px-3 font-sans font-medium text-[var(--text)] whitespace-nowrap">
                          Per Day (24 Hours)
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          ~{result.currentCurrencyDaily.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[var(--text)] whitespace-nowrap">
                          ~{result.targetCurrencyDaily.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400 whitespace-nowrap">
                          {result.dailyDifference > 0
                            ? `+${result.dailyDifference.toLocaleString()} / day`
                            : '—'}
                        </td>
                      </tr>

                      <tr className="hover:bg-[var(--surface)] transition-colors">
                        <td className="py-2.5 px-3 font-sans font-medium text-[var(--text)] whitespace-nowrap">
                          Per Week (168 Hours)
                        </td>
                        <td className="py-2.5 px-3 text-amber-300 whitespace-nowrap">
                          ~{result.currentCurrencyWeekly.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 font-bold text-amber-200 whitespace-nowrap">
                          ~{result.targetCurrencyWeekly.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400 font-bold whitespace-nowrap">
                          {result.weeklyDifference > 0
                            ? `+${result.weeklyDifference.toLocaleString()} / week`
                            : '—'}
                        </td>
                      </tr>

                      <tr className="bg-[var(--surface)] font-semibold text-[var(--text)]">
                        <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                          Collection ({result.hoursBetweenCollectionsUsed}h window)
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          ~{result.currentCollectionEarnings.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 text-amber-300 whitespace-nowrap">
                          ~{result.targetCollectionEarnings.toLocaleString()} coins
                        </td>
                        <td className="py-2.5 px-3 text-emerald-400 whitespace-nowrap">
                          {result.targetCollectionEarnings - result.currentCollectionEarnings > 0
                            ? `+${(result.targetCollectionEarnings - result.currentCollectionEarnings).toLocaleString()} coins`
                            : '—'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="text-[11px] text-[var(--muted)] flex flex-col sm:flex-row sm:justify-between gap-1.5 pt-1">
                  <span>
                    Weekly Transient Resin (1,200 coins): ~{Math.round(1200 / result.currentCurrencyPerHour)}h current vs ~{Math.round(1200 / result.targetCurrencyPerHour)}h target.
                  </span>
                  <span>
                    Storage Cap (2,400 coins): ~{result.hoursToTubCapCurrent}h current vs ~{result.hoursToTubCapTarget}h target.
                  </span>
                </div>
              </div>

              {/* Rank Ladder Table with Current Rank Highlighted */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Award className="w-4 h-4 text-amber-400" />
                    Adeptal Energy Rank Ladder (Approximate Rates)
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    Current Rank Highlighted
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full min-w-[520px] text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Rank</th>
                        <th className="py-2.5 px-3 font-semibold">Energy Range</th>
                        <th className="py-2.5 px-3 font-semibold">Currency / Hr</th>
                        <th className="py-2.5 px-3 font-semibold">Per Day</th>
                        <th className="py-2.5 px-3 font-semibold">Per Week</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      {ADEPTAL_RANKS.map((r) => {
                        const isCurrent = result.currentRank.rankIndex === r.rankIndex;
                        const isTarget = result.targetRank.rankIndex === r.rankIndex;

                        return (
                          <tr
                            key={r.rankIndex}
                            data-current-rank={isCurrent ? 'true' : 'false'}
                            className={`transition-colors ${
                              isCurrent
                                ? 'bg-amber-500/20 font-semibold text-[var(--text)] ring-1 ring-inset ring-amber-400/50'
                                : isTarget
                                ? 'bg-[var(--primary)]/10 text-[var(--text)]'
                                : 'hover:bg-[var(--surface)] text-[var(--text-soft)]'
                            }`}
                          >
                            <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span>{r.name}</span>
                                {isCurrent && (
                                  <span className="rounded bg-amber-400/25 text-amber-200 border border-amber-400/40 text-[10px] px-1.5 py-0.5 font-bold">
                                    Current
                                  </span>
                                )}
                                {isTarget && !isCurrent && (
                                  <span className="rounded bg-[var(--primary)]/30 text-[var(--primary-light)] text-[10px] px-1.5 py-0.5 font-bold">
                                    Target
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">{r.energyRangeLabel}</td>
                            <td className="py-2.5 px-3 text-amber-300 whitespace-nowrap">
                              ~{r.currencyPerHour} / hr
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              ~{(r.currencyPerHour * 24).toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              ~{(r.currencyPerHour * 168).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="text-[11px] text-[var(--muted)] flex items-start gap-1.5 pt-0.5">
                  <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    Realm Currency rates above are approximate standard hourly rates per Trust Rank / Adeptal Energy tier.
                  </span>
                </div>
              </div>

              {/* Furnishing Load Note (Generic, No Invented Per-Item Table) */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
                <Layers className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="text-[var(--text)]">Furnishing Load &amp; Energy Note:</strong> Each
                  furnishing placed in your Serenitea Pot adds Adeptal Energy (higher-rarity furnishings
                  generally grant more energy) while consuming an area&apos;s load budget. Outdoor
                  islands and indoor mansion rooms have separate load limits. Placing complete
                  furnishing sets also provides layout bonuses and companion gifts. Spread furnishings
                  across multiple exterior areas and indoor rooms to reach 20,000 energy without hitting
                  a single zone&apos;s load cap.
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
