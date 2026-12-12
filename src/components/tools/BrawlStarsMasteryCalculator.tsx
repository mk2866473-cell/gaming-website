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
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';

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
  const [currentPoints, setCurrentPoints] = useState<number>(1500);
  const [targetTierId, setTargetTierId] = useState<string>('gold-3');
  const [basePointsPerWin, setBasePointsPerWin] = useState<number>(60);
  const [starPlayerRatePct, setStarPlayerRatePct] = useState<number>(20);
  const [eventMultiplier, setEventMultiplier] = useState<number>(1);
  const [winRatePct, setWinRatePct] = useState<number>(55);
  const [matchesPerDay, setMatchesPerDay] = useState<number>(15);
  const [rarityBracket, setRarityBracket] = useState<'standard' | 'high'>('high');

  const resetDefaults = () => {
    setCurrentPoints(1500);
    setTargetTierId('gold-3');
    setBasePointsPerWin(60);
    setStarPlayerRatePct(20);
    setEventMultiplier(1);
    setWinRatePct(55);
    setMatchesPerDay(15);
    setRarityBracket('high');
  };

  const calc = useMemo(() => {
    const safeCurrent = Math.max(0, Math.min(24800, currentPoints));
    const targetTier =
      MASTERY_TIERS.find((t) => t.id === targetTierId) || MASTERY_TIERS[MASTERY_TIERS.length - 1];

    // Determine current tier & next tier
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

    // Effective points per win (with Star Player +20% weight and event multiplier)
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

    // Rewards between safeCurrent and targetTier.pointsRequired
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
    const upcomingCosmetics = upcomingTiers
      .map((t) => (t.cosmetic !== '—' ? `${t.name}: ${t.cosmetic}` : null))
      .filter((x): x is string => Boolean(x));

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
      rawDailyPoints,
      effectiveDailyPoints,
      hitsDailyCap,
      daysNeeded,
      remainingCoins,
      remainingPP,
      remainingCredits,
      upcomingCosmetics,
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
      {/* Top Quick Bracket & Event Bar */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-400 mr-1">Est. Win Bracket:</span>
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
          onClick={resetDefaults}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Inputs + KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Inputs */}
        <div className="lg:col-span-6 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Mastery Progress &amp; Match Pace</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-400">Current Mastery Points</span>
                <span className="text-zinc-400 font-mono tabular-nums">
                  {calc.achievedTier ? calc.achievedTier.name : 'Unranked'}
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
              <span className="text-xs font-semibold text-zinc-400 block">Target Mastery Tier</span>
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
                Est. Base Points / Win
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

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-400 block">
                Star Player Frequency (%)
              </span>
              <input
                type="number"
                min={0}
                max={100}
                value={starPlayerRatePct}
                onChange={(e) =>
                  setStarPlayerRatePct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-400 block">Matches Played / Day</span>
              <input
                type="number"
                min={1}
                max={200}
                value={matchesPerDay}
                onChange={(e) =>
                  setMatchesPerDay(Math.max(1, Math.min(200, Number(e.target.value) || 1)))
                }
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          {/* Mastery Madness + Rarity Reward Scale */}
          <div className="pt-3 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <span className="font-semibold text-zinc-400 block">Mastery Madness Event</span>
              <div className="flex gap-1.5">
                {[1, 1.5, 2].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setEventMultiplier(mult)}
                    className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${
                      eventMultiplier === mult
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                    }`}
                  >
                    {mult === 1 ? '1× Normal' : `${mult}× Event`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold text-zinc-400 block">Brawler Reward Bracket</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setRarityBracket('standard')}
                  className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${
                    rarityBracket === 'standard'
                      ? 'bg-sky-600 border-sky-500 text-white'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  Rare–Epic
                </button>
                <button
                  type="button"
                  onClick={() => setRarityBracket('high')}
                  className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${
                    rarityBracket === 'high'
                      ? 'bg-sky-600 border-sky-500 text-white'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  Mythic–Leg.
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results + Rewards Planner */}
        <div className="lg:col-span-6 space-y-5">
          {/* Primary Grind Output */}
          <div className="rounded-2xl border border-amber-500/30 bg-zinc-900/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-zinc-400">
                  Target Progress ({calc.targetTier.name})
                </div>
                <div className="text-xl font-extrabold text-white mt-0.5 font-mono tabular-nums">
                  {formatNum(calc.safeCurrent)} / {formatNum(calc.targetTier.pointsRequired)} pts
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-zinc-400">Next Milestone</div>
                <div className="text-sm font-bold text-amber-300 font-mono tabular-nums">
                  {calc.nextTier
                    ? `${calc.nextTier.name} (+${formatNum(calc.pointsToNextTier)} pts)`
                    : 'Gold III Maxed'}
                </div>
              </div>
            </div>

            <div className="h-2.5 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all"
                style={{ width: `${calc.targetPct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Points Needed</div>
                <div className="mt-1 text-lg font-extrabold text-amber-300 font-mono tabular-nums">
                  {formatNum(calc.pointsToTarget)}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Est. Wins</div>
                <div className="mt-1 text-lg font-extrabold text-emerald-300 font-mono tabular-nums">
                  {formatNum(calc.winsNeeded)}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Total Matches</div>
                <div className="mt-1 text-lg font-extrabold text-white font-mono tabular-nums">
                  {formatNum(calc.matchesNeeded)}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-sky-400" />
                  <span>Days Needed</span>
                </div>
                <div className="mt-1 text-lg font-extrabold text-sky-300 font-mono tabular-nums">
                  {calc.daysNeeded} {calc.daysNeeded === 1 ? 'day' : 'days'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 pt-2 border-t border-zinc-800">
              <span>
                Est. Avg Gain:{' '}
                <strong className="text-white font-mono tabular-nums">
                  {calc.estPointsPerWin.toFixed(1)} pts/win
                </strong>{' '}
                ·{' '}
                <strong className="text-white font-mono tabular-nums">
                  {calc.estPointsPerMatch.toFixed(1)} pts/match
                </strong>
              </span>
              <span className="font-mono tabular-nums">
                ~{formatNum(calc.effectiveDailyPoints)} pts/day
                {calc.hitsDailyCap ? ' (6,000 cap)' : ''}
              </span>
            </div>
          </div>

          {/* Rewards Planner */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-400" />
                <span>Remaining Rewards Planner (To {calc.targetTier.name})</span>
              </h3>
              <span className="text-[11px] text-zinc-400">
                {rarityBracket === 'high' ? 'Mythic / Legendary' : 'Rare / Super Rare / Epic'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Coins Left</div>
                <div className="mt-1 text-base font-extrabold text-amber-300 font-mono tabular-nums">
                  +{formatNum(calc.remainingCoins)}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Power Points</div>
                <div className="mt-1 text-base font-extrabold text-fuchsia-300 font-mono tabular-nums">
                  +{formatNum(calc.remainingPP)}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Credits Left</div>
                <div className="mt-1 text-base font-extrabold text-sky-300 font-mono tabular-nums">
                  +{formatNum(calc.remainingCredits)}
                </div>
              </div>
            </div>

            {calc.upcomingCosmetics.length > 0 && (
              <div className="text-xs text-zinc-300 flex items-center gap-2 pt-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Upcoming Cosmetics: {calc.upcomingCosmetics.join(' · ')}</span>
              </div>
            )}

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Point thresholds, reward quantities, daily cap (~6,000 pts), and per-win gains are
              practical estimates and vary by trophy bracket, Ranked tier, Star Player rate, and
              Supercell updates.
            </p>
          </div>
        </div>
      </div>

      {/* Mastery Tier Thresholds Table */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Mastery Tier Thresholds &amp; Rewards Table (Est.)</span>
          </h3>
          <span className="text-xs text-zinc-400">
            Click any tier row target button to jump your goal
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2.5 pr-3 font-semibold">Tier</th>
                <th className="py-2.5 px-3 font-semibold text-right">Threshold (Est.)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Points Remaining</th>
                <th className="py-2.5 px-3 font-semibold">Est. Milestone Reward</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Status / Goal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {MASTERY_TIERS.map((tier) => {
                const isDone = calc.safeCurrent >= tier.pointsRequired;
                const isGoal = tier.id === calc.targetTier.id;
                const gap = Math.max(0, tier.pointsRequired - calc.safeCurrent);
                const rewardText =
                  rarityBracket === 'high' ? tier.highRarityReward : tier.standardReward;

                return (
                  <tr
                    key={tier.id}
                    className={
                      isGoal
                        ? 'bg-amber-500/10 text-white'
                        : isDone
                        ? 'text-zinc-300'
                        : 'text-zinc-400 hover:bg-zinc-950/60'
                    }
                  >
                    <td className="py-2.5 pr-3 font-bold whitespace-nowrap">{tier.name}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-300">
                      {formatNum(tier.pointsRequired)} pts
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {isDone ? '0 pts' : `+${formatNum(gap)} pts`}
                    </td>
                    <td className="py-2.5 px-3">{rewardText}</td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Unlocked</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setTargetTierId(tier.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                            isGoal
                              ? 'bg-amber-500 border-amber-400 text-zinc-950'
                              : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                          }`}
                        >
                          <Target className="w-3 h-3" />
                          <span>{isGoal ? 'Target' : 'Set Goal'}</span>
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
  );
}
