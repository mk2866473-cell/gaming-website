/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Clock,
  Coins,
  Gem,
  Hammer,
  HelpCircle,
  Info,
  Layers,
  RotateCcw,
  Sparkles,
  Swords,
  TrendingUp,
} from 'lucide-react';

export type WeaponRarity = 3 | 4 | 5;

export interface MilestoneBracket {
  fromLevel: number;
  toLevel: number;
  ascensionLevel: number; // level at which ascension occurs (20, 40, 50, 60, 70, 80)
  xp3Star: number;
  xp4Star: number;
  xp5Star: number;
  moraAscension3Star: number;
  moraAscension4Star: number;
  moraAscension5Star: number;
}

export const MILESTONE_BRACKETS: MilestoneBracket[] = [
  {
    fromLevel: 1,
    toLevel: 20,
    ascensionLevel: 20,
    xp3Star: 11100,
    xp4Star: 23050,
    xp5Star: 34550,
    moraAscension3Star: 5000,
    moraAscension4Star: 5000,
    moraAscension5Star: 10000,
  },
  {
    fromLevel: 20,
    toLevel: 40,
    ascensionLevel: 40,
    xp3Star: 30100,
    xp4Star: 62500,
    xp5Star: 93700,
    moraAscension3Star: 10000,
    moraAscension4Star: 15000,
    moraAscension5Star: 20000,
  },
  {
    fromLevel: 40,
    toLevel: 50,
    ascensionLevel: 50,
    xp3Star: 26700,
    xp4Star: 55450,
    xp5Star: 83100,
    moraAscension3Star: 15000,
    moraAscension4Star: 20000,
    moraAscension5Star: 30000,
  },
  {
    fromLevel: 50,
    toLevel: 60,
    ascensionLevel: 60,
    xp3Star: 39400,
    xp4Star: 81700,
    xp5Star: 122400,
    moraAscension3Star: 20000,
    moraAscension4Star: 30000,
    moraAscension5Star: 45000,
  },
  {
    fromLevel: 60,
    toLevel: 70,
    ascensionLevel: 70,
    xp3Star: 52400,
    xp4Star: 108800,
    xp5Star: 163100,
    moraAscension3Star: 20000,
    moraAscension4Star: 35000,
    moraAscension5Star: 55000,
  },
  {
    fromLevel: 70,
    toLevel: 80,
    ascensionLevel: 80,
    xp3Star: 64800,
    xp4Star: 134500,
    xp5Star: 201450,
    moraAscension3Star: 20000,
    moraAscension4Star: 45000,
    moraAscension5Star: 65000,
  },
  {
    fromLevel: 80,
    toLevel: 90,
    ascensionLevel: 90, // max cap, no further ascension
    xp3Star: 66765,
    xp4Star: 138700,
    xp5Star: 207875,
    moraAscension3Star: 0,
    moraAscension4Star: 0,
    moraAscension5Star: 0,
  },
];

export const TOTAL_APPROX_XP: Record<WeaponRarity, number> = {
  3: 291265,
  4: 604700,
  5: 906175,
};

export const TOTAL_APPROX_ASCENSION_MORA: Record<WeaponRarity, number> = {
  3: 90000,
  4: 150000,
  5: 225000,
};

export interface WeaponEnhancementInput {
  rarity: WeaponRarity;
  currentLevel: number;
  targetLevel: number;
  ownedMysticOres: number;
  ownedFineOres: number;
}

export interface WeaponEnhancementResult {
  valid: boolean;
  error?: string;
  rarityUsed: WeaponRarity;
  currentLevelUsed: number;
  targetLevelUsed: number;
  ownedMysticOresUsed: number;
  ownedFineOresUsed: number;
  ownedOreXpTotal: number;
  rawEstimatedXpNeeded: number;
  netEstimatedXpNeeded: number;
  mysticOresNeededSolo: number;
  mysticOresProvidedXp: number;
  mysticOresOverflowXp: number;
  fineOresNeededSolo: number;
  fineOresProvidedXp: number;
  fineOresOverflowXp: number;
  optimalMysticCount: number;
  optimalFineCount: number;
  optimalTotalProvidedXp: number;
  optimalOverflowXp: number;
  enhancementMoraApprox: number;
  ascensionMoraApprox: number;
  totalMoraApprox: number;
  ascensionsPassedCount: number;
  blacksmithForgingDays: number;
  estimatedDomainDaysRange: string;
}

// Compute cumulative XP at an arbitrary level (1 to 90) using the milestone bracket curve
function getCumulativeXp(level: number, rarity: WeaponRarity): number {
  if (level <= 1) return 0;
  if (level >= 90) return TOTAL_APPROX_XP[rarity];

  let cumulative = 0;
  for (const bracket of MILESTONE_BRACKETS) {
    const bracketXp =
      rarity === 3
        ? bracket.xp3Star
        : rarity === 4
        ? bracket.xp4Star
        : bracket.xp5Star;

    if (level >= bracket.toLevel) {
      cumulative += bracketXp;
    } else if (level > bracket.fromLevel) {
      // Linear interpolation within bracket
      const fraction = (level - bracket.fromLevel) / (bracket.toLevel - bracket.fromLevel);
      cumulative += bracketXp * fraction;
      break;
    } else {
      break;
    }
  }

  return cumulative;
}

export function calculateWeaponEnhancement(
  input: WeaponEnhancementInput
): WeaponEnhancementResult {
  const { rarity, currentLevel, targetLevel, ownedMysticOres, ownedFineOres } = input;

  const invalid = (error: string): WeaponEnhancementResult => ({
    valid: false,
    error,
    rarityUsed: rarity,
    currentLevelUsed: currentLevel,
    targetLevelUsed: targetLevel,
    ownedMysticOresUsed: 0,
    ownedFineOresUsed: 0,
    ownedOreXpTotal: 0,
    rawEstimatedXpNeeded: 0,
    netEstimatedXpNeeded: 0,
    mysticOresNeededSolo: 0,
    mysticOresProvidedXp: 0,
    mysticOresOverflowXp: 0,
    fineOresNeededSolo: 0,
    fineOresProvidedXp: 0,
    fineOresOverflowXp: 0,
    optimalMysticCount: 0,
    optimalFineCount: 0,
    optimalTotalProvidedXp: 0,
    optimalOverflowXp: 0,
    enhancementMoraApprox: 0,
    ascensionMoraApprox: 0,
    totalMoraApprox: 0,
    ascensionsPassedCount: 0,
    blacksmithForgingDays: 0,
    estimatedDomainDaysRange: '—',
  });

  if (![3, 4, 5].includes(rarity)) {
    return invalid('Weapon rarity must be 3-star, 4-star, or 5-star.');
  }
  if (!Number.isFinite(currentLevel) || currentLevel < 1 || currentLevel > 89) {
    return invalid('Current weapon level must be between 1 and 89 (levels 1–90).');
  }
  if (!Number.isFinite(targetLevel) || targetLevel < 2 || targetLevel > 90) {
    return invalid('Target weapon level must be between 2 and 90 (levels 1–90).');
  }
  if (targetLevel <= currentLevel) {
    return invalid('Target level must be strictly greater than current level.');
  }
  if (!Number.isFinite(ownedMysticOres) || ownedMysticOres < 0) {
    return invalid('Owned Mystic Ores must be 0 or greater.');
  }
  if (!Number.isFinite(ownedFineOres) || ownedFineOres < 0) {
    return invalid('Owned Fine Ores must be 0 or greater.');
  }

  // Calculate estimated XP needed between currentLevel and targetLevel
  const currentCumXp = getCumulativeXp(currentLevel, rarity);
  const targetCumXp = getCumulativeXp(targetLevel, rarity);
  const rawEstimatedXpNeeded = Math.max(0, Math.round(targetCumXp - currentCumXp));

  // Ore XP: Mystic (purple) = 10,000 XP, Fine (blue) = 2,000 XP
  const ownedOreXpTotal = ownedMysticOres * 10000 + ownedFineOres * 2000;
  const netEstimatedXpNeeded = Math.max(0, rawEstimatedXpNeeded - ownedOreXpTotal);

  // Pure Mystic Ores Plan (10,000 XP each)
  const mysticOresNeededSolo = Math.ceil(netEstimatedXpNeeded / 10000);
  const mysticOresProvidedXp = mysticOresNeededSolo * 10000;
  const mysticOresOverflowXp = Math.max(0, mysticOresProvidedXp - netEstimatedXpNeeded);

  // Pure Fine Ores Plan (2,000 XP each)
  const fineOresNeededSolo = Math.ceil(netEstimatedXpNeeded / 2000);
  const fineOresProvidedXp = fineOresNeededSolo * 2000;
  const fineOresOverflowXp = Math.max(0, fineOresProvidedXp - netEstimatedXpNeeded);

  // Optimal Mixed Ores Plan
  const optimalMysticCount = Math.floor(netEstimatedXpNeeded / 10000);
  const remainderXp = netEstimatedXpNeeded % 10000;
  const optimalFineCount = Math.ceil(remainderXp / 2000);
  const optimalTotalProvidedXp = optimalMysticCount * 10000 + optimalFineCount * 2000;
  const optimalOverflowXp = Math.max(0, optimalTotalProvidedXp - netEstimatedXpNeeded);

  // Mora cost:
  // Enhancement Mora = total XP infused ÷ 10
  // For 5★ 1→90: 906,175 ÷ 10 = 90,617.5 ≈ 90,618 Mora
  const enhancementMoraApprox = Math.round(rawEstimatedXpNeeded / 10);

  // Ascension Mora: sum across ascensions crossed (levels 20, 40, 50, 60, 70, 80)
  // An ascension is crossed if currentLevel <= milestone and targetLevel > milestone
  let ascensionMoraApprox = 0;
  let ascensionsPassedCount = 0;

  for (const bracket of MILESTONE_BRACKETS) {
    if (bracket.ascensionLevel < 90) {
      if (currentLevel <= bracket.ascensionLevel && targetLevel > bracket.ascensionLevel) {
        ascensionsPassedCount += 1;
        const ascensionMora =
          rarity === 3
            ? bracket.moraAscension3Star
            : rarity === 4
            ? bracket.moraAscension4Star
            : bracket.moraAscension5Star;
        ascensionMoraApprox += ascensionMora;
      }
    }
  }

  const totalMoraApprox = enhancementMoraApprox + ascensionMoraApprox;

  // Daily Blacksmith ore forging: 30 Mystic Ores / day = 300,000 XP
  const blacksmithForgingDays =
    mysticOresNeededSolo > 0 ? Number((mysticOresNeededSolo / 30).toFixed(1)) : 0;

  // Domain farming days estimate (rough guidance only):
  // At WL8 domain IV (~20 resin/run):
  // 5★ full 1->90 takes ~3–4 domain farming days (~500–600 resin)
  // 4★ full 1->90 takes ~2–3 domain farming days (~360–480 resin)
  // 3★ full 1->90 takes ~1–2 domain farming days (~200–320 resin)
  let estimatedDomainDaysRange = '1–2 days';
  const bracketFraction =
    TOTAL_APPROX_XP[rarity] > 0 ? rawEstimatedXpNeeded / TOTAL_APPROX_XP[rarity] : 1;

  if (rarity === 5) {
    if (bracketFraction > 0.7) estimatedDomainDaysRange = '~3–4 days';
    else if (bracketFraction > 0.4) estimatedDomainDaysRange = '~2–3 days';
    else estimatedDomainDaysRange = '~1–2 days';
  } else if (rarity === 4) {
    if (bracketFraction > 0.7) estimatedDomainDaysRange = '~2–3 days';
    else if (bracketFraction > 0.4) estimatedDomainDaysRange = '~1–2 days';
    else estimatedDomainDaysRange = '~1 day';
  } else {
    estimatedDomainDaysRange = bracketFraction > 0.5 ? '~1–2 days' : '<1 day';
  }

  return {
    valid: true,
    rarityUsed: rarity,
    currentLevelUsed: currentLevel,
    targetLevelUsed: targetLevel,
    ownedMysticOresUsed: ownedMysticOres,
    ownedFineOresUsed: ownedFineOres,
    ownedOreXpTotal,
    rawEstimatedXpNeeded,
    netEstimatedXpNeeded,
    mysticOresNeededSolo,
    mysticOresProvidedXp,
    mysticOresOverflowXp,
    fineOresNeededSolo,
    fineOresProvidedXp,
    fineOresOverflowXp,
    optimalMysticCount,
    optimalFineCount,
    optimalTotalProvidedXp,
    optimalOverflowXp,
    enhancementMoraApprox,
    ascensionMoraApprox,
    totalMoraApprox,
    ascensionsPassedCount,
    blacksmithForgingDays,
    estimatedDomainDaysRange,
  };
}

function parseNum(raw: string, defaultVal: number): number {
  const trimmed = raw.trim();
  if (trimmed === '') return defaultVal;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : defaultVal;
}

export default function GenshinWeaponEnhancementCalculator() {
  const [rarity, setRarity] = useState<WeaponRarity>(5);
  const [currentLevelText, setCurrentLevelText] = useState<string>('1');
  const [targetLevelText, setTargetLevelText] = useState<string>('90');
  const [ownedMysticText, setOwnedMysticText] = useState<string>('0');
  const [ownedFineText, setOwnedFineText] = useState<string>('0');

  const currentLevel = parseNum(currentLevelText, 1);
  const targetLevel = parseNum(targetLevelText, 90);
  const ownedMystic = parseNum(ownedMysticText, 0);
  const ownedFine = parseNum(ownedFineText, 0);

  const result = useMemo(
    () =>
      calculateWeaponEnhancement({
        rarity,
        currentLevel,
        targetLevel,
        ownedMysticOres: ownedMystic,
        ownedFineOres: ownedFine,
      }),
    [rarity, currentLevel, targetLevel, ownedMystic, ownedFine]
  );

  const handleReset = () => {
    setRarity(5);
    setCurrentLevelText('1');
    setTargetLevelText('90');
    setOwnedMysticText('0');
    setOwnedFineText('0');
  };

  const setTargetPreset = (level: number) => {
    setTargetLevelText(String(level));
    if (currentLevel >= level) {
      setCurrentLevelText(String(Math.max(1, level - 10)));
    }
  };

  const rarityColor =
    rarity === 5
      ? 'border-amber-500/50 text-amber-300'
      : rarity === 4
      ? 'border-purple-500/50 text-purple-300'
      : 'border-sky-500/50 text-sky-300';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Controls & Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Hammer className="w-5 h-5 text-[var(--primary-light)]" />
                Weapon Enhancement Planner
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Calculate estimated Mystic Ores, XP, and Mora for levels 1–90.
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

          {/* Rarity Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Weapon Rarity
            </span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Weapon Rarity">
              {([5, 4, 3] as WeaponRarity[]).map((r) => {
                const isSelected = rarity === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRarity(r)}
                    className={`rounded-xl border p-3 text-center transition-all min-h-[56px] ${
                      isSelected
                        ? r === 5
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-1 ring-amber-400'
                          : r === 4
                          ? 'border-purple-400 bg-purple-500/20 text-purple-200 ring-1 ring-purple-400'
                          : 'border-sky-400 bg-sky-500/20 text-sky-200 ring-1 ring-sky-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    <div className="text-sm font-bold">{r}★ Weapon</div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5">
                      ~{TOTAL_APPROX_XP[r].toLocaleString()} XP
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Level Ranges: Current & Target (Levels 1-90) */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text)]">
                Level Range (1–90)
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                {result.valid ? `Lv. ${result.currentLevelUsed} → Lv. ${result.targetLevelUsed}` : 'Invalid'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="gi-weapon-cur-level"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Current Level (1–89)
                </label>
                <input
                  id="gi-weapon-cur-level"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={89}
                  step={1}
                  value={currentLevelText}
                  onChange={(e) => setCurrentLevelText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                />
                {Number.isFinite(currentLevel) && (currentLevel < 1 || currentLevel > 89) && (
                  <p className="text-[11px] text-rose-400 mt-1">Current level must be between 1 and 89.</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gi-weapon-target-level"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Target Level (2–90)
                </label>
                <input
                  id="gi-weapon-target-level"
                  type="number"
                  inputMode="numeric"
                  min={2}
                  max={90}
                  step={1}
                  value={targetLevelText}
                  onChange={(e) => setTargetLevelText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                />
                {Number.isFinite(targetLevel) && (targetLevel < 2 || targetLevel > 90) && (
                  <p className="text-[11px] text-rose-400 mt-1">Target level must be between 2 and 90.</p>
                )}
              </div>
            </div>

            {/* Target Presets */}
            <div className="space-y-1.5">
              <span className="block text-[11px] font-medium text-[var(--muted)]">
                Quick Target Presets:
              </span>
              <div className="grid grid-cols-6 gap-1.5">
                {[40, 50, 60, 70, 80, 90].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setTargetPreset(lvl)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold tabular-nums transition-colors min-h-[36px] ${
                      targetLevel === lvl
                        ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    Lv.{lvl}
                  </button>
                ))}
              </div>
            </div>

            {targetLevel <= currentLevel && (
              <p className="text-xs text-rose-400 font-medium">
                Target level must be strictly greater than current level.
              </p>
            )}
          </div>

          {/* Owned Ores (Inventory) */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
                <Gem className="w-4 h-4 text-purple-400" />
                Ores Already Owned
              </span>
              <span className="text-[11px] text-[var(--muted)]">Deducted from required ores</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="gi-owned-mystic"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Mystic Ores (10,000 XP)
                </label>
                <input
                  id="gi-owned-mystic"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={ownedMysticText}
                  onChange={(e) => setOwnedMysticText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                  placeholder="0"
                />
              </div>

              <div>
                <label
                  htmlFor="gi-owned-fine"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Fine Ores (2,000 XP)
                </label>
                <input
                  id="gi-owned-fine"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={ownedFineText}
                  onChange={(e) => setOwnedFineText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                  placeholder="0"
                />
              </div>
            </div>

            {result.valid && result.ownedOreXpTotal > 0 && (
              <div className="text-xs text-[var(--text-soft)] font-mono tabular-nums pt-1 border-t border-[var(--border)]">
                Owned Ore Value: ~{result.ownedOreXpTotal.toLocaleString()} XP
              </div>
            )}
          </div>

          {/* Published XP & Ascension Benchmark Reference */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3.5 space-y-2 text-xs">
            <div className="font-semibold text-[var(--text)] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[var(--primary-light)]" />
              Published 1→90 Benchmark by Rarity (Approximate)
            </div>
            <div className="space-y-1 text-[var(--text-soft)] font-mono tabular-nums leading-relaxed">
              <div className="flex justify-between">
                <span>5★ Weapon:</span>
                <span>~906,175 XP · ~225,000 Ascension Mora</span>
              </div>
              <div className="flex justify-between">
                <span>4★ Weapon:</span>
                <span>~604,700 XP · ~150,000 Ascension Mora</span>
              </div>
              <div className="flex justify-between">
                <span>3★ Weapon:</span>
                <span>~291,265 XP · ~90,000 Ascension Mora</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Output Cards & Breakdown Table */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--accent)]" />
                Enhancement &amp; Ascension Requirements
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {rarity}★ Weapon · Lv. {result.currentLevelUsed} → Lv. {result.targetLevelUsed} (Estimated)
              </p>
            </div>
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${rarityColor}`}
            >
              {rarity}★ Weapon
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
                {/* XP Still Needed */}
                <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4">
                  <div className="text-xs text-[var(--text-soft)]">XP Still Needed (Approx.)</div>
                  <div
                    data-testid="gi-weapon-xp-needed"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    ~{result.netEstimatedXpNeeded.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    {result.ownedOreXpTotal > 0
                      ? `~${result.rawEstimatedXpNeeded.toLocaleString()} total − ~${result.ownedOreXpTotal.toLocaleString()} owned`
                      : `Total bracket estimate`}
                  </div>
                </div>

                {/* Mystic Ores Needed */}
                <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-4">
                  <div className="text-xs text-purple-200">Mystic Ores (10,000 XP)</div>
                  <div
                    data-testid="gi-weapon-mystic-needed"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-purple-100 tabular-nums"
                  >
                    ~{result.mysticOresNeededSolo.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-purple-300/80 mt-1 tabular-nums">
                    Provides {result.mysticOresProvidedXp.toLocaleString()} XP
                  </div>
                </div>

                {/* Total Mora Needed */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <div className="text-xs text-amber-200">Total Mora (Approx.)</div>
                  <div
                    data-testid="gi-weapon-mora-needed"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-100 tabular-nums"
                  >
                    ~{result.totalMoraApprox.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-amber-300/80 mt-1 tabular-nums">
                    ≈ {result.enhancementMoraApprox.toLocaleString()} enh. + {result.ascensionMoraApprox.toLocaleString()} asc.
                  </div>
                </div>
              </div>

              {/* Detailed Ore & Mora Breakdown */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <Coins className="w-4 h-4 text-amber-400" />
                  Ore &amp; Mora Breakdown Details
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Ore Options Breakdown */}
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2">
                    <div className="font-semibold text-purple-300 flex items-center gap-1.5">
                      <Gem className="w-3.5 h-3.5" />
                      Ore Infusion Options
                    </div>
                    <div className="space-y-1.5 text-[var(--text-soft)]">
                      <div className="flex justify-between items-baseline font-mono tabular-nums">
                        <span>Pure Mystic Ores:</span>
                        <strong className="text-[var(--text)]">
                          {result.mysticOresNeededSolo} ores ({result.mysticOresProvidedXp.toLocaleString()} XP)
                        </strong>
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        Overflow buffer: +{result.mysticOresOverflowXp.toLocaleString()} XP
                      </div>

                      <div className="flex justify-between items-baseline font-mono tabular-nums pt-1 border-t border-[var(--border)]">
                        <span>Pure Fine Ores:</span>
                        <strong className="text-[var(--text)]">
                          {result.fineOresNeededSolo} ores ({result.fineOresProvidedXp.toLocaleString()} XP)
                        </strong>
                      </div>

                      <div className="flex justify-between items-baseline font-mono tabular-nums pt-1 border-t border-[var(--border)]">
                        <span>Optimized Mix:</span>
                        <strong className="text-[var(--primary-light)]">
                          {result.optimalMysticCount} Mystic + {result.optimalFineCount} Fine
                        </strong>
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        Provides {result.optimalTotalProvidedXp.toLocaleString()} XP (only +{result.optimalOverflowXp.toLocaleString()} XP overflow)
                      </div>
                    </div>
                  </div>

                  {/* Mora Breakdown */}
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2">
                    <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5" />
                      Mora Cost Breakdown
                    </div>
                    <div className="space-y-1.5 text-[var(--text-soft)] font-mono tabular-nums">
                      <div className="flex justify-between items-baseline">
                        <span>Enhancement Mora (XP ÷ 10):</span>
                        <strong className="text-[var(--text)]">
                          ≈ {result.enhancementMoraApprox.toLocaleString()} Mora
                        </strong>
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span>Ascension Mora ({result.ascensionsPassedCount} phases):</span>
                        <strong className="text-[var(--text)]">
                          ≈ {result.ascensionMoraApprox.toLocaleString()} Mora
                        </strong>
                      </div>
                      <div className="pt-1.5 border-t border-[var(--border)] flex justify-between font-bold text-amber-300 text-sm">
                        <span className="font-sans">Total Mora:</span>
                        <span>≈ {result.totalMoraApprox.toLocaleString()} Mora</span>
                      </div>
                      <div className="text-[11px] text-[var(--muted)] font-sans mt-1">
                        Enhancement fee is 1 Mora per 10 weapon XP infused.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Domain Farming & Blacksmith Rough Guidance Note */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Calendar className="w-4 h-4 text-[var(--primary-light)]" />
                    Domain Farming Days &amp; Blacksmith Time (Rough Guidance)
                  </div>
                  <span className="text-[11px] text-amber-300 font-medium">
                    Estimated guidance only
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1">
                    <div className="font-semibold text-[var(--text)] flex items-center gap-1.5">
                      <Swords className="w-3.5 h-3.5 text-rose-400" />
                      Weapon Material Domain Farming
                    </div>
                    <div className="text-base font-bold font-mono text-[var(--primary-light)] tabular-nums">
                      {result.estimatedDomainDaysRange}
                    </div>
                    <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                      Rough guidance only: Weapon ascension materials rotate on specific days (Mon/Thu, Tue/Fri, Wed/Sat, all open Sun). Drop rates vary with RNG and crafting refunds.
                    </p>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1">
                    <div className="font-semibold text-[var(--text)] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-purple-400" />
                      Blacksmith Daily Forging Limit
                    </div>
                    <div className="text-base font-bold font-mono text-purple-300 tabular-nums">
                      ~{result.blacksmithForgingDays} forging days
                    </div>
                    <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                      Rough guidance only: Forging Mystic Ores is capped at 30 ores per day (300,000 XP) across all blacksmiths.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] text-[var(--text-soft)] flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <strong className="text-amber-200">Domain farming days note:</strong> Domain farming days estimate only as rough guidance. Actual farming speed depends on world level, Condensed Resin usage, daily resin budget, and specific weekday domain rotations.
                  </div>
                </div>
              </div>

              {/* Level Milestone Progression Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Layers className="w-4 h-4 text-[var(--primary-light)]" />
                    Milestone Level Progression Table (1–90)
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    Highlighted brackets are within your Lv. {result.currentLevelUsed} → {result.targetLevelUsed} selection
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Level Bracket</th>
                        <th className="py-2.5 px-3 font-semibold">Approx. XP</th>
                        <th className="py-2.5 px-3 font-semibold">Mystic Ores</th>
                        <th className="py-2.5 px-3 font-semibold">Enhancement Mora</th>
                        <th className="py-2.5 px-3 font-semibold">Ascension Mora</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      {MILESTONE_BRACKETS.map((bracket) => {
                        const bracketXp =
                          rarity === 3
                            ? bracket.xp3Star
                            : rarity === 4
                            ? bracket.xp4Star
                            : bracket.xp5Star;
                        const bracketAscMora =
                          rarity === 3
                            ? bracket.moraAscension3Star
                            : rarity === 4
                            ? bracket.moraAscension4Star
                            : bracket.moraAscension5Star;

                        // Check if this bracket overlaps with [currentLevel, targetLevel]
                        const isOverlapping =
                          targetLevel > bracket.fromLevel && currentLevel < bracket.toLevel;

                        return (
                          <tr
                            key={bracket.fromLevel}
                            className={`transition-colors ${
                              isOverlapping
                                ? 'bg-[var(--primary)]/15 font-semibold text-[var(--text)]'
                                : 'text-[var(--text-soft)] hover:bg-[var(--surface)] opacity-70'
                            }`}
                          >
                            <td className="py-2 px-3 flex items-center gap-1.5">
                              <span>
                                Lv. {bracket.fromLevel} → {bracket.toLevel}
                              </span>
                              {isOverlapping && (
                                <span className="rounded bg-[var(--primary)]/30 text-[var(--primary-light)] text-[10px] px-1.5 py-0.5 font-sans font-bold">
                                  Included
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3">~{bracketXp.toLocaleString()}</td>
                            <td className="py-2 px-3 text-purple-300">
                              ~{Math.ceil(bracketXp / 10000)}
                            </td>
                            <td className="py-2 px-3">~{Math.round(bracketXp / 10).toLocaleString()}</td>
                            <td className="py-2 px-3 text-amber-300">
                              {bracketAscMora > 0 ? `~${bracketAscMora.toLocaleString()}` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                      {/* Summary row */}
                      <tr className="border-t-2 border-[var(--border)] bg-[var(--surface)] font-bold text-[var(--text)]">
                        <td className="py-2.5 px-3 font-sans">Full 1 → 90 Total</td>
                        <td className="py-2.5 px-3">~{TOTAL_APPROX_XP[rarity].toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-purple-300">
                          ~{Math.ceil(TOTAL_APPROX_XP[rarity] / 10000)}
                        </td>
                        <td className="py-2.5 px-3">
                          ~{Math.round(TOTAL_APPROX_XP[rarity] / 10).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-amber-300">
                          ~{TOTAL_APPROX_ASCENSION_MORA[rarity].toLocaleString()}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mandatory Estimate Disclaimer */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
                <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="text-[var(--text)]">Approximate Estimates:</strong> All
                  XP requirements and Mora costs are calculated using standard published curve
                  approximations. In-game XP values between partial level bars can vary slightly by a
                  few points per level; treat all numbers as close planning estimates rather than exact
                  single-XP guarantees.
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
