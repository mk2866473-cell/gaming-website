/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Info, RotateCcw, TrendingUp } from 'lucide-react';

export interface QuotaStepProjection {
  step: number;
  completedQuotaNumber: number;
  targetQuotaNumber: number;
  startingBaseline: number;
  baseIncrease: number;
  lowQuota: number;
  baselineQuota: number;
  highQuota: number;
}

export function calculateSingleQuotaStep(
  currentQuota: number,
  quotaNumber: number,
  rng: number
): number {
  const safeQuota = Math.max(0, Number.isFinite(currentQuota) ? currentQuota : 0);
  const safeNumber = Math.max(1, Math.round(Number.isFinite(quotaNumber) ? quotaNumber : 1));
  const steepness = 1 + Math.pow(safeNumber - 1, 2) / 16;
  return Math.floor(safeQuota + 100 * steepness * rng);
}

export function projectLethalCompanyQuotas(params: {
  currentQuota: number;
  currentQuotaNumber: number;
  cycles: number;
}): QuotaStepProjection[] {
  const startQuota = Math.max(0, Math.round(Number.isFinite(params.currentQuota) ? params.currentQuota : 130));
  const startNumber = Math.max(1, Math.round(Number.isFinite(params.currentQuotaNumber) ? params.currentQuotaNumber : 1));
  const cycles = Math.max(1, Math.min(25, Math.round(Number.isFinite(params.cycles) ? params.cycles : 5)));

  const rows: QuotaStepProjection[] = [];
  let rollingBaseline = startQuota;

  for (let i = 0; i < cycles; i++) {
    const completedQuotaNumber = startNumber + i;
    const steepness = 1 + Math.pow(completedQuotaNumber - 1, 2) / 16;
    const baseIncrease = 100 * steepness;

    const lowQuota = calculateSingleQuotaStep(rollingBaseline, completedQuotaNumber, 0.5);
    const baselineQuota = calculateSingleQuotaStep(rollingBaseline, completedQuotaNumber, 1.0);
    const highQuota = calculateSingleQuotaStep(rollingBaseline, completedQuotaNumber, 1.5);

    rows.push({
      step: i + 1,
      completedQuotaNumber,
      targetQuotaNumber: completedQuotaNumber + 1,
      startingBaseline: rollingBaseline,
      baseIncrease,
      lowQuota,
      baselineQuota,
      highQuota
    });

    rollingBaseline = baselineQuota;
  }

  return rows;
}

export default function LethalCompanyNextQuotaPredictor() {
  const [currentQuota, setCurrentQuota] = useState<number>(130);
  const [currentQuotaNumber, setCurrentQuotaNumber] = useState<number>(1);
  const [cycles, setCycles] = useState<number>(5);

  const projections = useMemo(
    () =>
      projectLethalCompanyQuotas({
        currentQuota,
        currentQuotaNumber,
        cycles
      }),
    [currentQuota, currentQuotaNumber, cycles]
  );

  const nextStep = projections[0];

  const handleReset = () => {
    setCurrentQuota(130);
    setCurrentQuotaNumber(1);
    setCycles(5);
  };

  return (
    <div className="space-y-6">
      {/* Planning Disclaimer & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-xs">
        <div className="flex items-start gap-2 text-[var(--text-soft)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            In game the increase is randomised by a curve of roughly ±50% and ship furniture luck can nudge it, so the range is a planning range, not a guarantee.
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset (Quota #1: $130)</span>
        </button>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="lc-current-quota" className="text-xs font-semibold text-[var(--text-soft)] block">
            Current Quota Amount ($)
          </label>
          <input
            id="lc-current-quota"
            aria-label="Current quota amount"
            type="number"
            min={0}
            step={1}
            value={currentQuota}
            onChange={(e) => setCurrentQuota(Math.max(0, parseInt(e.target.value, 10) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Starting quota #1 is $130
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="lc-quota-number" className="text-xs font-semibold text-[var(--text-soft)] block">
            Quota # Just Completed
          </label>
          <input
            id="lc-quota-number"
            aria-label="Quota number just completed"
            type="number"
            min={1}
            max={99}
            step={1}
            value={currentQuotaNumber}
            onChange={(e) => setCurrentQuotaNumber(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            1 = first quota completed
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="lc-cycles" className="text-xs font-semibold text-[var(--text-soft)] block">
            Cycles to Project (N)
          </label>
          <input
            id="lc-cycles"
            aria-label="Number of quota cycles to project"
            type="number"
            min={1}
            max={25}
            step={1}
            value={cycles}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              setCycles(Number.isNaN(parsed) ? 1 : Math.max(1, Math.min(25, parsed)));
            }}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Default 5 future quotas (1–25)
          </span>
        </div>
      </div>

      {/* Next Quota Summary Cards */}
      {nextStep && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
            <span className="text-xs font-semibold text-[var(--muted)] block">
              Next Quota #{nextStep.targetQuotaNumber} — Low (×0.5)
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
              ${nextStep.lowQuota.toLocaleString()}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
              floor({nextStep.startingBaseline} + {(nextStep.baseIncrease * 0.5).toFixed(2)})
            </span>
          </div>

          <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 space-y-1.5">
            <span className="text-xs font-semibold text-[var(--primary-light)] flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              Next Quota #{nextStep.targetQuotaNumber} — Baseline (×1.0)
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
              ${nextStep.baselineQuota.toLocaleString()}
            </div>
            <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
              floor({nextStep.startingBaseline} + {nextStep.baseIncrease.toFixed(2)})
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-cyan-500/40 rounded-xl p-5 space-y-1.5">
            <span className="text-xs font-semibold text-cyan-400 block">
              Next Quota #{nextStep.targetQuotaNumber} — High (×1.5)
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-400 tabular-nums">
              ${nextStep.highQuota.toLocaleString()}
            </div>
            <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
              floor({nextStep.startingBaseline} + {(nextStep.baseIncrease * 1.5).toFixed(2)})
            </span>
          </div>
        </div>
      )}

      {/* Multi-Cycle Projection Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--text)]">
            Next {projections.length} Quota Cycles Projection
          </h2>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Low / High computed per step from previous Baseline
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] uppercase">
                <th className="py-3 px-4">Target Quota</th>
                <th className="py-3 px-4">Prev Baseline</th>
                <th className="py-3 px-4">Low (×0.5)</th>
                <th className="py-3 px-4 text-[var(--primary-light)]">Baseline (×1.0)</th>
                <th className="py-3 px-4 text-cyan-400">High (×1.5)</th>
              </tr>
            </thead>
            <tbody>
              {projections.map((row) => (
                <tr
                  key={row.step}
                  className="border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--surface)]/50 transition-colors"
                >
                  <td className="py-3 px-4 font-bold text-[var(--text)]">
                    Quota #{row.targetQuotaNumber}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-soft)]">
                    ${row.startingBaseline.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-soft)]">
                    ${row.lowQuota.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-bold text-[var(--primary-light)]">
                    ${row.baselineQuota.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-bold text-cyan-400">
                    ${row.highQuota.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
