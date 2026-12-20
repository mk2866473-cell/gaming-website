/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BatteryCharging,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
  Sparkles,
  Table as TableIcon,
  User,
  Users,
  Zap,
} from 'lucide-react';

export const BURST_COST_PRESETS: number[] = [40, 50, 60, 70, 80, 90];

export interface EnergyRechargeInput {
  burstCost: number;
  sameElementParticles: number;
  otherParticles: number;
  neutralOrbs: number;
  flatEnergy: number;
  isOnField: boolean;
  currentErPct: number;
}

export interface EnergyRechargeResult {
  valid: boolean;
  error?: string;
  burstCostUsed: number;
  sameElementParticlesUsed: number;
  otherParticlesUsed: number;
  neutralOrbsUsed: number;
  flatEnergyUsed: number;
  isOnField: boolean;
  fieldMultiplier: number;
  currentErPctUsed: number;
  erMultiplier: number;
  sameElementEnergyBase: number;
  otherElementEnergyBase: number;
  neutralOrbsEnergyBase: number;
  totalParticleBaseEnergy: number;
  baseEnergy: number;
  energyPerRotation: number;
  totalErNeededPct: number;
  bonusErNeededPct: number;
  isBurstReadyPerRotation: boolean;
  isUnreachableInOneRotation: boolean;
  rotationsToBurst: number;
  energySurplusOrDeficit: number;
}

export function calculateEnergyRecharge(input: EnergyRechargeInput): EnergyRechargeResult {
  const {
    burstCost,
    sameElementParticles,
    otherParticles,
    neutralOrbs,
    flatEnergy,
    isOnField,
    currentErPct,
  } = input;

  const invalid = (error: string): EnergyRechargeResult => ({
    valid: false,
    error,
    burstCostUsed: 80,
    sameElementParticlesUsed: 0,
    otherParticlesUsed: 0,
    neutralOrbsUsed: 0,
    flatEnergyUsed: 0,
    isOnField: true,
    fieldMultiplier: 1.0,
    currentErPctUsed: 100,
    erMultiplier: 1.0,
    sameElementEnergyBase: 0,
    otherElementEnergyBase: 0,
    neutralOrbsEnergyBase: 0,
    totalParticleBaseEnergy: 0,
    baseEnergy: 0,
    energyPerRotation: 0,
    totalErNeededPct: 100,
    bonusErNeededPct: 0,
    isBurstReadyPerRotation: false,
    isUnreachableInOneRotation: false,
    rotationsToBurst: Infinity,
    energySurplusOrDeficit: -80,
  });

  if (!Number.isFinite(burstCost) || burstCost <= 0) {
    return invalid('Elemental Burst cost must be greater than 0 (standard values are 40 to 90).');
  }
  if (burstCost > 120) {
    return invalid('Elemental Burst cost cannot exceed 120.');
  }
  if (!Number.isFinite(sameElementParticles) || sameElementParticles < 0) {
    return invalid('Same-element particles must be 0 or greater.');
  }
  if (sameElementParticles > 60) {
    return invalid('Same-element particles per rotation cannot exceed 60.');
  }
  if (!Number.isFinite(otherParticles) || otherParticles < 0) {
    return invalid('Different-element particles must be 0 or greater.');
  }
  if (otherParticles > 60) {
    return invalid('Different-element particles per rotation cannot exceed 60.');
  }
  if (!Number.isFinite(neutralOrbs) || neutralOrbs < 0) {
    return invalid('Neutral orbs / Favonius procs must be 0 or greater.');
  }
  if (neutralOrbs > 30) {
    return invalid('Neutral orbs / Favonius procs cannot exceed 30.');
  }
  if (!Number.isFinite(flatEnergy) || flatEnergy < 0) {
    return invalid('Flat energy must be 0 or greater.');
  }
  if (flatEnergy > 120) {
    return invalid('Flat energy cannot exceed 120.');
  }
  if (!Number.isFinite(currentErPct) || currentErPct < 100) {
    return invalid('Current Energy Recharge must be at least 100% (the base character baseline).');
  }
  if (currentErPct > 400) {
    return invalid('Current Energy Recharge cannot exceed 400%.');
  }

  // Field multiplier: on-field receives 100%, off-field receives 60%
  const fieldMultiplier = isOnField ? 1.0 : 0.6;

  // Particle base values before ER scaling:
  // Same element = 3.0 on-field (1.8 off-field)
  // Other element = 1.0 on-field (0.6 off-field)
  // Neutral orb = 6.0 on-field (3.6 off-field)
  const sameElementEnergyBase = sameElementParticles * 3.0 * fieldMultiplier;
  const otherElementEnergyBase = otherParticles * 1.0 * fieldMultiplier;
  const neutralOrbsEnergyBase = neutralOrbs * 6.0 * fieldMultiplier;
  const totalParticleBaseEnergy =
    sameElementEnergyBase + otherElementEnergyBase + neutralOrbsEnergyBase;

  // Total base energy per rotation (particles + unscaled flat energy)
  const baseEnergy = totalParticleBaseEnergy + flatEnergy;

  // Energy gained per rotation = (particle base × ER multiplier) + flat energy (unscaled by ER%)
  const erMultiplier = currentErPct / 100;
  const energyPerRotation = totalParticleBaseEnergy * erMultiplier + flatEnergy;

  // Total ER stat needed to burst every rotation:
  // (burstCost - flatEnergy) ÷ totalParticleBaseEnergy, expressed as total in-game ER stat (e.g. 180%)
  const erScaledBurstCost = Math.max(0, burstCost - flatEnergy);
  const rawErNeeded =
    erScaledBurstCost === 0
      ? 100
      : totalParticleBaseEnergy > 0
      ? (erScaledBurstCost / totalParticleBaseEnergy) * 100
      : Infinity;
  // In-game baseline ER is 100%
  const totalErNeededPct = Number.isFinite(rawErNeeded) ? Math.max(100, rawErNeeded) : 999;
  const bonusErNeededPct = Math.max(0, totalErNeededPct - 100);

  // In Genshin Impact, building above 300% ER is virtually impossible with standard gear
  // (weapon + ER sands + substats + 2pc Emblem hard cap).
  const isUnreachableInOneRotation = totalErNeededPct > 300;

  const isBurstReadyPerRotation = energyPerRotation >= burstCost;
  const rotationsToBurst = energyPerRotation > 0 ? burstCost / energyPerRotation : Infinity;
  const energySurplusOrDeficit = energyPerRotation - burstCost;

  return {
    valid: true,
    burstCostUsed: burstCost,
    sameElementParticlesUsed: sameElementParticles,
    otherParticlesUsed: otherParticles,
    neutralOrbsUsed: neutralOrbs,
    flatEnergyUsed: flatEnergy,
    isOnField,
    fieldMultiplier,
    currentErPctUsed: currentErPct,
    erMultiplier,
    sameElementEnergyBase,
    otherElementEnergyBase,
    neutralOrbsEnergyBase,
    totalParticleBaseEnergy,
    baseEnergy,
    energyPerRotation,
    totalErNeededPct,
    bonusErNeededPct,
    isBurstReadyPerRotation,
    isUnreachableInOneRotation,
    rotationsToBurst,
    energySurplusOrDeficit,
  };
}

function parseNum(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function GenshinEnergyRechargeCalculator() {
  const [burstCostText, setBurstCostText] = useState<string>('80');
  const [sameParticlesText, setSameParticlesText] = useState<string>('6');
  const [otherParticlesText, setOtherParticlesText] = useState<string>('4');
  const [neutralOrbsText, setNeutralOrbsText] = useState<string>('0');
  const [flatEnergyText, setFlatEnergyText] = useState<string>('0');
  const [isOnField, setIsOnField] = useState<boolean>(true);
  const [currentErText, setCurrentErText] = useState<string>('200');
  const [showParticleGuide, setShowParticleGuide] = useState<boolean>(true);

  const burstCostNum = parseNum(burstCostText);
  const sameParticlesNum = parseNum(sameParticlesText);
  const otherParticlesNum = parseNum(otherParticlesText);
  const neutralOrbsNum = parseNum(neutralOrbsText);
  const flatEnergyNum = parseNum(flatEnergyText);
  const currentErNum = parseNum(currentErText);

  const result = useMemo(
    () =>
      calculateEnergyRecharge({
        burstCost: burstCostNum,
        sameElementParticles: sameParticlesNum,
        otherParticles: otherParticlesNum,
        neutralOrbs: neutralOrbsNum,
        flatEnergy: flatEnergyNum,
        isOnField,
        currentErPct: currentErNum,
      }),
    [
      burstCostNum,
      sameParticlesNum,
      otherParticlesNum,
      neutralOrbsNum,
      flatEnergyNum,
      isOnField,
      currentErNum,
    ]
  );

  const handleReset = () => {
    setBurstCostText('80');
    setSameParticlesText('6');
    setOtherParticlesText('4');
    setNeutralOrbsText('0');
    setFlatEnergyText('0');
    setIsOnField(true);
    setCurrentErText('200');
  };

  const applyPreset = (preset: {
    label: string;
    cost: number;
    same: number;
    other: number;
    neutral: number;
    flat: number;
    onField: boolean;
    er: number;
  }) => {
    setBurstCostText(String(preset.cost));
    setSameParticlesText(String(preset.same));
    setOtherParticlesText(String(preset.other));
    setNeutralOrbsText(String(preset.neutral));
    setFlatEnergyText(String(preset.flat));
    setIsOnField(preset.onField);
    setCurrentErText(String(preset.er));
  };

  // Sensitivity table: ER needed at different same-element particle counts
  const particleSensitivityRows = useMemo(() => {
    if (!result.valid) return [];

    const fieldMult = isOnField ? 1.0 : 0.6;
    const standardCounts = [2, 4, 6, 8, 10, 12, 14, 16];
    const userCount = Number.isFinite(sameParticlesNum) && sameParticlesNum >= 0 ? sameParticlesNum : 6;

    const countsSet = new Set(standardCounts);
    countsSet.add(userCount);
    const sortedCounts = Array.from(countsSet).sort((a, b) => a - b);

    return sortedCounts.map((count) => {
      const sameEnergy = count * 3.0 * fieldMult;
      const rowParticleBase =
        sameEnergy + result.otherElementEnergyBase + result.neutralOrbsEnergyBase;
      const rowBase = rowParticleBase + result.flatEnergyUsed;
      const erScaledCost = Math.max(0, result.burstCostUsed - result.flatEnergyUsed);
      const erNeeded =
        erScaledCost === 0
          ? 100
          : rowParticleBase > 0
          ? (erScaledCost / rowParticleBase) * 100
          : 999;
      const clampedErNeeded = Math.max(100, erNeeded);
      const isUnreachable = clampedErNeeded > 300;
      const energyAtCurrentEr = rowParticleBase * (result.currentErPctUsed / 100) + result.flatEnergyUsed;
      const rotationsNeeded = energyAtCurrentEr > 0 ? result.burstCostUsed / energyAtCurrentEr : Infinity;

      let statusLabel = '';
      let statusColor = '';

      if (isUnreachable) {
        statusLabel = 'not reachable in one rotation';
        statusColor = 'text-rose-400 font-semibold';
      } else if (clampedErNeeded <= 125) {
        statusLabel = 'Minimal (~100–125%)';
        statusColor = 'text-emerald-400';
      } else if (clampedErNeeded <= 165) {
        statusLabel = 'Comfortable (~130–165%)';
        statusColor = 'text-emerald-300';
      } else if (clampedErNeeded <= 215) {
        statusLabel = 'Moderate (~170–215%)';
        statusColor = 'text-sky-300';
      } else {
        statusLabel = 'Heavy Investment (~220–300%)';
        statusColor = 'text-amber-300';
      }

      return {
        count,
        baseEnergy: rowBase,
        erNeeded: clampedErNeeded,
        isUnreachable,
        energyAtCurrentEr,
        rotationsNeeded,
        statusLabel,
        statusColor,
        isCurrent: count === userCount,
      };
    });
  }, [
    result.valid,
    result.otherElementEnergyBase,
    result.neutralOrbsEnergyBase,
    result.flatEnergyUsed,
    result.burstCostUsed,
    result.currentErPctUsed,
    isOnField,
    sameParticlesNum,
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <BatteryCharging className="w-5 h-5 text-[var(--primary-light)]" />
                Rotation Parameters
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Calculate ER requirements for clean, seamless burst rotations.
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

          {/* Burst Cost */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gi-er-burst-cost"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Elemental Burst Cost
              </label>
              <span className="text-xs font-mono font-semibold text-[var(--text)] tabular-nums">
                {result.valid ? `${result.burstCostUsed} Energy` : '—'}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Burst cost presets">
              {BURST_COST_PRESETS.map((cost) => (
                <button
                  key={cost}
                  type="button"
                  onClick={() => setBurstCostText(String(cost))}
                  className={`rounded-lg border py-2 text-xs font-semibold tabular-nums transition-colors min-h-[38px] ${
                    burstCostText === String(cost)
                      ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {cost}
                </button>
              ))}
            </div>
            <input
              id="gi-er-burst-cost"
              type="number"
              inputMode="numeric"
              min={20}
              max={120}
              step={1}
              placeholder="Custom Cost (e.g. 80)"
              value={burstCostText}
              onChange={(e) => setBurstCostText(e.target.value)}
              className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
            />
            {Number.isFinite(burstCostNum) && (burstCostNum <= 0 || burstCostNum > 120) && (
              <p className="text-xs text-rose-400">Burst cost must be between 1 and 120.</p>
            )}
          </div>

          {/* Absorption Position: On-Field vs Off-Field */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Particle Absorption Position
            </span>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Absorption position">
              <button
                type="button"
                onClick={() => setIsOnField(true)}
                className={`rounded-xl border p-3 text-left transition-colors min-h-[52px] ${
                  isOnField
                    ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <User className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                  On-Field (100%)
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">
                  Full energy value caught while active
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsOnField(false)}
                className={`rounded-xl border p-3 text-left transition-colors min-h-[52px] ${
                  !isOnField
                    ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <Users className="w-3.5 h-3.5 text-[var(--accent)]" />
                  Off-Field (60%)
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">
                  Sub-DPS / support off-field penalty
                </div>
              </button>
            </div>
          </div>

          {/* Particle Inputs */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text)]">
                Particles Caught per Rotation
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                {isOnField ? 'On-Field Rate' : 'Off-Field Rate (60%)'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="gi-er-same-particles"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Same-Element Particles (3.0 energy on-field / 1.8 off-field)
                </label>
                <input
                  id="gi-er-same-particles"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={60}
                  step={1}
                  value={sameParticlesText}
                  onChange={(e) => setSameParticlesText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                />
                {Number.isFinite(sameParticlesNum) && sameParticlesNum < 0 && (
                  <p className="text-xs text-rose-400 mt-1">Particles cannot be negative.</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gi-er-other-particles"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Different-Element Particles (1.0 energy on-field / 0.6 off-field)
                </label>
                <input
                  id="gi-er-other-particles"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={60}
                  step={1}
                  value={otherParticlesText}
                  onChange={(e) => setOtherParticlesText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                />
                {Number.isFinite(otherParticlesNum) && otherParticlesNum < 0 && (
                  <p className="text-xs text-rose-400 mt-1">Particles cannot be negative.</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gi-er-neutral-orbs"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Neutral Orbs / Favonius Procs (6.0 energy on-field / 3.6 off-field)
                </label>
                <input
                  id="gi-er-neutral-orbs"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={30}
                  step={1}
                  value={neutralOrbsText}
                  onChange={(e) => setNeutralOrbsText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                />
                {Number.isFinite(neutralOrbsNum) && neutralOrbsNum < 0 && (
                  <p className="text-xs text-rose-400 mt-1">Neutral orbs cannot be negative.</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gi-er-flat-energy"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Flat Energy from Skills / Weapons (Raiden, Amenoma, Prototype Amber)
                </label>
                <input
                  id="gi-er-flat-energy"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={120}
                  step={1}
                  value={flatEnergyText}
                  onChange={(e) => setFlatEnergyText(e.target.value)}
                  className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                />
                {Number.isFinite(flatEnergyNum) && flatEnergyNum < 0 && (
                  <p className="text-xs text-rose-400 mt-1">Flat energy cannot be negative.</p>
                )}
              </div>
            </div>
          </div>

          {/* Current ER % Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="gi-er-current" className="text-sm font-medium text-[var(--text-soft)]">
                Current Character ER%
              </label>
              <span className="text-xs font-mono font-semibold text-[var(--primary-light)] tabular-nums">
                {result.valid ? `${result.currentErPctUsed.toFixed(0)}%` : '—'}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[100, 140, 180, 200, 250].map((erVal) => (
                <button
                  key={erVal}
                  type="button"
                  onClick={() => setCurrentErText(String(erVal))}
                  className={`rounded-lg border py-1.5 text-xs font-semibold tabular-nums transition-colors min-h-[36px] ${
                    currentErText === String(erVal)
                      ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {erVal}%
                </button>
              ))}
            </div>
            <input
              id="gi-er-current"
              type="number"
              inputMode="numeric"
              min={100}
              max={400}
              step={5}
              value={currentErText}
              onChange={(e) => setCurrentErText(e.target.value)}
              className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
            />
            {Number.isFinite(currentErNum) && (currentErNum < 100 || currentErNum > 400) && (
              <p className="text-xs text-rose-400">
                Current ER must be between 100% (baseline) and 400%.
              </p>
            )}
          </div>

          {/* Quick Character Archetype Presets */}
          <div>
            <span className="block text-xs font-medium text-[var(--muted)] mb-2">
              Common Rotation Presets
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                {
                  label: 'Xiangling (80, Off-Field)',
                  cost: 80,
                  same: 6,
                  other: 4,
                  neutral: 1,
                  flat: 0,
                  onField: false,
                  er: 220,
                },
                {
                  label: 'Raiden Shogun (90, On-Field)',
                  cost: 90,
                  same: 5,
                  other: 6,
                  neutral: 1,
                  flat: 15,
                  onField: true,
                  er: 250,
                },
                {
                  label: 'Bennett (60, On-Field)',
                  cost: 60,
                  same: 6,
                  other: 2,
                  neutral: 1,
                  flat: 0,
                  onField: true,
                  er: 160,
                },
                {
                  label: 'Xingqiu (80, Off-Field)',
                  cost: 80,
                  same: 10,
                  other: 2,
                  neutral: 0,
                  flat: 0,
                  onField: false,
                  er: 180,
                },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-left text-xs hover:border-[var(--primary)]/50 transition-colors min-h-[44px]"
                >
                  <div className="font-semibold text-[var(--text)]">{p.label}</div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5">
                    {p.cost} Cost · {p.onField ? 'On-Field' : 'Off-Field'} · {p.er}% ER
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Results & Breakdown */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--accent)]" />
                Burst Rotation Feasibility
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Target: {result.burstCostUsed} Energy per rotation ({result.isOnField ? 'On-Field' : 'Off-Field'})
              </p>
            </div>
            {result.valid && (
              <span
                data-testid="gi-er-status-badge"
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  result.isUnreachableInOneRotation
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                    : result.isBurstReadyPerRotation
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                }`}
              >
                {result.isUnreachableInOneRotation
                  ? 'not reachable in one rotation'
                  : result.isBurstReadyPerRotation
                  ? 'Ready Every Rotation'
                  : `Needs ${result.energySurplusOrDeficit > 0 ? '' : '+'}${Math.abs(result.energySurplusOrDeficit).toFixed(1)} Energy`}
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
              {/* 3 Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Total ER Needed */}
                <div
                  className={`rounded-xl border p-4 ${
                    result.isUnreachableInOneRotation
                      ? 'border-rose-500/50 bg-rose-500/10'
                      : 'border-[var(--primary)]/40 bg-[var(--primary)]/10'
                  }`}
                >
                  <div className="text-xs text-[var(--text-soft)] flex items-center justify-between">
                    <span>Total ER% Needed</span>
                    {result.isUnreachableInOneRotation && (
                      <span className="text-[10px] text-rose-400 font-bold uppercase">Unrealistic</span>
                    )}
                  </div>
                  <div
                    data-testid="gi-er-needed"
                    className={`mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                      result.isUnreachableInOneRotation ? 'text-rose-300' : 'text-[var(--text)]'
                    }`}
                  >
                    {result.totalErNeededPct.toFixed(0)}%
                  </div>
                  <div className="text-[11px] mt-1 tabular-nums">
                    {result.isUnreachableInOneRotation ? (
                      <span className="text-rose-300 font-medium">
                        not reachable in one rotation (&gt;300% ER)
                      </span>
                    ) : result.totalErNeededPct <= 100 ? (
                      <span className="text-[var(--muted)]">Base 100% ER is sufficient</span>
                    ) : (
                      <span className="text-[var(--muted)]">
                        +{result.bonusErNeededPct.toFixed(1)}% bonus ER required
                      </span>
                    )}
                  </div>
                </div>

                {/* Energy per Rotation */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)]">Energy per Rotation</div>
                  <div
                    data-testid="gi-er-energy-per-rot"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.energyPerRotation.toFixed(1)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    of {result.burstCostUsed} cost ({((result.energyPerRotation / result.burstCostUsed) * 100).toFixed(0)}% filled)
                  </div>
                </div>

                {/* Rotations to Full Burst */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)]">Rotations to Burst</div>
                  <div
                    data-testid="gi-er-rotations-to-burst"
                    className={`mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                      result.isBurstReadyPerRotation ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {result.rotationsToBurst <= 1.0
                      ? '1 Rotation'
                      : `${Math.ceil(result.rotationsToBurst)} Rotations`}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    {result.isBurstReadyPerRotation
                      ? 'Cast on cooldown every rotation'
                      : `Exact ratio: ${result.rotationsToBurst.toFixed(1)} rotations`}
                  </div>
                </div>
              </div>

              {/* Status Banner */}
              <div
                className={`rounded-xl border p-4 flex items-start gap-2.5 text-xs ${
                  result.isUnreachableInOneRotation
                    ? 'border-rose-500/50 bg-rose-500/10 text-rose-100'
                    : result.isBurstReadyPerRotation
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                }`}
              >
                {result.isUnreachableInOneRotation ? (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                ) : result.isBurstReadyPerRotation ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 leading-relaxed">
                  <div className="font-semibold text-[var(--text)]">
                    {result.isUnreachableInOneRotation
                      ? `Unrealistic Requirement: not reachable in one rotation (requires ${result.totalErNeededPct.toFixed(0)}% ER).`
                      : result.isBurstReadyPerRotation
                      ? `Burst Ready: Current ${result.currentErPctUsed.toFixed(0)}% ER meets the ${result.totalErNeededPct.toFixed(0)}% threshold.`
                      : `ER Deficit: Current ${result.currentErPctUsed.toFixed(0)}% ER is below the ${result.totalErNeededPct.toFixed(0)}% needed.`}
                  </div>
                  <p className="text-[var(--text-soft)]">
                    {result.isUnreachableInOneRotation
                      ? `With ${result.totalParticleBaseEnergy.toFixed(1)} particle base energy and ${result.flatEnergyUsed.toFixed(1)} unscaled flat energy, bursting every single rotation requires ${result.totalParticleBaseEnergy > 0 ? `${result.totalErNeededPct.toFixed(0)}% total ER (+${result.bonusErNeededPct.toFixed(1)}% bonus)` : 'more particle energy'}, which cannot realistically be reached on standard Genshin builds (~250–300% practical cap). At ${result.currentErPctUsed.toFixed(0)}% total ER, you generate ${result.energyPerRotation.toFixed(1)} energy per rotation and need ${result.rotationsToBurst < Infinity ? Math.ceil(result.rotationsToBurst) : '∞'} rotations to fill your ${result.burstCostUsed}-energy burst. To achieve a 1-rotation burst, run a battery teammate (same element) or equip Favonius weapons.`
                      : result.isBurstReadyPerRotation
                      ? `You generate ${result.energyPerRotation.toFixed(1)} energy per rotation, giving a surplus of +${result.energySurplusOrDeficit.toFixed(1)} energy beyond the ${result.burstCostUsed} burst cost.`
                      : `You generate ${result.energyPerRotation.toFixed(1)} / ${result.burstCostUsed} energy per rotation. You need an additional +${(result.totalErNeededPct - result.currentErPctUsed).toFixed(0)}% ER (or ${(result.burstCostUsed - result.energyPerRotation).toFixed(1)} flat energy / Favonius procs) to burst seamlessly every rotation.`}
                  </p>
                </div>
              </div>

              {/* Energy Generation Breakdown */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <Zap className="w-4 h-4 text-[var(--accent)]" />
                  Particle &amp; Base Energy Breakdown
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                    <div className="text-[11px] text-[var(--muted)]">Same-Element</div>
                    <div className="text-base font-bold font-mono text-[var(--text)] mt-0.5 tabular-nums">
                      {result.sameElementEnergyBase.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] tabular-nums">
                      {result.sameElementParticlesUsed} × {result.isOnField ? '3.0' : '1.8'}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                    <div className="text-[11px] text-[var(--muted)]">Different-Elem.</div>
                    <div className="text-base font-bold font-mono text-[var(--text)] mt-0.5 tabular-nums">
                      {result.otherElementEnergyBase.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] tabular-nums">
                      {result.otherParticlesUsed} × {result.isOnField ? '1.0' : '0.6'}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                    <div className="text-[11px] text-[var(--muted)]">Neutral / Favonius</div>
                    <div className="text-base font-bold font-mono text-[var(--text)] mt-0.5 tabular-nums">
                      {result.neutralOrbsEnergyBase.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] tabular-nums">
                      {result.neutralOrbsUsed} × {result.isOnField ? '6.0' : '3.6'}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                    <div className="text-[11px] text-[var(--muted)]">Flat Energy</div>
                    <div className="text-base font-bold font-mono text-[var(--text)] mt-0.5 tabular-nums">
                      {result.flatEnergyUsed.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-[var(--muted)]">
                      Talents / Weapons
                    </div>
                  </div>
                </div>

                <div className="text-xs text-[var(--text-soft)] font-mono tabular-nums leading-relaxed pt-1 border-t border-[var(--border)]">
                  <div>
                    Particle Base = {result.totalParticleBaseEnergy.toFixed(1)} · Flat Energy (unscaled by ER%) ={' '}
                    <strong className="text-[var(--text)]">{result.flatEnergyUsed.toFixed(1)}</strong>
                  </div>
                  <div>
                    Energy at {result.currentErPctUsed.toFixed(0)}% ER = ({result.totalParticleBaseEnergy.toFixed(1)} ×{' '}
                    {(result.currentErPctUsed / 100).toFixed(2)}) + {result.flatEnergyUsed.toFixed(1)} ={' '}
                    <strong className="text-[var(--primary-light)]">
                      {result.energyPerRotation.toFixed(1)} Energy
                    </strong>{' '}
                    {result.energyPerRotation < result.burstCostUsed && (
                      <span className="text-[var(--muted)]">
                        (→ {result.rotationsToBurst < Infinity ? `${result.rotationsToBurst.toFixed(1)} rotations, fills in ${Math.ceil(result.rotationsToBurst)} rotations` : '0 energy/rotation'})
                      </span>
                    )}
                  </div>
                  <div>
                    ER Needed = ({result.burstCostUsed} − {result.flatEnergyUsed.toFixed(1)}) ÷{' '}
                    {result.totalParticleBaseEnergy.toFixed(1)} ={' '}
                    <strong className="text-[var(--text)]">
                      {result.flatEnergyUsed >= result.burstCostUsed
                        ? '100.0% total ER (covered by flat energy)'
                        : result.totalParticleBaseEnergy > 0
                        ? `${result.totalErNeededPct.toFixed(1)}% total ER`
                        : 'Unreachable (0 particle energy)'}
                    </strong>{' '}
                    {result.totalParticleBaseEnergy > 0 && result.flatEnergyUsed < result.burstCostUsed && (
                      <span>({result.bonusErNeededPct.toFixed(1)}% bonus)</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Table of ER Needed at Different Particle Counts */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <TableIcon className="w-4 h-4 text-[var(--primary-light)]" />
                    ER Requirement at Different Particle Counts
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    Burst {result.burstCostUsed} · {isOnField ? 'On-Field' : 'Off-Field'}
                  </span>
                </div>

                <p className="text-xs text-[var(--muted)]">
                  See how adding a battery or generating more same-element particles lowers your character&apos;s ER threshold:
                </p>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Same-Elem Particles</th>
                        <th className="py-2.5 px-3 font-semibold">Base Energy</th>
                        <th className="py-2.5 px-3 font-semibold">ER% Needed</th>
                        <th className="py-2.5 px-3 font-semibold">Energy at {result.currentErPctUsed.toFixed(0)}% ER</th>
                        <th className="py-2.5 px-3 font-semibold">Feasibility / Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      {particleSensitivityRows.map((row) => (
                        <tr
                          key={row.count}
                          className={`transition-colors ${
                            row.isCurrent
                              ? 'bg-[var(--primary)]/15 font-semibold text-[var(--text)]'
                              : 'hover:bg-[var(--surface)] text-[var(--text-soft)]'
                          }`}
                        >
                          <td className="py-2 px-3 flex items-center gap-1.5">
                            <span>{row.count} particles</span>
                            {row.isCurrent && (
                              <span className="rounded bg-[var(--primary)]/30 text-[var(--primary-light)] text-[10px] px-1.5 py-0.5 font-sans font-bold">
                                Current
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3">{row.baseEnergy.toFixed(1)}</td>
                          <td className="py-2 px-3">
                            <span className={row.isUnreachable ? 'text-rose-400 font-bold' : ''}>
                              {row.erNeeded.toFixed(0)}%
                            </span>
                          </td>
                          <td className="py-2 px-3">
                            {row.energyAtCurrentEr.toFixed(1)} / {result.burstCostUsed}
                          </td>
                          <td className={`py-2 px-3 font-sans text-xs ${row.statusColor}`}>
                            {row.statusLabel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mandatory Estimate Disclaimer */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
                <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="text-[var(--text)]">Planner Note:</strong> Estimate — actual particle generation varies by enemy and team; use as a starting point.
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Particle Values Explained in Plain Words */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowParticleGuide((prev) => !prev)}
          className="w-full flex items-center justify-between text-left group"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--primary-light)]" />
            <div>
              <h3 className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--primary-light)] transition-colors">
                How Particle Energy Works in Genshin Impact (Plain English)
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Understand particle values, on-field vs off-field absorption, and why batteries matter.
              </p>
            </div>
          </div>
          <div className="text-[var(--muted)] group-hover:text-[var(--text)] transition-colors p-1">
            {showParticleGuide ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        {showParticleGuide && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2 border-t border-[var(--border)]">
            {/* Same-Element */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text)]">Same-Element Particles</span>
                <span className="text-[11px] font-mono font-bold text-emerald-400">3.0 / 1.8 Energy</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                Particles generated by a character or skill of the same element (e.g. Bennett particles caught by Xiangling). Provides 3.0 base energy if active, or 1.8 energy in the background.
              </p>
            </div>

            {/* Different-Element */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text)]">Different-Element</span>
                <span className="text-[11px] font-mono font-bold text-sky-400">1.0 / 0.6 Energy</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                Particles produced by teammate skills of a different element (e.g. Xingqiu Hydro particles caught by Xiangling). Gives exactly 1/3 the value of matching particles.
              </p>
            </div>

            {/* Neutral Orbs */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text)]">Neutral Orbs (Favonius)</span>
                <span className="text-[11px] font-mono font-bold text-amber-400">6.0 / 3.6 Energy</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                Clear/white orbs created by Favonius weapon passive CRIT procs or enemy HP drop milestones (75%, 50%, 25% HP). They provide double the energy of standard particles.
              </p>
            </div>

            {/* 60% Off-Field Rule */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text)]">The 60% Off-Field Penalty</span>
                <span className="text-[11px] font-mono font-bold text-[var(--accent)]">×0.60 Multiplier</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                The active character on field receives 100% of particle energy. All off-field teammates in a 4-person party receive only 60%. &quot;Funneling&quot; particles onto your carry before swapping is critical.
              </p>
            </div>

            {/* Flat Energy */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text)]">Flat Energy (No ER Scaling)</span>
                <span className="text-[11px] font-mono font-bold text-purple-400">Direct Refund</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                Talents and weapons like Raiden&apos;s burst hits, Amenoma Kageuchi, Prototype Amber, or Venti&apos;s A4 refund flat points directly into the burst gauge. They do NOT scale with ER%.
              </p>
            </div>

            {/* What is ER% */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text)]">How ER Multiplies Particles</span>
                <span className="text-[11px] font-mono font-bold text-[var(--primary-light)]">100% Base + Bonus</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                Every character starts with 100% base ER. Having 200% ER multiplies all particle energy gained by 2.0×. If a burst requires &gt;300% ER, it is not reachable in one rotation without extra battery particles.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
