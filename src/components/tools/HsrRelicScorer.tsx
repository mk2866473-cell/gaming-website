/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Award, RotateCcw, ShieldCheck, Sliders, AlertTriangle } from 'lucide-react';
import {
  HSR_SUBSTAT_BENCHMARKS,
  HsrRelicSubstatInput,
  HsrSubstatId,
  MAX_RELIC_TOTAL_ROLLS,
  MAX_SINGLE_STAT_ROLLS,
  calculateHsrRelicScore
} from '../../data/hsrCombatData';

const DEFAULT_SUBSTATS: HsrRelicSubstatInput[] = [
  { statId: 'crit_rate', value: 9.72 },
  { statId: 'crit_dmg', value: 19.44 },
  { statId: 'spd', value: 5.2 },
  { statId: 'atk_pct', value: 4.75 }
];

export default function HsrRelicScorer() {
  const [substats, setSubstats] = useState<HsrRelicSubstatInput[]>(DEFAULT_SUBSTATS);

  const handleReset = () => {
    setSubstats(DEFAULT_SUBSTATS.map((s) => ({ ...s })));
  };

  const updateStatId = (index: number, statId: HsrSubstatId) => {
    setSubstats((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, statId } : item))
    );
  };

  const updateStatValue = (index: number, raw: string) => {
    const parsed = parseFloat(raw);
    const nextVal = Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
    setSubstats((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, value: nextVal } : item))
    );
  };

  const evaluation = useMemo(() => calculateHsrRelicScore(substats), [substats]);

  const rollCapPct = Math.min(
    100,
    (evaluation.totalMaxRollEquivalents / MAX_RELIC_TOTAL_ROLLS) * 100
  );

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            +15 Relic Substat Roll Quality &amp; Score Evaluator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Enter up to 4 relic substats and values to measure max-roll equivalents against exact 5★ benchmarks (9 total rolls max on a +15 relic).
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* 4 Substat Input Rows + Per-Substat Roll Quality */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Sliders className="w-4 h-4 text-[var(--primary-light)]" />
            <span>Relic Substats &amp; Live Roll Quality</span>
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
            CRIT Rate &amp; CRIT DMG weighted 1.00× (highest)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {substats.map((slot, index) => {
            const evalRow = evaluation.substats[index];
            const isCrit = slot.statId === 'crit_rate' || slot.statId === 'crit_dmg';

            return (
              <div
                key={index}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
              >
                {/* Substat Type */}
                <div className="lg:col-span-4 space-y-1">
                  <label
                    htmlFor={`hsr-relic-stat-${index}`}
                    className="text-[11px] font-medium text-[var(--muted)] block"
                  >
                    Substat {index + 1}
                  </label>
                  <select
                    id={`hsr-relic-stat-${index}`}
                    value={slot.statId}
                    onChange={(e) => updateStatId(index, e.target.value as HsrSubstatId)}
                    className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)] focus:outline-none cursor-pointer"
                  >
                    {HSR_SUBSTAT_BENCHMARKS.map((bench) => (
                      <option key={bench.id} value={bench.id}>
                        {bench.label}
                        {bench.maxRoll !== null ? ` (max ${bench.maxRoll}${bench.unit})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Entered Value */}
                <div className="lg:col-span-3 space-y-1">
                  <label
                    htmlFor={`hsr-relic-val-${index}`}
                    className="text-[11px] font-medium text-[var(--muted)] flex items-center justify-between gap-1"
                  >
                    <span>Value</span>
                    <span className="font-mono text-[10px] text-[var(--muted)] tabular-nums">
                      {evalRow.unit ? 'Percent (%)' : 'Flat'}
                    </span>
                  </label>
                  <input
                    id={`hsr-relic-val-${index}`}
                    type="number"
                    min={0}
                    step={slot.statId === 'spd' ? 0.1 : 0.01}
                    value={slot.value}
                    onChange={(e) => updateStatValue(index, e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
                  />
                </div>

                {/* Roll Quality Readout */}
                <div className="lg:col-span-5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className={isCrit ? 'text-[var(--accent)] font-bold' : 'text-[var(--text)] font-semibold'}>
                      {evalRow.maxRollBenchmark !== null
                        ? `${evalRow.maxRollEquivalents.toFixed(2)} max rolls`
                        : '0.00 weighted'}
                    </span>
                    <span className="text-[11px] text-[var(--muted)]">
                      {evalRow.maxRollBenchmark !== null
                        ? `Wt ${evalRow.weight.toFixed(2)}× · +${evalRow.weightedPoints.toFixed(1)} pts`
                        : evalRow.rollTierLabel}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg)] border border-[var(--border)] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isCrit ? 'bg-[var(--accent)]' : 'bg-[var(--primary)]'
                      }`}
                      style={{ width: `${evalRow.singleStatCapPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[var(--muted)] tabular-nums">
                    <span>
                      {evalRow.maxRollBenchmark !== null
                        ? `Benchmark: ${evalRow.maxRollBenchmark}${evalRow.unit}/roll`
                        : 'Filler flat stat'}
                    </span>
                    <span>
                      {evalRow.maxRollBenchmark !== null
                        ? `${evalRow.singleStatCapPct.toFixed(0)}% of ${MAX_SINGLE_STAT_ROLLS}-roll stat cap`
                        : 'Not benchmarked'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {evaluation.exceedsNineRollCap && (
          <div className="bg-[var(--surface)] border border-[var(--primary)]/70 rounded-xl p-3 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
            <AlertTriangle className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
            <p>
              Entered values equal <strong className="font-mono text-[var(--text)]">{evaluation.totalMaxRollEquivalents.toFixed(2)}</strong> max-roll equivalents, which exceeds the <strong className="font-mono text-[var(--text)]">{MAX_RELIC_TOTAL_ROLLS}-roll maximum</strong> possible on a single +15 5★ relic. Double-check your substat inputs.
            </p>
          </div>
        )}
      </div>

      {/* Primary Relic Score KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--accent)]/60 rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Relic Score
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {evaluation.totalScore.toFixed(1)} / 100
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            CRIT Rate &amp; CRIT DMG weighted highest (1.00×)
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Relic Tier Rating
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)] flex items-center gap-2">
            <Award className="w-6 h-6 text-[var(--primary-light)] shrink-0" />
            <span>{evaluation.grade}</span>
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            SSS ≥ 78 · SS ≥ 65 · S ≥ 52 · A ≥ 38
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Max-Roll Equivalents
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {evaluation.totalMaxRollEquivalents.toFixed(2)} / {MAX_RELIC_TOTAL_ROLLS}
          </div>
          <div className="h-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden mt-1.5">
            <div
              className="h-full rounded-full bg-[var(--primary)]"
              style={{ width: `${rollCapPct}%` }}
            />
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Relic CRIT Value (CV)
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {evaluation.critValue.toFixed(1)} CV
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            2 × CRIT Rate + CRIT DMG
          </div>
        </div>
      </div>

      {/* 9-Roll Maximum & Exact Benchmarks Reference Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
            <span>Why +15 Relics Have a 9-Roll Maximum</span>
          </h3>
          <p className="text-xs text-[var(--text-soft)] leading-relaxed">
            A 5★ Honkai: Star Rail relic drops at +0 with either <strong>3 base substats</strong> (requiring the +3 upgrade to unlock the 4th line) or <strong>4 base substats</strong> (a &ldquo;4-liner&rdquo;). Leveling to +15 grants 5 upgrade milestones (+3, +6, +9, +12, +15). A 4-liner starts with 4 base rolls and adds all 5 upgrades for <strong>4 + 5 = 9 total rolls maximum</strong> (with any single substat capped at 1 base + 5 upgrades = 6 rolls).
          </p>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums pt-1">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">3-Line Drop at +15</span>
              <span className="text-sm font-bold text-[var(--text)]">3 base + 4 upgrades + unlock = 8 rolls</span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">4-Line Drop at +15</span>
              <span className="text-sm font-bold text-[var(--accent)]">4 base + 5 upgrades = 9 rolls max</span>
            </div>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Exact 5★ Substat Max-Roll Benchmarks &amp; Weights
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)] font-mono">
                  <th className="py-2 pr-3 font-semibold">Substat</th>
                  <th className="py-2 px-3 font-semibold">Max Roll</th>
                  <th className="py-2 pl-3 font-semibold text-right">Score Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60 font-mono tabular-nums">
                {HSR_SUBSTAT_BENCHMARKS.filter((b) => b.maxRoll !== null).map((bench) => (
                  <tr key={bench.id}>
                    <td className="py-2 pr-3 font-sans font-medium text-[var(--text)]">
                      {bench.label}
                    </td>
                    <td className="py-2 px-3 text-[var(--accent)] font-bold">
                      {bench.maxRoll}{bench.unit}
                    </td>
                    <td className="py-2 pl-3 text-right text-[var(--primary-light)]">
                      {bench.weight.toFixed(2)}×
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
