/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Coins,
  Clock,
  ShieldAlert,
  TrendingUp,
  RotateCcw,
  Copy,
  Check,
  AlertTriangle,
  Info,
  Sparkles,
} from 'lucide-react';

const BUYBACK_COOLDOWN_SEC = 480; // 8:00 fixed cooldown
const BUYBACK_RESPAWN_PENALTY_SEC = 25; // +25s added to next death respawn

/**
 * Official Dota 2 Respawn Time by Hero Level (1-30)
 * 1-5: 12, 15, 18, 21, 24s
 * 6-11: 26, 28, 30, 32, 34, 36s
 * 12-17: 44, 46, 48, 50, 52, 54s
 * 18-25: 65, 70, 75, 80, 85, 90, 95, 100s
 * 26-30: capped at 100s
 */
export function getDota2BaseRespawnSeconds(level: number): number {
  const lvl = Math.min(30, Math.max(1, Math.round(level)));
  if (lvl <= 5) return 9 + lvl * 3;
  if (lvl <= 11) return 24 + (lvl - 5) * 2;
  if (lvl <= 17) return 42 + (lvl - 11) * 2;
  if (lvl <= 25) return 60 + (lvl - 17) * 5;
  return 100;
}

export function getDota2BuybackCost(netWorth: number): number {
  return Math.round(200 + Math.max(0, netWorth) / 13);
}

export function getDota2DeathGoldLoss(netWorth: number): number {
  return Math.floor(Math.max(0, netWorth) / 40);
}

interface PresetScenario {
  id: string;
  label: string;
  level: number;
  netWorth: number;
  currentGold: number;
  reliableGold: number;
  gpm: number;
}

const BUYBACK_PRESETS: PresetScenario[] = [
  {
    id: 'early-support',
    label: 'Lvl 6 Support (3.2k NW)',
    level: 6,
    netWorth: 3200,
    currentGold: 620,
    reliableGold: 180,
    gpm: 290,
  },
  {
    id: 'mid-core',
    label: 'Lvl 15 Mid Core (12.5k NW)',
    level: 15,
    netWorth: 12500,
    currentGold: 1650,
    reliableGold: 550,
    gpm: 560,
  },
  {
    id: 'late-carry',
    label: 'Lvl 25 Carry (26k NW)',
    level: 25,
    netWorth: 26000,
    currentGold: 2900,
    reliableGold: 950,
    gpm: 680,
  },
  {
    id: 'ultra-late',
    label: 'Lvl 30 Ultra-Late (42k NW)',
    level: 30,
    netWorth: 42000,
    currentGold: 4100,
    reliableGold: 1400,
    gpm: 750,
  },
];

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export default function Dota2BuybackCalculator() {
  const [level, setLevel] = useState<number>(25);
  const [netWorth, setNetWorth] = useState<number>(26000);
  const [currentGold, setCurrentGold] = useState<number>(2900);
  const [reliableGold, setReliableGold] = useState<number>(950);
  const [gpm, setGpm] = useState<number>(680);
  const [priorBuybackPenalty, setPriorBuybackPenalty] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const applyPreset = (p: PresetScenario) => {
    setLevel(p.level);
    setNetWorth(p.netWorth);
    setCurrentGold(p.currentGold);
    setReliableGold(p.reliableGold);
    setGpm(p.gpm);
  };

  const resetDefaults = () => {
    applyPreset(BUYBACK_PRESETS[2]);
    setPriorBuybackPenalty(false);
  };

  const calc = useMemo(() => {
    const safeGold = Math.min(currentGold, Math.max(0, reliableGold));
    const unreliableGold = Math.max(0, currentGold - safeGold);

    const buybackCost = getDota2BuybackCost(netWorth);
    const deathGoldLossCap = getDota2DeathGoldLoss(netWorth);
    const actualUnreliableLostOnDeath = Math.min(unreliableGold, deathGoldLossCap);
    const goldAfterDeath = Math.max(0, currentGold - actualUnreliableLostOnDeath);

    const safeTotalGoldNeededToDieAndBuyback = buybackCost + deathGoldLossCap;
    const canBuybackAfterDying = goldAfterDeath >= buybackCost;
    const goldSurplusOrDeficit = goldAfterDeath - buybackCost;

    const baseRespawnSec = getDota2BaseRespawnSeconds(level);
    const currentDeathRespawnSec = baseRespawnSec + (priorBuybackPenalty ? BUYBACK_RESPAWN_PENALTY_SEC : 0);
    const nextDeathRespawnSec = baseRespawnSec + BUYBACK_RESPAWN_PENALTY_SEC;

    const timeToFarmBuybackSec =
      goldSurplusOrDeficit >= 0
        ? 0
        : Math.ceil((Math.abs(goldSurplusOrDeficit) / Math.max(100, gpm)) * 60);

    return {
      safeGold,
      unreliableGold,
      buybackCost,
      deathGoldLossCap,
      actualUnreliableLostOnDeath,
      goldAfterDeath,
      safeTotalGoldNeededToDieAndBuyback,
      canBuybackAfterDying,
      goldSurplusOrDeficit,
      baseRespawnSec,
      currentDeathRespawnSec,
      nextDeathRespawnSec,
      timeToFarmBuybackSec,
    };
  }, [level, netWorth, currentGold, reliableGold, gpm, priorBuybackPenalty]);

  const netWorthScalingRows = useMemo(() => {
    const milestones = [5000, 10000, 15000, 20000, 25000, 30000, 40000, 50000];
    return milestones.map((nw) => {
      const cost = getDota2BuybackCost(nw);
      const loss = getDota2DeathGoldLoss(nw);
      return {
        netWorth: nw,
        buybackCost: cost,
        deathLoss: loss,
        safeReserve: cost + loss,
      };
    });
  }, []);

  const handleCopySummary = () => {
    const text = `Dota 2 Buyback Breakdown (Lvl ${level}, ${netWorth.toLocaleString()}g NW):
Buyback Cost: ${calc.buybackCost.toLocaleString()}g | Cooldown: 8:00 (480s)
Death Unreliable Gold Loss: -${calc.deathGoldLossCap.toLocaleString()}g | Safe Reserve Needed: ${calc.safeTotalGoldNeededToDieAndBuyback.toLocaleString()}g
Base Respawn: ${calc.baseRespawnSec}s | Next Death w/ +25s Penalty: ${calc.nextDeathRespawnSec}s
Status at ${currentGold.toLocaleString()}g: ${
      calc.canBuybackAfterDying
        ? `READY (+${calc.goldSurplusOrDeficit.toLocaleString()}g spare)`
        : `SHORT BY ${Math.abs(calc.goldSurplusOrDeficit).toLocaleString()}g`
    }`;
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Presets Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Coins className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Dota 2 Buyback Cost &amp; Cooldown Calculator
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Formula: 200 + (Net Worth ÷ 13) · Fixed 8:00 cooldown · +25s next-death respawn penalty
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySummary}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition cursor-pointer"
            >
              {copiedSummary ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedSummary ? 'Copied!' : 'Copy Summary'}
            </button>
            <button
              onClick={resetDefaults}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Scenario Presets */}
        <div className="mb-5">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
            Quick Match Stage Presets
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {BUYBACK_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => applyPreset(p)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition cursor-pointer ${
                  level === p.level && netWorth === p.netWorth
                    ? 'bg-amber-950/50 border-amber-500/60 text-amber-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Core Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Hero Level */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Hero Level
              </label>
              <span className="text-lg font-black text-white">Level {level}</span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-zinc-400 mt-1">
              <span>Lvl 1 (12s)</span>
              <span>Lvl 15 (50s)</span>
              <span>Lvl 25–30 (100s)</span>
            </div>
          </div>

          {/* Total Net Worth */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Total Net Worth
              </label>
              <span className="text-sm font-bold text-amber-400">{netWorth.toLocaleString()}g</span>
            </div>
            <input
              type="number"
              min="0"
              max="150000"
              step="500"
              value={netWorth}
              onChange={(e) => setNetWorth(Math.max(0, Number(e.target.value)))}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:border-amber-500 focus:outline-none mb-2"
            />
            <input
              type="range"
              min="1000"
              max="60000"
              step="500"
              value={Math.min(60000, netWorth)}
              onChange={(e) => setNetWorth(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Current Held Gold + Reliable Gold */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Current Gold
                </label>
                <input
                  type="number"
                  min="0"
                  max="50000"
                  step="50"
                  value={currentGold}
                  onChange={(e) => setCurrentGold(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-bold text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Reliable Gold
                </label>
                <input
                  type="number"
                  min="0"
                  max={currentGold}
                  step="50"
                  value={Math.min(currentGold, reliableGold)}
                  onChange={(e) => setReliableGold(Math.max(0, Math.min(currentGold, Number(e.target.value))))}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-bold text-emerald-400 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="text-[11px] text-zinc-400 flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={priorBuybackPenalty}
                  onChange={(e) => setPriorBuybackPenalty(e.target.checked)}
                  className="accent-red-500 rounded"
                />
                Already bought back earlier (+25s penalty active)
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Result Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Exact Buyback Cost & Cooldown */}
        <div className="bg-zinc-900 border border-amber-500/40 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Coins className="w-4 h-4" />
              Exact Buyback Cost
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
              200 + NW/13
            </span>
          </div>
          <div className="text-4xl font-black text-white tabular-nums">
            {calc.buybackCost.toLocaleString()}g
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-400">Buyback Cooldown:</span>
              <span className="font-bold text-white">8:00 ({BUYBACK_COOLDOWN_SEC}s fixed)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Death Unreliable Loss (NW÷40):</span>
              <span className="font-bold text-red-400">-{calc.deathGoldLossCap.toLocaleString()}g</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Safe Total Gold Reserve:</span>
              <span className="font-bold text-amber-300">
                {calc.safeTotalGoldNeededToDieAndBuyback.toLocaleString()}g
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Respawn & +25s Penalty Timing */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              Respawn &amp; Penalty Timers
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300">
              Level {level}
            </span>
          </div>
          <div className="text-4xl font-black text-white tabular-nums">
            {calc.currentDeathRespawnSec}s
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {priorBuybackPenalty
              ? `${calc.baseRespawnSec}s base + 25s active buyback penalty`
              : `Standard Level ${level} respawn duration (${formatDuration(calc.baseRespawnSec)})`}
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-400">Next Death After Buyback:</span>
              <span className="font-bold text-red-400">
                {calc.nextDeathRespawnSec}s (+25s penalty)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Time Saved by Immediate Buyback:</span>
              <span className="font-bold text-emerald-400">
                {calc.currentDeathRespawnSec}s instant rejoin
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Octarine / CDR Effect:</span>
              <span className="font-semibold text-zinc-300">None (8:00 unchanged)</span>
            </div>
          </div>
        </div>

        {/* Card 3: Live Readiness & Spendable Gold */}
        <div
          className={`rounded-xl p-5 shadow-lg border ${
            calc.canBuybackAfterDying
              ? 'bg-emerald-950/25 border-emerald-500/50'
              : 'bg-red-950/25 border-red-500/50'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span
              className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                calc.canBuybackAfterDying ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {calc.canBuybackAfterDying ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              Buyback Readiness
            </span>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                calc.canBuybackAfterDying
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-red-500/20 text-red-300'
              }`}
            >
              {calc.canBuybackAfterDying ? 'READY ON DEATH' : 'INSUFFICIENT'}
            </span>
          </div>

          <div className="text-3xl font-black text-white tabular-nums">
            {calc.canBuybackAfterDying
              ? `+${calc.goldSurplusOrDeficit.toLocaleString()}g Spare`
              : `-${Math.abs(calc.goldSurplusOrDeficit).toLocaleString()}g Short`}
          </div>
          <div className="text-xs text-zinc-300 mt-1">
            After dying ({calc.goldAfterDeath.toLocaleString()}g left from {currentGold.toLocaleString()}g)
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800/80 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-400">Safe Gold Remaining (Reliable):</span>
              <span className="font-semibold text-emerald-300">{calc.safeGold.toLocaleString()}g</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Farming Pace (GPM):</span>
              <input
                type="number"
                min="100"
                max="1500"
                step="25"
                value={gpm}
                onChange={(e) => setGpm(Math.max(100, Number(e.target.value)))}
                className="w-20 bg-zinc-900 border border-zinc-700 rounded px-2 py-0.5 text-right text-xs font-bold text-white"
              />
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Time to Farm Deficit:</span>
              <span className="font-bold text-white">
                {calc.canBuybackAfterDying ? '0:00 (Secured)' : formatDuration(calc.timeToFarmBuybackSec)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Warning Note about Passive Gold Penalty */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-start gap-3 text-xs text-zinc-300">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white">Buyback Cooldown &amp; Penalty Mechanics: </span>
          Once activated, Buyback enters a strict <strong>8-minute (480-second)</strong> cooldown that cannot be lowered by Octarine Core or Spell Prism. Furthermore, any hero that buys back receives a mandatory <strong>+25-second penalty</strong> added to their next death respawn timer, and loses unreliable gold protection up to <strong>Net Worth ÷ 40</strong> on death before spending Buyback gold.
        </div>
      </div>

      {/* Net Worth Scaling Reference Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg overflow-x-auto">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Net Worth Buyback Cost &amp; Safe Reserve Reference Table
            </h3>
          </div>
          <span className="text-[11px] text-zinc-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5" /> All values fixed at 8:00 cooldown
          </span>
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="py-2 pr-4 font-semibold">Hero Net Worth</th>
              <th className="py-2 px-4 font-semibold">Buyback Cost (200 + NW/13)</th>
              <th className="py-2 px-4 font-semibold">Max Unreliable Death Loss (NW/40)</th>
              <th className="py-2 px-4 font-semibold text-amber-300">Safe Total Gold Reserve</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {netWorthScalingRows.map((row) => {
              const isClosest = Math.abs(row.netWorth - netWorth) < 2500;
              return (
                <tr key={row.netWorth} className={isClosest ? 'bg-amber-950/20' : ''}>
                  <td className="py-2 pr-4 font-bold text-white">
                    {row.netWorth.toLocaleString()}g
                  </td>
                  <td className="py-2 px-4 font-semibold text-amber-400">
                    {row.buybackCost.toLocaleString()}g
                  </td>
                  <td className="py-2 px-4 text-red-400">-{row.deathLoss.toLocaleString()}g</td>
                  <td className="py-2 px-4 font-bold text-white">
                    {row.safeReserve.toLocaleString()}g
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
