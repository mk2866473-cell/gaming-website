/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Compass,
  Copy,
  Info,
  Maximize2,
  Monitor,
  RotateCcw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  COD_ADS_FOV_EXPLANATION,
  COD_FOV_ASPECT_PRESETS,
  COD_FOV_REFERENCE_SLIDERS,
  COD_FOV_SLIDER_DEFAULT,
  COD_FOV_SLIDER_MAX,
  COD_FOV_SLIDER_MIN,
  CS2_DEFAULT_VERTICAL_FOV,
  buildCodFovReferenceTable,
  calculateCodFovMetrics,
  calculateMatchingCodSliderFromVertical,
} from '../../data/codFovData';

export default function CodFovCalculator() {
  const [sliderInput, setSliderInput] = useState<number>(COD_FOV_SLIDER_DEFAULT);
  const [aspectChoice, setAspectChoice] = useState<string>('16:9');
  const [customWidthInput, setCustomWidthInput] = useState<string>('1920');
  const [customHeightInput, setCustomHeightInput] = useState<string>('1080');

  // Match View Sub-Module state
  const [targetVerticalInput, setTargetVerticalInput] = useState<string>(
    String(CS2_DEFAULT_VERTICAL_FOV)
  );

  const [copied, setCopied] = useState<boolean>(false);

  const parsedCustomWidth = useMemo(() => {
    const val = parseInt(customWidthInput, 10);
    if (!Number.isFinite(val) || val < 100) return 1920;
    return Math.min(15360, val);
  }, [customWidthInput]);

  const parsedCustomHeight = useMemo(() => {
    const val = parseInt(customHeightInput, 10);
    if (!Number.isFinite(val) || val < 100) return 1080;
    return Math.min(8640, val);
  }, [customHeightInput]);

  const { aspectWidth, aspectHeight } = useMemo(() => {
    if (aspectChoice === 'custom') {
      return { aspectWidth: parsedCustomWidth, aspectHeight: parsedCustomHeight };
    }
    const preset =
      COD_FOV_ASPECT_PRESETS.find((p) => p.id === aspectChoice) ??
      COD_FOV_ASPECT_PRESETS[2]; // 16:9
    return { aspectWidth: preset.width, aspectHeight: preset.height };
  }, [aspectChoice, parsedCustomWidth, parsedCustomHeight]);

  const metrics = useMemo(
    () => calculateCodFovMetrics(sliderInput, aspectWidth, aspectHeight),
    [sliderInput, aspectWidth, aspectHeight]
  );

  const parsedTargetVertical = useMemo(() => {
    const val = parseFloat(targetVerticalInput);
    if (!Number.isFinite(val) || val <= 0) return CS2_DEFAULT_VERTICAL_FOV;
    return Math.min(179, val);
  }, [targetVerticalInput]);

  const matchResult = useMemo(
    () => calculateMatchingCodSliderFromVertical(parsedTargetVertical),
    [parsedTargetVertical]
  );

  const referenceTable = useMemo(() => buildCodFovReferenceTable(), []);

  const handleReset = () => {
    setSliderInput(COD_FOV_SLIDER_DEFAULT);
    setAspectChoice('16:9');
    setCustomWidthInput('1920');
    setCustomHeightInput('1080');
    setTargetVerticalInput(String(CS2_DEFAULT_VERTICAL_FOV));
  };

  const handleCopy = async () => {
    const lines = [
      `Call of Duty FOV & Aspect Ratio (Slider ${metrics.sliderValue} on ${metrics.aspectLabel})`,
      `Vertical FOV: ${metrics.verticalFovFormatted}° (implied at 16:9 reference)`,
      `True Horizontal FOV: ${metrics.trueHorizontalFovFormatted}° (on ${metrics.aspectLabel} screen)`,
      `Reference 16:9 Slider: ${metrics.reference169HorizontalFovDeg}° (${metrics.horizontalDeltaFrom169Deg >= 0 ? '+' : ''}${metrics.horizontalDeltaFrom169Deg.toFixed(2)}° delta)`,
      `Cross-Game Match (Target ${matchResult.targetVerticalDeg}° Vertical): ${matchResult.statusMessage}`,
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
            <Maximize2 className="w-4 h-4 shrink-0" />
            <span>Hor+ Scaling Model · 16:9 Horizontal Reference · Verified Table</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Call of Duty FOV Calculator &amp; Converter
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

      {/* Main Grid: Inputs Left + Hero Visuals Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Column */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider pb-2 border-b border-[var(--border)]">
            Call of Duty FOV &amp; Display Setup
          </h3>

          {/* Slider Input with Range + Quick-Picks */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[var(--text)]">
                In-Game FOV Slider (60–120)
              </label>
              <span className="text-sm font-bold font-mono text-[var(--accent)]">
                {sliderInput}°
              </span>
            </div>
            <input
              type="range"
              aria-label="Call of Duty In-Game FOV Slider"
              min={COD_FOV_SLIDER_MIN}
              max={COD_FOV_SLIDER_MAX}
              step={1}
              value={sliderInput}
              onChange={(e) => setSliderInput(parseInt(e.target.value, 10))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
            <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] font-mono">
              <span>Min 60°</span>
              <span>Default 80°</span>
              <span>103° (Standard)</span>
              <span>Max 120°</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {COD_FOV_REFERENCE_SLIDERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSliderInput(s)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                    sliderInput === s
                      ? 'bg-[var(--accent)] text-white font-semibold'
                      : 'bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  {s}°{s === 80 ? ' (Default)' : s === 103 ? ' (Meta)' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio Selector */}
          <div className="space-y-2 pt-2 border-t border-[var(--border)]">
            <label className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Monitor Aspect Ratio</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {COD_FOV_ASPECT_PRESETS.map((p) => {
                const isSelected = aspectChoice === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAspectChoice(p.id)}
                    className={`p-2 rounded-lg border text-xs text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)] font-semibold'
                        : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    <div className="font-bold">{p.label}</div>
                    <div className="text-[9px] text-[var(--text-muted)] font-mono">
                      {p.aspect.toFixed(2)}
                    </div>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setAspectChoice('custom')}
                className={`p-2 rounded-lg border text-xs text-center transition-all cursor-pointer ${
                  aspectChoice === 'custom'
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)] font-semibold'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                <div className="font-bold">Custom</div>
                <div className="text-[9px] text-[var(--text-muted)]">W × H</div>
              </button>
            </div>
          </div>

          {/* Custom Width x Height */}
          {aspectChoice === 'custom' && (
            <div className="p-3.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg space-y-2">
              <span className="text-xs font-semibold text-[var(--text)] block">
                Custom Resolution (px)
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)] uppercase font-mono">
                    Width
                  </span>
                  <input
                    type="number"
                    min="100"
                    max="15360"
                    value={customWidthInput}
                    onChange={(e) => setCustomWidthInput(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="1920"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)] uppercase font-mono">
                    Height
                  </span>
                  <input
                    type="number"
                    min="100"
                    max="8640"
                    value={customHeightInput}
                    onChange={(e) => setCustomHeightInput(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="1080"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Hor+ Model Explanation Pill */}
          <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] text-[11px] text-[var(--text-muted)] space-y-1">
            <div className="font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>Hor+ Scaling Model (§2)</span>
            </div>
            <p className="leading-relaxed">
              The in-game slider specifies horizontal FOV for a 16:9 monitor. CoD locks the vertical FOV implied by that 16:9 view, so wider displays (21:9, 32:9) reveal more peripheral view, while narrower displays (4:3, 16:10) reveal less.
            </p>
          </div>
        </div>

        {/* Right Outputs & Visualization */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* True Horizontal FOV Card */}
            <div className="bg-[var(--surface)] border border-emerald-500/40 rounded-xl p-5 space-y-2">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                True Horizontal FOV ({metrics.aspectLabel})
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-emerald-300">
                  {metrics.trueHorizontalFovFormatted}°
                </span>
              </div>
              <p className="text-xs text-[var(--text-soft)]">
                {metrics.horizontalDeltaFrom169Deg >= 0 ? '+' : ''}
                {metrics.horizontalDeltaFrom169Deg.toFixed(2)}° vs 16:9 reference ({metrics.reference169HorizontalFovDeg}°)
              </p>
            </div>

            {/* Implied Vertical FOV Card */}
            <div className="bg-[var(--surface)] border border-[var(--accent)]/40 rounded-xl p-5 space-y-2">
              <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">
                Implied Vertical FOV
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-[var(--text)]">
                  {metrics.verticalFovFormatted}°
                </span>
              </div>
              <p className="text-xs text-[var(--text-soft)]">
                Constant across aspect ratios for slider {metrics.sliderValue}.
              </p>
            </div>
          </div>

          {/* Interactive Screen Aspect Diagram */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                Peripheral Viewing Angle Visualization
              </span>
              <span className="text-[10px] font-mono text-[var(--accent)]">
                Slider {metrics.sliderValue}° → {metrics.trueHorizontalFovFormatted}° True H-FOV
              </span>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-[var(--border)] flex flex-col items-center justify-center gap-3">
              {/* Outer monitor container */}
              <div className="w-full max-w-lg aspect-[16/9] bg-slate-900/80 border-2 border-slate-700 rounded-lg relative overflow-hidden flex items-center justify-center">
                {/* Active Hor+ FOV Screen representation */}
                <div
                  className="h-full bg-gradient-to-r from-violet-900/40 via-violet-600/30 to-violet-900/40 border-x-2 border-violet-400 relative flex items-center justify-center transition-all duration-200"
                  style={{
                    width: `${Math.min(100, (metrics.aspectRatio / (32 / 9)) * 100)}%`,
                  }}
                >
                  <div className="text-center p-2">
                    <div className="text-xs font-mono font-bold text-white drop-shadow">
                      {metrics.aspectLabel} Active Screen
                    </div>
                    <div className="text-[11px] font-mono text-emerald-300 font-bold">
                      {metrics.trueHorizontalFovFormatted}° True H-FOV
                    </div>
                    <div className="text-[10px] font-mono text-violet-200 mt-1">
                      Vertical FOV: {metrics.verticalFovFormatted}°
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
                <span>Vertical Locked: {metrics.verticalFovFormatted}°</span>
                <span>Aspect Ratio: {metrics.aspectRatio.toFixed(3)}</span>
                <span className="text-emerald-400">
                  {metrics.aspectRatio > 16 / 9
                    ? 'Peripheral vision expanded'
                    : metrics.aspectRatio < 16 / 9
                    ? 'Narrower peripheral vision'
                    : '1:1 reference'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Match Another Game's View Module */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="text-sm font-bold text-[var(--text)]">
                Match Another Game&apos;s View (Cross-Game Vertical FOV Matcher)
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Cross-game view matching goes through vertical FOV. Enter a target vertical FOV or pick the CS2 default view (73.74°).
            </p>
          </div>
          <Sliders className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </div>

        <div className="p-4 bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Target Vertical Input & Quick-Picks */}
            <div className="md:col-span-6 space-y-2">
              <label className="text-xs font-semibold text-[var(--text)]">
                Target Vertical FOV (Degrees)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="20"
                  max="160"
                  value={targetVerticalInput}
                  onChange={(e) => setTargetVerticalInput(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[var(--surface)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  placeholder="73.74"
                />
                <button
                  type="button"
                  onClick={() => setTargetVerticalInput(String(CS2_DEFAULT_VERTICAL_FOV))}
                  className="px-3 py-2 rounded bg-[var(--accent)] hover:opacity-90 text-white text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  CS2 Default (73.74°)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {[
                  { label: 'CS2 Default (73.74°)', val: 73.74 },
                  { label: 'Valorant (70.53°)', val: 70.53 },
                  { label: 'CoD Default (50.53°)', val: 50.53 },
                  { label: 'Test Out of Range (100°)', val: 100 },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setTargetVerticalInput(String(item.val))}
                    className="px-2 py-0.5 rounded bg-[var(--surface)] hover:bg-[var(--border)] text-[10px] font-mono text-[var(--text-soft)] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Match Result Display */}
            <div className="md:col-span-6 p-4 rounded-lg bg-[var(--surface)] border border-[var(--border)] space-y-2">
              <div className="text-[10px] uppercase font-bold text-[var(--text-muted)]">
                Matching Call of Duty Slider
              </div>

              {matchResult.canMatchExactly ? (
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black font-mono text-[var(--accent)]">
                      {matchResult.exactSliderFormatted}
                    </span>
                    <span className="text-xs font-mono text-[var(--text-soft)]">
                      (nearest settable integer: <strong className="text-white">{matchResult.nearestSettableSlider}</strong>)
                    </span>
                  </div>
                  <p className="text-xs text-emerald-400 font-medium">
                    Produces identical {matchResult.targetVerticalDeg}° vertical FOV in Call of Duty!
                  </p>
                  <button
                    type="button"
                    onClick={() => setSliderInput(matchResult.nearestSettableSlider)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline cursor-pointer pt-1"
                  >
                    <span>Apply {matchResult.nearestSettableSlider} to Slider Above</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Out of Call of Duty Slider Range (60–120)</span>
                  </div>
                  <p className="text-xs text-amber-200/90 leading-relaxed font-mono">
                    {matchResult.statusMessage}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    The tool reports it cannot be matched exactly in Call of Duty instead of silently clamping to 120 or 60.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Verified Reference Table */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Verified Call of Duty Aspect Ratio &amp; FOV Reference Table (§2)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Computed true viewing angles across key slider landmarks and common aspect ratios. Click any row to test it in the calculator.
            </p>
          </div>
          <Maximize2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-2.5 px-3">CoD Slider</th>
                <th className="py-2.5 px-3">Vertical FOV</th>
                <th className="py-2.5 px-3">4:3 H-FOV</th>
                <th className="py-2.5 px-3">16:10 H-FOV</th>
                <th className="py-2.5 px-3">16:9 H-FOV (Native)</th>
                <th className="py-2.5 px-3">21:9 Ultrawide</th>
                <th className="py-2.5 px-3">32:9 Super-Ultrawide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {referenceTable.map((row) => {
                const isCurrent = row.slider === metrics.sliderValue;
                return (
                  <tr
                    key={row.slider}
                    onClick={() => setSliderInput(row.slider)}
                    className={`transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--accent)]/15 font-medium'
                        : 'hover:bg-[var(--surface-raised)]/50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-[var(--text)]">
                      <div className="flex items-center gap-1.5">
                        <span>{row.slider}°</span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-white text-[9px] font-bold">
                            Active
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[var(--accent)]">
                      {row.verticalFovFormatted}°
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                      {row.h43Formatted}°
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                      {row.h1610Formatted}°
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-[var(--text)]">
                      {row.h169Formatted}°
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">
                      {row.h219Formatted}°
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-300">
                      {row.h329Formatted}°
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADS Field of View: Affected vs. Independent (Words Only — Verified Text) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <h3 className="text-sm font-bold text-[var(--text)]">
            {COD_ADS_FOV_EXPLANATION.title}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2">
            <span className="font-bold text-[var(--text)] text-sm block">
              1. Independent ADS FOV
            </span>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {COD_ADS_FOV_EXPLANATION.independent}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2">
            <span className="font-bold text-[var(--accent)] text-sm block">
              2. Affected ADS FOV
            </span>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {COD_ADS_FOV_EXPLANATION.affected}
            </p>
          </div>
        </div>

        <div className="p-3 bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-muted)] leading-relaxed flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{COD_ADS_FOV_EXPLANATION.disclaimer}</span>
        </div>
      </div>
    </div>
  );
}
