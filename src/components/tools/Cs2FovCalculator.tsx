/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  Maximize,
  Monitor,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  CS2_MONITOR_ASPECTS,
  CS2_QUICK_RESOLUTIONS,
  CS2_REFERENCE_ASPECT_TABLE,
  Cs2DisplayMode,
  calculateCs2FovMetrics,
} from '../../data/cs2ViewmodelAndFovData';

export default function Cs2FovCalculator() {
  const [widthInput, setWidthInput] = useState<string>('1280');
  const [heightInput, setHeightInput] = useState<string>('960');
  const [displayMode, setDisplayMode] = useState<Cs2DisplayMode>('stretched');
  const [monitorAspectId, setMonitorAspectId] = useState<string>('16:9');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedWidth = useMemo(() => {
    const val = parseInt(widthInput, 10);
    if (!Number.isFinite(val) || val < 320) return 1280;
    return Math.min(15360, val);
  }, [widthInput]);

  const parsedHeight = useMemo(() => {
    const val = parseInt(heightInput, 10);
    if (!Number.isFinite(val) || val < 240) return 960;
    return Math.min(8640, val);
  }, [heightInput]);

  const metrics = useMemo(
    () =>
      calculateCs2FovMetrics({
        width: parsedWidth,
        height: parsedHeight,
        displayMode,
        monitorAspectId,
      }),
    [parsedWidth, parsedHeight, displayMode, monitorAspectId]
  );

  const handleQuickPick = (w: number, h: number) => {
    setWidthInput(String(w));
    setHeightInput(String(h));
    // Auto-select appropriate default display mode clarity if desired, or keep user's choice
  };

  const handleReset = () => {
    setWidthInput('1280');
    setHeightInput('960');
    setDisplayMode('stretched');
    setMonitorAspectId('16:9');
  };

  const handleCopy = async () => {
    const fovDisplay = metrics.nominal219HFovDeg
      ? `${metrics.nominal219HFovDeg.toFixed(2)}° (21:9 standard) / ${metrics.renderHFovDeg.toFixed(2)}° (exact 64:27)`
      : `${metrics.renderHFovDeg.toFixed(2)}°`;
    const lines = [
      `CS2 Aspect Ratio & FOV (${metrics.width}×${metrics.height})`,
      `Render Aspect: ${metrics.nominalAspectLabel} (${metrics.pixelAspectRatio.toFixed(4)})`,
      `Render Horizontal FOV: ${fovDisplay}`,
      `Display Mode: ${metrics.displayMode}${
        metrics.displayMode === 'stretched' ? ` on ${metrics.monitorAspectLabel} monitor` : ''
      }`,
      `Model Width Factor: ${metrics.modelWidthFactor.toFixed(4)} (${
        metrics.widerPercentage > 0.05
          ? `${metrics.widerPercentage.toFixed(1)}% wider`
          : '1.0x unstretched'
      })`,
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
            <Maximize className="w-4 h-4 shrink-0" />
            <span>Hor+ 90° @ 4:3 Camera Formula · Stretched Width Factor · Verified Table</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Aspect Ratio &amp; FOV Calculator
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

      {/* Quick-Pick Resolutions */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick-Pick Render Resolutions</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {CS2_QUICK_RESOLUTIONS.map((res) => {
            const isSelected = parsedWidth === res.width && parsedHeight === res.height;
            return (
              <button
                key={res.id}
                type="button"
                onClick={() => handleQuickPick(res.width, res.height)}
                className={`text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--accent)] font-semibold shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--text-soft)]/50'
                }`}
              >
                <div className="font-mono">{res.label}</div>
                {res.proUsageNote && (
                  <div className="text-[10px] text-emerald-400 font-normal mt-0.5">
                    {res.proUsageNote}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Calculator Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Column */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider pb-2 border-b border-[var(--border)]">
            Resolution &amp; Scaling Setup
          </h3>

          {/* Render Width x Height */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[var(--text)]">
              Render Resolution (Width × Height)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">
                  Width (px)
                </span>
                <input
                  type="number"
                  min="320"
                  max="15360"
                  value={widthInput}
                  onChange={(e) => setWidthInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  placeholder="1280"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">
                  Height (px)
                </span>
                <input
                  type="number"
                  min="240"
                  max="8640"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  placeholder="960"
                />
              </div>
            </div>
          </div>

          {/* Display Mode Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Monitor Display Mode</span>
            </label>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: 'native' as Cs2DisplayMode,
                  label: 'Native (1:1 Monitor Aspect)',
                  desc: 'Factor 1.0 — render resolution matches physical monitor shape',
                },
                {
                  id: 'stretched' as Cs2DisplayMode,
                  label: 'Stretched to My Monitor',
                  desc: 'Scales image horizontally to fill screen (wider player models)',
                },
                {
                  id: 'black-bars' as Cs2DisplayMode,
                  label: 'Black Bars (Aspect Preserved)',
                  desc: 'Factor 1.0 — adds vertical sidebars to preserve exact square pixels',
                },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setDisplayMode(mode.id)}
                  className={`text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                    displayMode === mode.id
                      ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--text)]'
                      : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  <div className="font-semibold">{mode.label}</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{mode.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Monitor Aspect Selector (shown when stretched is selected) */}
          {displayMode === 'stretched' && (
            <div className="p-3.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg space-y-2">
              <label className="text-xs font-semibold text-[var(--text)] block">
                Physical Monitor Aspect Ratio
              </label>
              <select
                value={monitorAspectId}
                onChange={(e) => setMonitorAspectId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              >
                {CS2_MONITOR_ASPECTS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[var(--text-muted)]">
                Horizontal scaling factor = Display Aspect ({metrics.monitorAspectRatio.toFixed(4)}) ÷ Render Aspect ({metrics.pixelAspectRatio.toFixed(4)}).
              </p>
            </div>
          )}
        </div>

        {/* Right Hero Metrics & Visual Comparison */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Aspect Ratio Card */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
              <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">
                Render Aspect Ratio
              </span>
              <div className="text-3xl font-black font-mono text-[var(--text)]">
                {metrics.nominalAspectLabel}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] font-mono">
                {metrics.is2560x1080
                  ? `Exact 64:27 (${metrics.pixelAspectRatio.toFixed(4)})`
                  : `Ratio ${metrics.pixelAspectRatio.toFixed(4)}`}
              </p>
            </div>

            {/* Horizontal FOV Card */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                Horizontal FOV
              </span>
              <div className="text-3xl font-black font-mono text-emerald-300">
                {metrics.nominal219HFovDeg
                  ? `${metrics.nominal219HFovDeg.toFixed(2)}°`
                  : `${metrics.renderHFovDeg.toFixed(2)}°`}
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {metrics.nominal219HFovDeg
                  ? `21:9 standard (exact 64:27: ${metrics.renderHFovDeg.toFixed(2)}°)`
                  : 'Fixed engine render FOV'}
              </p>
            </div>

            {/* Model Width Factor Card */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                Model Width Factor
              </span>
              <div className="text-3xl font-black font-mono text-amber-300">
                {metrics.modelWidthFactor === 1
                  ? '1.0'
                  : metrics.modelWidthFactor.toFixed(4)}
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {metrics.modelWidthFactor > 1.001
                  ? `Models ${metrics.widerPercentage.toFixed(1)}% wider`
                  : metrics.modelWidthFactor < 0.999
                  ? `Models ${Math.abs(metrics.widerPercentage).toFixed(1)}% compressed`
                  : '1.0x unstretched proportions'}
              </p>
            </div>
          </div>

          {/* Visual Stretch & FOV Comparison Diagram */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                Screen Geometry &amp; Model Width Visualization
              </span>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                {displayMode === 'stretched'
                  ? `Stretched ${metrics.nominalAspectLabel} on ${metrics.monitorAspectLabel}`
                  : displayMode === 'black-bars'
                  ? `Black Bars (${metrics.nominalAspectLabel})`
                  : `Native ${metrics.nominalAspectLabel}`}
              </span>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-[var(--border)] flex flex-col items-center gap-3">
              {/* Monitor Bezel Simulation */}
              <div className="w-full max-w-md aspect-[16/9] bg-slate-900 border-2 border-slate-700 rounded-md relative overflow-hidden flex items-center justify-center">
                {/* Active Render Viewport */}
                <div
                  className="h-full bg-gradient-to-b from-slate-800 to-slate-900 flex flex-col items-center justify-center relative transition-all duration-200 border-x border-[var(--accent)]/40"
                  style={{
                    width:
                      displayMode === 'black-bars'
                        ? `${Math.min(100, (metrics.pixelAspectRatio / (16 / 9)) * 100)}%`
                        : '100%',
                  }}
                >
                  {/* Simulated Character Target Silhouette scaled horizontally by modelWidthFactor */}
                  <div
                    className="flex flex-col items-center transition-transform duration-200"
                    style={{
                      transform: `scaleX(${Math.max(0.65, Math.min(1.6, metrics.modelWidthFactor))})`,
                    }}
                  >
                    <div className="w-4 h-4 rounded-full bg-[var(--accent)] border border-white/40 mb-0.5" />
                    <div className="w-7 h-10 rounded-t bg-[var(--accent)]/80 border border-white/30" />
                  </div>
                  <span className="text-[10px] font-mono text-slate-300 mt-2">
                    Model Scale: {metrics.modelWidthFactor === 1 ? '1.0x' : `${metrics.modelWidthFactor.toFixed(4)}x`}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between w-full text-[11px] text-[var(--text-muted)]">
                <span>
                  Render hFOV stays{' '}
                  <strong className="text-[var(--text)]">
                    {metrics.nominal219HFovDeg
                      ? `${metrics.nominal219HFovDeg.toFixed(2)}°`
                      : `${metrics.renderHFovDeg.toFixed(2)}°`}
                  </strong>{' '}
                  even when stretched.
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <Users className="w-3.5 h-3.5" />
                  <span>1280×960 (4:3 stretched): 53% of pros (Nov 2026)</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Common Aspect Ratio Reference Table */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Verified CS2 Aspect Ratio &amp; Horizontal FOV Reference Table
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Standard engine values calculated from hFOV = 2 × atan( tan(45°) × (aspect ÷ (4/3)) ).
            </p>
          </div>
          <Maximize className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-2.5 px-3">Aspect Ratio</th>
                <th className="py-2.5 px-3">Example Resolution</th>
                <th className="py-2.5 px-3">Decimal Ratio</th>
                <th className="py-2.5 px-3">Horizontal FOV</th>
                <th className="py-2.5 px-3">Stretched on 16:9 Factor</th>
                <th className="py-2.5 px-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {CS2_REFERENCE_ASPECT_TABLE.map((row) => {
                const isCurrent = row.aspectLabel === metrics.nominalAspectLabel;
                return (
                  <tr
                    key={row.aspectLabel}
                    className={`transition-colors ${
                      isCurrent
                        ? 'bg-[var(--accent)]/10 font-medium'
                        : 'hover:bg-[var(--surface-raised)]/30'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-[var(--text)]">
                      {row.aspectLabel}
                      {isCurrent && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-[var(--accent)] text-white text-[9px] font-bold">
                          Current
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                      {row.exampleResolution}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-muted)]">
                      {row.decimalRatio}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">
                      {row.hFovDeg.toFixed(2)}°
                    </td>
                    <td className="py-2.5 px-3 font-mono text-amber-300">
                      {row.stretchedOn169Factor}x
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-[var(--text-muted)]">
                      {row.notes}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verified Formula & Pro Reference Notes */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <span>Verified CS2 Aspect Ratio &amp; Stretched Scaling Rules (§10 Reference)</span>
        </div>
        <p>
          CS2 locks vertical camera FOV in competitive matchmaking, expanding horizontal peripheral vision via the Hor+ projection formula: <span className="font-mono text-[var(--text)]">hFOV = 2 × atan( tan(45°) × (aspect ÷ (4/3)) )</span>, where 4:3 produces exactly 90.00°. Stretching a 4:3 image onto a 16:9 monitor keeps the render hFOV at 90.00° while scaling every pixel horizontally by <span className="font-mono text-[var(--text)]">(16/9) ÷ (4/3) = 1.3333</span> (making player models appear 33.3% wider).
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          Reference only: 1280×960 (4:3 stretched) is used by 53% of CS2 professional players (ProSettings, Nov 2026). Black-bars mode retains a 1.0 scaling factor by adding vertical borders.
        </p>
      </div>
    </div>
  );
}
