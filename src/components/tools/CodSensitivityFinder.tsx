/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Compass,
  Copy,
  Dices,
  Info,
  MousePointerClick,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  COD_COMMON_EQUIVALENT_DPIS,
  COD_CONTROLLER_NOTE,
  COD_DESCRIPTIVE_CM360_BANDS,
  COD_SHARED_YAW_NOTE,
  CodFinderBandChoice,
  generateCodSensitivityFinderResult,
} from '../../data/codSensitivityData';

export default function CodSensitivityFinder() {
  const [bandChoice, setBandChoice] = useState<CodFinderBandChoice>('balanced');
  const [customMinCmInput, setCustomMinCmInput] = useState<string>('35');
  const [customMaxCmInput, setCustomMaxCmInput] = useState<string>('50');
  const [dpiInput, setDpiInput] = useState<string>('800');
  const [rollNonce, setRollNonce] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const parsedDpi = useMemo(() => {
    const val = parseInt(dpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 800;
    return Math.min(32000, val);
  }, [dpiInput]);

  const parsedCustomMin = useMemo(() => {
    const val = parseFloat(customMinCmInput);
    if (!Number.isFinite(val) || val < 5) return 35;
    return Math.min(200, val);
  }, [customMinCmInput]);

  const parsedCustomMax = useMemo(() => {
    const val = parseFloat(customMaxCmInput);
    if (!Number.isFinite(val) || val <= parsedCustomMin) return parsedCustomMin + 15;
    return Math.min(250, val);
  }, [customMaxCmInput, parsedCustomMin]);

  const customRangeWarnings = useMemo(() => {
    if (bandChoice !== 'custom') return [];
    const warnings: string[] = [];
    const rawMin = parseFloat(customMinCmInput);
    const rawMax = parseFloat(customMaxCmInput);
    if (!Number.isFinite(rawMin) || rawMin < 5) {
      warnings.push(`Custom Min cm/360 adjusted to ${parsedCustomMin} cm (valid minimum is 5 cm).`);
    } else if (rawMin > 200) {
      warnings.push(`Custom Min cm/360 adjusted to ${parsedCustomMin} cm (capped at 200 cm).`);
    }
    if (!Number.isFinite(rawMax)) {
      warnings.push(`Custom Max cm/360 adjusted to ${parsedCustomMax} cm.`);
    } else if (rawMax <= parsedCustomMin) {
      warnings.push(
        `Custom Max (${rawMax} cm) must exceed Min (${parsedCustomMin} cm) — adjusted to ${parsedCustomMax} cm/360.`
      );
    } else if (rawMax > 250) {
      warnings.push(`Custom Max cm/360 adjusted to ${parsedCustomMax} cm (capped at 250 cm).`);
    }
    return warnings;
  }, [bandChoice, customMinCmInput, customMaxCmInput, parsedCustomMin, parsedCustomMax]);

  // Re-generate on band change, DPI change, custom limits change, or rollNonce bump
  const result = useMemo(() => {
    // rollNonce triggers fresh re-generation
    void rollNonce;
    return generateCodSensitivityFinderResult({
      bandChoice,
      customMinCm: parsedCustomMin,
      customMaxCm: parsedCustomMax,
      dpi: parsedDpi,
    });
  }, [bandChoice, parsedCustomMin, parsedCustomMax, parsedDpi, rollNonce]);

  const handleRoll = () => {
    setRollNonce((n) => n + 1);
  };

  const handleReset = () => {
    setBandChoice('balanced');
    setCustomMinCmInput('35');
    setCustomMaxCmInput('50');
    setDpiInput('800');
    setRollNonce((n) => n + 1);
  };

  const handleCopy = async () => {
    const lines = [
      `Call of Duty Generated Sensitivity (${result.bandLabel} @ ${result.dpi} DPI)`,
      `Generated CoD Sensitivity: ${result.sensitivity2dp} (eDPI: ${result.edpi.toFixed(1).replace(/\.0$/, '')})`,
      `Physical Turn Distance: ${result.cmPer360Formatted} cm/360 (${result.inchesPer360.toFixed(2)} in/360)`,
      `Band Theoretical Range: ${result.theoreticalMinSens2dp} – ${result.theoreticalMaxSens2dp} (${result.minCm}–${result.maxCm} cm/360)`,
      `CS2 Equivalent: ${result.cs2EquivalentSens2dp} (CS2 yaw 0.022)`,
      `Valorant Equivalent: ${result.valorantEquivalentSens2dp} (Valorant yaw 0.07)`,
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
            <Target className="w-4 h-4 shrink-0" />
            <span>In-Band CoD Sensitivity Generator · 0.0066° Yaw · Cross-Game Equivalents</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Call of Duty Sensitivity Finder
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

      {/* Main Grid: Settings & Band Left + Generated Output Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Column */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              1. Choose cm/360 Swipe Band
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Pick one of the five descriptive turn distance bands, or set a custom min–max range.
            </p>
          </div>

          {/* 5 Descriptive Bands + Custom */}
          <div className="space-y-2">
            {COD_DESCRIPTIVE_CM360_BANDS.map((band) => {
              const isSelected = bandChoice === band.id;
              return (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => setBandChoice(band.id)}
                  className={`w-full text-left p-3 rounded-lg border text-xs transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)] font-semibold'
                      : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-bold flex items-center gap-2">
                      <span>{band.label}</span>
                      <span className="text-[10px] font-mono text-[var(--accent)]">
                        {band.rangeLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] font-normal">
                      {band.description}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0 ml-2" />
                  )}
                </button>
              );
            })}

            {/* Custom Range Option */}
            <button
              type="button"
              onClick={() => setBandChoice('custom')}
              className={`w-full text-left p-3 rounded-lg border text-xs transition-all cursor-pointer flex items-center justify-between ${
                bandChoice === 'custom'
                  ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)] font-semibold'
                  : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              <div className="space-y-0.5">
                <div className="font-bold">Custom Min–Max Band</div>
                <div className="text-[11px] text-[var(--text-muted)] font-normal">
                  Define your own preferred turn distance window in cm/360.
                </div>
              </div>
              {bandChoice === 'custom' && (
                <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0 ml-2" />
              )}
            </button>
          </div>

          {/* Custom Min / Max Inputs (when custom selected) */}
          {bandChoice === 'custom' && (
            <div className="p-3.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg space-y-3">
              <label className="text-xs font-semibold text-[var(--text)] block">
                Custom cm/360 Boundaries
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    Min cm/360 (Fastest edge)
                  </span>
                  <input
                    type="number"
                    min="5"
                    max="150"
                    step="1"
                    value={customMinCmInput}
                    onChange={(e) => setCustomMinCmInput(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="35"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    Max cm/360 (Slowest edge)
                  </span>
                  <input
                    type="number"
                    min="6"
                    max="200"
                    step="1"
                    value={customMaxCmInput}
                    onChange={(e) => setCustomMaxCmInput(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="50"
                  />
                </div>
              </div>
              {customRangeWarnings.length > 0 && (
                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    {customRangeWarnings.map((warning) => (
                      <div key={warning}>{warning}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Hardware DPI Input */}
          <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[var(--text)]">
                2. Mouse Hardware DPI
              </label>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                Sensor DPI
              </span>
            </div>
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

          {/* Re-Roll Action Button */}
          <button
            type="button"
            onClick={handleRoll}
            className="w-full py-3 rounded-xl bg-[var(--accent)] hover:opacity-95 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
          >
            <Dices className="w-4 h-4" />
            <span>Generate / Re-Roll In-Band Sensitivity</span>
          </button>
        </div>

        {/* Right Output Column */}
        <div className="lg:col-span-7 space-y-4">
          {/* Hero Result Card */}
          <div className="bg-[var(--surface)] border border-[var(--accent)]/40 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <span className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Generated Call of Duty Sensitivity
              </span>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                BO7 / MW4 / Warzone
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  In-Game Menu Value (@ {result.dpi} DPI)
                </div>
                <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-[var(--text)]">
                  {result.sensitivity2dp}
                </div>
                <div className="text-xs font-mono text-[var(--text-soft)] mt-1">
                  eDPI: {result.edpi.toFixed(1).replace(/\.0$/, '')} ({result.dpi} × {result.sensitivity2dp})
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                <div className="text-[10px] uppercase font-bold text-[var(--text-muted)]">
                  Exact Physical Distance
                </div>
                <div className="text-2xl font-black font-mono text-emerald-400">
                  {result.cmPer360Formatted} cm/360
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)]">
                  {result.inchesPer360.toFixed(2)} in/360
                </div>
              </div>
            </div>

            {/* Band Range Verification Badge */}
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-emerald-300">
                  Guaranteed Inside {result.bandLabel}
                </div>
                <p className="text-[11px] text-emerald-200/90 leading-relaxed">
                  At {result.dpi} DPI, this {result.minCm}–{result.maxCm} cm/360 band bounds Call of Duty sensitivity between{' '}
                  <strong className="font-mono text-white">{result.theoreticalMinSens2dp}</strong> and{' '}
                  <strong className="font-mono text-white">{result.theoreticalMaxSens2dp}</strong>. Generated sensitivity is derived strictly from the band edges with zero silent clamping.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRoll}
              className="w-full py-2.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Dices className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Roll Another Inside This Band</span>
            </button>
          </div>

          {/* Cross-Game Equivalents at Same DPI */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Cross-Game Sensitivity Equivalents (@ {result.dpi} DPI)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Equivalent in-game sensitivities matching your generated {result.cmPer360Formatted} cm/360 turn across CS2 and Valorant.
                </p>
              </div>
              <Compass className="w-4 h-4 text-[var(--accent)] shrink-0" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* CS2 Equivalent */}
              <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--text)]">CS2 (Counter-Strike 2)</span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Yaw 0.022°
                  </span>
                </div>
                <div className="text-2xl font-black font-mono text-[var(--accent)]">
                  {result.cs2EquivalentSens2dp}
                  <span className="text-xs font-mono text-[var(--text-muted)] font-normal ml-1.5">
                    ({result.cs2EquivalentSens3dp})
                  </span>
                </div>
                <div className="text-[11px] font-mono text-emerald-400">
                  {result.cmPer360Formatted} cm/360 (1:1 distance match)
                </div>
                <p className="text-[10px] text-[var(--text-muted)] pt-0.5">
                  CoD sens × (0.0066 ÷ 0.022) = CoD × 0.3
                </p>
              </div>

              {/* Valorant Equivalent */}
              <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--text)]">Valorant</span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Yaw 0.070°
                  </span>
                </div>
                <div className="text-2xl font-black font-mono text-[var(--accent)]">
                  {result.valorantEquivalentSens2dp}
                  <span className="text-xs font-mono text-[var(--text-muted)] font-normal ml-1.5">
                    ({result.valorantEquivalentSens3dp})
                  </span>
                </div>
                <div className="text-[11px] font-mono text-emerald-400">
                  {result.cmPer360Formatted} cm/360 (1:1 distance match)
                </div>
                <p className="text-[10px] text-[var(--text-muted)] pt-0.5">
                  CoD sens × (0.0066 ÷ 0.07) = CoD ÷ 10.606
                </p>
              </div>
            </div>
          </div>

          {/* Theoretical Limits & Controller Disclaimer */}
          <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-[var(--text)]">Verified Sensitivity Band Math (§1):</strong>{' '}
                {COD_SHARED_YAW_NOTE} cm/360 = 138,545.45 ÷ (DPI × Sens). Minimum sensitivity corresponds to the slowest band edge ({result.maxCm} cm) and maximum sensitivity to the fastest edge ({result.minCm} cm).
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
      </div>
    </div>
  );
}
