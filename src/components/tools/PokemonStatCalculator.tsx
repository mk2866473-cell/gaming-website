/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { RotateCcw, Gauge, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_STAT_INPUT,
  MAX_EV_PER_STAT,
  MAX_IV,
  MAX_TOTAL_EV,
  POKEMON_NATURES,
  STAT_KEYS,
  StatCalculatorInput,
  StatKey,
  calculatePokemonStats,
  clampStatInt
} from '../../data/pokemonStatData';

export default function PokemonStatCalculator() {
  const [input, setInput] = useState<StatCalculatorInput>(DEFAULT_STAT_INPUT);

  const result = useMemo(() => calculatePokemonStats(input), [input]);

  const handleBaseChange = (key: StatKey, rawValue: number) => {
    const clamped = clampStatInt(rawValue || 1, 1, 255);
    setInput((prev) => ({
      ...prev,
      base: { ...prev.base, [key]: clamped }
    }));
  };

  const handleIvChange = (key: StatKey, rawValue: number) => {
    const clamped = clampStatInt(rawValue || 0, 0, MAX_IV);
    setInput((prev) => ({
      ...prev,
      iv: { ...prev.iv, [key]: clamped }
    }));
  };

  const handleEvChange = (key: StatKey, rawValue: number) => {
    const otherTotal = STAT_KEYS.reduce(
      (sum, statKey) => (statKey === key ? sum : sum + input.ev[statKey]),
      0
    );
    const maxAllowedForStat = Math.max(0, Math.min(MAX_EV_PER_STAT, MAX_TOTAL_EV - otherTotal));
    const clamped = clampStatInt(rawValue || 0, 0, maxAllowedForStat);
    setInput((prev) => ({
      ...prev,
      ev: { ...prev.ev, [key]: clamped }
    }));
  };

  const handleSetAllIvs = (value: number) => {
    setInput((prev) => ({
      ...prev,
      iv: { hp: value, atk: value, def: value, spa: value, spd: value, spe: value }
    }));
  };

  const handleClearEvs = () => {
    setInput((prev) => ({
      ...prev,
      ev: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }
    }));
  };

  const handleReset = () => {
    setInput(DEFAULT_STAT_INPUT);
  };

  const evProgressPct = Math.min(100, (result.totalEvs / MAX_TOTAL_EV) * 100);

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Mainline Stat, IV, EV &amp; 25-Nature Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Enter manual Base Stats, Level (1–100), IVs (0–31), EVs (0–252, max 510 total), and any of the 25 Natures to view final stats and full min–max ranges.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Global Level, Nature & EV Cap Controls */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Level Control */}
          <div className="md:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="stat-calc-level" className="text-xs font-semibold text-[var(--text-soft)]">
                Level (1–100)
              </label>
              <div className="flex gap-1">
                {[50, 100].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setInput((prev) => ({ ...prev, level: lv }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                      input.level === lv
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    Lv{lv}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="stat-calc-level"
              type="number"
              min={1}
              max={100}
              value={input.level}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  level: clampStatInt(Number(e.target.value) || 1, 1, 100)
                }))
              }
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* 25-Nature Selector */}
          <div className="md:col-span-5 space-y-1.5">
            <label htmlFor="stat-calc-nature" className="text-xs font-semibold text-[var(--text-soft)] block">
              Nature (25 Natures: 1.1× / 1.0× / 0.9×)
            </label>
            <select
              id="stat-calc-nature"
              value={input.natureId}
              onChange={(e) => setInput((prev) => ({ ...prev, natureId: e.target.value }))}
              className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)]"
            >
              {POKEMON_NATURES.map((nature) => (
                <option key={nature.id} value={nature.id}>
                  {nature.name} ({nature.summary})
                </option>
              ))}
            </select>
          </div>

          {/* Quick Presets + Shedinja Toggle */}
          <div className="md:col-span-4 flex flex-wrap items-center gap-2 justify-start md:justify-end">
            <button
              type="button"
              onClick={() => handleSetAllIvs(31)}
              className="px-2.5 py-2 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
            >
              All 31 IVs
            </button>
            <button
              type="button"
              onClick={() => handleSetAllIvs(0)}
              className="px-2.5 py-2 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
            >
              All 0 IVs
            </button>
            <button
              type="button"
              onClick={handleClearEvs}
              className="px-2.5 py-2 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
            >
              0 EVs
            </button>
          </div>
        </div>

        {/* Shedinja HP=1 & EV Budget Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-4 border-t border-[var(--border)] items-center">
          <div className="md:col-span-5">
            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer">
              <input
                type="checkbox"
                checked={input.isShedinja}
                onChange={(e) => setInput((prev) => ({ ...prev, isShedinja: e.target.checked }))}
                className="accent-violet-500 cursor-pointer"
              />
              <span>Shedinja Mode (Override HP = 1)</span>
            </label>
          </div>

          <div className="md:col-span-7 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
                {result.remainingEvs === 0 ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                )}
                <span>EV Budget Across 6 Stats</span>
              </span>
              <span className="font-mono font-bold tabular-nums text-[var(--text)]">
                {result.totalEvs} / {MAX_TOTAL_EV} EVs ({result.remainingEvs} remaining)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[var(--surface-raised)] overflow-hidden border border-[var(--border)]">
              <div
                className={`h-full transition-all duration-150 ${
                  result.totalEvs >= MAX_TOTAL_EV ? 'bg-[var(--accent)]' : 'bg-[var(--primary)]'
                }`}
                style={{ width: `${evProgressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 6 Stats Editor & Min/Max Output Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-[var(--primary-light)]" />
            <span>Stats, IVs, EVs &amp; Level {result.level} Final Values</span>
          </h3>
          <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
            Base Stat Total (BST): <strong className="text-[var(--text)]">{result.totalBaseStats}</strong>
          </span>
        </div>

        <div className="space-y-3">
          {result.rows.map((row) => {
            const natureTag =
              row.natureMultiplier > 1
                ? '+10% (1.1×)'
                : row.natureMultiplier < 1
                  ? '−10% (0.9×)'
                  : '1.0×';

            const otherEvSum = result.totalEvs - row.ev;
            const maxAllowedForRow = Math.max(
              0,
              Math.min(MAX_EV_PER_STAT, MAX_TOTAL_EV - otherEvSum)
            );

            return (
              <div
                key={row.key}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center"
              >
                {/* Stat Name & Nature Badge */}
                <div className="lg:col-span-2 flex items-center justify-between lg:block">
                  <div>
                    <span className="text-sm font-bold text-[var(--text)] block">{row.name}</span>
                    <span
                      className={`text-[11px] font-mono ${
                        row.natureMultiplier > 1
                          ? 'text-emerald-400'
                          : row.natureMultiplier < 1
                            ? 'text-rose-400'
                            : 'text-[var(--muted)]'
                      }`}
                    >
                      {row.key === 'hp' ? (result.isShedinja ? 'Shedinja = 1' : 'No Nature') : natureTag}
                    </span>
                  </div>

                  {/* Mobile Final Stat */}
                  <div className="lg:hidden text-right">
                    <span className="text-xl font-bold font-mono tabular-nums text-[var(--primary-light)] block">
                      {row.finalStat}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--muted)] tabular-nums">
                      Min {row.minStat} – Max {row.maxStat}
                    </span>
                  </div>
                </div>

                {/* Base Stat Input */}
                <div className="lg:col-span-2 space-y-1">
                  <label
                    htmlFor={`stat-base-${row.key}`}
                    className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] block"
                  >
                    Base (1–255)
                  </label>
                  <input
                    id={`stat-base-${row.key}`}
                    type="number"
                    min={1}
                    max={255}
                    value={row.base}
                    onChange={(e) => handleBaseChange(row.key, Number(e.target.value))}
                    className="field w-full px-2.5 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>

                {/* IV Input */}
                <div className="lg:col-span-2 space-y-1">
                  <label
                    htmlFor={`stat-iv-${row.key}`}
                    className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] block"
                  >
                    IV (0–31)
                  </label>
                  <input
                    id={`stat-iv-${row.key}`}
                    type="number"
                    min={0}
                    max={MAX_IV}
                    value={row.iv}
                    onChange={(e) => handleIvChange(row.key, Number(e.target.value))}
                    className="field w-full px-2.5 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>

                {/* EV Slider + Numeric Input */}
                <div className="lg:col-span-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`stat-ev-${row.key}`}
                      className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]"
                    >
                      EV (0–252 · Max {maxAllowedForRow})
                    </label>
                    <div className="flex items-center gap-1">
                      {[0, 4, 252].map((presetEv) => (
                        <button
                          key={presetEv}
                          type="button"
                          onClick={() => handleEvChange(row.key, presetEv)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
                            row.ev === presetEv
                              ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                              : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {presetEv}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <input
                      type="range"
                      aria-label={`${row.name} EV slider`}
                      min={0}
                      max={MAX_EV_PER_STAT}
                      step={4}
                      value={row.ev}
                      onChange={(e) => handleEvChange(row.key, Number(e.target.value))}
                      className="w-full accent-violet-500 cursor-pointer"
                    />
                    <input
                      id={`stat-ev-${row.key}`}
                      type="number"
                      min={0}
                      max={maxAllowedForRow}
                      value={row.ev}
                      onChange={(e) => handleEvChange(row.key, Number(e.target.value))}
                      className="field w-20 px-2 py-1 text-sm font-mono font-bold tabular-nums text-[var(--text)] text-center"
                    />
                  </div>
                </div>

                {/* Desktop Final Stat + Min/Max Range */}
                <div className="hidden lg:block lg:col-span-2 text-right space-y-0.5">
                  <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                    {row.finalStat}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                    Range: {row.minStat}–{row.maxStat}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
