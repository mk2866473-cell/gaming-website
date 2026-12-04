/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  FREE_FIRE_DEFAULT_OLD_PROFILE,
  FREE_FIRE_SCALE_ANCHORS,
  FREE_FIRE_SCALE_CONVERTER_NOTES,
  FreeFireScaleDirection,
  FreeFireSliderId,
  convertFreeFireScaleProfile,
} from '../../data/freeFireSensitivityData';

export default function FreeFireSensitivityScaleConverter() {
  const [direction, setDirection] =
    useState<FreeFireScaleDirection>('old_to_new');
  const [inputValues, setInputValues] = useState<
    Record<FreeFireSliderId, number>
  >({ ...FREE_FIRE_DEFAULT_OLD_PROFILE });
  const [enforceSanityRanges, setEnforceSanityRanges] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleToggleDirection = (nextDir: FreeFireScaleDirection) => {
    if (nextDir === direction) return;
    setDirection(nextDir);
    if (nextDir === 'old_to_new') {
      setInputValues({ ...FREE_FIRE_DEFAULT_OLD_PROFILE });
    } else {
      setInputValues({
        general: 185,
        red_dot: 178,
        '2x': 160,
        '4x': 140,
        sniper: 88,
        free_look: 120,
      });
    }
  };

  const handleReset = () => {
    setDirection('old_to_new');
    setInputValues({ ...FREE_FIRE_DEFAULT_OLD_PROFILE });
    setEnforceSanityRanges(false);
  };

  const handleLoadLow50Sample = () => {
    setDirection('old_to_new');
    setInputValues({
      general: 50,
      red_dot: 50,
      '2x': 50,
      '4x': 50,
      sniper: 37,
      free_look: 85,
    });
  };

  const handleInputChange = (sliderId: FreeFireSliderId, valStr: string) => {
    const parsed = parseInt(valStr, 10);
    const maxAllowed = direction === 'old_to_new' ? 100 : 200;
    const safeVal = Number.isFinite(parsed)
      ? Math.min(maxAllowed, Math.max(0, parsed))
      : 0;
    setInputValues((prev) => ({
      ...prev,
      [sliderId]: safeVal,
    }));
  };

  const convertedRows = useMemo(() => {
    return convertFreeFireScaleProfile({
      values: inputValues,
      direction,
      enforceSanityRanges,
    });
  }, [inputValues, direction, enforceSanityRanges]);

  const outOfSanityRows = useMemo(
    () => convertedRows.filter((r) => r.outsideSanity),
    [convertedRows]
  );

  const handleCopy = async () => {
    const dirLabel =
      direction === 'old_to_new'
        ? 'Pre-OB44 (0–100) → OB44+ (0–200)'
        : 'OB44+ (0–200) → Pre-OB44 (0–100)';
    const lines = [
      `Free Fire & Free Fire MAX Scale Conversion (${dirLabel})`,
      'Builder’s Piecewise-Linear Approximation using merged §3 anchors (NOT pure 2× doubling; Free Look 85 → 120)',
      'No Gyroscope in Free Fire (settings saved per device).',
      '',
      ...convertedRows.map(
        (r) =>
          `${r.label}: ${r.inputValue} → ${r.convertedValue} (Anchor: ${r.publishedPairLabel})`
      ),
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
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <ArrowLeftRight className="w-4 h-4" />
            <span>
              OB44 Scale Patch (16 Apr 2024) · Non-Linear Per-Slider Anchors · No
              Gyroscope
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            0–100 ↔ 0–200 Sensitivity Scale Converter
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadLow50Sample}
            className="px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            Sample: General 50 &amp; Free Look 85
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Anchors</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-primary text-xs font-bold cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Converted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Direction Switch & §1b Clamping Toggle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 grid grid-cols-2 gap-1.5 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
          <button
            type="button"
            onClick={() => handleToggleDirection('old_to_new')}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              direction === 'old_to_new'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[var(--text-soft)] hover:text-white'
            }`}
          >
            Pre-OB44 (0–100) → OB44+ (0–200)
          </button>
          <button
            type="button"
            onClick={() => handleToggleDirection('new_to_old')}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              direction === 'new_to_old'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[var(--text-soft)] hover:text-white'
            }`}
          >
            OB44+ (0–200) → Pre-OB44 (0–100)
          </button>
        </div>

        <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={enforceSanityRanges}
              onChange={(e) => setEnforceSanityRanges(e.target.checked)}
              className="mt-0.5 rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]"
            />
            <span className="text-xs text-[var(--text-soft)] leading-snug">
              Clamp 0–200 outputs to §1b sanity ranges (keep unchecked to view
              exact raw piecewise interpolation like General 50 → 97).
            </span>
          </label>
        </div>
      </div>

      {/* Approximation & Non-Doubling Callout */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-[var(--text)]">
            {FREE_FIRE_SCALE_CONVERTER_NOTES.builderModelLabel}
          </p>
          <p className="text-[var(--muted)] leading-relaxed">
            {FREE_FIRE_SCALE_CONVERTER_NOTES.historicalFact}{' '}
            {FREE_FIRE_SCALE_CONVERTER_NOTES.noGyroscopeNote}
          </p>
        </div>
      </div>

      {/* Conversion Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Per-Slider Scale Conversion Matrix (6 Sliders)
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Uses merged redgame + Trucoman dual-scale anchor pairs per slider
            </p>
          </div>

          <div className="text-xs font-mono">
            {outOfSanityRows.length === 0 ? (
              <span className="text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>All 0–200 Values Within §1b</span>
              </span>
            ) : (
              <span className="text-amber-300 inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {outOfSanityRows.length} Slider
                  {outOfSanityRows.length === 1 ? '' : 's'} Outside §1b Sanity
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
                <th className="py-3 px-4">Slider</th>
                <th className="py-3 px-4">§3 Anchor Pair</th>
                <th className="py-3 px-4 text-right">
                  {direction === 'old_to_new'
                    ? 'Input (0–100)'
                    : 'Input (0–200)'}
                </th>
                <th className="py-3 px-4 text-right">
                  {direction === 'old_to_new'
                    ? 'Converted (0–200)'
                    : 'Converted (0–100)'}
                </th>
                <th className="py-3 px-4 text-right">§1b Sanity Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-sm">
              {convertedRows.map((row) => {
                const maxIn = direction === 'old_to_new' ? 100 : 200;
                return (
                  <tr
                    key={row.sliderId}
                    className="hover:bg-[var(--surface)]/60 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[var(--text)]">
                        {row.label}
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        §1b band: {row.sanityRange.min}–{row.sanityRange.max}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-xs text-[var(--primary-light)] tabular-nums">
                      {row.publishedPairLabel}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <input
                        type="number"
                        aria-label={`${row.label} input`}
                        min={0}
                        max={maxIn}
                        value={inputValues[row.sliderId]}
                        onChange={(e) =>
                          handleInputChange(row.sliderId, e.target.value)
                        }
                        className="w-20 text-center font-mono text-sm font-bold tabular-nums px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                      />
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="font-mono text-base font-bold text-[var(--accent)] tabular-nums">
                        {row.convertedValue}
                      </div>
                      {Math.abs(row.rawConverted - row.convertedValue) >= 0.05 &&
                        !row.clampedToSanity && (
                          <div className="text-[10px] font-mono text-[var(--muted)] tabular-nums">
                            exact {row.rawConverted}
                          </div>
                        )}
                      {row.clampedToSanity && (
                        <div className="text-[10px] font-mono text-amber-300 tabular-nums">
                          raw {row.unclampedNewScaleValue} → clamped
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right text-xs font-mono">
                      {row.outsideSanity ? (
                        <span className="text-amber-300 inline-flex items-center gap-1 justify-end">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {row.clampedToSanity
                              ? `Clamped to ${row.sanityClampedValue}`
                              : `Outside ${row.sanityRange.min}–${row.sanityRange.max}`}
                          </span>
                        </span>
                      ) : (
                        <span className="text-emerald-400">
                          OK ({row.sanityRange.min}–{row.sanityRange.max})
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reference §3 Anchor Summary */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
        <div className="text-xs font-bold text-[var(--text)]">
          Verified §3 Merged Anchor Table (redgame + Trucoman)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs font-mono">
          {FREE_FIRE_SCALE_ANCHORS.map((a) => (
            <div
              key={a.sliderId}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5"
            >
              <div className="font-sans font-semibold text-[var(--text)]">
                {a.label}
              </div>
              <div className="text-[var(--accent)] mt-0.5">
                {a.publishedPairLabel}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
