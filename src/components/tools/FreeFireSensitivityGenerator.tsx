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
  Crosshair,
  Info,
  Minus,
  Plus,
  RotateCcw,
  Sliders,
  Smartphone,
} from 'lucide-react';
import {
  FREE_FIRE_DEFAULT_INPUT,
  FREE_FIRE_FINGER_OPTIONS,
  FREE_FIRE_FIRE_BUTTON_BOUNDS,
  FREE_FIRE_FPS_OPTIONS,
  FREE_FIRE_PLAYSTYLES,
  FREE_FIRE_RAM_TIERS,
  FREE_FIRE_SANITY_RANGES,
  FREE_FIRE_SLIDERS,
  FREE_FIRE_SOURCED_GUIDANCE,
  FREE_FIRE_SYSTEM_BOUNDS,
  FREE_FIRE_TUNER_SYMPTOMS,
  FreeFireFingerCount,
  FreeFireFpsOption,
  FreeFirePlaystyle,
  FreeFireRamTierId,
  FreeFireSliderId,
  FreeFireTunerApplicationResult,
  FreeFireTunerSymptomId,
  applyFreeFireHeadshotTunerSymptom,
  clampToFreeFireBounds,
  evaluateAndClampFreeFireCell,
  generateFreeFireSensitivityProfile,
} from '../../data/freeFireSensitivityData';

interface FreeFireSensitivityGeneratorProps {
  initialFocusTuner?: boolean;
}

const GENERIC_SCREEN_PRESETS: ReadonlyArray<{ label: string; inches: number }> = [
  { label: 'Compact (5.8″)', inches: 5.8 },
  { label: 'Standard (6.5″)', inches: 6.5 },
  { label: 'Large (6.7″)', inches: 6.7 },
  { label: 'Tablet (11.0″)', inches: 11.0 },
];

export default function FreeFireSensitivityGenerator({
  initialFocusTuner = false,
}: FreeFireSensitivityGeneratorProps) {
  const [ramTier, setRamTier] = useState<FreeFireRamTierId>(
    FREE_FIRE_DEFAULT_INPUT.ramTier
  );
  const [screenSizeInput, setScreenSizeInput] = useState<string>(
    String(FREE_FIRE_DEFAULT_INPUT.screenSizeInches)
  );
  const [fps, setFps] = useState<FreeFireFpsOption>(FREE_FIRE_DEFAULT_INPUT.fps);
  const [fingers, setFingers] = useState<FreeFireFingerCount>(
    FREE_FIRE_DEFAULT_INPUT.fingers
  );
  const [playstyle, setPlaystyle] = useState<FreeFirePlaystyle>(
    FREE_FIRE_DEFAULT_INPUT.playstyle
  );
  const [fireButtonSize, setFireButtonSize] = useState<number>(
    FREE_FIRE_DEFAULT_INPUT.fireButtonSize
  );
  const [enforceSanityRanges, setEnforceSanityRanges] = useState<boolean>(true);

  // Direct manual / tuner overrides per slider (0–200)
  const [sliderOverrides, setSliderOverrides] = useState<
    Partial<Record<FreeFireSliderId, number>>
  >({});
  const [tunerTargetScope, setTunerTargetScope] =
    useState<FreeFireSliderId>('red_dot');
  const [lastTunerLog, setLastTunerLog] =
    useState<FreeFireTunerApplicationResult | null>(null);
  const [boundsTestInput, setBoundsTestInput] = useState<string>('165');
  const [boundsTestScope, setBoundsTestScope] = useState<FreeFireSliderId>('4x');
  const [copiedProfile, setCopiedProfile] = useState<boolean>(false);

  const parsedScreenSize = useMemo(() => {
    const val = parseFloat(screenSizeInput);
    if (!Number.isFinite(val)) return 6.5;
    return Math.min(13.0, Math.max(4.7, val));
  }, [screenSizeInput]);

  const profile = useMemo(() => {
    return generateFreeFireSensitivityProfile({
      ramTier,
      screenSizeInches: parsedScreenSize,
      fps,
      fingers,
      playstyle,
      fireButtonSize,
      enforceSanityRanges,
    });
  }, [
    ramTier,
    parsedScreenSize,
    fps,
    fingers,
    playstyle,
    fireButtonSize,
    enforceSanityRanges,
  ]);

  const clearOverrides = () => {
    setSliderOverrides({});
    setLastTunerLog(null);
  };

  const handleResetAll = () => {
    setRamTier(FREE_FIRE_DEFAULT_INPUT.ramTier);
    setScreenSizeInput(String(FREE_FIRE_DEFAULT_INPUT.screenSizeInches));
    setFps(FREE_FIRE_DEFAULT_INPUT.fps);
    setFingers(FREE_FIRE_DEFAULT_INPUT.fingers);
    setPlaystyle(FREE_FIRE_DEFAULT_INPUT.playstyle);
    setFireButtonSize(FREE_FIRE_DEFAULT_INPUT.fireButtonSize);
    setEnforceSanityRanges(true);
    setTunerTargetScope('red_dot');
    clearOverrides();
  };

  const resolvedRows = useMemo(() => {
    return profile.rows.map((row) => {
      const manualVal = sliderOverrides[row.id];
      const hasOverride = manualVal !== undefined;
      const evaluated = hasOverride
        ? evaluateAndClampFreeFireCell(manualVal, row.id, enforceSanityRanges)
        : row.cell;
      const sanity = row.sanityRange;
      const outsideSanity =
        evaluated.value < sanity.min || evaluated.value > sanity.max;

      return {
        ...row,
        hasOverride,
        activeCell: evaluated,
        outsideSanity,
      };
    });
  }, [profile.rows, sliderOverrides, enforceSanityRanges]);

  const currentValuesMap = useMemo(() => {
    const map = {} as Record<FreeFireSliderId, number>;
    for (const r of resolvedRows) {
      map[r.id] = r.activeCell.value;
    }
    return map;
  }, [resolvedRows]);

  const overrideCount = Object.keys(sliderOverrides).length;

  const manualOutOfSanityCount = useMemo(() => {
    return resolvedRows.filter((r) => r.outsideSanity).length;
  }, [resolvedRows]);

  const handleStepSlider = (
    sliderId: FreeFireSliderId,
    currentVal: number,
    delta: number
  ) => {
    const nextRaw = clampToFreeFireBounds(
      currentVal + delta,
      FREE_FIRE_SYSTEM_BOUNDS.min,
      FREE_FIRE_SYSTEM_BOUNDS.max
    );
    const nextEval = evaluateAndClampFreeFireCell(
      nextRaw,
      sliderId,
      enforceSanityRanges
    );
    setSliderOverrides((prev) => ({
      ...prev,
      [sliderId]: nextEval.value,
    }));
  };

  const handleDirectEditSlider = (sliderId: FreeFireSliderId, rawStr: string) => {
    const parsed = parseInt(rawStr, 10);
    if (!Number.isFinite(parsed)) return;
    const bounded = clampToFreeFireBounds(
      parsed,
      FREE_FIRE_SYSTEM_BOUNDS.min,
      FREE_FIRE_SYSTEM_BOUNDS.max
    );
    const evaluated = evaluateAndClampFreeFireCell(
      bounded,
      sliderId,
      enforceSanityRanges
    );
    setSliderOverrides((prev) => ({
      ...prev,
      [sliderId]: evaluated.value,
    }));
  };

  const handleApplyTunerSymptom = (symptomId: FreeFireTunerSymptomId) => {
    const result = applyFreeFireHeadshotTunerSymptom({
      currentValues: currentValuesMap,
      symptomId,
      targetScope: tunerTargetScope,
      enforceSanityRanges,
    });
    setSliderOverrides((prev) => {
      const next = { ...prev };
      for (const ch of result.changes) {
        next[ch.sliderId] = ch.nextValue;
      }
      return next;
    });
    setLastTunerLog(result);
  };

  const boundsCheckPreview = useMemo(() => {
    const parsed = parseFloat(boundsTestInput);
    const safeRaw = Number.isFinite(parsed) ? parsed : 0;
    return evaluateAndClampFreeFireCell(safeRaw, boundsTestScope, true);
  }, [boundsTestInput, boundsTestScope]);

  const handleCopyProfile = async () => {
    const tierLabel =
      FREE_FIRE_RAM_TIERS.find((t) => t.id === ramTier)?.shortLabel ?? ramTier;
    const styleLabel =
      FREE_FIRE_PLAYSTYLES.find((p) => p.id === playstyle)?.label ?? playstyle;

    const lines = [
      'Free Fire & Free Fire MAX Sensitivity Profile (OB44 0–200 Scale)',
      `Setup: ${tierLabel} · ${parsedScreenSize.toFixed(1)}" · ${fps} FPS · ${fingers} Fingers · ${styleLabel}`,
      'Source: COMMUNITY PRESET baseline (no official Garena defaults; NO gyroscope setting in Free Fire)',
      '',
      ...resolvedRows.map(
        (r) =>
          `${r.label}: ${r.activeCell.value} (§1b range ${r.sanityRange.min}–${r.sanityRange.max})`
      ),
      `Fire Button Size (Control): ${fireButtonSize}%`,
      '',
      'Note: Settings are stored per-device inside Free Fire (not per-account).',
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

  const renderTunerSection = () => (
    <section
      id="free-fire-headshot-tuner"
      className={`bg-[var(--bg)] border rounded-xl p-5 space-y-4 ${
        initialFocusTuner
          ? 'border-[var(--primary)] shadow-lg shadow-violet-950/25'
          : 'border-[var(--border)]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Sliders className="w-4 h-4" />
            <span>Built-In Headshot &amp; Drag Sensitivity Tuner · Verified 3-Source Rules</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Symptom → Slider Fix (0–200 Scale)
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="ff-tuner-scope"
            className="text-xs font-semibold text-[var(--text-soft)] whitespace-nowrap"
          >
            Target Scope:
          </label>
          <select
            id="ff-tuner-scope"
            value={tunerTargetScope}
            onChange={(e) => setTunerTargetScope(e.target.value as FreeFireSliderId)}
            className="field px-3 py-1.5 text-xs font-semibold text-[var(--text)] focus:outline-none cursor-pointer"
          >
            {FREE_FIRE_SLIDERS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} ({currentValuesMap[s.id]})
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-[var(--muted)] leading-relaxed">
        {FREE_FIRE_SOURCED_GUIDANCE.tunerSourceNote} Click any observed symptom below to adjust
        your active sliders immediately inside 0–200 and §1b sanity bounds.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {FREE_FIRE_TUNER_SYMPTOMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleApplyTunerSymptom(item.id)}
            className="text-left p-3 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] transition-all cursor-pointer flex flex-col justify-between gap-2"
          >
            <div className="text-xs font-bold text-[var(--text)] leading-snug">
              {item.symptomLabel}
            </div>
            <div className="text-[11px] font-mono text-[var(--accent)] font-semibold">
              {item.ruleSummary}
            </div>
          </button>
        ))}
      </div>

      {lastTunerLog && (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[var(--text)]">
              Applied: {lastTunerLog.symptomLabel} ({lastTunerLog.ruleSummary})
            </span>
            <button
              type="button"
              onClick={clearOverrides}
              className="text-[11px] font-semibold text-[var(--primary-light)] hover:text-white cursor-pointer"
            >
              Revert Tuner
            </button>
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[11px] text-[var(--text-soft)] tabular-nums">
            {lastTunerLog.changes.map((ch) => (
              <span key={ch.sliderId}>
                {ch.sliderLabel}: {ch.previousValue} →{' '}
                <strong className="text-[var(--accent)]">{ch.nextValue}</strong>
                {ch.clamped && (
                  <span className="text-amber-300">
                    {' '}
                    (clamped from {ch.rawNextValue} to §1b {ch.sanityRange.min}–
                    {ch.sanityRange.max})
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Crosshair className="w-4 h-4" />
            <span>
              OB44 Scale (0–200) · 6 Sliders · Fire Button 30–60% · No Gyroscope in Free Fire
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            {initialFocusTuner
              ? 'Headshot Sensitivity Tuner & 0–200 Profile Generator'
              : 'Configure Device, RAM Tier & Playstyle'}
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
                <span>Copy 0–200 Profile</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* When accessed via /tools/free-fire-headshot-sensitivity-tuner, surface Tuner right at the top */}
      {initialFocusTuner && renderTunerSection()}

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* 1. RAM Tier (§1a vs §1c) */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              RAM Tier (COMMUNITY PRESET)
            </span>
            <span className="text-[11px] font-mono text-[var(--accent)]">
              DPI {profile.androidDpiHint}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {FREE_FIRE_RAM_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  setRamTier(tier.id);
                  clearOverrides();
                }}
                className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left ${
                  ramTier === tier.id
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'bg-[var(--surface)] text-[var(--text-soft)] hover:text-white border border-[var(--border)]'
                }`}
              >
                <div className="truncate">{tier.shortLabel}</div>
                <div
                  className={`text-[10px] font-mono truncate ${
                    ramTier === tier.id ? 'text-violet-100' : 'text-[var(--muted)]'
                  }`}
                >
                  {tier.androidDpiRange}
                </div>
              </button>
            ))}
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {FREE_FIRE_RAM_TIERS.find((t) => t.id === ramTier)?.description}
          </p>
        </div>

        {/* 2. Screen Size */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="ff-screen-size"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Screen Size (Inches)
            </label>
            <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
              {parsedScreenSize.toFixed(1)}″
            </span>
          </div>

          <input
            id="ff-screen-size"
            type="number"
            min={4.7}
            max={13.0}
            step={0.1}
            value={screenSizeInput}
            onChange={(e) => {
              setScreenSizeInput(e.target.value);
              clearOverrides();
            }}
            className="field w-full px-3.5 py-2 text-sm font-mono text-[var(--text)] tabular-nums focus:outline-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {GENERIC_SCREEN_PRESETS.map((preset) => {
              const isSelected = Math.abs(parsedScreenSize - preset.inches) < 0.05;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setScreenSizeInput(String(preset.inches));
                    clearOverrides();
                  }}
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

        {/* 3. FPS / Refresh Rate */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              FPS / Refresh Rate
            </span>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {fps} FPS
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
            {FREE_FIRE_FPS_OPTIONS.map((opt) => (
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
            Lower FPS / weaker hardware shifts values higher; smoother 90–120 FPS flagships shift
            slightly lower.
          </p>
        </div>

        {/* 4. Finger Count */}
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
            {FREE_FIRE_FINGER_OPTIONS.map((count) => (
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
            3 fingers is the standard baseline. 2-finger thumb layouts scale slightly higher;
            4–5 finger claw layouts scale slightly lower.
          </p>
        </div>

        {/* 5. Playstyle */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Playstyle
            </span>
            <span className="text-xs font-mono text-[var(--accent)]">
              {FREE_FIRE_PLAYSTYLES.find((p) => p.id === playstyle)?.label}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FREE_FIRE_PLAYSTYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => {
                  setPlaystyle(style.id);
                  clearOverrides();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  playstyle === style.id
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'bg-[var(--surface)] text-[var(--text-soft)] hover:text-white border border-[var(--border)]'
                }`}
              >
                {style.label}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {FREE_FIRE_PLAYSTYLES.find((p) => p.id === playstyle)?.description}
          </p>
        </div>

        {/* 6. Fire Button Size (30–60%) & §1b Clamping */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="ff-fire-button"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Fire Button Size (Control)
            </label>
            <span className="text-xs font-mono font-bold text-[var(--accent)] tabular-nums">
              {fireButtonSize}%
            </span>
          </div>

          <input
            id="ff-fire-button"
            type="range"
            min={FREE_FIRE_FIRE_BUTTON_BOUNDS.min}
            max={FREE_FIRE_FIRE_BUTTON_BOUNDS.max}
            step={1}
            value={fireButtonSize}
            onChange={(e) => setFireButtonSize(parseInt(e.target.value, 10))}
            className="w-full accent-[var(--primary)] cursor-pointer"
          />

          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--muted)]">
            <span>30%</span>
            <span>Default: 49%</span>
            <span>60%</span>
          </div>

          <label className="flex items-start gap-2 cursor-pointer pt-1 border-t border-[var(--border)]">
            <input
              type="checkbox"
              checked={enforceSanityRanges}
              onChange={(e) => {
                setEnforceSanityRanges(e.target.checked);
                clearOverrides();
              }}
              className="mt-0.5 rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]"
            />
            <span className="text-[11px] text-[var(--text-soft)] leading-snug">
              Clamp outputs to §1b sanity ranges &amp; flag out-of-range values
            </span>
          </label>
        </div>
      </div>

      {/* Transparency & Per-Device / Community Preset Disclosure */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs text-[var(--text-soft)]">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-[var(--text)]">
              {profile.isExactReferencePreset1a
                ? 'Active Baseline: §1a COMMUNITY PRESET (Exact 6.5″ / 60 FPS / 3F / Balanced Starting Profile)'
                : profile.isExactRamTierMidpoint
                  ? `Active Baseline: §1c COMMUNITY PRESET Midpoints (${
                      FREE_FIRE_RAM_TIERS.find((t) => t.id === ramTier)?.shortLabel
                    } · DPI ${profile.androidDpiHint})`
                  : 'Active Baseline: Builder’s Interpolation Model (Anchored to Community Preset)'}
            </p>
            <p className="text-[var(--muted)] leading-relaxed">
              {FREE_FIRE_SOURCED_GUIDANCE.communityPresetBanner}{' '}
              {FREE_FIRE_SOURCED_GUIDANCE.scaleOb44Note}{' '}
              {FREE_FIRE_SOURCED_GUIDANCE.noGyroscopeNote}
            </p>
          </div>
        </div>
      </div>

      {/* 6-Slider Output Matrix */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Generated OB44 Sensitivity Profile (0–200 Scale · 6 Sliders)
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Saved per-device (not per-account) · Fire Button Size: {fireButtonSize}% · No
              gyroscope option in Free Fire
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            {overrideCount > 0 && (
              <button
                type="button"
                onClick={clearOverrides}
                className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--accent)] hover:text-white cursor-pointer"
              >
                Reset {overrideCount} Edit{overrideCount === 1 ? '' : 's'}
              </button>
            )}
            {profile.clampedRows.length === 0 && manualOutOfSanityCount === 0 ? (
              <span className="text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>§1b Bounds Verified</span>
              </span>
            ) : (
              <span className="text-amber-300 inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {profile.clampedRows.length} Clamped · {manualOutOfSanityCount} Flagged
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
                <th className="py-3 px-4">§1b Sanity Range</th>
                {ramTier !== 'reference_1a' && (
                  <th className="py-3 px-4 text-right">§1c Raw Midpoint</th>
                )}
                <th className="py-3 px-4 text-right">Output (0–200)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-sm">
              {resolvedRows.map((row) => {
                const cell = row.activeCell;
                return (
                  <tr
                    key={row.id}
                    className="hover:bg-[var(--surface)]/60 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[var(--text)]">{row.label}</div>
                      <div className="text-[11px] text-[var(--muted)]">{row.role}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-xs text-[var(--text-soft)] tabular-nums">
                      {row.sanityRange.min}–{row.sanityRange.max}
                    </td>

                    {ramTier !== 'reference_1a' && (
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-[var(--primary-light)] tabular-nums">
                        {row.ramTierMidpoint}
                        {row.ramTierRangeLabel && (
                          <div className="text-[10px] text-[var(--muted)]">
                            tier {row.ramTierRangeLabel}
                          </div>
                        )}
                      </td>
                    )}

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStepSlider(row.id, cell.value, -5)}
                            aria-label={`Decrease ${row.label} by 5`}
                            className="w-7 h-7 rounded-md bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>

                          <input
                            type="number"
                            aria-label={`${row.label} value`}
                            min={FREE_FIRE_SYSTEM_BOUNDS.min}
                            max={FREE_FIRE_SYSTEM_BOUNDS.max}
                            value={cell.value}
                            onChange={(e) =>
                              handleDirectEditSlider(row.id, e.target.value)
                            }
                            className={`w-16 text-center font-mono text-sm font-bold tabular-nums px-1.5 py-1 rounded bg-[var(--surface)] border focus:outline-none ${
                              row.outsideSanity
                                ? 'text-amber-300 border-amber-500/45'
                                : cell.clamped || row.hasOverride
                                  ? 'text-[var(--accent)] border-[rgba(34,211,238,0.4)]'
                                  : 'text-[var(--text)] border-[var(--border)]'
                            }`}
                          />

                          <button
                            type="button"
                            onClick={() => handleStepSlider(row.id, cell.value, 5)}
                            aria-label={`Increase ${row.label} by 5`}
                            className="w-7 h-7 rounded-md bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {cell.clamped && (
                          <span className="text-[10px] font-mono text-amber-300 inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            Clamped {cell.rawValue} → {cell.value} (§1b{' '}
                            {cell.sanityRange.min}–{cell.sanityRange.max})
                          </span>
                        )}

                        {!cell.clamped && row.outsideSanity && (
                          <span className="text-[10px] font-mono text-amber-300 inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            Outside §1b ({cell.sanityRange.min}–{cell.sanityRange.max})
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Headshot Tuner below output table in standard generator view */}
      {!initialFocusTuner && renderTunerSection()}

      {/* Per-Device Persistence Note + §1b Bounds Tester */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text)]">
            <Smartphone className="w-4 h-4 text-[var(--primary-light)]" />
            <span>Per-Device Storage &amp; Fire Button Reminder</span>
          </div>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            In Free Fire &amp; Free Fire MAX, sensitivity values are saved per-device (not synced to
            your account). Your Fire Button Size control setting is currently set to{' '}
            <strong className="text-[var(--accent)] font-mono">{fireButtonSize}%</strong>{' '}
            (§1a default 49%, adjustable 30–60%).
          </p>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
          <div className="text-xs font-bold text-[var(--text)]">
            Quick §1b Sanity Bounds Tester
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Bounds test slider"
              value={boundsTestScope}
              onChange={(e) => setBoundsTestScope(e.target.value as FreeFireSliderId)}
              className="field px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {FREE_FIRE_SLIDERS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} ({s.sanityRange.min}–{s.sanityRange.max})
                </option>
              ))}
            </select>
            <input
              aria-label="Bounds test input value"
              type="number"
              value={boundsTestInput}
              onChange={(e) => setBoundsTestInput(e.target.value)}
              className="field w-24 px-2.5 py-1.5 text-xs font-mono text-[var(--text)]"
            />
            <span className="text-xs font-mono text-[var(--text-soft)]">
              →{' '}
              <strong
                className={
                  boundsCheckPreview.clamped
                    ? 'text-amber-300'
                    : 'text-emerald-400'
                }
              >
                {boundsCheckPreview.value}
              </strong>{' '}
              {boundsCheckPreview.clamped
                ? `(Clamped & Flagged: ${boundsCheckPreview.sanityRange.min}–${boundsCheckPreview.sanityRange.max})`
                : '(Within §1b range)'}
            </span>
          </div>
        </div>
      </div>

      {/* Clamping Log if any rows clamped */}
      {profile.clampedRows.length > 0 && (
        <div className="bg-amber-950/20 border border-amber-500/35 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              §1b Sanity Bounds Applied ({profile.clampedRows.length} slider
              {profile.clampedRows.length === 1 ? '' : 's'} clamped)
            </span>
          </div>
          <ul className="text-xs font-mono text-[var(--text-soft)] space-y-0.5 tabular-nums">
            {profile.clampedRows.map((row) => (
              <li key={row.id}>
                {row.label}: raw {row.cell.rawValue} →{' '}
                <strong className="text-amber-300">{row.cell.value}</strong> (§1b range{' '}
                {row.sanityRange.min}–{row.sanityRange.max})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
