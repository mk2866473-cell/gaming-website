/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  OSRS_SLAYER_MASTERS,
  OsrsSlayerMasterId,
  calculateOsrsSlayerPoints
} from '../../data/osrsSlayerData';

export default function OsrsSlayerPointsCalculator() {
  const [masterId, setMasterId] = useState<OsrsSlayerMasterId>('duradel');
  const [eliteKourendDiary, setEliteKourendDiary] = useState<boolean>(false);
  const [eliteWesternDiary, setEliteWesternDiary] = useState<boolean>(false);
  const [currentStreakRaw, setCurrentStreakRaw] = useState<string>('0');
  const [upcomingTasksRaw, setUpcomingTasksRaw] = useState<string>('15');
  const [targetPointsRaw, setTargetPointsRaw] = useState<string>('300');

  const parsedStreak =
    currentStreakRaw.trim() === '' ? 0 : Number(currentStreakRaw);
  const parsedUpcoming =
    upcomingTasksRaw.trim() === '' ? 10 : Number(upcomingTasksRaw);
  const parsedTarget =
    targetPointsRaw.trim() === '' ? 0 : Number(targetPointsRaw);

  const result = useMemo(
    () =>
      calculateOsrsSlayerPoints({
        masterId,
        eliteKourendDiary,
        eliteWesternDiary,
        currentStreak: Number.isFinite(parsedStreak) ? parsedStreak : 0,
        upcomingTasks: Number.isFinite(parsedUpcoming) ? parsedUpcoming : 10,
        targetPoints: Number.isFinite(parsedTarget) ? parsedTarget : 0
      }),
    [
      masterId,
      eliteKourendDiary,
      eliteWesternDiary,
      parsedStreak,
      parsedUpcoming,
      parsedTarget
    ]
  );

  const handleReset = () => {
    setMasterId('duradel');
    setEliteKourendDiary(false);
    setEliteWesternDiary(false);
    setCurrentStreakRaw('0');
    setUpcomingTasksRaw('15');
    setTargetPointsRaw('300');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Slayer Points &amp; Milestone Streak Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Project Slayer points task-by-task across 10th, 50th, 100th, 250th, and 1000th
            streak milestones, and find tasks needed to reach your point goal.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-slayer-master"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Slayer Master
            </label>
            <select
              id="osrs-slayer-master"
              value={masterId}
              onChange={(e) => setMasterId(e.target.value as OsrsSlayerMasterId)}
              className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_SLAYER_MASTERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.basePoints} base pts
                  {m.diaryNote ? ` · ${m.diaryNote}` : ''})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-slayer-streak"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Current Streak (Completed Tasks)
            </label>
            <input
              id="osrs-slayer-streak"
              type="number"
              min={0}
              max={1000000}
              step={1}
              value={currentStreakRaw}
              onChange={(e) => setCurrentStreakRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
            <p className="text-[10px] text-[var(--muted)]">
              0 = fresh streak (next task is #1; tasks 1–4 pay 0 pts).
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-slayer-upcoming"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Upcoming Tasks to Project (N)
            </label>
            <input
              id="osrs-slayer-upcoming"
              type="number"
              min={1}
              max={1000}
              step={1}
              value={upcomingTasksRaw}
              onChange={(e) => setUpcomingTasksRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
            <p className="text-[10px] text-[var(--muted)]">Up to 1,000 tasks.</p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-slayer-target"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Target Points
            </label>
            <input
              id="osrs-slayer-target"
              type="number"
              min={0}
              max={10000000}
              step={1}
              value={targetPointsRaw}
              onChange={(e) => setTargetPointsRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>
        </div>

        {/* Diary Checkboxes */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row gap-4">
          <label className="inline-flex items-center gap-2.5 text-xs text-[var(--text-soft)] cursor-pointer">
            <input
              type="checkbox"
              checked={eliteKourendDiary}
              onChange={(e) => setEliteKourendDiary(e.target.checked)}
              className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
            />
            <span>
              Elite Kourend &amp; Kebos Diary{' '}
              <span className="text-[var(--muted)]">(Konar: 18 → 20 base pts)</span>
            </span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-xs text-[var(--text-soft)] cursor-pointer">
            <input
              type="checkbox"
              checked={eliteWesternDiary}
              onChange={(e) => setEliteWesternDiary(e.target.checked)}
              className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
            />
            <span>
              Elite Western Provinces Diary{' '}
              <span className="text-[var(--muted)]">(Nieve / Steve: 12 → 15 base pts)</span>
            </span>
          </label>
        </div>
      </div>

      {/* Zero-Point Master Edge-Case Notice */}
      {!result.targetReachable && (
        <div className="bg-[rgba(245,158,11,0.12)] border border-amber-500/40 rounded-xl p-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-amber-300">
              Target Cannot Be Reached With {result.master.name}
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {result.master.name} always pays 0 Slayer points per task (including 10th, 50th,
              100th, 250th, and 1000th milestones). Select a point-paying Slayer master to
              reach {result.targetPoints.toLocaleString()} points.
            </p>
          </div>
        </div>
      )}

      {/* Primary Outputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Effective Base Points / Task
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {result.effectiveBasePoints} pts
          </div>
          <div className="text-[11px] text-[var(--muted)]">{result.master.name}</div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Points (Next {result.upcomingTasks}{' '}
            {result.upcomingTasks === 1 ? 'Task' : 'Tasks'})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.totalPointsProjected.toLocaleString()} pts
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Streak #{result.currentStreak + 1} → #
            {(result.currentStreak + result.upcomingTasks).toLocaleString()}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Tasks Needed for {result.targetPoints.toLocaleString()} Points
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.targetReachable && result.tasksToTarget !== null
              ? `${result.tasksToTarget.toLocaleString()} ${
                  result.tasksToTarget === 1 ? 'task' : 'tasks'
                }`
              : 'Unreachable'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.targetReachable &&
            result.targetEndStreakTask !== null &&
            result.targetPointsAchieved !== null
              ? `Ends at task #${result.targetEndStreakTask.toLocaleString()} (${result.targetPointsAchieved.toLocaleString()} pts)`
              : 'Master pays 0 points'}
          </div>
        </div>
      </div>

      {/* Task-by-Task Breakdown Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-[var(--text)]">
            Task-by-Task Breakdown (Next {result.upcomingTasks} Tasks)
          </h3>
          <p className="text-xs text-[var(--muted)]">
            Tasks 1–4 of a streak pay 0 points. From task 5+, the largest applicable
            milestone applies: 10th ×5, 50th ×15, 100th ×25, 250th ×35, 1000th ×50.
          </p>
        </div>

        <div className="max-h-80 overflow-y-auto border border-[var(--border)] rounded-xl">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[var(--surface)] text-[var(--muted)] sticky top-0">
              <tr>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                  Streak Task #
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Base Pts
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Multiplier
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Points Earned
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Cumulative
                </th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => {
                const isMilestone = row.multiplier > 1;
                return (
                  <tr
                    key={row.streakTaskNumber}
                    className={`border-b border-[var(--border)]/60 last:border-b-0 ${
                      isMilestone
                        ? 'bg-[rgba(139,92,246,0.14)] text-[var(--text)]'
                        : 'text-[var(--text-soft)]'
                    }`}
                  >
                    <td className="px-3 py-2 font-semibold">
                      #{row.streakTaskNumber.toLocaleString()}
                      {row.milestoneLabel ? (
                        <span className="ml-2 text-[10px] text-[var(--accent)] font-sans">
                          {row.milestoneLabel}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-right">{row.basePoints}</td>
                    <td className="px-3 py-2 text-right">×{row.multiplier}</td>
                    <td className="px-3 py-2 text-right font-bold">
                      {row.pointsEarned.toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-right text-[var(--primary-light)]">
                      {row.cumulativePoints.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rules Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Points &amp; Streak Scope Only:</strong>{' '}
          Uses verified base points (Turael/Spria 0, Mazchna 6, Vannaka 8, Chaeldar 10, Nieve/Steve
          12/15, Duradel 15, Konar 18/20, Krystilia 25) and streak milestone rules. No task
          weights, monster lists, or Slayer XP rates are embedded.
        </p>
      </div>
    </div>
  );
}
