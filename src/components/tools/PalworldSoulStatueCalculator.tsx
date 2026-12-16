/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Heart,
  Info,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Wrench,
  Zap,
} from 'lucide-react';

export type PalStatType = 'hp' | 'attack' | 'defense' | 'work_speed';

export interface PalStatOption {
  id: PalStatType;
  name: string;
  iconName: string;
  description: string;
}

export const PAL_STAT_OPTIONS: PalStatOption[] = [
  {
    id: 'hp',
    name: 'Max HP',
    iconName: 'Heart',
    description: '+3% Max Health per level (up to +30% at Lv 10)',
  },
  {
    id: 'attack',
    name: 'Attack',
    iconName: 'Swords',
    description: '+3% Attack power per level (up to +30% at Lv 10)',
  },
  {
    id: 'defense',
    name: 'Defense',
    iconName: 'Shield',
    description: '+3% Defense per level (up to +30% at Lv 10)',
  },
  {
    id: 'work_speed',
    name: 'Work Speed',
    iconName: 'Wrench',
    description: '+3% Base Work Speed per level (up to +30% at Lv 10)',
  },
];

// Standard Small Pal Soul costs per level upgrade (1..10)
export const PAL_SOUL_COSTS_PER_LEVEL: Array<{ level: number; cost: number }> = [
  { level: 1, cost: 1 },
  { level: 2, cost: 2 },
  { level: 3, cost: 3 },
  { level: 4, cost: 5 },
  { level: 5, cost: 7 },
  { level: 6, cost: 10 },
  { level: 7, cost: 14 },
  { level: 8, cost: 18 },
  { level: 9, cost: 23 },
  { level: 10, cost: 30 },
];

export const MEDIUM_SOUL_VALUE = 10;
export const LARGE_SOUL_VALUE = 100;

export interface SoulStatueInput {
  stat: PalStatType;
  currentLevel: number;
  targetLevel: number;
  smallSoulsOwned: number;
  mediumSoulsOwned: number;
  largeSoulsOwned: number;
}

export interface LevelCostBreakdown {
  level: number;
  cost: number;
  cumulativeCost: number;
  bonusPercent: number;
  inRange: boolean;
}

export interface SoulStatueResult {
  valid: boolean;
  error?: string;
  statInfo: PalStatOption;
  currentLevel: number;
  targetLevel: number;
  levelsToUpgrade: number;
  currentBonusPercent: number;
  targetBonusPercent: number;
  bonusPercentGained: number;
  smallSoulsNeeded: number;
  totalSmallSoulsOwned: number;
  shortfall: number;
  surplus: number;
  hasEnoughSouls: boolean;
  levelBreakdown: LevelCostBreakdown[];
}

export function calculateSoulStatue(input: SoulStatueInput): SoulStatueResult {
  const {
    stat,
    currentLevel,
    targetLevel,
    smallSoulsOwned,
    mediumSoulsOwned,
    largeSoulsOwned,
  } = input;

  const statInfo =
    PAL_STAT_OPTIONS.find((s) => s.id === stat) ?? PAL_STAT_OPTIONS[1];

  if (
    !Number.isFinite(currentLevel) ||
    !Number.isInteger(currentLevel) ||
    currentLevel < 0 ||
    currentLevel > 10
  ) {
    return {
      valid: false,
      error: 'Current level must be a whole number between 0 and 10.',
      statInfo,
      currentLevel: 0,
      targetLevel: 10,
      levelsToUpgrade: 0,
      currentBonusPercent: 0,
      targetBonusPercent: 0,
      bonusPercentGained: 0,
      smallSoulsNeeded: 0,
      totalSmallSoulsOwned: 0,
      shortfall: 0,
      surplus: 0,
      hasEnoughSouls: false,
      levelBreakdown: [],
    };
  }

  if (
    !Number.isFinite(targetLevel) ||
    !Number.isInteger(targetLevel) ||
    targetLevel < 0 ||
    targetLevel > 10
  ) {
    return {
      valid: false,
      error: 'Target level must be a whole number between 0 and 10.',
      statInfo,
      currentLevel,
      targetLevel: 10,
      levelsToUpgrade: 0,
      currentBonusPercent: 0,
      targetBonusPercent: 0,
      bonusPercentGained: 0,
      smallSoulsNeeded: 0,
      totalSmallSoulsOwned: 0,
      shortfall: 0,
      surplus: 0,
      hasEnoughSouls: false,
      levelBreakdown: [],
    };
  }

  if (targetLevel < currentLevel) {
    return {
      valid: false,
      error: 'Target level must be greater than or equal to current level.',
      statInfo,
      currentLevel,
      targetLevel,
      levelsToUpgrade: 0,
      currentBonusPercent: currentLevel * 3,
      targetBonusPercent: targetLevel * 3,
      bonusPercentGained: 0,
      smallSoulsNeeded: 0,
      totalSmallSoulsOwned: 0,
      shortfall: 0,
      surplus: 0,
      hasEnoughSouls: false,
      levelBreakdown: [],
    };
  }

  const sOwned = Math.max(0, Math.round(Number.isFinite(smallSoulsOwned) ? smallSoulsOwned : 0));
  const mOwned = Math.max(0, Math.round(Number.isFinite(mediumSoulsOwned) ? mediumSoulsOwned : 0));
  const lOwned = Math.max(0, Math.round(Number.isFinite(largeSoulsOwned) ? largeSoulsOwned : 0));

  const totalSmallSoulsOwned =
    sOwned + mOwned * MEDIUM_SOUL_VALUE + lOwned * LARGE_SOUL_VALUE;

  let smallSoulsNeeded = 0;
  let cumCost = 0;
  const levelBreakdown: LevelCostBreakdown[] = [];

  for (const item of PAL_SOUL_COSTS_PER_LEVEL) {
    cumCost += item.cost;
    const inRange = item.level > currentLevel && item.level <= targetLevel;
    if (inRange) {
      smallSoulsNeeded += item.cost;
    }
    levelBreakdown.push({
      level: item.level,
      cost: item.cost,
      cumulativeCost: cumCost,
      bonusPercent: item.level * 3,
      inRange,
    });
  }

  const currentBonusPercent = currentLevel * 3;
  const targetBonusPercent = targetLevel * 3;
  const bonusPercentGained = targetBonusPercent - currentBonusPercent;
  const levelsToUpgrade = targetLevel - currentLevel;

  const shortfall = Math.max(0, smallSoulsNeeded - totalSmallSoulsOwned);
  const surplus = Math.max(0, totalSmallSoulsOwned - smallSoulsNeeded);
  const hasEnoughSouls = totalSmallSoulsOwned >= smallSoulsNeeded;

  return {
    valid: true,
    statInfo,
    currentLevel,
    targetLevel,
    levelsToUpgrade,
    currentBonusPercent,
    targetBonusPercent,
    bonusPercentGained,
    smallSoulsNeeded,
    totalSmallSoulsOwned,
    shortfall,
    surplus,
    hasEnoughSouls,
    levelBreakdown,
  };
}

function parseStrictInt(raw: string, fallback: number = 0): number {
  const trimmed = raw.trim();
  if (trimmed === '') return fallback;
  const n = Number(trimmed);
  return Number.isFinite(n) ? Math.round(n) : fallback;
}

export default function PalworldSoulStatueCalculator() {
  const [stat, setStat] = useState<PalStatType>('attack');
  const [currentText, setCurrentText] = useState<string>('0');
  const [targetText, setTargetText] = useState<string>('10');
  const [smallText, setSmallText] = useState<string>('0');
  const [mediumText, setMediumText] = useState<string>('0');
  const [largeText, setLargeText] = useState<string>('0');

  const currentLevel = parseStrictInt(currentText, 0);
  const targetLevel = parseStrictInt(targetText, 10);
  const smallSouls = Math.max(0, parseStrictInt(smallText, 0));
  const mediumSouls = Math.max(0, parseStrictInt(mediumText, 0));
  const largeSouls = Math.max(0, parseStrictInt(largeText, 0));

  const isCurrentValid =
    Number.isInteger(currentLevel) && currentLevel >= 0 && currentLevel <= 10;
  const isTargetValid =
    Number.isInteger(targetLevel) && targetLevel >= 0 && targetLevel <= 10;
  const isRangeValid = isCurrentValid && isTargetValid && targetLevel >= currentLevel;

  const validationError = useMemo(() => {
    if (!isCurrentValid) return 'Current level must be a whole number between 0 and 10.';
    if (!isTargetValid) return 'Target level must be a whole number between 0 and 10.';
    if (targetLevel < currentLevel) return 'Target level cannot be lower than current level.';
    return null;
  }, [isCurrentValid, isTargetValid, currentLevel, targetLevel]);

  const result = useMemo(
    () =>
      calculateSoulStatue({
        stat,
        currentLevel: isCurrentValid ? currentLevel : 0,
        targetLevel: isTargetValid ? targetLevel : 10,
        smallSoulsOwned: smallSouls,
        mediumSoulsOwned: mediumSouls,
        largeSoulsOwned: largeSouls,
      }),
    [stat, isCurrentValid, isTargetValid, currentLevel, targetLevel, smallSouls, mediumSouls, largeSouls]
  );

  const handleReset = () => {
    setStat('attack');
    setCurrentText('0');
    setTargetText('10');
    setSmallText('0');
    setMediumText('0');
    setLargeText('0');
  };

  const getStatIcon = (id: PalStatType) => {
    switch (id) {
      case 'hp':
        return <Heart className="w-4 h-4 text-rose-400" />;
      case 'attack':
        return <Swords className="w-4 h-4 text-amber-400" />;
      case 'defense':
        return <Shield className="w-4 h-4 text-sky-400" />;
      case 'work_speed':
        return <Wrench className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 flex items-start gap-2.5">
        <Award className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <span>
          <strong>Statue of Power Pal Enhancement:</strong> Upgrading a Pal&apos;s
          Max HP, Attack, Defense, or Work Speed grants <strong>+3% per level</strong> up
          to Level 10 (<strong>+30% max</strong>). Soul costs are calculated in
          Small Pal Soul equivalents (1 Medium = 10 Small, 1 Large = 100 Small).
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left Column: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400" />
                Stat &amp; Level Selection
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Choose the stat to enhance and your current/target level (0–10).
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-amber-400/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Stat Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Pal Stat to Enhance
            </span>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Stat selector">
              {PAL_STAT_OPTIONS.map((opt) => {
                const active = stat === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStat(opt.id)}
                    className={`rounded-xl border p-3 text-left transition-all min-h-[58px] flex items-center gap-2.5 ${
                      active
                        ? 'border-amber-400 bg-amber-500/15 text-amber-100 ring-1 ring-amber-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    <span className="shrink-0">{getStatIcon(opt.id)}</span>
                    <div>
                      <div className="text-xs font-bold">{opt.name}</div>
                      <div className="text-[10px] text-[var(--muted)]">+3%/lvl</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Level Range Inputs */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {/* Current Level */}
              <div className="space-y-1.5">
                <label
                  htmlFor="pal-current-level"
                  className="block text-xs font-semibold text-[var(--text)]"
                >
                  Current Level (0–10)
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    id="pal-current-level"
                    value={isCurrentValid ? currentLevel : 0}
                    onChange={(e) => {
                      const next = e.target.value;
                      setCurrentText(next);
                      if (Number(next) > targetLevel) {
                        setTargetText(next);
                      }
                    }}
                    className="field w-full min-h-[42px] text-sm font-mono"
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => (
                      <option key={lvl} value={lvl}>
                        Level {lvl} (+{lvl * 3}%)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Target Level */}
              <div className="space-y-1.5">
                <label
                  htmlFor="pal-target-level"
                  className="block text-xs font-semibold text-[var(--text)]"
                >
                  Target Level (0–10)
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    id="pal-target-level"
                    value={isTargetValid ? targetLevel : 10}
                    onChange={(e) => setTargetText(e.target.value)}
                    className="field w-full min-h-[42px] text-sm font-mono"
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => (
                      <option key={lvl} value={lvl} disabled={isCurrentValid && lvl < currentLevel}>
                        Level {lvl} (+{lvl * 3}%)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {validationError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-200 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Quick Level Presets */}
            <div className="space-y-1 pt-1">
              <span className="block text-[11px] text-[var(--muted)]">Level Presets</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentText('0');
                    setTargetText('10');
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-mono min-h-[38px] transition-all ${
                    currentLevel === 0 && targetLevel === 10
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/50'
                  }`}
                >
                  0 &rarr; 10 (+30%)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentText('0');
                    setTargetText('5');
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-mono min-h-[38px] transition-all ${
                    currentLevel === 0 && targetLevel === 5
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/50'
                  }`}
                >
                  0 &rarr; 5 (+15%)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentText('5');
                    setTargetText('10');
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-mono min-h-[38px] transition-all ${
                    currentLevel === 5 && targetLevel === 10
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/50'
                  }`}
                >
                  5 &rarr; 10 (+15%)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentText('0');
                    setTargetText('3');
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-mono min-h-[38px] transition-all ${
                    currentLevel === 0 && targetLevel === 3
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/50'
                  }`}
                >
                  0 &rarr; 3 (+9%)
                </button>
              </div>
            </div>
          </div>

          {/* Souls Owned Inputs */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text)]">
                Pal Souls Currently Owned
              </span>
              <span className="text-[11px] font-mono text-amber-300 font-semibold">
                Total: {result.totalSmallSoulsOwned} small eq.
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label
                  htmlFor="pal-small-souls"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Small (1x)
                </label>
                <input
                  id="pal-small-souls"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={smallText}
                  onChange={(e) => setSmallText(e.target.value)}
                  className="field w-full min-h-[42px] text-center font-mono text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="pal-med-souls"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Medium (10x)
                </label>
                <input
                  id="pal-med-souls"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={mediumText}
                  onChange={(e) => setMediumText(e.target.value)}
                  className="field w-full min-h-[42px] text-center font-mono text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="pal-large-souls"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Large (100x)
                </label>
                <input
                  id="pal-large-souls"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={largeText}
                  onChange={(e) => setLargeText(e.target.value)}
                  className="field w-full min-h-[42px] text-center font-mono text-sm tabular-nums"
                />
              </div>
            </div>

            {/* Quick Inventory Presets */}
            <div className="space-y-1 pt-1">
              <span className="block text-[11px] text-[var(--muted)]">Soul Inventory Presets</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSmallText('0');
                    setMediumText('0');
                    setLargeText('0');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[11px] text-[var(--text-soft)] hover:border-amber-400/50 min-h-[36px]"
                >
                  Clear (0 Souls)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSmallText('0');
                    setMediumText('1');
                    setLargeText('1');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[11px] font-mono text-amber-200 hover:border-amber-400/50 min-h-[36px]"
                >
                  1L + 1M (110 eq.)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSmallText('113');
                    setMediumText('0');
                    setLargeText('0');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[11px] font-mono text-emerald-200 hover:border-amber-400/50 min-h-[36px]"
                >
                  113 Small (Full Max)
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Outputs, Cost Breakdown & Lifmunk Note */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Statue of Power Enhancement Results
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Cost in Pal Souls to upgrade {result.statInfo.name} from Level{' '}
              {result.currentLevel} to Level {result.targetLevel}.
            </p>
          </div>

          {!result.valid || !isRangeValid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{validationError || result.error}</span>
            </div>
          ) : (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Souls Needed */}
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-1">
                  <div className="text-xs font-medium text-amber-200/80">
                    Small Souls Needed
                  </div>
                  <div
                    data-testid="pal-souls-needed"
                    className="text-2xl sm:text-3xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    {result.smallSoulsNeeded}
                  </div>
                  <div className="text-[11px] text-amber-200/70">
                    Standard small-soul equivalent
                  </div>
                </div>

                {/* Stat Bonus Gained */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-1">
                  <div className="text-xs font-medium text-[var(--text-soft)]">
                    Stat Bonus Gained
                  </div>
                  <div
                    data-testid="pal-stat-bonus"
                    className="text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums"
                  >
                    +{result.bonusPercentGained}%
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">
                    {result.currentBonusPercent}% &rarr; {result.targetBonusPercent}% {result.statInfo.name}
                  </div>
                </div>

                {/* Shortfall or Surplus */}
                <div
                  className={`rounded-xl border p-4 space-y-1 ${
                    result.hasEnoughSouls
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-rose-500/40 bg-rose-500/10'
                  }`}
                >
                  <div className="text-xs font-medium text-[var(--text-soft)]">
                    {result.hasEnoughSouls ? 'Surplus Souls' : 'Shortfall Needed'}
                  </div>
                  <div
                    data-testid="pal-soul-shortfall"
                    className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                      result.hasEnoughSouls ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {result.hasEnoughSouls
                      ? `+${result.surplus}`
                      : `-${result.shortfall}`}
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">
                    {result.hasEnoughSouls
                      ? 'Ready to enhance at statue!'
                      : `${result.shortfall} more small-soul eq. needed`}
                  </div>
                </div>
              </div>

              {/* Conversion Equivalence Callout */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs text-[var(--text-soft)] flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Soul Conversion Rates:</strong> 1 Medium = 10 Small &bull; 1 Large = 100 Small
                </span>
                <span className="font-mono text-amber-300 font-semibold">
                  You own: {result.totalSmallSoulsOwned} small eq. ({smallSouls}S + {mediumSouls}M + {largeSouls}L)
                </span>
              </div>

              {/* Level by Level Cost Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Per-Level Pal Soul Cost Table (Standard Values 1–10)
                  </h3>
                  <span className="text-[11px] text-[var(--muted)]">
                    Target range highlighted
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border)] text-[11px] text-[var(--muted)]">
                        <th className="py-2 pr-3 font-medium">Level</th>
                        <th className="py-2 px-2 font-medium">Stat Bonus</th>
                        <th className="py-2 px-2 font-medium text-right">Cost (Small)</th>
                        <th className="py-2 px-2 font-medium text-right">Cumulative</th>
                        <th className="py-2 pl-3 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/60">
                      {result.levelBreakdown.map((row) => {
                        const isCompleted = row.level <= currentLevel;
                        const isUpcoming = row.inRange;
                        return (
                          <tr
                            key={row.level}
                            className={`transition-colors ${
                              isUpcoming
                                ? 'bg-amber-500/15 text-amber-100 font-semibold'
                                : isCompleted
                                  ? 'text-[var(--muted)] bg-[var(--surface-raised)]/30'
                                  : 'text-[var(--text-soft)] opacity-70'
                            }`}
                          >
                            <td className="py-2 pr-3 font-mono whitespace-nowrap">
                              Lv {row.level - 1} &rarr; Lv {row.level}
                            </td>
                            <td className="py-2 px-2 whitespace-nowrap">
                              +{row.bonusPercent}%
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums">
                              {row.cost}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums">
                              {row.cumulativeCost}
                            </td>
                            <td className="py-2 pl-3 text-right whitespace-nowrap">
                              {isCompleted ? (
                                <span className="inline-block rounded px-1.5 py-0.5 text-[10px] font-mono text-[var(--muted)] bg-[var(--surface)] border border-[var(--border)]">
                                  Current
                                </span>
                              ) : isUpcoming ? (
                                <span className="inline-block rounded px-1.5 py-0.5 text-[10px] font-mono text-amber-200 bg-amber-500/20 border border-amber-400/40">
                                  Upgrade
                                </span>
                              ) : (
                                <span className="inline-block rounded px-1.5 py-0.5 text-[10px] font-mono text-[var(--muted)]">
                                  Future
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="text-[11px] text-[var(--muted)] pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]">
                  <span>Standard values: 1, 2, 3, 5, 7, 10, 14, 18, 23, 30</span>
                  <span className="font-semibold text-amber-300">
                    Full 0 &rarr; 10 = 113 small souls (+30%)
                  </span>
                </div>
              </div>

              {/* All 4 Stats Note */}
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs text-emerald-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Full Pal Maxing (All 4 Stats):</strong> Enhancing HP,
                  Attack, Defense, and Work Speed all to Level 10 requires{' '}
                  <strong className="font-mono text-emerald-300">452</strong> Small
                  Pal Soul equivalents in total (113 per stat).
                </span>
              </div>

              {/* Lifmunk Effigy Note (Separate Info) */}
              <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-4 space-y-1.5 text-xs text-sky-100">
                <div className="flex items-center gap-2 font-semibold text-sky-200">
                  <Info className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Lifmunk Effigy Note — Player Capture Power</span>
                </div>
                <p className="text-[11px] text-sky-100/90 leading-relaxed">
                  The Statue of Power also allows upgrading the <em>player&apos;s personal capture power</em>{' '}
                  (up to Rank 10, requiring 173 total green Lifmunk Effigies collected around the map).
                  This capture power bonus is <strong>completely separate</strong> from Pal Soul enhancements:
                  Pal Souls only strengthen individual Pals, while Lifmunk Effigies permanently raise your
                  character&apos;s Pal Sphere capture success rate.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
