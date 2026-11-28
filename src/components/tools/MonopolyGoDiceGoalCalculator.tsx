/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Target, Calendar, CheckCircle2, RotateCcw } from 'lucide-react';

export default function MonopolyGoDiceGoalCalculator() {
  const [diceOnHand, setDiceOnHand] = useState<number>(500);
  const [diceGoal, setDiceGoal] = useState<number>(2000);
  const [dicePerDay, setDicePerDay] = useState<number>(300);

  const calculation = useMemo(() => {
    const onHand = Math.max(0, Number.isFinite(diceOnHand) ? diceOnHand : 0);
    const goal = Math.max(0, Number.isFinite(diceGoal) ? diceGoal : 0);
    const earnedPerDay = Math.max(0, Number.isFinite(dicePerDay) ? dicePerDay : 0);

    const shortfall = Math.max(goal - onHand, 0);
    const goalAlreadyMet = shortfall === 0;
    const daysToGoal = goalAlreadyMet
      ? 0
      : earnedPerDay > 0
      ? Math.ceil(shortfall / earnedPerDay)
      : null;

    let targetDateFormatted: string | null = null;
    if (daysToGoal !== null) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + daysToGoal);
      targetDateFormatted = targetDate.toLocaleDateString(undefined, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }

    const progressPercent = goal > 0 ? Math.min(100, Math.round((onHand / goal) * 100)) : 100;

    return {
      onHand,
      goal,
      earnedPerDay,
      shortfall,
      goalAlreadyMet,
      daysToGoal,
      targetDateFormatted,
      progressPercent
    };
  }, [diceOnHand, diceGoal, dicePerDay]);

  return (
    <div className="space-y-6">
      {/* Reset Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--bg)] p-3.5 rounded-xl border border-[var(--border)] text-xs">
        <span className="text-[var(--text-soft)] font-medium">
          Enter your current dice, goal, and daily dice earned — all figures come from your inputs.
        </span>
        <button
          type="button"
          onClick={() => {
            setDiceOnHand(500);
            setDiceGoal(2000);
            setDicePerDay(300);
          }}
          className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--muted)] hover:text-[var(--text)] text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* User Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="mogo-dice-on-hand"
            className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
          >
            Dice on Hand
          </label>
          <input
            id="mogo-dice-on-hand"
            aria-label="Dice on hand"
            type="number"
            min="0"
            step="1"
            value={diceOnHand}
            onChange={(e) => setDiceOnHand(Math.max(0, parseInt(e.target.value, 10) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xl font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Current dice saved on your account
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="mogo-dice-goal"
            className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
          >
            Dice Goal
          </label>
          <input
            id="mogo-dice-goal"
            aria-label="Dice goal"
            type="number"
            min="0"
            step="1"
            value={diceGoal}
            onChange={(e) => setDiceGoal(Math.max(0, parseInt(e.target.value, 10) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xl font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Target dice amount you want to reach
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="mogo-dice-per-day"
            className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
          >
            Dice Earned Per Day
          </label>
          <input
            id="mogo-dice-per-day"
            aria-label="Dice earned per day"
            type="number"
            min="0"
            step="1"
            value={dicePerDay}
            onChange={(e) => setDicePerDay(Math.max(0, parseInt(e.target.value, 10) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xl font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Average dice gained each day
          </span>
        </div>
      </div>

      {/* Goal Already Met Status Banner */}
      {calculation.goalAlreadyMet && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-xl p-4 flex items-center gap-3 text-emerald-300">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          <div className="text-sm font-bold">
            Goal already met — you have {calculation.onHand.toLocaleString()} dice (shortfall: 0, days: 0).
          </div>
        </div>
      )}

      {/* Result Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-400 block">
            Dice Shortfall
          </span>
          <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {calculation.shortfall.toLocaleString()}
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            {calculation.goalAlreadyMet ? 'Goal already met' : 'Additional dice needed'}
          </p>
        </div>

        <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--primary-light)] flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" />
            Days to Goal
          </span>
          <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {calculation.daysToGoal === null
              ? '—'
              : `${calculation.daysToGoal.toLocaleString()} ${calculation.daysToGoal === 1 ? 'day' : 'days'}`}
          </div>
          <p className="text-[11px] text-[var(--text-soft)]">
            {calculation.goalAlreadyMet
              ? 'Goal already met'
              : calculation.daysToGoal === null
              ? 'Enter dice earned per day > 0'
              : `At ${calculation.earnedPerDay.toLocaleString()} dice/day`}
          </p>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            Estimated Date Reached
          </span>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-[var(--text)] pt-1">
            {calculation.goalAlreadyMet
              ? 'Today (Goal met)'
              : calculation.targetDateFormatted || '—'}
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Based on {calculation.daysToGoal ?? '—'} calendar {calculation.daysToGoal === 1 ? 'day' : 'days'} from today
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--text-soft)]">Progress Toward Goal</span>
          <span className="font-mono font-bold text-[var(--text)] tabular-nums">
            {calculation.onHand.toLocaleString()} / {calculation.goal.toLocaleString()} ({calculation.progressPercent}%)
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full overflow-hidden bg-[var(--surface)] border border-[var(--border)]">
          <div
            style={{ width: `${calculation.progressPercent}%` }}
            className="h-full bg-[var(--primary)] transition-all duration-200"
          />
        </div>
      </div>
    </div>
  );
}
