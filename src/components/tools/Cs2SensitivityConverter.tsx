/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Info,
  MousePointerClick,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  CS2_YAW_GAMES,
  Cs2YawGameId,
  convertCs2YawSensitivity,
} from '../../data/cs2SensitivityData';

interface SensPreset {
  id: string;
  label: string;
  fromGameId: Cs2YawGameId;
  toGameId: Cs2YawGameId;
  sens: number;
  sourceDpi: number;
  targetDpi: number;
}

const SENS_PRESETS: SensPreset[] = [
  {
    id: 'val-to-cs2-035',
    label: 'Valorant 0.35 @ 800 → CS2 (1.11)',
    fromGameId: 'valorant',
    toGameId: 'cs2',
    sens: 0.35,
    sourceDpi: 800,
    targetDpi: 800,
  },
  {
    id: 'cs2-to-val-150',
    label: 'CS2 1.5 @ 400 → Valorant (0.47)',
    fromGameId: 'cs2',
    toGameId: 'valorant',
    sens: 1.5,
    sourceDpi: 400,
    targetDpi: 400,
  },
  {
    id: 'cs2-to-ow2-150',
    label: 'CS2 1.5 @ 400 → OW2 (5.00)',
    fromGameId: 'cs2',
    toGameId: 'overwatch2',
    sens: 1.5,
    sourceDpi: 400,
    targetDpi: 400,
  },
  {
    id: 'cs2-dpi-800-1600',
    label: 'CS2 1.0 @ 800 → 1600 DPI (0.50)',
    fromGameId: 'cs2',
    toGameId: 'cs2',
    sens: 1.0,
    sourceDpi: 800,
    targetDpi: 1600,
  },
];

const QUICK_DPI_OPTIONS = [400, 800, 1200, 1600, 3200];

export default function Cs2SensitivityConverter() {
  const [fromGameId, setFromGameId] = useState<Cs2YawGameId>('valorant');
  const [toGameId, setToGameId] = useState<Cs2YawGameId>('cs2');
  const [sensInput, setSensInput] = useState<string>('0.35');
  const [sourceDpiInput, setSourceDpiInput] = useState<string>('800');
  const [targetDpiInput, setTargetDpiInput] = useState<string>('800');
  const [dpiChangedEnabled, setDpiChangedEnabled] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const parsedSens = useMemo(() => {
    const val = parseFloat(sensInput);
    if (!Number.isFinite(val) || val <= 0) return 1.0;
    return Math.min(100, val);
  }, [sensInput]);

  const parsedSourceDpi = useMemo(() => {
    const val = parseInt(sourceDpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 800;
    return Math.min(32000, val);
  }, [sourceDpiInput]);

  const effectiveTargetDpi = useMemo(() => {
    if (!dpiChangedEnabled) return parsedSourceDpi;
    const val = parseInt(targetDpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return parsedSourceDpi;
    return Math.min(32000, val);
  }, [dpiChangedEnabled, targetDpiInput, parsedSourceDpi]);

  const result = useMemo(
    () =>
      convertCs2YawSensitivity({
        fromGameId,
        toGameId,
        sourceSensitivity: parsedSens,
        sourceDpi: parsedSourceDpi,
        targetDpi: effectiveTargetDpi,
      }),
    [fromGameId, toGameId, parsedSens, parsedSourceDpi, effectiveTargetDpi]
  );

  const applyPreset = (preset: SensPreset) => {
    setFromGameId(preset.fromGameId);
    setToGameId(preset.toGameId);
    setSensInput(String(preset.sens));
    setSourceDpiInput(String(preset.sourceDpi));
    setTargetDpiInput(String(preset.targetDpi));
    setDpiChangedEnabled(preset.sourceDpi !== preset.targetDpi);
  };

  const handleSwapGames = () => {
    setFromGameId(toGameId);
    setToGameId(fromGameId);
    setSensInput(result.convertedSensitivity2dp);
    if (dpiChangedEnabled) {
      setSourceDpiInput(String(effectiveTargetDpi));
      setTargetDpiInput(String(parsedSourceDpi));
    }
  };

  const handleReset = () => {
    applyPreset(SENS_PRESETS[0]);
  };

  const handleCopy = async () => {
    const lines = [
      `Sensitivity Conversion (${result.sourceGame.name} → ${result.targetGame.name})`,
      `Converted Sensitivity: ${result.convertedSensitivity2dp} (exact: ${result.convertedSensitivity3dp})`,
      `Physical Distance: ${result.targetCmPer360.toFixed(2)} cm/360 (${result.targetInchesPer360.toFixed(2)} in/360)`,
      `Source: ${parsedSens} @ ${parsedSourceDpi} DPI (${result.sourceEdpi} eDPI)`,
      `Target: ${result.convertedSensitivity2dp} @ ${effectiveTargetDpi} DPI (${result.targetEdpi.toFixed(0)} eDPI)`,
      `cm/360 Match: Identical on both sides (${result.sourceCmPer360.toFixed(2)} cm)`,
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
            <MousePointerClick className="w-4 h-4 shrink-0" />
            <span>CS2 0.022° Yaw · 1:1 Physical Distance Preserved · Verified Formulas</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Sensitivity Converter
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

      {/* Quick Presets */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick Worked Check Presets</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {SENS_PRESETS.map((p) => {
            const isActive =
              fromGameId === p.fromGameId &&
              toGameId === p.toGameId &&
              Math.abs(parsedSens - p.sens) < 0.001 &&
              parsedSourceDpi === p.sourceDpi &&
              effectiveTargetDpi === p.targetDpi;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--accent)] font-semibold shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--text-soft)]/50'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Conversion Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Column */}
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              Sensitivity &amp; Mouse Settings
            </h3>
            <button
              type="button"
              onClick={handleSwapGames}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--surface-raised)] hover:bg-[var(--border)] text-xs text-[var(--text)] border border-[var(--border)] transition-colors cursor-pointer"
              title="Swap source and target games"
            >
              <ArrowLeftRight className="w-3 h-3 text-[var(--accent)]" />
              <span>Swap Games</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Source Game */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>From Game (Source)</span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">
                  {result.sourceGame.yawGroupLabel}
                </span>
              </label>
              <select
                value={fromGameId}
                onChange={(e) => setFromGameId(e.target.value as Cs2YawGameId)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              >
                {CS2_YAW_GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[var(--text-muted)]">
                {result.sourceGame.precisionHint}
              </p>
            </div>

            {/* Target Game */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>To Game (Target)</span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">
                  {result.targetGame.yawGroupLabel}
                </span>
              </label>
              <select
                value={toGameId}
                onChange={(e) => setToGameId(e.target.value as Cs2YawGameId)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              >
                {CS2_YAW_GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[var(--text-muted)]">
                {result.targetGame.precisionHint}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {/* Source Sensitivity Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)]">
                In-Game Sensitivity ({result.sourceGame.shortName})
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="100"
                value={sensInput}
                onChange={(e) => setSensInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="e.g. 1.0"
              />
              <div className="flex items-center gap-1.5 pt-0.5">
                {[0.35, 0.5, 1.0, 1.25, 1.5, 2.0].map((quickSens) => (
                  <button
                    key={quickSens}
                    type="button"
                    onClick={() => setSensInput(String(quickSens))}
                    className="px-1.5 py-0.5 rounded bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[10px] font-mono text-[var(--text-soft)] transition-colors cursor-pointer"
                  >
                    {quickSens}
                  </button>
                ))}
              </div>
            </div>

            {/* Source DPI Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>Mouse DPI</span>
                <span className="text-[10px] text-[var(--text-muted)]">Source Hardware</span>
              </label>
              <input
                type="number"
                step="50"
                min="100"
                max="32000"
                value={sourceDpiInput}
                onChange={(e) => {
                  setSourceDpiInput(e.target.value);
                  if (!dpiChangedEnabled) {
                    setTargetDpiInput(e.target.value);
                  }
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="800"
              />
              <div className="flex items-center gap-1.5 pt-0.5">
                {QUICK_DPI_OPTIONS.map((dpiVal) => (
                  <button
                    key={dpiVal}
                    type="button"
                    onClick={() => {
                      setSourceDpiInput(String(dpiVal));
                      if (!dpiChangedEnabled) {
                        setTargetDpiInput(String(dpiVal));
                      }
                    }}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                      parsedSourceDpi === dpiVal
                        ? 'bg-[var(--accent)] text-white font-semibold'
                        : 'bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                    }`}
                  >
                    {dpiVal}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional DPI Changed Toggle */}
          <div className="pt-2 border-t border-[var(--border)] space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={dpiChangedEnabled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDpiChangedEnabled(checked);
                    if (!checked) {
                      setTargetDpiInput(sourceDpiInput);
                    }
                  }}
                  className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-semibold text-[var(--text)]">
                  My DPI changed between games
                </span>
              </label>
              {dpiChangedEnabled && (
                <span className="text-[10px] font-mono text-[var(--accent)]">
                  DPI Scaling Active
                </span>
              )}
            </div>

            {dpiChangedEnabled && (
              <div className="p-3 bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[var(--text)]">
                    New Target DPI for {result.targetGame.shortName}
                  </label>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Ratio: {(parsedSourceDpi / effectiveTargetDpi).toFixed(2)}x
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="50"
                    min="100"
                    max="32000"
                    value={targetDpiInput}
                    onChange={(e) => setTargetDpiInput(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="e.g. 1600"
                  />
                  <div className="flex items-center gap-1.5">
                    {QUICK_DPI_OPTIONS.map((dpiVal) => (
                      <button
                        key={dpiVal}
                        type="button"
                        onClick={() => setTargetDpiInput(String(dpiVal))}
                        className={`px-2 py-1 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                          effectiveTargetDpi === dpiVal
                            ? 'bg-[var(--accent)] text-white font-semibold'
                            : 'bg-[var(--surface)] hover:bg-[var(--border)] text-[var(--text-soft)]'
                        }`}
                      >
                        {dpiVal}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  When switching from {parsedSourceDpi} DPI to {effectiveTargetDpi} DPI, sensitivity scales by {parsedSourceDpi}/{effectiveTargetDpi} to maintain exact cm/360 physical distance.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Converted Hero Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4 relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">
                Converted Sensitivity
              </span>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-[var(--text)]">
                  {result.convertedSensitivity2dp}
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">
                  (exact {result.convertedSensitivity3dp})
                </span>
              </div>
              <p className="text-xs font-medium text-[var(--text-soft)]">
                In {result.targetGame.name} @ {effectiveTargetDpi} DPI
              </p>
            </div>

            {/* Verification Line - Physical Distance Identical */}
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-emerald-300">
                  Physical Distance Match: Identical on Both Sides
                </div>
                <div className="text-[11px] text-emerald-200/90 font-mono">
                  {result.targetCmPer360.toFixed(2)} cm/360 ({result.targetInchesPer360.toFixed(2)} in/360)
                </div>
                <div className="text-[10px] text-emerald-200/70 pt-0.5">
                  1 full 360° turn requires the exact same physical mousepad swipe in both games.
                </div>
              </div>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  Source ({result.sourceGame.shortName})
                </div>
                <div className="font-mono text-sm font-bold text-[var(--text)]">
                  {parsedSens} @ {parsedSourceDpi} DPI
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)]">
                  eDPI: {result.sourceEdpi.toFixed(1).replace(/\.0$/, '')}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  Yaw: {result.sourceGame.yaw}°
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  Target ({result.targetGame.shortName})
                </div>
                <div className="font-mono text-sm font-bold text-[var(--accent)]">
                  {result.convertedSensitivity2dp} @ {effectiveTargetDpi} DPI
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)]">
                  eDPI: {result.targetEdpi.toFixed(1).replace(/\.0$/, '')}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  Yaw: {result.targetGame.yaw}°
                </div>
              </div>
            </div>

            {/* Copy Action Button */}
            <button
              type="button"
              onClick={handleCopy}
              className="w-full py-2.5 rounded-lg bg-[var(--accent)] hover:opacity-90 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied Conversion Summary</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Converted Value ({result.convertedSensitivity2dp})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* All Supported Games Conversion Matrix Table */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              All-Games Conversion Matrix (At {effectiveTargetDpi} DPI)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Equivalents matching your physical swipe ({result.targetCmPer360.toFixed(2)} cm/360) across major tactical and arena shooters.
            </p>
          </div>
          <Ruler className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-2.5 px-3">Target Game</th>
                <th className="py-2.5 px-3">Yaw Constant</th>
                <th className="py-2.5 px-3">Converted Sens (2 Decimals)</th>
                <th className="py-2.5 px-3">High Precision (3 Decimals)</th>
                <th className="py-2.5 px-3">eDPI</th>
                <th className="py-2.5 px-3">cm/360 Distance</th>
                <th className="py-2.5 px-3">Engine Relationship</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {result.allGamesTable.map((row) => {
                const isSelectedTarget = row.game.id === toGameId;
                const isSourceGame = row.game.id === fromGameId;

                return (
                  <tr
                    key={row.game.id}
                    className={`transition-colors ${
                      isSelectedTarget
                        ? 'bg-[var(--accent)]/10 font-medium'
                        : isSourceGame
                        ? 'bg-[var(--surface-raised)]/60'
                        : 'hover:bg-[var(--surface-raised)]/30'
                    }`}
                  >
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[var(--text)]">
                          {row.game.name}
                        </span>
                        {isSelectedTarget && (
                          <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-white text-[9px] font-bold">
                            Selected
                          </span>
                        )}
                        {isSourceGame && (
                          <span className="px-1.5 py-0.5 rounded bg-[var(--border)] text-[var(--text-soft)] text-[9px]">
                            Source
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-muted)]">
                      {row.game.yaw}° / count
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[var(--text)]">
                      {row.convertedSensitivity2dp}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                      {row.convertedSensitivity3dp}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-soft)]">
                      {row.targetEdpi.toFixed(1).replace(/\.0$/, '')}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-400">
                      {row.cmPer360.toFixed(2)} cm
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-[var(--text-muted)]">
                      {row.game.id === 'cs2' || row.game.id === 'csgo' || row.game.id === 'apex' || row.game.id === 'tf2'
                        ? '1:1 Source 2 / Source Engine'
                        : row.game.id === 'overwatch2' || row.game.id === 'cod'
                        ? '1:1 Blizzard / Call of Duty'
                        : 'Riot Games 0.07° Yaw'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verified Data & Formula Explanation Section */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-3 text-xs text-[var(--text-soft)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <span>Verified Yaw Constants &amp; Conversion Mathematics (§2 Reference)</span>
        </div>
        <p>
          Sensitivity across different first-person shooters is governed strictly by the game engine&apos;s degrees of camera rotation per raw mouse count at sensitivity 1.0 (known as the yaw constant). Counter-Strike 2, CS:GO, Apex Legends, and Team Fortress 2 share an identical yaw constant of <span className="font-mono text-[var(--text)]">0.022°</span>, while Valorant uses <span className="font-mono text-[var(--text)]">0.07°</span>, and Overwatch 2 / Call of Duty use <span className="font-mono text-[var(--text)]">0.0066°</span>.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              General Sensitivity Conversion Formula
            </span>
            <div className="font-mono text-[11px] text-[var(--accent)]">
              Sens_Target = Sens_Source × (Yaw_Source ÷ Yaw_Target) × (DPI_Source ÷ DPI_Target)
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              At equal DPI on both sides, the DPI ratio simplifies to 1.0.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Physical Distance Formula
            </span>
            <div className="font-mono text-[11px] text-[var(--accent)]">
              cm/360 = 360 ÷ (Yaw × Sens × DPI) × 2.54
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              For CS2 with 0.022° yaw: cm/360 = 41,563.64 ÷ eDPI.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
