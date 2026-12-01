/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Feather,
  Clock,
  Award,
  CheckCircle,
  AlertTriangle,
  Info,
  Play,
  RotateCcw,
  Sparkles,
  Layers,
  ShieldAlert,
  Flame
} from 'lucide-react';
import {
  OSRS_BIRDHOUSE_TIERS,
  OSRS_BIRDHOUSE_MECHANICS,
  OsrsBirdhouseTier,
  calculateBirdhousePlan,
  calculateBirdhouseDaily
} from '../../data/osrsFarmingBirdhouseData';
import {
  OSRS_XP_TABLE,
  clampOsrsLevel,
  clampOsrsXp,
  getOsrsXpForLevel,
  getOsrsLevelForXp
} from '../../data/osrsXpData';

const BIRDHOUSE_TIMER_STORAGE_KEY = 'osrs_birdhouse_fill_timer_ms';

export default function OsrsBirdhouseCalculator(): React.JSX.Element {
  // Player Stats
  const [hunterLevel, setHunterLevel] = useState<number>(89);
  const [craftingLevel, setCraftingLevel] = useState<number>(90);
  const [currentXp, setCurrentXp] = useState<number>(getOsrsXpForLevel(89));
  const [targetLevel, setTargetLevel] = useState<number>(99);

  // Selected Tier
  const [selectedTierId, setSelectedTierId] = useState<string>('redwood');
  const [seedType, setSeedType] = useState<'low' | 'high'>('low');

  // Daily Frequency
  const [runsPerDay, setRunsPerDay] = useState<number>(6);

  // 50-Minute Interactive Fill Timer
  const [timerTargetMs, setTimerTargetMs] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem(BIRDHOUSE_TIMER_STORAGE_KEY);
      if (saved) {
        const parsed = parseInt(saved);
        if (!isNaN(parsed) && parsed > Date.now()) return parsed;
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [nowMs, setNowMs] = useState<number>(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleStartTimer = () => {
    const target = Date.now() + OSRS_BIRDHOUSE_MECHANICS.averageFillMinutes * 60 * 1000;
    setTimerTargetMs(target);
    try {
      localStorage.setItem(BIRDHOUSE_TIMER_STORAGE_KEY, target.toString());
    } catch {
      // ignore
    }
  };

  const handleResetTimer = () => {
    setTimerTargetMs(null);
    try {
      localStorage.removeItem(BIRDHOUSE_TIMER_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  // Sync Level / XP
  const handleHunterLevelChange = (lvl: number) => {
    const clamped = clampOsrsLevel(lvl);
    setHunterLevel(clamped);
    setCurrentXp(getOsrsXpForLevel(clamped));
  };

  const handleHunterXpChange = (xp: number) => {
    const clamped = clampOsrsXp(xp);
    setCurrentXp(clamped);
    setHunterLevel(getOsrsLevelForXp(clamped));
  };

  // Current Tier Item
  const currentTier = useMemo(
    () => OSRS_BIRDHOUSE_TIERS.find((t) => t.id === selectedTierId) || OSRS_BIRDHOUSE_TIERS[8],
    [selectedTierId]
  );

  // Auto-detect best tier
  const handleAutoSelectBest = () => {
    // Find highest tier where player meets both hunter and crafting levels
    const eligible = [...OSRS_BIRDHOUSE_TIERS]
      .reverse()
      .find((t) => hunterLevel >= t.hunterLevel && craftingLevel >= t.craftingLevel);
    if (eligible) {
      setSelectedTierId(eligible.id);
    }
  };

  // Goal Plan Calculations
  const planResult = useMemo(() => {
    return calculateBirdhousePlan(currentTier, currentXp, targetLevel);
  }, [currentTier, currentXp, targetLevel]);

  // Daily Calculations
  const dailyResult = useMemo(() => {
    return calculateBirdhouseDaily(currentTier, runsPerDay);
  }, [currentTier, runsPerDay]);

  // Timer Remaining
  const timerRemainingMs = timerTargetMs ? Math.max(0, timerTargetMs - nowMs) : 0;
  const timerMins = Math.floor(timerRemainingMs / (60 * 1000));
  const timerSecs = Math.floor((timerRemainingMs % (60 * 1000)) / 1000);
  const timerProgressPct = timerTargetMs
    ? Math.min(100, Math.floor(((50 * 60 * 1000 - timerRemainingMs) / (50 * 60 * 1000)) * 100))
    : 0;

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner / Level Controller */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-950/60 border border-amber-500/30 rounded-lg text-amber-400">
              <Feather className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                OSRS Birdhouse Calculator
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-600/40 text-emerald-300 font-mono">
                  Post-19-Aug-2026 Verified
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Fossil Island birdhouse run planning, exact post-change Hunter & Crafting XP, supply counts, and 50m fill timing.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Hunter Lvl
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={hunterLevel}
                onChange={(e) => handleHunterLevelChange(parseInt(e.target.value) || 1)}
                className="w-16 px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Crafting Lvl
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={craftingLevel}
                onChange={(e) => setCraftingLevel(clampOsrsLevel(parseInt(e.target.value) || 1))}
                className="w-16 px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Current Hunter XP
              </label>
              <input
                type="number"
                min={0}
                max={200000000}
                value={currentXp}
                onChange={(e) => handleHunterXpChange(parseInt(e.target.value) || 0)}
                className="w-32 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Target Lvl
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={targetLevel}
                onChange={(e) => setTargetLevel(clampOsrsLevel(parseInt(e.target.value) || 99))}
                className="w-16 px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Warning Callout for Post-19-Aug-2026 Hunter Changes */}
        <div className="mt-4 p-3 bg-slate-950/80 border border-slate-800 rounded-lg text-xs text-slate-400 leading-relaxed flex items-start gap-2.5">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-300">Updated Rebalanced Rates (Post-19-Aug-2026):</strong> All Hunter XP values below reflect the official rebalance (e.g. Regular 112 XP/house down from pre-change 280, Redwood 1,200 XP/house). Clockwork is <strong>returned on dismantle</strong>, so only <strong>4 clockworks</strong> are ever needed.
          </div>
        </div>
      </div>

      {/* SECTION 1: TIER SELECTION & STATS SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tier Selector Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                Select Birdhouse Tier
              </h3>
              <button
                type="button"
                onClick={handleAutoSelectBest}
                className="text-[11px] font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                Auto Best Tier
              </button>
            </div>

            {/* Tier Grid */}
            <div className="space-y-1.5">
              {OSRS_BIRDHOUSE_TIERS.map((tier) => {
                const canPlace = hunterLevel >= tier.hunterLevel;
                const canCraft = craftingLevel >= tier.craftingLevel;
                const isSelected = selectedTierId === tier.id;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`w-full p-2.5 rounded-lg border text-left text-xs transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-amber-950/60 border-amber-500 text-white shadow'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-slate-200">{tier.name}</div>
                      <div className="text-[10px] text-slate-500">
                        Req: Lvl {tier.hunterLevel} Hunter / Lvl {tier.craftingLevel} Crafting
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="font-bold text-amber-400">+{tier.hunterXpRun.toLocaleString()} XP</div>
                      <div className="text-[10px] text-slate-500">per run (4 spots)</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Seed Type Selection */}
            <div className="pt-2 border-t border-slate-800">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Seed Feed Type
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSeedType('low')}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    seedType === 'low'
                      ? 'bg-amber-950/60 border-amber-500 text-amber-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div>Low-level Seeds</div>
                  <div className="text-[10px] text-slate-500">10/house (40/run)</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSeedType('high')}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    seedType === 'high'
                      ? 'bg-amber-950/60 border-amber-500 text-amber-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div>High-level Seeds</div>
                  <div className="text-[10px] text-slate-500">5/house (20/run)</div>
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Seed type has zero effect on XP or nest yield. Low-level seeds (e.g. Barley) are standard.
              </p>
            </div>
          </div>
        </div>

        {/* Results & Interactive 50-Min Timer Column */}
        <div className="lg:col-span-7 space-y-4">
          {/* Per-Run Details Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs text-slate-400">Selected Tier:</span>
                <h3 className="text-lg font-bold text-white">{currentTier.name}</h3>
              </div>
              <span className="text-xs px-2.5 py-1 rounded bg-amber-950 border border-amber-500/40 text-amber-300 font-mono">
                4 Houses / Run
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[11px]">Hunter XP / Run</span>
                <div className="text-lg font-bold font-mono text-amber-400 mt-0.5">
                  {currentTier.hunterXpRun.toLocaleString()} XP
                </div>
                <div className="text-[10px] text-slate-500">{currentTier.hunterXpHouse} XP/house</div>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[11px]">Crafting XP / Run</span>
                <div className="text-lg font-bold font-mono text-slate-200 mt-0.5">
                  {currentTier.craftingXpRun} XP
                </div>
                <div className="text-[10px] text-slate-500">{currentTier.craftingXpHouse} XP/house built</div>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[11px]">Seeds Required</span>
                <div className="text-lg font-bold font-mono text-white mt-0.5">
                  {seedType === 'low' ? '40' : '20'} seeds
                </div>
                <div className="text-[10px] text-slate-500">
                  {seedType === 'low' ? '10 low-tier' : '5 high-tier'} / house
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[11px]">Net Clockworks</span>
                <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">
                  0 Consumed
                </div>
                <div className="text-[10px] text-slate-500">Returned on dismantle</div>
              </div>
            </div>

            {/* Loot & Estimates Bar */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-1.5">
              <div className="font-semibold text-slate-300 flex items-center justify-between">
                <span>Fixed Run Loot (4 Houses):</span>
                <span className="font-mono text-amber-300">40 Raw Bird Meat · 120–240 Feathers</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Bird nests: 1 seed nest max per house + 5 rolls on nest table. Average nest counts (≈5.5 regular to ≈11 redwood) are calculator model <strong className="text-slate-300">ESTIMATES</strong>, not fixed numbers.
              </div>
            </div>
          </div>

          {/* Interactive 50-Minute Fill Timer Card */}
          <div className="bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 rounded-xl p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  50-Minute Fill Timer (Average Fill Spacing)
                </h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-900/60 border border-amber-600/40 text-amber-300">
                AVERAGE TIMER
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Birds arrive at random (average 1 every 5 minutes, up to 10 birds = ≈50 min average). This is an <strong>average</strong>, NOT a guaranteed wall-clock timer.
            </p>

            {timerTargetMs ? (
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs text-slate-400">Time Until Houses Are Average Full:</span>
                  <span className="text-2xl font-extrabold font-mono text-amber-400">
                    {timerRemainingMs > 0 ? (
                      `${timerMins}m ${timerSecs}s`
                    ) : (
                      <span className="text-emerald-400">Houses Ready to Harvest!</span>
                    )}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ${
                      timerRemainingMs <= 0 ? 'bg-emerald-400' : 'bg-amber-500'
                    }`}
                    style={{ width: `${timerProgressPct}%` }}
                  />
                </div>

                <div className="flex justify-between items-center pt-1 text-xs">
                  <span className="text-slate-500">
                    Ready around: {new Date(timerTargetMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <button
                    onClick={handleResetTimer}
                    className="text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Timer
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleStartTimer}
                className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs rounded-lg shadow flex items-center justify-center gap-2 transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                Start 50-Minute Birdhouse Fill Timer
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: GOAL PLANNER & DAILY CALCULATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Goal Planner to Target Level */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            Runs Needed to Level {targetLevel} ({planResult.targetHunterXp.toLocaleString()} XP)
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-slate-400">XP Remaining</span>
              <div className="text-xl font-bold font-mono text-white mt-0.5">
                {planResult.hunterXpRemaining.toLocaleString()} XP
              </div>
              <div className="text-[10px] text-slate-500">Hunter Level {hunterLevel} → {targetLevel}</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-slate-400">Birdhouse Runs Needed</span>
              <div className="text-xl font-bold font-mono text-amber-400 mt-0.5">
                {planResult.runsNeeded.toLocaleString()} runs
              </div>
              <div className="text-[10px] text-slate-500">
                {planResult.totalHousesDismantled.toLocaleString()} total houses
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Total Logs Needed:</span>
              <span className="font-mono font-semibold text-white">
                {planResult.totalLogsNeeded.toLocaleString()} {currentTier.name.replace(' Birdhouse', '')} logs
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Total Seeds Needed:</span>
              <span className="font-mono font-semibold text-white">
                {seedType === 'low'
                  ? `${planResult.totalLowLevelSeedsNeeded.toLocaleString()} low-tier seeds`
                  : `${planResult.totalHighLevelSeedsNeeded.toLocaleString()} high-tier seeds`}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Bonus Crafting XP Gained:</span>
              <span className="font-mono font-semibold text-slate-300">
                +{planResult.totalCraftingXpGained.toLocaleString()} Crafting XP
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Permanent Clockworks Owned:</span>
              <span className="font-mono font-semibold text-emerald-400">
                4 clockworks (never consumed)
              </span>
            </div>
          </div>
        </div>

        {/* Daily Pace Calculator */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              Daily Birdhouse Routine
            </h3>
            <span className="text-xs font-mono font-bold text-amber-400">
              {runsPerDay} runs / day
            </span>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400">Set daily runs:</label>
            <input
              type="range"
              min={1}
              max={20}
              value={runsPerDay}
              onChange={(e) => setRunsPerDay(parseInt(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Casual (2–4 runs)</span>
              <span>Active (6–8 runs)</span>
              <span>Hardcore (10+ runs)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-2">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-slate-400">Daily Hunter XP</span>
              <div className="text-xl font-bold font-mono text-amber-400 mt-0.5">
                {dailyResult.dailyHunterXp.toLocaleString()} XP
              </div>
              <div className="text-[10px] text-slate-500">+{dailyResult.dailyCraftingXp} Crafting XP</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-slate-400">Average Wall-Clock Spacing</span>
              <div className="text-xl font-bold font-mono text-indigo-400 mt-0.5">
                {dailyResult.spacingHoursAverage}
              </div>
              <div className="text-[10px] text-slate-500">Spanning ~50m intervals</div>
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs space-y-1 text-slate-400">
            <div className="flex justify-between">
              <span>Daily Logs:</span>
              <span className="font-mono text-slate-200 font-semibold">{dailyResult.dailyLogs} logs/day</span>
            </div>
            <div className="flex justify-between">
              <span>Daily Seeds:</span>
              <span className="font-mono text-slate-200 font-semibold">
                {seedType === 'low' ? dailyResult.dailyLowLevelSeeds : dailyResult.dailyHighLevelSeeds} seeds/day
              </span>
            </div>
            <div className="flex justify-between">
              <span>Daily Bird Meat & Feathers:</span>
              <span className="font-mono text-slate-200">
                {dailyResult.dailyBirdMeat} meat · {dailyResult.dailyFeathersMin}–{dailyResult.dailyFeathersMax} feathers
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* INVENTORY & CHECKLIST */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          Recommended Inventory Checklist for a 4-Spot Fossil Island Run
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <div className="font-semibold text-slate-200">1. Required Tools</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              • Chisel & Hammer in inventory or toolbelt
            </div>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <div className="font-semibold text-slate-200">2. Reusable Clockworks</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              • 4 Clockworks (returned on dismantle)
            </div>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <div className="font-semibold text-slate-200">3. Logs & Seeds</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              • 4 Logs of your tier<br />• 40 Low-tier or 20 High-tier seeds
            </div>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <div className="font-semibold text-slate-200">4. Teleports & Agility</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              • Digsite pendant (Fossil Island)<br />• Mushtree transport network
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
