/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Shield, Zap, Sparkles, Plus, RotateCcw, CheckCircle2, Trophy } from 'lucide-react';

interface EvoTierSpec {
  level: number;
  name: string;
  shieldHp: number;
  totalEhp: number;
  cumulativePoints: number;
  pointsFromPrevious: number;
  badgeClass: string;
  ringClass: string;
  perkUnlocks: string;
}

const EVO_TIERS: EvoTierSpec[] = [
  {
    level: 1,
    name: 'White Evo',
    shieldHp: 50,
    totalEhp: 150,
    cumulativePoints: 0,
    pointsFromPrevious: 0,
    badgeClass: 'text-slate-200 border-slate-400/40 bg-slate-500/15',
    ringClass: 'border-slate-300 bg-slate-500/20 text-slate-100',
    perkUnlocks: 'Base Kit Abilities',
  },
  {
    level: 2,
    name: 'Blue Evo',
    shieldHp: 75,
    totalEhp: 175,
    cumulativePoints: 500,
    pointsFromPrevious: 500,
    badgeClass: 'text-sky-300 border-sky-400/40 bg-sky-500/15',
    ringClass: 'border-sky-400 bg-sky-500/20 text-sky-200',
    perkUnlocks: 'Level 2 Legend Upgrade Perk',
  },
  {
    level: 3,
    name: 'Purple Evo',
    shieldHp: 100,
    totalEhp: 200,
    cumulativePoints: 1500,
    pointsFromPrevious: 1000,
    badgeClass: 'text-purple-300 border-purple-400/40 bg-purple-500/15',
    ringClass: 'border-purple-400 bg-purple-500/20 text-purple-200',
    perkUnlocks: 'Level 3 Legend Upgrade Perk',
  },
  {
    level: 4,
    name: 'Red Evo',
    shieldHp: 125,
    totalEhp: 225,
    cumulativePoints: 3000,
    pointsFromPrevious: 1500,
    badgeClass: 'text-rose-300 border-rose-500/50 bg-rose-500/15',
    ringClass: 'border-rose-400 bg-rose-500/20 text-rose-200',
    perkUnlocks: 'Max Armor Tier (+25 Shield Over Purple)',
  },
];

const QUICK_ACTIONS = [
  { label: 'Evo Harvester (+350)', pts: 350 },
  { label: 'Enemy Knock (+100)', pts: 100 },
  { label: 'Squad Wipe (+150)', pts: 150 },
  { label: 'Ring / Survey Console (+200)', pts: 200 },
  { label: 'Care Package (+200)', pts: 200 },
  { label: 'Class Bin (+100)', pts: 100 },
];

export default function ApexEvoShieldCalculator() {
  const [totalEvoPoints, setTotalEvoPoints] = useState<number>(850);
  const [combatDamageOnly, setCombatDamageOnly] = useState<boolean>(false);

  const parsedPoints = Math.max(0, Math.min(6000, totalEvoPoints));

  const status = useMemo(() => {
    let currentTier = EVO_TIERS[0];
    let nextTier: EvoTierSpec | null = EVO_TIERS[1];

    if (parsedPoints >= EVO_TIERS[3].cumulativePoints) {
      currentTier = EVO_TIERS[3];
      nextTier = null;
    } else if (parsedPoints >= EVO_TIERS[2].cumulativePoints) {
      currentTier = EVO_TIERS[2];
      nextTier = EVO_TIERS[3];
    } else if (parsedPoints >= EVO_TIERS[1].cumulativePoints) {
      currentTier = EVO_TIERS[1];
      nextTier = EVO_TIERS[2];
    } else {
      currentTier = EVO_TIERS[0];
      nextTier = EVO_TIERS[1];
    }

    const pointsToNext = nextTier ? Math.max(0, nextTier.cumulativePoints - parsedPoints) : 0;
    const pointsToRed = Math.max(0, EVO_TIERS[3].cumulativePoints - parsedPoints);

    let progressInCurrentTierPct = 100;
    if (nextTier) {
      const tierRange = nextTier.cumulativePoints - currentTier.cumulativePoints;
      const progressInTier = parsedPoints - currentTier.cumulativePoints;
      progressInCurrentTierPct = Math.min(100, Math.max(0, (progressInTier / tierRange) * 100));
    }

    const overallProgressToRedPct = Math.min(100, (parsedPoints / EVO_TIERS[3].cumulativePoints) * 100);

    return {
      currentTier,
      nextTier,
      pointsToNext,
      pointsToRed,
      progressInCurrentTierPct,
      overallProgressToRedPct,
    };
  }, [parsedPoints]);

  const addPoints = (pts: number) => {
    setTotalEvoPoints((prev) => Math.max(0, Math.min(6000, prev + pts)));
  };

  const jumpToTier = (tier: EvoTierSpec) => {
    setTotalEvoPoints(tier.cumulativePoints);
  };

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Tracker Console */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <label htmlFor="apex-evo-input" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Current Evo Points / Total Damage Dealt
            </label>
            <p className="text-xs text-zinc-400 mt-0.5">
              Type your damage tracker number directly or stack points with the quick actions below.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="apex-evo-input"
              type="number"
              min={0}
              max={6000}
              step={25}
              value={totalEvoPoints}
              onChange={(e) => setTotalEvoPoints(Math.max(0, Math.min(6000, Number(e.target.value) || 0)))}
              className="w-32 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-lg font-mono font-bold text-white text-center focus:border-rose-500 focus:outline-none"
            />
            <span className="text-xs font-semibold uppercase text-zinc-400">PTS</span>
          </div>
        </div>

        {/* Overall Progress to Red Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-zinc-300">
              Current: <strong className="text-white">{status.currentTier.name}</strong> ({status.currentTier.shieldHp} Armor · {status.currentTier.totalEhp} EHP)
            </span>
            <span className="text-rose-300 font-mono">
              {status.pointsToRed === 0 ? 'Max Red Evo Reached!' : `${status.pointsToRed} pts to Red Evo`}
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden relative">
            <div
              className="h-full rounded-full bg-gradient-to-r from-slate-400 via-sky-400 via-purple-500 to-rose-500 transition-all duration-300"
              style={{ width: `${status.overallProgressToRedPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-zinc-500">
            <span>White (0)</span>
            <span>Blue (500)</span>
            <span>Purple (1,500)</span>
            <span>Red (3,000)</span>
          </div>
        </div>

        {/* Quick Tier Jump Selectors */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {EVO_TIERS.map((tier) => {
            const isCurrent = status.currentTier.level === tier.level;
            return (
              <button
                key={tier.name}
                type="button"
                onClick={() => jumpToTier(tier)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  isCurrent
                    ? `${tier.ringClass} ring-1 ring-white/20`
                    : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-600'
                }`}
              >
                <div className="text-xs font-bold">{tier.name}</div>
                <div className="text-xs font-mono text-zinc-400 mt-0.5">{tier.cumulativePoints} pts · {tier.shieldHp} HP</div>
              </button>
            );
          })}
        </div>

        {/* Quick Action Adder Buttons */}
        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
            <span>Add In-Game Team / Combat Events</span>
            <button
              type="button"
              onClick={() => setTotalEvoPoints(0)}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
            >
              <RotateCcw className="w-3 h-3" /> Reset to 0
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((act) => (
              <button
                key={act.label}
                type="button"
                onClick={() => addPoints(act.pts)}
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-rose-500 hover:text-white transition"
              >
                <Plus className="w-3 h-3 text-rose-400" /> {act.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-br from-rose-950/50 to-zinc-950 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <Shield className="w-3.5 h-3.5" /> Next Upgrade
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-white">
            {status.nextTier ? status.pointsToNext : 0}
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {status.nextTier ? `pts to ${status.nextTier.name}` : 'Max Armor Tier Unlocked'}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Zap className="w-3.5 h-3.5 text-sky-400" /> Current Armor HP
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-sky-300">
            {status.currentTier.shieldHp} <span className="text-base text-zinc-400">/ 125</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {status.currentTier.totalEhp} Total EHP (100 Base HP + Shield)
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Trophy className="w-3.5 h-3.5 text-amber-400" /> Upgrade Perks
          </div>
          <div className="mt-1.5 text-sm font-bold text-white line-clamp-1">
            {status.currentTier.perkUnlocks}
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {status.nextTier ? `Next: ${status.nextTier.perkUnlocks}` : 'All Legend perks active'}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Overall Progress
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-emerald-300">
            {status.overallProgressToRedPct.toFixed(1)}%
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {parsedPoints} / 3,000 total points earned
          </div>
        </div>
      </div>

      {/* Tier Reference Table */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
        <h2 className="text-base font-bold text-white">Apex Legends Evo Armor &amp; Legend Upgrade Tiers</h2>
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">Evo Tier</th>
                <th className="py-3 px-3 text-right">Shield HP</th>
                <th className="py-3 px-3 text-right">Total EHP</th>
                <th className="py-3 px-3 text-right">Points to Tier</th>
                <th className="py-3 px-3 text-right">Cumulative</th>
                <th className="py-3 px-3">Legend Upgrade Unlocks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {EVO_TIERS.map((tier) => {
                const isCurrent = status.currentTier.level === tier.level;
                return (
                  <tr
                    key={tier.name}
                    className={`transition ${isCurrent ? 'bg-rose-500/15' : 'hover:bg-zinc-800/40'}`}
                  >
                    <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                      {tier.name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-sky-300">{tier.shieldHp} HP</td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-300">{tier.totalEhp} HP</td>
                    <td className="py-2.5 px-3 text-right font-mono text-zinc-300">+{tier.pointsFromPrevious}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-300">{tier.cumulativePoints} pts</td>
                    <td className="py-2.5 px-3 text-xs text-zinc-300">{tier.perkUnlocks}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
