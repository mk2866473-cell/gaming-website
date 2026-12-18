/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Info, RotateCcw } from 'lucide-react';
import {
  OSRS_MAX_LEVEL,
  OSRS_MAX_XP,
  OSRS_MIN_LEVEL,
  OSRS_SKILLS,
  OSRS_XP_ANCHORS,
  OSRS_XP_TABLE,
  OsrsSkillName,
  calculateOsrsSkillPlan,
  getOsrsXpForLevel
} from '../../data/osrsXpData';

function formatHoursBreakdown(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return '0h 00m';
  const totalMinutes = Math.round(hours * 60);
  const wholeHours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${wholeHours.toLocaleString()}h ${mins.toString().padStart(2, '0')}m`;
}

export default function OsrsSkillXpCalculator() {
  const [selectedSkill, setSelectedSkill] = useState<OsrsSkillName>('Attack');
  const [currentXpRaw, setCurrentXpRaw] = useState<string>('0');
  const [targetLevelRaw, setTargetLevelRaw] = useState<string>('99');
  const [xpPerActionRaw, setXpPerActionRaw] = useState<string>('');
  const [xpPerHourRaw, setXpPerHourRaw] = useState<string>('');
  const [showFullTable, setShowFullTable] = useState<boolean>(false);

  const parsedCurrentXpNum = currentXpRaw.trim() === '' ? 0 : Number(currentXpRaw);
  const parsedTargetLevelNum = targetLevelRaw.trim() === '' ? 99 : Number(targetLevelRaw);
  const parsedXpPerAction =
    xpPerActionRaw.trim() === '' ? null : Number(xpPerActionRaw);
  const parsedXpPerHour =
    xpPerHourRaw.trim() === '' ? null : Number(xpPerHourRaw);

  const xpOutOfRange =
    !Number.isFinite(parsedCurrentXpNum) ||
    parsedCurrentXpNum < 0 ||
    parsedCurrentXpNum > OSRS_MAX_XP;
  const targetOutOfRange =
    !Number.isFinite(parsedTargetLevelNum) ||
    parsedTargetLevelNum < OSRS_MIN_LEVEL ||
    parsedTargetLevelNum > OSRS_MAX_LEVEL;
  const invalidActionRate =
    parsedXpPerAction !== null &&
    (!Number.isFinite(parsedXpPerAction) || parsedXpPerAction <= 0);
  const invalidHourlyRate =
    parsedXpPerHour !== null &&
    (!Number.isFinite(parsedXpPerHour) || parsedXpPerHour <= 0);

  const plan = useMemo(
    () =>
      calculateOsrsSkillPlan({
        currentXp: Number.isFinite(parsedCurrentXpNum) ? parsedCurrentXpNum : 0,
        targetLevel: Number.isFinite(parsedTargetLevelNum) ? parsedTargetLevelNum : 99,
        xpPerAction:
          parsedXpPerAction !== null && Number.isFinite(parsedXpPerAction) && parsedXpPerAction > 0
            ? parsedXpPerAction
            : null,
        xpPerHour:
          parsedXpPerHour !== null && Number.isFinite(parsedXpPerHour) && parsedXpPerHour > 0
            ? parsedXpPerHour
            : null
      }),
    [parsedCurrentXpNum, parsedTargetLevelNum, parsedXpPerAction, parsedXpPerHour]
  );

  const handleCurrentLevelSelect = (rawLevel: number) => {
    const clampedLevel = Math.max(
      OSRS_MIN_LEVEL,
      Math.min(OSRS_MAX_LEVEL, Math.floor(rawLevel || OSRS_MIN_LEVEL))
    );
    setCurrentXpRaw(String(getOsrsXpForLevel(clampedLevel)));
  };

  const handleReset = () => {
    setSelectedSkill('Attack');
    setCurrentXpRaw('0');
    setTargetLevelRaw('99');
    setXpPerActionRaw('');
    setXpPerHourRaw('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Skill Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            {selectedSkill} XP &amp; Level Planner (All {OSRS_SKILLS.length} Skills)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Every Old School RuneScape skill uses the identical 1–99 XP curve up to 200,000,000 XP.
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

      {/* 24 Skills Picker */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="osrs-skill-select"
            className="text-xs font-semibold text-[var(--text-soft)]"
          >
            Select Skill ({OSRS_SKILLS.length} Skills)
          </label>
          <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
            Selected: <strong className="text-[var(--primary-light)]">{selectedSkill}</strong>
          </span>
        </div>

        <select
          id="osrs-skill-select"
          value={selectedSkill}
          onChange={(e) => setSelectedSkill(e.target.value as OsrsSkillName)}
          className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)] sm:hidden"
        >
          {OSRS_SKILLS.map((skill) => (
            <option key={skill} value={skill}>
              {skill}
            </option>
          ))}
        </select>

        <div className="hidden sm:grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-1.5">
          {OSRS_SKILLS.map((skill) => {
            const isActive = selectedSkill === skill;
            return (
              <button
                key={skill}
                type="button"
                onClick={() => setSelectedSkill(skill)}
                className={`px-2.5 py-2 rounded-lg text-xs font-semibold border truncate cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-sm'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      {/* Numeric Inputs (User-Entered Only for XP/Action & XP/Hr) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
          {/* Current XP */}
          <div className="space-y-1.5 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-current-xp"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Current XP (0–200,000,000)
              </label>
              <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                Level {plan.currentLevel}
              </span>
            </div>
            <input
              id="osrs-current-xp"
              type="number"
              min={0}
              max={OSRS_MAX_XP}
              step={1}
              value={currentXpRaw}
              onChange={(e) => setCurrentXpRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
            {xpOutOfRange && (
              <p className="text-[11px] text-amber-400">
                Clamped to valid OSRS range (0 – 200,000,000 XP).
              </p>
            )}
          </div>

          {/* Or Sync From Current Level */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-current-level"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Or Current Level (1–99)
            </label>
            <input
              id="osrs-current-level"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={plan.currentLevel}
              onChange={(e) => handleCurrentLevelSelect(Number(e.target.value))}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* Target Level */}
          <div className="space-y-1.5 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-target-level"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Target Level (1–99)
              </label>
              <div className="flex gap-1">
                {[50, 70, 80, 92, 99].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setTargetLevelRaw(String(lvl))}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                      plan.targetLevel === lvl
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="osrs-target-level"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={targetLevelRaw}
              onChange={(e) => setTargetLevelRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
            {targetOutOfRange && (
              <p className="text-[11px] text-amber-400">
                Clamped to valid OSRS levels (1 – 99).
              </p>
            )}
          </div>
        </div>

        {/* User-Entered Training Rates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]">
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-xp-per-action"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              XP per Action (User-Entered)
            </label>
            <input
              id="osrs-xp-per-action"
              type="number"
              min={0.1}
              step="any"
              placeholder="Enter your XP per action"
              value={xpPerActionRaw}
              onChange={(e) => setXpPerActionRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
            />
            {invalidActionRate && (
              <p className="text-[11px] text-amber-400">Enter a value greater than 0.</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-xp-per-hour"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              XP per Hour (User-Entered)
            </label>
            <input
              id="osrs-xp-per-hour"
              type="number"
              min={1}
              step="any"
              placeholder="Enter your XP/hr"
              value={xpPerHourRaw}
              onChange={(e) => setXpPerHourRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
            />
            {invalidHourlyRate && (
              <p className="text-[11px] text-amber-400">Enter a value greater than 0.</p>
            )}
          </div>
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Current Level ({selectedSkill})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {plan.currentLevel}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {plan.currentXp.toLocaleString()} XP
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            XP Remaining to Lv {plan.targetLevel}
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {plan.xpRemainingToTarget.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Target: {plan.targetXp.toLocaleString()} XP
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            {plan.currentLevel >= 99 ? 'Next Level (Max)' : `XP to Level ${plan.nextLevel}`}
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {plan.xpToNextLevel.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Level bar: {plan.levelProgressPct.toFixed(1)}%
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Actions Needed
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {plan.actionsNeededCeil !== null ? plan.actionsNeededCeil.toLocaleString() : '—'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {plan.actionsNeededExact !== null
              ? `Exact: ${plan.actionsNeededExact.toLocaleString(undefined, {
                  maximumFractionDigits: 2
                })}`
              : 'Enter XP/action above'}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 col-span-2 lg:col-span-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Hours to Target
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {plan.hoursToTarget !== null
              ? `${plan.hoursToTarget.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}h`
              : '—'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {plan.hoursToTarget !== null
              ? formatHoursBreakdown(plan.hoursToTarget)
              : 'Enter XP/hr above'}
          </div>
        </div>
      </div>

      {/* Progress toward Target Bar */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[var(--text)]">
            Progress Toward Level {plan.targetLevel} ({plan.targetXp.toLocaleString()} XP)
          </span>
          <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
            {plan.progressToTargetPct.toFixed(2)}%
          </span>
        </div>
        <div className="w-full h-2.5 bg-[var(--surface)] border border-[var(--border)] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] transition-all duration-200"
            style={{ width: `${plan.progressToTargetPct}%` }}
          />
        </div>
      </div>

      {/* Verified Level Anchors & Expandable 1–99 XP Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Verified OSRS Level Anchors &amp; 1–99 XP Table
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Exact cumulative XP thresholds (Level 92 = 6,517,253 is half of Level 99 = 13,034,431).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFullTable((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--primary-light)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>{showFullTable ? 'Hide Full 1–99 Table' : 'Show Full 1–99 Table'}</span>
            {showFullTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 font-mono tabular-nums">
          {OSRS_XP_ANCHORS.map((anchor) => (
            <button
              key={anchor.level}
              type="button"
              onClick={() => setTargetLevelRaw(String(anchor.level))}
              className={`text-left bg-[var(--surface)] border rounded-lg p-2.5 cursor-pointer transition-colors ${
                plan.targetLevel === anchor.level
                  ? 'border-[var(--primary)]'
                  : 'border-[var(--border)] hover:border-[var(--primary-light)]'
              }`}
            >
              <span className="text-[10px] text-[var(--muted)] block">
                Lv {anchor.level}
              </span>
              <span className="text-xs font-bold text-[var(--text)]">
                {anchor.xp.toLocaleString()}
              </span>
            </button>
          ))}
        </div>

        {showFullTable && (
          <div className="max-h-72 overflow-y-auto border border-[var(--border)] rounded-xl">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="bg-[var(--surface)] text-[var(--muted)] sticky top-0">
                <tr>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)]">Level</th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Total Cumulative XP
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    XP From Previous Level
                  </th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: OSRS_MAX_LEVEL }, (_, idx) => idx + 1).map((lvl) => {
                  const totalXp = OSRS_XP_TABLE[lvl];
                  const delta = lvl === 1 ? 0 : totalXp - OSRS_XP_TABLE[lvl - 1];
                  const isCurrent = lvl === plan.currentLevel;
                  const isTarget = lvl === plan.targetLevel;
                  return (
                    <tr
                      key={lvl}
                      className={`border-b border-[var(--border)]/60 last:border-b-0 ${
                        isTarget
                          ? 'bg-[rgba(139,92,246,0.14)] text-[var(--text)]'
                          : isCurrent
                            ? 'bg-[rgba(34,211,238,0.08)] text-[var(--text)]'
                            : 'text-[var(--text-soft)]'
                      }`}
                    >
                      <td className="px-3 py-1.5 font-bold">
                        Lv {lvl}
                        {isCurrent ? ' (Current)' : ''}
                        {isTarget ? ' (Target)' : ''}
                      </td>
                      <td className="px-3 py-1.5 text-right">{totalXp.toLocaleString()}</td>
                      <td className="px-3 py-1.5 text-right text-[var(--muted)]">
                        {lvl === 1 ? '—' : `+${delta.toLocaleString()}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Formula Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Exact OSRS XP Formula:</strong>{' '}
          <code className="text-[var(--primary-light)]">
            XP(L) = floor(1/4 × Σ(n=1 to L−1) floor(n + 300 × 2^(n/7)))
          </code>{' '}
          (per-skill cap 200,000,000 XP). Training rates (XP/action and XP/hr) are strictly
          user-entered with no hardcoded method assumptions.
        </p>
      </div>
    </div>
  );
}
