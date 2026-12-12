/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';

export interface UpgradeStepCost {
  fromLevel: number;
  toLevel: number;
  powerPoints: number;
  coins: number;
  statMultiplier: string;
  unlockNote: string;
}

export const BRAWL_STARS_UPGRADE_STEPS: UpgradeStepCost[] = [
  { fromLevel: 1, toLevel: 2, powerPoints: 20, coins: 20, statMultiplier: '1.10×', unlockNote: '+10% Base HP & Damage' },
  { fromLevel: 2, toLevel: 3, powerPoints: 30, coins: 35, statMultiplier: '1.20×', unlockNote: '+20% Base HP & Damage' },
  { fromLevel: 3, toLevel: 4, powerPoints: 50, coins: 75, statMultiplier: '1.30×', unlockNote: '+30% Base HP & Damage' },
  { fromLevel: 4, toLevel: 5, powerPoints: 80, coins: 140, statMultiplier: '1.40×', unlockNote: '+40% Base HP & Damage' },
  { fromLevel: 5, toLevel: 6, powerPoints: 130, coins: 290, statMultiplier: '1.50×', unlockNote: '+50% Base HP & Damage' },
  { fromLevel: 6, toLevel: 7, powerPoints: 210, coins: 480, statMultiplier: '1.60×', unlockNote: 'Unlocks Gadgets (1,000 Coins)' },
  { fromLevel: 7, toLevel: 8, powerPoints: 340, coins: 800, statMultiplier: '1.70×', unlockNote: 'Unlocks 1st Gear Slot' },
  { fromLevel: 8, toLevel: 9, powerPoints: 550, coins: 1250, statMultiplier: '1.80×', unlockNote: 'Unlocks Star Powers (2,000 Coins)' },
  { fromLevel: 9, toLevel: 10, powerPoints: 890, coins: 1875, statMultiplier: '1.90×', unlockNote: 'Unlocks 2nd Gear Slot' },
  { fromLevel: 10, toLevel: 11, powerPoints: 1440, coins: 2800, statMultiplier: '2.00×', unlockNote: 'Unlocks Hypercharge (5,000 Coins)' },
];

const ADDON_PRICES = {
  gadget: 1000,
  starPower: 2000,
  superRareGear: 1000,
  epicGear: 1500,
  mythicGear: 2000,
  hypercharge: 5000,
};

function formatNum(val: number): string {
  return Math.round(val).toLocaleString();
}

export default function BrawlStarsUpgradeCalculator() {
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [targetLevel, setTargetLevel] = useState<number>(11);

  // Add-on selections
  const [gadgets, setGadgets] = useState<number>(1);
  const [starPowers, setStarPowers] = useState<number>(1);
  const [superRareGears, setSuperRareGears] = useState<number>(2);
  const [epicGears, setEpicGears] = useState<number>(0);
  const [mythicGears, setMythicGears] = useState<number>(0);
  const [includeHypercharge, setIncludeHypercharge] = useState<boolean>(true);

  // User inventory
  const [ownedPowerPoints, setOwnedPowerPoints] = useState<number>(4000);
  const [ownedCoins, setOwnedCoins] = useState<number>(20000);

  const applyPreset = (
    cur: number,
    tgt: number,
    g: number,
    sp: number,
    srg: number,
    eg: number,
    mg: number,
    hc: boolean
  ) => {
    setCurrentLevel(cur);
    setTargetLevel(tgt);
    setGadgets(g);
    setStarPowers(sp);
    setSuperRareGears(srg);
    setEpicGears(eg);
    setMythicGears(mg);
    setIncludeHypercharge(hc);
  };

  const resetDefaults = () => {
    applyPreset(1, 11, 1, 1, 2, 0, 0, true);
    setOwnedPowerPoints(4000);
    setOwnedCoins(20000);
  };

  const calc = useMemo(() => {
    const safeCurrent = Math.min(11, Math.max(1, currentLevel));
    const safeTarget = Math.min(11, Math.max(safeCurrent, targetLevel));

    const activeSteps = BRAWL_STARS_UPGRADE_STEPS.filter(
      (s) => s.fromLevel >= safeCurrent && s.toLevel <= safeTarget
    );

    const levelPowerPoints = activeSteps.reduce((acc, s) => acc + s.powerPoints, 0);
    const levelCoins = activeSteps.reduce((acc, s) => acc + s.coins, 0);

    const gadgetCoins = gadgets * ADDON_PRICES.gadget;
    const starPowerCoins = starPowers * ADDON_PRICES.starPower;
    const gearCoins =
      superRareGears * ADDON_PRICES.superRareGear +
      epicGears * ADDON_PRICES.epicGear +
      mythicGears * ADDON_PRICES.mythicGear;
    const hyperchargeCoins = includeHypercharge ? ADDON_PRICES.hypercharge : 0;

    const addonCoins = gadgetCoins + starPowerCoins + gearCoins + hyperchargeCoins;
    const totalCoins = levelCoins + addonCoins;

    const remainingPowerPoints = ownedPowerPoints - levelPowerPoints;
    const remainingCoins = ownedCoins - totalCoins;

    const currentMult = 1 + (safeCurrent - 1) * 0.1;
    const targetMult = 1 + (safeTarget - 1) * 0.1;
    const statIncreasePct = ((targetMult - currentMult) / currentMult) * 100;

    return {
      safeCurrent,
      safeTarget,
      levelPowerPoints,
      levelCoins,
      addonCoins,
      gadgetCoins,
      starPowerCoins,
      gearCoins,
      hyperchargeCoins,
      totalCoins,
      remainingPowerPoints,
      remainingCoins,
      currentMult,
      targetMult,
      statIncreasePct,
    };
  }, [
    currentLevel,
    targetLevel,
    gadgets,
    starPowers,
    superRareGears,
    epicGears,
    mythicGears,
    includeHypercharge,
    ownedPowerPoints,
    ownedCoins,
  ]);

  return (
    <div className="space-y-6">
      {/* Quick Presets */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-400 mr-1">Quick Build Presets:</span>
          <button
            type="button"
            onClick={() => applyPreset(1, 11, 1, 1, 2, 0, 0, true)}
            className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            1 → 11 Full Competitive Build
          </button>
          <button
            type="button"
            onClick={() => applyPreset(7, 11, 0, 1, 2, 0, 0, true)}
            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            7 → 11 Ranked Finish
          </button>
          <button
            type="button"
            onClick={() => applyPreset(1, 9, 1, 1, 1, 0, 0, false)}
            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            1 → 9 Budget Push
          </button>
          <button
            type="button"
            onClick={() => applyPreset(1, 11, 0, 0, 0, 0, 0, false)}
            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            1 → 11 Levels Only
          </button>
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

      {/* Main Controls + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Level Range, Add-ons, Current Resources */}
        <div className="lg:col-span-7 space-y-5">
          {/* Level Range */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>1. Power Level Range (1–11)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-semibold">Current Power Level</span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    Power {calc.safeCurrent} ({calc.currentMult.toFixed(2)}×)
                  </span>
                </div>
                <select
                  value={calc.safeCurrent}
                  onChange={(e) => {
                    const nextCur = Number(e.target.value);
                    setCurrentLevel(nextCur);
                    if (targetLevel < nextCur) setTargetLevel(nextCur);
                  }}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-white font-semibold focus:border-amber-500 focus:outline-none"
                >
                  {Array.from({ length: 11 }, (_, i) => i + 1).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Power Level {lvl}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-semibold">Target Power Level</span>
                  <span className="font-mono font-bold text-amber-300 tabular-nums">
                    Power {calc.safeTarget} ({calc.targetMult.toFixed(2)}×)
                  </span>
                </div>
                <select
                  value={calc.safeTarget}
                  onChange={(e) => setTargetLevel(Number(e.target.value))}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-white font-semibold focus:border-amber-500 focus:outline-none"
                >
                  {Array.from({ length: 11 - calc.safeCurrent + 1 }, (_, i) => calc.safeCurrent + i).map(
                    (lvl) => (
                      <option key={lvl} value={lvl}>
                        Power Level {lvl}
                      </option>
                    )
                  )}
                </select>
              </label>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 border-t border-zinc-800/80">
              <span>
                Base HP &amp; Damage Boost:{' '}
                <strong className="text-emerald-300 font-mono tabular-nums">
                  +{calc.statIncreasePct.toFixed(1)}%
                </strong>{' '}
                ({calc.currentMult.toFixed(2)}× <ArrowRight className="w-3 h-3 inline" />{' '}
                {calc.targetMult.toFixed(2)}×)
              </span>
              <span className="font-mono tabular-nums">
                {calc.safeTarget - calc.safeCurrent} level{' '}
                {calc.safeTarget - calc.safeCurrent === 1 ? 'upgrade' : 'upgrades'}
              </span>
            </div>
          </div>

          {/* Add-ons */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-400" />
                <span>2. Kit Add-Ons (Gadget, Star Power, Gears, Hypercharge)</span>
              </h3>
              <span className="text-[11px] text-zinc-400">
                Add-ons cost Coins only
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Gadgets (P7+)</span>
                  <span className="text-amber-300 font-mono tabular-nums">1,000 Coins ea</span>
                </div>
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setGadgets(n)}
                      className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${
                        gadgets === n
                          ? 'bg-amber-500 border-amber-400 text-zinc-950'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Star Powers (P9+)</span>
                  <span className="text-amber-300 font-mono tabular-nums">2,000 Coins ea</span>
                </div>
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setStarPowers(n)}
                      className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${
                        starPowers === n
                          ? 'bg-amber-500 border-amber-400 text-zinc-950'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <label className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Super Rare Gears</span>
                  <span className="text-sky-300 font-mono tabular-nums">1,000 Coins ea</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={superRareGears}
                  onChange={(e) =>
                    setSuperRareGears(Math.max(0, Math.min(6, Number(e.target.value) || 0)))
                  }
                  className="w-full rounded-lg bg-zinc-900 border border-zinc-800 px-2.5 py-1.5 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Epic Gears</span>
                  <span className="text-violet-300 font-mono tabular-nums">1,500 Coins ea</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={epicGears}
                  onChange={(e) =>
                    setEpicGears(Math.max(0, Math.min(6, Number(e.target.value) || 0)))
                  }
                  className="w-full rounded-lg bg-zinc-900 border border-zinc-800 px-2.5 py-1.5 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Mythic Gears</span>
                  <span className="text-rose-300 font-mono tabular-nums">2,000 Coins ea</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={mythicGears}
                  onChange={(e) =>
                    setMythicGears(Math.max(0, Math.min(6, Number(e.target.value) || 0)))
                  }
                  className="w-full rounded-lg bg-zinc-900 border border-zinc-800 px-2.5 py-1.5 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                />
              </label>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Hypercharge (P11)</span>
                  <span className="text-fuchsia-300 font-mono tabular-nums">5,000 Coins</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIncludeHypercharge((v) => !v)}
                  className={`w-full py-1.5 rounded-lg border font-bold cursor-pointer transition-colors ${
                    includeHypercharge
                      ? 'bg-violet-600 border-violet-500 text-white'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {includeHypercharge ? 'Included (+5,000 Coins)' : 'Not Included (0 Coins)'}
                </button>
              </div>
            </div>
          </div>

          {/* Current Inventory */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>3. Your Current Resources (For Remaining Balance)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-zinc-400">Owned Power Points</span>
                <input
                  type="number"
                  min={0}
                  max={1000000}
                  value={ownedPowerPoints}
                  onChange={(e) => setOwnedPowerPoints(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-zinc-400">Owned Coins</span>
                <input
                  type="number"
                  min={0}
                  max={5000000}
                  value={ownedCoins}
                  onChange={(e) => setOwnedCoins(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white font-mono tabular-nums focus:border-amber-500 focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right: Cost Summary & Remaining Balance */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-amber-500/30 bg-zinc-900/80 p-5 space-y-5">
            <div>
              <div className="text-xs font-semibold text-zinc-400">
                Total Upgrade Budget (Power {calc.safeCurrent} → {calc.safeTarget})
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                  <div className="text-[11px] text-zinc-400">Total Power Points</div>
                  <div className="mt-1 text-2xl font-extrabold text-fuchsia-300 font-mono tabular-nums">
                    {formatNum(calc.levelPowerPoints)}
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                  <div className="text-[11px] text-zinc-400">Total Coins Needed</div>
                  <div className="mt-1 text-2xl font-extrabold text-amber-300 font-mono tabular-nums">
                    {formatNum(calc.totalCoins)}
                  </div>
                </div>
              </div>
            </div>

            {/* Coin Breakdown */}
            <div className="space-y-2 pt-3 border-t border-zinc-800 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">
                  Level Upgrades (P{calc.safeCurrent} → P{calc.safeTarget})
                </span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {formatNum(calc.levelCoins)} Coins
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Gadgets ({gadgets} × 1,000)</span>
                <span className="font-mono font-bold text-zinc-200 tabular-nums">
                  {formatNum(calc.gadgetCoins)} Coins
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Star Powers ({starPowers} × 2,000)</span>
                <span className="font-mono font-bold text-zinc-200 tabular-nums">
                  {formatNum(calc.starPowerCoins)} Coins
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">
                  Gears ({superRareGears} SR / {epicGears} Epic / {mythicGears} Mythic)
                </span>
                <span className="font-mono font-bold text-zinc-200 tabular-nums">
                  {formatNum(calc.gearCoins)} Coins
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">
                  Hypercharge ({includeHypercharge ? '5,000' : '0'})
                </span>
                <span className="font-mono font-bold text-zinc-200 tabular-nums">
                  {formatNum(calc.hyperchargeCoins)} Coins
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 font-bold">
                <span className="text-white">Add-Ons Subtotal</span>
                <span className="font-mono text-amber-300 tabular-nums">
                  {formatNum(calc.addonCoins)} Coins
                </span>
              </div>
            </div>

            {/* Remaining Resources */}
            <div className="pt-3 border-t border-zinc-800 space-y-2.5">
              <div className="text-xs font-bold text-white">Remaining Resources After Upgrade</div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-300">Power Points Balance</span>
                <span
                  className={`inline-flex items-center gap-1 font-mono font-bold tabular-nums ${
                    calc.remainingPowerPoints >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {calc.remainingPowerPoints >= 0 ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>+{formatNum(calc.remainingPowerPoints)} left</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Short {formatNum(Math.abs(calc.remainingPowerPoints))} PP</span>
                    </>
                  )}
                </span>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-300">Coins Balance</span>
                <span
                  className={`inline-flex items-center gap-1 font-mono font-bold tabular-nums ${
                    calc.remainingCoins >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {calc.remainingCoins >= 0 ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>+{formatNum(calc.remainingCoins)} left</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Short {formatNum(Math.abs(calc.remainingCoins))} Coins</span>
                    </>
                  )}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Cost values used: Power 1–11 totals 3,740 Power Points &amp; 7,765 Coins (levels
              only); Gadgets 1,000 Coins; Super Rare Gears 1,000 / Epic 1,500 / Mythic 2,000 Coins;
              Star Powers 2,000 Coins; Hypercharge 5,000 Coins. Mastery/event discounts may vary.
            </p>
          </div>
        </div>
      </div>

      {/* Per-Level Cost Table */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white">
            Per-Level Power Points &amp; Coins Cost Table (Power 1–11)
          </h3>
          <span className="text-xs text-zinc-400">
            Highlighting selected range P{calc.safeCurrent} → P{calc.safeTarget}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2.5 pr-3 font-semibold">Upgrade Step</th>
                <th className="py-2.5 px-3 font-semibold text-right">Power Points</th>
                <th className="py-2.5 px-3 font-semibold text-right">Coins</th>
                <th className="py-2.5 px-3 font-semibold text-right">Cumulative PP</th>
                <th className="py-2.5 px-3 font-semibold text-right">Cumulative Coins</th>
                <th className="py-2.5 px-3 font-semibold">Stat Scale</th>
                <th className="py-2.5 px-3 font-semibold">Unlock / Milestone</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {BRAWL_STARS_UPGRADE_STEPS.map((step, idx) => {
                const cumPP = BRAWL_STARS_UPGRADE_STEPS.slice(0, idx + 1).reduce(
                  (a, s) => a + s.powerPoints,
                  0
                );
                const cumCoins = BRAWL_STARS_UPGRADE_STEPS.slice(0, idx + 1).reduce(
                  (a, s) => a + s.coins,
                  0
                );
                const inRange =
                  step.fromLevel >= calc.safeCurrent && step.toLevel <= calc.safeTarget;
                const completed = step.toLevel <= calc.safeCurrent;

                return (
                  <tr
                    key={step.toLevel}
                    className={
                      inRange
                        ? 'bg-amber-500/10 text-white'
                        : 'text-zinc-400 hover:bg-zinc-950/60'
                    }
                  >
                    <td className="py-2.5 pr-3 font-bold font-mono tabular-nums whitespace-nowrap">
                      Power {step.fromLevel} → {step.toLevel}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-fuchsia-300">
                      {formatNum(step.powerPoints)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-300">
                      {formatNum(step.coins)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {formatNum(cumPP)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {formatNum(cumCoins)}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums">{step.statMultiplier}</td>
                    <td className="py-2.5 px-3">{step.unlockNote}</td>
                    <td className="py-2.5 pl-3 text-right font-semibold whitespace-nowrap">
                      {inRange ? (
                        <span className="text-amber-300">Included</span>
                      ) : completed ? (
                        <span className="text-emerald-400">Owned</span>
                      ) : (
                        <span className="text-zinc-500">Above Goal</span>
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
