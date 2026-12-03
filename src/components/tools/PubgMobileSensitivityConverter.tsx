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
  CloudUpload,
  Copy,
  Info,
  Minus,
  Plus,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  PUBG_217G_TABLET_GYRO_WORKED_ROWS,
  PUBG_COMMUNITY_PRESET_ROWS,
  PUBG_CONVERTER_GUIDANCE,
  PUBG_DEVICE_PRESETS,
  PUBG_FPS_OPTIONS,
  PUBG_GYRO_MODES,
  PUBG_SANITY_RANGES,
  PUBG_SLIDER_GROUPS,
  PUBG_SOURCED_GUIDANCE,
  PUBG_SYSTEM_BOUNDS,
  PUBG_TABLET_GYRO_STRATEGIES,
  Pubg6xZoomMode,
  PubgFpsOption,
  PubgFreeLookRowId,
  PubgGyroMode,
  PubgScopeRowId,
  PubgSensitivityCellResult,
  PubgSliderGroupId,
  PubgTabletGyroStrategy,
  clampToBounds,
  convertPubgDeviceSensitivity,
} from '../../data/pubgMobileSensitivityData';

type GroupFilter = 'all' | PubgSliderGroupId;
type ScopeNumericColumn = 'camera' | 'ads' | 'gyroscope' | 'adsGyroscope';

interface SourceOverrideCellMap {
  camera: number;
  ads: number;
  gyroscope: number;
  adsGyroscope: number;
}

export default function PubgMobileSensitivityConverter() {
  const [sourceInchesInput, setSourceInchesInput] = useState<string>('6.5');
  const [targetInchesInput, setTargetInchesInput] = useState<string>('11');
  const [sourceFps, setSourceFps] = useState<PubgFpsOption>(90);
  const [targetFps, setTargetFps] = useState<PubgFpsOption>(90);
  const [gyroMode, setGyroMode] = useState<PubgGyroMode>('always_on');
  const [zoom6xMode, setZoom6xMode] = useState<Pubg6xZoomMode>('6x');
  const [largeTabletAnchor, setLargeTabletAnchor] = useState<number>(0.78);
  const [tabletGyroStrategy, setTabletGyroStrategy] =
    useState<PubgTabletGyroStrategy>('same_as_touch');
  const [enforceSanityRanges, setEnforceSanityRanges] = useState<boolean>(false);
  const [activeGroupTab, setActiveGroupTab] = useState<GroupFilter>('all');

  const [sourceOverrides, setSourceOverrides] = useState<
    Partial<Record<PubgScopeRowId, SourceOverrideCellMap>>
  >({});
  const [freeLookSourceOverrides, setFreeLookSourceOverrides] = useState<
    Partial<Record<PubgFreeLookRowId, number>>
  >({});
  const [targetManualOffsets, setTargetManualOffsets] = useState<Record<string, number>>({});
  const [copiedProfile, setCopiedProfile] = useState<boolean>(false);

  const parsedSourceInches = useMemo(() => {
    const val = parseFloat(sourceInchesInput);
    if (!Number.isFinite(val)) return 6.5;
    return Math.min(14.0, Math.max(4.7, val));
  }, [sourceInchesInput]);

  const parsedTargetInches = useMemo(() => {
    const val = parseFloat(targetInchesInput);
    if (!Number.isFinite(val)) return 11.0;
    return Math.min(14.0, Math.max(4.7, val));
  }, [targetInchesInput]);

  const conversion = useMemo(() => {
    return convertPubgDeviceSensitivity({
      sourceInches: parsedSourceInches,
      targetInches: parsedTargetInches,
      sourceFps,
      targetFps,
      gyroMode,
      zoom6xMode,
      largeTabletTouchAnchor: largeTabletAnchor,
      tabletGyroStrategy,
      enforceSanityRanges,
      sourceProfileOverrides: sourceOverrides,
      sourceFreeLookOverrides: freeLookSourceOverrides,
    });
  }, [
    parsedSourceInches,
    parsedTargetInches,
    sourceFps,
    targetFps,
    gyroMode,
    zoom6xMode,
    largeTabletAnchor,
    tabletGyroStrategy,
    enforceSanityRanges,
    sourceOverrides,
    freeLookSourceOverrides,
  ]);

  const clearTargetTweaks = () => setTargetManualOffsets({});

  const handleSwapDevices = () => {
    setSourceInchesInput(String(parsedTargetInches));
    setTargetInchesInput(String(parsedSourceInches));
    setSourceFps(targetFps);
    setTargetFps(sourceFps);
    clearTargetTweaks();
  };

  const handleResetAll = () => {
    setSourceInchesInput('6.5');
    setTargetInchesInput('11');
    setSourceFps(90);
    setTargetFps(90);
    setGyroMode('always_on');
    setZoom6xMode('6x');
    setLargeTabletAnchor(0.78);
    setTabletGyroStrategy('same_as_touch');
    setEnforceSanityRanges(false);
    setSourceOverrides({});
    setFreeLookSourceOverrides({});
    clearTargetTweaks();
  };

  const applyAnchoredQuickScenario = (scenario: 'phone_61_69' | 'baseline_11_tab' | 'gyro_217g_11') => {
    setSourceFps(90);
    setTargetFps(90);
    setGyroMode('always_on');
    setZoom6xMode('6x');
    setEnforceSanityRanges(false);
    setFreeLookSourceOverrides({});
    clearTargetTweaks();

    if (scenario === 'phone_61_69') {
      setSourceInchesInput('6.1');
      setTargetInchesInput('6.9');
      setTabletGyroStrategy('same_as_touch');
      setSourceOverrides({
        tpp_no_scope: {
          camera: 125,
          ads: 100,
          gyroscope: 300,
          adsGyroscope: 300,
        },
      });
    } else if (scenario === 'baseline_11_tab') {
      setSourceInchesInput('6.7');
      setTargetInchesInput('11');
      setLargeTabletAnchor(0.78);
      setTabletGyroStrategy('same_as_touch');
      setSourceOverrides({});
    } else {
      setSourceInchesInput('6.1');
      setTargetInchesInput('11');
      setTabletGyroStrategy('worked_217g_088');
      setSourceOverrides({
        tpp_no_scope: { camera: 125, ads: 100, gyroscope: 400, adsGyroscope: 400 },
        red_dot: { camera: 55, ads: 52, gyroscope: 400, adsGyroscope: 380 },
        '2x': { camera: 35, ads: 36, gyroscope: 350, adsGyroscope: 350 },
        '3x': { camera: 25, ads: 26, gyroscope: 285, adsGyroscope: 285 },
        '4x': { camera: 19, ads: 21, gyroscope: 220, adsGyroscope: 220 },
        '6x': { camera: 12, ads: 14, gyroscope: 140, adsGyroscope: 140 },
        '8x': { camera: 9, ads: 11, gyroscope: 85, adsGyroscope: 85 },
      });
    }
  };

  const handleEditSourceScopeCell = (
    rowId: PubgScopeRowId,
    column: ScopeNumericColumn,
    rawInput: string
  ) => {
    const parsed = parseInt(rawInput, 10);
    if (!Number.isFinite(parsed)) return;
    const maxCap =
      column === 'camera' || column === 'ads'
        ? PUBG_SYSTEM_BOUNDS.cameraMax
        : PUBG_SYSTEM_BOUNDS.gyroMax;
    const bounded = clampToBounds(parsed, PUBG_SYSTEM_BOUNDS.cameraMin, maxCap);
    const refRow = PUBG_COMMUNITY_PRESET_ROWS.find((r) => r.id === rowId)!;
    setSourceOverrides((prev) => {
      const existing: SourceOverrideCellMap = prev[rowId] ?? {
        camera: refRow.camera,
        ads: refRow.ads,
        gyroscope: refRow.gyroscope,
        adsGyroscope: refRow.adsGyroscope,
      };
      return {
        ...prev,
        [rowId]: {
          ...existing,
          [column]: bounded,
        },
      };
    });
  };

  const handleEditSourceFreeLook = (rowId: PubgFreeLookRowId, rawInput: string) => {
    const parsed = parseInt(rawInput, 10);
    if (!Number.isFinite(parsed)) return;
    const bounded = clampToBounds(
      parsed,
      PUBG_SYSTEM_BOUNDS.cameraMin,
      PUBG_SYSTEM_BOUNDS.cameraMax
    );
    setFreeLookSourceOverrides((prev) => ({
      ...prev,
      [rowId]: bounded,
    }));
  };

  const handleStepTargetCell = (
    key: string,
    column: ScopeNumericColumn | 'free_look',
    delta: number
  ) => {
    const maxCap =
      column === 'gyroscope' || column === 'adsGyroscope'
        ? PUBG_SYSTEM_BOUNDS.gyroMax
        : PUBG_SYSTEM_BOUNDS.cameraMax;
    setTargetManualOffsets((prev) => {
      const next = (prev[key] ?? 0) + delta;
      return {
        ...prev,
        [key]: Math.max(-maxCap, Math.min(maxCap, next)),
      };
    });
  };

  const resolveConvertedValue = (
    key: string,
    baseVal: number,
    column: ScopeNumericColumn | 'free_look'
  ) => {
    const maxCap =
      column === 'gyroscope' || column === 'adsGyroscope'
        ? PUBG_SYSTEM_BOUNDS.gyroMax
        : PUBG_SYSTEM_BOUNDS.cameraMax;
    const offset = targetManualOffsets[key] ?? 0;
    return clampToBounds(baseVal + offset, PUBG_SYSTEM_BOUNDS.cameraMin, maxCap);
  };

  const handleCopyProfile = async () => {
    const gyroLabel = PUBG_GYRO_MODES.find((m) => m.id === gyroMode)?.label ?? gyroMode;
    const lines: string[] = [
      'PUBG Mobile & BGMI Device-to-Device Sensitivity Conversion (Community Model)',
      `Source: ${parsedSourceInches.toFixed(2)}" @ ${sourceFps} FPS → Target: ${parsedTargetInches.toFixed(2)}" @ ${targetFps} FPS`,
      `Gyroscope Mode: ${gyroLabel} · Touch Scale: ×${conversion.combinedTouchFactor.toFixed(3)} · Gyro Scale: ×${conversion.combinedGyroFactor.toFixed(3)}`,
      `6x Scope Row Set For: ${zoom6xMode === '6x' ? 'Full 6x Magnification' : 'Zoomed Down to 3x'}`,
      '',
      '1. Camera Sensitivity (Free Look) [1–300%]',
      ...conversion.freeLookRows.map((row) => {
        const finalVal = resolveConvertedValue(
          `free_look:${row.id}`,
          row.convertedValue,
          'free_look'
        );
        return `  ${row.label}: ${row.sourceValue}% → ${finalVal}%`;
      }),
      '',
      '2–5. Scope & Aim Conversion (Source → Target)',
      'Scope | Camera | ADS | Gyroscope | ADS Gyroscope',
      ...conversion.scopeRows.map((row) => {
        const cam = resolveConvertedValue(`${row.id}:camera`, row.camera.value, 'camera');
        const ads = resolveConvertedValue(`${row.id}:ads`, row.ads.value, 'ads');
        const gyro =
          gyroMode === 'off'
            ? 'Off'
            : `${resolveConvertedValue(`${row.id}:gyroscope`, row.gyroscope.value, 'gyroscope')}%`;
        const adsGyro =
          gyroMode === 'off'
            ? 'Off'
            : `${resolveConvertedValue(`${row.id}:adsGyroscope`, row.adsGyroscope.value, 'adsGyroscope')}%`;
        return `${row.label} | ${cam}% | ${ads}% | ${gyro} | ${adsGyro}`;
      }),
      '',
      `Save & Upload In-Game: ${PUBG_SOURCED_GUIDANCE.cloudShareCodePath}`,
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

  const renderScopeConversionCell = (
    rowId: PubgScopeRowId,
    rowLabel: string,
    column: ScopeNumericColumn,
    sourceVal: number,
    cell: PubgSensitivityCellResult,
    isDisabledByGyroOff = false
  ) => {
    if (isDisabledByGyroOff) {
      return (
        <div className="py-1 text-right">
          <span className="text-xs font-mono text-[var(--muted)]">Gyro Off</span>
        </div>
      );
    }

    const key = `${rowId}:${column}`;
    const offset = targetManualOffsets[key] ?? 0;
    const finalVal = resolveConvertedValue(key, cell.value, column);
    const maxCap =
      column === 'camera' || column === 'ads'
        ? PUBG_SYSTEM_BOUNDS.cameraMax
        : PUBG_SYSTEM_BOUNDS.gyroMax;
    const outsidePhoneBand = Boolean(
      cell.sanityRange && (finalVal < cell.sanityRange.min || finalVal > cell.sanityRange.max)
    );

    return (
      <div className="flex flex-col items-end gap-1.5 min-w-[9.5rem]">
        <div className="flex items-center gap-1.5">
          <label className="sr-only" htmlFor={`src-${key}`}>
            Source {rowLabel} {column}
          </label>
          <input
            id={`src-${key}`}
            type="number"
            min={PUBG_SYSTEM_BOUNDS.cameraMin}
            max={maxCap}
            value={sourceVal}
            onChange={(e) => handleEditSourceScopeCell(rowId, column, e.target.value)}
            className="w-14 px-1.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-right text-[var(--text-soft)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            title="Editable source slider value (%)"
          />
          <span className="text-[11px] text-[var(--muted)] font-mono">→</span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleStepTargetCell(key, column, -5)}
              aria-label={`Decrease target ${rowLabel} ${column} by 5%`}
              className="w-6 h-6 rounded bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span
              className={`min-w-[3.1rem] text-center font-mono text-sm font-bold tabular-nums px-1.5 py-0.5 rounded ${
                offset !== 0 || cell.clamped
                  ? 'text-[var(--accent)] bg-[rgba(34,211,238,0.1)] border border-[rgba(34,211,238,0.3)]'
                  : 'text-[var(--text)] bg-[var(--surface)]'
              }`}
            >
              {finalVal}%
            </span>
            <button
              type="button"
              onClick={() => handleStepTargetCell(key, column, 5)}
              aria-label={`Increase target ${rowLabel} ${column} by 5%`}
              className="w-6 h-6 rounded bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {cell.clamped && cell.sanityRange && (
          <span className="text-[10px] font-mono text-amber-300">
            Clamped {cell.rawValue}% → {cell.value}% (§1b {cell.sanityRange.min}–{cell.sanityRange.max}%)
          </span>
        )}
        {!cell.clamped && outsidePhoneBand && cell.sanityRange && conversion.targetIsTablet && (
          <span className="text-[10px] font-mono text-[var(--muted)]">
            Expected tablet scale (phone band {cell.sanityRange.min}–{cell.sanityRange.max}%)
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Anchored Checks */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <ArrowLeftRight className="w-4 h-4" />
            <span>Community Model (Labelled) · Phone ↔ Phone · Phone ↔ Tablet</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Device-to-Device Sensitivity Converter
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwapDevices}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Swap Source &amp; Target</span>
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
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

      {/* Verified Anchor Scenarios */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
          Verified Anchor Scenarios (One-Click Load)
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyAnchoredQuickScenario('baseline_11_tab')}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            6.7″ Baseline → 11″ Tablet (Red Dot ADS 52% → 41% @ ×0.78)
          </button>
          <button
            type="button"
            onClick={() => applyAnchoredQuickScenario('phone_61_69')}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            6.1″ Compact → 6.9″ Phone (TPP Cam 125% → 112%)
          </button>
          <button
            type="button"
            onClick={() => applyAnchoredQuickScenario('gyro_217g_11')}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            6.1″ → 11″ Tablet 217G Worked Example (400% Gyro → 352% @ ×0.88)
          </button>
        </div>
      </div>

      {/* Source & Target Device Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Source Device */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="pubg-conv-src-size"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Source Device Screen Size (Inches)
            </label>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {parsedSourceInches.toFixed(2).replace(/\.00$/, '')}″ · {sourceFps} FPS
            </span>
          </div>

          <input
            id="pubg-conv-src-size"
            type="number"
            min={4.7}
            max={14.0}
            step={0.05}
            value={sourceInchesInput}
            onChange={(e) => {
              setSourceInchesInput(e.target.value);
              clearTargetTweaks();
            }}
            className="field w-full px-3.5 py-2 text-sm font-mono text-[var(--text)] tabular-nums focus:outline-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {PUBG_DEVICE_PRESETS.map((preset) => {
              const active = Math.abs(parsedSourceInches - preset.inches) < 0.03;
              return (
                <button
                  key={`src-${preset.id}`}
                  type="button"
                  onClick={() => {
                    setSourceInchesInput(String(preset.inches));
                    clearTargetTweaks();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="pt-1 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[var(--text-soft)] font-semibold">
              <span>Source FPS (User-Selected)</span>
              <span className="font-mono">{sourceFps} FPS</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
              {PUBG_FPS_OPTIONS.map((opt) => (
                <button
                  key={`src-fps-${opt}`}
                  type="button"
                  onClick={() => {
                    setSourceFps(opt);
                    clearTargetTweaks();
                  }}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer tabular-nums ${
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

        {/* Target Device */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="pubg-conv-dst-size"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Target Device Screen Size (Inches)
            </label>
            <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
              {parsedTargetInches.toFixed(2).replace(/\.00$/, '')}″ · {targetFps} FPS
            </span>
          </div>

          <input
            id="pubg-conv-dst-size"
            type="number"
            min={4.7}
            max={14.0}
            step={0.05}
            value={targetInchesInput}
            onChange={(e) => {
              setTargetInchesInput(e.target.value);
              clearTargetTweaks();
            }}
            className="field w-full px-3.5 py-2 text-sm font-mono text-[var(--text)] tabular-nums focus:outline-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {PUBG_DEVICE_PRESETS.map((preset) => {
              const active = Math.abs(parsedTargetInches - preset.inches) < 0.03;
              return (
                <button
                  key={`dst-${preset.id}`}
                  type="button"
                  onClick={() => {
                    setTargetInchesInput(String(preset.inches));
                    clearTargetTweaks();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="pt-1 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[var(--text-soft)] font-semibold">
              <span>Target FPS (User-Selected)</span>
              <span className="font-mono">{targetFps} FPS</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
              {PUBG_FPS_OPTIONS.map((opt) => (
                <button
                  key={`dst-fps-${opt}`}
                  type="button"
                  onClick={() => {
                    setTargetFps(opt);
                    clearTargetTweaks();
                  }}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer tabular-nums ${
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
      </div>

      {/* Mode, 6x Zoom & Tablet Anchor Settings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Gyroscope Mode */}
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
                onClick={() => setGyroMode(mode.id)}
                className={`py-2 px-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  gyroMode === mode.id
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {PUBG_CONVERTER_GUIDANCE.fpsNotLookedUpNote}
          </p>
        </div>

        {/* 6x Scope Zoom Selector */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              6x Scope Zoom Level
            </span>
            <span className="text-xs font-mono text-[var(--primary-light)]">
              {zoom6xMode === '6x' ? 'Full 6x' : 'Zoomed to 3x'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setZoom6xMode('6x')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                zoom6xMode === '6x'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Full 6x
            </button>
            <button
              type="button"
              onClick={() => setZoom6xMode('3x')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                zoom6xMode === '3x'
                  ? 'bg-[var(--primary)] text-white'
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

        {/* Large Tablet Anchor & §1b Clamping */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              10.9–11″ Tablet Touch Anchor
            </span>
            <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
              ×{largeTabletAnchor.toFixed(2)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[0.75, 0.78, 0.8].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setLargeTabletAnchor(val);
                  clearTargetTweaks();
                }}
                className={`py-1.5 rounded-lg text-xs font-mono font-semibold cursor-pointer ${
                  Math.abs(largeTabletAnchor - val) < 0.005
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)]'
                }`}
              >
                ×{val.toFixed(2)}
              </button>
            ))}
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={enforceSanityRanges}
              onChange={(e) => {
                setEnforceSanityRanges(e.target.checked);
                clearTargetTweaks();
              }}
              className="mt-0.5 rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]"
            />
            <span className="text-[11px] text-[var(--text-soft)] leading-relaxed">
              Clamp outputs to §1b phone sanity bands (leave unchecked when converting onto tablets so ×0.75–0.85 reduction is preserved).
            </span>
          </label>
        </div>
      </div>

      {/* Tablet Gyroscope Conflict & Strategy Box */}
      <div className="bg-amber-950/20 border border-amber-500/35 rounded-xl p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-xs font-bold text-amber-300">
              {PUBG_CONVERTER_GUIDANCE.tabletGyroConflictTitle} — Adjust to Taste
            </div>
            <p className="text-xs text-[var(--text-soft)] leading-relaxed">
              {PUBG_CONVERTER_GUIDANCE.tabletGyroConflictBody}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {PUBG_TABLET_GYRO_STRATEGIES.map((strategy) => {
            const active = tabletGyroStrategy === strategy.id;
            return (
              <button
                key={strategy.id}
                type="button"
                onClick={() => {
                  setTabletGyroStrategy(strategy.id);
                  clearTargetTweaks();
                }}
                className={`p-2.5 rounded-lg text-left border transition-colors cursor-pointer space-y-1 ${
                  active
                    ? 'bg-[var(--surface-raised)] border-[var(--primary)] text-white'
                    : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                }`}
              >
                <div className="text-[11px] font-bold leading-snug">{strategy.label}</div>
                <div className="text-[10px] text-[var(--muted)] leading-snug">
                  {strategy.summary}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Conversion Multiplier Summary */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-[var(--text)]">
              {PUBG_CONVERTER_GUIDANCE.communityModelLabel}
            </div>
            <div className="font-mono text-[11px] text-[var(--primary-light)] tabular-nums">
              Screen Touch: ×{conversion.touchScreenFactor.toFixed(3)} · Screen Gyro: ×
              {conversion.gyroScreenFactor.toFixed(3)} · Combined Touch: ×
              {conversion.combinedTouchFactor.toFixed(3)} · Combined Gyro: ×
              {conversion.combinedGyroFactor.toFixed(3)}
            </div>
          </div>
        </div>
        <div className="text-xs font-mono text-emerald-400 inline-flex items-center gap-1.5 shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>1–300% Touch · 1–400% Gyro</span>
        </div>
      </div>

      {/* Group Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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

        {Object.keys(targetManualOffsets).length > 0 && (
          <button
            type="button"
            onClick={clearTargetTweaks}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Reset ±5% Target Tweaks</span>
          </button>
        )}
      </div>

      {/* Group 1: Free Look */}
      {(activeGroupTab === 'all' || activeGroupTab === 'free_look') && (
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                1. Camera Sensitivity (Free Look) — Source → Target
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                Starting rows are §1a preset values (1–300%). Edit source numbers directly to convert your exact layout.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {conversion.freeLookRows.map((row) => {
              const key = `free_look:${row.id}`;
              const finalVal = resolveConvertedValue(key, row.convertedValue, 'free_look');
              return (
                <div
                  key={row.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--text)]">{row.label}</div>
                    <div className="text-[11px] font-mono text-[var(--muted)]">
                      §1a Preset ({row.presetRangeLabel})
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 self-end sm:self-auto">
                    <label className="sr-only" htmlFor={`fl-${row.id}`}>
                      Source {row.label}
                    </label>
                    <input
                      id={`fl-${row.id}`}
                      type="number"
                      min={1}
                      max={300}
                      value={row.sourceValue}
                      onChange={(e) => handleEditSourceFreeLook(row.id, e.target.value)}
                      className="w-16 px-2 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-right text-[var(--text-soft)] tabular-nums"
                    />
                    <span className="text-xs font-mono text-[var(--muted)]">→</span>
                    <button
                      type="button"
                      onClick={() => handleStepTargetCell(key, 'free_look', -5)}
                      aria-label={`Decrease target ${row.label} by 5%`}
                      className="w-6 h-6 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="min-w-[3.2rem] text-center font-mono text-sm font-bold text-[var(--text)] tabular-nums">
                      {finalVal}%
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStepTargetCell(key, 'free_look', 5)}
                      aria-label={`Increase target ${row.label} by 5%`}
                      className="w-6 h-6 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Groups 2-5: Scope Conversion Matrix */}
      {activeGroupTab !== 'free_look' && (
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                2–5. Editable Source → Converted Target Sensitivity
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                Left box = your source slider % · Right value = converted target slider % · 6x row:{' '}
                <strong className="text-[var(--text-soft)]">
                  {zoom6xMode === '6x' ? 'Full 6x Magnification' : 'Zoomed Down to 3x'}
                </strong>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
                  <th className="py-3 px-4">Scope / View</th>
                  {(activeGroupTab === 'all' || activeGroupTab === 'camera') && (
                    <th className="py-3 px-4 text-right">Camera (1–300%)</th>
                  )}
                  {(activeGroupTab === 'all' || activeGroupTab === 'ads') && (
                    <th className="py-3 px-4 text-right">ADS (1–300%)</th>
                  )}
                  {(activeGroupTab === 'all' || activeGroupTab === 'gyroscope') && (
                    <th className="py-3 px-4 text-right">Gyroscope (1–400%)</th>
                  )}
                  {(activeGroupTab === 'all' || activeGroupTab === 'ads_gyroscope') && (
                    <th className="py-3 px-4 text-right">ADS Gyro (1–400%)</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {conversion.scopeRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[var(--surface)]/50 transition-colors align-top"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[var(--text)] text-xs sm:text-sm">
                        {row.label}
                      </div>
                      {row.sanityBand && (
                        <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5">
                          Phone §1b: Cam {PUBG_SANITY_RANGES[row.sanityBand].camera.min}–
                          {PUBG_SANITY_RANGES[row.sanityBand].camera.max}% · ADS{' '}
                          {PUBG_SANITY_RANGES[row.sanityBand].ads.min}–
                          {PUBG_SANITY_RANGES[row.sanityBand].ads.max}%
                        </div>
                      )}
                    </td>
                    {(activeGroupTab === 'all' || activeGroupTab === 'camera') && (
                      <td className="py-3 px-4 text-right">
                        {renderScopeConversionCell(
                          row.id,
                          row.shortLabel,
                          'camera',
                          row.sourceValues.camera,
                          row.camera
                        )}
                      </td>
                    )}
                    {(activeGroupTab === 'all' || activeGroupTab === 'ads') && (
                      <td className="py-3 px-4 text-right">
                        {renderScopeConversionCell(
                          row.id,
                          row.shortLabel,
                          'ads',
                          row.sourceValues.ads,
                          row.ads
                        )}
                      </td>
                    )}
                    {(activeGroupTab === 'all' || activeGroupTab === 'gyroscope') && (
                      <td className="py-3 px-4 text-right">
                        {renderScopeConversionCell(
                          row.id,
                          row.shortLabel,
                          'gyroscope',
                          row.sourceValues.gyroscope,
                          row.gyroscope,
                          gyroMode === 'off'
                        )}
                      </td>
                    )}
                    {(activeGroupTab === 'all' || activeGroupTab === 'ads_gyroscope') && (
                      <td className="py-3 px-4 text-right">
                        {renderScopeConversionCell(
                          row.id,
                          row.shortLabel,
                          'adsGyroscope',
                          row.sourceValues.adsGyroscope,
                          row.adsGyroscope,
                          gyroMode === 'off'
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 217G Worked 6.1" -> 11" Tablet Gyro Table Reference */}
      <details className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
        <summary className="text-xs font-bold text-[var(--text-soft)] hover:text-white cursor-pointer select-none">
          View Published 217G Worked Tablet Gyro Table (6.1″ Phone → 11″ Tablet at ×0.88 Factor)
        </summary>
        <div className="mt-4 space-y-3">
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            In 217G’s worked 6.1″ → 11″ tablet conversion table, gyroscope values scale down by a
            0.88 factor (the published table differs by ±1 on high values due to internal rounding).
            Use this as a reference alongside your preferred setting—always adjust to taste.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)] uppercase">
                  <th className="py-2 pr-4">Scope Tier</th>
                  <th className="py-2 px-3 text-right">6.1″ Phone Base</th>
                  <th className="py-2 px-3 text-right">Base × 0.88</th>
                  <th className="py-2 pl-3 text-right">217G Published 11″</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-[var(--text-soft)]">
                {PUBG_217G_TABLET_GYRO_WORKED_ROWS.map((item) => (
                  <tr key={item.scopeLabel}>
                    <td className="py-2 pr-4 font-sans font-semibold text-[var(--text)]">
                      {item.scopeLabel}
                    </td>
                    <td className="py-2 px-3 text-right">{item.base61Phone}%</td>
                    <td className="py-2 px-3 text-right text-[var(--accent)]">
                      {item.exact088}%
                    </td>
                    <td className="py-2 pl-3 text-right">{item.published11Tablet}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </details>

      {/* Cloud Share Code Guidance */}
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
    </div>
  );
}
