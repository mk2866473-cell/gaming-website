/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Coins,
  Flame,
  History,
  Info,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';

// ==========================================
// LIVE RECORDS PROGRESSION (Replaced Mastery June 24, 2025)
// ==========================================
export interface RecordMilestoneDef {
  id: string;
  tierName: string;
  winsRequired: number;
  recordPoints: number;
  cumulativePoints: number;
  reward: string;
  rewardType: 'starr-drop' | 'frame' | 'badge';
  description: string;
}

export const RECORD_MILESTONES: RecordMilestoneDef[] = [
  {
    id: 'beginner',
    tierName: 'Beginner',
    winsRequired: 20,
    recordPoints: 20,
    cumulativePoints: 20,
    reward: 'Random Starr Drop + 20 Record Pts',
    rewardType: 'starr-drop',
    description: 'Initial brawler mastery milestone; awards your first Starr Drop.',
  },
  {
    id: 'challenger',
    tierName: 'Challenger',
    winsRequired: 50,
    recordPoints: 50,
    cumulativePoints: 70,
    reward: 'Random Starr Drop + 50 Record Pts',
    rewardType: 'starr-drop',
    description: 'Core win milestone; awards bonus Starr Drop toward progression.',
  },
  {
    id: 'boss',
    tierName: 'Boss',
    winsRequired: 100,
    recordPoints: 100,
    cumulativePoints: 170,
    reward: '100 Record Pts + Battle Card Badge',
    rewardType: 'badge',
    description: 'Centennial milestone; unlocks your brawler’s unique Battle Card badge.',
  },
  {
    id: 'master',
    tierName: 'Master',
    winsRequired: 200,
    recordPoints: 250,
    cumulativePoints: 420,
    reward: '250 Record Pts + Battle Card Frame',
    rewardType: 'frame',
    description: 'Elite milestone; unlocks a themed cosmetic frame for your profile.',
  },
  {
    id: 'unstoppable',
    tierName: 'Unstoppable',
    winsRequired: 300,
    recordPoints: 500,
    cumulativePoints: 920,
    reward: '500 Record Pts + Animated Unstoppable Frame',
    rewardType: 'frame',
    description: 'Max brawler completion; unlocks maximum 920 points and animated prestige frame.',
  },
];

// ==========================================
// HISTORICAL MASTERY TIERS (Retired June 24, 2025)
// ==========================================
export interface MasteryTierDef {
  id: string;
  name: string;
  group: 'Bronze' | 'Silver' | 'Gold';
  pointsRequired: number;
  standardReward: string;
  highRarityReward: string;
  coinsStd: number;
  ppStd: number;
  creditsStd: number;
  coinsHigh: number;
  ppHigh: number;
  creditsHigh: number;
  cosmetic: string;
}

export const MASTERY_TIERS: MasteryTierDef[] = [
  {
    id: 'bronze-1',
    name: 'Bronze I',
    group: 'Bronze',
    pointsRequired: 300,
    standardReward: '750 Coins',
    highRarityReward: '1,000 Coins',
    coinsStd: 750,
    ppStd: 0,
    creditsStd: 0,
    coinsHigh: 1000,
    ppHigh: 0,
    creditsHigh: 0,
    cosmetic: '—',
  },
  {
    id: 'bronze-2',
    name: 'Bronze II',
    group: 'Bronze',
    pointsRequired: 800,
    standardReward: '100 Power Points',
    highRarityReward: '150 Power Points',
    coinsStd: 0,
    ppStd: 100,
    creditsStd: 0,
    coinsHigh: 0,
    ppHigh: 150,
    creditsHigh: 0,
    cosmetic: '—',
  },
  {
    id: 'bronze-3',
    name: 'Bronze III',
    group: 'Bronze',
    pointsRequired: 1500,
    standardReward: '75 Credits',
    highRarityReward: '100 Credits',
    coinsStd: 0,
    ppStd: 0,
    creditsStd: 75,
    coinsHigh: 0,
    ppHigh: 0,
    creditsHigh: 100,
    cosmetic: '—',
  },
  {
    id: 'silver-1',
    name: 'Silver I',
    group: 'Silver',
    pointsRequired: 2600,
    standardReward: '200 Power Points',
    highRarityReward: '300 Power Points',
    coinsStd: 0,
    ppStd: 200,
    creditsStd: 0,
    coinsHigh: 0,
    ppHigh: 300,
    creditsHigh: 0,
    cosmetic: '—',
  },
  {
    id: 'silver-2',
    name: 'Silver II',
    group: 'Silver',
    pointsRequired: 4000,
    standardReward: '1,250 Coins',
    highRarityReward: '2,000 Coins',
    coinsStd: 1250,
    ppStd: 0,
    creditsStd: 0,
    coinsHigh: 2000,
    ppHigh: 0,
    creditsHigh: 0,
    cosmetic: '—',
  },
  {
    id: 'silver-3',
    name: 'Silver III',
    group: 'Silver',
    pointsRequired: 5800,
    standardReward: '150 Credits',
    highRarityReward: '200 Credits',
    coinsStd: 0,
    ppStd: 0,
    creditsStd: 150,
    coinsHigh: 0,
    ppHigh: 0,
    creditsHigh: 200,
    cosmetic: '—',
  },
  {
    id: 'gold-1',
    name: 'Gold I',
    group: 'Gold',
    pointsRequired: 10300,
    standardReward: 'Facepalm Pin',
    highRarityReward: 'Facepalm Pin',
    coinsStd: 0,
    ppStd: 0,
    creditsStd: 0,
    coinsHigh: 0,
    ppHigh: 0,
    creditsHigh: 0,
    cosmetic: 'Brawler Pin',
  },
  {
    id: 'gold-2',
    name: 'Gold II',
    group: 'Gold',
    pointsRequired: 16800,
    standardReward: 'Player Icon',
    highRarityReward: 'Player Icon',
    coinsStd: 0,
    ppStd: 0,
    creditsStd: 0,
    coinsHigh: 0,
    ppHigh: 0,
    creditsHigh: 0,
    cosmetic: 'Player Icon',
  },
  {
    id: 'gold-3',
    name: 'Gold III',
    group: 'Gold',
    pointsRequired: 24800,
    standardReward: 'Mastery Title',
    highRarityReward: 'Mastery Title',
    coinsStd: 0,
    ppStd: 0,
    creditsStd: 0,
    coinsHigh: 0,
    ppHigh: 0,
    creditsHigh: 0,
    cosmetic: 'Player Title',
  },
];

const BRACKET_PRESETS = [
  { id: 'mid-500', label: '500–599 Trophies (~45/win)', points: 45 },
  { id: 'push-750', label: '700–799 Trophies (~60/win)', points: 60 },
  { id: 'high-900', label: '900–999 Trophies (~75/win)', points: 75 },
  { id: 'max-1000', label: '1,000+ / Ranked (~85/win)', points: 85 },
];

const DAILY_CAP_ESTIMATE = 6000;

function formatNum(val: number): string {
  return Math.round(val).toLocaleString();
}

export default function BrawlStarsMasteryCalculator() {
  // Mode switcher: 'records' (Live) vs 'mastery' (Historical Archive)
  const [systemMode, setSystemMode] = useState<'records' | 'mastery'>('records');

  // --- Records Mode States ---
  const [currentWins, setCurrentWins] = useState<number>(35);
  const [targetMilestoneId, setTargetMilestoneId] = useState<string>('unstoppable');
  const [recordWinRatePct, setRecordWinRatePct] = useState<number>(55);
  const [recordMatchesPerDay, setRecordMatchesPerDay] = useState<number>(15);

  // --- Historical Mastery Mode States ---
  const [currentPoints, setCurrentPoints] = useState<number>(1500);
  const [targetTierId, setTargetTierId] = useState<string>('gold-3');
  const [basePointsPerWin, setBasePointsPerWin] = useState<number>(60);
  const [starPlayerRatePct, setStarPlayerRatePct] = useState<number>(20);
  const [eventMultiplier, setEventMultiplier] = useState<number>(1);
  const [winRatePct, setWinRatePct] = useState<number>(55);
  const [matchesPerDay, setMatchesPerDay] = useState<number>(15);
  const [rarityBracket, setRarityBracket] = useState<'standard' | 'high'>('high');

  // --- Records Calculation ---
  const recordsCalc = useMemo(() => {
    const safeWins = Math.max(0, Math.min(300, currentWins));
    const target =
      RECORD_MILESTONES.find((m) => m.id === targetMilestoneId) ||
      RECORD_MILESTONES[RECORD_MILESTONES.length - 1];

    let currentMilestone: RecordMilestoneDef | null = null;
    let nextMilestone: RecordMilestoneDef | null = null;
    let currentRecordPoints = 0;

    for (const m of RECORD_MILESTONES) {
      if (safeWins >= m.winsRequired) {
        currentMilestone = m;
        currentRecordPoints = m.cumulativePoints;
      } else if (!nextMilestone) {
        nextMilestone = m;
      }
    }

    const winsToNext = nextMilestone ? Math.max(0, nextMilestone.winsRequired - safeWins) : 0;
    const winsToTarget = Math.max(0, target.winsRequired - safeWins);

    const winProb = Math.max(0.05, Math.min(1, recordWinRatePct / 100));
    const matchesNeeded = Math.ceil(winsToTarget / winProb);
    const daysNeeded =
      recordMatchesPerDay > 0 ? Math.ceil(matchesNeeded / recordMatchesPerDay) : 0;

    const progressPct = Math.min(100, Math.round((safeWins / target.winsRequired) * 100));
    const remainingPoints = Math.max(0, target.cumulativePoints - currentRecordPoints);

    return {
      safeWins,
      target,
      currentMilestone,
      nextMilestone,
      currentRecordPoints,
      remainingPoints,
      winsToNext,
      winsToTarget,
      matchesNeeded,
      daysNeeded,
      progressPct,
    };
  }, [currentWins, targetMilestoneId, recordWinRatePct, recordMatchesPerDay]);

  // --- Legacy Mastery Calculation ---
  const legacyCalc = useMemo(() => {
    const safeCurrent = Math.max(0, Math.min(24800, currentPoints));
    const targetTier =
      MASTERY_TIERS.find((t) => t.id === targetTierId) || MASTERY_TIERS[MASTERY_TIERS.length - 1];

    let achievedTier: MasteryTierDef | null = null;
    let nextTier: MasteryTierDef | null = null;

    for (const t of MASTERY_TIERS) {
      if (safeCurrent >= t.pointsRequired) {
        achievedTier = t;
      } else if (!nextTier) {
        nextTier = t;
      }
    }

    const pointsToNextTier = nextTier ? Math.max(0, nextTier.pointsRequired - safeCurrent) : 0;
    const pointsToTarget = Math.max(0, targetTier.pointsRequired - safeCurrent);

    const starBonusFactor = 1 + (Math.max(0, Math.min(100, starPlayerRatePct)) / 100) * 0.2;
    const estPointsPerWin = basePointsPerWin * starBonusFactor * eventMultiplier;
    const winProb = Math.max(0.05, Math.min(1, winRatePct / 100));
    const estPointsPerMatch = estPointsPerWin * winProb;

    const winsNeeded = estPointsPerWin > 0 ? Math.ceil(pointsToTarget / estPointsPerWin) : 0;
    const matchesNeeded = estPointsPerMatch > 0 ? Math.ceil(pointsToTarget / estPointsPerMatch) : 0;

    const rawDailyPoints = matchesPerDay * estPointsPerMatch;
    const effectiveDailyPoints = Math.min(DAILY_CAP_ESTIMATE, rawDailyPoints);
    const hitsDailyCap = rawDailyPoints > DAILY_CAP_ESTIMATE;
    const daysNeeded =
      pointsToTarget === 0
        ? 0
        : effectiveDailyPoints > 0
        ? Math.ceil(pointsToTarget / effectiveDailyPoints)
        : 0;

    const upcomingTiers = MASTERY_TIERS.filter(
      (t) => t.pointsRequired > safeCurrent && t.pointsRequired <= targetTier.pointsRequired
    );
    const remainingCoins = upcomingTiers.reduce(
      (sum, t) => sum + (rarityBracket === 'high' ? t.coinsHigh : t.coinsStd),
      0
    );
    const remainingPP = upcomingTiers.reduce(
      (sum, t) => sum + (rarityBracket === 'high' ? t.ppHigh : t.ppStd),
      0
    );
    const remainingCredits = upcomingTiers.reduce(
      (sum, t) => sum + (rarityBracket === 'high' ? t.creditsHigh : t.creditsStd),
      0
    );

    const targetPct =
      targetTier.pointsRequired > 0
        ? Math.min(100, (safeCurrent / targetTier.pointsRequired) * 100)
        : 100;

    return {
      safeCurrent,
      targetTier,
      achievedTier,
      nextTier,
      pointsToNextTier,
      pointsToTarget,
      estPointsPerWin,
      estPointsPerMatch,
      winsNeeded,
      matchesNeeded,
      effectiveDailyPoints,
      hitsDailyCap,
      daysNeeded,
      remainingCoins,
      remainingPP,
      remainingCredits,
      targetPct,
    };
  }, [
    currentPoints,
    targetTierId,
    basePointsPerWin,
    starPlayerRatePct,
    eventMultiplier,
    winRatePct,
    matchesPerDay,
    rarityBracket,
  ]);

  return (
    <div className="space-y-6">
      {/* System Mode Switcher */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSystemMode('records')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              systemMode === 'records'
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Records System (Live)</span>
          </button>

          <button
            type="button"
            onClick={() => setSystemMode('mastery')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              systemMode === 'mastery'
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Mastery Archive (Removed Jun 24, 2025)</span>
          </button>
        </div>

        <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            {systemMode === 'records'
              ? 'Win-based progression (20–300 wins = 920 Record Points)'
              : 'Legacy point grind (Bronze I–Gold III, 24,800 pts)'}
          </span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODE 1: RECORDS SYSTEM (LIVE)                                  */}
      {/* ============================================================== */}
      {systemMode === 'records' && (
        <div className="space-y-6">
          {/* Live Records Banner */}
          <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 text-xs text-amber-200 flex items-start gap-3">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-amber-300">
                Live Records System (Replaced Mastery on June 24, 2025)
              </p>
              <p className="text-zinc-300 leading-relaxed">
                Supercell officially replaced the old Mastery point grind with <strong>Records</strong> on June 24, 2025. Brawler progression is now pure win-based (20 to 300 wins = 920 Record Points per brawler), feeding your global Record Level and Battle Card frames. Brawler Titles now unlock at <strong>Prestige 1 (1,000 Trophies)</strong>, while Coins, Power Points, and Credits were moved to Trophy Road and Starr Drops.
              </p>
            </div>
          </div>

          {/* Records Input + KPIs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Inputs */}
            <div className="lg:col-span-6 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" />
                <span>Brawler Record Wins &amp; Daily Match Pace</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-400">Current Wins on Brawler</span>
                    <span className="text-amber-300 font-mono font-bold">
                      {recordsCalc.currentMilestone ? recordsCalc.currentMilestone.tierName : 'Unranked'}
                    </span>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={currentWins}
                    onChange={(e) =>
                      setCurrentWins(Math.max(0, Math.min(300, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                  />
                  <div className="flex gap-1.5 pt-1">
                    {[20, 50, 100, 200, 300].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setCurrentWins(w)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                          currentWins === w
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {w}w
                      </button>
                    ))}
                  </div>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-zinc-400 block">Target Milestone</span>
                  <select
                    value={targetMilestoneId}
                    onChange={(e) => setTargetMilestoneId(e.target.value)}
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-semibold focus:border-amber-500 focus:outline-none"
                  >
                    {RECORD_MILESTONES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.tierName} ({m.winsRequired} wins · {m.cumulativePoints} pts)
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-400">Estimated Win Rate</span>
                    <span className="text-white font-mono">{recordWinRatePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={95}
                    step={1}
                    value={recordWinRatePct}
                    onChange={(e) => setRecordWinRatePct(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-400">Matches Played / Day</span>
                    <span className="text-white font-mono">{recordMatchesPerDay} / day</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={50}
                    step={1}
                    value={recordMatchesPerDay}
                    onChange={(e) => setRecordMatchesPerDay(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </label>
              </div>

              <div className="pt-3 border-t border-zinc-800 text-xs text-zinc-400 flex items-center justify-between">
                <span>Total Brawler Points: <strong>920 pts</strong></span>
                <span>Title at: <strong className="text-amber-300">Prestige 1 (1,000 Trophies)</strong></span>
              </div>
            </div>

            {/* Right: Results Cards */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-amber-500/30 bg-zinc-900/80 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-zinc-400">
                      Target Milestone ({recordsCalc.target.tierName})
                    </div>
                    <div className="text-2xl font-black text-white mt-0.5 font-mono">
                      {recordsCalc.safeWins} / {recordsCalc.target.winsRequired} Wins
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-zinc-400">Record Points Earned</div>
                    <div className="text-lg font-bold text-amber-300 font-mono">
                      {recordsCalc.currentRecordPoints} / {recordsCalc.target.cumulativePoints} pts
                    </div>
                  </div>
                </div>

                <div className="h-2.5 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${recordsCalc.progressPct}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="text-[11px] text-zinc-400">Wins Needed</div>
                    <div className="mt-1 text-lg font-extrabold text-emerald-300 font-mono">
                      {recordsCalc.winsToTarget}
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="text-[11px] text-zinc-400">Est. Matches</div>
                    <div className="mt-1 text-lg font-extrabold text-white font-mono">
                      {recordsCalc.matchesNeeded}
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="text-[11px] text-zinc-400">Est. Days</div>
                    <div className="mt-1 text-lg font-extrabold text-amber-300 font-mono">
                      {recordsCalc.daysNeeded}d
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="text-[11px] text-zinc-400">Points Remaining</div>
                    <div className="mt-1 text-lg font-extrabold text-sky-300 font-mono">
                      +{recordsCalc.remainingPoints}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800/80 text-xs text-zinc-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                    Target Reward: <strong>{recordsCalc.target.reward}</strong>
                  </span>
                  <span className="text-zinc-500 text-[11px]">Rank Independent</span>
                </div>
              </div>
            </div>
          </div>

          {/* Records Milestones Reference Table */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span>Brawl Stars Records Milestones &amp; Rewards (Live System)</span>
              </h3>
              <span className="text-xs text-zinc-400">Max 920 Record Points per Brawler</span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-zinc-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-zinc-950 text-zinc-400">
                  <tr className="border-b border-zinc-800">
                    <th className="py-3 px-4 font-semibold">Milestone</th>
                    <th className="py-3 px-4 font-semibold text-right">Wins Required</th>
                    <th className="py-3 px-4 font-semibold text-right">Record Points</th>
                    <th className="py-3 px-4 font-semibold">Reward Unlocked</th>
                    <th className="py-3 px-4 font-semibold text-right">Status / Set Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70 text-zinc-200">
                  {RECORD_MILESTONES.map((m) => {
                    const isUnlocked = recordsCalc.safeWins >= m.winsRequired;
                    const isTarget = m.id === recordsCalc.target.id;
                    return (
                      <tr
                        key={m.id}
                        className={
                          isTarget
                            ? 'bg-amber-500/10 text-white'
                            : isUnlocked
                            ? 'text-zinc-300'
                            : 'text-zinc-400 hover:bg-zinc-950/60'
                        }
                      >
                        <td className="py-3 px-4 font-bold whitespace-nowrap">
                          {m.tierName}
                          {isUnlocked && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                              Unlocked
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-amber-300">
                          {m.winsRequired} wins
                        </td>
                        <td className="py-3 px-4 text-right font-mono">
                          +{m.recordPoints} pts ({m.cumulativePoints} total)
                        </td>
                        <td className="py-3 px-4">{m.reward}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {isUnlocked ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Complete</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setTargetMilestoneId(m.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                                isTarget
                                  ? 'bg-amber-500 border-amber-400 text-zinc-950 font-bold'
                                  : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                              }`}
                            >
                              <Target className="w-3 h-3" />
                              <span>{isTarget ? 'Target' : 'Set Goal'}</span>
                            </button>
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
      )}

      {/* ============================================================== */}
      {/* MODE 2: HISTORICAL MASTERY ARCHIVE (REMOVED JUNE 24, 2025)    */}
      {/* ============================================================== */}
      {systemMode === 'mastery' && (
        <div className="space-y-6">
          {/* Historical Warning Notice */}
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-4 text-xs text-rose-200 flex items-start gap-3">
            <History className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-rose-300">
                Historical Archive: Mastery Track (Retired June 24, 2025)
              </p>
              <p className="text-zinc-300 leading-relaxed">
                The legacy 24,800-point Mastery progression track (Bronze I through Gold III) was officially removed from Brawl Stars on June 24, 2025 and replaced with the win-based Records system. This archive calculator is preserved for historical reference and legacy progression comparison.
              </p>
            </div>
          </div>

          {/* Top Quick Bracket Bar */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-zinc-400 mr-1">Historical Win Bracket:</span>
              {BRACKET_PRESETS.map((bp) => (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => setBasePointsPerWin(bp.points)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    basePointsPerWin === bp.points
                      ? 'bg-amber-500 border-amber-400 text-zinc-950 font-bold'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  {bp.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setCurrentPoints(1500);
                setTargetTierId('gold-3');
                setBasePointsPerWin(60);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Archive</span>
            </button>
          </div>

          {/* Inputs + KPIs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Inputs */}
            <div className="lg:col-span-6 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Historical Points &amp; Match Pace</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-400">Mastery Points</span>
                    <span className="text-zinc-400 font-mono tabular-nums">
                      {legacyCalc.achievedTier ? legacyCalc.achievedTier.name : 'Unranked'}
                    </span>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={24800}
                    value={currentPoints}
                    onChange={(e) =>
                      setCurrentPoints(Math.max(0, Math.min(24800, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-zinc-400 block">Target Tier</span>
                  <select
                    value={targetTierId}
                    onChange={(e) => setTargetTierId(e.target.value)}
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-semibold focus:border-amber-500 focus:outline-none"
                  >
                    {MASTERY_TIERS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({formatNum(t.pointsRequired)} pts)
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-zinc-400 block">
                    Points / Win
                  </span>
                  <input
                    type="number"
                    min={5}
                    max={200}
                    value={basePointsPerWin}
                    onChange={(e) =>
                      setBasePointsPerWin(Math.max(5, Math.min(200, Number(e.target.value) || 5)))
                    }
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-zinc-400 block">
                    Estimated Win Rate (%)
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={winRatePct}
                    onChange={(e) =>
                      setWinRatePct(Math.max(10, Math.min(100, Number(e.target.value) || 10)))
                    }
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Right: Results */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-zinc-400">
                      Target Milestone ({legacyCalc.targetTier.name})
                    </div>
                    <div className="text-xl font-extrabold text-white font-mono mt-0.5">
                      {formatNum(legacyCalc.safeCurrent)} / {formatNum(legacyCalc.targetTier.pointsRequired)} pts
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-zinc-400">Points Remaining</div>
                    <div className="text-lg font-bold text-amber-300 font-mono">
                      +{formatNum(legacyCalc.pointsToTarget)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="text-[11px] text-zinc-400">Wins Needed</div>
                    <div className="mt-1 text-base font-extrabold text-emerald-300 font-mono">
                      {formatNum(legacyCalc.winsNeeded)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="text-[11px] text-zinc-400">Matches Needed</div>
                    <div className="mt-1 text-base font-extrabold text-white font-mono">
                      {formatNum(legacyCalc.matchesNeeded)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="text-[11px] text-zinc-400">Days (~6k Cap)</div>
                    <div className="mt-1 text-base font-extrabold text-amber-300 font-mono">
                      {legacyCalc.daysNeeded}d
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
