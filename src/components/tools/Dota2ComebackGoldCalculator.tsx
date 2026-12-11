/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Coins,
  TrendingUp,
  Skull,
  Users,
  Sparkles,
  Scale,
  AlertCircle,
  Info,
  ShieldAlert,
} from 'lucide-react';

export interface StreakTier {
  kills: number;
  label: string;
  bonusGold: number;
}

export const STREAK_TIERS: StreakTier[] = [
  { kills: 0, label: 'No Streak (0–2)', bonusGold: 0 },
  { kills: 3, label: 'Killing Spree (3)', bonusGold: 115 },
  { kills: 4, label: 'Dominating (4)', bonusGold: 165 },
  { kills: 5, label: 'Mega Kill (5)', bonusGold: 220 },
  { kills: 6, label: 'Unstoppable (6)', bonusGold: 280 },
  { kills: 7, label: 'Wicked Sick (7)', bonusGold: 345 },
  { kills: 8, label: 'Monster Kill (8)', bonusGold: 415 },
  { kills: 9, label: 'Godlike (9)', bonusGold: 490 },
  { kills: 10, label: 'Beyond Godlike (10+)', bonusGold: 570 },
];

export const VICTIM_RANK_FACTORS = [
  { rank: 1, label: 'Rank 1 (Pos 1/2 Top NW)', factor: 1.2 },
  { rank: 2, label: 'Rank 2 (2nd Highest NW)', factor: 1.1 },
  { rank: 3, label: 'Rank 3 (Mid-Core NW)', factor: 1.0 },
  { rank: 4, label: 'Rank 4 (Pos 4 Support)', factor: 0.9 },
  { rank: 5, label: 'Rank 5 (Pos 5 Hard Support)', factor: 0.8 },
];

export interface ComebackGoldResult {
  netWorthDiff: number; // Enemy - Allied (positive means your team is behind)
  comebackRatio: number; // 0 to 1
  baseKillGold: number;
  streakBonusGold: number;
  aoeBasePerHero: number;
  comebackGoldPerHero: number;
  killerTotalGold: number;
  assistGoldPerAlly: number;
  totalTeamGoldEarned: number;
  estimatedXpSwing: number;
  victimDeathLoss: number;
}

export function calculateComebackGold(params: {
  alliedTeamNw: number;
  enemyTeamNw: number;
  victimNw: number;
  victimLevel: number;
  victimRankFactor: number;
  streakKills: number;
  alliesInvolved: number;
}): ComebackGoldResult {
  const {
    alliedTeamNw,
    enemyTeamNw,
    victimNw,
    victimLevel,
    victimRankFactor,
    streakKills,
    alliesInvolved,
  } = params;

  const safeAllies = Math.max(1, Math.min(5, Math.round(alliesInvolved)));
  const safeLevel = Math.max(1, Math.min(30, Math.round(victimLevel)));

  // Team Net Worth Deficit (positive when enemy team leads)
  const netWorthDiff = enemyTeamNw - alliedTeamNw;
  const comebackRatio =
    netWorthDiff > 0 && enemyTeamNw > 0
      ? Math.min(1, netWorthDiff / Math.max(1000, enemyTeamNw))
      : 0;

  // Base hero kill gold awarded to the killer
  const baseKillGold = Math.round(125 + safeLevel * 8);

  // Streak end bonus gold
  const streakObj =
    STREAK_TIERS.find((s) => s.kills === streakKills) ||
    (streakKills >= 10
      ? STREAK_TIERS[STREAK_TIERS.length - 1]
      : STREAK_TIERS[0]);
  const streakBonusGold = streakObj.bonusGold;

  // Base AoE bounty split per hero in 1,500 range
  const aoeWeightByAllies = [1, 0.72, 0.56, 0.45, 0.37][safeAllies - 1];
  const aoeBasePerHero = Math.round((45 + 6.5 * safeLevel) * aoeWeightByAllies);

  // Comeback gold per hero scales directly with team NW deficit % & victim's NW + rank multiplier
  const rawComebackPool =
    comebackRatio > 0
      ? (victimNw * 0.028 + Math.min(400, netWorthDiff * 0.014)) *
        comebackRatio *
        victimRankFactor
      : 0;

  // Slight efficiency bonus when fewer heroes catch a high-NW core
  const comebackGoldPerHero = Math.round(rawComebackPool * aoeWeightByAllies);

  const killerTotalGold =
    baseKillGold + streakBonusGold + aoeBasePerHero + comebackGoldPerHero;
  const assistGoldPerAlly = safeAllies > 1 ? aoeBasePerHero + comebackGoldPerHero : 0;

  const totalTeamGoldEarned =
    killerTotalGold + Math.max(0, safeAllies - 1) * assistGoldPerAlly;

  // Unreliable death gold loss for victim (Net Worth / 40)
  const victimDeathLoss = Math.round(victimNw / 40);

  // Rough XP swing estimate based on level + comeback deficit
  const estimatedXpSwing = Math.round(
    (120 + safeLevel * 38 + comebackRatio * safeLevel * 45) * victimRankFactor
  );

  return {
    netWorthDiff,
    comebackRatio,
    baseKillGold,
    streakBonusGold,
    aoeBasePerHero,
    comebackGoldPerHero,
    killerTotalGold,
    assistGoldPerAlly,
    totalTeamGoldEarned,
    estimatedXpSwing,
    victimDeathLoss,
  };
}

export default function Dota2ComebackGoldCalculator() {
  const [alliedTeamNw, setAlliedTeamNw] = useState<number>(38000);
  const [enemyTeamNw, setEnemyTeamNw] = useState<number>(52000);
  const [victimNw, setVictimNw] = useState<number>(17500);
  const [victimLevel, setVictimLevel] = useState<number>(18);
  const [victimRankFactor, setVictimRankFactor] = useState<number>(1.2);
  const [streakKills, setStreakKills] = useState<number>(6);
  const [alliesInvolved, setAlliesInvolved] = useState<number>(2);

  const result = useMemo(
    () =>
      calculateComebackGold({
        alliedTeamNw,
        enemyTeamNw,
        victimNw,
        victimLevel,
        victimRankFactor,
        streakKills,
        alliesInvolved,
      }),
    [
      alliedTeamNw,
      enemyTeamNw,
      victimNw,
      victimLevel,
      victimRankFactor,
      streakKills,
      alliesInvolved,
    ]
  );

  const applyPreset = (preset: 'even' | 'mid-deficit' | 'godlike-throw' | 'ahead') => {
    if (preset === 'even') {
      setAlliedTeamNw(28000);
      setEnemyTeamNw(28000);
      setVictimNw(8500);
      setVictimLevel(13);
      setVictimRankFactor(1.1);
      setStreakKills(0);
      setAlliesInvolved(2);
    } else if (preset === 'mid-deficit') {
      setAlliedTeamNw(32000);
      setEnemyTeamNw(42000);
      setVictimNw(14000);
      setVictimLevel(16);
      setVictimRankFactor(1.2);
      setStreakKills(5);
      setAlliesInvolved(2);
    } else if (preset === 'godlike-throw') {
      setAlliedTeamNw(46000);
      setEnemyTeamNw(68000);
      setVictimNw(26000);
      setVictimLevel(24);
      setVictimRankFactor(1.2);
      setStreakKills(10);
      setAlliesInvolved(3);
    } else {
      setAlliedTeamNw(49000);
      setEnemyTeamNw(37000);
      setVictimNw(10500);
      setVictimLevel(15);
      setVictimRankFactor(1.0);
      setStreakKills(3);
      setAlliesInvolved(2);
    }
  };

  const deficitPercent =
    enemyTeamNw > 0 ? ((enemyTeamNw - alliedTeamNw) / enemyTeamNw) * 100 : 0;

  const killerBaseSharePct = Math.round(
    ((result.baseKillGold + result.aoeBasePerHero) / Math.max(1, result.killerTotalGold)) * 100
  );
  const killerStreakSharePct = Math.round(
    (result.streakBonusGold / Math.max(1, result.killerTotalGold)) * 100
  );
  const killerComebackSharePct = Math.max(
    0,
    100 - killerBaseSharePct - killerStreakSharePct
  );

  return (
    <div className="space-y-6">
      {/* Presets Strip */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Match Scenarios:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'even', label: 'Even Match (0k Diff)' },
            { id: 'mid-deficit', label: '−10k Behind · 5× Mega Kill' },
            { id: 'godlike-throw', label: '−22k Behind · 10× Beyond Godlike' },
            { id: 'ahead', label: '+12k Ahead (No Comeback)' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                applyPreset(p.id as 'even' | 'mid-deficit' | 'godlike-throw' | 'ahead')
              }
              className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 cursor-pointer transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Inputs Left, Output Breakdown Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Match Economy & Victim Inputs */}
        <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-400" />
              <span>Team Net Worth &amp; Target Parameters</span>
            </h2>
            <span
              className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                result.netWorthDiff > 0
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              }`}
            >
              {result.netWorthDiff > 0
                ? `Behind −${result.netWorthDiff.toLocaleString()}g`
                : result.netWorthDiff < 0
                ? `Ahead +${Math.abs(result.netWorthDiff).toLocaleString()}g`
                : 'Even (0g)'}
            </span>
          </div>

          {/* Team Net Worth Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="allied-nw" className="font-semibold text-zinc-300">
                  Your Team Net Worth
                </label>
                <span className="font-mono font-bold text-cyan-300">
                  {alliedTeamNw.toLocaleString()}g
                </span>
              </div>
              <input
                id="allied-nw"
                type="range"
                min={5000}
                max={150000}
                step={1000}
                value={alliedTeamNw}
                onChange={(e) => setAlliedTeamNw(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="enemy-nw" className="font-semibold text-zinc-300">
                  Enemy Team Net Worth
                </label>
                <span className="font-mono font-bold text-red-300">
                  {enemyTeamNw.toLocaleString()}g
                </span>
              </div>
              <input
                id="enemy-nw"
                type="range"
                min={5000}
                max={150000}
                step={1000}
                value={enemyTeamNw}
                onChange={(e) => setEnemyTeamNw(Number(e.target.value))}
                className="w-full accent-red-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Victim Net Worth & Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="victim-nw" className="font-semibold text-zinc-300">
                  Target Hero Net Worth
                </label>
                <span className="font-mono font-bold text-amber-300">
                  {victimNw.toLocaleString()}g
                </span>
              </div>
              <input
                id="victim-nw"
                type="range"
                min={1500}
                max={50000}
                step={500}
                value={victimNw}
                onChange={(e) => setVictimNw(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="victim-lvl" className="font-semibold text-zinc-300">
                  Target Hero Level
                </label>
                <span className="font-mono font-bold text-white">Level {victimLevel}</span>
              </div>
              <input
                id="victim-lvl"
                type="range"
                min={1}
                max={30}
                step={1}
                value={victimLevel}
                onChange={(e) => setVictimLevel(Number(e.target.value))}
                className="w-full accent-violet-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Kill Streak Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                <Skull className="w-3.5 h-3.5 text-red-400" />
                <span>Enemy Kill Streak Stopped</span>
              </span>
              <span className="font-mono text-red-300 font-bold">
                +{result.streakBonusGold}g Streak Bounty
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {STREAK_TIERS.map((tier) => (
                <button
                  key={tier.kills}
                  type="button"
                  onClick={() => setStreakKills(tier.kills)}
                  className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors text-left ${
                    streakKills === tier.kills
                      ? 'bg-red-500/20 border-red-500 text-red-200'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <div className="truncate">{tier.label}</div>
                  <div className="font-mono text-[10px] text-amber-300">+{tier.bonusGold}g</div>
                </button>
              ))}
            </div>
          </div>

          {/* Victim Rank & Allies Involved */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="victim-rank" className="text-xs font-semibold text-zinc-300 block">
                Victim Net Worth Rank
              </label>
              <select
                id="victim-rank"
                value={victimRankFactor}
                onChange={(e) => setVictimRankFactor(Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
              >
                {VICTIM_RANK_FACTORS.map((r) => (
                  <option key={r.rank} value={r.factor}>
                    {r.label} ({r.factor}×)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                <span>Allied Heroes in Kill (1,500 AoE)</span>
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setAlliesInvolved(n)}
                    className={`py-2 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                      alliesInvolved === n
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {n === 1 ? 'Solo' : `${n}`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Bounty Gold & Swing Output */}
        <div className="lg:col-span-6 space-y-4">
          {/* Primary Gold Payout Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Coins className="w-4 h-4" />
                <span>Estimated Comeback Bounty Payout</span>
              </span>
              <span className="text-xs font-mono text-zinc-400">
                Deficit Scale: {deficitPercent > 0 ? `+${deficitPercent.toFixed(1)}%` : '0.0%'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-zinc-950/90 border border-amber-500/30 rounded-xl p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Killer Receives
                </div>
                <div className="text-3xl sm:text-4xl font-black font-mono text-amber-400 mt-1 tabular-nums">
                  {result.killerTotalGold.toLocaleString()}g
                </div>
                <div className="text-[11px] text-zinc-400 mt-1">
                  Base + Streak + AoE + Comeback
                </div>
              </div>

              <div className="bg-zinc-950/90 border border-emerald-500/30 rounded-xl p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Total Team Gold ({alliesInvolved} {alliesInvolved === 1 ? 'Hero' : 'Heroes'})
                </div>
                <div className="text-3xl sm:text-4xl font-black font-mono text-emerald-400 mt-1 tabular-nums">
                  {result.totalTeamGoldEarned.toLocaleString()}g
                </div>
                <div className="text-[11px] text-zinc-400 mt-1">
                  {alliesInvolved > 1
                    ? `${result.assistGoldPerAlly.toLocaleString()}g per assisting ally`
                    : 'Solo kill keeps 100% bounty'}
                </div>
              </div>
            </div>

            {/* Stacked Composition Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span>Killer Gold Breakdown</span>
                <span className="font-mono text-zinc-300">
                  Base {killerBaseSharePct}% · Streak {killerStreakSharePct}% · Comeback{' '}
                  {killerComebackSharePct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden flex">
                <div
                  className="bg-cyan-500 h-full transition-all"
                  style={{ width: `${killerBaseSharePct}%` }}
                  title="Base Kill + AoE Gold"
                />
                <div
                  className="bg-red-500 h-full transition-all"
                  style={{ width: `${killerStreakSharePct}%` }}
                  title="Kill Streak End Bonus"
                />
                <div
                  className="bg-amber-400 h-full transition-all"
                  style={{ width: `${killerComebackSharePct}%` }}
                  title="Net Worth Comeback Bonus"
                />
              </div>
            </div>

            {/* Granular Line-Item Table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                <div className="text-zinc-400 text-[10px] uppercase">Base Kill</div>
                <div className="font-mono font-bold text-cyan-300 mt-0.5">
                  +{result.baseKillGold}g
                </div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                <div className="text-zinc-400 text-[10px] uppercase">Streak Bonus</div>
                <div className="font-mono font-bold text-red-300 mt-0.5">
                  +{result.streakBonusGold}g
                </div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                <div className="text-zinc-400 text-[10px] uppercase">AoE Base/Hero</div>
                <div className="font-mono font-bold text-zinc-200 mt-0.5">
                  +{result.aoeBasePerHero}g
                </div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                <div className="text-zinc-400 text-[10px] uppercase">Comeback/Hero</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">
                  +{result.comebackGoldPerHero}g
                </div>
              </div>
            </div>
          </div>

          {/* Match Swing Impact: Victim Loss + XP + Strategic Note */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              <span>Net Worth Swing &amp; Comeback Impact</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-3">
                <div className="text-zinc-400 text-[11px]">Victim Death Gold Loss</div>
                <div className="text-lg font-extrabold font-mono text-red-400 mt-0.5">
                  −{result.victimDeathLoss.toLocaleString()}g
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5">Unreliable NW ÷ 40</div>
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-3">
                <div className="text-zinc-400 text-[11px]">Total Net Worth Swing</div>
                <div className="text-lg font-extrabold font-mono text-emerald-400 mt-0.5">
                  +{(result.totalTeamGoldEarned + result.victimDeathLoss).toLocaleString()}g
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5">Team Gain + Enemy Loss</div>
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-3">
                <div className="text-zinc-400 text-[11px]">Estimated Kill XP</div>
                <div className="text-lg font-extrabold font-mono text-violet-300 mt-0.5">
                  ~{result.estimatedXpSwing.toLocaleString()} XP
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5">Split in 1,500 AoE</div>
              </div>
            </div>

            {result.netWorthDiff <= 0 ? (
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3 flex items-start gap-2 text-xs text-zinc-300">
                <AlertCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">No Comeback Deficit Bonus:</strong> Comeback AoE gold only triggers when your team trails in total Net Worth. Leading teams still collect full base kill gold and any enemy kill streak bounty.
                </span>
              </div>
            ) : (
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3 flex items-start gap-2 text-xs text-zinc-300">
                <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Smoke Gank Priority:</strong> Catching a Rank 1 core carrying a streak with 2–3 allies yields up to{' '}
                  <span className="font-mono text-emerald-300">
                    {(result.totalTeamGoldEarned + result.victimDeathLoss).toLocaleString()}g
                  </span>{' '}
                  in total swing—equivalent to clearing a full Roshan or 4+ stacked Ancient camps.
                </span>
              </div>
            )}

            <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3 flex items-start gap-2 text-xs text-zinc-300">
              <ShieldAlert className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Protect Your Own Streak:</strong> If your team is ahead, dying with a Godlike streak hands the enemy trailing core over <span className="font-mono text-amber-300">900g+</span> instant spike gold—always keep Buyback and BKB ready before pushing highground.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
