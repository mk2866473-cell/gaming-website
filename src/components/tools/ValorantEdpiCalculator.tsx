/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  MousePointerClick,
  RotateCcw,
  Ruler,
  Sparkles,
} from 'lucide-react';
import {
  VALORANT_EDPI_PRO_REFERENCE,
  buildCommonDpiReferenceRows,
  calculateValorantEdpiMetrics,
} from '../../data/valorantSensitivityData';

interface EdpiPreset {
  id: string;
  label: string;
  dpi: number;
  sens: number;
}

const EDPI_PRESETS: EdpiPreset[] = [
  { id: '800-035', label: '800 DPI × 0.35 (280 eDPI · 46.7 cm)', dpi: 800, sens: 0.35 },
  { id: '800-040', label: '800 DPI × 0.40 (320 eDPI · 40.8 cm)', dpi: 800, sens: 0.4 },
  { id: '1600-0175', label: '1600 DPI × 0.175 (280 eDPI · 46.7 cm)', dpi: 1600, sens: 0.175 },
  { id: '800-median', label: '800 DPI × 0.270 (60.5 cm Reference Median)', dpi: 800, sens: 0.27 },
];

const QUICK_DPIS = [400, 800, 1200, 1600, 3200];

export default function ValorantEdpiCalculator() {
  const [dpiInput, setDpiInput] = useState<string>('800');
  const [sensInput, setSensInput] = useState<string>('0.35');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedDpi = useMemo(() => {
    const val = parseInt(dpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 800;
    return Math.min(32000, val);
  }, [dpiInput]);

  const parsedSens = useMemo(() => {
    const val = parseFloat(sensInput);
    if (!Number.isFinite(val) || val <= 0) return 0.35;
    return Math.min(20, val);
  }, [sensInput]);

  const result = useMemo(
    () => calculateValorantEdpiMetrics(parsedDpi, parsedSens),
    [parsedDpi, parsedSens]
  );

  const dpiReferenceRows = useMemo(() => buildCommonDpiReferenceRows(), []);

  const applyPreset = (dpi: number, sens: number) => {
    setDpiInput(String(dpi));
    setSensInput(String(sens));
  };

  const handleReset = () => {
    applyPreset(800, 0.35);
  };

  const handleCopy = async () => {
    const lines = [
      `Valorant eDPI & cm/360 (${parsedDpi} DPI × ${parsedSens})`,
      `eDPI: ${result.edpi.toFixed(1).replace(/\.0$/, '')}`,
      `cm/360: ${result.cmPer360.toFixed(1)} cm (${result.inchesPer360.toFixed(2)} in/360)`,
      `Pro Reference Status (${VALORANT_EDPI_PRO_REFERENCE.sourceLabel}, ${VALORANT_EDPI_PRO_REFERENCE.checkedDate}): ${result.proBandHeadline}`,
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

  // Scale marker across 20..100 cm/360 for visual position bar
  const minScale = 20;
  const maxScale = 100;
  const clampPct = (cm: number) =>
    Math.max(0, Math.min(100, ((cm - minScale) / (maxScale - minScale)) * 100));

  const userPct = clampPct(result.cmPer360);
  const q1Pct = clampPct(VALORANT_EDPI_PRO_REFERENCE.middleHalfMinCm360);
  const medianPct = clampPct(VALORANT_EDPI_PRO_REFERENCE.medianCm360);
  const q3Pct = clampPct(VALORANT_EDPI_PRO_REFERENCE.middleHalfMaxCm360);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 shrink-0" />
            <span>Valorant 0.07° Yaw · eDPI = DPI × Sens · cm/360 &amp; Inches/360</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant eDPI &amp; cm/360 Calculator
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
                <span>Copy Result</span>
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

      {/* Presets */}
      <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
        <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick DPI &amp; Sensitivity Examples</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EDPI_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.dpi, preset.sens)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label
              htmlFor="val-edpi-dpi"
              className="block text-xs font-semibold text-[var(--text)]"
            >
              Mouse DPI
            </label>
            <input
              id="val-edpi-dpi"
              type="number"
              min={50}
              max={32000}
              step={50}
              value={dpiInput}
              onChange={(e) => setDpiInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_DPIS.map((dpi) => (
                <button
                  key={dpi}
                  type="button"
                  onClick={() => setDpiInput(String(dpi))}
                  className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    parsedDpi === dpi
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)] font-bold'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {dpi} DPI
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="val-edpi-sens"
              className="block text-xs font-semibold text-[var(--text)]"
            >
              Valorant In-Game Sensitivity
            </label>
            <input
              id="val-edpi-sens"
              type="number"
              min={0.001}
              max={20}
              step={0.01}
              value={sensInput}
              onChange={(e) => setSensInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
              Formula: cm/360 = 360 ÷ (0.07 × {parsedSens} × {parsedDpi}) × 2.54
            </div>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">Valorant eDPI</div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {Number.isInteger(result.edpi)
              ? result.edpi.toLocaleString()
              : result.edpi.toFixed(1)}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {parsedDpi} DPI × {parsedSens} sens
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">cm / 360° Turn</div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.cmPer360.toFixed(1)} cm
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            180° flick: {result.cmPer180.toFixed(1)} cm
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">Inches / 360° Turn</div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.inchesPer360.toFixed(2)} in
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {(result.inchesPer360 / 2).toFixed(2)} in per 180° turn
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Tracked Pro Reference Band
          </div>
          <div className="text-base sm:text-lg font-bold text-[var(--text)]">
            {result.proBandPosition === 'inside'
              ? 'Inside Middle Half'
              : result.proBandPosition === 'below'
              ? 'Below (< 46.7 cm)'
              : 'Above (> 72.9 cm)'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.deltaFromMedianCm >= 0 ? '+' : ''}
            {result.deltaFromMedianCm.toFixed(1)} cm vs 60.5 cm median
          </div>
        </div>
      </div>

      {/* §4 Tracked Pro Reference Panel (Descriptive Only) */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
            <Ruler className="w-4 h-4 text-[var(--accent)]" />
            <span>
              Tracked Pro cm/360 Reference ({VALORANT_EDPI_PRO_REFERENCE.sourceLabel} ·{' '}
              {VALORANT_EDPI_PRO_REFERENCE.checkedDate})
            </span>
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
            {VALORANT_EDPI_PRO_REFERENCE.sampleSize} tracked Valorant pros · Descriptive reference only
          </span>
        </div>

        <div className="space-y-2">
          <div className="relative h-4 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
            {/* Middle Half Band (46.7 - 72.9 cm/360) */}
            <div
              className="absolute top-0 bottom-0 bg-[var(--primary)]/35 border-x border-[var(--primary)]"
              style={{ left: `${q1Pct}%`, width: `${q3Pct - q1Pct}%` }}
            />
            {/* Median Marker (60.5 cm/360) */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-amber-400"
              style={{ left: `${medianPct}%` }}
            />
            {/* User Value Marker */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-[var(--accent)]"
              style={{ left: `${userPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--muted)] tabular-nums">
            <span>Fast Turn ({minScale} cm/360)</span>
            <span className="text-[var(--text)]">
              Middle Half: 46.7–72.9 cm/360 · Median: 60.5 cm/360
            </span>
            <span>Slow Turn ({maxScale}+ cm/360)</span>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-soft)] space-y-1">
          <div className="font-semibold text-[var(--text)]">{result.proBandHeadline}</div>
          <p className="leading-relaxed">{result.proBandDescription}</p>
        </div>

        <p className="text-[11px] text-[var(--muted)] flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent)]" />
          <span>{VALORANT_EDPI_PRO_REFERENCE.disclaimer}</span>
        </p>
      </div>

      {/* Common DPI Steps Table (400 / 800 / 1600 DPI) */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Common DPI Steps for 46.7 / 60.5 / 72.9 cm/360 (Click Any Value to Load)
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
            Solved via sens = 360 × 2.54 ÷ (0.07 × DPI × cm/360)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold">Mouse DPI</th>
                <th className="py-2 px-3 font-semibold text-right">46.7 cm/360 Sens</th>
                <th className="py-2 px-3 font-semibold text-right">60.5 cm/360 Sens (Median)</th>
                <th className="py-2 pl-3 font-semibold text-right">72.9 cm/360 Sens</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {dpiReferenceRows.map((row) => (
                <tr key={row.dpi}>
                  <td className="py-2.5 pr-3 font-mono font-bold text-[var(--text)] tabular-nums">
                    {row.dpi} DPI
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        applyPreset(row.dpi, Number(row.sensAt46_7.toFixed(3)))
                      }
                      className="font-mono font-semibold text-[var(--accent)] hover:underline cursor-pointer tabular-nums"
                    >
                      {row.sensAt46_7.toFixed(3)} ({Math.round(row.edpiAt46_7)} eDPI)
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        applyPreset(row.dpi, Number(row.sensAt60_5.toFixed(3)))
                      }
                      className="font-mono font-semibold text-[var(--accent)] hover:underline cursor-pointer tabular-nums"
                    >
                      {row.sensAt60_5.toFixed(3)} ({Math.round(row.edpiAt60_5)} eDPI)
                    </button>
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        applyPreset(row.dpi, Number(row.sensAt72_9.toFixed(3)))
                      }
                      className="font-mono font-semibold text-[var(--accent)] hover:underline cursor-pointer tabular-nums"
                    >
                      {row.sensAt72_9.toFixed(3)} ({Math.round(row.edpiAt72_9)} eDPI)
                    </button>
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
