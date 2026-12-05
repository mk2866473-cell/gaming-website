/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  LOL_MASTERY_SYSTEM_NOTES,
  LOL_SEASON_MILESTONES,
  calculateLolMastery,
  getMasteryRowForLevel,
  getMasteryTableUpTo,
} from '../../data/lolProgressionData';

export default function LolChampionMasteryCalculator() {
  const [currentLevelInput, setCurrentLevelInput] = useState<string>('5');
  const [currentMpInput, setCurrentMpInput] = useState<string>('21600');
  const [marksEarnedInput, setMarksEarnedInput] = useState<string>('1');
  const [targetLevelInput, setTargetLevelInput] = useState<string>('7');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedCurrentLevel = useMemo(() => {
    const val = parseInt(currentLevelInput, 10);
    return Number.isFinite(val) && val >= 1 ? Math.min(500, val) : 1;
  }, [currentLevelInput]);

  const parsedCurrentMp = useMemo(() => {
    const val = parseInt(currentMpInput, 10);
    return Number.isFinite(val) && val >= 0 ? Math.min(20_000_000, val) : 0;
  }, [currentMpInput]);

  const parsedMarksEarned = useMemo(() => {
    const val = parseInt(marksEarnedInput, 10);
    return Number.isFinite(val) && val >= 0 ? Math.min(2000, val) : 0;
  }, [marksEarnedInput]);

  const parsedTargetLevel = useMemo(() => {
    const val = parseInt(targetLevelInput, 10);
    return Number.isFinite(val) && val >= 2 ? Math.min(500, val) : 10;
  }, [targetLevelInput]);

  const result = useMemo(
    () =>
      calculateLolMastery({
        currentLevel: parsedCurrentLevel,
        currentMp: parsedCurrentMp,
        marksEarned: parsedMarksEarned,
        targetLevel: parsedTargetLevel,
      }),
    [parsedCurrentLevel, parsedCurrentMp, parsedMarksEarned, parsedTargetLevel]
  );

  const levelTable = useMemo(
    () => getMasteryTableUpTo(Math.max(10, result.targetLevel)),
    [result.targetLevel]
  );

  const handleLoadScenario = (
    curLvl: number,
    curMp: number,
    curMarks: number,
    tgtLvl: number
  ) => {
    setCurrentLevelInput(String(curLvl));
    setCurrentMpInput(String(curMp));
    setMarksEarnedInput(String(curMarks));
    setTargetLevelInput(String(tgtLvl));
  };

  const handleCurrentLevelSync = (nextLvlStr: string) => {
    setCurrentLevelInput(nextLvlStr);
    const val = parseInt(nextLvlStr, 10);
    if (Number.isFinite(val) && val >= 1 && val <= 500) {
      const row = getMasteryRowForLevel(val);
      setCurrentMpInput(String(row.cumulativeMp));
      setMarksEarnedInput(String(row.cumulativeMarks));
    }
  };

  const handleReset = () => {
    handleLoadScenario(5, 21600, 1, 7);
  };

  const handleCopy = async () => {
    const lines = [
      `League of Legends Champion Mastery: Level ${result.currentLevel} → Level ${result.targetLevel}`,
      `Current MP / Marks: ${result.currentMp.toLocaleString()} MP · ${result.marksEarned} Marks earned`,
      `Target Cumulative Requirement: ${result.targetCumulativeMp.toLocaleString()} MP · ${result.targetCumulativeMarks} Marks`,
      `Still Needed: ${result.mpNeeded.toLocaleString()} MP · ${result.marksNeeded} Mark(s)`,
      'Season Milestones I–IV give 6 Marks total (1+1+2+2); additional Marks require Milestone V repeats (two S− games each).',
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
      {/* Header & Utility Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Award className="w-4 h-4 shrink-0" />
            <span>Post-Patch 14.10 Mastery System · Uncapped Levels (§4)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Champion Mastery Calculator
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

      {/* Inputs & Quick Scenarios */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="lol-cm-curlvl" className="block text-[11px] text-[var(--muted)] mb-1">
              Current Mastery Level
            </label>
            <input
              id="lol-cm-curlvl"
              type="number"
              min={1}
              max={500}
              value={currentLevelInput}
              onChange={(e) => handleCurrentLevelSync(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-cm-curmp" className="block text-[11px] text-[var(--muted)] mb-1">
              Current MP Total (User-Entered)
            </label>
            <input
              id="lol-cm-curmp"
              type="number"
              min={0}
              max={20000000}
              step={100}
              value={currentMpInput}
              onChange={(e) => setCurrentMpInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-cm-marks" className="block text-[11px] text-[var(--muted)] mb-1">
              Marks Already Earned / Used
            </label>
            <input
              id="lol-cm-marks"
              type="number"
              min={0}
              max={2000}
              value={marksEarnedInput}
              onChange={(e) => setMarksEarnedInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-cm-tgtlvl" className="block text-[11px] text-[var(--muted)] mb-1">
              Target Mastery Level
            </label>
            <input
              id="lol-cm-tgtlvl"
              type="number"
              min={2}
              max={500}
              value={targetLevelInput}
              onChange={(e) => setTargetLevelInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
          <span className="text-[var(--muted)] mr-1">Quick Presets:</span>
          <button
            type="button"
            onClick={() => handleLoadScenario(1, 0, 0, 10)}
            className={`px-2.5 py-1 rounded-md font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              parsedCurrentLevel === 1 && parsedCurrentMp === 0 && parsedTargetLevel === 10
                ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            Fresh → Lv 10 Title (75,600 MP · 7 Marks)
          </button>
          <button
            type="button"
            onClick={() => handleLoadScenario(5, 21600, 1, 7)}
            className={`px-2.5 py-1 rounded-md font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              parsedCurrentLevel === 5 && parsedCurrentMp === 21600 && parsedTargetLevel === 7
                ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            Lv 5 (21,600 MP, 1 Mark) → Lv 7
          </button>
          <button
            type="button"
            onClick={() => setTargetLevelInput('10')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            Target Lv 10 (Title)
          </button>
          <button
            type="button"
            onClick={() => setTargetLevelInput('15')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            Target Lv 15
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            MP Still Needed
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.mpNeeded.toLocaleString()} MP
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.targetCumulativeMp.toLocaleString()} cumulative − {result.currentMp.toLocaleString()}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Marks Still Needed
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.marksNeeded.toLocaleString()} {result.marksNeeded === 1 ? 'Mark' : 'Marks'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.targetCumulativeMarks} cumulative − {result.marksEarned} earned
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Target MP Progress
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
            {result.progressPctMp}%
          </div>
          <div className="text-xs text-[var(--muted)]">
            Points bank even if a Mark is missing
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Level {result.targetLevel} Title Status
          </div>
          <div className="text-lg font-bold text-[var(--text)]">
            {result.titleUnlockedAtTarget ? 'Champion Title Unlocked' : 'Pre-Title Tier'}
          </div>
          <div className="text-xs text-[var(--muted)]">
            Title unlocks at Mastery Level 10 (75,600 MP)
          </div>
        </div>
      </div>

      {/* Season Milestone Mark Path Note */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Season Milestone Mark Path (§4)
          </h3>
          <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
            Milestones I–IV = 6 Marks · Milestone V+ = 1 Mark / 2 S− games
          </span>
        </div>

        <p className="text-xs text-[var(--text-soft)] leading-relaxed">
          Season Milestones I–IV grant up to <strong className="text-[var(--text)]">6 Marks</strong>{' '}
          (1 + 1 + 2 + 2) per champion per season.{' '}
          {result.marksNeeded > 6 ? (
            <>
              Because you still need{' '}
              <strong className="font-mono text-[var(--accent)] tabular-nums">
                {result.marksNeeded} Marks
              </strong>
              , even completing all Milestones I–IV leaves{' '}
              <strong className="font-mono text-[var(--text)] tabular-nums">
                {result.milestoneFiveRepeatsFromFresh} Mark(s)
              </strong>{' '}
              that must come from Milestone V repeats (two S− or better games per repeat).
            </>
          ) : result.marksNeeded > 0 ? (
            <>
              Depending on which season milestones remain unfinished this season, your{' '}
              <strong className="font-mono text-[var(--accent)] tabular-nums">
                {result.marksNeeded} missing Mark(s)
              </strong>{' '}
              come from Milestones I–IV (up to 6 Marks total) or Milestone V repeats (two S− games per Mark) if I–IV are already claimed.
            </>
          ) : (
            <>
              You already have enough Marks recorded ({result.marksEarned}) to cover Target Level{' '}
              {result.targetLevel}.
            </>
          )}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-2 pt-1">
          {LOL_SEASON_MILESTONES.map((ms) => (
            <div
              key={ms.milestone}
              className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] space-y-1"
            >
              <div className="text-xs font-bold text-[var(--text)]">{ms.milestone}</div>
              <div className="text-xs font-mono font-bold text-[var(--accent)] tabular-nums">
                +{ms.marksGranted} {ms.marksGranted === 1 ? 'Mark' : 'Marks'}
              </div>
              <div className="text-[11px] text-[var(--muted)] leading-snug">
                {ms.requirement}
                {ms.note ? ` (${ms.note})` : ''}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Level-by-Level Table + System Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Level-by-Level Mastery Requirements (§4)
            </h3>
            <span className="text-xs font-mono text-[var(--muted)]">
              Lv 11+: +11,000 MP &amp; 2 Marks per level
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2 px-3 font-semibold">Level</th>
                  <th className="py-2 px-3 font-semibold text-right">MP for Level</th>
                  <th className="py-2 px-3 font-semibold text-right">Cumulative MP</th>
                  <th className="py-2 px-3 font-semibold text-right">Marks at Level</th>
                  <th className="py-2 px-3 font-semibold text-right">Cumulative Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {levelTable.map((row) => {
                  const isTarget = row.level === result.targetLevel;
                  const isCurrent = row.level === result.currentLevel;
                  return (
                    <tr
                      key={row.level}
                      className={
                        isTarget
                          ? 'bg-[var(--surface-raised)] text-[var(--text)] font-bold'
                          : isCurrent
                          ? 'bg-[var(--surface)]/70 text-[var(--text)]'
                          : 'text-[var(--text-soft)]'
                      }
                    >
                      <td className="py-2 px-3 font-mono">
                        Level {row.level}
                        {row.unlockNote ? ` · ${row.unlockNote}` : ''}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        {row.mpForLevel.toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--accent)] tabular-nums">
                        {row.cumulativeMp.toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        {row.marksRequiredAtLevel}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        {row.cumulativeMarks}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Mastery Rules &amp; Queue Scope
          </h3>
          <ul className="space-y-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
            <li>
              <strong className="text-[var(--text)]">Point Banking:</strong>{' '}
              {LOL_MASTERY_SYSTEM_NOTES.bankingRule}
            </li>
            <li>
              <strong className="text-[var(--text)]">Title Unlock:</strong>{' '}
              {LOL_MASTERY_SYSTEM_NOTES.titleUnlock}
            </li>
            <li>
              <strong className="text-[var(--text)]">Queue Eligibility:</strong>{' '}
              {LOL_MASTERY_SYSTEM_NOTES.queueRules}
            </li>
            <li>
              <strong className="text-[var(--text)]">No Decay:</strong>{' '}
              {LOL_MASTERY_SYSTEM_NOTES.patchNote}
            </li>
          </ul>
          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted)]">
            <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>{LOL_MASTERY_SYSTEM_NOTES.noPredictionDisclaimer}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
