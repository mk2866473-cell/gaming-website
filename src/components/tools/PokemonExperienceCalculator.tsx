/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Clock, RotateCcw } from 'lucide-react';
import {
  EXP_GROWTH_GROUPS,
  ExpGrowthGroup,
  calculateExperiencePlan
} from '../../data/pokemonExperienceData';

export default function PokemonExperienceCalculator() {
  const [groupId, setGroupId] = useState<ExpGrowthGroup>('medium-slow');
  const [currentLevel, setCurrentLevel] = useState<number>(50);
  const [targetLevel, setTargetLevel] = useState<number>(100);

  const result = useMemo(
    () => calculateExperiencePlan(groupId, currentLevel, targetLevel),
    [groupId, currentLevel, targetLevel]
  );

  const handleCurrentLevelChange = (rawValue: number) => {
    const nextCurrent = Math.min(99, Math.max(1, Math.floor(rawValue || 1)));
    setCurrentLevel(nextCurrent);
    if (targetLevel <= nextCurrent) {
      setTargetLevel(Math.min(100, nextCurrent + 1));
    }
  };

  const handleTargetLevelChange = (rawValue: number) => {
    const nextTarget = Math.min(100, Math.max(currentLevel + 1, Math.floor(rawValue || currentLevel + 1)));
    setTargetLevel(nextTarget);
  };

  const handleReset = () => {
    setGroupId('medium-slow');
    setCurrentLevel(50);
    setTargetLevel(100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            All 6 Pokémon EXP Growth Curves (Level 1–100)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Compute exact experience needed between levels using the official mainline integer-floored polynomial formulas.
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

      {/* Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6 space-y-1.5">
            <label
              htmlFor="exp-growth-group"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              EXP Growth Group
            </label>
            <select
              id="exp-growth-group"
              value={groupId}
              onChange={(e) => setGroupId(e.target.value as ExpGrowthGroup)}
              className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)]"
            >
              {EXP_GROWTH_GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.level100Total.toLocaleString()} EXP at Lv 100)
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="exp-current-level"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Current Level (1–99)
            </label>
            <input
              id="exp-current-level"
              type="number"
              min={1}
              max={99}
              value={currentLevel}
              onChange={(e) => handleCurrentLevelChange(Number(e.target.value))}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="exp-target-level"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Target Level ({currentLevel + 1}–100)
              </label>
              <div className="flex gap-1">
                {[50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={preset <= currentLevel}
                    onClick={() => handleTargetLevelChange(preset)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-colors ${
                      preset <= currentLevel
                        ? 'opacity-35 cursor-not-allowed bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
                        : targetLevel === preset
                          ? 'bg-[var(--primary)] border-[var(--primary)] text-white cursor-pointer'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer'
                    }`}
                  >
                    Lv{preset}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="exp-target-level"
              type="number"
              min={currentLevel + 1}
              max={100}
              value={targetLevel}
              onChange={(e) => handleTargetLevelChange(Number(e.target.value))}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-3 border-t border-[var(--border)]">
          {EXP_GROWTH_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroupId(g.id)}
              className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                g.id === groupId
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              <div className="text-xs font-bold truncate">{g.name}</div>
              <div className="text-[10px] font-mono tabular-nums opacity-85">
                {(g.level100Total / 1000).toFixed(g.level100Total % 1000 === 0 ? 0 : 2)}k
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--primary)]/40 rounded-2xl p-4 space-y-1">
          <span className="text-xs font-medium text-[var(--muted)] block">
            EXP Needed (Lv {result.currentLevel} → {result.targetLevel})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.expNeeded.toLocaleString()}
          </div>
          <span className="text-xs text-[var(--muted)] block">
            Across {result.levelsGained} {result.levelsGained === 1 ? 'level' : 'levels'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
          <span className="text-xs font-medium text-[var(--muted)] block">
            Total EXP at Lv {result.currentLevel}
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.expAtCurrent.toLocaleString()}
          </div>
          <span className="text-xs text-[var(--muted)] block">
            {result.group.name} group
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
          <span className="text-xs font-medium text-[var(--muted)] block">
            Total EXP at Lv {result.targetLevel}
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {result.expAtTarget.toLocaleString()}
          </div>
          <span className="text-xs text-[var(--muted)] block">
            {result.progressPercentToTarget.toFixed(1)}% already earned
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
          <span className="text-xs font-medium text-[var(--muted)] block">
            Avg EXP / Level
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {Math.round(result.averagePerLevel).toLocaleString()}
          </div>
          <span className="text-xs font-mono text-[var(--muted)] block truncate">
            {result.group.formulaLabel}
          </span>
        </div>
      </div>

      {/* All 6 Growth Groups Comparison */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[var(--primary-light)]" />
            <span>
              Comparison Across All 6 Growth Groups (Lv {result.currentLevel} → Lv {result.targetLevel})
            </span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-separate border-spacing-y-1.5 min-w-[540px]">
            <thead>
              <tr className="text-[11px] text-[var(--muted)] text-left">
                <th className="py-1.5 pr-3 font-semibold">Growth Group</th>
                <th className="py-1.5 px-2 text-right font-semibold">Lv {result.currentLevel} EXP</th>
                <th className="py-1.5 px-2 text-right font-semibold">Lv {result.targetLevel} EXP</th>
                <th className="py-1.5 px-2 text-right font-semibold">EXP Needed</th>
                <th className="py-1.5 pl-2 text-right font-semibold">Lv 100 Cap</th>
              </tr>
            </thead>
            <tbody>
              {result.allGroupsComparison.map((row) => {
                const isSelected = row.group === result.group.id;
                return (
                  <tr
                    key={row.group}
                    onClick={() => setGroupId(row.group)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--primary)]/15 text-[var(--text)]'
                        : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)]'
                    }`}
                  >
                    <td className="py-2.5 pl-3 pr-3 rounded-l-lg font-semibold">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {row.expAtCurrent.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {row.expAtTarget.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums text-[var(--primary-light)]">
                      {row.expNeeded.toLocaleString()}
                    </td>
                    <td className="py-2.5 pl-2 pr-3 rounded-r-lg text-right font-mono tabular-nums">
                      {row.level100Total.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
