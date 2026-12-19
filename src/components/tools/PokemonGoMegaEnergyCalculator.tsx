/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Flame,
  Footprints,
  Info,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';

export type MegaLevel = 0 | 1 | 2 | 3;

export interface MegaSpeciesExample {
  cost: number;
  name: string;
  examples: string;
}

export const MEGA_COST_PRESETS: MegaSpeciesExample[] = [
  {
    cost: 100,
    name: '100 Energy',
    examples: 'Beedrill, Pidgeot',
  },
  {
    cost: 200,
    name: '200 Energy (Standard)',
    examples: 'Charizard, Gengar, Blastoise, Venusaur, Aggron',
  },
  {
    cost: 300,
    name: '300 Energy (High Tier)',
    examples: 'Latios, Latias, Salamence',
  },
  {
    cost: 400,
    name: '400 Energy (Legendary/Primal)',
    examples: 'Rayquaza, Kyogre (Primal), Groudon (Primal)',
  },
];

export interface MegaLevelInfo {
  level: MegaLevel;
  name: string;
  costRatio: number; // fraction of first-mega cost
  cooldownDays: number;
  evolutionsToUnlock: number;
  perks: string;
}

export const MEGA_LEVEL_DETAILS: Record<MegaLevel, MegaLevelInfo> = {
  0: {
    level: 0,
    name: 'Level 0 (Locked)',
    costRatio: 1.0,
    cooldownDays: 0,
    evolutionsToUnlock: 0,
    perks: 'Has not yet Mega Evolved. Full initial energy cost required.',
  },
  1: {
    level: 1,
    name: 'Level 1 (Base)',
    costRatio: 0.2, // 40 energy for 200 base
    cooldownDays: 7,
    evolutionsToUnlock: 1,
    perks: '7-day free cooldown. +1 Catch Candy for matching types, +50 XP bonus.',
  },
  2: {
    level: 2,
    name: 'Level 2 (High)',
    costRatio: 0.1, // 20 energy for 200 base
    cooldownDays: 5,
    evolutionsToUnlock: 7,
    perks: '5-day free cooldown. +1 Catch Candy, +10% Candy XL chance, +50 XP bonus.',
  },
  3: {
    level: 3,
    name: 'Level 3 (Max)',
    costRatio: 0.05, // 10 energy for 200 base
    cooldownDays: 3,
    evolutionsToUnlock: 30,
    perks: '3-day free cooldown. +2 Catch Candy, +25% Candy XL chance, +100 XP bonus.',
  },
};

export interface MegaEnergyInput {
  firstMegaCost: number;
  currentEnergy: number;
  megaLevel: MegaLevel;
  targetMegaEvolutions: number;
}

export interface MegaEnergyResult {
  valid: boolean;
  error?: string;
  firstMegaCostUsed: number;
  currentEnergyUsed: number;
  megaLevelUsed: MegaLevel;
  targetMegaEvolutionsUsed: number;
  costPerReMega: number;
  reMegaRatioPct: number;
  energyNeededForFirstMega: number;
  kmToWalkForFirstMega: number;
  totalEnergyForTargetEvolutions: number;
  shortfallForTargetEvolutions: number;
  kmToWalkForShortfall: number;
  kmWithPoffin: number;
  freeCooldownDays: number;
  canEarnBuddyEnergy: boolean;
  isFirstMegaReady: boolean;
  isTargetEvolutionsReady: boolean;
}

export function calculateMegaEnergy(input: MegaEnergyInput): MegaEnergyResult {
  const { firstMegaCost, currentEnergy, megaLevel, targetMegaEvolutions } = input;

  const invalid = (error: string): MegaEnergyResult => ({
    valid: false,
    error,
    firstMegaCostUsed: 200,
    currentEnergyUsed: 0,
    megaLevelUsed: 0,
    targetMegaEvolutionsUsed: 1,
    costPerReMega: 40,
    reMegaRatioPct: 20,
    energyNeededForFirstMega: 200,
    kmToWalkForFirstMega: 40,
    totalEnergyForTargetEvolutions: 200,
    shortfallForTargetEvolutions: 200,
    kmToWalkForShortfall: 40,
    kmWithPoffin: 20,
    freeCooldownDays: 0,
    canEarnBuddyEnergy: false,
    isFirstMegaReady: false,
    isTargetEvolutionsReady: false,
  });

  if (!Number.isFinite(firstMegaCost) || firstMegaCost <= 0) {
    return invalid('First Mega Evolution cost must be greater than 0 (typically 100 to 400).');
  }
  if (firstMegaCost > 1000) {
    return invalid('First Mega Evolution cost cannot exceed 1,000.');
  }
  if (!Number.isFinite(currentEnergy) || currentEnergy < 0) {
    return invalid('Current Mega Energy balance must be 0 or greater.');
  }
  if (currentEnergy > 9999) {
    return invalid('Current Mega Energy balance cannot exceed 9,999 (Pokémon GO in-game cap).');
  }
  if (![0, 1, 2, 3].includes(megaLevel)) {
    return invalid('Mega Level must be 0 (Not Evolved), 1 (Base), 2 (High), or 3 (Max).');
  }
  if (!Number.isFinite(targetMegaEvolutions) || targetMegaEvolutions < 1) {
    return invalid('Target number of Mega Evolutions must be at least 1.');
  }
  if (targetMegaEvolutions > 100) {
    return invalid('Target number of Mega Evolutions cannot exceed 100.');
  }

  // Cost per re-mega at chosen level:
  // Base pattern: Level 1 = 20% (40 for 200 base), Level 2 = 10% (20 for 200), Level 3 = 5% (10 for 200)
  // If Level 0 (not evolved yet), next re-mega will be Level 1 rate (20%)
  const effectiveReMegaLevel: MegaLevel = megaLevel === 0 ? 1 : megaLevel;
  const levelInfo = MEGA_LEVEL_DETAILS[effectiveReMegaLevel];
  const reMegaRatioPct = Math.round(levelInfo.costRatio * 100);
  const costPerReMega = Math.round(firstMegaCost * levelInfo.costRatio);

  // Energy still needed for first mega evolution:
  // If Level 0: max(0, firstMegaCost - currentEnergy)
  // If Level >= 1: 0 (first mega is already unlocked!)
  const canEarnBuddyEnergy = megaLevel > 0;
  const energyNeededForFirstMega =
    megaLevel === 0 ? Math.max(0, firstMegaCost - currentEnergy) : 0;
  // Buddy walking earns 0 Mega Energy before first Mega Evolution
  const kmToWalkForFirstMega = 0;
  const isFirstMegaReady = megaLevel > 0 || currentEnergy >= firstMegaCost;

  // Total energy for N evolutions:
  // If starting from Level 0: 1st costs firstMegaCost, remaining (N - 1) cost costPerReMega
  // If starting from Level >= 1: all N cost costPerReMega
  let totalEnergyForTargetEvolutions = 0;
  if (megaLevel === 0) {
    totalEnergyForTargetEvolutions = firstMegaCost + (targetMegaEvolutions - 1) * costPerReMega;
  } else {
    totalEnergyForTargetEvolutions = targetMegaEvolutions * costPerReMega;
  }

  const shortfallForTargetEvolutions = Math.max(
    0,
    totalEnergyForTargetEvolutions - currentEnergy
  );
  const isTargetEvolutionsReady = shortfallForTargetEvolutions === 0;

  // Buddy walking yield: 5 Mega Energy per km ONLY after first Mega Evolution (megaLevel >= 1)
  const kmToWalkForShortfall = canEarnBuddyEnergy
    ? Number((shortfallForTargetEvolutions / 5).toFixed(1))
    : 0;
  const kmWithPoffin = canEarnBuddyEnergy
    ? Number((kmToWalkForShortfall / 2).toFixed(1))
    : 0;

  const freeCooldownDays = MEGA_LEVEL_DETAILS[megaLevel].cooldownDays;

  return {
    valid: true,
    firstMegaCostUsed: firstMegaCost,
    currentEnergyUsed: currentEnergy,
    megaLevelUsed: megaLevel,
    targetMegaEvolutionsUsed: targetMegaEvolutions,
    costPerReMega,
    reMegaRatioPct,
    energyNeededForFirstMega,
    kmToWalkForFirstMega,
    totalEnergyForTargetEvolutions,
    shortfallForTargetEvolutions,
    kmToWalkForShortfall,
    kmWithPoffin,
    freeCooldownDays,
    canEarnBuddyEnergy,
    isFirstMegaReady,
    isTargetEvolutionsReady,
  };
}

function parseNum(raw: string, defaultVal: number): number {
  const trimmed = raw.trim();
  if (trimmed === '') return defaultVal;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : defaultVal;
}

export default function PokemonGoMegaEnergyCalculator() {
  const [firstMegaCostText, setFirstMegaCostText] = useState<string>('200');
  const [currentEnergyText, setCurrentEnergyText] = useState<string>('50');
  const [megaLevel, setMegaLevel] = useState<MegaLevel>(0);
  const [targetEvolutionsText, setTargetEvolutionsText] = useState<string>('1');
  const [showCooldownGuide, setShowCooldownGuide] = useState<boolean>(true);

  const firstMegaCost = parseNum(firstMegaCostText, 200);
  const currentEnergy = parseNum(currentEnergyText, 0);
  const targetEvolutions = parseNum(targetEvolutionsText, 1);

  const result = useMemo(
    () =>
      calculateMegaEnergy({
        firstMegaCost,
        currentEnergy,
        megaLevel,
        targetMegaEvolutions: targetEvolutions,
      }),
    [firstMegaCost, currentEnergy, megaLevel, targetEvolutions]
  );

  const handleReset = () => {
    setFirstMegaCostText('200');
    setCurrentEnergyText('50');
    setMegaLevel(0);
    setTargetEvolutionsText('1');
  };

  const applyPreset = (preset: MegaSpeciesExample) => {
    setFirstMegaCostText(String(preset.cost));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs & Configuration */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                Mega Evolution Settings
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Calculate Mega Energy costs, discounts, and buddy walking distances.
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

          {/* First-Mega Cost Selection & Presets */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="pogo-first-mega-cost"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                First Mega Evolution Cost
              </label>
              <span className="text-xs font-mono font-semibold text-[var(--text)] tabular-nums">
                {result.valid ? `${result.firstMegaCostUsed} Energy` : '—'}
              </span>
            </div>

            {/* Presets with labeled examples */}
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="First Mega Cost Presets">
              {MEGA_COST_PRESETS.map((p) => {
                const isSelected = firstMegaCostText === String(p.cost);
                return (
                  <button
                    key={p.cost}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className={`rounded-xl border p-2.5 text-left transition-colors min-h-[56px] ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200 ring-1 ring-amber-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/50'
                    }`}
                  >
                    <div className="text-xs font-bold text-[var(--text)]">{p.name}</div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5 line-clamp-1">
                      e.g. {p.examples}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-1">
              <input
                id="pogo-first-mega-cost"
                type="number"
                inputMode="numeric"
                min={50}
                max={1000}
                step={25}
                placeholder="Custom Initial Energy (e.g. 200)"
                value={firstMegaCostText}
                onChange={(e) => setFirstMegaCostText(e.target.value)}
                className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
              />
            </div>
            {Number.isFinite(firstMegaCost) && (firstMegaCost <= 0 || firstMegaCost > 1000) && (
              <p className="text-xs text-rose-400">First mega cost must be between 1 and 1,000.</p>
            )}
            <p className="text-[11px] text-[var(--muted)]">
              Examples: Beedrill/Pidgeot 100, Charizard/Gengar/Aggron 200, Salamence 300, Rayquaza/Kyogre 400.
            </p>
          </div>

          {/* Current Mega Level */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Current Mega Level
              </span>
              <span className="text-xs font-semibold text-amber-300">
                {MEGA_LEVEL_DETAILS[megaLevel].name}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="group" aria-label="Mega Level">
              {([0, 1, 2, 3] as MegaLevel[]).map((lvl) => {
                const isSelected = megaLevel === lvl;
                const info = MEGA_LEVEL_DETAILS[lvl];
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setMegaLevel(lvl)}
                    className={`rounded-xl border p-2 text-center transition-all min-h-[56px] ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-1 ring-amber-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold">
                      {lvl === 0 ? 'Not Evolved' : `Level ${lvl}`}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5">
                      {lvl === 0
                        ? 'Full Cost'
                        : `${Math.round(info.costRatio * 100)}% Cost (${info.cooldownDays}d rest)`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Energy & Target Evolutions */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pogo-current-energy"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Current Mega Energy
                </label>
                <input
                  id="pogo-current-energy"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={9999}
                  step={10}
                  value={currentEnergyText}
                  onChange={(e) => setCurrentEnergyText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                  placeholder="0"
                />
                {Number.isFinite(currentEnergy) && (currentEnergy < 0 || currentEnergy > 9999) && (
                  <p className="text-xs text-rose-400 mt-1">Energy must be between 0 and 9,999.</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pogo-target-evolutions"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Target Mega Evolutions (N)
                </label>
                <input
                  id="pogo-target-evolutions"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={100}
                  step={1}
                  value={targetEvolutionsText}
                  onChange={(e) => setTargetEvolutionsText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                  placeholder="1"
                />
                {Number.isFinite(targetEvolutions) && (targetEvolutions < 1 || targetEvolutions > 100) && (
                  <p className="text-xs text-rose-400 mt-1">Evolutions must be between 1 and 100.</p>
                )}
              </div>
            </div>

            {/* Quick N Presets */}
            <div className="space-y-1 pt-1">
              <span className="block text-[11px] font-medium text-[var(--muted)]">
                Quick Target Presets:
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { n: 1, label: '1 Evo' },
                  { n: 5, label: '5 Evos' },
                  { n: 10, label: '10 Evos' },
                  { n: 30, label: '30 Evos (Max)' },
                ].map((item) => (
                  <button
                    key={item.n}
                    type="button"
                    onClick={() => setTargetEvolutionsText(String(item.n))}
                    className={`rounded-lg border py-1.5 text-xs font-semibold tabular-nums transition-colors min-h-[36px] ${
                      targetEvolutions === item.n
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right: Results & Walking Distance Breakdown */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Mega Energy Requirements
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.firstMegaCostUsed} First Mega · Level {result.megaLevelUsed} · {result.targetMegaEvolutionsUsed} Evolution{result.targetMegaEvolutionsUsed > 1 ? 's' : ''} Target
              </p>
            </div>
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                result.isTargetEvolutionsReady
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
              }`}
            >
              {result.isTargetEvolutionsReady
                ? 'Ready to Evolve'
                : `Needs +${result.shortfallForTargetEvolutions} Energy`}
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
              {/* Primary 4 Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* 1. Energy Needed for First Mega */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <div className="text-[11px] text-[var(--muted)]">Energy for First Mega</div>
                  <div
                    data-testid="pogo-first-mega-needed"
                    className="mt-1 text-xl sm:text-2xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.energyNeededForFirstMega}
                  </div>
                  <div className="text-[10px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {result.megaLevelUsed > 0
                      ? 'Already unlocked (Level ' + result.megaLevelUsed + ')'
                      : result.energyNeededForFirstMega > 0
                      ? `Shortfall: ${result.energyNeededForFirstMega} energy`
                      : 'Covered by balance'}
                  </div>
                </div>

                {/* 2. Cost Per Re-Mega at Chosen Level */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <div className="text-[11px] text-[var(--muted)]">Cost per Re-Mega</div>
                  <div
                    data-testid="pogo-re-mega-cost"
                    className="mt-1 text-xl sm:text-2xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    {result.costPerReMega}
                  </div>
                  <div className="text-[10px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {result.reMegaRatioPct}% of base cost (0 after rest)
                  </div>
                </div>

                {/* 3. Total Energy for N Evolutions */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <div className="text-[11px] text-[var(--muted)]">Total for {result.targetMegaEvolutionsUsed} Evo{result.targetMegaEvolutionsUsed > 1 ? 's' : ''}</div>
                  <div
                    data-testid="pogo-total-for-n"
                    className="mt-1 text-xl sm:text-2xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.totalEnergyForTargetEvolutions}
                  </div>
                  <div className="text-[10px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {result.shortfallForTargetEvolutions > 0
                      ? `Shortfall: ${result.shortfallForTargetEvolutions} energy`
                      : 'Covered by balance'}
                  </div>
                </div>

                {/* 4. Km to Walk for Shortfall */}
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5">
                  <div className="text-[11px] text-sky-200">Km to Walk (Shortfall)</div>
                  <div
                    data-testid="pogo-km-to-walk"
                    className="mt-1 text-xl sm:text-2xl font-bold font-mono text-sky-100 tabular-nums"
                  >
                    {!result.canEarnBuddyEnergy && result.shortfallForTargetEvolutions > 0
                      ? 'Locked'
                      : `${result.kmToWalkForShortfall} km`}
                  </div>
                  <div className="text-[10px] text-sky-300/80 mt-0.5 tabular-nums">
                    {!result.canEarnBuddyEnergy
                      ? 'No buddy energy before 1st Mega'
                      : result.kmWithPoffin > 0
                      ? `${result.kmWithPoffin} km with Poffin`
                      : 'No walking needed'}
                  </div>
                </div>
              </div>

              {/* Status Banner */}
              <div
                className={`rounded-xl border p-4 flex items-start gap-2.5 text-xs ${
                  result.isTargetEvolutionsReady
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                }`}
              >
                {result.isTargetEvolutionsReady ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 leading-relaxed">
                  <div className="font-semibold text-[var(--text)]">
                    {result.isTargetEvolutionsReady
                      ? `Ready: Your current balance (${result.currentEnergyUsed} energy) fully covers ${result.targetMegaEvolutionsUsed} Mega Evolution(s).`
                      : `Energy Shortfall: You need +${result.shortfallForTargetEvolutions} more Mega Energy to perform ${result.targetMegaEvolutionsUsed} Mega Evolution(s).`}
                  </div>
                  <p className="text-[var(--text-soft)]">
                    {result.isTargetEvolutionsReady
                      ? `You will have ${result.currentEnergyUsed - result.totalEnergyForTargetEvolutions} Mega Energy remaining after evolving ${result.targetMegaEvolutionsUsed} time(s).`
                      : !result.canEarnBuddyEnergy
                      ? `Buddy walking earns 0 Mega Energy until you complete your first Mega Evolution. Earn the remaining ${result.energyNeededForFirstMega > 0 ? result.energyNeededForFirstMega : result.shortfallForTargetEvolutions} energy via Mega Raids or Field Research first.`
                      : `Walk your buddy ~${result.kmToWalkForShortfall} km at 5 energy/km (or ~${result.kmWithPoffin} km while Excited/Poffin) to earn the remaining ${result.shortfallForTargetEvolutions} energy.`}
                  </p>
                </div>
              </div>

              {/* Buddy Walking Mechanics Breakdown */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <Footprints className="w-4 h-4 text-sky-400" />
                  Buddy Walking Mega Energy Rate (Approximate)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">Standard Rate</div>
                    <div className="text-base font-bold font-mono text-[var(--text)] mt-0.5">
                      5 Energy / km
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-1">
                      Species-dependent standard rate (approximate).
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">Excited / Poffin</div>
                    <div className="text-base font-bold font-mono text-sky-300 mt-0.5">
                      10 Energy / km
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-1">
                      Halves candy distance, effectively doubling energy rate.
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    <div className="text-[11px] text-[var(--muted)]">Distance for Shortfall</div>
                    <div className="text-base font-bold font-mono text-amber-300 mt-0.5 tabular-nums">
                      {!result.canEarnBuddyEnergy
                        ? '0 Energy / km (Locked)'
                        : `${result.kmToWalkForShortfall} km (${result.shortfallForTargetEvolutions} energy)`}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-1">
                      {!result.canEarnBuddyEnergy
                        ? 'First Mega Evolution must be unlocked via Raids or Research.'
                        : 'Shortfall ÷ 5 energy/km.'}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3 text-[11px] text-[var(--text-soft)] flex items-start gap-2">
                  <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <strong className="text-sky-200">Buddy Walking Rule:</strong> Walking a buddy that has mega evolved earns 5 mega energy per km (approximate, species-dependent). You can only earn Mega Energy by walking if you have already Mega Evolved that specific evolutionary line at least once before!
                  </div>
                </div>
              </div>

              {/* Mega Level Cost & Cooldown Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Award className="w-4 h-4 text-amber-400" />
                    Mega Level Cooldown &amp; Re-Evolution Cost Schedule
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    {result.firstMegaCostUsed} Energy Base
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Mega Level</th>
                        <th className="py-2.5 px-3 font-semibold">Re-Mega Cost</th>
                        <th className="py-2.5 px-3 font-semibold">Cost Ratio</th>
                        <th className="py-2.5 px-3 font-semibold">Free Rest Cooldown</th>
                        <th className="py-2.5 px-3 font-semibold">Days to Level Up</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      {([0, 1, 2, 3] as MegaLevel[]).map((lvl) => {
                        const info = MEGA_LEVEL_DETAILS[lvl];
                        const cost =
                          lvl === 0
                            ? result.firstMegaCostUsed
                            : Math.round(result.firstMegaCostUsed * info.costRatio);
                        const isCurrent = result.megaLevelUsed === lvl;

                        return (
                          <tr
                            key={lvl}
                            className={`transition-colors ${
                              isCurrent
                                ? 'bg-amber-500/15 font-semibold text-[var(--text)]'
                                : 'hover:bg-[var(--surface)] text-[var(--text-soft)]'
                            }`}
                          >
                            <td className="py-2.5 px-3 font-sans flex items-center gap-1.5">
                              <span>{info.name}</span>
                              {isCurrent && (
                                <span className="rounded bg-amber-400/20 text-amber-300 text-[10px] px-1.5 py-0.5 font-bold">
                                  Current
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-amber-300">
                              {cost} Energy
                            </td>
                            <td className="py-2.5 px-3">
                              {lvl === 0 ? '100% (First Unlock)' : `${Math.round(info.costRatio * 100)}% of Base`}
                            </td>
                            <td className="py-2.5 px-3">
                              {lvl === 0 ? '—' : `${info.cooldownDays} days (0 energy)`}
                            </td>
                            <td className="py-2.5 px-3 font-sans text-[11px] text-[var(--muted)]">
                              {lvl === 0
                                ? '1 evolution'
                                : lvl === 1
                                ? '7 daily evolutions'
                                : lvl === 2
                                ? '30 daily evolutions'
                                : 'Maxed out'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Mega Level Rest & Cooldown Plain-Words Guide */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowCooldownGuide((prev) => !prev)}
          className="w-full flex items-center justify-between text-left group"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base font-semibold text-[var(--text)] group-hover:text-amber-300 transition-colors">
                How Mega Evolution Rest &amp; Cooldown Works (Plain Words)
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Understand free re-evolutions, rest timers, and how to reach Mega Level 3 without wasting energy.
              </p>
            </div>
          </div>
          <div className="text-[var(--muted)] group-hover:text-[var(--text)] transition-colors p-1">
            {showCooldownGuide ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        {showCooldownGuide && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2 border-t border-[var(--border)] text-xs text-[var(--text-soft)]">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">1. The Free Re-Evolution</span>
                <span className="font-mono font-bold text-emerald-400">0 Energy</span>
              </div>
              <p className="leading-relaxed">
                Once a Pokémon has Mega Evolved for the first time, you never have to pay the full price again. Each time it Mega Evolves for 8 hours, it then rests. Once the rest timer finishes, you can evolve it again for <strong>0 Mega Energy</strong>!
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">2. Early Re-Evolution Discount</span>
                <span className="font-mono font-bold text-amber-300">Decreasing Cost</span>
              </div>
              <p className="leading-relaxed">
                If you want to evolve before the rest period expires (for a raid battle or raid hour), you can pay a discounted energy cost. The closer the rest timer is to zero, the less energy it costs.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">3. Level 1: Base Mega Level</span>
                <span className="font-mono font-bold text-sky-300">7 Days Rest</span>
              </div>
              <p className="leading-relaxed">
                Unlocked on the first evolution. Max immediate re-evolution cost is <strong>20% of base cost</strong> (40 energy for Charizard/Gengar). Cooldown to free evolution is 7 days.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">4. Level 2: High Mega Level</span>
                <span className="font-mono font-bold text-purple-300">5 Days Rest</span>
              </div>
              <p className="leading-relaxed">
                Unlocked after Mega Evolving on <strong>7 different calendar days</strong>. Immediate re-evolution cost drops to <strong>10% of base</strong> (20 energy for Charizard/Gengar), and cooldown shortens to 5 days.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">5. Level 3: Max Mega Level</span>
                <span className="font-mono font-bold text-rose-300">3 Days Rest</span>
              </div>
              <p className="leading-relaxed">
                Unlocked after <strong>30 different calendar days</strong>. Re-evolution cost drops to only <strong>5% of base</strong> (10 energy for Charizard/Gengar), with a short 3-day cooldown and huge Candy XL bonuses (+25%).
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)]">6. Daily Level-Up Rule</span>
                <span className="font-mono font-bold text-amber-400">+1 Point / Day</span>
              </div>
              <p className="leading-relaxed">
                A Pokémon can only gain <strong>one level progression point per calendar day</strong>. Evolving the same Pokémon 5 times in a single day does not give 5 points—only the first evolution of that day counts toward the 7 and 30 day milestones!
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
