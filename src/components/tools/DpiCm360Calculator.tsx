/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Compass,
  Gauge,
  Info,
  Mouse,
  RotateCcw,
} from 'lucide-react';

export type CalculatorDirection = 'forward' | 'reverse';

export type GameYawId =
  | 'cs2'
  | 'valorant'
  | 'apex'
  | 'overwatch2'
  | 'fortnite'
  | 'custom';

export interface GameYawPreset {
  id: GameYawId;
  label: string;
  yaw: number | null;
  defaultSensitivity: number;
  note?: string;
}

export interface SpeedGuidelineTier {
  label: string;
  rangeText: string;
  aimStyle: string;
  badgeClass: string;
}

export interface DpiCm360ForwardResult {
  valid: boolean;
  error?: string;
  cmPer360: number;
  inchesPer360: number;
  cmPer180: number;
  edpi: number | null;
  speedGuideline: SpeedGuidelineTier;
}

export interface DpiCm360ReverseResult {
  valid: boolean;
  error?: string;
  requiredSensitivity: number;
  targetCmPer360: number;
  inchesPer360: number;
  cmPer180: number;
  edpi: number;
  speedGuideline: SpeedGuidelineTier;
}

export const CM_PER_INCH = 2.54;
export const FULL_CIRCLE_DEGREES = 360;

export const GAME_YAW_PRESETS: GameYawPreset[] = [
  {
    id: 'cs2',
    label: 'CS2 / Counter-Strike',
    yaw: 0.022,
    defaultSensitivity: 1.5,
  },
  {
    id: 'valorant',
    label: 'Valorant',
    yaw: 0.07,
    defaultSensitivity: 0.4,
  },
  {
    id: 'apex',
    label: 'Apex Legends / Titanfall',
    yaw: 0.022,
    defaultSensitivity: 1.5,
  },
  {
    id: 'overwatch2',
    label: 'Overwatch 2',
    yaw: 0.0066,
    defaultSensitivity: 5.0,
  },
  {
    id: 'fortnite',
    label: 'Fortnite (% sensitivity)',
    yaw: null,
    defaultSensitivity: 8.0,
    note: 'Fortnite uses % sensitivity rather than a fixed m_yaw multiplier. Enter your measured/known cm/360 directly below, or switch to Custom Yaw if you know an exact yaw.',
  },
  {
    id: 'custom',
    label: 'Custom Yaw',
    yaw: 0.022,
    defaultSensitivity: 1.5,
  },
];

const DPI_QUICK_PRESETS = [400, 800, 1600, 3200];

export function getSpeedGuideline(cmPer360: number): SpeedGuidelineTier {
  if (!Number.isFinite(cmPer360) || cmPer360 <= 0) {
    return {
      label: 'Unknown',
      rangeText: '—',
      aimStyle: 'Enter positive inputs to classify turn speed.',
      badgeClass: 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]',
    };
  }

  if (cmPer360 < 20) {
    return {
      label: 'Very Fast (Guideline)',
      rangeText: '< 20 cm / 360°',
      aimStyle: 'High-speed wrist or fingertip aiming with minimal desk travel.',
      badgeClass: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
    };
  }

  if (cmPer360 < 30) {
    return {
      label: 'Fast (Guideline)',
      rangeText: '20 – 30 cm / 360°',
      aimStyle: 'Fast wrist-dominant tracking suited to agile shooters.',
      badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    };
  }

  if (cmPer360 < 45) {
    return {
      label: 'Medium (Guideline)',
      rangeText: '30 – 45 cm / 360°',
      aimStyle: 'Balanced hybrid arm + wrist control across FPS games.',
      badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    };
  }

  if (cmPer360 < 60) {
    return {
      label: 'Slow (Guideline)',
      rangeText: '45 – 60 cm / 360°',
      aimStyle: 'Low-sensitivity arm aiming for steady tactical micro-adjustments.',
      badgeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    };
  }

  return {
    label: 'Very Slow (Guideline)',
    rangeText: '60+ cm / 360°',
    aimStyle: 'Ultra-low arm sweep requiring a wide deskpad.',
    badgeClass: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300',
  };
}

export function calculateForwardCm360(input: {
  dpi: number;
  sensitivity: number;
  yaw: number;
}): DpiCm360ForwardResult {
  const { dpi, sensitivity, yaw } = input;
  if (!Number.isFinite(dpi) || dpi <= 0) {
    return {
      valid: false,
      error: 'Mouse DPI must be greater than 0.',
      cmPer360: 0,
      inchesPer360: 0,
      cmPer180: 0,
      edpi: null,
      speedGuideline: getSpeedGuideline(0),
    };
  }
  if (!Number.isFinite(sensitivity) || sensitivity <= 0) {
    return {
      valid: false,
      error: 'In-game sensitivity must be greater than 0.',
      cmPer360: 0,
      inchesPer360: 0,
      cmPer180: 0,
      edpi: null,
      speedGuideline: getSpeedGuideline(0),
    };
  }
  if (!Number.isFinite(yaw) || yaw <= 0) {
    return {
      valid: false,
      error: 'Yaw value must be greater than 0.',
      cmPer360: 0,
      inchesPer360: 0,
      cmPer180: 0,
      edpi: null,
      speedGuideline: getSpeedGuideline(0),
    };
  }

  const inchesPer360 = FULL_CIRCLE_DEGREES / (dpi * sensitivity * yaw);
  const cmPer360 = inchesPer360 * CM_PER_INCH;
  const cmPer180 = cmPer360 / 2;
  const edpi = dpi * sensitivity;

  return {
    valid: true,
    cmPer360,
    inchesPer360,
    cmPer180,
    edpi,
    speedGuideline: getSpeedGuideline(cmPer360),
  };
}

export function calculateDirectFortniteCm360(directCm360: number): DpiCm360ForwardResult {
  if (!Number.isFinite(directCm360) || directCm360 <= 0) {
    return {
      valid: false,
      error: 'Direct cm/360 distance must be greater than 0.',
      cmPer360: 0,
      inchesPer360: 0,
      cmPer180: 0,
      edpi: null,
      speedGuideline: getSpeedGuideline(0),
    };
  }

  return {
    valid: true,
    cmPer360: directCm360,
    inchesPer360: directCm360 / CM_PER_INCH,
    cmPer180: directCm360 / 2,
    edpi: null,
    speedGuideline: getSpeedGuideline(directCm360),
  };
}

export function calculateReverseSensitivity(input: {
  targetCm360: number;
  dpi: number;
  yaw: number;
}): DpiCm360ReverseResult {
  const { targetCm360, dpi, yaw } = input;
  if (!Number.isFinite(targetCm360) || targetCm360 <= 0) {
    return {
      valid: false,
      error: 'Target cm/360 must be greater than 0.',
      requiredSensitivity: 0,
      targetCmPer360: 0,
      inchesPer360: 0,
      cmPer180: 0,
      edpi: 0,
      speedGuideline: getSpeedGuideline(0),
    };
  }
  if (!Number.isFinite(dpi) || dpi <= 0) {
    return {
      valid: false,
      error: 'Mouse DPI must be greater than 0.',
      requiredSensitivity: 0,
      targetCmPer360: 0,
      inchesPer360: 0,
      cmPer180: 0,
      edpi: 0,
      speedGuideline: getSpeedGuideline(0),
    };
  }
  if (!Number.isFinite(yaw) || yaw <= 0) {
    return {
      valid: false,
      error: 'Yaw value must be greater than 0.',
      requiredSensitivity: 0,
      targetCmPer360: 0,
      inchesPer360: 0,
      cmPer180: 0,
      edpi: 0,
      speedGuideline: getSpeedGuideline(0),
    };
  }

  const requiredSensitivity = (FULL_CIRCLE_DEGREES * CM_PER_INCH) / (targetCm360 * dpi * yaw);
  const inchesPer360 = targetCm360 / CM_PER_INCH;
  const cmPer180 = targetCm360 / 2;
  const edpi = dpi * requiredSensitivity;

  return {
    valid: true,
    requiredSensitivity,
    targetCmPer360: targetCm360,
    inchesPer360,
    cmPer180,
    edpi,
    speedGuideline: getSpeedGuideline(targetCm360),
  };
}

function formatNum(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return value.toFixed(decimals);
}

export default function DpiCm360Calculator() {
  const [direction, setDirection] = useState<CalculatorDirection>('forward');
  const [gameId, setGameId] = useState<GameYawId>('valorant');
  const [yaw, setYaw] = useState<number>(0.07);
  const [dpi, setDpi] = useState<number>(800);
  const [sensitivity, setSensitivity] = useState<number>(0.4);
  const [fortniteDirectCm, setFortniteDirectCm] = useState<number>(35);
  const [targetCm360, setTargetCm360] = useState<number>(35);

  const activePreset = GAME_YAW_PRESETS.find((g) => g.id === gameId) ?? GAME_YAW_PRESETS[0];
  const isFortnite = gameId === 'fortnite';

  const handleSelectGame = (nextId: GameYawId) => {
    setGameId(nextId);
    const preset = GAME_YAW_PRESETS.find((g) => g.id === nextId);
    if (preset && preset.yaw !== null) {
      setYaw(preset.yaw);
      setSensitivity(preset.defaultSensitivity);
    }
  };

  const handleYawChange = (raw: string) => {
    const parsed = Number(raw);
    setYaw(Number.isFinite(parsed) ? parsed : 0);
  };

  const handleReset = () => {
    setDirection('forward');
    setGameId('valorant');
    setYaw(0.07);
    setDpi(800);
    setSensitivity(0.4);
    setFortniteDirectCm(35);
    setTargetCm360(35);
  };

  const forwardResult = useMemo(() => {
    if (isFortnite) {
      return calculateDirectFortniteCm360(fortniteDirectCm);
    }
    return calculateForwardCm360({ dpi, sensitivity, yaw });
  }, [isFortnite, fortniteDirectCm, dpi, sensitivity, yaw]);

  const reverseResult = useMemo(() => {
    const effectiveYaw = isFortnite ? 0 : yaw;
    return calculateReverseSensitivity({
      targetCm360,
      dpi,
      yaw: effectiveYaw,
    });
  }, [isFortnite, targetCm360, dpi, yaw]);

  const activeCm360 =
    direction === 'forward'
      ? forwardResult.valid
        ? forwardResult.cmPer360
        : 0
      : reverseResult.valid
        ? reverseResult.targetCmPer360
        : 0;

  const crossGameEquivalents = useMemo(() => {
    if (!Number.isFinite(activeCm360) || activeCm360 <= 0 || !Number.isFinite(dpi) || dpi <= 0) {
      return [];
    }
    return GAME_YAW_PRESETS.filter((g) => g.yaw !== null && g.id !== 'custom').map((g) => {
      const gameYaw = g.yaw as number;
      const eqSens = (FULL_CIRCLE_DEGREES * CM_PER_INCH) / (activeCm360 * dpi * gameYaw);
      return {
        id: g.id,
        label: g.label,
        yaw: gameYaw,
        sensitivity: eqSens,
        edpi: dpi * eqSens,
      };
    });
  }, [activeCm360, dpi]);

  const yawModified = !isFortnite && activePreset.yaw !== null && yaw !== activePreset.yaw;
  const dpiInvalid = !Number.isFinite(dpi) || dpi <= 0;
  const sensInvalid = !Number.isFinite(sensitivity) || sensitivity <= 0;
  const yawInvalid = !isFortnite && (!Number.isFinite(yaw) || yaw <= 0);
  const targetInvalid = !Number.isFinite(targetCm360) || targetCm360 <= 0;
  const fortniteCmInvalid = isFortnite && (!Number.isFinite(fortniteDirectCm) || fortniteDirectCm <= 0);

  return (
    <div className="space-y-6">
      {/* One-sentence plain explanation of cm/360 */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs sm:text-sm text-[var(--text-soft)]">
        <strong className="text-[var(--text)]">What is cm/360?</strong> It is the physical distance in centimeters you must slide your mouse across your pad to turn a full 360° in-game.
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="grid grid-cols-1 sm:inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1 gap-1 sm:gap-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setDirection('forward')}
            aria-pressed={direction === 'forward'}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold transition-colors ${
              direction === 'forward'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            DPI + Sens → cm/360
          </button>
          <button
            type="button"
            onClick={() => setDirection('reverse')}
            aria-pressed={direction === 'reverse'}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold transition-colors ${
              direction === 'reverse'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" />
            Target cm/360 → Sensitivity
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 sm:py-1.5 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Mouse className="w-5 h-5 text-[var(--primary-light)]" />
              Mouse &amp; Game Inputs
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Select a game preset (or enter a custom yaw), then enter your DPI and sensitivity or target turn distance.
            </p>
          </div>

          {/* Game Selector */}
          <div>
            <label
              htmlFor="cm360-game-select"
              className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
            >
              Game Preset
            </label>
            <select
              id="cm360-game-select"
              value={gameId}
              onChange={(e) => handleSelectGame(e.target.value as GameYawId)}
              className="field w-full min-h-[42px]"
            >
              {GAME_YAW_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                  {preset.yaw !== null ? ` (yaw ${preset.yaw})` : ' (direct cm/360 input)'}
                </option>
              ))}
            </select>
          </div>

          {/* Fortnite special note OR Editable Yaw */}
          {isFortnite ? (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 space-y-2">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>{activePreset.note}</span>
              </div>
              {direction === 'reverse' && (
                <div>
                  <button
                    type="button"
                    onClick={() => handleSelectGame('custom')}
                    className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/30 transition-colors"
                  >
                    Switch to Custom Yaw for Reverse Calculation
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="cm360-yaw-input"
                  className="text-sm font-medium text-[var(--text-soft)]"
                >
                  Game Yaw (advanced — editable)
                </label>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                  <span>Preset: {activePreset.yaw}</span>
                  {yawModified && activePreset.yaw !== null && (
                    <button
                      type="button"
                      onClick={() => setYaw(activePreset.yaw as number)}
                      className="text-[var(--primary-light)] underline hover:no-underline"
                    >
                      Restore
                    </button>
                  )}
                </div>
              </div>
              <input
                id="cm360-yaw-input"
                type="number"
                min={0.0001}
                step={0.0001}
                value={yaw}
                onChange={(e) => handleYawChange(e.target.value)}
                className="field w-full min-h-[42px]"
              />
              {yawInvalid && (
                <p className="mt-1 text-xs text-rose-300">
                  Enter a yaw value greater than 0 (e.g. 0.022 for CS2 or 0.07 for Valorant).
                </p>
              )}
            </div>
          )}

          {/* Mouse DPI */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="cm360-dpi-input"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Mouse DPI
              </label>
              <span className="text-xs text-[var(--muted)]">Common: 400 – 1,600</span>
            </div>
            <input
              id="cm360-dpi-input"
              type="number"
              min={50}
              max={50000}
              step={50}
              value={dpi}
              onChange={(e) => {
                const v = Number(e.target.value);
                setDpi(Number.isFinite(v) ? v : 0);
              }}
              className="field w-full min-h-[42px]"
            />
            {dpiInvalid && (
              <p className="mt-1 text-xs text-rose-300">
                Enter a positive mouse DPI greater than 0.
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {DPI_QUICK_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDpi(preset)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    dpi === preset
                      ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary-light)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {preset} DPI
                </button>
              ))}
            </div>
          </div>

          {/* Forward Sensitivity / Fortnite Direct cm/360 / Reverse Target cm/360 */}
          {direction === 'forward' ? (
            isFortnite ? (
              <div>
                <label
                  htmlFor="cm360-fortnite-direct"
                  className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
                >
                  Direct Fortnite cm/360 (Measured or Known)
                </label>
                <input
                  id="cm360-fortnite-direct"
                  type="number"
                  min={1}
                  max={300}
                  step={0.5}
                  value={fortniteDirectCm}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setFortniteDirectCm(Number.isFinite(v) ? v : 0);
                  }}
                  className="field w-full min-h-[42px]"
                />
                {fortniteCmInvalid && (
                  <p className="mt-1 text-xs text-rose-300">
                    Enter a turn distance greater than 0 cm.
                  </p>
                )}
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Measures physical distance for a 360° turn to convert to inches/360 and equivalent yaw-based sensitivities below.
                </p>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="cm360-sens-input"
                  className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
                >
                  In-Game Sensitivity
                </label>
                <input
                  id="cm360-sens-input"
                  type="number"
                  min={0.001}
                  step={0.01}
                  value={sensitivity}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSensitivity(Number.isFinite(v) ? v : 0);
                  }}
                  className="field w-full min-h-[42px]"
                />
                {sensInvalid && (
                  <p className="mt-1 text-xs text-rose-300">
                    Enter an in-game sensitivity greater than 0.
                  </p>
                )}
              </div>
            )
          ) : (
            <div>
              <label
                htmlFor="cm360-target-input"
                className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
              >
                Target Turn Distance (cm / 360°)
              </label>
              <input
                id="cm360-target-input"
                type="number"
                min={1}
                max={300}
                step={0.5}
                value={targetCm360}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setTargetCm360(Number.isFinite(v) ? v : 0);
                }}
                className="field w-full min-h-[42px]"
              />
              {targetInvalid && (
                <p className="mt-1 text-xs text-rose-300">
                  Enter a target cm/360 distance greater than 0.
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[20, 28, 35, 45, 55].map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => setTargetCm360(cm)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      targetCm360 === cm
                        ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary-light)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    {cm} cm
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right: Outputs */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Gauge className="w-5 h-5 text-[var(--accent)]" />
              {direction === 'forward' ? 'Turn Distance & Speed' : 'Required Sensitivity'}
            </h2>
            <span className="text-[11px] text-[var(--muted)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 rounded-md">
              Speed tiers are practical guidelines
            </span>
          </div>

          {direction === 'forward' ? (
            !forwardResult.valid ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{forwardResult.error}</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4">
                    <div className="text-xs text-[var(--text-soft)]">cm / 360°</div>
                    <div className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                      {formatNum(forwardResult.cmPer360, 2)}{' '}
                      <span className="text-xs font-normal text-[var(--muted)]">cm</span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                      180° turn: {formatNum(forwardResult.cmPer180, 2)} cm
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                    <div className="text-xs text-[var(--muted)]">inches / 360°</div>
                    <div className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                      {formatNum(forwardResult.inchesPer360, 2)}{' '}
                      <span className="text-xs font-normal text-[var(--muted)]">in</span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                      180° turn: {formatNum(forwardResult.inchesPer360 / 2, 2)} in
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                    <div className="text-xs text-[var(--muted)]">eDPI (DPI × Sens)</div>
                    <div className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                      {forwardResult.edpi !== null ? formatNum(forwardResult.edpi, 0) : 'N/A'}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5">
                      {forwardResult.edpi !== null
                        ? `${dpi} × ${sensitivity}`
                        : 'Uses % slider'}
                    </div>
                  </div>
                </div>

                {/* Speed Guideline Box */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text)]">
                      Turn Speed Classification
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${forwardResult.speedGuideline.badgeClass}`}
                    >
                      {forwardResult.speedGuideline.label}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-soft)]">
                    Range: <strong>{forwardResult.speedGuideline.rangeText}</strong> —{' '}
                    {forwardResult.speedGuideline.aimStyle}
                  </div>
                </div>

                {!isFortnite && (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 text-xs text-[var(--text-soft)] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text)]">Formula &amp; Yaw Used</span>
                      <span className="font-mono text-[11px] text-[var(--primary-light)]">
                        Yaw: {yaw} ({yawModified ? 'Custom' : activePreset.label})
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-[var(--muted)] break-all">
                      cm/360 = (360 × 2.54) ÷ ({dpi} × {sensitivity} × {yaw}) ={' '}
                      {formatNum(forwardResult.cmPer360, 2)} cm
                    </div>
                  </div>
                )}
              </>
            )
          ) : isFortnite ? (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
              Fortnite uses % sensitivity rather than a fixed yaw value. Choose a yaw-based game (CS2, Valorant, Apex, Overwatch 2) or Custom Yaw to compute an exact required sensitivity for {targetCm360} cm/360.
            </div>
          ) : !reverseResult.valid ? (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{reverseResult.error}</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4">
                  <div className="text-xs text-[var(--text-soft)]">Required Sensitivity</div>
                  <div className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {formatNum(reverseResult.requiredSensitivity, 2)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    Exact: {formatNum(reverseResult.requiredSensitivity, 4)} (yaw {yaw})
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)]">inches / 360°</div>
                  <div className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {formatNum(reverseResult.inchesPer360, 2)}{' '}
                    <span className="text-xs font-normal text-[var(--muted)]">in</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    180° turn: {formatNum(reverseResult.cmPer180, 2)} cm
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)]">Resulting eDPI</div>
                  <div className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {formatNum(reverseResult.edpi, 1)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {dpi} × {formatNum(reverseResult.requiredSensitivity, 3)}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--text)]">
                    Target Speed Classification
                  </span>
                  <span
                    className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${reverseResult.speedGuideline.badgeClass}`}
                  >
                    {reverseResult.speedGuideline.label}
                  </span>
                </div>
                <div className="text-xs text-[var(--text-soft)]">
                  Range: <strong>{reverseResult.speedGuideline.rangeText}</strong> —{' '}
                  {reverseResult.speedGuideline.aimStyle}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 text-xs text-[var(--text-soft)] space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text)]">Reverse Formula &amp; Yaw Used</span>
                  <span className="font-mono text-[11px] text-[var(--primary-light)]">
                    Yaw: {yaw} ({yawModified ? 'Custom' : activePreset.label})
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[var(--muted)] break-all">
                  Sensitivity = (360 × 2.54) ÷ ({targetCm360} × {dpi} × {yaw}) ={' '}
                  {formatNum(reverseResult.requiredSensitivity, 4)}
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Cross-Game Equivalent Table */}
      {crossGameEquivalents.length > 0 && (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[var(--text)]">
              Equivalent Sensitivities for {formatNum(activeCm360, 2)} cm/360 at {dpi} DPI
            </h3>
            <span className="text-xs text-[var(--muted)]">
              Matches identical physical turn distance across yaw-based shooters
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {crossGameEquivalents.map((row) => (
              <div
                key={row.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1"
              >
                <div className="text-xs font-semibold text-[var(--text)]">{row.label}</div>
                <div className="text-xl font-bold text-[var(--primary-light)] tabular-nums">
                  {formatNum(row.sensitivity, 3)}
                </div>
                <div className="text-[11px] text-[var(--muted)] tabular-nums">
                  Yaw {row.yaw} · eDPI {formatNum(row.edpi, 0)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
