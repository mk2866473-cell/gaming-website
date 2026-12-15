/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Coins,
  Crown,
  Layers,
  RotateCcw,
  Skull,
  Sparkles,
} from 'lucide-react';

export type TalentLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface TalentLevelCost {
  level: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  upgradeLabel: string;
  mora: number;
  teachings: number;
  guide: number;
  philosophies: number;
  common: number;
  uncommon: number;
  rare: number;
  weeklyBoss: number;
  crowns: number;
}

export const TALENT_LEVEL_COSTS: TalentLevelCost[] = [
  {
    level: 2,
    upgradeLabel: '1 → 2',
    mora: 12500,
    teachings: 3,
    guide: 0,
    philosophies: 0,
    common: 6,
    uncommon: 0,
    rare: 0,
    weeklyBoss: 0,
    crowns: 0,
  },
  {
    level: 3,
    upgradeLabel: '2 → 3',
    mora: 17500,
    teachings: 0,
    guide: 2,
    philosophies: 0,
    common: 0,
    uncommon: 3,
    rare: 0,
    weeklyBoss: 0,
    crowns: 0,
  },
  {
    level: 4,
    upgradeLabel: '3 → 4',
    mora: 25000,
    teachings: 0,
    guide: 4,
    philosophies: 0,
    common: 0,
    uncommon: 4,
    rare: 0,
    weeklyBoss: 0,
    crowns: 0,
  },
  {
    level: 5,
    upgradeLabel: '4 → 5',
    mora: 30000,
    teachings: 0,
    guide: 6,
    philosophies: 0,
    common: 0,
    uncommon: 6,
    rare: 0,
    weeklyBoss: 0,
    crowns: 0,
  },
  {
    level: 6,
    upgradeLabel: '5 → 6',
    mora: 37500,
    teachings: 0,
    guide: 9,
    philosophies: 0,
    common: 0,
    uncommon: 9,
    rare: 0,
    weeklyBoss: 0,
    crowns: 0,
  },
  {
    level: 7,
    upgradeLabel: '6 → 7',
    mora: 120000,
    teachings: 0,
    guide: 0,
    philosophies: 4,
    common: 0,
    uncommon: 0,
    rare: 4,
    weeklyBoss: 1,
    crowns: 0,
  },
  {
    level: 8,
    upgradeLabel: '7 → 8',
    mora: 260000,
    teachings: 0,
    guide: 0,
    philosophies: 6,
    common: 0,
    uncommon: 0,
    rare: 6,
    weeklyBoss: 1,
    crowns: 0,
  },
  {
    level: 9,
    upgradeLabel: '8 → 9',
    mora: 450000,
    teachings: 0,
    guide: 0,
    philosophies: 12,
    common: 0,
    uncommon: 0,
    rare: 9,
    weeklyBoss: 2,
    crowns: 0,
  },
  {
    level: 10,
    upgradeLabel: '9 → 10',
    mora: 700000,
    teachings: 0,
    guide: 0,
    philosophies: 16,
    common: 0,
    uncommon: 0,
    rare: 12,
    weeklyBoss: 2,
    crowns: 1,
  },
];

export interface GenshinTalentResult {
  validRange: boolean;
  currentLevelUsed: TalentLevel;
  targetLevelUsed: TalentLevel;
  talentCountUsed: 1 | 2 | 3;
  levelsIncluded: TalentLevelCost[];
  upgradesPerTalent: number;
  totalMora: number;
  books: {
    teachings: number;
    guide: number;
    philosophies: number;
    teachingsEquivalent: number;
  };
  materials: {
    common: number;
    uncommon: number;
    rare: number;
  };
  weeklyBossMaterials: number;
  crownsNeeded: number;
}

function clampTalentLevel(val: number): TalentLevel {
  if (!Number.isFinite(val)) return 1;
  const rounded = Math.round(val);
  if (rounded <= 1) return 1;
  if (rounded >= 10) return 10;
  return rounded as TalentLevel;
}

function clampTalentCount(val: number): 1 | 2 | 3 {
  if (!Number.isFinite(val)) return 1;
  const rounded = Math.round(val);
  if (rounded <= 1) return 1;
  if (rounded >= 3) return 3;
  return rounded as 1 | 2 | 3;
}

export function calculateGenshinTalent(
  currentLevel: number,
  targetLevel: number,
  talentCount: number
): GenshinTalentResult {
  const currentLevelUsed = clampTalentLevel(currentLevel);
  const targetLevelUsed = clampTalentLevel(targetLevel);
  const talentCountUsed = clampTalentCount(talentCount);
  const validRange = targetLevelUsed > currentLevelUsed;

  const levelsIncluded = validRange
    ? TALENT_LEVEL_COSTS.filter(
        (row) => row.level > currentLevelUsed && row.level <= targetLevelUsed
      )
    : [];

  let singleMora = 0;
  let singleTeachings = 0;
  let singleGuide = 0;
  let singlePhilosophies = 0;
  let singleCommon = 0;
  let singleUncommon = 0;
  let singleRare = 0;
  let singleWeekly = 0;
  let singleCrowns = 0;

  for (const row of levelsIncluded) {
    singleMora += row.mora;
    singleTeachings += row.teachings;
    singleGuide += row.guide;
    singlePhilosophies += row.philosophies;
    singleCommon += row.common;
    singleUncommon += row.uncommon;
    singleRare += row.rare;
    singleWeekly += row.weeklyBoss;
    singleCrowns += row.crowns;
  }

  const totalMora = singleMora * talentCountUsed;
  const teachings = singleTeachings * talentCountUsed;
  const guide = singleGuide * talentCountUsed;
  const philosophies = singlePhilosophies * talentCountUsed;
  const teachingsEquivalent = teachings + guide * 3 + philosophies * 9;

  return {
    validRange,
    currentLevelUsed,
    targetLevelUsed,
    talentCountUsed,
    levelsIncluded,
    upgradesPerTalent: levelsIncluded.length,
    totalMora,
    books: {
      teachings,
      guide,
      philosophies,
      teachingsEquivalent,
    },
    materials: {
      common: singleCommon * talentCountUsed,
      uncommon: singleUncommon * talentCountUsed,
      rare: singleRare * talentCountUsed,
    },
    weeklyBossMaterials: singleWeekly * talentCountUsed,
    crownsNeeded: singleCrowns * talentCountUsed,
  };
}

function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

const ALL_LEVELS: TalentLevel[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function GenshinTalentCalculator() {
  const [currentLevel, setCurrentLevel] = useState<TalentLevel>(1);
  const [targetLevel, setTargetLevel] = useState<TalentLevel>(10);
  const [talentCount, setTalentCount] = useState<1 | 2 | 3>(3);

  const result = useMemo(
    () => calculateGenshinTalent(currentLevel, targetLevel, talentCount),
    [currentLevel, targetLevel, talentCount]
  );

  const handleReset = () => {
    setCurrentLevel(1);
    setTargetLevel(10);
    setTalentCount(3);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[var(--primary-light)]" />
                Talent Upgrade Plan
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Standard 5★ per-talent upgrade costs (Lv. 1–10).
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

          {/* Number of Talents */}
          <div>
            <span className="block text-sm font-medium text-[var(--text-soft)] mb-2">
              Number of Talents to Upgrade (1–3)
            </span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Number of talents">
              {([
                { count: 1 as const, label: '1 Talent', sub: 'Single skill' },
                { count: 2 as const, label: '2 Talents', sub: 'Skill + Burst' },
                { count: 3 as const, label: '3 Talents', sub: 'Full kit' },
              ]).map((opt) => (
                <button
                  key={opt.count}
                  type="button"
                  onClick={() => setTalentCount(opt.count)}
                  aria-pressed={talentCount === opt.count}
                  className={`rounded-xl border px-2.5 py-2.5 text-left transition-colors min-h-[48px] ${
                    talentCount === opt.count
                      ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[11px] text-[var(--muted)]">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Current Level */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Current Talent Level
              </span>
              <span className="text-xs font-semibold text-[var(--primary-light)]">
                Level {currentLevel}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Current talent level">
              {ALL_LEVELS.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setCurrentLevel(lv)}
                  aria-pressed={currentLevel === lv}
                  className={`rounded-lg border py-2 text-xs font-semibold tabular-nums transition-colors min-h-[38px] ${
                    currentLevel === lv
                      ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>

          {/* Target Level */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Target Talent Level
              </span>
              <span className="text-xs font-semibold text-[var(--accent)]">
                Level {targetLevel}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Target talent level">
              {ALL_LEVELS.map((lv) => {
                const isActive = targetLevel === lv;
                const notHigher = lv <= currentLevel;
                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setTargetLevel(lv)}
                    aria-pressed={isActive}
                    className={`rounded-lg border py-2 text-xs font-semibold tabular-nums transition-colors min-h-[38px] ${
                      isActive && notHigher
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : isActive
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text)]'
                          : notHigher
                            ? 'border-[var(--border)] bg-[var(--bg)]/50 text-[var(--muted)] hover:border-amber-500/40'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    {lv}
                  </button>
                );
              })}
            </div>
          </div>

          {!result.validRange && (
            <div
              role="alert"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-2"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>
                  {currentLevel === 10
                    ? 'Current level is already max Level 10 — 0 upgrades remaining.'
                    : `Target level (${targetLevel}) must be greater than Current level (${currentLevel}).`}
                </span>
              </div>
              {currentLevel < 10 && (
                <button
                  type="button"
                  onClick={() => setTargetLevel(Math.min(10, currentLevel + 1) as TalentLevel)}
                  className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/30 transition-colors"
                >
                  Set Target to Level {Math.min(10, currentLevel + 1)}
                </button>
              )}
            </div>
          )}

          {/* Quick Presets */}
          <div>
            <span className="block text-xs font-medium text-[var(--muted)] mb-1.5">
              Quick Presets
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '1 → 6 (1×)', from: 1 as TalentLevel, to: 6 as TalentLevel, n: 1 as const },
                { label: '1 → 8 (1×)', from: 1 as TalentLevel, to: 8 as TalentLevel, n: 1 as const },
                { label: '1 → 9 (3×)', from: 1 as TalentLevel, to: 9 as TalentLevel, n: 3 as const },
                { label: '1 → 10 (1×)', from: 1 as TalentLevel, to: 10 as TalentLevel, n: 1 as const },
                { label: '1 → 10 (3× Triple Crown)', from: 1 as TalentLevel, to: 10 as TalentLevel, n: 3 as const },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setCurrentLevel(preset.from);
                    setTargetLevel(preset.to);
                    setTalentCount(preset.n);
                  }}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    currentLevel === preset.from &&
                    targetLevel === preset.to &&
                    talentCount === preset.n
                      ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary-light)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Materials Summary */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--accent)]" />
                Materials Needed (Lv. {currentLevel} → Lv. {targetLevel})
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {talentCount} talent{talentCount === 1 ? '' : 's'} × {result.upgradesPerTalent} level upgrade{result.upgradesPerTalent === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {!result.validRange && (
            <div
              role="alert"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>
                  {currentLevel === 10
                    ? 'Current level is already max Level 10 — select a lower starting level to plan upgrades.'
                    : `Target level (${targetLevel}) must be greater than Current level (${currentLevel}).`}
                </span>
              </div>
              {currentLevel < 10 && (
                <button
                  type="button"
                  onClick={() => setTargetLevel(Math.min(10, currentLevel + 1) as TalentLevel)}
                  className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/30 transition-colors"
                >
                  Set Target to Lv. {Math.min(10, currentLevel + 1)}
                </button>
              )}
            </div>
          )}

          {/* Top 3 Highlight Cards: Mora, Weekly Boss, Crowns */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                Total Mora
              </div>
              <div
                data-testid="gi-talent-mora"
                className="mt-1.5 text-2xl font-bold text-[var(--text)] tabular-nums"
              >
                {formatNumber(result.totalMora)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                Talent upgrade fees
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                <Skull className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                Weekly Boss Drops
              </div>
              <div
                data-testid="gi-talent-weekly"
                className="mt-1.5 text-2xl font-bold text-[var(--text)] tabular-nums"
              >
                {formatNumber(result.weeklyBossMaterials)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                Needed from Lv. 7+
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                <Crown className="w-3.5 h-3.5 text-amber-300" />
                Crowns of Insight
              </div>
              <div
                data-testid="gi-talent-crowns"
                className="mt-1.5 text-2xl font-bold text-[var(--text)] tabular-nums"
              >
                {formatNumber(result.crownsNeeded)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                Required at Lv. 10
              </div>
            </div>
          </div>

          {/* Talent Books by Tier */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[var(--primary-light)]" />
                Talent Books by Tier
              </h3>
              <span className="text-xs text-[var(--muted)] tabular-nums">
                Craft value: {formatNumber(result.books.teachingsEquivalent)} Teachings equiv.
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { label: 'Teachings (2★)', count: result.books.teachings },
                { label: 'Guide (3★)', count: result.books.guide },
                { label: 'Philosophies (4★)', count: result.books.philosophies },
              ].map((tier) => (
                <div
                  key={tier.label}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
                >
                  <div className="text-[11px] text-[var(--muted)]">{tier.label}</div>
                  <div className="text-xl font-bold text-[var(--text)] mt-1 tabular-nums">
                    {formatNumber(tier.count)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Enemy Materials by Tier */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Enemy Materials by Tier
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { label: 'Common (1★)', count: result.materials.common },
                { label: 'Uncommon (2★)', count: result.materials.uncommon },
                { label: 'Rare (3★)', count: result.materials.rare },
              ].map((mat) => (
                <div
                  key={mat.label}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
                >
                  <div className="text-[11px] text-[var(--muted)]">{mat.label}</div>
                  <div className="text-xl font-bold text-[var(--text)] mt-1 tabular-nums">
                    {formatNumber(mat.count)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-[var(--muted)] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5">
            <strong className="text-[var(--text-soft)]">Note:</strong> Costs shown use the standard 5★ talent upgrade table. 4★ characters cost slightly less Mora while requiring the same book, enemy material, weekly boss, and Crown counts.
          </p>
        </section>
      </div>

      {/* Per-Level Cost Reference Table (Levels 2–10) */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[var(--text)]">
              Per-Level Talent Cost Breakdown (Single Talent, Lv. 2–10)
            </h3>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Highlighted rows count toward Lv. {currentLevel} → Lv. {targetLevel} (multiplied by{' '}
              {talentCount} talent{talentCount === 1 ? '' : 's'} in your summary above).
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--text-soft)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 rounded-md">
            {result.upgradesPerTalent} of 9 upgrades included
          </span>
        </div>

        {/* Mobile Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:hidden">
          {TALENT_LEVEL_COSTS.map((row) => {
            const included =
              result.validRange &&
              row.level > result.currentLevelUsed &&
              row.level <= result.targetLevelUsed;
            const bookText =
              row.teachings > 0
                ? `${row.teachings} Teachings`
                : row.guide > 0
                  ? `${row.guide} Guide`
                  : `${row.philosophies} Philosophy`;
            const matText =
              row.common > 0
                ? `${row.common} Common`
                : row.uncommon > 0
                  ? `${row.uncommon} Uncommon`
                  : `${row.rare} Rare`;

            return (
              <div
                key={row.level}
                className={`rounded-xl border p-3.5 space-y-2 ${
                  included
                    ? 'border-[var(--primary)]/50 bg-[var(--primary)]/10'
                    : 'border-[var(--border)] bg-[var(--bg)] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    Level {row.level} ({row.upgradeLabel})
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold border ${
                      included
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                    }`}
                  >
                    {included && <CheckCircle2 className="w-3 h-3" />}
                    {included ? 'Included' : row.level <= currentLevel ? 'Done' : 'Skipped'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                  <div className="text-[var(--muted)]">
                    Mora:{' '}
                    <span className="text-[var(--text)] font-medium tabular-nums">
                      {formatNumber(row.mora)}
                    </span>
                  </div>
                  <div className="text-[var(--muted)]">
                    Books: <span className="text-[var(--text)] font-medium">{bookText}</span>
                  </div>
                  <div className="text-[var(--muted)]">
                    Enemy: <span className="text-[var(--text)] font-medium">{matText}</span>
                  </div>
                  <div className="text-[var(--muted)]">
                    Weekly:{' '}
                    <span className="text-[var(--text)] font-medium tabular-nums">
                      {row.weeklyBoss}
                    </span>
                    {row.crowns > 0 && (
                      <>
                        {' '}
                        · Crown:{' '}
                        <span className="text-amber-300 font-semibold">{row.crowns}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 pr-3 font-medium">Level</th>
                <th className="py-2 pr-3 font-medium">Mora</th>
                <th className="py-2 pr-3 font-medium">Talent Books</th>
                <th className="py-2 pr-3 font-medium">Enemy Materials</th>
                <th className="py-2 pr-3 font-medium">Weekly Boss</th>
                <th className="py-2 font-medium">Crown</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {TALENT_LEVEL_COSTS.map((row) => {
                const included =
                  result.validRange &&
                  row.level > result.currentLevelUsed &&
                  row.level <= result.targetLevelUsed;
                const bookText =
                  row.teachings > 0
                    ? `${row.teachings} Teachings`
                    : row.guide > 0
                      ? `${row.guide} Guide`
                      : `${row.philosophies} Philosophy`;
                const matText =
                  row.common > 0
                    ? `${row.common} Common`
                    : row.uncommon > 0
                      ? `${row.uncommon} Uncommon`
                      : `${row.rare} Rare`;

                return (
                  <tr
                    key={row.level}
                    className={
                      included
                        ? 'bg-[var(--primary)]/10 text-[var(--text)] font-medium'
                        : 'text-[var(--muted)]'
                    }
                  >
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold border ${
                          included
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
                        }`}
                      >
                        {included && <CheckCircle2 className="w-3 h-3" />}
                        {included ? 'Included' : row.level <= currentLevel ? 'Done' : 'Skipped'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                      Lv. {row.level} ({row.upgradeLabel})
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                      {formatNumber(row.mora)}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">{bookText}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">{matText}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                      {row.weeklyBoss}
                    </td>
                    <td className="py-2.5 whitespace-nowrap tabular-nums">
                      {row.crowns > 0 ? (
                        <span className="text-amber-300 font-semibold">{row.crowns}</span>
                      ) : (
                        0
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border)] bg-[var(--bg)] font-semibold text-[var(--text)]">
                <td className="py-2.5 pr-3 whitespace-nowrap">Total ({talentCount}×)</td>
                <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                  Lv. {currentLevel} → {targetLevel}
                </td>
                <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                  {formatNumber(result.totalMora)}
                </td>
                <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                  {result.books.teachings}T / {result.books.guide}G / {result.books.philosophies}P
                </td>
                <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                  {result.materials.common}C / {result.materials.uncommon}U / {result.materials.rare}R
                </td>
                <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                  {formatNumber(result.weeklyBossMaterials)}
                </td>
                <td className="py-2.5 whitespace-nowrap tabular-nums text-amber-300">
                  {formatNumber(result.crownsNeeded)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
