/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import {
  FREE_FIRE_DEVICE_ANCHOR_PRESETS,
  FREE_FIRE_DEVICE_CONVERTER_NOTES,
  FREE_FIRE_FPS_OPTIONS,
  FREE_FIRE_SLIDERS,
  FreeFireFpsOption,
  FreeFireSliderId,
  convertFreeFireDeviceSensitivity,
} from '../../data/freeFireSensitivityData';

const QUICK_SCREEN_PRESETS = [5.8, 6.1, 6.5, 6.7, 11.0];

export default function FreeFireDeviceSensitivityConverter() {
  const defaultAnchor = FREE_FIRE_DEVICE_ANCHOR_PRESETS[0]; // 6.1", 120 FPS (General 170, Red Dot 162, 4x 137)

  const [sourcePresetId, setSourcePresetId] = useState<string>(
    defaultAnchor.id
  );
  const [sourceScreenInput, setSourceScreenInput] = useState<string>('6.1');
  const [sourceFps, setSourceFps] = useState<FreeFireFpsOption>(120);
  const [sourceValues, setSourceValues] = useState<
    Record<FreeFireSliderId, number>
  >({ ...defaultAnchor.values });

  const [targetScreenInput, setTargetScreenInput] = useState<string>('6.7');
  const [targetFps, setTargetFps] = useState<FreeFireFpsOption>(120);
  const [enforceSanityRanges, setEnforceSanityRanges] =
    useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const parsedSourceScreen = useMemo(() => {
    const val = parseFloat(sourceScreenInput);
    if (!Number.isFinite(val)) return 6.1;
    return Math.min(13.0, Math.max(4.7, val));
  }, [sourceScreenInput]);

  const parsedTargetScreen = useMemo(() => {
    const val = parseFloat(targetScreenInput);
    if (!Number.isFinite(val)) return 6.7;
    return Math.min(13.0, Math.max(4.7, val));
  }, [targetScreenInput]);

  const handleSelectAnchorPreset = (presetId: string) => {
    const found = FREE_FIRE_DEVICE_ANCHOR_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSourcePresetId(found.id);
    setSourceScreenInput(String(found.screenInches));
    setSourceFps(found.fps);
    setSourceValues({ ...found.values });
  };

  const handleReset = () => {
    handleSelectAnchorPreset(defaultAnchor.id);
    setTargetScreenInput('6.7');
    setTargetFps(120);
    setEnforceSanityRanges(false);
  };

  const handleSourceValueChange = (
    sliderId: FreeFireSliderId,
    rawStr: string
  ) => {
    const parsed = parseInt(rawStr, 10);
    const safeVal = Number.isFinite(parsed)
      ? Math.min(200, Math.max(0, parsed))
      : 0;
    setSourceValues((prev) => ({ ...prev, [sliderId]: safeVal }));
  };

  const result = useMemo(() => {
    return convertFreeFireDeviceSensitivity({
      sourceScreenInches: parsedSourceScreen,
      targetScreenInches: parsedTargetScreen,
      sourceFps,
      targetFps,
      sourceValues,
      enforceSanityRanges,
    });
  }, [
    parsedSourceScreen,
    parsedTargetScreen,
    sourceFps,
    targetFps,
    sourceValues,
    enforceSanityRanges,
  ]);

  const handleCopy = async () => {
    const lines = [
      `Free Fire & Free Fire MAX Device Conversion (${parsedSourceScreen.toFixed(1)}″ @ ${sourceFps} FPS → ${parsedTargetScreen.toFixed(1)}″ @ ${targetFps} FPS)`,
      'Community Model (preserves physical thumb travel adjusted by §4 FPS deltas; no gyroscope in Free Fire)',
      '',
      ...result.rows.map(
        (r) =>
          `${r.label}: ${r.sourceValue} → ${r.value} (Screen ${r.screenDelta >= 0 ? '+' : ''}${r.screenDelta}, FPS ${r.fpsDelta >= 0 ? '+' : ''}${r.fpsDelta})`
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Smartphone className="w-4 h-4" />
            <span>
              OB44 Scale (0–200) · Community Thumb-Travel &amp; FPS Delta Model ·
              No Gyroscope
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Device-to-Device Sensitivity Converter
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 6.1″ → 6.7″</span>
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

      {/* Anchor Presets Row */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
            Load §4 Device Anchor Preset as Source
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Published §4 iPhone 14/15 anchors + §1a baseline
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {FREE_FIRE_DEVICE_ANCHOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectAnchorPreset(preset.id)}
              className={`text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                sourcePresetId === preset.id
                  ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--text)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
              }`}
            >
              <div className="font-bold truncate">{preset.name}</div>
              <div className="text-[10px] font-mono text-[var(--accent)] mt-0.5 truncate">
                {preset.sourceNote}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Source & Target Device Config */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Source Device */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Source Device
            </h3>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {parsedSourceScreen.toFixed(1)}″ · {sourceFps} FPS
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="ff-dev-src-screen"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Screen Diagonal (Inches)
              </label>
              <input
                id="ff-dev-src-screen"
                type="number"
                min={4.7}
                max={13.0}
                step={0.1}
                value={sourceScreenInput}
                onChange={(e) => setSourceScreenInput(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono text-[var(--text)] tabular-nums"
              />
              <div className="flex flex-wrap gap-1">
                {QUICK_SCREEN_PRESETS.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSourceScreenInput(String(sz))}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono cursor-pointer border ${
                      Math.abs(parsedSourceScreen - sz) < 0.05
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                        : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-white'
                    }`}
                  >
                    {sz}″
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-soft)] block">
                Source FPS
              </span>
              <div className="grid grid-cols-5 gap-1 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
                {FREE_FIRE_FPS_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSourceFps(opt)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold cursor-pointer tabular-nums ${
                      sourceFps === opt
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)] hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Target Device */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Target Device
            </h3>
            <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
              {parsedTargetScreen.toFixed(1)}″ · {targetFps} FPS
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="ff-dev-tgt-screen"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Screen Diagonal (Inches)
              </label>
              <input
                id="ff-dev-tgt-screen"
                type="number"
                min={4.7}
                max={13.0}
                step={0.1}
                value={targetScreenInput}
                onChange={(e) => setTargetScreenInput(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono text-[var(--text)] tabular-nums"
              />
              <div className="flex flex-wrap gap-1">
                {QUICK_SCREEN_PRESETS.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setTargetScreenInput(String(sz))}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono cursor-pointer border ${
                      Math.abs(parsedTargetScreen - sz) < 0.05
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                        : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-white'
                    }`}
                  >
                    {sz}″
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-soft)] block">
                Target FPS
              </span>
              <div className="grid grid-cols-5 gap-1 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
                {FREE_FIRE_FPS_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setTargetFps(opt)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold cursor-pointer tabular-nums ${
                      targetFps === opt
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)] hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="flex items-start gap-2 cursor-pointer pt-1 border-t border-[var(--border)]">
            <input
              type="checkbox"
              checked={enforceSanityRanges}
              onChange={(e) => setEnforceSanityRanges(e.target.checked)}
              className="mt-0.5 rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]"
            />
            <span className="text-xs text-[var(--text-soft)] leading-snug">
              Clamp outputs to §1b sanity ranges (keep unchecked to preserve
              exact §4 anchor conversions like 170 → 164 while flagging §1b
              differences).
            </span>
          </label>
        </div>
      </div>

      {/* Community Model Disclosure */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-[var(--text)]">
            {FREE_FIRE_DEVICE_CONVERTER_NOTES.communityModelLabel}
          </p>
          <p className="text-[var(--muted)] leading-relaxed">
            {FREE_FIRE_DEVICE_CONVERTER_NOTES.derivedDeltasNote}{' '}
            {FREE_FIRE_DEVICE_CONVERTER_NOTES.perDeviceNote}
          </p>
        </div>
      </div>

      {/* Output Conversion Matrix */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Converted 6-Slider Profile (0–200 OB44 Scale)
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Edit any Source slider directly on the left; converted values
              update live.
            </p>
          </div>

          <div className="text-xs font-mono">
            {result.outOfSanityRows.length === 0 ? (
              <span className="text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>All Values Within §1b</span>
              </span>
            ) : (
              <span className="text-amber-300 inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {result.outOfSanityRows.length} Value
                  {result.outOfSanityRows.length === 1 ? '' : 's'} Outside §1b
                  Sanity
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
                <th className="py-3 px-4 text-right">Source (0–200)</th>
                <th className="py-3 px-4 text-right">Screen Δ</th>
                <th className="py-3 px-4 text-right">FPS Δ</th>
                <th className="py-3 px-4 text-right">Target (0–200)</th>
                <th className="py-3 px-4 text-right">§1b Sanity Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-sm">
              {result.rows.map((row) => (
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

                  <td className="py-3.5 px-4 text-right">
                    <input
                      type="number"
                      aria-label={`Source ${row.label}`}
                      min={0}
                      max={200}
                      value={sourceValues[row.sliderId]}
                      onChange={(e) =>
                        handleSourceValueChange(row.sliderId, e.target.value)
                      }
                      className="w-20 text-center font-mono text-sm font-bold tabular-nums px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                    />
                  </td>

                  <td className="py-3.5 px-4 text-right font-mono text-xs text-[var(--text-soft)] tabular-nums">
                    {row.screenDelta >= 0 ? `+${row.screenDelta}` : row.screenDelta}
                  </td>

                  <td className="py-3.5 px-4 text-right font-mono text-xs text-[var(--text-soft)] tabular-nums">
                    {row.fpsDelta >= 0 ? `+${row.fpsDelta}` : row.fpsDelta}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <span className="font-mono text-base font-bold text-[var(--accent)] tabular-nums">
                      {row.value}
                    </span>
                    {row.clamped && (
                      <div className="text-[10px] font-mono text-amber-300 tabular-nums">
                        raw {row.rawTargetValue} → clamped
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-right text-xs font-mono">
                    {row.outsideSanity ? (
                      <span className="text-amber-300 inline-flex items-center gap-1 justify-end">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {row.clamped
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
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
