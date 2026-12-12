/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Flame,
  Info,
  Swords,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';

export type BrawlModeId = '3v3' | 'solo-showdown';

interface RankThresholdRow {
  tierLabel: string;
  minTrophies: number;
  maxTrophiesLabel: string;
  estWinGain3v3: string;
  estLossDrop3v3: string;
  estShowdownTop1: string;
  note: string;
}

const RANK_THRESHOLDS_TABLE: RankThresholdRow[] = [
  {
    tierLabel: 'Tier 1 – 10',
    minTrophies: 0,
    maxTrophiesLabel: '0 – 199',
    estWinGain3v3: '+8 (plus streaks)',
    estLossDrop3v3: '0 to -2',
    estShowdownTop1: '+10 (Top 4 safe)',
    note: 'Early climb; low or zero loss penalties with bot/beginner lobbies.',
  },
  {
    tierLabel: 'Tier 11 – 20',
    minTrophies: 200,
    maxTrophiesLabel: '200 – 399',
    estWinGain3v3: '+8 (plus streaks)',
    estLossDrop3v3: '-3 to -5',
    estShowdownTop1: '+10',
    note: 'Core progression; ~50% win rate climbs steadily with win streaks.',
  },
  {
    tierLabel: 'Tier 21 – 30',
    minTrophies: 400,
    maxTrophiesLabel: '400 – 599',
    estWinGain3v3: '+8 (plus streaks)',
    estLossDrop3v3: '-5 to -6',
    estShowdownTop1: '+10',
    note: 'Mid-ladder; Power 9+ Gadgets and Star Powers become impactful.',
  },
  {
    tierLabel: 'Tier 31 – 40',
    minTrophies: 600,
    maxTrophiesLabel: '600 – 799',
    estWinGain3v3: '+8 (plus streaks)',
    estLossDrop3v3: '-6 to -7',
    estShowdownTop1: '+10',
    note: 'Competitive grind; maintaining 55%+ win rate speeds up push.',
  },
  {
    tierLabel: 'Tier 41 – 50',
    minTrophies: 800,
    maxTrophiesLabel: '800 – 999',
    estWinGain3v3: '+8 (streaks up to 1,000)',
    estLossDrop3v3: '-7 to -8',
    estShowdownTop1: '+10',
    note: 'Final push to 1,000 Tier Max; Power 11 + Gears strongly favored.',
  },
  {
    tierLabel: 'Tier Max (Seasonal)',
    minTrophies: 1000,
    maxTrophiesLabel: '1,000+',
    estWinGain3v3: '+6 to +8 (no streak >1k)',
    estLossDrop3v3: '-8 to -12+',
    estShowdownTop1: '+8 to +10',
    note: 'Trophies above 1,000 feed seasonal Trophy Boxes and reset back to 1,000.',
  },
];

function getBrawlerTierInfo(trophies: number): {
  tierName: string;
  tierNumber: number;
  currentFloor: number;
  nextTierThreshold: number;
  trophiesToNext: number;
} {
  const safe = Math.max(0, Math.floor(trophies));
  if (safe >= 1000) {
    const nextBoxStep = Math.floor(safe / 100) * 100 + 100;
    return {
      tierName: 'Tier Max (1,000+)',
      tierNumber: 50,
      currentFloor: 1000,
      nextTierThreshold: nextBoxStep,
      trophiesToNext: nextBoxStep - safe,
    };
  }
  const tierIndex = Math.min(49, Math.floor(safe / 20));
  const tierNumber = tierIndex + 1;
  const currentFloor = tierIndex * 20;
  const nextTierThreshold = tierNumber * 20;
  return {
    tierName: `Tier ${tierNumber}`,
    tierNumber,
    currentFloor,
    nextTierThreshold,
    trophiesToNext: Math.max(1, nextTierThreshold - safe),
  };
}

function addDaysFormatted(days: number): string {
  if (!Number.isFinite(days) || days < 0) return 'N/A';
  const d = new Date();
  d.setDate(d.getDate() + Math.ceil(days));
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function BrawlStarsTrophyPlanner() {
  const [scope, setScope] = useState<'brawler' | 'total'>('brawler');
  const [mode, setMode] = useState<BrawlModeId>('3v3');
  const [currentBrawlerTrophies, setCurrentBrawlerTrophies] = useState<number>(620);
  const [targetBrawlerTrophies, setTargetBrawlerTrophies] = useState<number>(1000);
  const [currentTotalTrophies, setCurrentTotalTrophies] = useState<number>(24500);
  const [targetTotalTrophies, setTargetTotalTrophies] = useState<number>(30000);
  const [avgGainPerWin, setAvgGainPerWin] = useState<number>(8);
  const [avgLossPerLoss, setAvgLossPerLoss] = useState<number>(6);
  const [winRatePct, setWinRatePct] = useState<number>(58);
  const [streakBonusAvg, setStreakBonusAvg] = useState<number>(0.8);
  const [matchesPerDay, setMatchesPerDay] = useState<number>(12);

  const handleModeSwitch = (nextMode: BrawlModeId) => {
    setMode(nextMode);
    if (nextMode === '3v3') {
      setAvgGainPerWin(8);
      setAvgLossPerLoss(6);
      setStreakBonusAvg(0.8);
    } else {
      // Solo Showdown average Top-1/Top-4 vs early elimination
      setAvgGainPerWin(7);
      setAvgLossPerLoss(5);
      setStreakBonusAvg(0.5);
    }
  };

  const brawlerTier = useMemo(
    () => getBrawlerTierInfo(currentBrawlerTrophies),
    [currentBrawlerTrophies]
  );

  const plan = useMemo(() => {
    const startTrophies =
      scope === 'brawler' ? currentBrawlerTrophies : currentTotalTrophies;
    const goalTrophies =
      scope === 'brawler' ? targetBrawlerTrophies : targetTotalTrophies;
    const trophiesNeeded = Math.max(0, goalTrophies - startTrophies);

    const winProb = Math.min(1, Math.max(0, winRatePct / 100));
    const lossProb = 1 - winProb;

    const effectiveStreak =
      scope === 'brawler' && currentBrawlerTrophies >= 1000 ? 0 : Math.max(0, streakBonusAvg);

    const expectedWinContribution = winProb * Math.max(0, avgGainPerWin);
    const expectedLossContribution = lossProb * Math.max(0, avgLossPerLoss);
    const netTrophiesPerMatch =
      expectedWinContribution - expectedLossContribution + effectiveStreak * winProb;

    const matchesNeeded =
      trophiesNeeded === 0
        ? 0
        : netTrophiesPerMatch > 0
        ? Math.ceil(trophiesNeeded / netTrophiesPerMatch)
        : Infinity;

    const winsNeeded =
      matchesNeeded === 0
        ? 0
        : Number.isFinite(matchesNeeded)
        ? Math.ceil(matchesNeeded * winProb)
        : Infinity;

    const daysNeeded =
      matchesNeeded === 0
        ? 0
        : Number.isFinite(matchesNeeded) && matchesPerDay > 0
        ? matchesNeeded / matchesPerDay
        : Infinity;

    const breakEvenWinRatePct =
      avgGainPerWin + avgLossPerLoss > 0
        ? (avgLossPerLoss / (avgGainPerWin + avgLossPerLoss)) * 100
        : 50;

    return {
      startTrophies,
      goalTrophies,
      trophiesNeeded,
      netTrophiesPerMatch,
      matchesNeeded,
      winsNeeded,
      daysNeeded,
      breakEvenWinRatePct,
      effectiveStreak,
    };
  }, [
    scope,
    currentBrawlerTrophies,
    targetBrawlerTrophies,
    currentTotalTrophies,
    targetTotalTrophies,
    winRatePct,
    avgGainPerWin,
    avgLossPerLoss,
    streakBonusAvg,
    matchesPerDay,
  ]);

  return (
    <div className="space-y-6">
      {/* Estimate Disclaimer Banner */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200">
        <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold">Estimated Trophy &amp; Tier Figures:</span> Per-match trophy gains, loss penalties, win streak bonuses, and rank thresholds are estimates that vary by Brawler trophy bracket, Solo Showdown placement (1st–10th), Underdog bonuses, and seasonal Supercell updates.
        </p>
      </div>

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Inputs */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-5">
          {/* Goal Scope + Mode Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center rounded-xl bg-zinc-950 border border-zinc-800 p-1 text-xs">
              <button
                type="button"
                onClick={() => setScope('brawler')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  scope === 'brawler'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Brawler Push
              </button>
              <button
                type="button"
                onClick={() => setScope('total')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  scope === 'total'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Total Account Push
              </button>
            </div>

            <div className="flex items-center rounded-xl bg-zinc-950 border border-zinc-800 p-1 text-xs">
              <button
                type="button"
                onClick={() => handleModeSwitch('3v3')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  mode === '3v3'
                    ? 'bg-violet-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                3v3 Modes
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('solo-showdown')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  mode === 'solo-showdown'
                    ? 'bg-violet-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Solo Showdown
              </button>
            </div>
          </div>

          {/* Trophies Inputs */}
          {scope === 'brawler' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-zinc-300">
                  Current Brawler Trophies
                </span>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  value={currentBrawlerTrophies}
                  onChange={(e) =>
                    setCurrentBrawlerTrophies(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm font-bold text-white focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-zinc-300">
                  Target Brawler Trophies
                </span>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  value={targetBrawlerTrophies}
                  onChange={(e) =>
                    setTargetBrawlerTrophies(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm font-bold text-emerald-300 focus:border-amber-500 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[500, 750, 1000, 1200].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTargetBrawlerTrophies(preset)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                        targetBrawlerTrophies === preset
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {preset === 1000 ? '1,000 (Max)' : preset}
                    </button>
                  ))}
                </div>
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-zinc-300">
                  Current Total Account Trophies
                </span>
                <input
                  type="number"
                  min={0}
                  max={200000}
                  step={100}
                  value={currentTotalTrophies}
                  onChange={(e) =>
                    setCurrentTotalTrophies(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm font-bold text-white focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-zinc-300">
                  Target Total Account Trophies
                </span>
                <input
                  type="number"
                  min={0}
                  max={200000}
                  step={100}
                  value={targetTotalTrophies}
                  onChange={(e) =>
                    setTargetTotalTrophies(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm font-bold text-emerald-300 focus:border-amber-500 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[20000, 30000, 50000, 70000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTargetTotalTrophies(preset)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                        targetTotalTrophies === preset
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {(preset / 1000).toFixed(0)}k
                    </button>
                  ))}
                </div>
              </label>
            </div>
          )}

          {/* Avg Win Gain / Loss Drop */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-800/80">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">
                Est. Trophies / Win
              </span>
              <input
                type="number"
                min={1}
                max={15}
                step={0.5}
                value={avgGainPerWin}
                onChange={(e) => setAvgGainPerWin(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-emerald-300 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">
                Est. Trophies Lost / Loss
              </span>
              <input
                type="number"
                min={0}
                max={15}
                step={0.5}
                value={avgLossPerLoss}
                onChange={(e) => setAvgLossPerLoss(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-rose-300 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">
                Est. Win Streak Bonus
              </span>
              <input
                type="number"
                min={0}
                max={5}
                step={0.2}
                value={streakBonusAvg}
                onChange={(e) => setStreakBonusAvg(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-amber-300 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          {/* Win Rate & Matches / Day */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-800/80">
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">
                  {mode === '3v3' ? 'Estimated Win Rate' : 'Est. Positive Placement Rate'}
                </span>
                <span className="font-bold text-white">{winRatePct}%</span>
              </div>
              <input
                type="range"
                min={25}
                max={95}
                step={1}
                value={winRatePct}
                onChange={(e) => setWinRatePct(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <span className="text-[11px] text-zinc-500 block">
                Break-even without streaks: ~{plan.breakEvenWinRatePct.toFixed(1)}%
              </span>
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">Matches Per Day</span>
                <span className="font-bold text-white">{matchesPerDay} / day</span>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                step={1}
                value={matchesPerDay}
                onChange={(e) => setMatchesPerDay(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Right: Output Summary */}
        <div className="lg:col-span-5 space-y-4">
          {/* Current Rank & Next Tier */}
          <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-amber-950/25 to-zinc-950 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                {scope === 'brawler' ? 'Current Brawler Tier (Est.)' : 'Featured Brawler Tier'}
              </span>
              <span className="text-xs font-bold text-zinc-300">
                {currentBrawlerTrophies.toLocaleString()} Trophies
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {brawlerTier.tierName}
            </div>
            <div className="text-xs text-zinc-300 flex items-center justify-between">
              <span>
                Trophies to {currentBrawlerTrophies >= 1000 ? `${brawlerTier.nextTierThreshold} Box Tier` : `Tier ${brawlerTier.tierNumber + 1}`}:
              </span>
              <span className="font-bold text-amber-300">
                +{brawlerTier.trophiesToNext} trophies
              </span>
            </div>
          </div>

          {/* Net Trophies / Match & Remaining */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Net / Match (Est.)
              </div>
              <div
                className={`text-2xl font-extrabold ${
                  plan.netTrophiesPerMatch > 0
                    ? 'text-emerald-300'
                    : plan.netTrophiesPerMatch < 0
                    ? 'text-rose-400'
                    : 'text-zinc-300'
                }`}
              >
                {plan.netTrophiesPerMatch >= 0 ? '+' : ''}
                {plan.netTrophiesPerMatch.toFixed(2)}
              </div>
              <div className="text-[11px] text-zinc-500">trophies / game avg</div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-sky-400" /> Goal Gap
              </div>
              <div className="text-2xl font-extrabold text-white">
                +{plan.trophiesNeeded.toLocaleString()}
              </div>
              <div className="text-[11px] text-zinc-500">
                to {plan.goalTrophies.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Matches, Wins & Days Estimate */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
              <Swords className="w-4 h-4 text-violet-400" />
              Estimated Climb Pace
            </div>

            {plan.trophiesNeeded === 0 ? (
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/40 p-3.5 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                Target trophy count already reached!
              </div>
            ) : plan.netTrophiesPerMatch <= 0 ? (
              <div className="rounded-xl bg-rose-950/30 border border-rose-500/40 p-3.5 text-xs text-rose-200">
                Net trophies per match is {plan.netTrophiesPerMatch.toFixed(2)}. Raise your win rate above ~{plan.breakEvenWinRatePct.toFixed(0)}% (or play with win streaks / favorable mode) to climb positively.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl bg-zinc-950/85 border border-zinc-800 p-3">
                  <div className="text-zinc-400 text-[11px]">Est. Matches</div>
                  <div className="text-lg font-extrabold text-white mt-0.5">
                    {plan.matchesNeeded.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-950/85 border border-zinc-800 p-3">
                  <div className="text-zinc-400 text-[11px]">Est. Wins</div>
                  <div className="text-lg font-extrabold text-emerald-300 mt-0.5">
                    {plan.winsNeeded.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-950/85 border border-zinc-800 p-3">
                  <div className="text-zinc-400 text-[11px]">Est. Days</div>
                  <div className="text-lg font-extrabold text-amber-300 mt-0.5">
                    {Math.ceil(plan.daysNeeded)}d
                  </div>
                </div>
              </div>
            )}

            {plan.trophiesNeeded > 0 && plan.netTrophiesPerMatch > 0 && (
              <div className="text-[11px] text-zinc-400 flex items-center justify-between pt-1 border-t border-zinc-800/80">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-sky-400" /> Est. Target Date:
                </span>
                <span className="font-bold text-zinc-200">
                  {addDaysFormatted(plan.daysNeeded)} ({matchesPerDay} matches/day)
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rank Thresholds Reference Table */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/65 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">
              Brawl Stars Brawler Rank Thresholds &amp; Trophy Swings (Estimates)
            </h3>
          </div>
          <span className="text-xs text-zinc-400">
            20 Trophies per Tier up to 1,000 Tier Max
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">Rank Bracket</th>
                <th className="px-4 py-3 font-semibold">Trophy Range</th>
                <th className="px-4 py-3 font-semibold">Est. 3v3 Win</th>
                <th className="px-4 py-3 font-semibold">Est. 3v3 Loss</th>
                <th className="px-4 py-3 font-semibold">Solo Showdown #1</th>
                <th className="px-4 py-3 font-semibold">Climb Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 bg-zinc-900/40 text-zinc-200">
              {RANK_THRESHOLDS_TABLE.map((row) => {
                const isActive =
                  scope === 'brawler' &&
                  currentBrawlerTrophies >= row.minTrophies &&
                  (row.minTrophies === 1000 || currentBrawlerTrophies < row.minTrophies + 200);
                return (
                  <tr key={row.tierLabel} className={isActive ? 'bg-amber-950/30' : undefined}>
                    <td className="px-4 py-2.5 font-bold text-white whitespace-nowrap">
                      {row.tierLabel}
                      {isActive && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px]">
                          Current
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-amber-300 whitespace-nowrap">
                      {row.maxTrophiesLabel}
                    </td>
                    <td className="px-4 py-2.5 text-emerald-300 whitespace-nowrap">
                      {row.estWinGain3v3}
                    </td>
                    <td className="px-4 py-2.5 text-rose-300 whitespace-nowrap">
                      {row.estLossDrop3v3}
                    </td>
                    <td className="px-4 py-2.5 text-sky-300 whitespace-nowrap">
                      {row.estShowdownTop1}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-400">{row.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
