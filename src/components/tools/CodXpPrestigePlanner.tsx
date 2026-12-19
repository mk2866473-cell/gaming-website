/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Award,
  Clock,
  Target,
  Calendar,
  CheckCircle2,
  Copy,
  Check,
  RotateCcw,
  Info,
  TrendingUp,
  Shield,
  ChevronRight,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  BO7_VERIFIED_MILESTONES,
  BO7_PRESTIGE_MASTER_XP,
  BO7_MAX_XP,
  BO7_CYCLE_XP,
  BO7_PM_FLAT_LEVEL_XP,
  getBo7PrestigeMasterLevelTotalXp,
  calculatePacingMath,
} from '../../data/codXpData';

type PlannerMode = 'bo7' | 'custom';
type CurrentInputMethod = 'milestone' | 'direct';
type CustomInputMethod = 'cycles' | 'direct';

export default function CodXpPrestigePlanner() {
  const [mode, setMode] = useState<PlannerMode>('bo7');

  // BO7 Mode State
  const [currentInputMethod, setCurrentInputMethod] = useState<CurrentInputMethod>('milestone');
  const [currentMilestoneId, setCurrentMilestoneId] = useState<string>('p0');
  const [currentPmLevelInput, setCurrentPmLevelInput] = useState<number>(56);
  const [currentXpTowardsNext, setCurrentXpTowardsNext] = useState<string>('0');
  const [directCurrentXp, setDirectCurrentXp] = useState<string>('0');

  const [targetMilestoneId, setTargetMilestoneId] = useState<string>('p1');
  const [targetPmLevelInput, setTargetPmLevelInput] = useState<number>(100);

  // Pacing inputs
  // STRICT RULE: No XP-per-match average is hard-coded, suggested or pre-filled — it is a user input.
  const [xpPerMatchInput, setXpPerMatchInput] = useState<string>('');
  const [matchLengthMin, setMatchLengthMin] = useState<number>(10);
  const [hoursPerDay, setHoursPerDay] = useState<number>(2);

  // Custom Mode State
  // STRICT RULE: No MW4 number appears anywhere — MW4 players use Custom mode with their own inputs.
  const [customMethod, setCustomMethod] = useState<CustomInputMethod>('cycles');
  const [customXpPerCycle, setCustomXpPerCycle] = useState<string>('');
  const [customCurrentCycles, setCustomCurrentCycles] = useState<string>('0');
  const [customTargetCycles, setCustomTargetCycles] = useState<string>('1');
  const [customCurrentCycleProgress, setCustomCurrentCycleProgress] = useState<string>('0');
  const [customDirectCurrentXp, setCustomDirectCurrentXp] = useState<string>('0');
  const [customDirectTargetXp, setCustomDirectTargetXp] = useState<string>('');

  const [copiedLink, setCopiedLink] = useState(false);

  const maxXpTowardsNext = useMemo(() => {
    if (currentMilestoneId === 'custom-pm') {
      return currentPmLevelInput < 1000 ? BO7_PM_FLAT_LEVEL_XP : 0;
    }
    const idx = BO7_VERIFIED_MILESTONES.findIndex((m) => m.id === currentMilestoneId);
    if (idx === -1) return BO7_CYCLE_XP;
    if (idx === BO7_VERIFIED_MILESTONES.length - 1) return 0;
    return BO7_VERIFIED_MILESTONES[idx + 1].totalXp - BO7_VERIFIED_MILESTONES[idx].totalXp;
  }, [currentMilestoneId, currentPmLevelInput]);

  const { safeTowardsNext, isTowardsNextCapped } = useMemo(() => {
    const towardsNext = parseInt(currentXpTowardsNext.replace(/,/g, ''), 10);
    if (isNaN(towardsNext) || towardsNext <= 0) {
      return { safeTowardsNext: 0, isTowardsNextCapped: false };
    }
    return {
      safeTowardsNext: Math.min(maxXpTowardsNext, towardsNext),
      isTowardsNextCapped: towardsNext > maxXpTowardsNext,
    };
  }, [currentXpTowardsNext, maxXpTowardsNext]);

  // Calculate BO7 Current Total XP
  const currentTotalXp = useMemo(() => {
    if (currentInputMethod === 'direct') {
      const parsed = parseInt(directCurrentXp.replace(/,/g, ''), 10);
      return isNaN(parsed) ? 0 : Math.min(BO7_MAX_XP, Math.max(0, parsed));
    }

    let baseXp = 0;
    if (currentMilestoneId === 'custom-pm') {
      baseXp = getBo7PrestigeMasterLevelTotalXp(currentPmLevelInput);
    } else {
      const found = BO7_VERIFIED_MILESTONES.find((m) => m.id === currentMilestoneId);
      baseXp = found ? found.totalXp : 0;
    }

    return Math.min(BO7_MAX_XP, baseXp + safeTowardsNext);
  }, [currentInputMethod, directCurrentXp, currentMilestoneId, currentPmLevelInput, safeTowardsNext]);

  // Calculate BO7 Target Total XP
  const targetTotalXp = useMemo(() => {
    if (targetMilestoneId === 'custom-pm') {
      return getBo7PrestigeMasterLevelTotalXp(targetPmLevelInput);
    }
    const found = BO7_VERIFIED_MILESTONES.find((m) => m.id === targetMilestoneId);
    return found ? found.totalXp : BO7_VERIFIED_MILESTONES[1].totalXp;
  }, [targetMilestoneId, targetPmLevelInput]);

  // BO7 XP Remaining
  const bo7XpRemaining = useMemo(() => {
    return Math.max(0, targetTotalXp - currentTotalXp);
  }, [targetTotalXp, currentTotalXp]);

  // Custom XP Remaining
  const customXpRemaining = useMemo(() => {
    if (customMethod === 'direct') {
      const curr = parseInt(customDirectCurrentXp.replace(/,/g, ''), 10) || 0;
      const targ = parseInt(customDirectTargetXp.replace(/,/g, ''), 10) || 0;
      return Math.max(0, targ - curr);
    }

    const perCycle = parseInt(customXpPerCycle.replace(/,/g, ''), 10) || 0;
    const currCycles = parseFloat(customCurrentCycles) || 0;
    const targCycles = parseFloat(customTargetCycles) || 0;
    const progress = parseInt(customCurrentCycleProgress.replace(/,/g, ''), 10) || 0;

    const currentTotal = currCycles * perCycle + progress;
    const targetTotal = targCycles * perCycle;
    return Math.max(0, targetTotal - currentTotal);
  }, [
    customMethod,
    customDirectCurrentXp,
    customDirectTargetXp,
    customXpPerCycle,
    customCurrentCycles,
    customTargetCycles,
    customCurrentCycleProgress,
  ]);

  // Active XP Remaining depending on Mode
  const activeXpRemaining = mode === 'bo7' ? bo7XpRemaining : customXpRemaining;

  // Parsed XP per match
  const parsedXpPerMatch = useMemo(() => {
    const val = parseInt(xpPerMatchInput.replace(/,/g, ''), 10);
    return isNaN(val) || val <= 0 ? null : val;
  }, [xpPerMatchInput]);

  // Pacing calculations
  const pacing = useMemo(() => {
    return calculatePacingMath(activeXpRemaining, parsedXpPerMatch, matchLengthMin, hoursPerDay);
  }, [activeXpRemaining, parsedXpPerMatch, matchLengthMin, hoursPerDay]);

  const handleCopySummary = () => {
    const modeLabel = mode === 'bo7' ? 'BO7 Verified Milestone Planner' : 'Custom CoD XP Planner';
    const lines = [
      `[Call of Duty XP & Prestige Planner — ${modeLabel}]`,
      `XP Remaining: ${activeXpRemaining.toLocaleString()} XP`,
      parsedXpPerMatch ? `XP per Match: ${parsedXpPerMatch.toLocaleString()}` : `XP per Match: (not specified)`,
      pacing.matchesNeeded !== null ? `Matches Needed: ${pacing.matchesNeeded.toLocaleString()}` : '',
      pacing.hoursNeeded !== null ? `Estimated Hours: ${pacing.hoursNeeded} hrs (${matchLengthMin} min/match)` : '',
      pacing.daysNeeded !== null ? `Estimated Days: ${pacing.daysNeeded} days (${hoursPerDay} hrs/day)` : '',
      `Calculated on GamingToolsHub.com/tools/cod-xp-prestige-planner`,
    ].filter(Boolean);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleReset = () => {
    setCurrentMilestoneId('p0');
    setCurrentPmLevelInput(56);
    setCurrentXpTowardsNext('0');
    setDirectCurrentXp('0');
    setTargetMilestoneId('p1');
    setTargetPmLevelInput(100);
    setXpPerMatchInput('');
    setMatchLengthMin(10);
    setHoursPerDay(2);
    setCustomXpPerCycle('');
    setCustomCurrentCycles('0');
    setCustomTargetCycles('1');
    setCustomCurrentCycleProgress('0');
    setCustomDirectCurrentXp('0');
    setCustomDirectTargetXp('');
  };

  return (
    <div className="space-y-8">
      {/* Top Banner / Mode Switcher */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                <Shield className="w-3.5 h-3.5" />
                Black Ops 7 — verified milestone totals, Dec 2026
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Call of Duty XP & Prestige Planner</h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Calculate exact remaining XP, matches, hours, and days toward any Prestige or Prestige Master tier.
              Multiplayer, Zombies, and Campaign share one unified account XP pool.
            </p>
          </div>

          <div className="flex items-center gap-2 self-stretch md:self-auto">
            <button
              type="button"
              onClick={() => setMode('bo7')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                mode === 'bo7'
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750'
              }`}
            >
              BO7 Verified (Default)
            </button>
            <button
              type="button"
              onClick={() => setMode('custom')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                mode === 'custom'
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750'
              }`}
            >
              Custom — your numbers, any CoD title
            </button>
          </div>
        </div>

        {/* Informational Callout */}
        <div className="mt-4 p-4 rounded-xl bg-violet-950/30 border border-violet-800/40 text-xs text-violet-200/90 leading-relaxed flex items-start gap-3">
          <Info className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-violet-200">Shared XP Architecture Note:</span>{' '}
            Black Ops 7&apos;s Multiplayer, Zombies, and Campaign feed one single account XP pool. Per-level splits inside
            each 1–55 cycle are not published, which is why this planner operates on mathematically verified milestone
            totals (1,153,000 XP per cycle; 48,000 XP flat per level after Prestige Master).
            {mode === 'custom' && (
              <span className="block mt-1 text-slate-300">
                In Custom Mode below, enter your title&apos;s specific XP numbers (e.g. for MW4 or legacy releases) with zero
                pre-set assumptions.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Inputs Column (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {mode === 'bo7' ? (
            /* BO7 Verified Mode Controls */
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-violet-400" />
                  <h3 className="font-semibold text-white">Current Account Progress</h3>
                </div>
                <div className="flex items-center gap-1 bg-slate-800/70 p-1 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setCurrentInputMethod('milestone')}
                    className={`px-2.5 py-1 rounded-md transition ${
                      currentInputMethod === 'milestone'
                        ? 'bg-violet-600 text-white font-medium'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    By Milestone
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentInputMethod('direct')}
                    className={`px-2.5 py-1 rounded-md transition ${
                      currentInputMethod === 'direct'
                        ? 'bg-violet-600 text-white font-medium'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Direct Career XP
                  </button>
                </div>
              </div>

              {currentInputMethod === 'milestone' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Current Milestone Achieved
                    </label>
                    <select
                      value={currentMilestoneId}
                      onChange={(e) => setCurrentMilestoneId(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      {BO7_VERIFIED_MILESTONES.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} — {m.totalXp.toLocaleString()} total XP
                        </option>
                      ))}
                      <option value="custom-pm">Custom Prestige Master Level (56–1,000)</option>
                    </select>
                  </div>

                  {currentMilestoneId === 'custom-pm' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Your Current Prestige Master Level (56–1,000)
                      </label>
                      <input
                        type="number"
                        min={56}
                        max={1000}
                        value={currentPmLevelInput}
                        onChange={(e) => setCurrentPmLevelInput(Math.max(56, Math.min(1000, Number(e.target.value))))}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                      <p className="text-xs text-slate-400 mt-1">
                        Level {currentPmLevelInput} total career XP:{' '}
                        <span className="text-violet-300 font-semibold">
                          {getBo7PrestigeMasterLevelTotalXp(currentPmLevelInput).toLocaleString()} XP
                        </span>
                      </p>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        XP Earned Toward Next Milestone / Level
                      </label>
                      <span className="text-[11px] font-mono text-slate-400">
                        Max: {maxXpTowardsNext.toLocaleString()} XP
                      </span>
                    </div>
                    <input
                      type="text"
                      value={maxXpTowardsNext === 0 ? '0' : currentXpTowardsNext}
                      disabled={maxXpTowardsNext === 0}
                      onChange={(e) => setCurrentXpTowardsNext(e.target.value)}
                      placeholder={
                        maxXpTowardsNext === 0
                          ? '0 (Level 1,000 cap reached)'
                          : 'e.g. 250000 (0 if freshly prestiged)'
                      }
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-50"
                    />
                    {isTowardsNextCapped && (
                      <div className="mt-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          {maxXpTowardsNext === 0
                            ? 'Maximum Level 1,000 milestone selected — additional XP is capped at 0.'
                            : `Capped at ${maxXpTowardsNext.toLocaleString()} XP (full span to the next milestone). Select a higher milestone if you have earned more.`}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-xs text-slate-400">Quick set:</span>
                      {(maxXpTowardsNext === 0
                        ? [0]
                        : maxXpTowardsNext <= BO7_PM_FLAT_LEVEL_XP
                        ? [0, 12000, 24000, maxXpTowardsNext]
                        : [0, 250000, 500000, 800000].filter((v) => v <= maxXpTowardsNext)
                      ).map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setCurrentXpTowardsNext(val.toString())}
                          className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
                        >
                          +{val.toLocaleString()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/80">
                    <span>Computed Current Account XP:</span>
                    <span className="font-semibold text-violet-300 text-sm">
                      {currentTotalXp.toLocaleString()} XP
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Total Lifetime Account XP (from Combat Record)
                    </label>
                    <input
                      type="text"
                      value={directCurrentXp}
                      onChange={(e) => setDirectCurrentXp(e.target.value)}
                      placeholder="e.g. 3500000"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <p className="text-xs text-slate-400 mt-1">
                      Check your in-game Barracks / Combat Record for your exact lifetime XP sum.
                    </p>
                  </div>
                  <div className="pt-2 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/80">
                    <span>Parsed Current Account XP:</span>
                    <span className="font-semibold text-violet-300 text-sm">
                      {currentTotalXp.toLocaleString()} XP
                    </span>
                  </div>
                </div>
              )}

              {/* Target Milestone Selection */}
              <div className="pt-6 border-t border-slate-800 space-y-4">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-semibold text-white">Target Milestone</h3>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Select Target Milestone
                  </label>
                  <select
                    value={targetMilestoneId}
                    onChange={(e) => setTargetMilestoneId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    {BO7_VERIFIED_MILESTONES.filter((m) => m.id !== 'p0').map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — {m.totalXp.toLocaleString()} total XP
                      </option>
                    ))}
                    <option value="custom-pm">Custom Target PM Level (56–1,000)</option>
                  </select>
                </div>

                {targetMilestoneId === 'custom-pm' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Target Prestige Master Level (56–1,000)
                    </label>
                    <input
                      type="number"
                      min={56}
                      max={1000}
                      value={targetPmLevelInput}
                      onChange={(e) => setTargetPmLevelInput(Math.max(56, Math.min(1000, Number(e.target.value))))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <p className="text-xs text-slate-400 mt-1">
                      Level {targetPmLevelInput} requires a lifetime total of{' '}
                      <span className="text-indigo-300 font-semibold">
                        {getBo7PrestigeMasterLevelTotalXp(targetPmLevelInput).toLocaleString()} XP
                      </span>
                    </p>
                  </div>
                )}

                <div className="pt-2 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/80">
                  <span>Target Total Account XP:</span>
                  <span className="font-semibold text-indigo-300 text-sm">
                    {targetTotalXp.toLocaleString()} XP
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Custom Mode Controls */
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-violet-400" />
                  <div>
                    <h3 className="font-semibold text-white">Custom XP & Progression Parameters</h3>
                    <p className="text-xs text-slate-400">
                      User-entered values for any Call of Duty title without pre-assumed numbers.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-slate-800/70 p-1 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setCustomMethod('cycles')}
                    className={`px-2.5 py-1 rounded-md transition ${
                      customMethod === 'cycles'
                        ? 'bg-violet-600 text-white font-medium'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    By Cycles
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomMethod('direct')}
                    className={`px-2.5 py-1 rounded-md transition ${
                      customMethod === 'direct'
                        ? 'bg-violet-600 text-white font-medium'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Direct Totals
                  </button>
                </div>
              </div>

              {customMethod === 'cycles' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      XP Cost Per Cycle / Prestige
                    </label>
                    <input
                      type="text"
                      value={customXpPerCycle}
                      onChange={(e) => setCustomXpPerCycle(e.target.value)}
                      placeholder="e.g. 1153000 (type your title's exact cycle XP)"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Current Prestiges / Cycles Done
                      </label>
                      <input
                        type="text"
                        value={customCurrentCycles}
                        onChange={(e) => setCustomCurrentCycles(e.target.value)}
                        placeholder="e.g. 2"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Target Prestiges / Cycles Goal
                      </label>
                      <input
                        type="text"
                        value={customTargetCycles}
                        onChange={(e) => setCustomTargetCycles(e.target.value)}
                        placeholder="e.g. 5"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      XP Already Earned in Current Cycle
                    </label>
                    <input
                      type="text"
                      value={customCurrentCycleProgress}
                      onChange={(e) => setCustomCurrentCycleProgress(e.target.value)}
                      placeholder="e.g. 150000 (0 if just prestorged)"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Current Total Account XP
                    </label>
                    <input
                      type="text"
                      value={customDirectCurrentXp}
                      onChange={(e) => setCustomDirectCurrentXp(e.target.value)}
                      placeholder="e.g. 2306000"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Target Total Account XP
                    </label>
                    <input
                      type="text"
                      value={customDirectTargetXp}
                      onChange={(e) => setCustomDirectTargetXp(e.target.value)}
                      placeholder="e.g. 5765000"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/80">
                <span>Calculated Custom XP Remaining:</span>
                <span className="font-semibold text-violet-300 text-sm">
                  {customXpRemaining.toLocaleString()} XP
                </span>
              </div>
            </div>
          )}

          {/* Pacing & Pace Settings Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Clock className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-semibold text-white">Your Pace & Session Rates</h3>
                <p className="text-xs text-slate-400">
                  Every rate is typed in by you. No average XP rate is assumed or pre-filled.
                </p>
              </div>
            </div>

            {/* XP Per Match Input (Strict: empty by default, no hardcoded average) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Your Average XP Per Match <span className="text-rose-400">*</span>
                </label>
                <span className="text-[11px] text-slate-500">Includes medals, camo XP, & 2XP tokens</span>
              </div>
              <input
                type="text"
                value={xpPerMatchInput}
                onChange={(e) => setXpPerMatchInput(e.target.value)}
                placeholder="Type your match XP (e.g. 25000 or 30000)"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="text-xs text-slate-400">Quick set:</span>
                {[15000, 20000, 25000, 30000, 40000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setXpPerMatchInput(val.toString())}
                    className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700"
                  >
                    {val.toLocaleString()} XP
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Average Match Length (Minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={matchLengthMin}
                  onChange={(e) => setMatchLengthMin(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex items-center gap-1.5 mt-1.5">
                  {[8, 10, 12, 15].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMatchLengthMin(m)}
                      className={`px-2 py-0.5 text-xs rounded border ${
                        matchLengthMin === m
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Play Time Per Day (Hours)
                </label>
                <input
                  type="number"
                  min={0.5}
                  max={24}
                  step={0.5}
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(Math.max(0.1, Number(e.target.value)))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex items-center gap-1.5 mt-1.5">
                  {[1, 2, 3, 4].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHoursPerDay(h)}
                      className={`px-2 py-0.5 text-xs rounded border ${
                        hoursPerDay === h
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {h}h/day
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Output Column (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Main Results Hero Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/40 border border-violet-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Pacing Projection
              </span>
              <button
                type="button"
                onClick={handleReset}
                title="Reset all inputs"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* XP Remaining Headline */}
            <div className="py-6 border-b border-slate-800/80">
              <div className="text-xs text-slate-400 font-medium">XP Remaining to Target</div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1">
                {activeXpRemaining.toLocaleString()}{' '}
                <span className="text-lg font-bold text-violet-400">XP</span>
              </div>
              <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
                <span>Current: {currentTotalXp.toLocaleString()} XP</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                <span>Target: {targetTotalXp.toLocaleString()} XP</span>
              </div>
            </div>

            {/* Output Metric Badges */}
            <div className="grid grid-cols-3 gap-3 py-6 border-b border-slate-800/80">
              <div className="bg-slate-800/60 rounded-xl p-3 text-center border border-slate-700/60">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Matches</div>
                <div className="text-xl sm:text-2xl font-bold text-amber-300 mt-1">
                  {pacing.matchesNeeded !== null ? pacing.matchesNeeded.toLocaleString() : '—'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {pacing.matchesNeeded !== null ? 'matches needed' : 'enter match XP'}
                </div>
              </div>

              <div className="bg-slate-800/60 rounded-xl p-3 text-center border border-slate-700/60">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Hours</div>
                <div className="text-xl sm:text-2xl font-bold text-indigo-300 mt-1">
                  {pacing.hoursNeeded !== null ? pacing.hoursNeeded : '—'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {pacing.hoursNeeded !== null ? `@ ${matchLengthMin}m/match` : 'estimated'}
                </div>
              </div>

              <div className="bg-slate-800/60 rounded-xl p-3 text-center border border-slate-700/60">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Days</div>
                <div className="text-xl sm:text-2xl font-bold text-emerald-300 mt-1">
                  {pacing.daysNeeded !== null ? pacing.daysNeeded : '—'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {pacing.daysNeeded !== null ? `@ ${hoursPerDay}h/day` : 'at your pace'}
                </div>
              </div>
            </div>

            {/* Rate Status / CTA */}
            <div className="pt-4 space-y-3">
              {parsedXpPerMatch === null ? (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                  <span className="font-semibold">Match Rate Required:</span> Please type your average XP per match on
                  the left to calculate exact match counts, session hours, and completion days.
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700 text-xs text-slate-300 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Match rate:</span>
                    <span className="font-semibold text-white">{parsedXpPerMatch.toLocaleString()} XP/match</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Estimated play hours:</span>
                    <span className="font-semibold text-white">{pacing.hoursNeeded} hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Calendar time:</span>
                    <span className="font-semibold text-emerald-400">{pacing.daysNeeded} days</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition shadow-lg shadow-violet-600/30"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    Copied Summary to Clipboard!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Progression Summary
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Mathematical Identities Card */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 text-xs text-slate-400 space-y-3">
            <div className="flex items-center gap-2 text-slate-200 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-violet-400" />
              Verified Architectural Identities
            </div>
            <ul className="space-y-1.5 list-disc pl-4 text-slate-400">
              <li>
                <span className="text-slate-300 font-medium">10 Prestige Cycles:</span> Every cycle (1–55) costs exactly{' '}
                <span className="text-white font-semibold">1,153,000 XP</span>.
              </li>
              <li>
                <span className="text-slate-300 font-medium">Prestige Master Entry:</span> Attained at the end of the
                11th cycle = <span className="text-white font-semibold">12,683,000 total XP</span>.
              </li>
              <li>
                <span className="text-slate-300 font-medium">944 Flat PM Level-Ups:</span> Levels 57 through 1,000 (944
                levels after Level 56 Prestige Master entry) cost exactly{' '}
                <span className="text-white font-semibold">48,000 XP</span> per level flat.
              </li>
              <li>
                <span className="text-slate-300 font-medium">Prestige Master → Level 1,000:</span> Exactly{' '}
                <span className="text-white font-semibold">45,312,000 XP</span> (944 × 48,000 XP).
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Visual Milestone Ladder */}
      {mode === 'bo7' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-violet-400" />
                Verified Milestone Progression Ladder
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Verified milestone totals from a brand-new account. Tap any tier to set your current or target goal.
              </p>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-violet-500 border border-white/40"></div>
                <span>Current Tier</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-emerald-500 border border-white/40"></div>
                <span>Target Goal</span>
              </div>
            </div>
          </div>

          {/* Ladder Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-2.5 px-3">Milestone</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Lifetime Total XP</th>
                  <th className="py-2.5 px-3 text-right">Step Delta</th>
                  <th className="py-2.5 px-3 text-center">Quick Set</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {BO7_VERIFIED_MILESTONES.map((m, idx) => {
                  const isCurrent = currentMilestoneId === m.id;
                  const isTarget = targetMilestoneId === m.id;
                  const prevXp = idx > 0 ? BO7_VERIFIED_MILESTONES[idx - 1].totalXp : 0;
                  const stepDelta = m.totalXp - prevXp;

                  return (
                    <tr
                      key={m.id}
                      className={`transition-colors ${
                        isCurrent
                          ? 'bg-violet-950/40 text-violet-200'
                          : isTarget
                          ? 'bg-emerald-950/40 text-emerald-200'
                          : 'hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      <td className="py-3 px-3 font-sans font-medium flex items-center gap-2">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                            m.isPrestigeMaster
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {m.badge}
                        </span>
                        <span className="text-white font-medium">{m.name}</span>
                      </td>

                      <td className="py-3 px-3 font-sans">
                        {isCurrent && isTarget ? (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">
                            CURRENT & TARGET
                          </span>
                        ) : isCurrent ? (
                          <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold text-[10px]">
                            CURRENT
                          </span>
                        ) : isTarget ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                            TARGET
                          </span>
                        ) : m.totalXp < currentTotalXp ? (
                          <span className="text-slate-500 text-[11px]">Completed</span>
                        ) : (
                          <span className="text-slate-500 text-[11px]">Upcoming</span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right text-slate-200 font-bold">
                        {m.totalXp.toLocaleString()} XP
                      </td>

                      <td className="py-3 px-3 text-right text-slate-400">
                        {idx === 0 ? '—' : `+${stepDelta.toLocaleString()} XP`}
                      </td>

                      <td className="py-3 px-3 text-center font-sans space-x-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentInputMethod('milestone');
                            setCurrentMilestoneId(m.id);
                            setCurrentXpTowardsNext('0');
                          }}
                          className={`px-2 py-1 rounded text-[10px] font-semibold transition ${
                            isCurrent
                              ? 'bg-violet-600 text-white'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          Set Current
                        </button>
                        <button
                          type="button"
                          onClick={() => setTargetMilestoneId(m.id)}
                          className={`px-2 py-1 rounded text-[10px] font-semibold transition ${
                            isTarget
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          Set Target
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
