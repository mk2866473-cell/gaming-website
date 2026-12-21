/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Calculator, Zap, TrendingUp, Info } from 'lucide-react';

/**
 * Estimated Hero Essence (Dust) cost per Resonance level step.
 * - Pre-240 (1..239): In-game Hero Essence gates hit every 10th level per hero across
 *   the 5 Hands of Resonance; we distribute that cost evenly across every level so
 *   partial ranges (e.g., 181 -> 189) accurately reflect progress instead of returning 0.
 * - Post-240 (240+): Resonance Synergy consumes Hero Essence on every single level up.
 */
function getEstimatedDustForLevelStep(lvl: number): number {
  if (lvl < 60) return 60;
  if (lvl < 100) return 150;
  if (lvl < 140) return 300;
  if (lvl < 180) return 450;
  if (lvl < 200) return 800; // Covers 181->189..199 smoothly (~8,000 per 10-level 5-hero tier)
  if (lvl < 240) return 1200; // ~12,000 per 10-level 5-hero tier approaching 240 cap
  // Resonance Synergy (240+): every single level uses Essence directly (~3,000 -> ~7,000+)
  return Math.round(3000 + Math.min(60, lvl - 240) * 70);
}

export default function AfkjResourcePlannerTool() {
  const [currentResonance, setCurrentResonance] = useState<number>(181);
  const [targetResonance, setTargetResonance] = useState<number>(240);

  const [hourlyDustRate, setHourlyDustRate] = useState<number>(38); // dust per hour from AFK
  const [dailyInstantAfkCount, setDailyInstantAfkCount] = useState<number>(3); // instant claims daily

  const safeTarget = Math.max(currentResonance, targetResonance);

  // Calculations across EVERY level (fixes 181 -> 189 returning 0)
  const calculations = useMemo(() => {
    const levelDiff = Math.max(0, safeTarget - currentResonance);

    let totalDustNeeded = 0;
    for (let lvl = currentResonance; lvl < safeTarget; lvl++) {
      totalDustNeeded += getEstimatedDustForLevelStep(lvl);
    }

    // Daily Dust generation estimate:
    // (Hourly AFK rate * 24) + (Instant claims * 2h AFK yield) + Daily Quests + Daily Store
    const base24hDust = hourlyDustRate * 24;
    const instantAfkDust = dailyInstantAfkCount * (hourlyDustRate * 2);
    const dailyShopDust = 800;
    const dailyQuestDust = 200;

    const totalDailyDustIncome = base24hDust + instantAfkDust + dailyShopDust + dailyQuestDust;
    const daysToTarget =
      totalDailyDustIncome > 0 && totalDustNeeded > 0
        ? Math.ceil(totalDustNeeded / totalDailyDustIncome)
        : 0;

    // Pre-240 levels use Gold & Training Manuals; Post-240 Synergy uses Hero Essence directly
    const pre240Levels = Math.max(0, Math.min(240, safeTarget) - Math.min(240, currentResonance));
    const estimatedGoldNote = pre240Levels * 250000;

    return {
      levelDiff,
      totalDustNeeded,
      totalDailyDustIncome,
      daysToTarget,
      estimatedGoldNote,
      avgDustPerLevel: levelDiff > 0 ? Math.round(totalDustNeeded / levelDiff) : 0,
    };
  }, [currentResonance, safeTarget, hourlyDustRate, dailyInstantAfkCount]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 via-purple-900/20 to-zinc-900 border border-purple-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Resonance Hero Essence Estimator
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Calculator className="w-6 h-6 text-purple-400" />
              AFK Journey Hero Essence (Dust) Planner
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Estimate Hero Essence (Dust) across every Resonance level step (including sub-10 ranges like 181→189 and Lv 240+ Synergy) plus daily AFK income pacing.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right shrink-0">
            <div>
              <div className="text-xs text-zinc-400">Est. Days to Target</div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                ~{calculations.daysToTarget} Days
              </div>
            </div>
            <div className="border-l border-zinc-800 pl-4">
              <div className="text-xs text-zinc-400">Est. Dust Needed</div>
              <div className="text-2xl font-black text-purple-300 font-mono">
                {calculations.totalDustNeeded.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Honest Formula Note */}
      <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Estimate Note:</strong> Pre-240 Hero Essence is charged in-game at 10-level hero breakthroughs across your 5 Hands of Resonance, so this planner prorates Essence across every level step (e.g., 181→189) to reflect progress toward the next wall. At Lv 240+ (Resonance Synergy), every single level requires Hero Essence directly, and excess Training Manuals can convert at 3,300:1.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Resonance Levels */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-400" />
            1. Resonance Level Target
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-zinc-400 flex justify-between mb-1">
                <span>Current Resonance Level:</span>
                <span className="font-mono text-amber-300 font-bold">Lv {currentResonance}</span>
              </label>
              <input
                type="range"
                min="1"
                max="300"
                value={currentResonance}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setCurrentResonance(val);
                  if (targetResonance < val) setTargetResonance(val);
                }}
                className="w-full accent-purple-500"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 flex justify-between mb-1">
                <span>Target Resonance Level:</span>
                <span className="font-mono text-amber-300 font-bold">Lv {safeTarget}</span>
              </label>
              <input
                type="range"
                min="1"
                max="300"
                value={safeTarget}
                onChange={(e) => setTargetResonance(parseInt(e.target.value, 10))}
                className="w-full accent-purple-500"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-800 grid grid-cols-2 gap-3 text-xs">
            <div className="bg-zinc-950/70 p-2.5 rounded border border-zinc-800">
              <div className="text-zinc-400">Levels Gained</div>
              <div className="text-sm font-bold text-white font-mono">+{calculations.levelDiff} Lvls</div>
            </div>
            <div className="bg-zinc-950/70 p-2.5 rounded border border-zinc-800">
              <div className="text-zinc-400">Avg. Dust / Level</div>
              <div className="text-sm font-bold text-purple-300 font-mono">
                ~{calculations.avgDustPerLevel.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Income Sources */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            2. Daily AFK Income Sources
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-zinc-400 flex justify-between mb-1">
                <span>AFK Hourly Dust Yield:</span>
                <span className="font-mono text-amber-300 font-bold">{hourlyDustRate} / hr</span>
              </label>
              <input
                type="number"
                value={hourlyDustRate}
                onChange={(e) => setHourlyDustRate(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-purple-500 outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 flex justify-between mb-1">
                <span>Instant AFK Claims Per Day:</span>
                <span className="font-mono text-amber-300 font-bold">{dailyInstantAfkCount} attempts</span>
              </label>
              <input
                type="range"
                min="0"
                max="6"
                value={dailyInstantAfkCount}
                onChange={(e) => setDailyInstantAfkCount(parseInt(e.target.value, 10))}
                className="w-full accent-purple-500"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-800 grid grid-cols-2 gap-3 text-xs">
            <div className="bg-zinc-950/70 p-2.5 rounded border border-zinc-800">
              <div className="text-zinc-400">Est. Daily Dust Income</div>
              <div className="text-sm font-bold text-emerald-400 font-mono">
                ~{calculations.totalDailyDustIncome.toLocaleString()} / day
              </div>
            </div>
            <div className="bg-zinc-950/70 p-2.5 rounded border border-zinc-800">
              <div className="text-zinc-400">Est. Pre-240 Gold</div>
              <div className="text-sm font-bold text-amber-300 font-mono">
                ~{(calculations.estimatedGoldNote / 1000000).toFixed(1)}M
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
