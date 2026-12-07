/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Percent, RotateCcw, Target, TrendingUp } from 'lucide-react';
import {
  MatchResultCode,
  calculateWinRateStats,
} from '../../data/eafcComparisonAndWinRateData';

const DEFAULT_FORM: MatchResultCode[] = ['W', 'W', 'D', 'L', 'W'];

export default function EafcWinRateCalculator() {
  const [wins, setWins] = useState<number>(88);
  const [draws, setDraws] = useState<number>(21);
  const [losses, setLosses] = useState<number>(41);
  const [targetWinRatePct, setTargetWinRatePct] = useState<number>(65);
  const [formResults, setFormResults] = useState<MatchResultCode[]>(DEFAULT_FORM);
  const [gamesRemaining, setGamesRemaining] = useState<number>(10);

  const stats = useMemo(
    () =>
      calculateWinRateStats({
        wins,
        draws,
        losses,
        targetWinRatePct,
        formResults,
        gamesRemaining,
      }),
    [wins, draws, losses, targetWinRatePct, formResults, gamesRemaining]
  );

  const setFormSlot = (idx: number, val: MatchResultCode) => {
    setFormResults((prev) => prev.map((item, i) => (i === idx ? val : item)));
  };

  const handleReset = () => {
    setWins(88);
    setDraws(21);
    setLosses(41);
    setTargetWinRatePct(65);
    setFormResults(DEFAULT_FORM);
    setGamesRemaining(10);
  };

  const handleClearZero = () => {
    setWins(0);
    setDraws(0);
    setLosses(0);
    setTargetWinRatePct(50);
    setGamesRemaining(0);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Percent className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              EA FC Win Rate &amp; Form Calculator
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Calculate Win Rate %, Points Per Game (3 / 1 / 0), consecutive wins needed for a target win rate, 5-match form points, and a remaining-games points projection.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClearZero}
            className="px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] transition-colors cursor-pointer"
          >
            Zero Record
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Sample
          </button>
        </div>
      </div>

      {/* Match Record Inputs (W / D / L) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1.5">
              Wins (3 pts each)
            </label>
            <input
              type="number"
              min={0}
              value={wins}
              onChange={(e) => setWins(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
              className="w-full bg-[var(--surface)] border border-emerald-500/30 rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-amber-400 block mb-1.5">
              Draws (1 pt each)
            </label>
            <input
              type="number"
              min={0}
              value={draws}
              onChange={(e) => setDraws(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
              className="w-full bg-[var(--surface)] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-rose-400 block mb-1.5">
              Losses (0 pts each)
            </label>
            <input
              type="number"
              min={0}
              value={losses}
              onChange={(e) => setLosses(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
              className="w-full bg-[var(--surface)] border border-rose-500/30 rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-rose-400"
            />
          </div>
        </div>

        {/* Core KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-violet-500/10 border border-violet-500/40 rounded-xl p-4">
            <span className="text-[10px] uppercase font-bold text-violet-300 block">
              Win Rate
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-violet-300 tabular-nums mt-1 block">
              {stats.winRatePct.toFixed(1)}%
            </span>
            <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5 tabular-nums">
              {stats.wins} ÷ {stats.totalGames} games
            </span>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-xl p-4">
            <span className="text-[10px] uppercase font-bold text-emerald-300 block">
              Points Per Game
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 tabular-nums mt-1 block">
              {stats.pointsPerGame.toFixed(2)}
            </span>
            <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5">
              3 / 1 / 0 scoring
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
              Total Points
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums mt-1 block">
              {stats.totalPoints.toLocaleString()}
            </span>
            <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5 tabular-nums">
              (3 × {stats.wins}) + {stats.draws}
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
              Total Games
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums mt-1 block">
              {stats.totalGames.toLocaleString()}
            </span>
            <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5 tabular-nums">
              {stats.drawRatePct.toFixed(1)}% D · {stats.lossRatePct.toFixed(1)}% L
            </span>
          </div>
        </div>
      </div>

      {/* Target Win Rate Module & Last 5 Form Module */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Target Win Rate */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-violet-400" />
              <h3 className="text-sm font-bold text-[var(--text)]">
                Target Win-Rate Streak Needed
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)]">
              Current: {stats.winRatePct.toFixed(1)}%
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[140px]">
              <label className="text-[11px] font-bold uppercase text-[var(--muted)] block mb-1">
                Target Win Rate (%)
              </label>
              <input
                type="number"
                min={0}
                max={99.9}
                step={0.5}
                value={targetWinRatePct}
                onChange={(e) =>
                  setTargetWinRatePct(
                    Math.max(0, Math.min(100, Number(e.target.value) || 0))
                  )
                }
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="flex gap-1.5 pt-4">
              {[50, 60, 65, 75].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setTargetWinRatePct(pct)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                    targetWinRatePct === pct
                      ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
                Wins in a Row Needed
              </span>
              <span className="text-xs text-[var(--text-soft)]">
                {stats.alreadyAtTarget
                  ? `Already at or above ${stats.targetWinRatePct}%`
                  : stats.winsInARowNeeded === null
                  ? '100% win rate cannot be reached once draws or losses are recorded'
                  : `To climb from ${stats.wins}/${stats.totalGames} to ${stats.targetWinRatePct}%`}
              </span>
            </div>

            <span
              className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums shrink-0 ${
                stats.alreadyAtTarget
                  ? 'text-emerald-400'
                  : stats.winsInARowNeeded === null
                  ? 'text-rose-400'
                  : 'text-violet-300'
              }`}
            >
              {stats.winsInARowNeeded === null ? '—' : stats.winsInARowNeeded}
            </span>
          </div>
        </div>

        {/* Last 5 Form Module */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Last 5 Matches Form
            </h3>
            <span className="text-xs font-mono font-bold text-violet-300">
              {stats.form.formString}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {formResults.map((res, idx) => (
              <div
                key={idx}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-2 space-y-1.5 text-center"
              >
                <span className="text-[10px] font-mono text-[var(--muted)] block">
                  M{idx + 1}
                </span>
                <div className="flex flex-col gap-1">
                  {(['W', 'D', 'L'] as const).map((code) => {
                    const active = res === code;
                    const activeClass =
                      code === 'W'
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                        : code === 'D'
                        ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                        : 'bg-rose-500/25 border-rose-400 text-rose-200';
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setFormSlot(idx, code)}
                        className={`py-1 rounded-md border text-[11px] font-mono font-bold cursor-pointer transition-colors ${
                          active
                            ? activeClass
                            : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {code}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
                Form Points (3W / 1D / 0L)
              </span>
              <span className="text-xs font-mono text-[var(--text-soft)]">
                {stats.form.formWins}W - {stats.form.formDraws}D - {stats.form.formLosses}L
              </span>
            </div>
            <span className="text-2xl font-extrabold font-mono text-emerald-400 tabular-nums">
              {stats.form.formPoints} <span className="text-xs text-[var(--muted)]">/ {stats.form.maxFormPoints} pts</span>
            </span>
          </div>
        </div>
      </div>

      {/* Points Projection Module (Explicitly Labelled a Projection) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Remaining Games Points Projection
            </h3>
            <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
              Projection Only
            </span>
          </div>
          <span className="text-xs text-[var(--muted)]">
            Assumes your current {stats.pointsPerGame.toFixed(2)} PPG pace holds
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <label className="text-[11px] font-bold uppercase text-[var(--muted)] block mb-1">
              Games Remaining (User Input)
            </label>
            <input
              type="number"
              min={0}
              value={gamesRemaining}
              onChange={(e) =>
                setGamesRemaining(Math.max(0, Math.floor(Number(e.target.value) || 0)))
              }
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
              Projected Points Added
            </span>
            <span className="text-xl font-extrabold font-mono text-violet-300 tabular-nums mt-0.5 block">
              +{stats.projection.projectedAddedPoints.toFixed(1)} pts
            </span>
            <span className="text-[11px] font-mono text-[var(--muted)]">
              {stats.pointsPerGame.toFixed(2)} PPG × {stats.projection.gamesRemaining} games
            </span>
          </div>

          <div className="bg-violet-500/10 border border-violet-500/40 rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-violet-300 block">
              Projected Total Points ({stats.projection.projectedTotalGames} Games)
            </span>
            <span className="text-xl font-extrabold font-mono text-emerald-400 tabular-nums mt-0.5 block">
              {stats.projection.projectedTotalPoints.toFixed(1)} pts
            </span>
            <span className="text-[11px] font-mono text-[var(--muted)]">
              {stats.totalPoints} current + {stats.projection.projectedAddedPoints.toFixed(1)} projected
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
