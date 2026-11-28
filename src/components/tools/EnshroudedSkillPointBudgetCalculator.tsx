/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Flame, RotateCcw, Sparkles, Info } from 'lucide-react';

export const ENSHROUDED_MIN_LEVEL = 1;
export const ENSHROUDED_MAX_LEVEL = 50;
export const ENSHROUDED_MAX_SHROUD_ROOTS = 60;
export const ENSHROUDED_MAX_ELIXIR_WELLS = 18;

export const ENSHROUDED_MAX_LEVEL_POINTS = 2 * (ENSHROUDED_MAX_LEVEL - 1); // 98
export const ENSHROUDED_MAX_ROOT_POINTS = 1 * ENSHROUDED_MAX_SHROUD_ROOTS; // 60
export const ENSHROUDED_MAX_WELL_POINTS = 3 * ENSHROUDED_MAX_ELIXIR_WELLS; // 54
export const ENSHROUDED_TOTAL_SKILL_CAP =
  ENSHROUDED_MAX_LEVEL_POINTS + ENSHROUDED_MAX_ROOT_POINTS + ENSHROUDED_MAX_WELL_POINTS; // 212

export interface EnshroudedSkillBudgetInput {
  level: number;
  shroudRoots: number;
  elixirWells: number;
  pointsSpent: number;
}

export interface EnshroudedSkillBudgetResult {
  level: number;
  shroudRoots: number;
  elixirWells: number;
  pointsSpent: number;
  levelPoints: number;
  shroudRootPoints: number;
  elixirWellPoints: number;
  pointsEarned: number;
  pointsUnspent: number;
  pointsStillEarnable: number;
  respecCostRunes: number;
  remainingFromLevels: number;
  remainingFromRoots: number;
  remainingFromWells: number;
  isOverSpent: boolean;
}

export function calculateEnshroudedSkillBudget(
  input: EnshroudedSkillBudgetInput
): EnshroudedSkillBudgetResult {
  const level = Math.max(
    ENSHROUDED_MIN_LEVEL,
    Math.min(ENSHROUDED_MAX_LEVEL, Math.round(Number.isFinite(input.level) ? input.level : 1))
  );
  const shroudRoots = Math.max(
    0,
    Math.min(ENSHROUDED_MAX_SHROUD_ROOTS, Math.round(Number.isFinite(input.shroudRoots) ? input.shroudRoots : 0))
  );
  const elixirWells = Math.max(
    0,
    Math.min(ENSHROUDED_MAX_ELIXIR_WELLS, Math.round(Number.isFinite(input.elixirWells) ? input.elixirWells : 0))
  );
  const pointsSpent = Math.max(
    0,
    Math.round(Number.isFinite(input.pointsSpent) ? input.pointsSpent : 0)
  );

  const levelPoints = 2 * (level - 1);
  const shroudRootPoints = 1 * shroudRoots;
  const elixirWellPoints = 3 * elixirWells;
  const pointsEarned = levelPoints + shroudRootPoints + elixirWellPoints;
  const pointsUnspent = pointsEarned - pointsSpent;
  const pointsStillEarnable = ENSHROUDED_TOTAL_SKILL_CAP - pointsEarned;
  const respecCostRunes = 1 * pointsSpent;

  return {
    level,
    shroudRoots,
    elixirWells,
    pointsSpent,
    levelPoints,
    shroudRootPoints,
    elixirWellPoints,
    pointsEarned,
    pointsUnspent,
    pointsStillEarnable,
    respecCostRunes,
    remainingFromLevels: ENSHROUDED_MAX_LEVEL_POINTS - levelPoints,
    remainingFromRoots: ENSHROUDED_MAX_ROOT_POINTS - shroudRootPoints,
    remainingFromWells: ENSHROUDED_MAX_WELL_POINTS - elixirWellPoints,
    isOverSpent: pointsSpent > pointsEarned
  };
}

export default function EnshroudedSkillPointBudgetCalculator() {
  const [level, setLevel] = useState<number>(30);
  const [shroudRoots, setShroudRoots] = useState<number>(20);
  const [elixirWells, setElixirWells] = useState<number>(6);
  const [pointsSpent, setPointsSpent] = useState<number>(80);

  const result = useMemo(
    () =>
      calculateEnshroudedSkillBudget({
        level,
        shroudRoots,
        elixirWells,
        pointsSpent
      }),
    [level, shroudRoots, elixirWells, pointsSpent]
  );

  const handleReset = () => {
    setLevel(30);
    setShroudRoots(20);
    setElixirWells(6);
    setPointsSpent(80);
  };

  const handleMaxPreset = () => {
    setLevel(ENSHROUDED_MAX_LEVEL);
    setShroudRoots(ENSHROUDED_MAX_SHROUD_ROOTS);
    setElixirWells(ENSHROUDED_MAX_ELIXIR_WELLS);
    setPointsSpent(ENSHROUDED_TOTAL_SKILL_CAP);
  };

  return (
    <div className="space-y-6">
      {/* Scope & Flame Altar Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-xs">
        <div className="flex items-start gap-2 text-[var(--text-soft)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            Respecs happen at any <strong className="text-[var(--text)]">Flame Altar</strong> and cost <strong className="text-[var(--text)]">1 Rune per spent Skill Point</strong>. Total cap across Levels, Shroud Roots, and Elixir Wells is 212 points.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleMaxPreset}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium transition-colors cursor-pointer"
          >
            Max Cap (212)
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="enshrouded-level" className="text-xs font-semibold text-[var(--text-soft)] block">
            Character Level (1–50)
          </label>
          <input
            id="enshrouded-level"
            aria-label="Character level between 1 and 50"
            type="number"
            min={ENSHROUDED_MIN_LEVEL}
            max={ENSHROUDED_MAX_LEVEL}
            step={1}
            value={level}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              setLevel(Number.isNaN(parsed) ? 1 : Math.max(1, Math.min(50, parsed)));
            }}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            2 × (Level − 1) → max 98 pts
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="enshrouded-shroud-roots" className="text-xs font-semibold text-[var(--text-soft)] block">
            Shroud Roots Cleared (0–60)
          </label>
          <input
            id="enshrouded-shroud-roots"
            aria-label="Shroud Roots cleared between 0 and 60"
            type="number"
            min={0}
            max={ENSHROUDED_MAX_SHROUD_ROOTS}
            step={1}
            value={shroudRoots}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              setShroudRoots(Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(60, parsed)));
            }}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            1 pt each → max 60 pts
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="enshrouded-elixir-wells" className="text-xs font-semibold text-[var(--text-soft)] block">
            Elixir Wells Cleared (0–18)
          </label>
          <input
            id="enshrouded-elixir-wells"
            aria-label="Elixir Wells cleared between 0 and 18"
            type="number"
            min={0}
            max={ENSHROUDED_MAX_ELIXIR_WELLS}
            step={1}
            value={elixirWells}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              setElixirWells(Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(18, parsed)));
            }}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            3 pts each → max 54 pts
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="enshrouded-points-spent" className="text-xs font-semibold text-[var(--text-soft)] block">
            Skill Points Already Spent
          </label>
          <input
            id="enshrouded-points-spent"
            aria-label="Skill points already spent"
            type="number"
            min={0}
            max={ENSHROUDED_TOTAL_SKILL_CAP}
            step={1}
            value={pointsSpent}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              setPointsSpent(Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(212, parsed)));
            }}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            Used for unspent &amp; Flame Altar cost
          </span>
        </div>
      </div>

      {/* Primary Outputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--primary-light)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Points Earned
          </span>
          <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {result.pointsEarned}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
            Out of {ENSHROUDED_TOTAL_SKILL_CAP} cap
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--muted)] block">Points Unspent</span>
          <div
            className={`text-3xl font-extrabold font-mono tabular-nums ${
              result.isOverSpent ? 'text-rose-400' : 'text-[var(--text)]'
            }`}
          >
            {result.pointsUnspent}
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            {result.isOverSpent ? 'Spent exceeds earned points' : `${result.pointsEarned} earned − ${result.pointsSpent} spent`}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-cyan-500/40 rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-cyan-400 block">Points Still Earnable</span>
          <div className="text-3xl font-extrabold font-mono text-cyan-400 tabular-nums">
            {result.pointsStillEarnable}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
            {ENSHROUDED_TOTAL_SKILL_CAP} − {result.pointsEarned} earned
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Flame Altar Respec Cost
          </span>
          <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {result.respecCostRunes} <span className="text-base font-semibold text-[var(--text-soft)]">Runes</span>
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            1 Rune × {result.pointsSpent} spent (at Flame Altar)
          </span>
        </div>
      </div>

      {/* 3-Way Earned & Remaining Breakdown */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3.5 space-y-1 font-mono tabular-nums">
          <span className="text-[var(--muted)] block">Character Levels (Lv {result.level}/50)</span>
          <div className="text-base font-bold text-[var(--text)]">
            {result.levelPoints} / {ENSHROUDED_MAX_LEVEL_POINTS} pts
          </div>
          <span className="text-[11px] text-[var(--text-soft)] block">
            +{result.remainingFromLevels} pts left from leveling
          </span>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3.5 space-y-1 font-mono tabular-nums">
          <span className="text-[var(--muted)] block">Shroud Roots ({result.shroudRoots}/60)</span>
          <div className="text-base font-bold text-[var(--primary-light)]">
            {result.shroudRootPoints} / {ENSHROUDED_MAX_ROOT_POINTS} pts
          </div>
          <span className="text-[11px] text-[var(--text-soft)] block">
            +{result.remainingFromRoots} pts left from Shroud Roots
          </span>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3.5 space-y-1 font-mono tabular-nums">
          <span className="text-[var(--muted)] block">Elixir Wells ({result.elixirWells}/18)</span>
          <div className="text-base font-bold text-cyan-400">
            {result.elixirWellPoints} / {ENSHROUDED_MAX_WELL_POINTS} pts
          </div>
          <span className="text-[11px] text-[var(--text-soft)] block">
            +{result.remainingFromWells} pts left from Elixir Wells
          </span>
        </div>
      </div>
    </div>
  );
}
