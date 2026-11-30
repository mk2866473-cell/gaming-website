/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Layers, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react';
import {
  POKEMON_TYPES,
  PokemonType,
  TYPE_BADGE_COLORS,
  TeamSlotConfig,
  TypeMultiplier,
  analyzeTeamDefensiveCoverage,
  normalizeSlotTypes
} from '../../data/pokemonTypeChartData';

const DEFAULT_TEAM_SLOTS: TeamSlotConfig[] = [
  { slotIndex: 1, type1: 'Fire', type2: 'Flying' },
  { slotIndex: 2, type1: 'Water', type2: 'Ground' },
  { slotIndex: 3, type1: 'Steel', type2: 'Fairy' },
  { slotIndex: 4, type1: 'Dragon', type2: null },
  { slotIndex: 5, type1: null, type2: null },
  { slotIndex: 6, type1: null, type2: null }
];

function formatMultiplier(m: TypeMultiplier): string {
  if (m === 0.25) return '¼×';
  if (m === 0.5) return '½×';
  return `${m}×`;
}

function getMultiplierCellClass(m: TypeMultiplier): string {
  switch (m) {
    case 4:
      return 'bg-rose-500/25 text-rose-300 border-rose-500/40 font-bold';
    case 2:
      return 'bg-amber-500/20 text-amber-300 border-amber-500/35 font-semibold';
    case 0.5:
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35 font-semibold';
    case 0.25:
      return 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40 font-bold';
    case 0:
      return 'bg-[rgba(139,92,246,0.22)] text-[var(--primary-light)] border-[var(--primary)]/45 font-bold';
    default:
      return 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)]';
  }
}

export default function PokemonTeamTypeCoverageChecker() {
  const [slots, setSlots] = useState<TeamSlotConfig[]>(DEFAULT_TEAM_SLOTS);

  const analysis = useMemo(() => analyzeTeamDefensiveCoverage(slots), [slots]);

  const handleType1Change = (slotIndex: number, raw: string) => {
    const nextType1 = raw ? (raw as PokemonType) : null;
    setSlots((prev) =>
      prev.map((slot) => {
        if (slot.slotIndex !== slotIndex) return slot;
        const normalized = normalizeSlotTypes(nextType1, nextType1 ? slot.type2 : null);
        return { ...slot, ...normalized };
      })
    );
  };

  const handleType2Change = (slotIndex: number, raw: string) => {
    const nextType2 = raw ? (raw as PokemonType) : null;
    setSlots((prev) =>
      prev.map((slot) => {
        if (slot.slotIndex !== slotIndex) return slot;
        if (!slot.type1 || nextType2 === slot.type1) {
          return { ...slot, type2: null };
        }
        return { ...slot, type2: nextType2 };
      })
    );
  };

  const handleClearSlot = (slotIndex: number) => {
    setSlots((prev) =>
      prev.map((slot) =>
        slot.slotIndex === slotIndex ? { ...slot, type1: null, type2: null } : slot
      )
    );
  };

  const handleClearAll = () => {
    setSlots((prev) => prev.map((slot) => ({ ...slot, type1: null, type2: null })));
  };

  const handleReset = () => {
    setSlots(DEFAULT_TEAM_SLOTS);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            6-Slot Team Defensive Weakness Matrix (Gen 6–9)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Configure up to 6 party slots (1 or 2 distinct types per slot; empty slots allowed) to spot shared ×2 / ×4 weaknesses and unresisted attacking types.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearAll}
            className="px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 6 Team Slot Configurators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {slots.map((slot) => {
          const isActive = slot.type1 !== null;
          return (
            <div
              key={slot.slotIndex}
              className={`bg-[var(--bg)] border rounded-2xl p-4 space-y-3 ${
                isActive ? 'border-[var(--primary)]/40' : 'border-[var(--border)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                  Slot {slot.slotIndex}
                </span>
                <div className="flex items-center gap-2">
                  {isActive ? (
                    <span className="text-[11px] font-mono text-[var(--accent)]">
                      {slot.type1}
                      {slot.type2 ? ` / ${slot.type2}` : ''}
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono text-[var(--muted)]">Empty</span>
                  )}
                  {isActive && (
                    <button
                      type="button"
                      onClick={() => handleClearSlot(slot.slotIndex)}
                      aria-label={`Clear Slot ${slot.slotIndex}`}
                      className="text-[11px] text-[var(--muted)] hover:text-rose-400 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label
                    htmlFor={`team-slot-${slot.slotIndex}-t1`}
                    className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] block"
                  >
                    Type 1
                  </label>
                  <select
                    id={`team-slot-${slot.slotIndex}-t1`}
                    value={slot.type1 ?? ''}
                    onChange={(e) => handleType1Change(slot.slotIndex, e.target.value)}
                    className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
                  >
                    <option value="">Empty</option>
                    {POKEMON_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`team-slot-${slot.slotIndex}-t2`}
                    className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] block"
                  >
                    Type 2
                  </label>
                  <select
                    id={`team-slot-${slot.slotIndex}-t2`}
                    disabled={!slot.type1}
                    value={slot.type2 ?? ''}
                    onChange={(e) => handleType2Change(slot.slotIndex, e.target.value)}
                    className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] disabled:opacity-40"
                  >
                    <option value="">None</option>
                    {POKEMON_TYPES.map((t) => (
                      <option key={t} value={t} disabled={t === slot.type1}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty Team State */}
      {analysis.activeSlots.length === 0 ? (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-8 text-center space-y-2">
          <Layers className="w-7 h-7 text-[var(--muted)] mx-auto" />
          <p className="text-sm font-semibold text-[var(--text)]">
            No active team slots selected
          </p>
          <p className="text-xs text-[var(--muted)]">
            Select at least one Type 1 in Slots 1–6 above to generate the 18-type defensive matrix and weakness audit.
          </p>
        </div>
      ) : (
        <>
          {/* Worst Weaknesses & Most Exposed Slots Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Worst Team Weaknesses (Most Slots Hit ×2 / ×4)</span>
                </h3>
                <span className="text-xs font-mono text-[var(--muted)]">
                  {analysis.unresistedWeaknesses.length} unresisted
                </span>
              </div>

              {analysis.worstWeaknesses.length > 0 ? (
                <div className="space-y-2">
                  {analysis.worstWeaknesses.slice(0, 6).map((row) => {
                    const isUnresisted = row.resistCount === 0 && row.immuneCount === 0;
                    return (
                      <div
                        key={row.attackingType}
                        className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-md border font-bold ${TYPE_BADGE_COLORS[row.attackingType]}`}
                          >
                            {row.attackingType}
                          </span>
                          {isUnresisted && (
                            <span className="text-[11px] font-semibold text-rose-400">
                              Unresisted
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 font-mono tabular-nums">
                          <span className="text-rose-300 font-bold">
                            {row.totalWeakCount} weak
                            {row.weak4Count > 0 ? ` (${row.weak4Count} ×4)` : ''}
                          </span>
                          <span className="text-emerald-400">
                            {row.resistCount + row.immuneCount} resist/imm
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Zero attacking types hit any active slot for ×2 or ×4.</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Most Exposed Team Slots
                </h3>
                <span className="text-xs font-mono text-[var(--muted)]">
                  {analysis.activeSlots.length}/6 active
                </span>
              </div>

              <div className="space-y-2">
                {analysis.slotExposure.map((slot) => (
                  <div
                    key={slot.slotIndex}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <span className="font-bold text-[var(--text)] block">
                        Slot {slot.slotIndex}: {slot.type1}
                        {slot.type2 ? ` / ${slot.type2}` : ''}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--muted)]">
                        {slot.resistOrImmuneCount} resist or immune
                      </span>
                    </div>

                    <div className="text-right font-mono tabular-nums">
                      <span className="font-bold text-rose-300 block">
                        {slot.totalWeakCount} weak
                      </span>
                      {slot.weak4Count > 0 && (
                        <span className="text-[11px] text-rose-400">
                          {slot.weak4Count} double (×4)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Complete 18-Type Defensive Matrix */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Defensive Matchup Matrix (All 18 Attacking Types)
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-separate border-spacing-y-1.5 min-w-[640px]">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-[var(--muted)] text-left">
                    <th className="py-1.5 pr-3 font-semibold">Attacking</th>
                    {analysis.activeSlots.map((slot) => (
                      <th key={slot.slotIndex} className="py-1.5 px-1.5 text-center font-semibold">
                        <div>Slot {slot.slotIndex}</div>
                        <div className="text-[10px] font-normal text-[var(--text-soft)]">
                          {slot.type1}
                          {slot.type2 ? `/${slot.type2.slice(0, 3)}` : ''}
                        </div>
                      </th>
                    ))}
                    <th className="py-1.5 px-2 text-center font-semibold text-rose-400">Weak</th>
                    <th className="py-1.5 px-2 text-center font-semibold text-emerald-400">Resist</th>
                    <th className="py-1.5 px-2 text-center font-semibold text-[var(--primary-light)]">Imm</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.matrix.map((row) => (
                    <tr key={row.attackingType}>
                      <td className="pr-3 py-1">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md border font-semibold ${TYPE_BADGE_COLORS[row.attackingType]}`}
                        >
                          {row.attackingType}
                        </span>
                      </td>

                      {row.slotMultipliers.map((cell) => (
                        <td key={cell.slotIndex} className="px-1 py-1 text-center">
                          <span
                            className={`inline-block min-w-[44px] py-1 px-1.5 rounded-lg border font-mono tabular-nums ${getMultiplierCellClass(cell.multiplier)}`}
                          >
                            {formatMultiplier(cell.multiplier)}
                          </span>
                        </td>
                      ))}

                      <td className="px-2 py-1 text-center font-mono font-bold tabular-nums text-rose-300">
                        {row.totalWeakCount}
                      </td>
                      <td className="px-2 py-1 text-center font-mono font-bold tabular-nums text-emerald-400">
                        {row.resistCount}
                      </td>
                      <td className="px-2 py-1 text-center font-mono font-bold tabular-nums text-[var(--primary-light)]">
                        {row.immuneCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
