/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import { calculateOsrsProbability } from '../../data/osrsProbabilityData';

export default function OsrsDropRateCalculator() {
  const [denominatorRaw, setDenominatorRaw] = useState<string>('100');
  const [killsDoneRaw, setKillsDoneRaw] = useState<string>('0');
  const [nextKillsRaw, setNextKillsRaw] = useState<string>('100');

  const parsedDenom = denominatorRaw.trim() === '' ? 1 : Number(denominatorRaw);
  const parsedDone = killsDoneRaw.trim() === '' ? 0 : Number(killsDoneRaw);
  const parsedNext = nextKillsRaw.trim() === '' ? 0 : Number(nextKillsRaw);

  const invalidDenom = !Number.isFinite(parsedDenom) || parsedDenom < 1;

  const result = useMemo(
    () =>
      calculateOsrsProbability({
        denominatorX: !invalidDenom ? parsedDenom : 1,
        completedCount: Number.isFinite(parsedDone) && parsedDone >= 0 ? parsedDone : 0,
        plannedCount: Number.isFinite(parsedNext) && parsedNext >= 0 ? parsedNext : 0
      }),
    [invalidDenom, parsedDenom, parsedDone, parsedNext]
  );

  const handleReset = () => {
    setDenominatorRaw('100');
    setKillsDoneRaw('0');
    setNextKillsRaw('100');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Drop Rate &amp; Dry Streak Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Enter any user-provided drop rate (&ldquo;1 in X&rdquo;), kills already done, and
            next N kills to compute drop chance, expected kills, and dry probability.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Inputs (User-Entered Only — No Drop Table) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-drop-denom"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Drop Rate (&ldquo;1 in X&rdquo;)
              </label>
              <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                p = {(result.p * 100).toFixed(4)}%
              </span>
            </div>
            <input
              id="osrs-drop-denom"
              type="number"
              min={1}
              step="any"
              value={denominatorRaw}
              onChange={(e) => setDenominatorRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
            {invalidDenom && (
              <p className="text-[11px] text-amber-400">Enter X ≥ 1 (e.g. 512).</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-drop-done"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Kills Already Done
            </label>
            <input
              id="osrs-drop-done"
              type="number"
              min={0}
              step={1}
              value={killsDoneRaw}
              onChange={(e) => setKillsDoneRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-drop-next"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Next N Kills Planned
            </label>
            <input
              id="osrs-drop-next"
              type="number"
              min={0}
              step={1}
              value={nextKillsRaw}
              onChange={(e) => setNextKillsRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Chance By Now ({result.completedCount.toLocaleString()} kills)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {(result.chanceByNow * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            1 − (1 − 1/{result.denominatorX.toLocaleString()})^{result.completedCount}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Chance in Next {result.plannedCount.toLocaleString()} Kills
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {(result.chanceInNextN * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Combined ({result.totalCount.toLocaleString()}):{' '}
            {(result.chanceCombined * 100).toFixed(2)}%
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Expected Kills to Drop (1/p)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.expectedTrials.toLocaleString(undefined, {
              maximumFractionDigits: 2
            })}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            1 ÷ (1/{result.denominatorX.toLocaleString()})
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Expected Kills Remaining
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.expectedRemainingMemoryless.toLocaleString(undefined, {
              maximumFractionDigits: 2
            })}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            To 1/p mark:{' '}
            {result.remainingToExpectedMilestone.toLocaleString(undefined, {
              maximumFractionDigits: 2
            })}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 sm:col-span-2 lg:col-span-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Dry Chance (No Drop)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {(result.dryChanceCombined * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            By now: {(result.dryChanceByNow * 100).toFixed(2)}% · Next N:{' '}
            {(result.dryChanceNextN * 100).toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Formula Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Independent Geometric Probability:</strong>{' '}
          <code className="text-[var(--primary-light)]">
            P(≥1 drop in N) = 1 − (1 − p)^N
          </code>
          , <code className="text-[var(--primary-light)]">Expected = 1/p</code>, and{' '}
          <code className="text-[var(--accent)]">P(dry for N) = (1 − p)^N</code> where{' '}
          <code>p = 1/X</code>. Because OSRS drop rolls are memoryless, expected additional
          kills from any point remains <code>1/p</code>. No drop table is hardcoded.
        </p>
      </div>
    </div>
  );
}
