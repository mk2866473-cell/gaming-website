/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Copy,
  Info,
  MousePointerClick,
  RotateCcw,
  Ruler,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  COD_COMMON_DPI_STEPS,
  COD_CONTROLLER_NOTE,
  COD_SHARED_YAW_NOTE,
  COD_YAW_GAMES,
  CodYawGameId,
  convertCodSensitivity,
} from '../../data/codSensitivityData';

type ConverterMode = 'cross-game' | 'dpi-change';

interface CodSensPreset {
  id: string;
  label: string;
  mode: ConverterMode;
  fromGameId: CodYawGameId;
  toGameId: CodYawGameId;
  sens: number;
  sourceDpi: number;
  targetDpi: number;
}

const COD_SENS_PRESETS: ReadonlyArray<CodSensPreset> = [
  {
    id: 'val-to-cod-035',
    label: 'Valorant 0.35 @ 800 → CoD (3.71)',
    mode: 'cross-game',
    fromGameId: 'valorant',
    toGameId: 'cod',
    sens: 0.35,
    sourceDpi: 800,
    targetDpi: 800,
  },
  {
    id: 'cs2-to-cod-100',
    label: 'CS2 1.0 @ 800 → CoD (3.33)',
    mode: 'cross-game',
    fromGameId: 'cs2',
    toGameId: 'cod',
    sens: 1.0,
    sourceDpi: 800,
    targetDpi: 800,
  },
  {
    id: 'cod-to-cs2-600',
    label: 'CoD 6.0 @ 800 → CS2 (1.80) / Val (0.57)',
    mode: 'cross-game',
    fromGameId: 'cod',
    toGameId: 'cs2',
    sens: 6.0,
    sourceDpi: 800,
    targetDpi: 800,
  },
  {
    id: 'cod-dpi-500-800-1600',
    label: 'CoD 5.0 @ 800 → 1600 DPI (2.50)',
    mode: 'dpi-change',
    fromGameId: 'cod',
    toGameId: 'cod',
    sens: 5.0,
    sourceDpi: 800,
    targetDpi: 1600,
  },
];

export default function CodSensitivityConverter() {
  const [mode, setMode] = useState<ConverterMode>('cross-game');
  const [fromGameId, setFromGameId] = useState<CodYawGameId>('valorant');
  const [toGameId, setToGameId] = useState<CodYawGameId>('cod');
  const [sensInput, setSensInput] = useState<string>('0.35');
  const [sourceDpiInput, setSourceDpiInput] = useState<string>('800');
  const [targetDpiInput, setTargetDpiInput] = useState<string>('800');
  const [dpiChangedInCrossGame, setDpiChangedInCrossGame] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const parsedSens = useMemo(() => {
    const val = parseFloat(sensInput);
    if (!Number.isFinite(val) || val <= 0) return 1.0;
    return Math.min(200, val);
  }, [sensInput]);

  const parsedSourceDpi = useMemo(() => {
    const val = parseInt(sourceDpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 800;
    return Math.min(32000, val);
  }, [sourceDpiInput]);

  const effectiveTargetGameId: CodYawGameId = mode === 'dpi-change' ? fromGameId : toGameId;

  const effectiveTargetDpi = useMemo(() => {
    if (mode === 'cross-game' && !dpiChangedInCrossGame) {
      return parsedSourceDpi;
    }
    const val = parseInt(targetDpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return parsedSourceDpi;
    return Math.min(32000, val);
  }, [mode, dpiChangedInCrossGame, targetDpiInput, parsedSourceDpi]);

  const result = useMemo(
    () =>
      convertCodSensitivity({
        fromGameId,
        toGameId: effectiveTargetGameId,
        sourceSensitivity: parsedSens,
        sourceDpi: parsedSourceDpi,
        targetDpi: effectiveTargetDpi,
      }),
    [fromGameId, effectiveTargetGameId, parsedSens, parsedSourceDpi, effectiveTargetDpi]
  );

  const applyPreset = (preset: CodSensPreset) => {
    setMode(preset.mode);
    setFromGameId(preset.fromGameId);
    setToGameId(preset.toGameId);
    setSensInput(String(preset.sens));
    setSourceDpiInput(String(preset.sourceDpi));
    setTargetDpiInput(String(preset.targetDpi));
    setDpiChangedInCrossGame(preset.mode === 'cross-game' && preset.sourceDpi !== preset.targetDpi);
  };

  const handleModeSwitch = (nextMode: ConverterMode) => {
    setMode(nextMode);
    if (nextMode === 'dpi-change') {
      setToGameId(fromGameId);
      if (targetDpiInput === sourceDpiInput) {
        setTargetDpiInput(parsedSourceDpi === 1600 ? '800' : '1600');
      }
    } else if (toGameId === fromGameId) {
      setToGameId(fromGameId === 'cod' ? 'cs2' : 'cod');
    }
  };

  const handleSwapGames = () => {
    if (mode === 'dpi-change') {
      const oldSrcDpi = parsedSourceDpi;
      const oldDstDpi = effectiveTargetDpi;
      setSourceDpiInput(String(oldDstDpi));
      setTargetDpiInput(String(oldSrcDpi));
      setSensInput(result.convertedSensitivity2dp);
      return;
    }

    setFromGameId(toGameId);
    setToGameId(fromGameId);
    setSensInput(result.convertedSensitivity2dp);
    if (dpiChangedInCrossGame) {
      setSourceDpiInput(String(effectiveTargetDpi));
      setTargetDpiInput(String(parsedSourceDpi));
    }
  };

  const handleReset = () => {
    applyPreset(COD_SENS_PRESETS[0]);
  };

  const handleCopy = async () => {
    const lines = [
      `Call of Duty Sensitivity Conversion (${result.sourceGame.name} → ${result.targetGame.name})`,
      `Converted Sensitivity: ${result.convertedSensitivity2dp} (exact: ${result.convertedSensitivity3dp})`,
      `Source cm/360: ${result.sourceCmPer360.toFixed(2)} cm (${parsedSens} @ ${parsedSourceDpi} DPI)`,
      `Target cm/360: ${result.targetCmPer360.toFixed(2)} cm (${result.convertedSensitivity2dp} @ ${effectiveTargetDpi} DPI)`,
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
            <span>Call of Duty 0.0066° Yaw (BO7 / MW4 / Warzone) · Exact cm/360 Preservation</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Call of Duty Sensitivity Converter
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

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleModeSwitch('cross-game')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
            mode === 'cross-game'
              ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
              : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
          }`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>Cross-Game Converter</span>
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch('dpi-change')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
            mode === 'dpi-change'
              ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
              : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>DPI Change Mode (Same Game, Old DPI → New DPI)</span>
        </button>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick Worked Check Presets</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {COD_SENS_PRESETS.map((p) => {
            const isActive =
              mode === p.mode &&
              fromGameId === p.fromGameId &&
              effectiveTargetGameId === p.toGameId &&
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

      {/* Main Interactive Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Column */}
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              {mode === 'dpi-change' ? 'DPI Rescale Settings (Same Game)' : 'Game & Mouse Settings'}
            </h3>
            <button
              type="button"
              onClick={handleSwapGames}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--surface-raised)] hover:bg-[var(--border)] text-xs text-[var(--text)] border border-[var(--border)] transition-colors cursor-pointer"
              title={mode === 'dpi-change' ? 'Swap old and new DPI' : 'Swap source and target games'}
            >
              <ArrowLeftRight className="w-3 h-3 text-[var(--accent)]" />
              <span>{mode === 'dpi-change' ? 'Swap DPIs' : 'Swap Games'}</span>
            </button>
          </div>

          {mode === 'cross-game' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Source Game */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                  <span>From Game (Source)</span>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    {result.sourceGame.yawLabel}
                  </span>
                </label>
                <select
                  aria-label="Source Game"
                  value={fromGameId}
                  onChange={(e) => setFromGameId(e.target.value as CodYawGameId)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                >
                  {COD_YAW_GAMES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[var(--text-muted)]">{result.sourceGame.note}</p>
              </div>

              {/* Target Game */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                  <span>To Game (Target)</span>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    {result.targetGame.yawLabel}
                  </span>
                </label>
                <select
                  aria-label="Target Game"
                  value={toGameId}
                  onChange={(e) => setToGameId(e.target.value as CodYawGameId)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                >
                  {COD_YAW_GAMES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[var(--text-muted)]">{result.targetGame.note}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>Game (Kept Constant Across DPI Change)</span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">
                  {result.sourceGame.yawLabel}
                </span>
              </label>
              <select
                aria-label="Game for DPI Scaling"
                value={fromGameId}
                onChange={(e) => {
                  const id = e.target.value as CodYawGameId;
                  setFromGameId(id);
                  setToGameId(id);
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              >
                {COD_YAW_GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[var(--text-muted)]">{result.sourceGame.note}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {/* Sensitivity Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)]">
                In-Game Sensitivity ({result.sourceGame.shortName})
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="200"
                value={sensInput}
                onChange={(e) => setSensInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="e.g. 5.0"
              />
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {[0.35, 1.0, 3.33, 5.0, 6.0, 8.0].map((quickSens) => (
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

            {/* Source / Old DPI Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>{mode === 'dpi-change' ? 'Old Mouse DPI' : 'Mouse DPI'}</span>
                <span className="text-[10px] text-[var(--text-muted)]">Source DPI</span>
              </label>
              <input
                type="number"
                step="50"
                min="50"
                max="32000"
                value={sourceDpiInput}
                onChange={(e) => {
                  setSourceDpiInput(e.target.value);
                  if (mode === 'cross-game' && !dpiChangedInCrossGame) {
                    setTargetDpiInput(e.target.value);
                  }
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="800"
              />
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {COD_COMMON_DPI_STEPS.map((dpiVal) => (
                  <button
                    key={dpiVal}
                    type="button"
                    onClick={() => {
                      setSourceDpiInput(String(dpiVal));
                      if (mode === 'cross-game' && !dpiChangedInCrossGame) {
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

          {/* Target DPI Section (Always shown in DPI Change mode; optional toggle in Cross-Game mode) */}
          <div className="pt-2 border-t border-[var(--border)] space-y-3">
            {mode === 'cross-game' && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={dpiChangedInCrossGame}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setDpiChangedInCrossGame(checked);
                      if (!checked) {
                        setTargetDpiInput(sourceDpiInput);
                      }
                    }}
                    className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)] w-4 h-4 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-[var(--text)]">
                    Also change DPI between source and target game
                  </span>
                </label>
                {dpiChangedInCrossGame && (
                  <span className="text-[10px] font-mono text-[var(--accent)]">DPI Scaling Active</span>
                )}
              </div>
            )}

            {(mode === 'dpi-change' || dpiChangedInCrossGame) && (
              <div className="p-3 bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[var(--text)]">
                    {mode === 'dpi-change'
                      ? `New Mouse DPI (${result.targetGame.shortName})`
                      : `New Target DPI for ${result.targetGame.shortName}`}
                  </label>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Scale Factor: {(parsedSourceDpi / effectiveTargetDpi).toFixed(3)}x
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="50"
                    min="50"
                    max="32000"
                    value={targetDpiInput}
                    onChange={(e) => setTargetDpiInput(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="1600"
                  />
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COD_COMMON_DPI_STEPS.map((dpiVal) => (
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
                  Switching from {parsedSourceDpi} DPI to {effectiveTargetDpi} DPI rescales in-game sensitivity by {parsedSourceDpi} ÷ {effectiveTargetDpi} so your cm/360 stays unchanged.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Converted Result Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">
                {mode === 'dpi-change' ? 'Rescaled In-Game Sensitivity' : 'Converted Sensitivity'}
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

            {/* Physical Distance Verification */}
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-emerald-300">
                  Both Sides Matched: {result.sourceCmPer360.toFixed(2)} cm/360 = {result.targetCmPer360.toFixed(2)} cm/360
                </div>
                <div className="text-[11px] text-emerald-200/90 font-mono">
                  {result.targetInchesPer360.toFixed(2)} in/360 · Unrounded physical match preserved
                </div>
              </div>
            </div>

            {/* Source vs Target Side-by-Side Breakdown */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  Source ({result.sourceGame.shortName})
                </div>
                <div className="font-mono text-sm font-bold text-[var(--text)]">
                  {parsedSens} @ {parsedSourceDpi}
                </div>
                <div className="text-[11px] font-mono text-emerald-400 font-semibold">
                  {result.sourceCmPer360.toFixed(2)} cm/360
                </div>
                <div className="text-[10px] text-[var(--text-muted)] font-mono">
                  eDPI: {result.sourceEdpi.toFixed(1).replace(/\.0$/, '')} · Yaw {result.sourceGame.yaw}°
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  Target ({result.targetGame.shortName})
                </div>
                <div className="font-mono text-sm font-bold text-[var(--accent)]">
                  {result.convertedSensitivity2dp} @ {effectiveTargetDpi}
                </div>
                <div className="text-[11px] font-mono text-emerald-400 font-semibold">
                  {result.targetCmPer360.toFixed(2)} cm/360
                </div>
                <div className="text-[10px] text-[var(--text-muted)] font-mono">
                  eDPI: {result.targetEdpi.toFixed(1).replace(/\.0$/, '')} · Yaw {result.targetGame.yaw}°
                </div>
              </div>
            </div>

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
                  <span>Copy Target Sensitivity ({result.convertedSensitivity2dp})</span>
                </>
              )}
            </button>
          </div>

          {/* CoD BO7 / MW4 / Warzone Shared Yaw + Controller Note */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3 text-xs">
            <div className="flex items-start gap-2 text-[var(--text-soft)]">
              <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-[var(--text)]">BO7, MW4 &amp; Warzone Equivalence:</strong>{' '}
                {COD_SHARED_YAW_NOTE}
              </p>
            </div>
            <div className="flex items-start gap-2 pt-2 border-t border-[var(--border)] text-[var(--text-soft)]">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-[var(--text)]">Controller Note:</strong>{' '}
                {COD_CONTROLLER_NOTE}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* All Verified Dropdown Games Matrix Table */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              All Supported Shooters Conversion Table (At {effectiveTargetDpi} DPI)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Equivalent sensitivities matching your exact {result.targetCmPer360.toFixed(2)} cm/360 swipe across verified engines.
            </p>
          </div>
          <Ruler className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-2.5 px-3">Game</th>
                <th className="py-2.5 px-3">Yaw Constant</th>
                <th className="py-2.5 px-3">Converted Sens (2 Dec)</th>
                <th className="py-2.5 px-3">Exact (3 Dec)</th>
                <th className="py-2.5 px-3">eDPI</th>
                <th className="py-2.5 px-3">cm/360</th>
                <th className="py-2.5 px-3">Yaw Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {result.matrixRows.map((row) => {
                const isSelectedTarget = row.game.id === effectiveTargetGameId;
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
                        <span className="font-semibold text-[var(--text)]">{row.game.name}</span>
                        {isSelectedTarget && (
                          <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-white text-[9px] font-bold">
                            Target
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
                      {row.game.id === 'cod' || row.game.id === 'overwatch2'
                        ? '1:1 CoD / Overwatch 2 (0.0066°)'
                        : row.game.id === 'cs2' || row.game.id === 'apex'
                        ? '1:1 CS2 / Apex Legends (0.022°)'
                        : 'Riot Games Valorant (0.07°)'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verified Formula Reference Box */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-3 text-xs text-[var(--text-soft)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <span>Verified Sensitivity &amp; cm/360 Formulas (§1 Reference)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Sensitivity Conversion Formula
            </span>
            <div className="font-mono text-[11px] text-[var(--accent)]">
              Converted sens = sens × (yaw_from ÷ yaw_to) × (DPI_from ÷ DPI_to)
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Equal DPI simplifies the DPI factor to 1.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Physical Turn Distance (cm/360)
            </span>
            <div className="font-mono text-[11px] text-[var(--accent)]">
              cm/360 = 914.4 ÷ (yaw × sens × DPI) = 138,545.45 ÷ (DPI × sens)
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Uses Call of Duty&apos;s verified 0.0066°/count yaw multiplier.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
