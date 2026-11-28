/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Scale, ArrowRightLeft, Calculator, AlertCircle, RotateCcw } from 'lucide-react';

type CalcMode = 'forward' | 'project' | 'reverse';

const MILESTONE_AGES = [1, 25, 50, 75, 100, 200, 500] as const;

function clampAge(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(500, Math.max(1, Math.round(value)));
}

function formatKg(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0.0';
  const roundedOneDecimal = Math.round(value * 10) / 10;
  if (Math.abs(value - roundedOneDecimal) < 0.005) {
    return roundedOneDecimal.toFixed(1);
  }
  return value.toFixed(2);
}

export default function GrowAGardenPetAgeWeightCalculator() {
  const [mode, setMode] = useState<CalcMode>('forward');

  // Forward mode inputs
  const [hatchWeight, setHatchWeight] = useState<number>(2.2);

  // Project / Reverse mode inputs
  const [currentWeight, setCurrentWeight] = useState<number>(22.0);
  const [currentAge, setCurrentAge] = useState<number>(100);

  // Target age shared by Forward & Project modes
  const [targetAge, setTargetAge] = useState<number>(100);

  const calculation = useMemo(() => {
    const safeTargetAge = clampAge(targetAge);
    const safeCurrentAge = clampAge(currentAge);
    const safeHatch = Math.max(0, Number.isFinite(hatchWeight) ? hatchWeight : 0);
    const safeCurrentWeight = Math.max(0, Number.isFinite(currentWeight) ? currentWeight : 0);

    if (mode === 'forward') {
      const targetWeight = (safeHatch / 11) * (safeTargetAge + 10);
      const gainPerAge = safeHatch / 11;
      const milestones = MILESTONE_AGES.map((age) => ({
        age,
        weight: (safeHatch / 11) * (age + 10)
      }));
      return {
        primaryLabel: `Projected Weight at Age ${safeTargetAge}`,
        primaryValue: targetWeight,
        derivedHatchWeight: safeHatch,
        gainPerAge,
        safeTargetAge,
        safeCurrentAge,
        milestones
      };
    }

    if (mode === 'project') {
      const targetWeight = (safeCurrentWeight / (safeCurrentAge + 10)) * (safeTargetAge + 10);
      const derivedHatchWeight = (safeCurrentWeight * 11) / (safeCurrentAge + 10);
      const gainPerAge = derivedHatchWeight / 11;
      const milestones = MILESTONE_AGES.map((age) => ({
        age,
        weight: (safeCurrentWeight / (safeCurrentAge + 10)) * (age + 10)
      }));
      return {
        primaryLabel: `Projected Weight at Age ${safeTargetAge}`,
        primaryValue: targetWeight,
        derivedHatchWeight,
        gainPerAge,
        safeTargetAge,
        safeCurrentAge,
        milestones
      };
    }

    // Reverse mode: find Age-1 hatch weight from current weight & age
    const estimatedHatchWeight = (safeCurrentWeight * 11) / (safeCurrentAge + 10);
    const gainPerAge = estimatedHatchWeight / 11;
    return {
      primaryLabel: 'Estimated Age-1 Hatch Weight',
      primaryValue: estimatedHatchWeight,
      derivedHatchWeight: estimatedHatchWeight,
      gainPerAge,
      safeTargetAge,
      safeCurrentAge,
      milestones: [] as Array<{ age: number; weight: number }>
    };
  }, [mode, hatchWeight, currentWeight, currentAge, targetAge]);

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
        <button
          type="button"
          onClick={() => setMode('forward')}
          className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'forward'
              ? 'bg-[rgba(139,92,246,0.2)] text-[var(--primary-light)] border border-[var(--primary)]'
              : 'text-[var(--muted)] hover:text-[var(--text)] border border-transparent'
          }`}
        >
          Forward (Hatch Weight → Target Age)
        </button>
        <button
          type="button"
          onClick={() => setMode('project')}
          className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'project'
              ? 'bg-[rgba(139,92,246,0.2)] text-[var(--primary-light)] border border-[var(--primary)]'
              : 'text-[var(--muted)] hover:text-[var(--text)] border border-transparent'
          }`}
        >
          Project (Current → Target Age)
        </button>
        <button
          type="button"
          onClick={() => setMode('reverse')}
          className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'reverse'
              ? 'bg-[rgba(139,92,246,0.2)] text-[var(--primary-light)] border border-[var(--primary)]'
              : 'text-[var(--muted)] hover:text-[var(--text)] border border-transparent'
          }`}
        >
          Reverse (Current → Hatch Weight)
        </button>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-2 items-center bg-[var(--bg)] p-3.5 rounded-xl border border-[var(--border)] text-xs">
        <span className="font-semibold text-[var(--text-soft)]">Quick Examples:</span>
        <button
          type="button"
          onClick={() => {
            setMode('forward');
            setHatchWeight(2.2);
            setTargetAge(100);
          }}
          className="px-2.5 py-1 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-white border border-[var(--border)] font-mono text-[11px] transition-colors cursor-pointer"
        >
          2.2 kg Hatch → Age 100
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('forward');
            setHatchWeight(5.5);
            setTargetAge(50);
          }}
          className="px-2.5 py-1 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-white border border-[var(--border)] font-mono text-[11px] transition-colors cursor-pointer"
        >
          5.5 kg Hatch → Age 50
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('reverse');
            setCurrentWeight(22.0);
            setCurrentAge(100);
          }}
          className="px-2.5 py-1 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-white border border-[var(--border)] font-mono text-[11px] transition-colors cursor-pointer"
        >
          22.0 kg at Age 100 → Hatch
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('forward');
            setHatchWeight(2.2);
            setCurrentWeight(22.0);
            setCurrentAge(100);
            setTargetAge(100);
          }}
          className="ml-auto px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--muted)] hover:text-[var(--text)] text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mode === 'forward' ? (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
            <label
              htmlFor="pet-hatch-weight"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
            >
              Age-1 (Hatch) Weight (kg)
            </label>
            <input
              id="pet-hatch-weight"
              aria-label="Age-1 Hatch Weight in kg"
              type="number"
              min="0.01"
              step="0.01"
              value={hatchWeight}
              onChange={(e) => setHatchWeight(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
            />
            <span className="text-[11px] text-[var(--muted)] block">
              Weight of your pet when hatched at Age 1
            </span>
          </div>
        ) : (
          <>
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
              <label
                htmlFor="pet-current-weight"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
              >
                Current Pet Weight (kg)
              </label>
              <input
                id="pet-current-weight"
                aria-label="Current Pet Weight in kg"
                type="number"
                min="0.01"
                step="0.01"
                value={currentWeight}
                onChange={(e) => setCurrentWeight(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
              />
              <span className="text-[11px] text-[var(--muted)] block">
                Enter your pet's observed weight
              </span>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
              <label
                htmlFor="pet-current-age"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
              >
                Current Pet Age (1–500)
              </label>
              <input
                id="pet-current-age"
                aria-label="Current Pet Age between 1 and 500"
                type="number"
                min="1"
                max="500"
                step="1"
                value={currentAge}
                onChange={(e) => setCurrentAge(clampAge(parseInt(e.target.value, 10) || 1))}
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
              />
              <span className="text-[11px] text-[var(--muted)] block">
                Supported age range: 1 to 500
              </span>
            </div>
          </>
        )}

        {(mode === 'forward' || mode === 'project') && (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
            <label
              htmlFor="pet-target-age"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
            >
              Target Age (1–500)
            </label>
            <input
              id="pet-target-age"
              aria-label="Target Pet Age between 1 and 500"
              type="number"
              min="1"
              max="500"
              step="1"
              value={targetAge}
              onChange={(e) => setTargetAge(clampAge(parseInt(e.target.value, 10) || 1))}
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
            />
            <span className="text-[11px] text-[var(--muted)] block">
              Supported age range: 1 to 500
            </span>
          </div>
        )}
      </div>

      {/* Primary Result Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              {calculation.primaryLabel}
            </span>
            <p className="text-xs text-[var(--text-soft)]">
              {mode === 'reverse'
                ? `Computed from ${formatKg(currentWeight)} kg at Age ${calculation.safeCurrentAge}`
                : mode === 'project'
                ? `Projected from ${formatKg(currentWeight)} kg at Age ${calculation.safeCurrentAge}`
                : `Scaled linearly from ${formatKg(calculation.derivedHatchWeight)} kg Age-1 hatch weight`}
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <span className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--text)] tabular-nums">
              {formatKg(calculation.primaryValue)} kg
            </span>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5" />
            Growth Per Age (+1/11)
          </span>
          <div className="text-xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            +{calculation.gainPerAge.toFixed(3)} kg / age
          </div>
          <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
            Age-1 Hatch: {formatKg(calculation.derivedHatchWeight)} kg
          </div>
        </div>
      </div>

      {/* Milestone Table (Forward & Project Modes) */}
      {(mode === 'forward' || mode === 'project') && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] flex items-center gap-1.5">
              <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--primary-light)]" />
              Pet Weight Milestone Table (Ages 1–500)
            </h3>
            <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
              Base Hatch: {formatKg(calculation.derivedHatchWeight)} kg
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {calculation.milestones.map((m) => {
              const isSelectedTarget = m.age === calculation.safeTargetAge;
              return (
                <button
                  key={m.age}
                  type="button"
                  onClick={() => setTargetAge(m.age)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    isSelectedTarget
                      ? 'bg-[rgba(139,92,246,0.16)] border-[var(--primary)] text-[var(--text)]'
                      : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)] text-[var(--text-soft)]'
                  }`}
                >
                  <div className="text-[11px] font-mono text-[var(--muted)]">Age {m.age}</div>
                  <div className="text-sm font-extrabold font-mono text-[var(--text)] mt-0.5 tabular-nums">
                    {formatKg(m.weight)} kg
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Honest Formula & ±2% Accuracy Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs text-[var(--muted)] leading-relaxed">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-[var(--text-soft)]">Estimate Notice (~±2% Error):</strong> The Grow a Garden Wiki notes that this linear 1/11 hatch-weight scaling formula is an estimate with roughly ±2% error due to hidden decimal rounding in-game.
          </span>
        </div>
        <div className="font-mono text-[11px] text-[var(--text-soft)] pl-6">
          Forward: W = (hatchWeight / 11) × (targetAge + 10) · Project: W2 = currentWeight / (currentAge + 10) × (targetAge + 10) · Reverse: hatchWeight = currentWeight × 11 / (currentAge + 10)
        </div>
      </div>
    </div>
  );
}
