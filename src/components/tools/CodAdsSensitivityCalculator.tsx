/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Crosshair,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  COD_COMMON_EQUIVALENT_DPIS,
  COD_CONTROLLER_NOTE,
  COD_SHARED_YAW_NOTE,
  calculateCodAdsMetrics,
} from '../../data/codSensitivityData';

interface CodAdsPreset {
  id: string;
  label: string;
  baseSens: number;
  dpi: number;
  lowZoom: number;
  highZoom: number;
}

const COD_ADS_PRESETS: ReadonlyArray<CodAdsPreset> = [
  {
    id: 'default-100',
    label: 'Default 1:1 Hipfire (5.0 @ 800 · 1.00 / 1.00)',
    baseSens: 5.0,
    dpi: 800,
    lowZoom: 1.0,
    highZoom: 1.0,
  },
  {
    id: 'worked-080',
    label: 'Worked Check: Base 5.0 · Low-Zoom 0.80 (4.0 sens · 43.30 cm)',
    baseSens: 5.0,
    dpi: 800,
    lowZoom: 0.8,
    highZoom: 1.0,
  },
  {
    id: 'precision-zoom',
    label: 'Slower High-Zoom (5.0 @ 800 · Low 0.85 / High 0.70)',
    baseSens: 5.0,
    dpi: 800,
    lowZoom: 0.85,
    highZoom: 0.7,
  },
  {
    id: 'low-sens-35',
    label: 'Low Base Sens (3.5 @ 800 · Low 0.90 / High 0.80)',
    baseSens: 3.5,
    dpi: 800,
    lowZoom: 0.9,
    highZoom: 0.8,
  },
];

const QUICK_ADS_MULTIPLIERS = [0.7, 0.8, 0.85, 1.0, 1.15] as const;

export default function CodAdsSensitivityCalculator() {
  const [baseSensInput, setBaseSensInput] = useState<string>('5.0');
  const [dpiInput, setDpiInput] = useState<string>('800');
  const [lowZoomInput, setLowZoomInput] = useState<string>('1.00');
  const [highZoomInput, setHighZoomInput] = useState<string>('1.00');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedBaseSens = useMemo(() => {
    const val = parseFloat(baseSensInput);
    if (!Number.isFinite(val) || val <= 0) return 5.0;
    return Math.min(200, val);
  }, [baseSensInput]);

  const parsedDpi = useMemo(() => {
    const val = parseInt(dpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 800;
    return Math.min(32000, val);
  }, [dpiInput]);

  const parsedLowZoom = useMemo(() => {
    const val = parseFloat(lowZoomInput);
    if (!Number.isFinite(val) || val <= 0) return 1.0;
    return Math.min(5.0, val);
  }, [lowZoomInput]);

  const parsedHighZoom = useMemo(() => {
    const val = parseFloat(highZoomInput);
    if (!Number.isFinite(val) || val <= 0) return 1.0;
    return Math.min(5.0, val);
  }, [highZoomInput]);

  const result = useMemo(
    () =>
      calculateCodAdsMetrics({
        baseSensitivity: parsedBaseSens,
        dpi: parsedDpi,
        lowZoomMultiplier: parsedLowZoom,
        highZoomMultiplier: parsedHighZoom,
      }),
    [parsedBaseSens, parsedDpi, parsedLowZoom, parsedHighZoom]
  );

  const applyPreset = (p: CodAdsPreset) => {
    setBaseSensInput(String(p.baseSens));
    setDpiInput(String(p.dpi));
    setLowZoomInput(p.lowZoom.toFixed(2));
    setHighZoomInput(p.highZoom.toFixed(2));
  };

  const handleReset = () => {
    applyPreset(COD_ADS_PRESETS[0]);
  };

  const handleCopy = async () => {
    const lines = [
      `Call of Duty ADS Sensitivity Summary (Base ${parsedBaseSens} @ ${parsedDpi} DPI)`,
      `Hipfire: Sens ${result.hipfire.effectiveSensitivityDisplay} | ${result.hipfire.cmPer360Formatted} cm/360`,
      `Low-Zoom ADS (${result.lowZoom.multiplier.toFixed(2)}×): Effective Sens ${result.lowZoom.effectiveSensitivityDisplay} | ${result.lowZoom.cmPer360Formatted} cm/360`,
      `High-Zoom ADS (${result.highZoom.multiplier.toFixed(2)}×): Effective Sens ${result.highZoom.effectiveSensitivityDisplay} | ${result.highZoom.cmPer360Formatted} cm/360`,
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Crosshair className="w-4 h-4 shrink-0" />
            <span>Effective ADS Sens = Base CoD Sens × Player Multiplier (0.0066° Yaw)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Call of Duty ADS Sensitivity Calculator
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
                <span>Copy ADS Summary</span>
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
          <span>Quick Presets &amp; Worked Check</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {COD_ADS_PRESETS.map((p) => {
            const isActive =
              Math.abs(parsedBaseSens - p.baseSens) < 0.001 &&
              parsedDpi === p.dpi &&
              Math.abs(parsedLowZoom - p.lowZoom) < 0.001 &&
              Math.abs(parsedHighZoom - p.highZoom) < 0.001;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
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

      {/* Main Grid: Inputs Left + Low/High Zoom Cards Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Card */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider pb-2 border-b border-[var(--border)]">
            Base &amp; ADS Multiplier Inputs
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Base CoD Sensitivity */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)]">
                Base CoD Sensitivity
              </label>
              <input
                type="number"
                aria-label="Base CoD Sensitivity"
                step="0.05"
                min="0.01"
                max="200"
                value={baseSensInput}
                onChange={(e) => setBaseSensInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="5.0"
              />
            </div>

            {/* Mouse Hardware DPI */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)]">
                Mouse DPI
              </label>
              <input
                type="number"
                aria-label="Mouse DPI"
                step="50"
                min="50"
                max="32000"
                value={dpiInput}
                onChange={(e) => setDpiInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="800"
              />
              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                {COD_COMMON_EQUIVALENT_DPIS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDpiInput(String(d))}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                      parsedDpi === d
                        ? 'bg-[var(--accent)] text-white font-semibold'
                        : 'bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Low-Zoom ADS Multiplier */}
          <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
            <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
              <span>Low-Zoom ADS Multiplier</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                Default 1.00
              </span>
            </label>
            <input
              type="number"
              aria-label="Low-Zoom ADS Multiplier"
              step="0.01"
              min="0.1"
              max="5.0"
              value={lowZoomInput}
              onChange={(e) => setLowZoomInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="1.00"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {QUICK_ADS_MULTIPLIERS.map((m) => (
                <button
                  key={`low-${m}`}
                  type="button"
                  onClick={() => setLowZoomInput(m.toFixed(2))}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                    Math.abs(parsedLowZoom - m) < 0.001
                      ? 'bg-[var(--accent)] text-white font-semibold'
                      : 'bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  {m.toFixed(2)}×
                </button>
              ))}
            </div>
          </div>

          {/* High-Zoom ADS Multiplier */}
          <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
            <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
              <span>High-Zoom ADS Multiplier</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                Default 1.00
              </span>
            </label>
            <input
              type="number"
              aria-label="High-Zoom ADS Multiplier"
              step="0.01"
              min="0.1"
              max="5.0"
              value={highZoomInput}
              onChange={(e) => setHighZoomInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="1.00"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {QUICK_ADS_MULTIPLIERS.map((m) => (
                <button
                  key={`high-${m}`}
                  type="button"
                  onClick={() => setHighZoomInput(m.toFixed(2))}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                    Math.abs(parsedHighZoom - m) < 0.001
                      ? 'bg-[var(--accent)] text-white font-semibold'
                      : 'bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  {m.toFixed(2)}×
                </button>
              ))}
            </div>
          </div>

          {/* Gap Explanation Note */}
          <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] text-[11px] text-[var(--text-soft)] space-y-1.5">
            <div className="font-semibold text-[var(--text)] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>Settings Gap &amp; Optic Scope Note</span>
            </div>
            <p className="leading-relaxed text-[var(--text-muted)]">
              Call of Duty exposes separate Low-Zoom and High-Zoom ADS multipliers in settings, but never displays your resulting cm/360. This tool uses strictly your entered multipliers — per-weapon optic zoom values are not hard-coded.
            </p>
          </div>
        </div>

        {/* Right Result Cards */}
        <div className="lg:col-span-7 space-y-4">
          {/* Hipfire Baseline Bar */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                Hipfire Reference Baseline (1.00×)
              </span>
              <div className="text-sm font-bold text-[var(--text)] font-mono">
                Base Sens {result.hipfire.effectiveSensitivityDisplay} @ {parsedDpi} DPI
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-lg font-black font-mono text-[var(--text)]">
                {result.hipfire.cmPer360Formatted} cm/360
              </div>
              <div className="text-[11px] font-mono text-[var(--text-muted)]">
                eDPI {result.hipfire.effectiveEdpi.toLocaleString(undefined, { maximumFractionDigits: 1 })} · {result.hipfire.inchesPer360.toFixed(2)} in/360
              </div>
            </div>
          </div>

          {/* Low-Zoom & High-Zoom Side-by-Side Result Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Low-Zoom ADS Card */}
            <div className="bg-[var(--surface)] border border-[var(--accent)]/40 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">
                  Low-Zoom ADS ({result.lowZoom.multiplier.toFixed(2)}×)
                </span>
                <Target className="w-4 h-4 text-[var(--accent)]" />
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-[var(--text-muted)]">
                  Effective ADS Sensitivity
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black font-mono text-[var(--text)]">
                    {result.lowZoom.effectiveSensitivityDisplay}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    ({parsedBaseSens} × {result.lowZoom.multiplier.toFixed(2)})
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border)] space-y-1">
                <div className="text-[11px] text-[var(--text-muted)]">
                  Low-Zoom ADS cm/360
                </div>
                <div className="text-2xl font-black font-mono text-emerald-300">
                  {result.lowZoom.cmPer360Formatted} cm
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)]">
                  {result.lowZoom.isIdenticalToHipfire ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Identical to hipfire (1.00×)
                    </span>
                  ) : (
                    <span>
                      {result.lowZoom.deltaFromHipfireCm > 0 ? '+' : ''}
                      {result.lowZoom.deltaFromHipfireCm.toFixed(2)} cm vs hipfire · {result.lowZoom.inchesPer360.toFixed(2)} in/360
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* High-Zoom ADS Card */}
            <div className="bg-[var(--surface)] border border-violet-500/30 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">
                  High-Zoom ADS ({result.highZoom.multiplier.toFixed(2)}×)
                </span>
                <Crosshair className="w-4 h-4 text-violet-400" />
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-[var(--text-muted)]">
                  Effective ADS Sensitivity
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black font-mono text-[var(--text)]">
                    {result.highZoom.effectiveSensitivityDisplay}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    ({parsedBaseSens} × {result.highZoom.multiplier.toFixed(2)})
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border)] space-y-1">
                <div className="text-[11px] text-[var(--text-muted)]">
                  High-Zoom ADS cm/360
                </div>
                <div className="text-2xl font-black font-mono text-emerald-300">
                  {result.highZoom.cmPer360Formatted} cm
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)]">
                  {result.highZoom.isIdenticalToHipfire ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Identical to hipfire (1.00×)
                    </span>
                  ) : (
                    <span>
                      {result.highZoom.deltaFromHipfireCm > 0 ? '+' : ''}
                      {result.highZoom.deltaFromHipfireCm.toFixed(2)} cm vs hipfire · {result.highZoom.inchesPer360.toFixed(2)} in/360
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Side-by-Side Profile Comparison Table */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text)] pb-2 border-b border-[var(--border)]">
              Hipfire vs Low-Zoom vs High-Zoom Breakdown (@ {parsedDpi} DPI)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider font-semibold text-[10px]">
                    <th className="py-2 px-3">Aim State</th>
                    <th className="py-2 px-3">Multiplier</th>
                    <th className="py-2 px-3">Effective Sens</th>
                    <th className="py-2 px-3">Effective eDPI</th>
                    <th className="py-2 px-3">cm/360</th>
                    <th className="py-2 px-3">vs Hipfire</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {[result.hipfire, result.lowZoom, result.highZoom].map((row) => (
                    <tr key={row.label} className="hover:bg-[var(--surface-raised)]/30">
                      <td className="py-2.5 px-3 font-semibold text-[var(--text)]">
                        {row.label}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                        {row.multiplier.toFixed(2)}×
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-[var(--accent)]">
                        {row.effectiveSensitivityDisplay}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                        {row.effectiveEdpi.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">
                        {row.cmPer360Formatted} cm
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--text-muted)]">
                        {row.label.startsWith('Hipfire')
                          ? 'Baseline'
                          : row.isIdenticalToHipfire
                          ? 'Identical to hipfire'
                          : `${row.deltaFromHipfireCm > 0 ? '+' : ''}${row.deltaFromHipfireCm.toFixed(2)} cm`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Scope & Controller Note */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[var(--text)]">Verified ADS Formula (§1):</strong>{' '}
            <span className="font-mono text-[var(--text)]">Effective ADS Sens = Base CoD Sens × ADS Multiplier</span>, and{' '}
            <span className="font-mono text-[var(--text)]">ADS cm/360 = 138,545.45 ÷ (DPI × Effective ADS Sens)</span>.{' '}
            {COD_SHARED_YAW_NOTE} Per-weapon optic zoom magnifications are intentionally omitted so every figure reflects only your own Low-Zoom and High-Zoom settings.
          </p>
        </div>
        <div className="flex items-start gap-2 pt-2 border-t border-[var(--border)]">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[var(--text)]">Controller Note:</strong>{' '}
            {COD_CONTROLLER_NOTE}
          </p>
        </div>
      </div>
    </div>
  );
}
