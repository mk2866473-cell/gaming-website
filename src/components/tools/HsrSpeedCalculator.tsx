/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Gauge, RotateCcw, ShieldCheck, Target, Zap } from 'lucide-react';
import {
  AV_NUMERATOR,
  HSR_SPEED_BREAKPOINTS,
  calculateHsrSpeed
} from '../../data/hsrCombatData';

export default function HsrSpeedCalculator() {
  const [spd, setSpd] = useState<number>(134);
  const [actionAdvancePct, setActionAdvancePct] = useState<number>(0);
  const [targetActionValue, setTargetActionValue] = useState<number>(62.5);

  const handleReset = () => {
    setSpd(134);
    setActionAdvancePct(0);
    setTargetActionValue(62.5);
  };

  const result = useMemo(
    () =>
      calculateHsrSpeed({
        spd,
        actionAdvancePct,
        targetActionValue
      }),
    [spd, actionAdvancePct, targetActionValue]
  );

  const meetsTarget = result.spdDeltaToTarget >= -0.005;

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            SPD to Action Value &amp; Target SPD Converter
          </h2>
          <p className="text-xs text-[var(--muted)] font-mono tabular-nums">
            Action Value = 10,000 / SPD · First Action AV = (10,000 / SPD) × (1 − Advance%)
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

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* SPD Input */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Gauge className="w-4 h-4 text-[var(--accent)]" />
            <span>Character Speed (SPD)</span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="hsr-spd-input"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>In-Combat SPD</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">≥ 1</span>
            </label>
            <input
              id="hsr-spd-input"
              type="number"
              min={1}
              step={1}
              value={spd}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                setSpd(Number.isNaN(parsed) ? 1 : Math.max(1, parsed));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {HSR_SPEED_BREAKPOINTS.map((bp) => {
              const active = Math.abs(spd - bp.spd) < 0.01;
              return (
                <button
                  key={bp.spd}
                  type="button"
                  onClick={() => setSpd(bp.spd)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {bp.spd} SPD
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Action Advance % */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Zap className="w-4 h-4 text-[var(--primary-light)]" />
            <span>First Action Advance (Optional)</span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="hsr-advance-input"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Action Advance %</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">0 – 100%</span>
            </label>
            <input
              id="hsr-advance-input"
              type="number"
              min={0}
              max={100}
              step={1}
              value={actionAdvancePct}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                setActionAdvancePct(
                  Number.isNaN(parsed) ? 0 : Math.min(100, Math.max(0, parsed))
                );
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
            />
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            Applies to the first action only (for example, 40% advance at battle start reduces Turn 1 AV by 40%).
          </p>
        </div>

        {/* Target Action Value */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Target className="w-4 h-4 text-[var(--accent)]" />
            <span>Reverse Target Action Value</span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="hsr-target-av-input"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Target Action Value (AV)</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">≥ 1</span>
            </label>
            <input
              id="hsr-target-av-input"
              type="number"
              min={1}
              step={0.5}
              value={targetActionValue}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                setTargetActionValue(Number.isNaN(parsed) ? 1 : Math.max(1, parsed));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
            />
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            Computes <span className="font-mono">10,000 / Target AV</span> to find the exact SPD needed per action.
          </p>
        </div>
      </div>

      {/* Output KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--accent)]/60 rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Standard Action Value
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {result.baseActionValue.toFixed(2)} AV
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            10,000 / {result.spd} SPD
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            First Action Value ({result.actionAdvancePct}% Adv.)
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.firstActionValue.toFixed(2)} AV
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.actionAdvancePct > 0
              ? `Saved ${result.avSavedFirstAction.toFixed(2)} AV on Turn 1`
              : 'No first-action advance applied'}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            SPD Required for {result.targetActionValue} AV
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.requiredSpdForTargetAv.toFixed(2)} SPD
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Whole SPD ceiling: {Math.ceil(result.requiredSpdForTargetAv)} SPD
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Current SPD vs Target AV
          </span>
          <div
            className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
              meetsTarget ? 'text-[var(--accent)]' : 'text-[var(--primary-light)]'
            }`}
          >
            {result.spdDeltaToTarget >= 0
              ? `+${result.spdDeltaToTarget.toFixed(2)}`
              : result.spdDeltaToTarget.toFixed(2)}{' '}
            SPD
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {meetsTarget
              ? 'Target Action Value reached'
              : `Need ${(result.requiredSpdForTargetAv - result.spd).toFixed(2)} more SPD`}
          </div>
        </div>
      </div>

      {/* Common SPD Breakpoints Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Common Honkai: Star Rail SPD Breakpoints Reference
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
            AV = {AV_NUMERATOR.toLocaleString()} / SPD
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)] font-mono">
                <th className="py-2.5 pr-4 font-semibold">SPD Breakpoint</th>
                <th className="py-2.5 px-4 font-semibold">Action Value (AV)</th>
                <th className="py-2.5 pl-4 font-semibold">Combat Significance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {HSR_SPEED_BREAKPOINTS.map((row) => (
                <tr
                  key={row.spd}
                  className="hover:bg-[var(--surface)]/70 transition-colors"
                >
                  <td className="py-3 pr-4 font-mono font-bold tabular-nums text-[var(--primary-light)]">
                    <button
                      type="button"
                      onClick={() => setSpd(row.spd)}
                      className="hover:text-[var(--accent)] cursor-pointer text-left"
                    >
                      {row.spd} SPD
                    </button>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold tabular-nums text-[var(--text)]">
                    {row.actionValue.toFixed(2)} AV
                  </td>
                  <td className="py-3 pl-4 text-[var(--text-soft)]">
                    {row.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mechanics Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text)]">Action Value &amp; First-Turn Advance:</strong>{' '}
          Standard turns occur every <span className="font-mono">10,000 / SPD</span> Action Value. When an effect advances your first action by <span className="font-mono">p%</span>, only the initial Action Value shrinks to <span className="font-mono">(10,000 / SPD) × (1 − p / 100)</span>, while subsequent turns resume at the full base Action Value.
        </p>
      </div>
    </div>
  );
}
