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
export type SoulTier = 'Small' | 'Medium' | 'Large' | 'Giant';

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
    description: '+3% Max Health per rank (up to +60% at Rank 20)',
  },
  {
    id: 'attack',
    name: 'Attack',
    iconName: 'Swords',
    description: '+3% Attack power per rank (up to +60% at Rank 20)',
  },
  {
    id: 'defense',
    name: 'Defense',
    iconName: 'Shield',
    description: '+3% Defense per rank (up to +60% at Rank 20)',
  },
  {
    id: 'work_speed',
    name: 'Work Speed',
    iconName: 'Wrench',
    description: '+3% Base Work Speed per rank (up to +60% at Rank 20)',
  },
];

// Current Pal Soul costs per rank upgrade (1..20):
// Ranks 1–4:   1, 2, 3, 4 Small  = 10 Small
// Ranks 5–7:   1, 2, 3 Medium    = 6 Medium
// Ranks 8–10:  1, 2, 3 Large     = 6 Large
// Ranks 11–20: 1,1,2,2,3,3,4,4,5,5 Giant = 30 Giant
export const PAL_SOUL_COSTS_PER_LEVEL: Array<{
  level: number;
  soulTier: SoulTier;
  cost: number;
}> = [
  { level: 1, soulTier: 'Small', cost: 1 },
  { level: 2, soulTier: 'Small', cost: 2 },
  { level: 3, soulTier: 'Small', cost: 3 },
  { level: 4, soulTier: 'Small', cost: 4 },
  { level: 5, soulTier: 'Medium', cost: 1 },
  { level: 6, soulTier: 'Medium', cost: 2 },
  { level: 7, soulTier: 'Medium', cost: 3 },
  { level: 8, soulTier: 'Large', cost: 1 },
  { level: 9, soulTier: 'Large', cost: 2 },
  { level: 10, soulTier: 'Large', cost: 3 },
  { level: 11, soulTier: 'Giant', cost: 1 },
  { level: 12, soulTier: 'Giant', cost: 1 },
  { level: 13, soulTier: 'Giant', cost: 2 },
  { level: 14, soulTier: 'Giant', cost: 2 },
  { level: 15, soulTier: 'Giant', cost: 3 },
  { level: 16, soulTier: 'Giant', cost: 3 },
  { level: 17, soulTier: 'Giant', cost: 4 },
  { level: 18, soulTier: 'Giant', cost: 4 },
  { level: 19, soulTier: 'Giant', cost: 5 },
  { level: 20, soulTier: 'Giant', cost: 5 },
];

export const MAX_SOUL_RANK = 20;
export const BONUS_PER_RANK = 3;

export interface SoulStatueInput {
  stat: PalStatType;
  currentLevel: number;
  targetLevel: number;
  smallSoulsOwned: number;
  mediumSoulsOwned: number;
  largeSoulsOwned: number;
  giantSoulsOwned: number;
}

export interface LevelCostBreakdown {
  level: number;
  soulTier: SoulTier;
  cost: number;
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
  smallNeeded: number;
  mediumNeeded: number;
  largeNeeded: number;
  giantNeeded: number;
  totalSoulsNeeded: number;
  smallShortfall: number;
  mediumShortfall: number;
  largeShortfall: number;
  giantShortfall: number;
  totalShortfallCount: number;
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
    giantSoulsOwned,
  } = input;

  const statInfo =
    PAL_STAT_OPTIONS.find((s) => s.id === stat) ?? PAL_STAT_OPTIONS[1];

  const makeInvalid = (error: string): SoulStatueResult => ({
    valid: false,
    error,
    statInfo,
    currentLevel: 0,
    targetLevel: MAX_SOUL_RANK,
    levelsToUpgrade: 0,
    currentBonusPercent: 0,
    targetBonusPercent: 0,
    bonusPercentGained: 0,
    smallNeeded: 0,
    mediumNeeded: 0,
    largeNeeded: 0,
    giantNeeded: 0,
    totalSoulsNeeded: 0,
    smallShortfall: 0,
    mediumShortfall: 0,
    largeShortfall: 0,
    giantShortfall: 0,
    totalShortfallCount: 0,
    hasEnoughSouls: false,
    levelBreakdown: [],
  });

  if (
    !Number.isFinite(currentLevel) ||
    !Number.isInteger(currentLevel) ||
    currentLevel < 0 ||
    currentLevel > MAX_SOUL_RANK
  ) {
    return makeInvalid(`Current rank must be a whole number between 0 and ${MAX_SOUL_RANK}.`);
  }

  if (
    !Number.isFinite(targetLevel) ||
    !Number.isInteger(targetLevel) ||
    targetLevel < 0 ||
    targetLevel > MAX_SOUL_RANK
  ) {
    return makeInvalid(`Target rank must be a whole number between 0 and ${MAX_SOUL_RANK}.`);
  }

  if (targetLevel < currentLevel) {
    return {
      ...makeInvalid('Target rank must be greater than or equal to current rank.'),
      currentLevel,
      targetLevel,
      currentBonusPercent: currentLevel * BONUS_PER_RANK,
      targetBonusPercent: targetLevel * BONUS_PER_RANK,
    };
  }

  const sOwned = Math.max(0, Math.round(Number.isFinite(smallSoulsOwned) ? smallSoulsOwned : 0));
  const mOwned = Math.max(0, Math.round(Number.isFinite(mediumSoulsOwned) ? mediumSoulsOwned : 0));
  const lOwned = Math.max(0, Math.round(Number.isFinite(largeSoulsOwned) ? largeSoulsOwned : 0));
  const gOwned = Math.max(0, Math.round(Number.isFinite(giantSoulsOwned) ? giantSoulsOwned : 0));

  let smallNeeded = 0;
  let mediumNeeded = 0;
  let largeNeeded = 0;
  let giantNeeded = 0;
  const levelBreakdown: LevelCostBreakdown[] = [];

  for (const item of PAL_SOUL_COSTS_PER_LEVEL) {
    const inRange = item.level > currentLevel && item.level <= targetLevel;
    if (inRange) {
      if (item.soulTier === 'Small') smallNeeded += item.cost;
      else if (item.soulTier === 'Medium') mediumNeeded += item.cost;
      else if (item.soulTier === 'Large') largeNeeded += item.cost;
      else if (item.soulTier === 'Giant') giantNeeded += item.cost;
    }
    levelBreakdown.push({
      level: item.level,
      soulTier: item.soulTier,
      cost: item.cost,
      bonusPercent: item.level * BONUS_PER_RANK,
      inRange,
    });
  }

  const smallShortfall = Math.max(0, smallNeeded - sOwned);
  const mediumShortfall = Math.max(0, mediumNeeded - mOwned);
  const largeShortfall = Math.max(0, largeNeeded - lOwned);
  const giantShortfall = Math.max(0, giantNeeded - gOwned);
  const totalShortfallCount =
    smallShortfall + mediumShortfall + largeShortfall + giantShortfall;

  const hasEnoughSouls =
    smallShortfall === 0 &&
    mediumShortfall === 0 &&
    largeShortfall === 0 &&
    giantShortfall === 0;

  const currentBonusPercent = currentLevel * BONUS_PER_RANK;
  const targetBonusPercent = targetLevel * BONUS_PER_RANK;

  return {
    valid: true,
    statInfo,
    currentLevel,
    targetLevel,
    levelsToUpgrade: targetLevel - currentLevel,
    currentBonusPercent,
    targetBonusPercent,
    bonusPercentGained: targetBonusPercent - currentBonusPercent,
    smallNeeded,
    mediumNeeded,
    largeNeeded,
    giantNeeded,
    totalSoulsNeeded: smallNeeded + mediumNeeded + largeNeeded + giantNeeded,
    smallShortfall,
    mediumShortfall,
    largeShortfall,
    giantShortfall,
    totalShortfallCount,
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
  const [targetText, setTargetText] = useState<string>('20');
  const [smallText, setSmallText] = useState<string>('0');
  const [mediumText, setMediumText] = useState<string>('0');
  const [largeText, setLargeText] = useState<string>('0');
  const [giantText, setGiantText] = useState<string>('0');

  const currentLevel = parseStrictInt(currentText, 0);
  const targetLevel = parseStrictInt(targetText, MAX_SOUL_RANK);
  const smallSouls = Math.max(0, parseStrictInt(smallText, 0));
  const mediumSouls = Math.max(0, parseStrictInt(mediumText, 0));
  const largeSouls = Math.max(0, parseStrictInt(largeText, 0));
  const giantSouls = Math.max(0, parseStrictInt(giantText, 0));

  const isCurrentValid =
    Number.isInteger(currentLevel) && currentLevel >= 0 && currentLevel <= MAX_SOUL_RANK;
  const isTargetValid =
    Number.isInteger(targetLevel) && targetLevel >= 0 && targetLevel <= MAX_SOUL_RANK;
  const isRangeValid = isCurrentValid && isTargetValid && targetLevel >= currentLevel;

  const validationError = useMemo(() => {
    if (!isCurrentValid) return `Current rank must be a whole number between 0 and ${MAX_SOUL_RANK}.`;
    if (!isTargetValid) return `Target rank must be a whole number between 0 and ${MAX_SOUL_RANK}.`;
    if (targetLevel < currentLevel) return 'Target rank cannot be lower than current rank.';
    return null;
  }, [isCurrentValid, isTargetValid, currentLevel, targetLevel]);

  const result = useMemo(
    () =>
      calculateSoulStatue({
        stat,
        currentLevel: isCurrentValid ? currentLevel : 0,
        targetLevel: isTargetValid ? targetLevel : MAX_SOUL_RANK,
        smallSoulsOwned: smallSouls,
        mediumSoulsOwned: mediumSouls,
        largeSoulsOwned: largeSouls,
        giantSoulsOwned: giantSouls,
      }),
    [stat, isCurrentValid, isTargetValid, currentLevel, targetLevel, smallSouls, mediumSouls, largeSouls, giantSouls]
  );

  const handleReset = () => {
    setStat('attack');
    setCurrentText('0');
    setTargetText('20');
    setSmallText('0');
    setMediumText('0');
    setLargeText('0');
    setGiantText('0');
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

  const getTierBadgeClass = (tier: SoulTier) => {
    switch (tier) {
      case 'Small':
        return 'bg-slate-500/20 text-slate-200 border-slate-400/30';
      case 'Medium':
        return 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30';
      case 'Large':
        return 'bg-sky-500/20 text-sky-200 border-sky-400/30';
      case 'Giant':
        return 'bg-purple-500/20 text-purple-200 border-purple-400/40';
    }
  };

  const rankOptions = Array.from({ length: MAX_SOUL_RANK + 1 }, (_, i) => i);

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 flex items-start gap-2.5">
        <Award className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <span>
          <strong>Statue of Power Pal Enhancement (20 Ranks):</strong> Upgrading a
          Pal&apos;s Max HP, Attack, Defense, or Work Speed grants{' '}
          <strong>+3% per rank</strong> up to Rank 20 (<strong>+60% max</strong> per
          stat). Maxing one stat from 0 &rarr; 20 costs{' '}
          <strong>10 Small + 6 Medium + 6 Large + 30 Giant Pal Souls</strong>.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left Column: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400" />
                Stat &amp; Rank Selection
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Choose the stat to enhance and your current/target rank (0–20).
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
                      <div className="text-[10px] text-[var(--muted)]">+3%/rank (+60% max)</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rank Range Inputs */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {/* Current Rank */}
              <div className="space-y-1.5">
                <label
                  htmlFor="pal-current-level"
                  className="block text-xs font-semibold text-[var(--text)]"
                >
                  Current Rank (0–20)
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
                    {rankOptions.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        Rank {lvl} (+{lvl * BONUS_PER_RANK}%)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Target Rank */}
              <div className="space-y-1.5">
                <label
                  htmlFor="pal-target-level"
                  className="block text-xs font-semibold text-[var(--text)]"
                >
                  Target Rank (0–20)
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    id="pal-target-level"
                    value={isTargetValid ? targetLevel : MAX_SOUL_RANK}
                    onChange={(e) => setTargetText(e.target.value)}
                    className="field w-full min-h-[42px] text-sm font-mono"
                  >
                    {rankOptions.map((lvl) => (
                      <option key={lvl} value={lvl} disabled={isCurrentValid && lvl < currentLevel}>
                        Rank {lvl} (+{lvl * BONUS_PER_RANK}%)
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

            {/* Quick Rank Presets */}
            <div className="space-y-1 pt-1">
              <span className="block text-[11px] text-[var(--muted)]">Rank Presets</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentText('0');
                    setTargetText('20');
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-mono min-h-[38px] transition-all ${
                    currentLevel === 0 && targetLevel === 20
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/50'
                  }`}
                >
                  0 &rarr; 20 (+60%)
                </button>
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
                    setCurrentText('10');
                    setTargetText('20');
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-mono min-h-[38px] transition-all ${
                    currentLevel === 10 && targetLevel === 20
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/50'
                  }`}
                >
                  10 &rarr; 20 (+30%)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentText('0');
                    setTargetText('4');
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-mono min-h-[38px] transition-all ${
                    currentLevel === 0 && targetLevel === 4
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/50'
                  }`}
                >
                  0 &rarr; 4 (+12%)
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
                {smallSouls}S / {mediumSouls}M / {largeSouls}L / {giantSouls}G
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label
                  htmlFor="pal-small-souls"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Small (R1–4)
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
                  Medium (R5–7)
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
                  Large (R8–10)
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

              <div>
                <label
                  htmlFor="pal-giant-souls"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Giant (R11–20)
                </label>
                <input
                  id="pal-giant-souls"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={giantText}
                  onChange={(e) => setGiantText(e.target.value)}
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
                    setGiantText('0');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[11px] text-[var(--text-soft)] hover:border-amber-400/50 min-h-[36px]"
                >
                  Clear (0 Souls)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSmallText('10');
                    setMediumText('6');
                    setLargeText('6');
                    setGiantText('0');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[11px] font-mono text-amber-200 hover:border-amber-400/50 min-h-[36px]"
                >
                  Rank 10 (10/6/6/0)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSmallText('10');
                    setMediumText('6');
                    setLargeText('6');
                    setGiantText('30');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[11px] font-mono text-emerald-200 hover:border-amber-400/50 min-h-[36px]"
                >
                  Rank 20 (10/6/6/30)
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
              Exact Pal Souls needed to upgrade {result.statInfo.name} from Rank{' '}
              {result.currentLevel} to Rank {result.targetLevel}.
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
                {/* Total Souls Needed */}
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-1">
                  <div className="text-xs font-medium text-amber-200/80">
                    Total Pal Souls Needed
                  </div>
                  <div
                    data-testid="pal-souls-needed"
                    className="text-2xl sm:text-3xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    {result.totalSoulsNeeded}
                  </div>
                  <div className="text-[11px] font-mono text-amber-200/80">
                    {result.smallNeeded}S &bull; {result.mediumNeeded}M &bull; {result.largeNeeded}L &bull; {result.giantNeeded}G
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
                    +{result.currentBonusPercent}% &rarr; +{result.targetBonusPercent}% {result.statInfo.name}
                  </div>
                </div>

                {/* Inventory Status */}
                <div
                  className={`rounded-xl border p-4 space-y-1 ${
                    result.hasEnoughSouls
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-rose-500/40 bg-rose-500/10'
                  }`}
                >
                  <div className="text-xs font-medium text-[var(--text-soft)]">
                    {result.hasEnoughSouls ? 'Inventory Ready' : 'Missing Souls'}
                  </div>
                  <div
                    data-testid="pal-soul-shortfall"
                    className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                      result.hasEnoughSouls ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {result.hasEnoughSouls
                      ? 'Ready'
                      : `-${result.totalShortfallCount}`}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] font-mono">
                    {result.hasEnoughSouls
                      ? 'All tiers covered!'
                      : `Need ${result.smallShortfall}S ${result.mediumShortfall}M ${result.largeShortfall}L ${result.giantShortfall}G`}
                  </div>
                </div>
              </div>

              {/* Per-Tier Cost Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Small Souls', needed: result.smallNeeded, owned: smallSouls, missing: result.smallShortfall, color: 'text-slate-200' },
                  { label: 'Medium Souls', needed: result.mediumNeeded, owned: mediumSouls, missing: result.mediumShortfall, color: 'text-emerald-300' },
                  { label: 'Large Souls', needed: result.largeNeeded, owned: largeSouls, missing: result.largeShortfall, color: 'text-sky-300' },
                  { label: 'Giant Souls', needed: result.giantNeeded, owned: giantSouls, missing: result.giantShortfall, color: 'text-purple-300' },
                ].map((tier) => (
                  <div key={tier.label} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">{tier.label}</div>
                    <div className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${tier.color}`}>
                      {tier.needed} <span className="text-[11px] font-normal text-[var(--muted)]">req.</span>
                    </div>
                    <div className="text-[10px] font-mono mt-0.5">
                      {tier.missing === 0 ? (
                        <span className="text-emerald-400">Owned: {tier.owned} (OK)</span>
                      ) : (
                        <span className="text-rose-400">Short -{tier.missing}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Rank by Rank Cost Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Per-Rank Pal Soul Cost Table (Ranks 1–20)
                  </h3>
                  <span className="text-[11px] text-[var(--muted)]">
                    Target range highlighted
                  </span>
                </div>

                <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border)] text-[11px] text-[var(--muted)]">
                        <th className="py-2 pr-3 font-medium">Rank</th>
                        <th className="py-2 px-2 font-medium">Stat Bonus</th>
                        <th className="py-2 px-2 font-medium">Soul Tier</th>
                        <th className="py-2 px-2 font-medium text-right">Cost</th>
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
                              Rank {row.level - 1} &rarr; {row.level}
                            </td>
                            <td className="py-2 px-2 whitespace-nowrap font-mono">
                              +{row.bonusPercent}%
                            </td>
                            <td className="py-2 px-2 whitespace-nowrap">
                              <span className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-mono ${getTierBadgeClass(row.soulTier)}`}>
                                {row.soulTier}
                              </span>
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums">
                              {row.cost}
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
                  <span>Per stat (0 &rarr; 20): 10 Small + 6 Medium + 6 Large + 30 Giant</span>
                  <span className="font-semibold text-amber-300">
                    +60% Max Stat Bonus
                  </span>
                </div>
              </div>

              {/* All 4 Stats Note */}
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs text-emerald-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Full Pal Maxing (All 4 Stats to Rank 20):</strong> Enhancing HP,
                  Attack, Defense, and Work Speed all to Rank 20 (+60% each) requires{' '}
                  <strong className="font-mono text-emerald-300">40 Small, 24 Medium, 24 Large, and 120 Giant</strong>{' '}
                  Pal Souls in total.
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
                  up to <strong>Rank 15</strong> (+0.5 Capture Power per rank, +7.5 max) using green
                  Lifmunk Effigies collected around the map. This capture power bonus is{' '}
                  <strong>completely separate</strong> from Pal Soul enhancements: Pal Souls only
                  strengthen individual Pals, while Lifmunk Effigies permanently raise your character&apos;s
                  Capture Power.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
