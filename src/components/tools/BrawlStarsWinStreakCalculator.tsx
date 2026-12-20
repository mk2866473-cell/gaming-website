/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Flame,
  Trophy,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  ShieldCheck,
  HelpCircle,
  Swords,
  Layers,
  ArrowRight
} from 'lucide-react';

export type StreakMode = '3v3' | 'solo-showdown' | 'duo-showdown';

export interface StreakBonusStep {
  streakCount: number;
  bonusTrophies: number;
  label: string;
}

export const STREAK_BONUS_TIERS: StreakBonusStep[] = [
  { streakCount: 1, bonusTrophies: 0, label: 'First Victory' },
  { streakCount: 2, bonusTrophies: 1, label: '+1 Trophy Bonus' },
  { streakCount: 3, bonusTrophies: 2, label: '+2 Trophy Bonus' },
  { streakCount: 4, bonusTrophies: 3, label: '+3 Trophy Bonus' },
  { streakCount: 5, bonusTrophies: 4, label: '+4 Trophy Bonus' },
  { streakCount: 6, bonusTrophies: 5, label: '+5 Trophy Bonus' },
  { streakCount: 7, bonusTrophies: 6, label: '+6 Trophy Bonus' },
  { streakCount: 8, bonusTrophies: 7, label: '+7 Trophy Bonus' },
  { streakCount: 9, bonusTrophies: 8, label: '+8 Trophy Bonus' },
  { streakCount: 10, bonusTrophies: 9, label: '+9 Trophy Bonus' },
  { streakCount: 11, bonusTrophies: 10, label: '+10 Max Streak Cap' },
];

export function getStreakBonus(currentStreak: number, trophies: number = 0): number {
  if (trophies >= 2000) return 0; // Win streaks turn off at 2,000+ trophies (Prestige 2+)
  if (currentStreak <= 1) return 0;
  if (currentStreak >= 11) return 10; // Capped at +10 bonus trophies per win
  return currentStreak - 1;
}

export function getEstimatedBaseWin(trophies: number, mode: StreakMode): number {
  if (trophies >= 2000) return 6; // Prestige 2+ competitive bracket
  if (trophies >= 1500) return 8;
  if (mode === 'solo-showdown') return 10; // Top-1 finish
  if (mode === 'duo-showdown') return 9;
  return 10; // Standard 3v3 base win below 2,000 trophies
}

export function getEstimatedLossPenalty(trophies: number, mode: StreakMode): number {
  if (trophies >= 1000) return 11;
  if (trophies >= 900) return 10;
  if (trophies >= 800) return 8;
  if (trophies >= 700) return 8;
  if (trophies >= 600) return 7;
  if (trophies >= 500) return 6;
  if (trophies >= 300) return 4;
  if (trophies >= 100) return 2;
  return 1;
}

export default function BrawlStarsWinStreakCalculator() {
  const [currentTrophies, setCurrentTrophies] = useState<number>(650);
  const [targetTrophies, setTargetTrophies] = useState<number>(800);
  const [currentStreak, setCurrentStreak] = useState<number>(2);
  const [plannedWins, setPlannedWins] = useState<number>(10);
  const [mode, setMode] = useState<StreakMode>('3v3');
  const [copied, setCopied] = useState<boolean>(false);

  // Quick preset targets
  const targetPresets = [800, 1000, 1500, 2000, 3000];

  // Core streak calculations
  const calculation = useMemo(() => {
    const validCurrent = Math.max(0, currentTrophies || 0);
    const validTarget = Math.max(validCurrent, targetTrophies || validCurrent);
    const trophiesNeeded = Math.max(0, validTarget - validCurrent);
    const startingStreak = Math.max(0, currentStreak || 0);
    const totalWinsSimulated = Math.max(1, Math.min(50, plannedWins || 10));

    // Base win and loss estimates
    const baseWin = getEstimatedBaseWin(validCurrent, mode);
    const lossPenalty = getEstimatedLossPenalty(validCurrent, mode);

    // Simulate match-by-match for plannedWins
    let simulatedTrophiesWithStreak = validCurrent;
    let simulatedTrophiesWithoutStreak = validCurrent;
    let totalStreakBonusEarned = 0;
    let activeStreak = startingStreak;

    const matchHistory: {
      matchIndex: number;
      streakBefore: number;
      streakAfter: number;
      baseGain: number;
      bonusGain: number;
      totalGain: number;
      runningTrophies: number;
    }[] = [];

    for (let i = 1; i <= totalWinsSimulated; i++) {
      activeStreak += 1;
      const bonus = getStreakBonus(activeStreak, simulatedTrophiesWithStreak);
      const totalGain = baseWin + bonus;

      simulatedTrophiesWithStreak += totalGain;
      simulatedTrophiesWithoutStreak += baseWin;
      totalStreakBonusEarned += bonus;

      matchHistory.push({
        matchIndex: i,
        streakBefore: activeStreak - 1,
        streakAfter: activeStreak,
        baseGain: baseWin,
        bonusGain: bonus,
        totalGain,
        runningTrophies: simulatedTrophiesWithStreak,
      });
    }

    const trophiesGainedWithStreak = simulatedTrophiesWithStreak - validCurrent;
    const trophiesGainedWithoutStreak = simulatedTrophiesWithoutStreak - validCurrent;
    const accelerationPct =
      trophiesGainedWithoutStreak > 0
        ? Math.round((totalStreakBonusEarned / trophiesGainedWithoutStreak) * 100)
        : 0;

    // Calculate how many consecutive wins needed to reach targetTrophies
    let winsToTargetWithStreak = 0;
    let simTargetTrophies = validCurrent;
    let simTargetStreak = startingStreak;

    while (simTargetTrophies < validTarget && winsToTargetWithStreak < 150) {
      winsToTargetWithStreak++;
      simTargetStreak++;
      const currentWinBase = getEstimatedBaseWin(simTargetTrophies, mode);
      const bonus = getStreakBonus(simTargetStreak, simTargetTrophies);
      simTargetTrophies += currentWinBase + bonus;
    }

    const winsToTargetWithoutStreak =
      baseWin > 0 ? Math.ceil(trophiesNeeded / baseWin) : 0;
    const winsSavedByStreak = Math.max(0, winsToTargetWithoutStreak - winsToTargetWithStreak);

    // Risk / Loss analysis
    // If you lose the NEXT match after activeStreak
    const nextBonusIfWon = getStreakBonus(startingStreak + 1, validCurrent);
    const opportunityCostOfLoss = lossPenalty + (baseWin + nextBonusIfWon);

    return {
      validCurrent,
      validTarget,
      trophiesNeeded,
      startingStreak,
      totalWinsSimulated,
      baseWin,
      lossPenalty,
      matchHistory,
      simulatedTrophiesWithStreak,
      simulatedTrophiesWithoutStreak,
      totalStreakBonusEarned,
      trophiesGainedWithStreak,
      trophiesGainedWithoutStreak,
      accelerationPct,
      winsToTargetWithStreak,
      winsToTargetWithoutStreak,
      winsSavedByStreak,
      nextBonusIfWon,
      opportunityCostOfLoss,
    };
  }, [currentTrophies, targetTrophies, currentStreak, plannedWins, mode]);

  const handleCopy = () => {
    const text = [
      `🔥 BRAWL STARS WIN STREAK BONUS PLAN 🔥`,
      `Current Trophies: ${calculation.validCurrent} ➜ Target: ${calculation.validTarget} (+${calculation.trophiesNeeded} needed)`,
      `Current Streak: ${calculation.startingStreak} wins | Mode: ${mode.toUpperCase()}`,
      ``,
      `--- ${calculation.totalWinsSimulated} CONSECUTIVE WINS SIMULATION ---`,
      `• Base Trophies (No Streak): +${calculation.trophiesGainedWithoutStreak} (${calculation.baseWin}/win)`,
      `• Streak Bonus Trophies: +${calculation.totalStreakBonusEarned} bonus trophies`,
      `• Total Trophies With Streak: +${calculation.trophiesGainedWithStreak} (End Total: ${calculation.simulatedTrophiesWithStreak})`,
      `• Streak Acceleration: +${calculation.accelerationPct}% faster progression`,
      ``,
      `--- TARGET ROAD TO ${calculation.validTarget} ---`,
      `• Wins Needed WITH Consecutive Streak: ${calculation.winsToTargetWithStreak} wins`,
      `• Wins Needed WITHOUT Streak: ${calculation.winsToTargetWithoutStreak} wins`,
      `• Matches Saved By Streak: ${calculation.winsSavedByStreak} fewer matches!`,
      ``,
      `--- RISK / LOSS IMPACT ---`,
      `• Next Win Yields: +${calculation.baseWin + calculation.nextBonusIfWon} trophies (+${calculation.nextBonusIfWon} streak bonus)`,
      `• A Loss Drops: -${calculation.lossPenalty} trophies and RESETS streak to 0`,
      `• Swing / Opportunity Cost of Loss: ${calculation.opportunityCostOfLoss} trophies`,
      `*Streak bonuses cap at +10 per win (Streak 11+). Active below 2,000 trophies (Prestige 2).*`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleReset = () => {
    setCurrentTrophies(650);
    setTargetTrophies(800);
    setCurrentStreak(2);
    setPlannedWins(10);
    setMode('3v3');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/20 text-slate-300 text-xs sm:text-sm flex items-start gap-3">
        <Flame className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-200">
            Brawl Stars Win Streak Trophy Multiplier Calculator
          </p>
          <p className="text-slate-400 leading-relaxed">
            Win Streaks grant up to <strong>+10 bonus trophies per win</strong> starting from your 2nd consecutive victory (Streak 2: +1 up to Streak 11+: +10 MAX). Active below 2,000 trophies (Prestige 2). Calculate how fast your streak accelerates your trophy push and evaluate the cost of losing.
          </p>
        </div>
      </div>

      {/* Main Interactive Box */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl space-y-6">
        {/* Controls Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-amber-500/30 flex items-center justify-center">
              <Flame className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Win Streak Trophy Calculator
              </h2>
              <p className="text-xs text-slate-400">
                Simulate streak pushes, bonus trophies, and match count savings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700/60 transition"
              title="Copy Streak Plan Summary"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Plan'}
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800/60 hover:bg-zinc-700/60 text-slate-400 hover:text-slate-200 border border-zinc-700/40 transition"
              title="Reset to default values"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Input Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Current Trophies */}
          <div className="md:col-span-3 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Current Trophies
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="50000"
                value={currentTrophies}
                onChange={e => setCurrentTrophies(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-mono text-sm focus:outline-none focus:border-amber-400"
              />
              <Trophy className="w-4 h-4 text-amber-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Target Trophies */}
          <div className="md:col-span-3 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Target Goal Trophies
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="50000"
                value={targetTrophies}
                onChange={e => setTargetTrophies(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-mono text-sm focus:outline-none focus:border-amber-400"
              />
              <TrendingUp className="w-4 h-4 text-emerald-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Current Active Streak */}
          <div className="md:col-span-3 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Current Win Streak
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="50"
                value={currentStreak}
                onChange={e => setCurrentStreak(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-mono text-sm focus:outline-none focus:border-amber-400"
              />
              <Flame className="w-4 h-4 text-rose-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Planned Wins in Run */}
          <div className="md:col-span-3 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Wins Planned to Simulate
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={plannedWins}
              onChange={e => setPlannedWins(Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1)))}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-mono text-sm focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Mode Selector & Quick Presets */}
          <div className="md:col-span-6 space-y-2">
            <span className="block text-xs font-semibold text-slate-400">Game Mode</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('3v3')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition border ${
                  mode === '3v3'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-zinc-800/60 border-zinc-700/60 text-slate-300 hover:bg-zinc-700'
                }`}
              >
                3v3 Modes (+10 Base)
              </button>
              <button
                type="button"
                onClick={() => setMode('solo-showdown')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition border ${
                  mode === 'solo-showdown'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-zinc-800/60 border-zinc-700/60 text-slate-300 hover:bg-zinc-700'
                }`}
              >
                Solo Showdown
              </button>
              <button
                type="button"
                onClick={() => setMode('duo-showdown')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition border ${
                  mode === 'duo-showdown'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-zinc-800/60 border-zinc-700/60 text-slate-300 hover:bg-zinc-700'
                }`}
              >
                Duo Showdown
              </button>
            </div>
          </div>

          <div className="md:col-span-6 space-y-2">
            <span className="block text-xs font-semibold text-slate-400">Target Presets</span>
            <div className="flex flex-wrap gap-1.5">
              {targetPresets.map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetTrophies(preset)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition border ${
                    targetTrophies === preset
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                      : 'bg-zinc-800/60 border-zinc-700/60 text-slate-300 hover:bg-zinc-700'
                  }`}
                >
                  {preset} Trophies
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Hero Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
              <Flame className="w-3.5 h-3.5" />
              Bonus Trophies Earned
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-300 mt-1">
              +{calculation.totalStreakBonusEarned}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Across {calculation.totalWinsSimulated} planned wins
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              Total Push Gain
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">
              +{calculation.trophiesGainedWithStreak}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              vs +{calculation.trophiesGainedWithoutStreak} without streak (+{calculation.accelerationPct}%)
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-violet-400 font-medium">
              <Trophy className="w-3.5 h-3.5" />
              Wins to Target ({calculation.validTarget})
            </div>
            <div className="text-xl sm:text-2xl font-black text-violet-300 mt-1">
              {calculation.winsToTargetWithStreak}
              <span className="text-xs font-normal text-slate-400 ml-1">wins</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Saves {calculation.winsSavedByStreak} matches vs flat grind
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-rose-400 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" />
              Loss Opportunity Cost
            </div>
            <div className="text-xl sm:text-2xl font-black text-rose-400 mt-1">
              {calculation.opportunityCostOfLoss}
              <span className="text-xs font-normal text-slate-400 ml-1">trophies</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              -{calculation.lossPenalty} loss + forfeit +{calculation.baseWin + calculation.nextBonusIfWon}
            </div>
          </div>
        </div>

        {/* Win Streak Schedule & Risk Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Win Streak Bonus Table */}
          <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                Win Streak Bonus Tiers
              </h3>
              <span className="text-[11px] text-slate-500">Max +10 Trophy Cap (Below 2,000 Trophies)</span>
            </div>

            <div className="space-y-1.5">
              {STREAK_BONUS_TIERS.map(tier => {
                const isCurrent = calculation.startingStreak === tier.streakCount;
                return (
                  <div
                    key={tier.streakCount}
                    className={`flex items-center justify-between p-2 rounded-lg text-xs transition border ${
                      isCurrent
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-zinc-900 border-zinc-800/80 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold">Streak {tier.streakCount}</span>
                      <span className="text-[11px] text-slate-400">({tier.label})</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="font-bold text-emerald-400">
                        {tier.bonusTrophies > 0 ? `+${tier.bonusTrophies} Bonus` : 'Base Only'}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400 text-black font-extrabold">
                          ACTIVE
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Risk & Loss Penalty Mechanics */}
          <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                Streak Break Risk & Loss Penalty
              </h3>
              <span className="text-[11px] text-slate-500">Bracket: {calculation.validCurrent} Trophies</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between items-center">
                <span className="text-slate-300">Loss Penalty at Current Bracket</span>
                <span className="font-mono font-bold text-rose-400">
                  -{calculation.lossPenalty} Trophies
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between items-center">
                <span className="text-slate-300">Streak Reset on Defeat</span>
                <span className="font-mono font-bold text-rose-300">
                  Resets to 0 Streak
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between items-center">
                <span className="text-slate-300">Next Win Potential</span>
                <span className="font-mono font-bold text-emerald-400">
                  +{calculation.baseWin + calculation.nextBonusIfWon} Trophies
                </span>
              </div>

              <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-500/30 text-[11px] text-rose-200 leading-relaxed">
                <strong>Defeat Opportunity Cost:</strong> Losing the upcoming match drops you by{' '}
                <strong>-{calculation.lossPenalty} trophies</strong> and erases your streak bonus, producing a net swing of{' '}
                <strong>{calculation.opportunityCostOfLoss} trophies</strong> compared to winning.
              </div>
            </div>
          </div>
        </div>

        {/* Match-by-Match Simulation Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-violet-400" />
              Match-by-Match Simulation ({calculation.totalWinsSimulated} Consecutive Victories)
            </h3>
            <span className="text-[11px] text-slate-500">Projected Trophy Progression</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-800 max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 sticky top-0 text-slate-400 font-semibold border-b border-zinc-800 z-10">
                <tr>
                  <th className="py-2.5 px-3">Match</th>
                  <th className="py-2.5 px-3">Streak</th>
                  <th className="py-2.5 px-3">Base Gain</th>
                  <th className="py-2.5 px-3">Streak Bonus</th>
                  <th className="py-2.5 px-3">Total Gain</th>
                  <th className="py-2.5 px-3">End Trophies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-slate-300">
                {calculation.matchHistory.map(row => (
                  <tr key={row.matchIndex} className="hover:bg-zinc-800/30 transition">
                    <td className="py-2 px-3 font-semibold text-white">
                      #{row.matchIndex}
                    </td>
                    <td className="py-2 px-3 font-mono">
                      <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-amber-300 text-[10px] font-bold">
                        Streak {row.streakAfter}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-400">
                      +{row.baseGain}
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-amber-400">
                      +{row.bonusGain}
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-emerald-300">
                      +{row.totalGain}
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-white">
                      {row.runningTrophies}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Disclaimers Box */}
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-[11px] text-slate-500 space-y-1">
        <p className="font-semibold text-slate-400">
          * Win Streak Mechanics Disclaimer
        </p>
        <p>
          Brawl Stars Win Streak bonuses cap at +10 extra trophies per win (at Streak 11 and higher). Streak bonuses apply below 2,000 trophies (Prestige 2) and turn off at 2,000+ trophies under the Prestige system. In Solo Showdown, ranks 1–4 are treated as victories for maintaining streaks. Trophy gains and losses are reference estimates that vary by specific rank bracket.
        </p>
      </div>
    </div>
  );
}
