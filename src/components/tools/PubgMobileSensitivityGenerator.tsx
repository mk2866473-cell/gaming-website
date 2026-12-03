/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CloudUpload,
  Copy,
  Crosshair,
  Info,
  Minus,
  Plus,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  PUBG_COMMUNITY_PRESET_DEFAULT_INPUT,
  PUBG_FINGER_OPTIONS,
  PUBG_FPS_OPTIONS,
  PUBG_GYRO_MODES,
  PUBG_SANITY_RANGES,
  PUBG_SLIDER_GROUPS,
  PUBG_SOURCED_GUIDANCE,
  PUBG_SYSTEM_BOUNDS,
  Pubg6xZoomMode,
  PubgFingerCount,
  PubgFpsOption,
  PubgFreeLookRowId,
  PubgGyroMode,
  PubgSanityBandKey,
  PubgScopeRowId,
  PubgSensitivityCellResult,
  PubgSliderGroupId,
  clampToBounds,
  generatePubgSensitivityProfile,
  getSanityBoundsForCell,
} from '../../data/pubgMobileSensitivityData';

type GroupFilter = 'all' | PubgSliderGroupId;
type ScopeNumericColumn = 'camera' | 'ads' | 'gyroscope' | 'adsGyroscope';

interface ResolvedScopeCell extends PubgSensitivityCellResult {
  isManual: boolean;
  outsideSanity: boolean;
}

interface StepAdjustmentRecord {
  key: string;
  label: string;
  delta: number;
  previousValue: number;
  nextValue: number;
}

const GENERIC_SCREEN_PRESETS: ReadonlyArray<{ label: string; inches: number }> = [
  { label: 'Compact Phone (5.8″)', inches: 5.8 },
  { label: 'Standard Phone (6.5″)', inches: 6.5 },
  { label: 'Large Phone (6.7″)', inches: 6.7 },
  { label: 'Tablet (11.0″)', inches: 11.0 },
];

const SANITY_BAND_ORDER: ReadonlyArray<PubgSanityBandKey> = [
  'no_scope',
  'red_dot',
  '2x',
  '3x',
  '4x',
  '6x',
  '8x',
];

export default function PubgMobileSensitivityGenerator() {
  const [screenSizeInput, setScreenSizeInput] = useState<string>('6.5');
  const [fps, setFps] = useState<PubgFpsOption>(90);
  const [fingers, setFingers] = useState<PubgFingerCount>(4);
  const [gyroMode, setGyroMode] = useState<PubgGyroMode>('always_on');
  const [zoom6xMode, setZoom6xMode] = useState<Pubg6xZoomMode>('6x');
  const [nonGyroAdsBoostPct, setNonGyroAdsBoostPct] = useState<number>(20);
  const [enforceSanityRanges, setEnforceSanityRanges] = useState<boolean>(true);
  const [activeGroupTab, setActiveGroupTab] = useState<GroupFilter>('all');

  // Interactive ±5% Test-and-Fix manual overrides per cell
  const [scopeOverrides, setScopeOverrides] = useState<Record<string, number>>({});
  const [freeLookOverrides, setFreeLookOverrides] = useState<Record<string, number>>({});
  const [lastAdjustment, setLastAdjustment] = useState<StepAdjustmentRecord | null>(null);
  const [copiedProfile, setCopiedProfile] = useState<boolean>(false);

  const parsedScreenSize = useMemo(() => {
    const val = parseFloat(screenSizeInput);
    if (!Number.isFinite(val)) return 6.5;
    return Math.min(13.0, Math.max(4.7, val));
  }, [screenSizeInput]);

  const profile = useMemo(() => {
    return generatePubgSensitivityProfile({
      screenSizeInches: parsedScreenSize,
      fps,
      fingers,
      gyroMode,
      playstyle: 'balanced',
      zoom6xMode,
      nonGyroAdsBoostPct,
      enforceSanityRanges,
    });
  }, [parsedScreenSize, fps, fingers, gyroMode, zoom6xMode, nonGyroAdsBoostPct, enforceSanityRanges]);

  const overrideCount =
    Object.keys(scopeOverrides).length + Object.keys(freeLookOverrides).length;

  const clearOverrides = () => {
    setScopeOverrides({});
    setFreeLookOverrides({});
    setLastAdjustment(null);
  };

  const handleResetAll = () => {
    setScreenSizeInput(String(PUBG_COMMUNITY_PRESET_DEFAULT_INPUT.screenSizeInches));
    setFps(PUBG_COMMUNITY_PRESET_DEFAULT_INPUT.fps);
    setFingers(PUBG_COMMUNITY_PRESET_DEFAULT_INPUT.fingers);
    setGyroMode(PUBG_COMMUNITY_PRESET_DEFAULT_INPUT.gyroMode);
    setZoom6xMode(PUBG_COMMUNITY_PRESET_DEFAULT_INPUT.zoom6xMode);
    setNonGyroAdsBoostPct(PUBG_COMMUNITY_PRESET_DEFAULT_INPUT.nonGyroAdsBoostPct);
    setEnforceSanityRanges(true);
    clearOverrides();
  };

  const handleScreenSizeChange = (val: string) => {
    setScreenSizeInput(val);
    clearOverrides();
  };

  const handleStepScopeCell = (
    rowId: PubgScopeRowId,
    rowLabel: string,
    column: ScopeNumericColumn,
    columnLabel: string,
    baseValue: number,
    delta: number
  ) => {
    const key = `${rowId}:${column}`;
    const currentVal = scopeOverrides[key] ?? baseValue;
    const maxCap =
      column === 'camera' || column === 'ads'
        ? PUBG_SYSTEM_BOUNDS.cameraMax
        : PUBG_SYSTEM_BOUNDS.gyroMax;
    const nextVal = clampToBounds(currentVal + delta, PUBG_SYSTEM_BOUNDS.cameraMin, maxCap);
    setScopeOverrides((prev) => ({ ...prev, [key]: nextVal }));
    setLastAdjustment({
      key,
      label: `${rowLabel} — ${columnLabel}`,
      delta,
      previousValue: currentVal,
      nextValue: nextVal,
    });
  };

  const handleStepFreeLookCell = (
    rowId: PubgFreeLookRowId,
    rowLabel: string,
    baseValue: number,
    delta: number
  ) => {
    const currentVal = freeLookOverrides[rowId] ?? baseValue;
    const nextVal = clampToBounds(
      currentVal + delta,
      PUBG_SYSTEM_BOUNDS.cameraMin,
      PUBG_SYSTEM_BOUNDS.cameraMax
    );
    setFreeLookOverrides((prev) => ({ ...prev, [rowId]: nextVal }));
    setLastAdjustment({
      key: `free_look:${rowId}`,
      label: `Free Look — ${rowLabel}`,
      delta,
      previousValue: currentVal,
      nextValue: nextVal,
    });
  };

  const handleClampManualCellToSanity = (
    rowId: PubgScopeRowId,
    rowLabel: string,
    column: ScopeNumericColumn,
    columnLabel: string,
    sanityBand: PubgSanityBandKey | null,
    currentVal: number
  ) => {
    const sanity = getSanityBoundsForCell(sanityBand, column);
    if (!sanity) return;
    const clampedVal = clampToBounds(currentVal, sanity.min, sanity.max);
    const key = `${rowId}:${column}`;
    setScopeOverrides((prev) => ({ ...prev, [key]: clampedVal }));
    setLastAdjustment({
      key,
      label: `${rowLabel} — ${columnLabel} (Clamped to §1b)`,
      delta: clampedVal - currentVal,
      previousValue: currentVal,
      nextValue: clampedVal,
    });
  };

  const resolvedScopeRows = useMemo(() => {
    return profile.scopeRows.map((row) => {
      const resolveCell = (
        column: ScopeNumericColumn,
        cell: PubgSensitivityCellResult
      ): ResolvedScopeCell => {
        const key = `${row.id}:${column}`;
        const manualVal = scopeOverrides[key];
        const value = manualVal ?? cell.value;
        const isManual = manualVal !== undefined;
        const sanity = cell.sanityRange;
        const outsideSanity = Boolean(
          sanity && (value < sanity.min || value > sanity.max)
        );
        return {
          ...cell,
          value,
          isManual,
          outsideSanity,
        };
      };

      return {
        ...row,
        camera: resolveCell('camera', row.camera),
        ads: resolveCell('ads', row.ads),
        gyroscope: resolveCell('gyroscope', row.gyroscope),
        adsGyroscope: resolveCell('adsGyroscope', row.adsGyroscope),
      };
    });
  }, [profile.scopeRows, scopeOverrides]);

  const resolvedFreeLookRows = useMemo(() => {
    return profile.freeLookRows.map((row) => {
      const manualVal = freeLookOverrides[row.id];
      return {
        ...row,
        value: manualVal ?? row.value,
        isManual: manualVal !== undefined,
      };
    });
  }, [profile.freeLookRows, freeLookOverrides]);

  const manualOutOfSanityCount = useMemo(() => {
    let count = 0;
    for (const row of resolvedScopeRows) {
      if (row.camera.outsideSanity && !(profile.isExactCommunityPreset && !row.camera.isManual)) count++;
      if (row.ads.outsideSanity && !(profile.isExactCommunityPreset && !row.ads.isManual)) count++;
      if (gyroMode !== 'off') {
        if (row.gyroscope.outsideSanity && !(profile.isExactCommunityPreset && !row.gyroscope.isManual)) count++;
        if (row.adsGyroscope.outsideSanity && !(profile.isExactCommunityPreset && !row.adsGyroscope.isManual)) count++;
      }
    }
    return count;
  }, [resolvedScopeRows, gyroMode, profile.isExactCommunityPreset]);

  const handleCopyProfile = async () => {
    const gyroLabel =
      PUBG_GYRO_MODES.find((m) => m.id === gyroMode)?.label ?? gyroMode;
    const lines: string[] = [
      'PUBG Mobile & BGMI Sensitivity Profile (Numeric)',
      `Setup: ${parsedScreenSize.toFixed(1)}" · ${fps} FPS · ${fingers} Fingers · Gyroscope: ${gyroLabel} · Playstyle: Balanced · 6x Row: ${
        zoom6xMode === '6x' ? 'Full 6x' : 'Zoomed down to 3x'
      }`,
      profile.isExactCommunityPreset
        ? 'Source: §1a Community Preset (starting values, not official Krafton defaults)'
        : 'Source: Builder interpolation model from §1a Community Preset (bounded by §1b sanity ranges)',
      '',
      '1. Camera Sensitivity (Free Look) [Preset Values · 1–300%]',
      ...resolvedFreeLookRows.map(
        (r) => `  ${r.label}: ${r.value}% (${r.presetRangeLabel})`
      ),
      '',
      '2–5. Scope & Aim Sensitivity',
      'Row | Camera (1–300%) | ADS (1–300%) | Gyroscope (1–400%) | ADS Gyroscope (1–400%)',
      ...resolvedScopeRows.map((r) => {
        const gyroStr = gyroMode === 'off' ? 'Off' : `${r.gyroscope.value}%`;
        const adsGyroStr = gyroMode === 'off' ? 'Off' : `${r.adsGyroscope.value}%`;
        return `${r.label} | ${r.camera.value}% | ${r.ads.value}% | ${gyroStr} | ${adsGyroStr}`;
      }),
      '',
      'Save & Upload In-Game: Settings → Sensitivity → Cloud Management → Search Method',
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedProfile(true);
      window.setTimeout(() => setCopiedProfile(false), 2000);
    } catch {
      setCopiedProfile(true);
      window.setTimeout(() => setCopiedProfile(false), 2000);
    }
  };

  const renderCellControls = (
    rowId: PubgScopeRowId,
    rowLabel: string,
    column: ScopeNumericColumn,
    columnLabel: string,
    cell: ResolvedScopeCell,
    sanityBand: PubgSanityBandKey | null,
    isDisabledByGyroOff = false
  ) => {
    if (isDisabledByGyroOff) {
      return (
        <div className="py-1 text-right">
          <span className="text-xs font-mono text-[var(--muted)]">Gyro Off</span>
        </div>
      );
    }

    const showPresetBoundaryNote = Boolean(cell.presetSanityNote && !cell.isManual);
    const showSanityWarning =
      cell.outsideSanity && !showPresetBoundaryNote;

    return (
      <div className="flex flex-col items-end gap-1">
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              handleStepScopeCell(rowId, rowLabel, column, columnLabel, cell.value, -5)
            }
            aria-label={`Decrease ${rowLabel} ${columnLabel} by 5%`}
            className="w-7 h-7 rounded-md bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Minus className="w-3 h-3" />
          </button>

          <span
            className={`min-w-[3.25rem] text-center font-mono text-sm font-bold tabular-nums px-1.5 py-0.5 rounded ${
              showSanityWarning
                ? 'text-amber-300 bg-amber-500/10 border border-amber-500/35'
                : cell.clamped || cell.isManual
                ? 'text-[var(--accent)] bg-[rgba(34,211,238,0.08)] border border-[rgba(34,211,238,0.25)]'
                : 'text-[var(--text)]'
            }`}
          >
            {cell.value}%
          </span>

          <button
            type="button"
            onClick={() =>
              handleStepScopeCell(rowId, rowLabel, column, columnLabel, cell.value, 5)
            }
            aria-label={`Increase ${rowLabel} ${columnLabel} by 5%`}
            className="w-7 h-7 rounded-md bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        {cell.clamped && !cell.isManual && cell.sanityRange && (
          <span className="text-[10px] font-mono text-[var(--accent)] inline-flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 shrink-0" />
            Clamped {cell.rawValue}% → {cell.value}% (§1b {cell.sanityRange.min}–{cell.sanityRange.max}%)
          </span>
        )}

        {showPresetBoundaryNote && cell.sanityRange && (
          <span className="text-[10px] font-mono text-[var(--muted)]">
            §1a preset · §1b band {cell.sanityRange.min}–{cell.sanityRange.max}%
          </span>
        )}

        {showSanityWarning && cell.sanityRange && (
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-300">
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span>
              Outside §1b ({cell.sanityRange.min}–{cell.sanityRange.max}%)
            </span>
            <button
              type="button"
              onClick={() =>
                handleClampManualCellToSanity(
                  rowId,
                  rowLabel,
                  column,
                  columnLabel,
                  sanityBand,
                  cell.value
                )
              }
              className="underline hover:text-white cursor-pointer"
            >
              Clamp
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Crosshair className="w-4 h-4" />
            <span>5 Slider Groups · 1–300% Camera/ADS · 1–400% Gyroscope</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Configure Device &amp; Control Layout
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetAll}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to §1a Default</span>
          </button>

          <button
            type="button"
            onClick={handleCopyProfile}
            className="btn-primary text-xs font-bold cursor-pointer"
          >
            {copiedProfile ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Profile Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Numeric Profile</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* 1. Screen Size */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="pubg-screen-size"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Screen Size (Inches)
            </label>
            <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
              {parsedScreenSize.toFixed(1)}″
            </span>
          </div>

          <input
            id="pubg-screen-size"
            type="number"
            min={4.7}
            max={13.0}
            step={0.1}
            value={screenSizeInput}
            onChange={(e) => handleScreenSizeChange(e.target.value)}
            className="field w-full px-3.5 py-2 text-sm font-mono text-[var(--text)] tabular-nums focus:outline-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {GENERIC_SCREEN_PRESETS.map((preset) => {
              const isSelected = Math.abs(parsedScreenSize - preset.inches) < 0.05;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleScreenSizeChange(String(preset.inches))}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. FPS Selector */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Frame Rate (FPS)
            </span>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {fps} FPS
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
            {PUBG_FPS_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setFps(opt);
                  clearOverrides();
                }}
                className={`py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer tabular-nums ${
                  fps === opt
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {PUBG_SOURCED_GUIDANCE.fpsSourcedBehavior}
          </p>
        </div>

        {/* 3. Finger Count */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Finger Layout
            </span>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {fingers} Fingers
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
            {PUBG_FINGER_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => {
                  setFingers(count);
                  clearOverrides();
                }}
                className={`py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer tabular-nums ${
                  fingers === count
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                {count}F
              </button>
            ))}
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            4 fingers is the §1a Community Preset baseline. 2–3 finger thumb setups scale slightly
            higher; 5-finger claw scales slightly lower.
          </p>
        </div>

        {/* 4. Gyroscope Mode */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Gyroscope Mode
            </span>
            <span className="text-xs font-mono text-[var(--accent)]">
              {PUBG_GYRO_MODES.find((m) => m.id === gyroMode)?.label}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
            {PUBG_GYRO_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setGyroMode(mode.id);
                  clearOverrides();
                }}
                className={`py-2 px-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  gyroMode === mode.id
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {gyroMode === 'off' ? (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[var(--text-soft)] font-semibold">
                  Non-Gyro ADS Boost (Rule of Thumb)
                </span>
                <span className="font-mono text-[var(--accent)] tabular-nums">
                  +{nonGyroAdsBoostPct}%
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[15, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setNonGyroAdsBoostPct(pct);
                      clearOverrides();
                    }}
                    className={`py-1.5 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                      nonGyroAdsBoostPct === pct
                        ? 'bg-[rgba(34,211,238,0.16)] text-[var(--accent)] border border-[rgba(34,211,238,0.4)]'
                        : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)]'
                    }`}
                  >
                    +{pct}%
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                {PUBG_SOURCED_GUIDANCE.nonGyroAdsRuleOfThumb}
              </p>
            </div>
          ) : (
            <p className="text-[11px] text-[var(--muted)] leading-relaxed">
              {PUBG_GYRO_MODES.find((m) => m.id === gyroMode)?.description}
            </p>
          )}
        </div>

        {/* 5. 6x Scope Zoom Selector */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              6x Scope Zoom Setting
            </span>
            <span className="text-xs font-mono text-[var(--primary-light)]">
              {zoom6xMode === '6x' ? 'Full 6x' : 'Zoomed to 3x'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
            <button
              type="button"
              onClick={() => {
                setZoom6xMode('6x');
                clearOverrides();
              }}
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                zoom6xMode === '6x'
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Full 6x
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom6xMode('3x');
                clearOverrides();
              }}
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                zoom6xMode === '3x'
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Zoomed down to 3x
            </button>
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {PUBG_SOURCED_GUIDANCE.zoom6xNote}
          </p>
        </div>

        {/* 6. Playstyle & §1b Bounds Control */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Playstyle &amp; §1b Bounds
            </span>
            <span className="text-xs font-mono text-[var(--text)]">Balanced</span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-soft)] flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">Balanced (Sourced Default)</span>
            <span className="text-[11px] font-mono text-[var(--muted)]">Only sourced preset</span>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={enforceSanityRanges}
              onChange={(e) => {
                setEnforceSanityRanges(e.target.checked);
                clearOverrides();
              }}
              className="mt-0.5 rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)] focus:ring-[var(--primary)]"
            />
            <span className="text-[11px] text-[var(--text-soft)] leading-relaxed">
              Clamp non-default interpolated outputs to verified §1b sanity ranges (flags any
              clamped values).
            </span>
          </label>
        </div>
      </div>

      {/* Transparency & Model Notice */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs text-[var(--text-soft)]">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-[var(--text)]">
              {profile.isExactCommunityPreset
                ? 'Active Profile: §1a Community Preset (Exact Starting Baseline)'
                : 'Active Profile: Builder’s Interpolation Model (Anchored to §1a Community Preset)'}
            </p>
            <p className="text-[var(--muted)] leading-relaxed">
              {PUBG_SOURCED_GUIDANCE.communityPresetNote}{' '}
              {PUBG_SOURCED_GUIDANCE.builderModelNote}
            </p>
            {!profile.isExactCommunityPreset && (
              <p className="font-mono text-[11px] text-[var(--primary-light)] tabular-nums pt-0.5">
                Model multipliers · Camera/ADS FPS: ×{profile.modelMultipliers.cameraAdsFpsFactor} ·
                Screen: ×{profile.modelMultipliers.screenFactor} · Fingers: ×
                {profile.modelMultipliers.fingerFactor} · Non-Gyro ADS: ×
                {profile.modelMultipliers.nonGyroAdsFactor.toFixed(2)} · Gyro FPS: ×
                {profile.modelMultipliers.gyroFpsFactor}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Group Tabs + ±5% Test-and-Fix Helper Bar */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
            <button
              type="button"
              onClick={() => setActiveGroupTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeGroupTab === 'all'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              All 5 Groups
            </button>
            {PUBG_SLIDER_GROUPS.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => setActiveGroupTab(grp.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeGroupTab === grp.id
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                {grp.shortLabel}
              </button>
            ))}
          </div>

          {overrideCount > 0 && (
            <button
              type="button"
              onClick={clearOverrides}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 self-start lg:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset {overrideCount} Manual ±5% Adjustment{overrideCount === 1 ? '' : 's'}</span>
            </button>
          )}
        </div>

        {/* Test-and-Fix Helper Banner */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Sliders className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs">
              <div className="font-bold text-[var(--text)]">
                Test-and-Fix Helper (±5% Training Ground Loop)
              </div>
              <p className="text-[var(--muted)]">
                {lastAdjustment ? (
                  <>
                    Last adjusted:{' '}
                    <strong className="text-[var(--accent)]">{lastAdjustment.label}</strong> (
                    <span className="font-mono tabular-nums">
                      {lastAdjustment.previousValue}% → {lastAdjustment.nextValue}%
                    </span>
                    ). Re-test recoil or tracking in Training Ground before tuning another slider.
                  </>
                ) : (
                  PUBG_SOURCED_GUIDANCE.testAndFixRule
                )}
              </p>
            </div>
          </div>

          <div className="text-xs font-mono shrink-0 flex items-center gap-1.5">
            {profile.clampedEntries.length === 0 && manualOutOfSanityCount === 0 ? (
              <span className="text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>§1b Bounds Checked</span>
              </span>
            ) : (
              <span className="text-amber-300 inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {profile.clampedEntries.length} Clamped · {manualOutOfSanityCount} Manual Flagged
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Group 1: Camera Sensitivity (Free Look) */}
      {(activeGroupTab === 'all' || activeGroupTab === 'free_look') && (
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                1. Camera Sensitivity (Free Look)
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                Preset Values (flagged as preset) · Range 1–300% · Eye-icon free camera look
              </p>
            </div>
            <span className="text-[11px] font-mono text-[var(--primary-light)]">
              Preset Starting Values
            </span>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {resolvedFreeLookRows.map((row) => (
              <div
                key={row.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-[var(--text)]">{row.label}</div>
                  <div className="text-[11px] font-mono text-[var(--muted)]">
                    Preset Value ({row.presetRangeLabel}) · Bounds 1–300%
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() =>
                      handleStepFreeLookCell(row.id, row.label, row.value, -5)
                    }
                    aria-label={`Decrease ${row.label} by 5%`}
                    className="w-7 h-7 rounded-md bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span
                    className={`min-w-[3.25rem] text-center font-mono text-sm font-bold tabular-nums px-1.5 py-0.5 rounded ${
                      row.isManual
                        ? 'text-[var(--accent)] bg-[rgba(34,211,238,0.08)] border border-[rgba(34,211,238,0.25)]'
                        : 'text-[var(--text)]'
                    }`}
                  >
                    {row.value}%
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleStepFreeLookCell(row.id, row.label, row.value, 5)
                    }
                    aria-label={`Increase ${row.label} by 5%`}
                    className="w-7 h-7 rounded-md bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Groups 2–5: Main Scope Sensitivity Matrix */}
      {activeGroupTab !== 'free_look' && (
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                2–5. Camera, ADS, Gyroscope &amp; ADS Gyroscope Sensitivity
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                Camera/ADS cap: 1–300% · Gyroscope/ADS Gyro cap: 1–400% · 6x row set for{' '}
                <strong className="text-[var(--text-soft)]">
                  {zoom6xMode === '6x' ? 'Full 6x Magnification' : 'Zoomed Down to 3x'}
                </strong>
              </p>
            </div>
            <span className="text-[11px] font-mono text-[var(--accent)]">
              Use ±5% buttons for Training Ground tuning
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
                  <th className="py-3 px-4">Scope / View</th>
                  {(activeGroupTab === 'all' || activeGroupTab === 'camera') && (
                    <th className="py-3 px-4 text-right">
                      Camera <span className="text-[10px] lowercase font-normal">(1–300%)</span>
                    </th>
                  )}
                  {(activeGroupTab === 'all' || activeGroupTab === 'ads') && (
                    <th className="py-3 px-4 text-right">
                      ADS <span className="text-[10px] lowercase font-normal">(1–300%)</span>
                    </th>
                  )}
                  {(activeGroupTab === 'all' || activeGroupTab === 'gyroscope') && (
                    <th className="py-3 px-4 text-right">
                      Gyroscope <span className="text-[10px] lowercase font-normal">(1–400%)</span>
                    </th>
                  )}
                  {(activeGroupTab === 'all' || activeGroupTab === 'ads_gyroscope') && (
                    <th className="py-3 px-4 text-right">
                      ADS Gyro <span className="text-[10px] lowercase font-normal">(1–400%)</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {resolvedScopeRows.map((row) => {
                  const is6xRow = row.id === '6x';
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-[var(--surface)]/60 transition-colors align-top"
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--text)] text-xs sm:text-sm">
                          {row.label}
                        </div>
                        {row.activeSanityLabel && (
                          <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5">
                            §1b {row.activeSanityLabel}: Cam {PUBG_SANITY_RANGES[row.sanityBand!].camera.min}–
                            {PUBG_SANITY_RANGES[row.sanityBand!].camera.max}% · ADS{' '}
                            {PUBG_SANITY_RANGES[row.sanityBand!].ads.min}–
                            {PUBG_SANITY_RANGES[row.sanityBand!].ads.max}% · Gyro{' '}
                            {PUBG_SANITY_RANGES[row.sanityBand!].gyro.min}–
                            {PUBG_SANITY_RANGES[row.sanityBand!].gyro.max}%
                          </div>
                        )}
                        {is6xRow && zoom6xMode === '3x' && (
                          <div className="text-[10px] text-[var(--accent)] font-mono mt-0.5">
                            Zoomed-to-3x mode: scaled to 3x target &amp; checked against §1b 3x band
                          </div>
                        )}
                      </td>

                      {(activeGroupTab === 'all' || activeGroupTab === 'camera') && (
                        <td className="py-3 px-4 text-right">
                          {renderCellControls(
                            row.id,
                            row.shortLabel,
                            'camera',
                            'Camera',
                            row.camera,
                            row.sanityBand
                          )}
                        </td>
                      )}

                      {(activeGroupTab === 'all' || activeGroupTab === 'ads') && (
                        <td className="py-3 px-4 text-right">
                          {renderCellControls(
                            row.id,
                            row.shortLabel,
                            'ads',
                            'ADS',
                            row.ads,
                            row.sanityBand
                          )}
                        </td>
                      )}

                      {(activeGroupTab === 'all' || activeGroupTab === 'gyroscope') && (
                        <td className="py-3 px-4 text-right">
                          {renderCellControls(
                            row.id,
                            row.shortLabel,
                            'gyroscope',
                            'Gyroscope',
                            row.gyroscope,
                            row.sanityBand,
                            gyroMode === 'off'
                          )}
                        </td>
                      )}

                      {(activeGroupTab === 'all' || activeGroupTab === 'ads_gyroscope') && (
                        <td className="py-3 px-4 text-right">
                          {renderCellControls(
                            row.id,
                            row.shortLabel,
                            'adsGyroscope',
                            'ADS Gyroscope',
                            row.adsGyroscope,
                            row.sanityBand,
                            gyroMode === 'off'
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Clamped Values Log (only rendered when clamping happened) */}
      {profile.clampedEntries.length > 0 && (
        <div className="bg-amber-950/20 border border-amber-500/35 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              §1b Sanity Range Clamping Applied ({profile.clampedEntries.length} value
              {profile.clampedEntries.length === 1 ? '' : 's'} bounded)
            </span>
          </div>
          <ul className="space-y-1 text-xs font-mono text-[var(--text-soft)]">
            {profile.clampedEntries.map((entry) => (
              <li key={`${entry.rowId}-${entry.group}`}>
                {entry.rowLabel} ({entry.group}): raw {entry.rawValue}% clamped to{' '}
                <strong className="text-amber-300">{entry.clampedValue}%</strong> (§1b range{' '}
                {entry.min}–{entry.max}%)
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Krafton 19-Digit Cloud Code Guidance (Never Mint Fake Codes) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3">
        <div className="flex items-start gap-3">
          <CloudUpload className="w-5 h-5 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              {PUBG_SOURCED_GUIDANCE.cloudShareCodeTitle}
            </h3>
            <p className="text-xs text-[var(--text-soft)] leading-relaxed">
              {PUBG_SOURCED_GUIDANCE.cloudShareCodeExplanation}
            </p>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--accent)]">
              In-Game Path: {PUBG_SOURCED_GUIDANCE.cloudShareCodePath}
            </div>
          </div>
        </div>
      </div>

      {/* §1b Sanity Ranges Reference Table */}
      <details className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
        <summary className="text-xs font-bold text-[var(--text-soft)] hover:text-white cursor-pointer select-none">
          View §1b Verified Sanity Ranges Reference Table (Used to Bound Generator Output)
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)] uppercase">
                <th className="py-2 pr-4">Row</th>
                <th className="py-2 px-3 text-right">Camera</th>
                <th className="py-2 px-3 text-right">ADS</th>
                <th className="py-2 pl-3 text-right">Gyro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-[var(--text-soft)]">
              {SANITY_BAND_ORDER.map((bandKey) => {
                const band = PUBG_SANITY_RANGES[bandKey];
                return (
                  <tr key={bandKey}>
                    <td className="py-2 pr-4 font-sans font-semibold text-[var(--text)]">
                      {band.label}
                    </td>
                    <td className="py-2 px-3 text-right">
                      {band.camera.min}–{band.camera.max}%
                    </td>
                    <td className="py-2 px-3 text-right">
                      {band.ads.min}–{band.ads.max}%
                    </td>
                    <td className="py-2 pl-3 text-right">
                      {band.gyro.min}–{band.gyro.max}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
