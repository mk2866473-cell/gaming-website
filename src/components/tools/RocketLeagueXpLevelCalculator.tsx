/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';

const STANDARD_XP_PER_LEVEL = 20000;
const EST_XP_PER_WEEKLY_CHALLENGE = 15000;
const EST_XP_PER_SEASON_CHALLENGE = 15000;
const EST_DAILY_WIN_BONUS_XP = 2000;
const SEASON_DAYS = 84;

interface MatchPreset {
  id: string;
  label: string;
  avgXp: number;
  note: string;
}

const MATCH_XP_PRESETS: MatchPreset[] = [
  {
    id: 'casual',
    label: 'Casual / Solo (~1,250 XP)',
    avgXp: 1250,
    note: 'Standard 5-min match without Rocket Pass Premium or party boost',
  },
  {
    id: 'ranked',
    label: 'Ranked Average (~1,650 XP)',
    avgXp: 1650,
    note: 'Full match completion + moderate score + consecutive match bonus',
  },
  {
    id: 'premium',
    label: 'Pass + Party (~2,600 XP)',
    avgXp: 2600,
    note: 'Rocket Pass Premium XP boost (+50–80%) + Party XP bonus',
  },
  {
    id: 'double',
    label: '2XP Event (~3,800 XP)',
    avgXp: 3800,
    note: 'Double XP weekend combined with Pass & consecutive bonuses',
  },
];

function getEstimatedXpForLevel(level: number): number {
  if (level >= 20) return STANDARD_XP_PER_LEVEL;
  // Early levels 1–19 scale roughly from 1,500 XP toward 19,000 XP
  const clamped = Math.max(1, Math.min(19, Math.floor(level)));
  return 1500 + Math.round(((clamped - 1) / 18) * 17500);
}

function getCumulativeXpBetweenLevels(
  startLevel: number,
  currentXpIntoLevel: number,
  targetLevel: number
): number {
  if (targetLevel <= startLevel) return 0;
  let total = Math.max(0, getEstimatedXpForLevel(startLevel) - currentXpIntoLevel);
  for (let lvl = startLevel + 1; lvl < targetLevel; lvl++) {
    total += getEstimatedXpForLevel(lvl);
  }
  return total;
}

function solveMilestoneTiming(
  rawXp: number,
  effectiveDailyXp: number,
  seasonChallengePoolXp: number
): { days: number; netMatchAndWeeklyXp: number; seasonApplied: number } {
  if (rawXp <= 0) {
    return { days: 0, netMatchAndWeeklyXp: 0, seasonApplied: 0 };
  }
  const seasonDailyRate = seasonChallengePoolXp / SEASON_DAYS;
  const maxXpWithinSeason = effectiveDailyXp * SEASON_DAYS + seasonChallengePoolXp;
  if (seasonChallengePoolXp > 0 && rawXp <= maxXpWithinSeason) {
    const combinedRate = effectiveDailyXp + seasonDailyRate;
    const days = combinedRate > 0 ? rawXp / combinedRate : Infinity;
    const seasonApplied = Number.isFinite(days)
      ? Math.min(seasonChallengePoolXp, Math.round(seasonDailyRate * days))
      : 0;
    return {
      days,
      netMatchAndWeeklyXp: Math.max(0, rawXp - seasonApplied),
      seasonApplied,
    };
  }
  const remainingAfterSeason = Math.max(0, rawXp - seasonChallengePoolXp);
  const days = effectiveDailyXp > 0 ? remainingAfterSeason / effectiveDailyXp : Infinity;
  return {
    days,
    netMatchAndWeeklyXp: remainingAfterSeason,
    seasonApplied: seasonChallengePoolXp,
  };
}

function formatNumber(n: number): string {
  return Math.round(n).toLocaleString();
}

function addDaysLabel(days: number): string {
  if (!Number.isFinite(days) || days < 0) return 'N/A';
  const rounded = Math.ceil(days);
  const d = new Date();
  d.setDate(d.getDate() + rounded);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function RocketLeagueXpLevelCalculator() {
  const [currentLevel, setCurrentLevel] = useState<number>(140);
  const [xpProgress, setXpProgress] = useState<number>(8500);
  const [currentTier, setCurrentTier] = useState<number>(32);
  const [targetLevel, setTargetLevel] = useState<number>(200);
  const [targetTier, setTargetTier] = useState<number>(110);
  const [matchesPerDay, setMatchesPerDay] = useState<number>(6);
  const [avgXpPerMatch, setAvgXpPerMatch] = useState<number>(1650);
  const [dailyWinBonuses, setDailyWinBonuses] = useState<number>(2);
  const [weeklyChallengesPerWeek, setWeeklyChallengesPerWeek] = useState<number>(4);
  const [seasonChallengesPlanned, setSeasonChallengesPlanned] = useState<number>(12);

  const currentLevelCap = useMemo(() => getEstimatedXpForLevel(currentLevel), [currentLevel]);
  const safeXpProgress = Math.min(Math.max(0, xpProgress), Math.max(0, currentLevelCap - 1));

  const calculations = useMemo(() => {
    const xpToNextLevel = Math.max(0, currentLevelCap - safeXpProgress);
    const levelProgressPct = Math.min(
      100,
      Math.max(0, Math.round((safeXpProgress / currentLevelCap) * 100))
    );

    const dailyMatchXp = Math.max(0, matchesPerDay) * Math.max(0, avgXpPerMatch);
    const dailyWinXp = Math.min(3, Math.max(0, dailyWinBonuses)) * EST_DAILY_WIN_BONUS_XP;
    const dailyBaseXp = dailyMatchXp + dailyWinXp;

    const weeklyMatchAndWinXp = dailyBaseXp * 7;
    const weeklyChallengeXp =
      Math.max(0, weeklyChallengesPerWeek) * EST_XP_PER_WEEKLY_CHALLENGE;
    const totalWeeklyXp = weeklyMatchAndWinXp + weeklyChallengeXp;
    const effectiveDailyXp = totalWeeklyXp / 7;

    const tiersPerWeek = totalWeeklyXp / STANDARD_XP_PER_LEVEL;
    const levelsPerWeek = totalWeeklyXp / STANDARD_XP_PER_LEVEL;

    const seasonChallengePoolXp =
      Math.max(0, seasonChallengesPlanned) * EST_XP_PER_SEASON_CHALLENGE;

    // Target Tier XP calculation (each Rocket Pass tier = est. 20,000 XP)
    const tiersRemaining = Math.max(0, targetTier - currentTier);
    const rawXpForTargetTier =
      tiersRemaining === 0
        ? 0
        : Math.max(0, STANDARD_XP_PER_LEVEL - safeXpProgress) +
          Math.max(0, tiersRemaining - 1) * STANDARD_XP_PER_LEVEL;
    const tierTiming = solveMilestoneTiming(
      rawXpForTargetTier,
      effectiveDailyXp,
      seasonChallengePoolXp
    );

    // Target Level XP calculation
    const rawXpForTargetLevel = getCumulativeXpBetweenLevels(
      currentLevel,
      safeXpProgress,
      targetLevel
    );
    const levelTiming = solveMilestoneTiming(
      rawXpForTargetLevel,
      effectiveDailyXp,
      seasonChallengePoolXp
    );

    const matchesToNextLevel =
      avgXpPerMatch > 0 ? Math.ceil(xpToNextLevel / avgXpPerMatch) : Infinity;

    return {
      xpToNextLevel,
      levelProgressPct,
      dailyMatchXp,
      dailyWinXp,
      dailyBaseXp,
      weeklyMatchAndWinXp,
      weeklyChallengeXp,
      totalWeeklyXp,
      effectiveDailyXp,
      tiersPerWeek,
      levelsPerWeek,
      seasonChallengePoolXp,
      tiersRemaining,
      rawXpForTargetTier,
      netXpForTargetTier: tierTiming.netMatchAndWeeklyXp,
      seasonAppliedToTargetTier: tierTiming.seasonApplied,
      rawXpForTargetLevel,
      netXpForTargetLevel: levelTiming.netMatchAndWeeklyXp,
      daysToTargetTier: tierTiming.days,
      daysToTargetLevel: levelTiming.days,
      matchesToNextLevel,
    };
  }, [
    currentLevelCap,
    safeXpProgress,
    matchesPerDay,
    avgXpPerMatch,
    dailyWinBonuses,
    weeklyChallengesPerWeek,
    seasonChallengesPlanned,
    targetTier,
    currentTier,
    currentLevel,
    targetLevel,
  ]);

  const plannerRows = useMemo(() => {
    const baseMilestones = [
      { tier: 20, label: 'Early Pass Rewards & XP Boosts' },
      { tier: 45, label: 'Mid-Pass Wheels & Goal Explosions' },
      { tier: 70, label: 'Base Rocket Pass Complete (All Core Tiers)' },
      { tier: 110, label: 'Full Credits Recovered (Est. Tier 110)' },
      { tier: 150, label: 'Pro Tiers — Painted Variants' },
      { tier: 200, label: 'Deep Pro Tiers — Extended Painted Set' },
      { tier: 250, label: 'Collector Milestone Tier' },
    ];

    const customSet = new Set(baseMilestones.map((m) => m.tier));
    const combined = [...baseMilestones];
    if (!customSet.has(targetTier) && targetTier >= 1) {
      combined.push({ tier: targetTier, label: 'Your Selected Target Tier' });
    }
    combined.sort((a, b) => a.tier - b.tier);

    return combined.map((m) => {
      const tiersLeft = Math.max(0, m.tier - currentTier);
      const rawXp =
        tiersLeft === 0
          ? 0
          : Math.max(0, STANDARD_XP_PER_LEVEL - safeXpProgress) +
            Math.max(0, tiersLeft - 1) * STANDARD_XP_PER_LEVEL;
      const timing = solveMilestoneTiming(
        rawXp,
        calculations.effectiveDailyXp,
        calculations.seasonChallengePoolXp
      );

      const status =
        m.tier <= currentTier
          ? 'Unlocked'
          : m.tier === targetTier
          ? 'Your Target'
          : 'Upcoming';

      return {
        ...m,
        tiersLeft,
        rawXp,
        netXp: timing.netMatchAndWeeklyXp,
        seasonApplied: timing.seasonApplied,
        days: timing.days,
        etaDate: timing.days === 0 ? 'Reached' : addDaysLabel(timing.days),
        status,
      };
    });
  }, [
    targetTier,
    currentTier,
    safeXpProgress,
    calculations.seasonChallengePoolXp,
    calculations.effectiveDailyXp,
  ]);

  return (
    <div className="space-y-6">
      {/* Estimate Transparency Notice */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200">
        <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold">Community-Estimated XP Model:</span> All XP figures, daily win bonuses (~2,000 est. XP), challenge payouts (~15,000 est. XP, paced across a ~12-week / 84-day season rather than deducted all on Day 1), early-level thresholds (Levels 1–19 use an approximated 1,500–19,000 est. XP ramp), and Tier / Level 20+ thresholds (20,000 est. XP) are estimates and shift with 2XP events and Pass boosts.
        </p>
      </div>

      {/* Inputs + Live Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Input Controls */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              Account &amp; Match Pace Inputs
            </h3>
            <span className="text-[11px] text-zinc-400">20,000 est. XP / Tier</span>
          </div>

          {/* Current Level, Progress, Tier */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Current Account Level</span>
              <input
                type="number"
                min={1}
                max={9999}
                value={currentLevel}
                onChange={(e) => setCurrentLevel(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-white focus:border-violet-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">
                XP Progress (0–{formatNumber(currentLevelCap - 1)}
                {currentLevel < 20 ? ' · Est. Early Ramp' : ''})
              </span>
              <input
                type="number"
                min={0}
                max={currentLevelCap - 1}
                step={250}
                value={safeXpProgress}
                onChange={(e) =>
                  setXpProgress(Math.max(0, Math.min(currentLevelCap - 1, Number(e.target.value) || 0)))
                }
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-white focus:border-violet-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Current Rocket Pass Tier</span>
              <input
                type="number"
                min={1}
                max={1000}
                value={currentTier}
                onChange={(e) => setCurrentTier(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-white focus:border-violet-500 focus:outline-none"
              />
            </label>
          </div>

          {/* Target Level & Target Tier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Target Account Level</span>
              <input
                type="number"
                min={1}
                max={9999}
                value={targetLevel}
                onChange={(e) => setTargetLevel(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-sky-300 focus:border-violet-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Target Rocket Pass Tier</span>
              <input
                type="number"
                min={1}
                max={1000}
                value={targetTier}
                onChange={(e) => setTargetTier(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-emerald-300 focus:border-violet-500 focus:outline-none"
              />
            </label>
          </div>

          {/* Quick Avg XP Presets */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-zinc-300 block">
              Match XP Rate Preset (Est. XP / Match)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MATCH_XP_PRESETS.map((preset) => {
                const active = avgXpPerMatch === preset.avgXp;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAvgXpPerMatch(preset.avgXp)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-violet-500 bg-violet-600/20 text-white'
                        : 'border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="text-[11px] font-bold leading-tight">{preset.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Match Pace & Avg XP */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">Matches Per Day</span>
                <span className="font-bold text-white">{matchesPerDay} / day</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={1}
                value={matchesPerDay}
                onChange={(e) => setMatchesPerDay(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">Est. Average XP / Match</span>
                <span className="font-bold text-white">{formatNumber(avgXpPerMatch)} XP</span>
              </div>
              <input
                type="range"
                min={500}
                max={6000}
                step={50}
                value={avgXpPerMatch}
                onChange={(e) => setAvgXpPerMatch(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Daily Wins, Weekly & Season Challenges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-800/80">
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">Daily Win Bonuses</span>
                <span className="font-bold text-amber-300">{dailyWinBonuses} / 3</span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={1}
                value={dailyWinBonuses}
                onChange={(e) => setDailyWinBonuses(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <span className="text-[11px] text-zinc-500 block">~2,000 est. XP each</span>
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">Weekly Challenges</span>
                <span className="font-bold text-sky-300">{weeklyChallengesPerWeek} / wk</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={1}
                value={weeklyChallengesPerWeek}
                onChange={(e) => setWeeklyChallengesPerWeek(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <span className="text-[11px] text-zinc-500 block">~15,000 est. XP each</span>
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">Season Challenges</span>
                <span className="font-bold text-emerald-300">{seasonChallengesPlanned} planned</span>
              </div>
              <input
                type="range"
                min={0}
                max={24}
                step={1}
                value={seasonChallengesPlanned}
                onChange={(e) => setSeasonChallengesPlanned(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <span className="text-[11px] text-zinc-500 block">~15,000 est. XP each</span>
            </label>
          </div>
        </div>

        {/* Right: Output Summary Cards */}
        <div className="lg:col-span-5 space-y-4">
          {/* Next Level Progress */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                XP To Next Level (Level {currentLevel + 1})
              </span>
              <span className="text-xs font-bold text-violet-300">
                {calculations.levelProgressPct}% Complete
              </span>
            </div>
            <div className="text-3xl font-extrabold text-white">
              {formatNumber(calculations.xpToNextLevel)}{' '}
              <span className="text-sm font-semibold text-zinc-400">est. XP left</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all"
                style={{ width: `${calculations.levelProgressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>
                Progress: {formatNumber(safeXpProgress)} / {formatNumber(currentLevelCap)} est. XP
                {currentLevel < 20 ? ' (Early-Level Est. Curve)' : ''}
              </span>
              <span>
                ~{Number.isFinite(calculations.matchesToNextLevel) ? calculations.matchesToNextLevel : '—'} matches
              </span>
            </div>
          </div>

          {/* Weekly Gain & Pace */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-sky-500/30 bg-sky-950/20 p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Levels / Week (Est.)
              </div>
              <div className="text-2xl font-extrabold text-white">
                {calculations.levelsPerWeek.toFixed(1)}
              </div>
              <div className="text-[11px] text-zinc-400">
                {formatNumber(calculations.totalWeeklyXp)} est. XP/wk
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" /> Tiers / Week (Est.)
              </div>
              <div className="text-2xl font-extrabold text-white">
                {calculations.tiersPerWeek.toFixed(1)}
              </div>
              <div className="text-[11px] text-zinc-400">
                ~{formatNumber(calculations.effectiveDailyXp)} est. XP/day
              </div>
            </div>
          </div>

          {/* Days to Target Tier & Level */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-300">
              <Target className="w-4 h-4 text-emerald-400" />
              Estimated Time To Goals
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5 space-y-1">
                <div className="text-[11px] text-zinc-400">
                  Rocket Pass Tier {targetTier} ({calculations.tiersRemaining} tiers left)
                </div>
                <div className="text-xl font-extrabold text-emerald-300">
                  {calculations.daysToTargetTier === 0
                    ? 'Reached!'
                    : Number.isFinite(calculations.daysToTargetTier)
                    ? `${Math.ceil(calculations.daysToTargetTier)} days`
                    : 'No XP Pace'}
                </div>
                <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {calculations.daysToTargetTier === 0
                    ? 'Already unlocked'
                    : `Est. ${addDaysLabel(calculations.daysToTargetTier)}`}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5 space-y-1">
                <div className="text-[11px] text-zinc-400">
                  Account Level {targetLevel} ({Math.max(0, targetLevel - currentLevel)} lvls left)
                </div>
                <div className="text-xl font-extrabold text-sky-300">
                  {calculations.daysToTargetLevel === 0
                    ? 'Reached!'
                    : Number.isFinite(calculations.daysToTargetLevel)
                    ? `${Math.ceil(calculations.daysToTargetLevel)} days`
                    : 'No XP Pace'}
                </div>
                <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {calculations.daysToTargetLevel === 0
                    ? 'Already unlocked'
                    : `Est. ${addDaysLabel(calculations.daysToTargetLevel)}`}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-zinc-400 pt-1 border-t border-zinc-800/80 flex flex-wrap justify-between gap-2">
              <span>Matches + Wins: {formatNumber(calculations.weeklyMatchAndWinXp)} XP/wk</span>
              <span>Weekly Ch.: {formatNumber(calculations.weeklyChallengeXp)} XP/wk</span>
              <span>
                Season Pool ({SEASON_DAYS}d pace): {formatNumber(calculations.seasonChallengePoolXp)} XP
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Rocket Pass Tier Planner Table */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/65 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-violet-400" />
            <h3 className="text-base font-bold text-white">
              Rocket Pass Tier Planner Table (Estimated Milestones)
            </h3>
          </div>
          <span className="text-xs text-zinc-400">
            Includes {seasonChallengesPlanned} Season Challenges ({formatNumber(calculations.seasonChallengePoolXp)} est. XP, paced over 12 wks)
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">Tier</th>
                <th className="px-4 py-3 font-semibold">Milestone / Reward Benchmark</th>
                <th className="px-4 py-3 font-semibold">Tiers Left</th>
                <th className="px-4 py-3 font-semibold">Est. Net XP Needed</th>
                <th className="px-4 py-3 font-semibold">Est. Days</th>
                <th className="px-4 py-3 font-semibold">Est. Date / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 bg-zinc-900/40 text-zinc-200">
              {plannerRows.map((row) => {
                const isTarget = row.tier === targetTier;
                const isUnlocked = row.status === 'Unlocked';
                return (
                  <tr
                    key={row.tier}
                    className={isTarget ? 'bg-violet-950/30' : undefined}
                  >
                    <td className="px-4 py-2.5 font-extrabold text-white whitespace-nowrap">
                      Tier {row.tier}
                      {isTarget && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-violet-500/20 border border-violet-500/40 text-[10px] text-violet-200">
                          Target
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">{row.label}</td>
                    <td className="px-4 py-2.5 font-mono text-zinc-300">
                      {row.tiersLeft === 0 ? '0' : `+${row.tiersLeft}`}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-sky-300">
                      {formatNumber(row.netXp)} XP
                    </td>
                    <td className="px-4 py-2.5 font-bold text-white whitespace-nowrap">
                      {row.days === 0
                        ? '0d'
                        : Number.isFinite(row.days)
                        ? `${Math.ceil(row.days)}d`
                        : 'N/A'}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {isUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                        </span>
                      ) : (
                        <span className="text-zinc-300">{row.etaDate}</span>
                      )}
                    </td>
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
