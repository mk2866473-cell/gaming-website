/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  BookOpen,
  Sparkles,
  Users,
  RotateCcw,
  Copy,
  Check,
  Clock,
  Layers,
  Info,
} from 'lucide-react';

// Cumulative XP required for Levels 1 to 30 in Dota 2
export const DOTA2_LEVEL_XP: number[] = [
  0, // Lvl 1
  240, // Lvl 2 (+240)
  600, // Lvl 3 (+360)
  1080, // Lvl 4 (+480)
  1680, // Lvl 5 (+600)
  2400, // Lvl 6 (+720)
  3240, // Lvl 7 (+840)
  4200, // Lvl 8 (+960)
  5280, // Lvl 9 (+1080)
  6480, // Lvl 10 (+1200)
  7800, // Lvl 11 (+1320)
  9240, // Lvl 12 (+1440)
  10800, // Lvl 13 (+1560)
  12480, // Lvl 14 (+1680)
  14280, // Lvl 15 (+1800)
  16200, // Lvl 16 (+1920)
  18240, // Lvl 17 (+2040)
  20400, // Lvl 18 (+2160)
  22680, // Lvl 19 (+2280)
  25080, // Lvl 20 (+2400)
  27600, // Lvl 21 (+2520)
  30300, // Lvl 22 (+2700)
  33200, // Lvl 23 (+2900)
  36300, // Lvl 24 (+3100)
  39600, // Lvl 25 (+3300)
  43100, // Lvl 26 (+3500)
  47600, // Lvl 27 (+4500)
  53100, // Lvl 28 (+5500)
  59600, // Lvl 29 (+6500)
  67100, // Lvl 30 (+7500)
];

export interface CreepXpUnit {
  id: string;
  name: string;
  category: 'Lane' | 'Neutral';
  baseXp: number;
  deniedXp: number;
  notes: string;
}

export const CREEP_XP_TABLE: CreepXpUnit[] = [
  {
    id: 'melee',
    name: 'Melee Creep',
    category: 'Lane',
    baseXp: 57,
    deniedXp: 28.5,
    notes: '3 per standard wave (4 from 15:00+, 5 from 30:00+)',
  },
  {
    id: 'ranged',
    name: 'Ranged Creep',
    category: 'Lane',
    baseXp: 69,
    deniedXp: 34.5,
    notes: 'Highest single lane creep XP priority (50% XP if denied)',
  },
  {
    id: 'flagbearer',
    name: 'Flagbearer Creep',
    category: 'Lane',
    baseXp: 57,
    deniedXp: 28.5,
    notes: 'Spawns every 2nd wave from 2:00; grants bonus aura gold nearby',
  },
  {
    id: 'siege',
    name: 'Siege Creep (Catapult)',
    category: 'Lane',
    baseXp: 88,
    deniedXp: 44,
    notes: 'Spawns every 5:00 (10th wave); spell-immune siege unit',
  },
  {
    id: 'small-camp',
    name: 'Small Neutral Camp (Avg)',
    category: 'Neutral',
    baseXp: 118,
    deniedXp: 118,
    notes: 'Kobold, Hill Troll, Vhoul, or Ghost camp (~105–130 XP)',
  },
  {
    id: 'medium-camp',
    name: 'Medium Neutral Camp (Avg)',
    category: 'Neutral',
    baseXp: 172,
    deniedXp: 172,
    notes: 'Centaur, Wolf, Mud Golem, or Ogre camp (~150–195 XP)',
  },
  {
    id: 'large-camp',
    name: 'Large Neutral Camp (Avg)',
    category: 'Neutral',
    baseXp: 235,
    deniedXp: 235,
    notes: 'Hellbear, Wildwing, Dark Troll, or Satyr (~210–260 XP)',
  },
  {
    id: 'ancient-camp',
    name: 'Ancient Neutral Camp (Avg)',
    category: 'Neutral',
    baseXp: 340,
    deniedXp: 340,
    notes: 'Dragon, Prowler, Thunderhide, or Granite Golem (~310–370 XP)',
  },
];

export function getTomeXpByOrder(tomeNumber: number): number {
  const idx = Math.max(1, Math.round(tomeNumber));
  return 700 + (idx - 1) * 135;
}

export function getWisdomXpByMinute(minute: number): number {
  const interval = Math.max(1, Math.floor(Math.max(7, minute) / 7));
  return interval * 280;
}

export function getLevelFromTotalXp(totalXp: number): number {
  let lvl = 1;
  for (let i = 0; i < DOTA2_LEVEL_XP.length; i++) {
    if (totalXp >= DOTA2_LEVEL_XP[i]) {
      lvl = i + 1;
    } else {
      break;
    }
  }
  return lvl;
}

export default function Dota2XpLevelCalculator() {
  const [currentLevel, setCurrentLevel] = useState<number>(5);
  const [progressInLevelPct, setProgressInLevelPct] = useState<number>(25);
  const [targetLevel, setTargetLevel] = useState<number>(6);
  const [heroesSharingXp, setHeroesSharingXp] = useState<1 | 2 | 3>(1);
  const [xpm, setXpm] = useState<number>(480);

  // Timing selector for Tome of Knowledge / Wisdom Rune
  const [matchMinute, setMatchMinute] = useState<number>(14);
  const [tomeCount, setTomeCount] = useState<number>(2);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const calc = useMemo(() => {
    const safeLvl = Math.min(29, Math.max(1, currentLevel));
    const safeTarget = Math.min(30, Math.max(safeLvl + 1, targetLevel));

    const currentLvlBaseXp = DOTA2_LEVEL_XP[safeLvl - 1];
    const nextLvlBaseXp = DOTA2_LEVEL_XP[safeLvl];
    const nextLevelSpan = nextLvlBaseXp - currentLvlBaseXp;

    const currentOffsetXp = Math.round((nextLevelSpan * progressInLevelPct) / 100);
    const totalCurrentXp = currentLvlBaseXp + currentOffsetXp;

    const xpToNextLevel = Math.max(0, nextLvlBaseXp - totalCurrentXp);
    const targetBaseXp = DOTA2_LEVEL_XP[safeTarget - 1];
    const xpToTargetLevel = Math.max(0, targetBaseXp - totalCurrentXp);

    // XP per creep / wave split by nearby allied heroes
    // In Dota 2 XP is split evenly among heroes in 1500 radius
    const shareDivisor = heroesSharingXp;
    const meleeXpPerHero = 57 / shareDivisor;
    const rangedXpPerHero = 69 / shareDivisor;
    const standardWaveXpPerHero = (3 * 57 + 69) / shareDivisor; // 240 / shareDivisor
    const deniedWaveXpPerHero = standardWaveXpPerHero * 0.5;

    const wavesToNext = Math.ceil(xpToNextLevel / standardWaveXpPerHero);
    const wavesToTarget = Math.ceil(xpToTargetLevel / standardWaveXpPerHero);
    const meleeToNext = Math.ceil(xpToNextLevel / meleeXpPerHero);
    const rangedToNext = Math.ceil(xpToNextLevel / rangedXpPerHero);

    const minsToNext = xpToNextLevel / Math.max(100, xpm);
    const minsToTarget = xpToTargetLevel / Math.max(100, xpm);

    // Tome & Wisdom XP calculation
    const tomeXp = getTomeXpByOrder(tomeCount);
    const wisdomXp = getWisdomXpByMinute(matchMinute);

    const postTomeTotalXp = totalCurrentXp + tomeXp;
    const postTomeLevel = getLevelFromTotalXp(postTomeTotalXp);

    const postWisdomTotalXp = totalCurrentXp + wisdomXp;
    const postWisdomLevel = getLevelFromTotalXp(postWisdomTotalXp);

    return {
      safeLvl,
      safeTarget,
      nextLevelSpan,
      currentOffsetXp,
      totalCurrentXp,
      xpToNextLevel,
      xpToTargetLevel,
      meleeXpPerHero,
      rangedXpPerHero,
      standardWaveXpPerHero,
      deniedWaveXpPerHero,
      wavesToNext,
      wavesToTarget,
      meleeToNext,
      rangedToNext,
      minsToNext,
      minsToTarget,
      tomeXp,
      wisdomXp,
      postTomeLevel,
      postWisdomLevel,
    };
  }, [currentLevel, progressInLevelPct, targetLevel, heroesSharingXp, xpm, matchMinute, tomeCount]);

  const tomeScheduleRows = useMemo(() => {
    return [1, 2, 3, 4, 5, 6].map((idx) => {
      const minute = idx * 10;
      const tomeXp = getTomeXpByOrder(idx);
      const wisdomMinute = idx * 7;
      const wisdomXp = getWisdomXpByMinute(wisdomMinute);
      return {
        idx,
        tomeTiming: `${minute}:00`,
        tomeXp,
        wisdomTiming: `${wisdomMinute}:00`,
        wisdomXp,
        wisdomTeamXp: wisdomXp * 2,
      };
    });
  }, []);

  const handleReset = () => {
    setCurrentLevel(5);
    setProgressInLevelPct(25);
    setTargetLevel(6);
    setHeroesSharingXp(1);
    setXpm(480);
    setMatchMinute(14);
    setTomeCount(2);
  };

  const handleCopy = () => {
    const text = `Dota 2 XP & Level Plan (Lvl ${calc.safeLvl} → Lvl ${calc.safeTarget}):
XP to Next Level (${calc.safeLvl + 1}): ${calc.xpToNextLevel.toLocaleString()} XP (${calc.wavesToNext} standard waves @ ${heroesSharingXp} hero split)
XP to Target Level (${calc.safeTarget}): ${calc.xpToTargetLevel.toLocaleString()} XP (~${calc.minsToTarget.toFixed(1)} min @ ${xpm} XPM)
Tome #${tomeCount} (${tomeCount * 10}:00): +${calc.tomeXp.toLocaleString()} XP → Level ${calc.postTomeLevel}
Wisdom Rune (${matchMinute}:00): +${calc.wisdomXp.toLocaleString()} XP (2× team total = ${(calc.wisdomXp * 2).toLocaleString()}) → Level ${calc.postWisdomLevel}`;
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls & Level Planner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30">
              <TrendingUp className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Dota 2 XP, Creep Waves &amp; Tome Timing Calculator
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Levels 1–30 XP table · Melee (57) &amp; Ranged (69) wave math · Tome &amp; Wisdom scaling by match timing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition cursor-pointer"
            >
              {copiedSummary ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedSummary ? 'Copied!' : 'Copy Plan'}
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Preset Quick Jumps */}
        <div className="flex flex-wrap gap-2 mb-5">
          {[
            { label: 'Level 1 → 2 Spike (First Wave)', lvl: 1, pct: 0, target: 2, split: 1 as const, xpm: 380 },
            { label: 'Level 5 → 6 Ultimate Timing', lvl: 5, pct: 25, target: 6, split: 1 as const, xpm: 480 },
            { label: 'Dual Support Lvl 4 → 6 (@ 7:00)', lvl: 4, pct: 40, target: 6, split: 2 as const, xpm: 320 },
            { label: 'Core Level 12 → 18 Talent Spike', lvl: 12, pct: 10, target: 18, split: 1 as const, xpm: 640 },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setCurrentLevel(preset.lvl);
                setProgressInLevelPct(preset.pct);
                setTargetLevel(preset.target);
                setHeroesSharingXp(preset.split);
                setXpm(preset.xpm);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Input Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Current Level & % */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase">Current Level</label>
              <span className="text-lg font-black text-white">Lvl {calc.safeLvl}</span>
            </div>
            <input
              type="range"
              min="1"
              max="29"
              value={currentLevel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCurrentLevel(next);
                if (targetLevel <= next) setTargetLevel(Math.min(30, next + 1));
              }}
              className="w-full accent-sky-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-zinc-400 mt-2 mb-1">
              <span>XP Bar Fill:</span>
              <span className="text-sky-400 font-bold">
                {progressInLevelPct}% ({calc.currentOffsetXp}/{calc.nextLevelSpan})
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="95"
              step="5"
              value={progressInLevelPct}
              onChange={(e) => setProgressInLevelPct(Number(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
          </div>

          {/* Target Level */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase">Target Level</label>
              <span className="text-lg font-black text-emerald-400">Lvl {calc.safeTarget}</span>
            </div>
            <input
              type="range"
              min={Math.min(30, calc.safeLvl + 1)}
              max="30"
              value={calc.safeTarget}
              onChange={(e) => setTargetLevel(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="text-[11px] text-zinc-400 mt-2">
              Total XP at Lvl {calc.safeTarget}:{' '}
              <strong className="text-zinc-200">
                {DOTA2_LEVEL_XP[calc.safeTarget - 1].toLocaleString()} XP
              </strong>
            </div>
          </div>

          {/* Lane Sharing Split */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
            <label className="text-xs font-bold text-zinc-300 uppercase flex items-center gap-1.5 mb-2">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              Allied Heroes in XP Range
            </label>
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  onClick={() => setHeroesSharingXp(n)}
                  className={`py-1.5 text-xs font-bold rounded-lg border transition cursor-pointer ${
                    heroesSharingXp === n
                      ? 'bg-amber-950/60 border-amber-500 text-amber-300'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                  }`}
                >
                  {n === 1 ? 'Solo (100%)' : n === 2 ? 'Dual (50%)' : 'Trio (33%)'}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-zinc-400">
              Wave Share: <strong className="text-white">{calc.standardWaveXpPerHero.toFixed(0)} XP</strong> per wave (3 Melee + 1 Ranged)
            </div>
          </div>

          {/* XPM Farming Pace */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-purple-400" />
                Average XPM Pace
              </label>
              <span className="text-sm font-black text-purple-400">{xpm} XPM</span>
            </div>
            <input
              type="number"
              min="100"
              max="1500"
              step="20"
              value={xpm}
              onChange={(e) => setXpm(Math.max(100, Number(e.target.value)))}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white mb-2"
            />
            <div className="text-[11px] text-zinc-400">
              Time to Next Level: <strong className="text-white">{calc.minsToNext.toFixed(1)} min</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Derived Results 3-Card Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: XP To Next Level */}
        <div className="bg-zinc-900 border border-sky-500/40 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
              XP to Next Level (Lvl {calc.safeLvl + 1})
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300">
              Span {calc.nextLevelSpan.toLocaleString()} XP
            </span>
          </div>
          <div className="text-4xl font-black text-white tabular-nums">
            {calc.xpToNextLevel.toLocaleString()} XP
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-400">Standard Waves Needed:</span>
              <span className="font-bold text-white">{calc.wavesToNext} waves</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Melee Creeps Equivalent:</span>
              <span className="font-semibold text-zinc-300">{calc.meleeToNext} creeps</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Ranged Creeps Equivalent:</span>
              <span className="font-semibold text-amber-300">{calc.rangedToNext} creeps</span>
            </div>
          </div>
        </div>

        {/* Card 2: XP To Target Level */}
        <div className="bg-zinc-900 border border-emerald-500/40 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              XP to Target (Lvl {calc.safeTarget})
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
              +{calc.safeTarget - calc.safeLvl} Levels
            </span>
          </div>
          <div className="text-4xl font-black text-white tabular-nums">
            {calc.xpToTargetLevel.toLocaleString()} XP
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-400">Standard Waves Needed:</span>
              <span className="font-bold text-white">{calc.wavesToTarget} waves</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Estimated Time (@ {xpm} XPM):</span>
              <span className="font-bold text-emerald-400">{calc.minsToTarget.toFixed(1)} mins</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Total Cumulative XP @ Lvl {calc.safeTarget}:</span>
              <span className="font-semibold text-zinc-300">
                {DOTA2_LEVEL_XP[calc.safeTarget - 1].toLocaleString()} XP
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Tome of Knowledge & Wisdom Timing Impact */}
        <div className="bg-zinc-900 border border-purple-500/40 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              Tome &amp; Wisdom Boost
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-purple-500/15 text-purple-300">
              Instant XP
            </span>
          </div>

          <div className="space-y-3 mt-2">
            {/* Tome of Knowledge selector */}
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-zinc-300 font-semibold">Tome of Knowledge (#{tomeCount} · {tomeCount * 10}:00)</span>
                <span className="font-black text-purple-300">+{calc.tomeXp.toLocaleString()} XP</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                value={tomeCount}
                onChange={(e) => setTomeCount(Number(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
              <div className="text-[11px] text-zinc-400 flex justify-between mt-1">
                <span>700 base + 135/prior</span>
                <span className="text-emerald-400 font-semibold">
                  Jumps Lvl {calc.safeLvl} → Lvl {calc.postTomeLevel}
                </span>
              </div>
            </div>

            {/* Wisdom Rune selector */}
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-zinc-300 font-semibold">Wisdom Rune (@ {matchMinute}:00)</span>
                <span className="font-black text-sky-300">+{calc.wisdomXp.toLocaleString()} XP</span>
              </div>
              <input
                type="range"
                min="7"
                max="42"
                step="7"
                value={matchMinute}
                onChange={(e) => setMatchMinute(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <div className="text-[11px] text-zinc-400 flex justify-between mt-1">
                <span>280 × 7m ({(calc.wisdomXp * 2).toLocaleString()} team XP)</span>
                <span className="text-emerald-400 font-semibold">
                  Jumps Lvl {calc.safeLvl} → Lvl {calc.postWisdomLevel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Creep & Neutral Camp XP Reference Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-lg overflow-x-auto">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Creep &amp; Neutral Camp XP Reference Values
            </h3>
          </div>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2 pr-3 font-semibold">Unit / Camp</th>
                <th className="py-2 px-3 font-semibold">Full XP</th>
                <th className="py-2 px-3 font-semibold">If Denied (50%)</th>
                <th className="py-2 pl-3 font-semibold">Your Split ({heroesSharingXp} Hero)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {CREEP_XP_TABLE.map((c) => (
                <tr key={c.id}>
                  <td className="py-2 pr-3">
                    <div className="font-bold text-white">{c.name}</div>
                    <div className="text-[10px] text-zinc-400">{c.notes}</div>
                  </td>
                  <td className="py-2 px-3 font-bold text-sky-400">{c.baseXp} XP</td>
                  <td className="py-2 px-3 text-amber-400">
                    {c.category === 'Lane' ? `${c.deniedXp} XP` : '—'}
                  </td>
                  <td className="py-2 pl-3 font-bold text-emerald-400">
                    {(c.baseXp / heroesSharingXp).toFixed(1)} XP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tome of Knowledge & Wisdom Timing Schedule */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-lg overflow-x-auto">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Tome of Knowledge &amp; Wisdom XP by Timing
              </h3>
            </div>
            <span className="text-[11px] text-zinc-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" /> Scales every cycle
            </span>
          </div>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2 pr-3 font-semibold">Cycle #</th>
                <th className="py-2 px-3 font-semibold">Tome Timing (10m)</th>
                <th className="py-2 px-3 font-semibold text-purple-300">Tome XP</th>
                <th className="py-2 px-3 font-semibold">Wisdom Timing (7m)</th>
                <th className="py-2 pl-3 font-semibold text-sky-300">Wisdom XP (Solo / 2× Team)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {tomeScheduleRows.map((r) => (
                <tr key={r.idx} className={r.idx === tomeCount ? 'bg-purple-950/20' : ''}>
                  <td className="py-2.5 pr-3 font-bold text-zinc-300">#{r.idx}</td>
                  <td className="py-2.5 px-3 font-semibold text-white">{r.tomeTiming}</td>
                  <td className="py-2.5 px-3 font-bold text-purple-400">+{r.tomeXp.toLocaleString()} XP</td>
                  <td className="py-2.5 px-3 font-semibold text-white">{r.wisdomTiming}</td>
                  <td className="py-2.5 pl-3 font-bold text-sky-400">
                    +{r.wisdomXp.toLocaleString()} ({r.wisdomTeamXp.toLocaleString()})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-3 pt-3 border-t border-zinc-800 text-[11px] text-zinc-400 leading-relaxed">
            <strong className="text-zinc-200">Tome vs Wisdom Note: </strong>
            Tome of Knowledge grants <strong>700 + 135 × (Tome# − 1) XP</strong> at 10-minute intervals, while modern 7-minute Wisdom Runes/Shrines grant <strong>280 × (Minute ÷ 7) XP</strong> both to the capturer and the lowest-XP teammate.
          </div>
        </div>
      </div>
    </div>
  );
}
