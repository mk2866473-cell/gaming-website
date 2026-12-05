/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Crosshair,
  Info,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  VALORANT_YAW_GAMES,
  ValorantYawGameId,
  convertValorantYawSensitivity,
} from '../../data/valorantSensitivityData';

interface SensPreset {
  id: string;
  label: string;
  fromGameId: ValorantYawGameId;
  toGameId: ValorantYawGameId;
  sens: number;
  sourceDpi: number;
  targetDpi: number;
}

const SENS_PRESETS: SensPreset[] = [
  {
    id: 'val-to-cs2-035',
    label: 'Valorant 0.35 @ 800 → CS2',
    fromGameId: 'valorant',
    toGameId: 'cs2',
    sens: 0.35,
    sourceDpi: 800,
    targetDpi: 800,
  },
  {
    id: 'val-to-ow2-035',
    label: 'Valorant 0.35 @ 800 → OW2',
    fromGameId: 'valorant',
    toGameId: 'overwatch2',
    sens: 0.35,
    sourceDpi: 800,
    targetDpi: 800,
  },
  {
    id: 'val-to-cs2-040',
    label: 'Valorant 0.40 @ 800 → CS2',
    fromGameId: 'valorant',
    toGameId: 'cs2',
    sens: 0.4,
    sourceDpi: 800,
    targetDpi: 800,
  },
  {
    id: 'cs2-to-val-111',
    label: 'CS2 1.11 @ 800 → Valorant',
    fromGameId: 'cs2',
    toGameId: 'valorant',
    sens: 1.11,
    sourceDpi: 800,
    targetDpi: 800,
  },
  {
    id: 'val-dpi-800-1600',
    label: 'Valorant 0.35 @ 800 → 1600 DPI',
    fromGameId: 'valorant',
    toGameId: 'valorant',
    sens: 0.35,
    sourceDpi: 800,
    targetDpi: 1600,
  },
];

const QUICK_DPI_OPTIONS = [400, 800, 1600, 3200];

export default function ValorantSensitivityConverter() {
  const [fromGameId, setFromGameId] = useState<ValorantYawGameId>('valorant');
  const [toGameId, setToGameId] = useState<ValorantYawGameId>('cs2');
  const [sensInput, setSensInput] = useState<string>('0.35');
  const [sourceDpiInput, setSourceDpiInput] = useState<string>('800');
  const [targetDpiInput, setTargetDpiInput] = useState<string>('800');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedSens = useMemo(() => {
    const val = parseFloat(sensInput);
    if (!Number.isFinite(val) || val <= 0) return 0.35;
    return Math.min(100, val);
  }, [sensInput]);

  const parsedSourceDpi = useMemo(() => {
    const val = parseInt(sourceDpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return 800;
    return Math.min(32000, val);
  }, [sourceDpiInput]);

  const parsedTargetDpi = useMemo(() => {
    const val = parseInt(targetDpiInput, 10);
    if (!Number.isFinite(val) || val < 50) return parsedSourceDpi;
    return Math.min(32000, val);
  }, [targetDpiInput, parsedSourceDpi]);

  const result = useMemo(
    () =>
      convertValorantYawSensitivity({
        fromGameId,
        toGameId,
        sourceSensitivity: parsedSens,
        sourceDpi: parsedSourceDpi,
        targetDpi: parsedTargetDpi,
      }),
    [fromGameId, toGameId, parsedSens, parsedSourceDpi, parsedTargetDpi]
  );

  const applyPreset = (preset: SensPreset) => {
    setFromGameId(preset.fromGameId);
    setToGameId(preset.toGameId);
    setSensInput(String(preset.sens));
    setSourceDpiInput(String(preset.sourceDpi));
    setTargetDpiInput(String(preset.targetDpi));
  };

  const handleSwapGames = () => {
    setFromGameId(toGameId);
    setToGameId(fromGameId);
    setSensInput(result.convertedSensitivity3dp);
    setSourceDpiInput(String(parsedTargetDpi));
    setTargetDpiInput(String(parsedSourceDpi));
  };

  const handleReset = () => {
    applyPreset(SENS_PRESETS[0]);
  };

  const handleCopy = async () => {
    const lines = [
      `Valorant Sensitivity Conversion: ${result.sourceGame.shortName} (${parsedSens} @ ${parsedSourceDpi} DPI) → ${result.targetGame.shortName} (${result.convertedSensitivity3dp} @ ${parsedTargetDpi} DPI)`,
      `Before cm/360: ${result.sourceCmPer360.toFixed(1)} cm (${result.sourceInchesPer360.toFixed(2)} in)`,
      `After cm/360: ${result.targetCmPer360.toFixed(1)} cm (${result.targetInchesPer360.toFixed(2)} in)`,
      `Equivalent @ ${parsedTargetDpi} DPI: ${result.allGamesTable
        .map((r) => `${r.game.shortName} ${r.convertedSensitivity3dp}`)
        .join(' · ')}`,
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

  const yawFactor = result.sourceGame.yaw / result.targetGame.yaw;
  const dpiFactor = parsedSourceDpi / parsedTargetDpi;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Crosshair className="w-4 h-4 shrink-0" />
            <span>Verified Yaw Constants · Valorant (0.07) · Source/Apex (0.022) · OW2/CoD (0.0066)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant Sensitivity Converter (Exact cm/360 Match)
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

      {/* Presets */}
      <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
        <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Worked Conversion Presets</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SENS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Source & Target Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-3 items-stretch">
        {/* Source Panel */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Convert From
            </span>
            <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
              Yaw {result.sourceGame.yaw}
            </span>
          </div>

          <div>
            <label
              htmlFor="val-from-game"
              className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
            >
              Source Game
            </label>
            <select
              id="val-from-game"
              value={fromGameId}
              onChange={(e) => setFromGameId(e.target.value as ValorantYawGameId)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
            >
              {VALORANT_YAW_GAMES.map((game) => (
                <option key={game.id} value={game.id}>
                  {game.name} ({game.yawGroupLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="val-source-sens"
                className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
              >
                In-Game Sensitivity
              </label>
              <input
                id="val-source-sens"
                type="number"
                min={0.001}
                max={100}
                step={0.01}
                value={sensInput}
                onChange={(e) => setSensInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="val-source-dpi"
                className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
              >
                Source Mouse DPI
              </label>
              <input
                id="val-source-dpi"
                type="number"
                min={50}
                max={32000}
                step={50}
                value={sourceDpiInput}
                onChange={(e) => setSourceDpiInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--muted)] mr-1">Source DPI:</span>
            {QUICK_DPI_OPTIONS.map((dpi) => (
              <button
                key={`src-${dpi}`}
                type="button"
                onClick={() => setSourceDpiInput(String(dpi))}
                className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  parsedSourceDpi === dpi
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] font-bold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                {dpi}
              </button>
            ))}
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={handleSwapGames}
            aria-label="Swap source and target games"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--accent)] text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span className="lg:hidden">Swap Games</span>
          </button>
        </div>

        {/* Target Panel */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              Convert To
            </span>
            <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
              Yaw {result.targetGame.yaw}
            </span>
          </div>

          <div>
            <label
              htmlFor="val-to-game"
              className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
            >
              Target Game
            </label>
            <select
              id="val-to-game"
              value={toGameId}
              onChange={(e) => setToGameId(e.target.value as ValorantYawGameId)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
            >
              {VALORANT_YAW_GAMES.map((game) => (
                <option key={game.id} value={game.id}>
                  {game.name} ({game.yawGroupLabel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="val-target-dpi"
                className="text-[11px] font-semibold text-[var(--muted)]"
              >
                New Target DPI (Optional)
              </label>
              <button
                type="button"
                onClick={() => setTargetDpiInput(String(parsedSourceDpi))}
                className="text-[11px] font-mono text-[var(--accent)] hover:underline cursor-pointer"
              >
                Match Source ({parsedSourceDpi})
              </button>
            </div>
            <input
              id="val-target-dpi"
              type="number"
              min={50}
              max={32000}
              step={50}
              value={targetDpiInput}
              onChange={(e) => setTargetDpiInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--muted)] mr-1">Target DPI:</span>
            {QUICK_DPI_OPTIONS.map((dpi) => (
              <button
                key={`tgt-${dpi}`}
                type="button"
                onClick={() => setTargetDpiInput(String(dpi))}
                className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  parsedTargetDpi === dpi
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] font-bold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                {dpi}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            {result.targetGame.shortName} Sensitivity
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.convertedSensitivity3dp}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            2 d.p.: {result.convertedSensitivity2dp} · {Math.round(result.targetEdpi).toLocaleString()} eDPI
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Source cm/360 ({result.sourceGame.shortName})
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.sourceCmPer360.toFixed(1)} cm
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.sourceInchesPer360.toFixed(2)} in/360 @ {parsedSourceDpi} DPI
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-emerald-400">
            Target cm/360 ({result.targetGame.shortName})
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-400 tabular-nums">
            {result.targetCmPer360.toFixed(1)} cm
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.targetInchesPer360.toFixed(2)} in/360 — exact physical match
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Conversion Multipliers
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-[var(--text)] tabular-nums">
            {(yawFactor * dpiFactor).toFixed(4)}×
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Yaw {yawFactor.toFixed(4)}× · DPI {dpiFactor.toFixed(2)}×
          </div>
        </div>
      </div>

      {/* All Verified §4 Games Comparison Table */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Equivalent Sensitivity Across All Verified §4 Games ({parsedTargetDpi} DPI)
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
            Target turn distance preserved at {result.targetCmPer360.toFixed(1)} cm/360
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold">Game</th>
                <th className="py-2 px-3 font-semibold text-right">Yaw (°/count)</th>
                <th className="py-2 px-3 font-semibold text-right">Equivalent Sens (3 d.p.)</th>
                <th className="py-2 px-3 font-semibold text-right">2 d.p.</th>
                <th className="py-2 px-3 font-semibold text-right">eDPI</th>
                <th className="py-2 pl-3 font-semibold text-right">cm/360</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {result.allGamesTable.map((row) => {
                const isTarget = row.game.id === toGameId;
                return (
                  <tr
                    key={row.game.id}
                    className={isTarget ? 'bg-[var(--primary)]/10 font-bold' : ''}
                  >
                    <td className="py-2.5 pr-3">
                      <div className="text-[var(--text)]">{row.game.name}</div>
                      <div className="text-[11px] text-[var(--muted)]">
                        {row.isOneToOneWithSource
                          ? '1:1 with source game & DPI'
                          : row.game.precisionHint}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--text-soft)] tabular-nums">
                      {row.game.yaw}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                      {row.convertedSensitivity3dp}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--text-soft)] tabular-nums">
                      {row.convertedSensitivity2dp}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--text)] tabular-nums">
                      {Math.round(row.targetEdpi).toLocaleString()}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-emerald-400 tabular-nums">
                      {row.cmPer360.toFixed(1)} cm
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-[var(--muted)] flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent)]" />
          <span>
            Games sharing the 0.022° yaw (CS2, CS:GO, Apex Legends, TF2) convert 1:1 between each
            other at equal DPI; Overwatch 2 and Call of Duty share the 0.0066° yaw. Console
            (PS5/Xbox) sensitivity uses unverified controller curves and is intentionally excluded.
          </span>
        </p>
      </div>
    </div>
  );
}
