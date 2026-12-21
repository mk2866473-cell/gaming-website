/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Copy, Check, Info, Coffee
} from 'lucide-react';

// Community-tracked cumulative Inter-Knot EXP milestones (Lv 50 ~272k, Lv 60 ~1,554,800).
// Intermediate levels between major checkpoints are interpolated estimates because HoYoverse
// does not publish an official full-level table inside the client.
const CUMULATIVE_EXP_BY_LEVEL: Record<number, number> = {
  1: 0,
  10: 4200,
  15: 10500,
  20: 21500,
  25: 37500,
  30: 60500,
  35: 92500,
  40: 136500,
  45: 196500,
  50: 272000,
  51: 307000,
  52: 355265,
  53: 416790,
  54: 491580,
  55: 579630,
  56: 729630,
  57: 911210,
  58: 1124375,
  59: 1339585,
  60: 1554800
};

function getEstimatedCumulativeExp(level: number): number {
  const clamped = Math.max(1, Math.min(60, Math.round(level)));
  if (CUMULATIVE_EXP_BY_LEVEL[clamped] !== undefined) {
    return CUMULATIVE_EXP_BY_LEVEL[clamped];
  }
  const keys = Object.keys(CUMULATIVE_EXP_BY_LEVEL).map(Number).sort((a, b) => a - b);
  let lower = 1;
  let upper = 60;
  for (const k of keys) {
    if (k <= clamped) lower = k;
    if (k >= clamped && upper === 60) upper = k;
  }
  const lowExp = CUMULATIVE_EXP_BY_LEVEL[lower];
  const highExp = CUMULATIVE_EXP_BY_LEVEL[upper];
  const ratio = (clamped - lower) / Math.max(1, upper - lower);
  return Math.round(lowExp + ratio * (highExp - lowExp));
}

const EXP_PER_BATTERY_CHARGE = 10; // Verified ZZZ rate: 1 Battery Charge spent = 10 Inter-Knot EXP

export default function ZzzInterKnotBatteryPlanner() {
  const [currentLevel, setCurrentLevel] = useState<number>(38);
  const [targetLevel, setTargetLevel] = useState<number>(50);
  const [currentBattery, setCurrentBattery] = useState<number>(180);
  const [etherBatteriesHeld, setEtherBatteriesHeld] = useState<number>(8); // 60 charge = 600 EXP each
  const [drinkDailyCoffee, setDrinkDailyCoffee] = useState<boolean>(true); // +60 charge = +600 EXP/day
  const [targetActivity, setTargetActivity] = useState<'discs' | 'promotion' | 'exp' | 'dennies'>('discs');
  const [copied, setCopied] = useState<boolean>(false);

  const calculations = useMemo(() => {
    const safeTarget = Math.max(currentLevel, targetLevel);
    const startExp = getEstimatedCumulativeExp(currentLevel);
    const endExp = getEstimatedCumulativeExp(safeTarget);
    const expNeeded = Math.max(0, endExp - startExp);

    const dailyNaturalBattery = 240; // 1 charge per 6 mins = 240/day
    const dailyCoffeeBattery = drinkDailyCoffee ? 60 : 0;
    const totalDailyBattery = dailyNaturalBattery + dailyCoffeeBattery;

    // 1 Battery Charge = 10 Inter-Knot EXP; Daily Errands = +600 EXP/day
    // Total daily EXP = 2,400 (Natural) + 600 (Errands) [+ 600 Coffee] = 3,600 EXP/day (or 3,000 without coffee)
    const dailyBatteryExp = totalDailyBattery * EXP_PER_BATTERY_CHARGE;
    const dailyErrandsExp = 600;
    const dailyTotalExp = dailyBatteryExp + dailyErrandsExp;

    const etherBatteryCharge = etherBatteriesHeld * 60;
    const availableReserveCharge = etherBatteryCharge + Math.max(0, currentBattery);
    const reserveExp = availableReserveCharge * EXP_PER_BATTERY_CHARGE;

    const remainingExpAfterReserves = Math.max(0, expNeeded - reserveExp);
    const daysToTarget = Number((remainingExpAfterReserves / dailyTotalExp).toFixed(1));

    const totalBatteryNeededPure = Math.ceil(expNeeded / EXP_PER_BATTERY_CHARGE);
    const batteryFromDailyRegen = Math.ceil(remainingExpAfterReserves / dailyTotalExp) * totalDailyBattery;
    const totalFarmableBattery = availableReserveCharge + batteryFromDailyRegen;

    let costPerRun = 60; // Routine Cleanup = 60
    if (targetActivity === 'promotion' || targetActivity === 'exp' || targetActivity === 'dennies') {
      costPerRun = 40;
    }

    const totalRunsPossible = Math.floor(totalFarmableBattery / costPerRun);

    return {
      safeTarget,
      expNeeded,
      totalDailyBattery,
      dailyTotalExp,
      etherBatteryCharge,
      reserveExp,
      daysToTarget,
      totalBatteryNeededPure,
      costPerRun,
      totalRunsPossible
    };
  }, [currentLevel, targetLevel, currentBattery, etherBatteriesHeld, drinkDailyCoffee, targetActivity]);

  const handleCopy = () => {
    const text = `ZZZ Inter-Knot & Battery Plan:
Level Span: Lv ${currentLevel} -> Lv ${calculations.safeTarget}
Estimated Inter-Knot EXP Needed: ~${calculations.expNeeded.toLocaleString()} EXP
Daily Income: ${calculations.dailyTotalExp.toLocaleString()} EXP/day (${calculations.totalDailyBattery} Charge × 10 EXP + 600 Errands)
Reserves Held: ${currentBattery} Current Charge + ${etherBatteriesHeld} Ether Batteries (= ${calculations.reserveExp.toLocaleString()} EXP)
Estimated Time: ~${calculations.daysToTarget} Days (~${calculations.totalRunsPossible} ${targetActivity.toUpperCase()} runs at ${calculations.costPerRun} Battery each)`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 shadow-xl text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800">
              1 BATTERY = 10 INTER-KNOT EXP
            </span>
            <span className="text-xs text-slate-400">Coff Cafe &amp; Battery Economy</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Inter-Knot Level Rewards &amp; Battery Charge Planner
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Plan Inter-Knot rank progression (Lv 1–60) using verified 10 EXP per Battery Charge conversion, Coff Cafe (+60 Charge), and Daily Errands (+600 EXP).
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Timeline'}
        </button>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Level Span */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
            Inter-Knot Level Span
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-[11px] text-slate-400 block mb-1">Current Level (1–59)</span>
              <input
                type="number"
                min={1}
                max={59}
                value={currentLevel}
                onChange={(e) => setCurrentLevel(Math.max(1, Math.min(59, parseInt(e.target.value) || 1)))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block mb-1">Target Level (2–60)</span>
              <input
                type="number"
                min={currentLevel}
                max={60}
                value={calculations.safeTarget}
                onChange={(e) => setTargetLevel(Math.max(currentLevel, Math.min(60, parseInt(e.target.value) || 60)))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-amber-300 font-bold"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { c: 20, t: 35, label: '20 → 35' },
              { c: 35, t: 50, label: '35 → 50 (Legendary)' },
              { c: 50, t: 60, label: '50 → 60 (Max)' }
            ].map(p => (
              <button
                key={p.label}
                onClick={() => { setCurrentLevel(p.c); setTargetLevel(p.t); }}
                className="text-[10px] px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:border-amber-500"
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-500">Lv 50 unlocks Agent Lv 60 cap &amp; max Routine Cleanup S-Rank drops.</p>
        </div>

        {/* Energy & Consumables */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
            Battery Inventory
          </label>
          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Current Battery Charge</span>
                <span className="font-bold text-amber-300">{currentBattery} / 240 ({currentBattery * 10} EXP)</span>
              </div>
              <input
                type="range"
                min={0}
                max={240}
                value={currentBattery}
                onChange={(e) => setCurrentBattery(parseInt(e.target.value))}
                className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Ether Batteries Held (60 Charge each)</span>
                <span className="font-bold text-cyan-300">{etherBatteriesHeld} (= {etherBatteriesHeld * 600} EXP)</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={etherBatteriesHeld}
                onChange={(e) => setEtherBatteriesHeld(parseInt(e.target.value))}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <span className="text-xs text-slate-300 flex items-center gap-1.5">
                <Coffee className="w-3.5 h-3.5 text-amber-400" /> Coff Cafe (+60 Charge = +600 EXP/d)
              </span>
              <input
                type="checkbox"
                checked={drinkDailyCoffee}
                onChange={(e) => setDrinkDailyCoffee(e.target.checked)}
                className="accent-amber-400 rounded w-4 h-4"
              />
            </label>
          </div>
        </div>

        {/* Target Activity */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
            Primary Farming Focus
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'discs', label: 'Routine Cleanup (60)' },
              { id: 'promotion', label: 'Expert Challenge (40)' },
              { id: 'exp', label: 'Combat Simulation (40)' },
              { id: 'dennies', label: 'Dennie Farming (40)' }
            ].map(act => (
              <button
                key={act.id}
                onClick={() => setTargetActivity(act.id as any)}
                className={`py-2 px-1 text-xs font-bold rounded-lg transition-all ${
                  targetActivity === act.id
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {act.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-500">Notorious Hunt grants 3 free weekly boss runs with 0 Battery cost (awards 1× Proxy EXP bonuses separately).</p>
        </div>
      </div>

      {/* Output Results */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Estimated EXP Required</span>
          <div className="text-3xl font-black text-white">
            ~{calculations.expNeeded.toLocaleString()} <span className="text-xs font-normal text-slate-400">EXP</span>
          </div>
          <p className="text-xs text-slate-400">
            = {calculations.totalBatteryNeededPure.toLocaleString()} Battery Charge equiv. (1 Charge = 10 EXP)
          </p>
        </div>

        <div className="space-y-1 text-center md:border-x border-slate-800 px-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Estimated Days</span>
          <div className="text-4xl font-black text-amber-300">
            ~{calculations.daysToTarget} <span className="text-base font-bold text-slate-300">Days</span>
          </div>
          <p className="text-xs text-slate-400">
            {calculations.dailyTotalExp.toLocaleString()} EXP/day ({calculations.totalDailyBattery * 10} Battery + 600 Errands)
          </p>
        </div>

        <div className="space-y-1 text-right">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Farming Runs in Span</span>
          <div className="text-3xl font-black text-cyan-300">
            {calculations.totalRunsPossible.toLocaleString()} <span className="text-xs font-normal text-slate-400">Runs</span>
          </div>
          <p className="text-xs text-slate-400">
            At {calculations.costPerRun} Battery per run (excludes story/event bonus EXP)
          </p>
        </div>
      </div>

      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Cumulative EXP thresholds (such as ~272k at Lv 50 and ~1.55M at Lv 60) use community-tracked estimates because individual per-level requirements are not published in-game. Actual days may be faster when completing Story/Exploration commissions, Hollow Zero first-clears, and Officer Mewmew objectives, and Proxy Rank-Up trials are required every 10 levels (Lv 20, 30, 40, 50).
        </p>
      </div>
    </div>
  );
}
