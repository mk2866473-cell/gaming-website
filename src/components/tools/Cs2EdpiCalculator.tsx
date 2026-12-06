/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Info,
  MousePointerClick,
  RotateCcw,
  Ruler,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  CS2_EDPI_PRO_REFERENCE,
  buildCs2DpiEquivalentRows,
  calculateCs2EdpiMetrics,
} from '../../data/cs2SensitivityData';

interface EdpiPreset {
  id: string;
  label: string;
  dpi: number;
  sens: number;
}

const EDPI_PRESETS: EdpiPreset[] = [
  { id: '800-100', label: '800 DPI × 1.0 (800 eDPI · 51.95 cm)', dpi: 800, sens: 1.0 },
  { id: '400-200', label: '400 DPI × 2.0 (800 eDPI · 51.95 cm)', dpi: 400, sens: 2.0 },
  { id: '800-125', label: '800 DPI × 1.25 (1,000 eDPI · 41.56 cm)', dpi: 800, sens: 1.25 },
  { id: '800-pro-median', label: '800 DPI × 1.04 (832 eDPI · 51.7 cm Pro Median)', dpi: 800, sens: 1.04 },
];

const QUICK_DPIS = [400, 800, 1200, 1600, 3200];

export default function Cs2EdpiCalculator() {
  const [dpiInput, setDpiInput] = useState<string>('800');
  const [sensInput, setSensInput] = useState<string>('1.0');
  const [newDpiInput, setNewDpiInput] = useState<string>('1600');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedDpi = useMemo(() => {
    const val = parseInt(dpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 800;
    return Math.min(32000, val);
  }, [dpiInput]);

  const parsedSens = useMemo(() => {
    const val = parseFloat(sensInput);
    if (!Number.isFinite(val) || val <= 0) return 1.0;
    return Math.min(50, val);
  }, [sensInput]);

  const parsedNewDpi = useMemo(() => {
    const val = parseInt(newDpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 1600;
    return Math.min(32000, val);
  }, [newDpiInput]);

  const metrics = useMemo(
    () => calculateCs2EdpiMetrics(parsedDpi, parsedSens),
    [parsedDpi, parsedSens]
  );

  // DPI-change helper: same cm/360 at a new DPI
  const helperNewSens = useMemo(() => {
    // newSens = currentSens * (currentDpi / newDpi)
    const sens = parsedSens * (parsedDpi / parsedNewDpi);
    return {
      sensitivity: sens,
      sensitivity2dp: sens.toFixed(2),
      sensitivity3dp: sens.toFixed(3),
    };
  }, [parsedSens, parsedDpi, parsedNewDpi]);

  // Full table of equivalent sensitivities across common hardware DPIs
  const dpiEquivalentRows = useMemo(
    () => buildCs2DpiEquivalentRows(metrics.cmPer360),
    [metrics.cmPer360]
  );

  const applyPreset = (dpi: number, sens: number) => {
    setDpiInput(String(dpi));
    setSensInput(String(sens));
  };

  const handleReset = () => {
    applyPreset(800, 1.0);
    setNewDpiInput('1600');
  };

  const handleCopy = async () => {
    const lines = [
      `CS2 eDPI & cm/360 (${parsedDpi} DPI × ${parsedSens})`,
      `eDPI: ${metrics.edpi.toFixed(1).replace(/\.0$/, '')}`,
      `cm/360: ${metrics.cmPer360Formatted} cm (shows ≈ ${metrics.cmPer360Approx} cm)`,
      `Inches/360: ${metrics.inchesPer360.toFixed(2)} in/360`,
      `Pro Reference Comparison (${CS2_EDPI_PRO_REFERENCE.sourceLabel}): ${metrics.proComparisonLabel}`,
      `DPI Change Helper: @ ${parsedNewDpi} DPI → Sens ${helperNewSens.sensitivity2dp} (cm/360 unchanged)`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  // Visual scale mapping across 20 cm to 90 cm/360
  const minScale = 20;
  const maxScale = 90;
  const clampPct = (cm: number) =>
    Math.max(0, Math.min(100, ((cm - minScale) / (maxScale - minScale)) * 100));

  const userPct = clampPct(metrics.cmPer360);
  const q1Pct = clampPct(CS2_EDPI_PRO_REFERENCE.middleHalfMinCm360); // 42.2 cm
  const medianPct = clampPct(CS2_EDPI_PRO_REFERENCE.medianCm360); // 51.7 cm
  const q3Pct = clampPct(CS2_EDPI_PRO_REFERENCE.middleHalfMaxCm360); // 54.7 cm

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 shrink-0" />
            <span>CS2 0.022° Yaw · eDPI = DPI × Sens · cm/360 = 41,563.64 ÷ eDPI</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 eDPI &amp; cm/360 Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick Worked Check Presets</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {EDPI_PRESETS.map((p) => {
            const isActive =
              parsedDpi === p.dpi && Math.abs(parsedSens - p.sens) < 0.001;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.dpi, p.sens)}
                className={`text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--accent)] font-semibold shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--text-soft)]/50'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inputs & Hero Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Card */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider pb-2 border-b border-[var(--border)]">
            Current CS2 Mouse Settings
          </h3>

          {/* DPI Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
              <span>Mouse Hardware DPI</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                Counts per inch
              </span>
            </label>
            <input
              type="number"
              step="50"
              min="100"
              max="32000"
              value={dpiInput}
              onChange={(e) => setDpiInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="800"
            />
            <div className="flex items-center gap-1.5 pt-0.5">
              {QUICK_DPIS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDpiInput(String(d))}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                    parsedDpi === d
                      ? 'bg-[var(--accent)] text-white font-semibold'
                      : 'bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] pt-0.5">
              {parsedDpi === 800
                ? '800 DPI is the most common setting among CS2 pros (48%).'
                : parsedDpi === 400
                ? '400 DPI is the classic legacy setting used by 45% of CS2 pros.'
                : 'Custom sensor resolution.'}
            </p>
          </div>

          {/* In-Game Sensitivity */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
              <span>CS2 In-Game Sensitivity</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                sensitivity cvar
              </span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="50"
              value={sensInput}
              onChange={(e) => setSensInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="1.0"
            />
            <div className="flex items-center gap-1.5 pt-0.5">
              {[0.75, 1.0, 1.25, 1.5, 2.0, 2.5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSensInput(String(s))}
                  className="px-1.5 py-0.5 rounded bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[10px] font-mono text-[var(--text-soft)] transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] pt-0.5">
              Multiplied by 0.022° yaw to determine angular rotation per mouse count.
            </p>
          </div>

          <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] text-[11px] text-[var(--text-muted)] space-y-1">
            <div className="font-semibold text-[var(--text-soft)]">
              Pro Sensitivity Distribution Context
            </div>
            <div>
              • 800 DPI: 48% of tracked CS2 pros
            </div>
            <div>
              • 400 DPI: 45% of tracked CS2 pros
            </div>
            <div>
              • Combined: 93% of professional players use either 400 or 800 DPI.
            </div>
          </div>
        </div>

        {/* Right Output Hero Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* eDPI Card */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-2">
              <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">
                Effective DPI (eDPI)
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black font-mono tracking-tight text-[var(--text)]">
                  {metrics.edpi.toFixed(1).replace(/\.0$/, '')}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-mono">
                  ({parsedDpi} × {parsedSens})
                </span>
              </div>
              <p className="text-xs text-[var(--text-soft)]">
                Direct normalized sensitivity index for CS2.
              </p>
            </div>

            {/* cm/360 Card */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-2">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                Physical Turn Distance
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black font-mono tracking-tight text-emerald-300">
                  {metrics.cmPer360Formatted}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  cm/360 (shows ≈ {metrics.cmPer360Approx})
                </span>
              </div>
              <p className="text-xs text-[var(--text-soft)]">
                {metrics.inchesPer360.toFixed(2)} inches needed for a full 360° swipe.
              </p>
            </div>
          </div>

          {/* ProSettings Benchmark Card */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent)]" />
                <h4 className="text-sm font-bold text-[var(--text)]">
                  ProSettings Benchmark Marker
                </h4>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                100 Pros · Dec 2026
              </span>
            </div>

            {/* Disclaimer pill */}
            <div className="p-2.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs text-[var(--text-muted)] leading-relaxed">
              <span className="font-semibold text-[var(--text-soft)]">Reference only, not a target: </span>
              Based on ProSettings data across 100 CS2 professional players (Dec 2026). This data illustrates what gear setups professionals currently use, not an enforced or optimal rule.
            </div>

            {/* Visual Range Bar */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
                <span>Fast (&lt; 20 cm)</span>
                <span>Pro Middle-Half (42.2 – 54.7 cm)</span>
                <span>Slow (&gt; 90 cm)</span>
              </div>

              <div className="relative h-6 bg-[var(--surface-raised)] rounded-lg overflow-hidden border border-[var(--border)]">
                {/* Pro Middle-Half (IQR) band */}
                <div
                  className="absolute top-0 bottom-0 bg-[var(--accent)]/20 border-x border-[var(--accent)]/40"
                  style={{
                    left: `${q1Pct}%`,
                    width: `${Math.max(1, q3Pct - q1Pct)}%`,
                  }}
                  title="Tracked Pro Middle Half: 42.2 cm to 54.7 cm"
                />

                {/* Pro Median line (51.7 cm) */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[var(--accent)] z-10"
                  style={{ left: `${medianPct}%` }}
                  title="Pro Median: 51.7 cm/360"
                />

                {/* User Current Position marker */}
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-emerald-400 z-20 shadow-md transform -translate-x-1/2"
                  style={{ left: `${userPct}%` }}
                  title={`Your Position: ${metrics.cmPer360Formatted} cm/360`}
                />
              </div>

              {/* Marker Legend */}
              <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-center pt-1">
                <div className="p-1.5 rounded bg-[var(--surface-raised)] border border-[var(--border)]">
                  <div className="text-[var(--text-muted)]">Your Setting</div>
                  <div className="text-emerald-400 font-bold">
                    {metrics.cmPer360Formatted} cm ({metrics.edpi.toFixed(0)} eDPI)
                  </div>
                </div>
                <div className="p-1.5 rounded bg-[var(--surface-raised)] border border-[var(--border)]">
                  <div className="text-[var(--text-muted)]">Pro Median</div>
                  <div className="text-[var(--accent)] font-bold">
                    51.7 cm (832 eDPI)
                  </div>
                </div>
                <div className="p-1.5 rounded bg-[var(--surface-raised)] border border-[var(--border)]">
                  <div className="text-[var(--text-muted)]">Middle Half</div>
                  <div className="text-[var(--text)] font-bold">
                    42.2 – 54.7 cm
                  </div>
                </div>
              </div>

              <p className="text-xs text-[var(--text-soft)] pt-1">
                <span className="font-semibold text-[var(--text)]">Status: </span>
                {metrics.proComparisonLabel}.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DPI Change Helper (Interactive Component) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="text-sm font-bold text-[var(--text)]">
                DPI-Change Helper: Keep Same cm/360 at a New DPI
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Upgrading your mouse or testing a different sensor DPI? Calculate the exact sensitivity needed to retain your identical muscle memory.
            </p>
          </div>
          <Ruler className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </div>

        {/* Interactive Custom New DPI Test */}
        <div className="p-4 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5 space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)]">
                Switching to New Mouse DPI:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="50"
                  min="100"
                  max="32000"
                  value={newDpiInput}
                  onChange={(e) => setNewDpiInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  placeholder="1600"
                />
                <div className="flex items-center gap-1">
                  {[400, 800, 1600, 3200].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setNewDpiInput(String(d))}
                      className={`px-2 py-1 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                        parsedNewDpi === d
                          ? 'bg-[var(--accent)] text-white font-semibold'
                          : 'bg-[var(--surface)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="sm:col-span-7 flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] gap-3">
              <div>
                <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  Required Sensitivity @ {parsedNewDpi} DPI
                </div>
                <div className="text-2xl font-black font-mono text-[var(--accent)]">
                  {helperNewSens.sensitivity2dp}
                  <span className="text-xs text-[var(--text-muted)] font-normal ml-2">
                    (exact: {helperNewSens.sensitivity3dp})
                  </span>
                </div>
              </div>
              <div className="text-right sm:border-l sm:border-[var(--border)] sm:pl-4">
                <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  Physical Turn
                </div>
                <div className="text-xs font-mono font-bold text-emerald-400">
                  {metrics.cmPer360Formatted} cm (Unchanged)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Common DPI Hardware Equivalents Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-2.5 px-3">Hardware DPI</th>
                <th className="py-2.5 px-3">Equivalent CS2 Sensitivity</th>
                <th className="py-2.5 px-3">Resulting eDPI</th>
                <th className="py-2.5 px-3">Physical cm/360</th>
                <th className="py-2.5 px-3">Pro Popularity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {dpiEquivalentRows.map((row) => {
                const isCurrent = row.dpi === parsedDpi;
                return (
                  <tr
                    key={row.dpi}
                    className={`transition-colors ${
                      isCurrent
                        ? 'bg-[var(--accent)]/10 font-medium'
                        : 'hover:bg-[var(--surface-raised)]/30'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-[var(--text)]">
                      {row.dpi} DPI
                      {isCurrent && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-[var(--accent)] text-white text-[9px] font-bold">
                          Current
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[var(--accent)]">
                      {row.sensitivity.toFixed(2)}
                      <span className="text-[10px] text-[var(--text-muted)] font-normal ml-1">
                        ({row.sensitivity.toFixed(3)})
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                      {row.edpi.toFixed(1).replace(/\.0$/, '')}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-400">
                      {metrics.cmPer360Formatted} cm
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-[var(--text-muted)]">
                      {row.proShareLabel ? (
                        <span className="font-semibold text-[var(--text-soft)]">
                          {row.proShareLabel}
                        </span>
                      ) : (
                        'Alternative sensor tier'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verified Data & Formula Explanation Section */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-3 text-xs text-[var(--text-soft)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <span>Verified Formulas &amp; ProSettings Benchmark Data (§2 Reference)</span>
        </div>
        <p>
          In Counter-Strike 2, <span className="font-semibold text-[var(--text)]">eDPI</span> (effective dots per inch) is computed directly by multiplying hardware DPI by the in-game sensitivity value: <span className="font-mono text-[var(--text)]">eDPI = DPI × in-game sens</span>. Physical 360-degree rotation distance is derived from the Source 2 yaw constant of 0.022° per count: <span className="font-mono text-[var(--text)]">cm/360 = 41,563.64 ÷ eDPI</span>.
        </p>
        <p>
          According to ProSettings CS2 benchmark tracking (1 Dec 2026, sample of 100 professional players via SteamDB), the median eDPI is <span className="font-mono text-[var(--text)]">832</span> (corresponding to a median 360° swipe of <span className="font-mono text-[var(--text)]">51.7 cm</span>). The middle 50% of the professional distribution (interquartile range) spans <span className="font-mono text-[var(--text)]">42.2 cm to 54.7 cm/360</span>. The vast majority of pros configure their optical sensors to either 800 DPI (48%) or 400 DPI (45%).
        </p>
      </div>
    </div>
  );
}
