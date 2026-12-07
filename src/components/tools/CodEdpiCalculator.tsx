/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Gauge,
  Info,
  MousePointerClick,
  RotateCcw,
  Ruler,
  Sparkles,
} from 'lucide-react';
import {
  COD_COMMON_EQUIVALENT_DPIS,
  COD_CONTROLLER_NOTE,
  COD_DESCRIPTIVE_CM360_BANDS,
  COD_SHARED_YAW_NOTE,
  calculateCodEdpiMetrics,
} from '../../data/codSensitivityData';

interface CodEdpiPreset {
  id: string;
  label: string;
  dpi: number;
  sens: number;
}

const COD_EDPI_PRESETS: ReadonlyArray<CodEdpiPreset> = [
  { id: '800-500', label: '800 DPI × 5.0 (34.64 cm · Fast)', dpi: 800, sens: 5.0 },
  { id: '800-200', label: '800 DPI × 2.0 (86.59 cm · Very slow)', dpi: 800, sens: 2.0 },
  { id: '400-1000', label: '400 DPI × 10.0 (34.64 cm · Fast)', dpi: 400, sens: 10.0 },
  { id: '1600-250', label: '1600 DPI × 2.5 (34.64 cm · Fast)', dpi: 1600, sens: 2.5 },
];

const QUICK_COD_SENS_STEPS = [2.0, 3.5, 5.0, 6.0, 8.0, 10.0] as const;

export default function CodEdpiCalculator() {
  const [dpiInput, setDpiInput] = useState<string>('800');
  const [sensInput, setSensInput] = useState<string>('5.0');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedDpi = useMemo(() => {
    const val = parseInt(dpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 800;
    return Math.min(32000, val);
  }, [dpiInput]);

  const parsedSens = useMemo(() => {
    const val = parseFloat(sensInput);
    if (!Number.isFinite(val) || val <= 0) return 5.0;
    return Math.min(200, val);
  }, [sensInput]);

  const metrics = useMemo(
    () => calculateCodEdpiMetrics(parsedDpi, parsedSens),
    [parsedDpi, parsedSens]
  );

  const applyPreset = (dpi: number, sens: number) => {
    setDpiInput(String(dpi));
    setSensInput(String(sens));
  };

  const handleReset = () => {
    applyPreset(800, 5.0);
  };

  const handleCopy = async () => {
    const equivLine = metrics.dpiEquivalentRows
      .map((r) => `${r.dpi} DPI → ${r.sensitivityDisplay}`)
      .join(' | ');
    const lines = [
      `Call of Duty eDPI & cm/360 (${parsedDpi} DPI × ${parsedSens})`,
      `Physical Turn Distance: ${metrics.cmPer360Formatted} cm/360 (${metrics.inchesPer360.toFixed(2)} in/360)`,
      `CoD eDPI (DPI × Sens): ${metrics.edpi.toFixed(1).replace(/\.0$/, '')}`,
      `Descriptive UI Band (not a recommendation): ${metrics.bandClassification.band.label} (${metrics.bandClassification.band.rangeLabel})`,
      `Same cm/360 Equivalents: ${equivLine}`,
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

  // Descriptive band scale runs from 15 cm to 100 cm/360 (span = 85 cm)
  const scaleMin = 15;
  const scaleMax = 100;
  const markerPercent = Math.max(
    0,
    Math.min(100, ((metrics.cmPer360 - scaleMin) / (scaleMax - scaleMin)) * 100)
  );

  const activeBand = metrics.bandClassification.band;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 shrink-0" />
            <span>Call of Duty 0.0066° Yaw · cm/360 = 138,545.45 ÷ (DPI × Sens)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Call of Duty eDPI &amp; cm/360 Calculator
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
          {COD_EDPI_PRESETS.map((p) => {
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

      {/* Main Grid: Inputs Left + Headline cm/360 & Bands Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Card */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider pb-2 border-b border-[var(--border)]">
            Call of Duty Mouse Inputs
          </h3>

          {/* Hardware DPI */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
              <span>Mouse Hardware DPI</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                Counts per inch
              </span>
            </label>
            <input
              type="number"
              aria-label="Mouse Hardware DPI"
              step="50"
              min="50"
              max="32000"
              value={dpiInput}
              onChange={(e) => setDpiInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="800"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {COD_COMMON_EQUIVALENT_DPIS.map((d) => (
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
          </div>

          {/* CoD Sensitivity */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
              <span>Call of Duty In-Game Sensitivity</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                0.0066° yaw
              </span>
            </label>
            <input
              type="number"
              aria-label="Call of Duty In-Game Sensitivity"
              step="0.05"
              min="0.01"
              max="200"
              value={sensInput}
              onChange={(e) => setSensInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="5.0"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {QUICK_COD_SENS_STEPS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSensInput(String(s))}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                    Math.abs(parsedSens - s) < 0.001
                      ? 'bg-[var(--accent)] text-white font-semibold'
                      : 'bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  {s.toFixed(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Shared Yaw + Controller Note */}
          <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] text-[11px] text-[var(--text-muted)] space-y-2">
            <p className="leading-relaxed">
              <strong className="text-[var(--text)]">BO7 / MW4 / Warzone:</strong>{' '}
              {COD_SHARED_YAW_NOTE}
            </p>
            <p className="leading-relaxed pt-2 border-t border-[var(--border)]">
              <strong className="text-[var(--text)]">Controller Note:</strong>{' '}
              {COD_CONTROLLER_NOTE}
            </p>
          </div>
        </div>

        {/* Right Hero Metrics + Descriptive Bands */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Headline Number: cm/360 */}
            <div className="bg-[var(--surface)] border border-emerald-500/35 rounded-xl p-5 space-y-2">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                Headline Metric · cm/360
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-emerald-300">
                  {metrics.cmPer360Formatted}
                </span>
                <span className="text-sm font-mono font-bold text-emerald-400">
                  cm/360
                </span>
              </div>
              <p className="text-xs text-[var(--text-soft)]">
                {metrics.inchesPer360.toFixed(2)} inches needed for a full 360° turn.
              </p>
            </div>

            {/* CoD eDPI (DPI × sens) */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-2">
              <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">
                CoD eDPI (DPI × Sens)
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-[var(--text)]">
                  {metrics.edpi.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-mono">
                  ({parsedDpi} × {parsedSens})
                </span>
              </div>
              <p className="text-xs text-[var(--text-soft)]">
                Effective dots per inch across BO7, MW4 &amp; Warzone.
              </p>
            </div>
          </div>

          {/* Descriptive cm/360 Bands Card */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-[var(--accent)]" />
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Descriptive cm/360 Band: <span className="text-[var(--accent)]">{activeBand.label}</span> ({activeBand.rangeLabel})
                </h3>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                UI Category Only
              </span>
            </div>

            {/* Clear Non-Pro / Non-Recommendation Disclaimer */}
            <div className="p-2.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs text-[var(--text-soft)] leading-relaxed flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-[var(--text)]">Descriptive UI bands only — not recommendations and not pro data:</strong>{' '}
                These 5 speed labels categorize turn distance (15–100 cm/360) for readability; neither a faster nor slower band is inherently better.
              </span>
            </div>

            {metrics.bandClassification.outOfRangeNote && (
              <div className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
                {metrics.bandClassification.outOfRangeNote === 'below-15'
                  ? `Your ${metrics.cmPer360Formatted} cm/360 sits faster than the 15 cm start of the descriptive scale (grouped at Very fast).`
                  : `Your ${metrics.cmPer360Formatted} cm/360 sits slower than the 100 cm end of the descriptive scale (grouped at Very slow).`}
              </div>
            )}

            {/* Proportional 5-Band Visual Meter */}
            <div className="space-y-2">
              <div className="relative h-7 bg-[var(--surface-raised)] rounded-lg overflow-hidden border border-[var(--border)] flex">
                {COD_DESCRIPTIVE_CM360_BANDS.map((band) => {
                  const widthPct = ((band.maxCm - band.minCm) / 85) * 100;
                  const isCurrent = band.id === activeBand.id;
                  return (
                    <div
                      key={band.id}
                      style={{ width: `${widthPct}%` }}
                      className={`h-full border-r last:border-r-0 border-[var(--border)] flex items-center justify-center text-[10px] font-mono transition-colors ${
                        isCurrent
                          ? 'bg-[var(--accent)]/25 text-[var(--accent)] font-bold'
                          : 'text-[var(--text-muted)]'
                      }`}
                      title={`${band.label} (${band.rangeLabel})`}
                    >
                      <span className="truncate px-1">{band.label}</span>
                    </div>
                  );
                })}

                {/* Position Marker */}
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-emerald-400 z-20 shadow-md -translate-x-1/2"
                  style={{ left: `${markerPercent}%` }}
                  title={`Current: ${metrics.cmPer360Formatted} cm/360`}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                {COD_DESCRIPTIVE_CM360_BANDS.map((band) => {
                  const isCurrent = band.id === activeBand.id;
                  return (
                    <div
                      key={band.id}
                      className={`p-2 rounded-lg border text-center transition-colors ${
                        isCurrent
                          ? 'bg-[var(--accent)]/12 border-[var(--accent)] text-[var(--text)]'
                          : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-muted)]'
                      }`}
                    >
                      <div
                        className={`text-xs font-bold ${
                          isCurrent ? 'text-[var(--accent)]' : 'text-[var(--text-soft)]'
                        }`}
                      >
                        {band.label}
                      </div>
                      <div className="text-[10px] font-mono">{band.rangeLabel}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Equivalent Sensitivities Across Common DPIs */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Equivalent CoD Sensitivity for the Same {metrics.cmPer360Formatted} cm/360 Across Common DPIs
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Use this table to keep your exact {metrics.cmPer360Formatted} cm physical 360° swipe when changing between 400, 800, 1600, or 3200 DPI.
            </p>
          </div>
          <Ruler className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-2.5 px-3">Hardware DPI</th>
                <th className="py-2.5 px-3">Equivalent CoD Sensitivity</th>
                <th className="py-2.5 px-3">Resulting eDPI</th>
                <th className="py-2.5 px-3">Physical cm/360</th>
                <th className="py-2.5 px-3">Descriptive Band</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {metrics.dpiEquivalentRows.map((row) => {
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
                      {row.sensitivityDisplay}
                      {row.sensitivityDisplay !== row.sensitivity2dp && (
                        <span className="text-[10px] text-[var(--text-muted)] font-normal ml-1.5">
                          ({row.sensitivity2dp})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                      {row.edpi.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-400">
                      {row.cmPer360.toFixed(2)} cm
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-muted)]">
                      {activeBand.label} ({activeBand.rangeLabel})
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verified Formula Reference Box */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2 text-xs text-[var(--text-soft)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <span>Verified Call of Duty eDPI &amp; cm/360 Formula (§1 Reference)</span>
        </div>
        <p className="leading-relaxed">
          Call of Duty (BO7, MW4, and Warzone) applies a fixed <span className="font-mono text-[var(--text)]">0.0066°</span> yaw per mouse count, so <span className="font-mono text-[var(--text)]">cm/360 = 914.4 ÷ (0.0066 × sens × DPI) = 138,545.45 ÷ (DPI × sens)</span>. Changing hardware DPI does not change your aim distance as long as <span className="font-mono text-[var(--text)]">DPI × sens</span> (eDPI) stays constant.
        </p>
      </div>
    </div>
  );
}
