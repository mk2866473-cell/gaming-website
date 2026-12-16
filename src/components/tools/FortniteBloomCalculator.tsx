/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Crosshair,
  Info,
  Percent,
  RotateCcw,
  Ruler,
  Target,
} from 'lucide-react';

export interface StanceBloomPreset {
  id: 'standing_ads' | 'standing_hip' | 'moving' | 'airborne';
  name: string;
  angleDeg: number;
  approxLabel: string;
  note: string;
}

export const STANCE_BLOOM_PRESETS: StanceBloomPreset[] = [
  {
    id: 'standing_ads',
    name: 'Standing ADS',
    angleDeg: 0.2,
    approxLabel: '~0.2° (approx.)',
    note: 'Resets near 0° when First-Shot Accuracy engages after pausing movement.',
  },
  {
    id: 'standing_hip',
    name: 'Standing Hip-Fire',
    angleDeg: 1.5,
    approxLabel: '~1.5° (approx.)',
    note: 'Moderate cone without ADS; expands further during continuous full-auto fire.',
  },
  {
    id: 'moving',
    name: 'Moving / Strafing',
    angleDeg: 2.5,
    approxLabel: '~2.5° (approx.)',
    note: 'Walking or strafing prevents First-Shot Accuracy and widens spread.',
  },
  {
    id: 'airborne',
    name: 'Airborne / Jumping',
    angleDeg: 4.0,
    approxLabel: '~4.0° (approx.)',
    note: 'Widest spread penalty; reliable only at close range.',
  },
];

export type TargetSizeId = 'head' | 'player' | 'large';

export interface TargetSizeOption {
  id: TargetSizeId;
  name: string;
  radiusMeters: number;
  diameterMeters: number;
  description: string;
}

export const TARGET_SIZE_OPTIONS: Record<TargetSizeId, TargetSizeOption> = {
  head: {
    id: 'head',
    name: 'Head / Small Peek',
    radiusMeters: 0.18,
    diameterMeters: 0.36,
    description: 'Approx. ~0.18 m radius (~0.36 m target width)',
  },
  player: {
    id: 'player',
    name: 'Player Torso (Standard)',
    radiusMeters: 0.4,
    diameterMeters: 0.8,
    description: 'Approx. ~0.40 m radius (~0.80 m player hitbox width)',
  },
  large: {
    id: 'large',
    name: 'Wide Box / Build Gap',
    radiusMeters: 0.75,
    diameterMeters: 1.5,
    description: 'Approx. ~0.75 m radius (~1.50 m opening)',
  },
};

export interface BloomCalculationInput {
  distanceMeters: number;
  spreadAngleDeg: number;
  targetSizeId: TargetSizeId;
}

export interface BloomDistanceBenchmark {
  distanceMeters: number;
  spreadRadiusMeters: number;
  spreadDiameterMeters: number;
  estimatedHitPct: number;
}

export interface BloomCalculationResult {
  valid: boolean;
  error?: string;
  distanceUsed: number;
  spreadAngleUsed: number;
  targetOption: TargetSizeOption;
  spreadRadiusMeters: number;
  spreadDiameterMeters: number;
  estimatedHitPct: number;
  benchmarks: BloomDistanceBenchmark[];
}

export function computeBloomAtDistance(
  distanceMeters: number,
  spreadAngleDeg: number,
  targetRadiusMeters: number
): { spreadRadiusMeters: number; spreadDiameterMeters: number; estimatedHitPct: number } {
  const radians = (spreadAngleDeg * Math.PI) / 180;
  const spreadRadiusMeters = distanceMeters * Math.tan(radians);
  const spreadDiameterMeters = spreadRadiusMeters * 2;

  let estimatedHitPct = 100;
  if (spreadRadiusMeters > targetRadiusMeters && spreadRadiusMeters > 0) {
    const ratio = targetRadiusMeters / spreadRadiusMeters;
    estimatedHitPct = Math.min(100, ratio * ratio * 100);
  }

  return {
    spreadRadiusMeters: Number(spreadRadiusMeters.toFixed(3)),
    spreadDiameterMeters: Number(spreadDiameterMeters.toFixed(2)),
    estimatedHitPct: Number(estimatedHitPct.toFixed(1)),
  };
}

export function calculateBloomGeometry(input: BloomCalculationInput): BloomCalculationResult {
  const { distanceMeters, spreadAngleDeg, targetSizeId } = input;
  const targetOption = TARGET_SIZE_OPTIONS[targetSizeId] || TARGET_SIZE_OPTIONS.player;

  const invalid = (error: string): BloomCalculationResult => ({
    valid: false,
    error,
    distanceUsed: 50,
    spreadAngleUsed: 1.5,
    targetOption,
    spreadRadiusMeters: 1.309,
    spreadDiameterMeters: 2.62,
    estimatedHitPct: 9.3,
    benchmarks: [],
  });

  if (!Number.isFinite(distanceMeters) || distanceMeters <= 0 || distanceMeters > 500) {
    return invalid('Distance must be greater than 0 and up to 500 meters.');
  }
  if (!Number.isFinite(spreadAngleDeg) || spreadAngleDeg < 0 || spreadAngleDeg > 15) {
    return invalid('Spread half-angle must be between 0° and 15°.');
  }

  const current = computeBloomAtDistance(
    distanceMeters,
    spreadAngleDeg,
    targetOption.radiusMeters
  );

  const benchmarkDistances = [15, 30, 50, 75, 100];
  const benchmarks: BloomDistanceBenchmark[] = benchmarkDistances.map((d) => {
    const b = computeBloomAtDistance(d, spreadAngleDeg, targetOption.radiusMeters);
    return {
      distanceMeters: d,
      ...b,
    };
  });

  return {
    valid: true,
    distanceUsed: distanceMeters,
    spreadAngleUsed: spreadAngleDeg,
    targetOption,
    spreadRadiusMeters: current.spreadRadiusMeters,
    spreadDiameterMeters: current.spreadDiameterMeters,
    estimatedHitPct: current.estimatedHitPct,
    benchmarks,
  };
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function FortniteBloomCalculator() {
  const [distanceText, setDistanceText] = useState<string>('50');
  const [spreadAngleText, setSpreadAngleText] = useState<string>('1.5');
  const [targetSizeId, setTargetSizeId] = useState<TargetSizeId>('player');

  const parsedDistance = parseNumStrict(distanceText);
  const parsedAngle = parseNumStrict(spreadAngleText);

  const isDistanceValid =
    Number.isFinite(parsedDistance) && parsedDistance > 0 && parsedDistance <= 500;
  const isAngleValid =
    Number.isFinite(parsedAngle) && parsedAngle >= 0 && parsedAngle <= 15;

  const distanceError = useMemo(() => {
    if (distanceText.trim() === '') return 'Enter target distance in meters (1–500 m).';
    if (!Number.isFinite(parsedDistance) || parsedDistance <= 0) {
      return 'Distance must be greater than 0 meters.';
    }
    if (parsedDistance > 500) return 'Distance cannot exceed 500 meters.';
    return null;
  }, [distanceText, parsedDistance]);

  const angleError = useMemo(() => {
    if (spreadAngleText.trim() === '') return 'Enter a spread half-angle (0°–15°).';
    if (!Number.isFinite(parsedAngle) || parsedAngle < 0 || parsedAngle > 15) {
      return 'Spread half-angle must be between 0° and 15°.';
    }
    return null;
  }, [spreadAngleText, parsedAngle]);

  const result = useMemo(
    () =>
      calculateBloomGeometry({
        distanceMeters: parsedDistance,
        spreadAngleDeg: parsedAngle,
        targetSizeId,
      }),
    [parsedDistance, parsedAngle, targetSizeId]
  );

  const activePresetId = useMemo(() => {
    const match = STANCE_BLOOM_PRESETS.find(
      (p) => Math.abs(p.angleDeg - parsedAngle) < 0.01
    );
    return match ? match.id : 'custom';
  }, [parsedAngle]);

  const handleReset = () => {
    setDistanceText('50');
    setSpreadAngleText('1.5');
    setTargetSizeId('player');
  };

  // Visual concentric circle scaling (SVG viewBox 0 0 180 180)
  const maxVisualRadiusPx = 76;
  const maxRefMeters = Math.max(
    result.targetOption.radiusMeters,
    result.spreadRadiusMeters,
    0.4
  );
  const targetCirclePx = Math.max(
    6,
    (result.targetOption.radiusMeters / maxRefMeters) * maxVisualRadiusPx
  );
  const spreadCirclePx =
    result.spreadRadiusMeters <= 0
      ? 2
      : Math.max(2, (result.spreadRadiusMeters / maxRefMeters) * maxVisualRadiusPx);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Crosshair className="w-5 h-5 text-sky-400" />
                Range, Spread &amp; Target Size
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Geometric cone model (estimate only — not official weapon data).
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

          {/* Distance Input */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="fn-bloom-distance" className="text-xs font-semibold text-[var(--text)]">
                Target Distance (meters)
              </label>
              <span className="text-[11px] font-mono text-sky-300 tabular-nums">
                {isDistanceValid ? `${parsedDistance} m` : 'Invalid'}
              </span>
            </div>
            <input
              id="fn-bloom-distance"
              type="number"
              inputMode="decimal"
              min={1}
              max={500}
              step={1}
              value={distanceText}
              onChange={(e) => setDistanceText(e.target.value)}
              aria-invalid={!isDistanceValid}
              className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                !isDistanceValid ? 'border-rose-500/70 focus:border-rose-400' : ''
              }`}
            />
            <div className="grid grid-cols-5 gap-1.5">
              {[15, 30, 50, 75, 100].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDistanceText(String(d))}
                  className={`rounded-lg border py-1.5 text-[11px] font-mono font-semibold transition-colors min-h-[38px] ${
                    parsedDistance === d
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-sky-400/40'
                  }`}
                >
                  {d}m
                </button>
              ))}
            </div>
            {distanceError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{distanceError}</span>
              </p>
            )}
          </div>

          {/* Spread Angle Slider + Stance Presets */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="fn-bloom-angle" className="text-xs font-semibold text-[var(--text)]">
                Spread Half-Angle θ (degrees)
              </label>
              <input
                id="fn-bloom-angle"
                type="number"
                inputMode="decimal"
                min={0}
                max={15}
                step={0.1}
                value={spreadAngleText}
                onChange={(e) => setSpreadAngleText(e.target.value)}
                aria-invalid={!isAngleValid}
                className={`field w-20 min-h-[36px] text-center font-mono tabular-nums text-xs ${
                  !isAngleValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                }`}
              />
            </div>

            <input
              aria-label="Spread half-angle slider"
              type="range"
              min={0}
              max={6}
              step={0.1}
              value={isAngleValid ? Math.min(6, parsedAngle) : 1.5}
              onChange={(e) => setSpreadAngleText(e.target.value)}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
              <span>0.0° (FSA)</span>
              <span>1.5°</span>
              <span>3.0°</span>
              <span>4.5°</span>
              <span>6.0°</span>
            </div>

            {angleError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{angleError}</span>
              </p>
            )}

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[var(--text-soft)]">
                  Approximate Stance Presets
                </span>
                <span className="text-[10px] text-[var(--muted)]">
                  {activePresetId === 'custom' ? 'Custom angle' : 'Approx. preset'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Stance bloom presets">
                {STANCE_BLOOM_PRESETS.map((preset) => {
                  const isSelected = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSpreadAngleText(String(preset.angleDeg))}
                      className={`rounded-xl border p-2.5 text-left transition-all min-h-[54px] ${
                        isSelected
                          ? 'border-sky-400 bg-sky-500/15 text-sky-100 ring-1 ring-sky-400'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-sky-400/40'
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--text)]">{preset.name}</div>
                      <div className="text-[11px] font-mono text-sky-300 mt-0.5">
                        {preset.approxLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Target Size Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Target Size (Approx. Radius R)
            </span>
            <div className="space-y-2" role="group" aria-label="Target size selector">
              {(['head', 'player', 'large'] as TargetSizeId[]).map((tid) => {
                const opt = TARGET_SIZE_OPTIONS[tid];
                const isSelected = targetSizeId === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setTargetSizeId(tid)}
                    className={`w-full rounded-xl border p-3 text-left transition-all min-h-[52px] ${
                      isSelected
                        ? 'border-sky-400 bg-sky-500/15 text-sky-100 ring-1 ring-sky-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-sky-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text)]">{opt.name}</span>
                      <span className="text-[11px] font-mono text-sky-300 tabular-nums">
                        R ≈ {opt.radiusMeters} m ({opt.diameterMeters} m wide)
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5">{opt.description}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Target className="w-5 h-5 text-sky-400" />
                Spread Circle &amp; Estimated Hit Chance
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `${result.distanceUsed} m distance · ${result.spreadAngleUsed}° half-angle · ${result.targetOption.name}`
                  : 'Fix the highlighted inputs to compute cone spread geometry.'}
              </p>
            </div>
            <span className="rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-200">
              Geometric Estimate
            </span>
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
              {/* 2 Primary Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-4">
                  <div className="text-xs text-sky-200 flex items-center justify-between">
                    <span>Spread Circle Diameter (Estimate)</span>
                    <Ruler className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div
                    data-testid="fn-bloom-diameter"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-sky-100 tabular-nums"
                  >
                    ~{result.spreadDiameterMeters} m{' '}
                    <span className="text-sm font-normal font-sans text-sky-200/80">(estimate)</span>
                  </div>
                  <div className="text-[11px] text-sky-200/80 mt-1 tabular-nums">
                    Radius r ≈ {result.spreadRadiusMeters.toFixed(2)} m (vs {result.targetOption.diameterMeters} m target width)
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Estimated Hit Chance (Model)</span>
                    <Percent className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div
                    data-testid="fn-bloom-hit-pct"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums"
                  >
                    ~{result.estimatedHitPct}%{' '}
                    <span className="text-sm font-normal font-sans text-[var(--muted)]">(estimate)</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1">
                    {result.spreadRadiusMeters <= result.targetOption.radiusMeters
                      ? 'Spread fits inside centered target radius (model estimate)'
                      : 'Circle area estimate: min(100%, (R / r)² × 100)'}
                  </div>
                </div>
              </div>

              {/* Visual Cone + Cross-Section Diagrams */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    Visual Bloom Cone &amp; Target Overlap (at {result.distanceUsed} m)
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">Simplified geometric estimate</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Side-View Cone Diagram */}
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2">
                    <div className="text-[11px] font-medium text-[var(--text-soft)] text-center">
                      Side-View Cone (θ = {result.spreadAngleUsed}°, D = {result.distanceUsed} m)
                    </div>
                    <svg
                      viewBox="0 0 240 120"
                      className="w-full h-28"
                      role="img"
                      aria-label="Side-view cone diagram from shooter to target showing bloom half-angle and radius"
                    >
                      {/* Cone Polygon */}
                      <polygon
                        points={`20,60 205,${Math.max(12, 60 - spreadCirclePx * 0.6)} 205,${Math.min(108, 60 + spreadCirclePx * 0.6)}`}
                        fill="rgba(56, 189, 248, 0.16)"
                        stroke="rgba(56, 189, 248, 0.85)"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                      />
                      {/* Center Aim Line */}
                      <line
                        x1={20}
                        y1={60}
                        x2={212}
                        y2={60}
                        stroke="rgba(148, 163, 184, 0.45)"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                      {/* Target Vertical Segment at D */}
                      <line
                        x1={205}
                        y1={Math.max(14, 60 - targetCirclePx * 0.6)}
                        x2={205}
                        y2={Math.min(106, 60 + targetCirclePx * 0.6)}
                        stroke="rgba(52, 211, 153, 0.95)"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      {/* Barrel Origin Dot */}
                      <circle cx={20} cy={60} r={3.5} fill="#38bdf8" />
                      {/* Labels */}
                      <text x={14} y={108} fill="#94a3b8" fontSize="9">Barrel</text>
                      <text x={102} y={54} fill="#cbd5e1" fontSize="9" textAnchor="middle">D = {result.distanceUsed} m</text>
                      <text x={205} y={114} fill="#34d399" fontSize="9" textAnchor="middle">Target</text>
                    </svg>
                  </div>

                  {/* Front-On Cross-Section Circles */}
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2 flex flex-col items-center">
                    <div className="text-[11px] font-medium text-[var(--text-soft)] text-center">
                      Cross-Section at Target (Proportional Scale)
                    </div>
                    <svg
                      viewBox="0 0 180 120"
                      className="w-full max-w-[180px] h-28"
                      role="img"
                      aria-label="Front-on comparison of target circle and bloom spread circle"
                    >
                      <circle
                        cx={90}
                        cy={60}
                        r={Math.min(52, spreadCirclePx * 0.68)}
                        fill="rgba(56, 189, 248, 0.14)"
                        stroke="rgba(56, 189, 248, 0.85)"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                      />
                      <circle
                        cx={90}
                        cy={60}
                        r={Math.min(52, targetCirclePx * 0.68)}
                        fill="rgba(52, 211, 153, 0.25)"
                        stroke="rgba(52, 211, 153, 0.95)"
                        strokeWidth="2"
                      />
                      <circle cx={90} cy={60} r={2} fill="#f8fafc" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-[var(--text-soft)] pt-1">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-3 h-3 rounded-full bg-emerald-400/50 border border-emerald-400 shrink-0" />
                      <span>
                        <strong>Target ({result.targetOption.name}):</strong> R ≈{' '}
                        <span className="font-mono">{result.targetOption.radiusMeters} m</span> ({result.targetOption.diameterMeters} m wide)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-3 h-3 rounded-full bg-sky-400/30 border border-dashed border-sky-400 shrink-0" />
                      <span>
                        <strong>Bloom Circle ({result.spreadAngleUsed}°):</strong> r ≈{' '}
                        <span className="font-mono">{result.spreadRadiusMeters.toFixed(2)} m</span> (diameter ≈{' '}
                        <span className="font-mono">{result.spreadDiameterMeters} m</span>)
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                    Formula estimate: <span className="font-mono">r = D × tan(θ)</span>. When bloom radius <span className="font-mono">r</span> exceeds target radius <span className="font-mono">R</span>, centered hit chance drops roughly with <span className="font-mono">(R / r)²</span>.
                  </p>
                </div>
              </div>

              {/* Distance Comparison Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[var(--text)]">
                    Estimated Spread &amp; Hit % Across Distances ({result.spreadAngleUsed}°)
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">Geometric estimates</span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full min-w-[440px] text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Distance</th>
                        <th className="py-2.5 px-3 font-semibold">Spread Radius (r)</th>
                        <th className="py-2.5 px-3 font-semibold">Spread Diameter</th>
                        <th className="py-2.5 px-3 font-semibold">Est. Hit %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      {result.benchmarks.map((row) => (
                        <tr
                          key={row.distanceMeters}
                          className={
                            row.distanceMeters === result.distanceUsed
                              ? 'bg-sky-500/15 font-semibold text-[var(--text)]'
                              : 'text-[var(--text-soft)]'
                          }
                        >
                          <td className="py-2.5 px-3 whitespace-nowrap">{row.distanceMeters} m</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">~{row.spreadRadiusMeters} m</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">~{row.spreadDiameterMeters} m</td>
                          <td className="py-2.5 px-3 text-emerald-300 whitespace-nowrap">
                            ~{row.estimatedHitPct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* First-Shot Accuracy Plain Explanation & Model Caveat */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
                <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
                  <Info className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>How to Trigger First-Shot Accuracy (FSA)</span>
                </div>
                <p>
                  For compatible weapons (such as Assault Rifles and Pistols),{' '}
                  <strong>First-Shot Accuracy resets bloom close to 0°</strong>: come to a{' '}
                  <strong>complete standstill</strong>, <strong>Aim Down Sights (ADS)</strong>, and{' '}
                  <strong>wait a fraction of a second for the four crosshair lines to shrink together</strong>{' '}
                  before firing. Moving, jumping, or spraying continuously re-expands the bloom cone.
                </p>
                <p className="text-[11px] text-[var(--muted)]">
                  Disclaimer: This calculator uses a simplified geometric cone estimate assuming uniform random spread and dead-center aim. Actual Fortnite weapon bloom curves, recoil patterns, damage falloff, and hitbox shapes are not published as exact official figures and vary by weapon and update.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
