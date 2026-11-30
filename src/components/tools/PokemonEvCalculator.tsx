/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  DEFAULT_INVERSE_EV_INPUT,
  EvNatureMultiplier,
  EvStatType,
  InverseEvInput,
  MAX_EV_PER_STAT,
  MAX_IV,
  MAX_TOTAL_EV,
  clampStatInt,
  solveMinimumEvForTarget
} from '../../data/pokemonStatData';

const NATURE_OPTIONS: { value: EvNatureMultiplier; label: string; short: string }[] = [
  { value: 1.1, label: 'Boosting (+10% / 1.1×)', short: '1.1× (+)' },
  { value: 1.0, label: 'Neutral (1.0×)', short: '1.0×' },
  { value: 0.9, label: 'Hindering (−10% / 0.9×)', short: '0.9× (−)' }
];

export default function PokemonEvCalculator() {
  const [input, setInput] = useState<InverseEvInput>(DEFAULT_INVERSE_EV_INPUT);

  const result = useMemo(() => solveMinimumEvForTarget(input), [input]);

  const handleStatTypeChange = (statType: EvStatType) => {
    setInput((prev) => ({
      ...prev,
      statType,
      natureMultiplier: statType === 'hp' ? 1.0 : prev.natureMultiplier
    }));
  };

  const handleReset = () => {
    setInput(DEFAULT_INVERSE_EV_INPUT);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Inverse Target-Stat EV Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Find the smallest EV investment (multiple of 4, 0–252) needed to reach your target stat within the {MAX_TOTAL_EV} total EV cap.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Stat Type */}
          <div className="md:col-span-4 space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Stat Type
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleStatTypeChange('hp')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                  input.statType === 'hp'
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                HP Stat
              </button>
              <button
                type="button"
                onClick={() => handleStatTypeChange('other')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                  input.statType === 'other'
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                Atk / Def / SpA / SpD / Spe
              </button>
            </div>
          </div>

          {/* Target Stat */}
          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="ev-target-stat"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Target Stat
            </label>
            <input
              id="ev-target-stat"
              type="number"
              min={1}
              max={999}
              value={input.targetStat}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  targetStat: clampStatInt(Number(e.target.value) || 1, 1, 999)
                }))
              }
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>

          {/* Level */}
          <div className="md:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ev-level"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Level (1–100)
              </label>
              <div className="flex gap-1">
                {[50, 100].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setInput((prev) => ({ ...prev, level: lv }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                      input.level === lv
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    Lv{lv}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="ev-level"
              type="number"
              min={1}
              max={100}
              value={input.level}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  level: clampStatInt(Number(e.target.value) || 1, 1, 100)
                }))
              }
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* Base Stat */}
          <div className="md:col-span-2 space-y-1.5">
            <label
              htmlFor="ev-base-stat"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Base Stat
            </label>
            <input
              id="ev-base-stat"
              type="number"
              min={1}
              max={255}
              value={input.base}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  base: clampStatInt(Number(e.target.value) || 1, 1, 255)
                }))
              }
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-4 border-t border-[var(--border)]">
          {/* IV */}
          <div className="md:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ev-iv"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                IV (0–31)
              </label>
              <div className="flex gap-1">
                {[0, 31].map((ivVal) => (
                  <button
                    key={ivVal}
                    type="button"
                    onClick={() => setInput((prev) => ({ ...prev, iv: ivVal }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                      input.iv === ivVal
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {ivVal}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="ev-iv"
              type="number"
              min={0}
              max={MAX_IV}
              value={input.iv}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  iv: clampStatInt(Number(e.target.value) || 0, 0, MAX_IV)
                }))
              }
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* Nature Multiplier (non-HP) OR Shedinja toggle (HP) */}
          <div className="md:col-span-5 space-y-1.5">
            {input.statType === 'other' ? (
              <>
                <span className="text-xs font-semibold text-[var(--text-soft)] block">
                  Nature Multiplier (Non-HP Only)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {NATURE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setInput((prev) => ({ ...prev, natureMultiplier: opt.value }))
                      }
                      className={`py-2 px-2.5 rounded-xl text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                        input.natureMultiplier === opt.value
                          ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                      }`}
                    >
                      {opt.short}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <span className="text-xs font-semibold text-[var(--text-soft)] block">
                  HP Special Rule
                </span>
                <label className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isShedinja}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isShedinja: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>Shedinja Mode (HP fixed at 1)</span>
                </label>
              </>
            )}
          </div>

          {/* Optional Other Allocated EVs */}
          <div className="md:col-span-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ev-other-allocated"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Other Allocated EVs (0–508)
              </label>
              <span className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {result.remainingBudget} free
              </span>
            </div>
            <input
              id="ev-other-allocated"
              type="number"
              min={0}
              max={508}
              value={input.otherAllocatedEvs}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  otherAllocatedEvs: clampStatInt(Number(e.target.value) || 0, 0, 508)
                }))
              }
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
        </div>
      </div>

      {/* Output Banner / Result Cards */}
      {result.possible && result.requiredEv !== null && result.resultingStat !== null ? (
        <div className="space-y-4">
          <div className="bg-[var(--bg)] border border-emerald-500/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Target Stat {result.targetStat} Achievable
                </h3>
                <p className="text-xs text-[var(--text-soft)]">
                  Invest at least{' '}
                  <strong className="font-mono text-emerald-400">{result.requiredEv} EVs</strong>{' '}
                  to reach{' '}
                  <strong className="font-mono text-[var(--text)]">{result.resultingStat}</strong>{' '}
                  (total team EVs: {result.totalAllocatedIfApplied} / {MAX_TOTAL_EV}).
                </p>
              </div>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--muted)] whitespace-nowrap shrink-0">
              {result.remainingAfter} EVs remaining
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--primary)]/40 rounded-2xl p-4 space-y-1">
              <span className="text-xs font-medium text-[var(--muted)] block">
                Minimum Required EV
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {result.requiredEv} EVs
              </div>
              <span className="text-xs text-[var(--muted)] block">
                Smallest multiple of 4 (0–252)
              </span>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
              <span className="text-xs font-medium text-[var(--muted)] block">
                Resulting Stat
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
                {result.resultingStat}
              </div>
              <span className="text-xs text-[var(--muted)] block">
                Target requested: {result.targetStat}
              </span>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
              <span className="text-xs font-medium text-[var(--muted)] block">
                Total Spread EVs
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {result.totalAllocatedIfApplied} / {MAX_TOTAL_EV}
              </div>
              <span className="text-xs text-[var(--muted)] block">
                Includes {result.otherAllocatedEvs} other EVs
              </span>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
              <span className="text-xs font-medium text-[var(--muted)] block">
                Stat Range (0–252 EV)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {result.minStatAt0}–{result.maxStatAt252}
              </div>
              <span className="text-xs text-[var(--muted)] block">
                Budget cap max: {result.maxAchievableWithinBudget}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-[var(--bg)] border border-rose-500/45 rounded-2xl p-5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-rose-300">
                Impossible Target ({result.targetStat} Unreachable)
              </h3>
              {result.impossibleReason === 'shedinja-fixed' && (
                <p className="text-xs text-[var(--text-soft)]">
                  Shedinja HP is hardcoded to <strong>1</strong> regardless of EVs or Level. Maximum achievable HP is{' '}
                  <strong className="font-mono text-[var(--text)]">1</strong>.
                </p>
              )}
              {result.impossibleReason === 'above-252-cap' && (
                <p className="text-xs text-[var(--text-soft)]">
                  Even at the maximum <strong className="font-mono">252 EVs</strong>, this stat reaches at most{' '}
                  <strong className="font-mono text-[var(--text)]">{result.maxStatAt252}</strong>
                  {result.otherAllocatedEvs > 0
                    ? ` (and ${result.maxAchievableWithinBudget} within your remaining ${result.remainingBudget} EV budget)`
                    : ''}.
                </p>
              )}
              {result.impossibleReason === 'exceeds-510-total' && (
                <p className="text-xs text-[var(--text-soft)]">
                  Reaching {result.targetStat} requires{' '}
                  <strong className="font-mono">{result.unconstrainedEvNeeded} EVs</strong>, which totals{' '}
                  <strong className="font-mono text-rose-300">
                    {(result.unconstrainedEvNeeded ?? 0) + result.otherAllocatedEvs} EVs
                  </strong>{' '}
                  and exceeds the {MAX_TOTAL_EV} EV limit. With {result.maxAffordableEv} affordable EVs, maximum achievable stat is{' '}
                  <strong className="font-mono text-[var(--text)]">{result.maxAchievableWithinBudget}</strong>{' '}
                  (unconstrained 252 EV max: {result.maxStatAt252}).
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
              <span className="text-xs font-medium text-[var(--muted)] block">
                Max Achievable (Budget)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-amber-300">
                {result.maxAchievableWithinBudget}
              </div>
              <span className="text-xs text-[var(--muted)] block">
                At {result.maxAffordableEv} EVs ({result.remainingBudget} remaining)
              </span>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
              <span className="text-xs font-medium text-[var(--muted)] block">
                Max Achievable (252 EVs)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {result.maxStatAt252}
              </div>
              <span className="text-xs text-[var(--muted)] block">
                Uncapped by other EVs
              </span>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
              <span className="text-xs font-medium text-[var(--muted)] block">
                Uninvested Stat (0 EVs)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-soft)]">
                {result.minStatAt0}
              </div>
              <span className="text-xs text-[var(--muted)] block">
                Baseline at Base {result.base} / IV {result.iv}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* EV Breakpoint Reference Strip */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
            <Calculator className="w-4 h-4 text-[var(--primary-light)]" />
            <span>EV Breakpoints at Level {result.level} (Base {result.base}, IV {result.iv})</span>
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            Click any breakpoint to set target
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {result.statSteps.map((step) => {
            const isRequired = result.possible && result.requiredEv === step.ev;
            return (
              <button
                key={`${step.ev}-${step.stat}`}
                type="button"
                onClick={() => setInput((prev) => ({ ...prev, targetStat: step.stat }))}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                  isRequired
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-white font-bold'
                    : step.affordable
                      ? 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] opacity-50'
                }`}
              >
                {step.ev} EV → {step.stat}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
