/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Compass,
  Info,
  Maximize2,
  Monitor,
  RotateCcw,
} from 'lucide-react';

export type AspectPresetId = '16:9' | '16:10' | '21:9' | '4:3' | '5:4' | 'custom';
export type FovInputMode = 'vfov' | 'hfov';

export interface AspectRatioPreset {
  id: Exclude<AspectPresetId, 'custom'>;
  label: string;
  width: number;
  height: number;
  ratio: number;
  commonResolutions: string;
}

export const ASPECT_RATIO_PRESETS: AspectRatioPreset[] = [
  {
    id: '16:9',
    label: '16:9',
    width: 16,
    height: 9,
    ratio: 16 / 9,
    commonResolutions: '1920×1080, 2560×1440, 3840×2160',
  },
  {
    id: '16:10',
    label: '16:10',
    width: 16,
    height: 10,
    ratio: 16 / 10,
    commonResolutions: '1920×1200, 1280×800 (Steam Deck)',
  },
  {
    id: '21:9',
    label: '21:9',
    width: 21,
    height: 9,
    ratio: 21 / 9,
    commonResolutions: '2560×1080, 3440×1440 (Ultrawide)',
  },
  {
    id: '4:3',
    label: '4:3',
    width: 4,
    height: 3,
    ratio: 4 / 3,
    commonResolutions: '1280×960, 1024×768 (Classic / Stretched)',
  },
  {
    id: '5:4',
    label: '5:4',
    width: 5,
    height: 4,
    ratio: 5 / 4,
    commonResolutions: '1280×1024 (Legacy / Stretched)',
  },
];

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * hFOV = 2 * atan( tan(vFOV / 2) * aspectRatio )
 */
export function verticalToHorizontalFov(vFovDeg: number, aspectRatio: number): number {
  const halfVRad = degToRad(vFovDeg / 2);
  const halfHRad = Math.atan(Math.tan(halfVRad) * aspectRatio);
  return radToDeg(2 * halfHRad);
}

/**
 * vFOV = 2 * atan( tan(hFOV / 2) / aspectRatio )
 */
export function horizontalToVerticalFov(hFovDeg: number, aspectRatio: number): number {
  const halfHRad = degToRad(hFovDeg / 2);
  const halfVRad = Math.atan(Math.tan(halfHRad) / aspectRatio);
  return radToDeg(2 * halfVRad);
}

export interface FovConversionInput {
  mode: FovInputMode;
  fovDegrees: number;
  widthRatio: number;
  heightRatio: number;
  activePresetId: AspectPresetId;
}

export interface FovPresetRow {
  id: string;
  label: string;
  ratioDecimal: number;
  commonResolutions: string;
  vFovDeg: number;
  hFovDeg: number;
  isCurrent: boolean;
}

export interface FovConversionResult {
  valid: boolean;
  error?: string;
  mode: FovInputMode;
  aspectRatio: number;
  aspectLabel: string;
  vFovDeg: number;
  hFovDeg: number;
  hFovAt16x9Deg: number;
  hFovAt4x3Deg: number;
  presetTable: FovPresetRow[];
}

export function calculateFovAspectRatio(input: FovConversionInput): FovConversionResult {
  const { mode, fovDegrees, widthRatio, heightRatio, activePresetId } = input;

  const invalid = (error: string): FovConversionResult => ({
    valid: false,
    error,
    mode,
    aspectRatio: 16 / 9,
    aspectLabel: '16:9',
    vFovDeg: 90,
    hFovDeg: 121.28,
    hFovAt16x9Deg: 121.28,
    hFovAt4x3Deg: 106.26,
    presetTable: [],
  });

  if (!Number.isFinite(widthRatio) || widthRatio <= 0 || widthRatio > 10000) {
    return invalid('Aspect width must be greater than 0.');
  }
  if (!Number.isFinite(heightRatio) || heightRatio <= 0 || heightRatio > 10000) {
    return invalid('Aspect height must be greater than 0.');
  }
  if (!Number.isFinite(fovDegrees) || fovDegrees < 30 || fovDegrees > 170) {
    return invalid('FOV must be between 30° and 170°.');
  }

  const aspectRatio = widthRatio / heightRatio;
  if (aspectRatio < 0.2 || aspectRatio > 10) {
    return invalid('Aspect ratio (width ÷ height) must be between 0.2 and 10.');
  }

  const vFovDeg =
    mode === 'vfov' ? fovDegrees : horizontalToVerticalFov(fovDegrees, aspectRatio);
  const hFovDeg =
    mode === 'hfov' ? fovDegrees : verticalToHorizontalFov(fovDegrees, aspectRatio);

  if (vFovDeg <= 0 || vFovDeg >= 179.9 || hFovDeg <= 0 || hFovDeg >= 179.9) {
    return invalid('Resulting FOV angle is outside valid geometric bounds (0°–180°).');
  }

  const aspectLabel =
    activePresetId === 'custom' ? `${widthRatio}:${heightRatio}` : activePresetId;

  const presetTable: FovPresetRow[] = ASPECT_RATIO_PRESETS.map((preset) => ({
    id: preset.id,
    label: preset.label,
    ratioDecimal: Number(preset.ratio.toFixed(2)),
    commonResolutions: preset.commonResolutions,
    vFovDeg: Number(vFovDeg.toFixed(2)),
    hFovDeg: Number(verticalToHorizontalFov(vFovDeg, preset.ratio).toFixed(2)),
    isCurrent: activePresetId === preset.id,
  }));

  if (activePresetId === 'custom') {
    presetTable.unshift({
      id: 'custom',
      label: `Custom (${widthRatio}:${heightRatio})`,
      ratioDecimal: Number(aspectRatio.toFixed(2)),
      commonResolutions: 'Custom aspect ratio',
      vFovDeg: Number(vFovDeg.toFixed(2)),
      hFovDeg: Number(hFovDeg.toFixed(2)),
      isCurrent: true,
    });
  }

  return {
    valid: true,
    mode,
    aspectRatio: Number(aspectRatio.toFixed(4)),
    aspectLabel,
    vFovDeg: Number(vFovDeg.toFixed(2)),
    hFovDeg: Number(hFovDeg.toFixed(2)),
    hFovAt16x9Deg: Number(verticalToHorizontalFov(vFovDeg, 16 / 9).toFixed(2)),
    hFovAt4x3Deg: Number(verticalToHorizontalFov(vFovDeg, 4 / 3).toFixed(2)),
    presetTable,
  };
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function FovAspectRatioCalculator() {
  const [presetId, setPresetId] = useState<AspectPresetId>('16:9');
  const [customWidthText, setCustomWidthText] = useState<string>('32');
  const [customHeightText, setCustomHeightText] = useState<string>('9');
  const [mode, setMode] = useState<FovInputMode>('vfov');
  const [fovText, setFovText] = useState<string>('90');

  const activePreset = ASPECT_RATIO_PRESETS.find((p) => p.id === presetId);
  const parsedCustomW = parseNumStrict(customWidthText);
  const parsedCustomH = parseNumStrict(customHeightText);
  const widthRatio = presetId === 'custom' ? parsedCustomW : (activePreset?.width ?? 16);
  const heightRatio = presetId === 'custom' ? parsedCustomH : (activePreset?.height ?? 9);
  const parsedFov = parseNumStrict(fovText);

  const fovError = useMemo(() => {
    if (fovText.trim() === '') return 'Enter an FOV angle between 30° and 170°.';
    if (!Number.isFinite(parsedFov) || parsedFov < 30 || parsedFov > 170) {
      return 'FOV angle must be between 30° and 170°.';
    }
    return null;
  }, [fovText, parsedFov]);

  const customRatioError = useMemo(() => {
    if (presetId !== 'custom') return null;
    if (customWidthText.trim() === '' || customHeightText.trim() === '') {
      return 'Enter both custom aspect width and height.';
    }
    if (!Number.isFinite(parsedCustomW) || parsedCustomW <= 0 || parsedCustomW > 10000) {
      return 'Custom width must be greater than 0.';
    }
    if (!Number.isFinite(parsedCustomH) || parsedCustomH <= 0 || parsedCustomH > 10000) {
      return 'Custom height must be greater than 0.';
    }
    const r = parsedCustomW / parsedCustomH;
    if (r < 0.2 || r > 10) return 'Custom aspect ratio (width ÷ height) must be between 0.2 and 10.';
    return null;
  }, [presetId, customWidthText, customHeightText, parsedCustomW, parsedCustomH]);

  const result = useMemo(
    () =>
      calculateFovAspectRatio({
        mode,
        fovDegrees: parsedFov,
        widthRatio,
        heightRatio,
        activePresetId: presetId,
      }),
    [mode, parsedFov, widthRatio, heightRatio, presetId]
  );

  const handleModeSwitch = (nextMode: FovInputMode) => {
    if (nextMode === mode) return;
    if (result.valid) {
      setFovText(String(nextMode === 'vfov' ? result.vFovDeg : result.hFovDeg));
    }
    setMode(nextMode);
  };

  const handleReset = () => {
    setPresetId('16:9');
    setCustomWidthText('32');
    setCustomHeightText('9');
    setMode('vfov');
    setFovText('90');
  };

  const quickFovButtons =
    mode === 'vfov' ? [70, 74, 80, 90, 100] : [90, 103, 106.3, 110, 120];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Monitor className="w-5 h-5 text-sky-400" />
                Aspect Ratio &amp; Input FOV
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Convert cleanly between Vertical FOV (vFOV) and Horizontal FOV (hFOV).
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Aspect Ratio Presets */}
          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Display Aspect Ratio
            </span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Aspect ratio presets">
              {ASPECT_RATIO_PRESETS.map((preset) => {
                const isSelected = presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPresetId(preset.id)}
                    className={`rounded-xl border p-2.5 text-center transition-all min-h-[54px] ${
                      isSelected
                        ? 'border-sky-400 bg-sky-500/20 text-sky-100 ring-1 ring-sky-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-sky-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold font-mono">{preset.label}</div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5 font-mono">
                      {preset.ratio.toFixed(2)}:1
                    </div>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setPresetId('custom')}
                className={`rounded-xl border p-2.5 text-center transition-all min-h-[54px] ${
                  presetId === 'custom'
                    ? 'border-sky-400 bg-sky-500/20 text-sky-100 ring-1 ring-sky-400'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-sky-400/40'
                }`}
              >
                <div className="text-xs font-bold">Custom</div>
                <div className="text-[10px] text-[var(--muted)] mt-0.5">W : H</div>
              </button>
            </div>

            {presetId === 'custom' && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="fov-custom-w"
                      className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                    >
                      Width (or Ratio W)
                    </label>
                    <input
                      id="fov-custom-w"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={10000}
                      step="any"
                      value={customWidthText}
                      onChange={(e) => setCustomWidthText(e.target.value)}
                      className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fov-custom-h"
                      className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                    >
                      Height (or Ratio H)
                    </label>
                    <input
                      id="fov-custom-h"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={10000}
                      step="any"
                      value={customHeightText}
                      onChange={(e) => setCustomHeightText(e.target.value)}
                      className="field w-full min-h-[42px] font-mono tabular-nums text-sm"
                    />
                  </div>
                </div>
                {customRatioError && (
                  <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{customRatioError}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Input Mode (vFOV or hFOV) */}
          <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text)]">
                Bidirectional FOV Input
              </span>
              <button
                type="button"
                onClick={() => handleModeSwitch(mode === 'vfov' ? 'hfov' : 'vfov')}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-300 hover:text-sky-200 transition-colors"
              >
                <ArrowLeftRight className="w-3 h-3" />
                Swap to {mode === 'vfov' ? 'hFOV' : 'vFOV'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
              <button
                type="button"
                onClick={() => handleModeSwitch('vfov')}
                className={`rounded-md py-2 px-2.5 text-xs font-semibold transition-colors min-h-[38px] ${
                  mode === 'vfov'
                    ? 'bg-sky-500/20 text-sky-100 border border-sky-400/60'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                Vertical (vFOV)
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('hfov')}
                className={`rounded-md py-2 px-2.5 text-xs font-semibold transition-colors min-h-[38px] ${
                  mode === 'hfov'
                    ? 'bg-sky-500/20 text-sky-100 border border-sky-400/60'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                Horizontal (hFOV)
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="fov-angle-input"
                  className="text-xs font-medium text-[var(--text-soft)]"
                >
                  {mode === 'vfov' ? 'Vertical FOV (degrees)' : 'Horizontal FOV (degrees)'}
                </label>
                <span className="text-[11px] font-mono text-sky-300">30°–170°</span>
              </div>
              <input
                id="fov-angle-input"
                type="number"
                inputMode="decimal"
                min={30}
                max={170}
                step={0.1}
                value={fovText}
                onChange={(e) => setFovText(e.target.value)}
                aria-invalid={Boolean(fovError)}
                className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                  fovError ? 'border-rose-500/70 focus:border-rose-400' : ''
                }`}
              />
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {quickFovButtons.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setFovText(String(val))}
                  className={`rounded-lg border py-1.5 px-1 text-[11px] font-mono font-semibold transition-colors min-h-[38px] ${
                    Math.abs(parsedFov - val) < 0.05
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-sky-400/40'
                  }`}
                >
                  {val}°
                </button>
              ))}
            </div>

            {fovError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{fovError}</span>
              </p>
            )}
          </div>
        </section>

        {/* Right: Outputs & Conversion Table */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Compass className="w-5 h-5 text-sky-400" />
                Converted FOV &amp; Aspect Comparison
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `Aspect ${result.aspectLabel} (${result.aspectRatio.toFixed(2)}:1) · Exact trigonometric Hor+ scaling`
                  : 'Fix the highlighted inputs to calculate converted FOV.'}
              </p>
            </div>
            {result.valid && (
              <span className="rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-200 font-mono">
                {result.aspectLabel}
              </span>
            )}
          </div>

          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              {/* Primary Conversion Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-4">
                  <div className="text-xs text-sky-200 flex items-center justify-between">
                    <span>
                      {mode === 'vfov' ? 'Horizontal FOV (hFOV)' : 'Vertical FOV (vFOV)'}
                    </span>
                    <ArrowLeftRight className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div
                    data-testid="fov-converted-primary"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-sky-100 tabular-nums"
                  >
                    {mode === 'vfov' ? `${result.hFovDeg}°` : `${result.vFovDeg}°`}
                  </div>
                  <div className="text-[11px] text-sky-200/80 mt-1 tabular-nums">
                    {mode === 'vfov'
                      ? `From ${result.vFovDeg}° vFOV at ${result.aspectLabel}`
                      : `From ${result.hFovDeg}° hFOV at ${result.aspectLabel}`}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Paired Axis &amp; 16:9 Baseline</span>
                    <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div
                    data-testid="fov-paired-summary"
                    className="mt-1.5 text-xl sm:text-2xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.vFovDeg}° V · {result.hFovDeg}° H
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    Same vFOV on 16:9 = <strong className="text-emerald-300">{result.hFovAt16x9Deg}° hFOV</strong>
                  </div>
                </div>
              </div>

              {/* Same vFOV Across All Preset Aspect Ratios Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[var(--text)]">
                    Same Vertical FOV ({result.vFovDeg}°) Across Aspect Ratios
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">Hor+ scaling</span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Aspect</th>
                        <th className="hidden sm:table-cell py-2.5 px-3 font-semibold">Ratio</th>
                        <th className="py-2.5 px-3 font-semibold">Vertical (vFOV)</th>
                        <th className="py-2.5 px-3 font-semibold">Horizontal (hFOV)</th>
                        <th className="hidden md:table-cell py-2.5 px-3 font-semibold">Typical Displays</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      {result.presetTable.map((row) => (
                        <tr
                          key={row.id}
                          className={
                            row.isCurrent
                              ? 'bg-sky-500/15 font-semibold text-[var(--text)]'
                              : 'text-[var(--text-soft)]'
                          }
                        >
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {row.label}
                            {row.isCurrent && (
                              <span className="ml-1.5 text-[10px] font-sans font-bold text-sky-300">
                                (Selected)
                              </span>
                            )}
                          </td>
                          <td className="hidden sm:table-cell py-2.5 px-3 whitespace-nowrap">
                            {row.ratioDecimal}:1
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{row.vFovDeg}°</td>
                          <td className="py-2.5 px-3 text-sky-300 font-bold whitespace-nowrap">
                            {row.hFovDeg}°
                          </td>
                          <td className="hidden md:table-cell py-2.5 px-3 font-sans text-[11px] text-[var(--muted)]">
                            {row.commonResolutions}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Trigonometry Formula & Game Examples */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
                <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
                  <Info className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Common Game FOV Conventions (Examples) &amp; Formula</span>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[11px] space-y-1 overflow-x-auto">
                  <div>hFOV = 2 × atan( tan(vFOV / 2) × aspectRatio )</div>
                  <div>vFOV = 2 × atan( tan(hFOV / 2) ÷ aspectRatio )</div>
                </div>
                <ul className="space-y-1 text-[11px] text-[var(--muted)] list-disc pl-4">
                  <li>
                    <strong>Vertical FOV (vFOV) example games:</strong> Many shooters and engines (e.g., <em>Apex Legends</em>, <em>Halo Infinite</em>, <em>Rainbow Six Siege</em>, <em>Minecraft</em>) display or convert using vertical FOV — setting <strong>90° vFOV</strong> at <strong>16:9</strong> gives roughly <strong>121.3° hFOV</strong>.
                  </li>
                  <li>
                    <strong>Horizontal / 4:3-based example games:</strong> Games such as <em>Valorant</em> (103° hFOV on 16:9 ≈ 70.5° vFOV) and <em>Counter-Strike / Source</em> (90° base at 4:3 ≈ 73.7° vFOV ≈ 106.3° hFOV on 16:9) specify horizontal FOV instead.
                  </li>
                </ul>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
