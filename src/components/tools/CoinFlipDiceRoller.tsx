/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Coins,
  Dices,
  Hash,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  TrendingUp,
  History,
  ShieldCheck,
  Play,
  Award,
  Flame,
} from 'lucide-react';

export type ActiveTab = 'coin' | 'dice' | 'custom';
export type DieType = 4 | 6 | 8 | 10 | 12 | 20 | 100;

interface DiceRollRecord {
  id: string;
  timestamp: string;
  dieType: DieType;
  count: number;
  rolls: number[];
  total: number;
}

interface CustomRollRecord {
  id: string;
  timestamp: string;
  min: number;
  max: number;
  result: number;
}

export default function CoinFlipDiceRoller() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('coin');

  // --- Coin Flip State ---
  const [coinResult, setCoinResult] = useState<'Heads' | 'Tails' | null>(null);
  const [isFlippingCoin, setIsFlippingCoin] = useState<boolean>(false);
  const [coinStats, setCoinStats] = useState<{
    totalFlips: number;
    headsCount: number;
    currentStreakType: 'Heads' | 'Tails' | null;
    currentStreak: number;
    longestHeadsStreak: number;
    longestTailsStreak: number;
  }>({
    totalFlips: 0,
    headsCount: 0,
    currentStreakType: null,
    currentStreak: 0,
    longestHeadsStreak: 0,
    longestTailsStreak: 0,
  });

  // --- Dice Roller State ---
  const [selectedDie, setSelectedDie] = useState<DieType>(6);
  const [diceCount, setDiceCount] = useState<number>(3);
  const [diceModifier, setDiceModifier] = useState<number>(0);
  const [isRollingDice, setIsRollingDice] = useState<boolean>(false);
  const [currentRolls, setCurrentRolls] = useState<number[]>([4, 5, 6]);
  const [currentTotal, setCurrentTotal] = useState<number>(15);
  const [diceHistory, setDiceHistory] = useState<DiceRollRecord[]>([]);

  // --- Custom Number State ---
  const [customMin, setCustomMin] = useState<number>(1);
  const [customMax, setCustomMax] = useState<number>(100);
  const [customResult, setCustomResult] = useState<number | null>(null);
  const [isRollingCustom, setIsRollingCustom] = useState<boolean>(false);
  const [customHistory, setCustomHistory] = useState<CustomRollRecord[]>([]);

  // Copy feedback
  const [copied, setCopied] = useState(false);

  // Secure / Pseudo RNG helper
  const getRandomInt = (min: number, max: number): number => {
    const range = max - min + 1;
    if (window.crypto && window.crypto.getRandomValues) {
      const array = new Uint32Array(1);
      window.crypto.getRandomValues(array);
      return min + (array[0] % range);
    }
    return Math.floor(Math.random() * range) + min;
  };

  // --- Handle Coin Flip (Non-blocking rapid re-rolls) ---
  const handleFlipCoin = () => {
    setIsFlippingCoin(true);

    const isHeads = getRandomInt(0, 1) === 0;
    const res: 'Heads' | 'Tails' = isHeads ? 'Heads' : 'Tails';
    setCoinResult(res);

    setCoinStats((prev) => {
      const newTotal = prev.totalFlips + 1;
      const newHeads = res === 'Heads' ? prev.headsCount + 1 : prev.headsCount;
      
      let newStreak = 1;
      let newStreakType = res;
      if (prev.currentStreakType === res) {
        newStreak = prev.currentStreak + 1;
      }

      const newLongestHeads =
        res === 'Heads' && newStreak > prev.longestHeadsStreak
          ? newStreak
          : prev.longestHeadsStreak;
      const newLongestTails =
        res === 'Tails' && newStreak > prev.longestTailsStreak
          ? newStreak
          : prev.longestTailsStreak;

      return {
        totalFlips: newTotal,
        headsCount: newHeads,
        currentStreakType: newStreakType,
        currentStreak: newStreak,
        longestHeadsStreak: newLongestHeads,
        longestTailsStreak: newLongestTails,
      };
    });

    setTimeout(() => {
      setIsFlippingCoin(false);
    }, 200);
  };

  // --- Handle Dice Roll (Non-blocking rapid re-rolls, 1-10 dice, valid d4-d100) ---
  const handleRollDice = () => {
    setIsRollingDice(true);

    const rolls: number[] = [];
    let sum = 0;
    for (let i = 0; i < diceCount; i++) {
      const val = getRandomInt(1, selectedDie);
      rolls.push(val);
      sum += val;
    }
    const finalTotal = sum + diceModifier;
    setCurrentRolls(rolls);
    setCurrentTotal(finalTotal);

    const newRecord: DiceRollRecord = {
      id: Date.now().toString() + Math.random(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      dieType: selectedDie,
      count: diceCount,
      rolls,
      total: finalTotal,
    };

    // Strictly capped at 20 history items
    setDiceHistory((prev) => [newRecord, ...prev].slice(0, 20));

    setTimeout(() => {
      setIsRollingDice(false);
    }, 150);
  };

  // --- Handle Custom Number Roll ---
  const handleRollCustom = () => {
    if (customMin >= customMax) return;
    setIsRollingCustom(true);

    const val = getRandomInt(customMin, customMax);
    setCustomResult(val);

    const record: CustomRollRecord = {
      id: Date.now().toString() + Math.random(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      min: customMin,
      max: customMax,
      result: val,
    };

    setCustomHistory((prev) => [record, ...prev].slice(0, 20));

    setTimeout(() => {
      setIsRollingCustom(false);
    }, 150);
  };

  // Reset Session
  const handleResetSession = () => {
    setCoinResult(null);
    setCoinStats({
      totalFlips: 0,
      headsCount: 0,
      currentStreakType: null,
      currentStreak: 0,
      longestHeadsStreak: 0,
      longestTailsStreak: 0,
    });
    setCurrentRolls([4, 5, 6]);
    setCurrentTotal(15);
    setDiceHistory([]);
    setCustomResult(null);
    setCustomHistory([]);
  };

  // Copy Summary
  const handleCopySummary = () => {
    const summary = [
      `=== RPG Polyhedral Dice & RNG Utility Summary ===`,
      `Coin Flips: ${coinStats.totalFlips} total (Heads: ${coinStats.headsCount}, Tails: ${coinStats.totalFlips - coinStats.headsCount})`,
      `Longest Heads Streak: ${coinStats.longestHeadsStreak} | Longest Tails Streak: ${coinStats.longestTailsStreak}`,
      `Last Dice Roll: ${diceHistory.length > 0 ? `${diceHistory[0].count}d${diceHistory[0].dieType} = ${diceHistory[0].total} (${diceHistory[0].rolls.join(', ')})` : 'None'}`,
      `Last Custom Roll (${customMin}-${customMax}): ${customResult !== null ? customResult : 'None'}`,
    ].join('\n');

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const headsPercentage =
    coinStats.totalFlips > 0 ? ((coinStats.headsCount / coinStats.totalFlips) * 100).toFixed(1) : '0.0';

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 py-2 px-2 sm:px-4 text-slate-100">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Cryptographic RNG Utility
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3" />
              True Random Distribution
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            RPG Polyhedral Dice Roller & RNG Suite
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Roll D4, D6, D8, D10, D12, D20, D100, flip coins, or generate custom range random numbers with session history.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
            title="Copy summary to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleResetSession}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 transition"
            title="Reset session stats & history"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Stats</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex bg-slate-900 p-1.5 rounded-2xl border border-slate-800 max-w-md mx-auto sm:mx-0">
        <button
          type="button"
          onClick={() => setActiveTab('coin')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition ${
            activeTab === 'coin'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Coins className="w-4 h-4" />
          Coin Flip
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('dice')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition ${
            activeTab === 'dice'
              ? 'bg-purple-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Dices className="w-4 h-4" />
          Dice Roller (D4–D100)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('custom')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition ${
            activeTab === 'custom'
              ? 'bg-cyan-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Hash className="w-4 h-4" />
          Custom Range
        </button>
      </div>

      {/* --- TAB 1: COIN FLIP --- */}
      {activeTab === 'coin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Coin interactive box */}
          <div className="lg:col-span-6 bg-slate-900/90 rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col items-center justify-center text-center space-y-6">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-400" />
              Cryptographic Coin Flipper
            </h2>

            {/* Coin Visual Element */}
            <div
              className={`w-40 h-40 rounded-full flex items-center justify-center text-3xl font-black shadow-2xl border-4 transition-all duration-200 ${
                isFlippingCoin
                  ? 'animate-spin bg-slate-800 border-slate-600 text-slate-400 scale-95'
                  : coinResult === 'Heads'
                  ? 'bg-gradient-to-br from-amber-400 to-amber-600 border-amber-300 text-slate-950 shadow-amber-500/20'
                  : coinResult === 'Tails'
                  ? 'bg-gradient-to-br from-slate-300 to-slate-500 border-slate-200 text-slate-950 shadow-slate-400/20'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {isFlippingCoin ? (
                <span className="text-sm font-bold animate-pulse">Flipping...</span>
              ) : coinResult ? (
                <span>{coinResult}</span>
              ) : (
                <span className="text-sm">Ready</span>
              )}
            </div>

            {/* Mobile-Friendly Big Button */}
            <button
              type="button"
              onClick={handleFlipCoin}
              className="w-full max-w-sm py-4 px-8 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-extrabold text-base sm:text-lg shadow-xl transition flex items-center justify-center gap-3 min-h-[52px]"
            >
              <Play className="w-5 h-5 fill-current" />
              Flip Coin (Rapid Re-roll OK)
            </button>
          </div>

          {/* Right: Coin Session Stats */}
          <div className="lg:col-span-6 bg-slate-900/90 rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              Coin Flip Session Statistics
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Total Flips</div>
                <div className="text-2xl font-bold font-mono text-white mt-1">{coinStats.totalFlips}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Heads Percentage</div>
                <div className="text-2xl font-bold font-mono text-amber-400 mt-1">{headsPercentage}%</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Heads / Tails Split</div>
                <div className="text-lg font-bold font-mono text-slate-200 mt-1">
                  {coinStats.headsCount}H / {coinStats.totalFlips - coinStats.headsCount}T
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Longest Streak</div>
                <div className="text-lg font-bold font-mono text-cyan-300 mt-1">
                  {coinStats.longestHeadsStreak > coinStats.longestTailsStreak
                    ? `${coinStats.longestHeadsStreak} Heads`
                    : `${coinStats.longestTailsStreak} Tails`}
                </div>
              </div>
            </div>

            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200 font-semibold">Fairness Note:</strong> Each flip is independent with a 50.0% probability. Stats update instantly and correctly with non-blocking re-rolls.
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 2: DICE ROLLER --- */}
      {activeTab === 'dice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Controls & Die Selector */}
          <div className="lg:col-span-5 space-y-5 bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Dices className="w-4 h-4 text-purple-400" />
              Polyhedral Die & Count Selector
            </h2>

            {/* Die Type Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Select Die Type (D4 to D100)</label>
              <div className="grid grid-cols-4 gap-2">
                {([4, 6, 8, 10, 12, 20, 100] as DieType[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDie(d)}
                    className={`py-3 rounded-xl text-xs sm:text-sm font-bold font-mono border transition ${
                      selectedDie === d
                        ? 'bg-purple-600 border-purple-400 text-white shadow-lg'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    D{d}
                  </button>
                ))}
              </div>
            </div>

            {/* Dice Count (1 to 10) */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex justify-between items-center text-xs">
                <label className="font-semibold text-slate-300">Dice Quantity (1 to 10)</label>
                <span className="font-mono font-bold text-purple-300">{diceCount} dice</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDiceCount((c) => Math.max(1, c - 1))}
                  className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg border border-slate-700"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={diceCount}
                  onChange={(e) => setDiceCount(Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)))}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl py-3 text-center text-white font-mono font-bold text-lg focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setDiceCount((c) => Math.min(10, c + 1))}
                  className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg border border-slate-700"
                >
                  +
                </button>
              </div>
            </div>

            {/* Modifier (+/-) */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex justify-between items-center text-xs">
                <label className="font-semibold text-slate-300">Flat Modifier (+ / -)</label>
                <span className="font-mono font-bold text-cyan-300">{diceModifier >= 0 ? `+${diceModifier}` : diceModifier}</span>
              </div>
              <input
                type="number"
                min="-20"
                max="50"
                value={diceModifier}
                onChange={(e) => setDiceModifier(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-center text-white font-mono text-base focus:outline-none"
              />
            </div>

            {/* Mobile-Friendly Big Roll Button */}
            <button
              type="button"
              onClick={handleRollDice}
              className="w-full py-4 px-8 rounded-2xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-extrabold text-base sm:text-lg shadow-xl transition flex items-center justify-center gap-3 min-h-[52px]"
            >
              <Dices className="w-5 h-5" />
              Roll {diceCount}d{selectedDie}{diceModifier !== 0 ? (diceModifier > 0 ? `+${diceModifier}` : diceModifier) : ''} (Rapid OK)
            </button>
          </div>

          {/* Right: Results & Roll History (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Current Result Showcase */}
            <div className="bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800 text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider text-slate-400">Current Roll Output</span>
                <span className="font-mono text-purple-400 text-sm">
                  {diceCount}d{selectedDie} {diceModifier !== 0 ? (diceModifier > 0 ? `+${diceModifier}` : diceModifier) : ''}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <div className="text-xs text-slate-400">Total Sum</div>
                  <div className="text-5xl font-black font-mono text-white mt-1">
                    {isRollingDice ? '...' : currentTotal}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 justify-center sm:justify-end">
                  {currentRolls.map((val, idx) => (
                    <div
                      key={idx}
                      className="w-14 h-14 rounded-2xl bg-slate-950 border-2 border-purple-500/50 flex items-center justify-center font-mono font-bold text-purple-300 text-xl shadow-lg"
                    >
                      {val}
                    </div>
                  ))}
                  {currentRolls.length === 0 && (
                    <span className="text-xs text-slate-500 italic">Click roll to see individual die results.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Roll History (Strictly capped at 20) */}
            <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-cyan-400" />
                  Dice Roll History (Last 20)
                </h3>
                <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                  {diceHistory.length} / 20 records
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                {diceHistory.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-slate-500 text-[10px]">{rec.timestamp}</span>
                      <span className="font-bold text-purple-300">
                        {rec.count}d{rec.dieType}
                      </span>
                      <span className="text-slate-400">({rec.rolls.join(', ')})</span>
                    </div>
                    <div className="font-extrabold text-white text-sm bg-purple-950/80 px-3 py-1 rounded-lg border border-purple-800/60">
                      = {rec.total}
                    </div>
                  </div>
                ))}
                {diceHistory.length === 0 && (
                  <p className="text-xs text-slate-500 italic text-center py-6">
                    No dice rolls yet. Roll above to populate history!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 3: CUSTOM RANGE --- */}
      {activeTab === 'custom' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Custom Min/Max Inputs */}
          <div className="lg:col-span-5 space-y-5 bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Hash className="w-4 h-4 text-cyan-400" />
              Custom Range Random Number
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Minimum Value</label>
                <input
                  type="number"
                  value={customMin}
                  onChange={(e) => setCustomMin(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-white font-mono text-base focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Maximum Value</label>
                <input
                  type="number"
                  value={customMax}
                  onChange={(e) => setCustomMax(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-white font-mono text-base focus:outline-none"
                />
              </div>
            </div>

            {customMin >= customMax && (
              <p className="text-xs text-rose-400 font-medium">
                Minimum must be strictly less than maximum value.
              </p>
            )}

            <button
              type="button"
              onClick={handleRollCustom}
              disabled={customMin >= customMax}
              className="w-full py-4 px-8 rounded-2xl bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white font-extrabold text-base sm:text-lg shadow-xl transition flex items-center justify-center gap-3 min-h-[52px]"
            >
              <Hash className="w-5 h-5" />
              Generate Number (Rapid OK)
            </button>
          </div>

          {/* Right: Output & History */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl text-center space-y-4">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Generated Random Number [{customMin} – {customMax}]
              </div>
              <div className="text-6xl font-black font-mono text-cyan-300">
                {isRollingCustom ? '...' : customResult !== null ? customResult : '—'}
              </div>
            </div>

            <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-cyan-400" />
                  Custom Number History (Last 20)
                </h3>
                <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                  {customHistory.length} / 20 records
                </span>
              </div>

              <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                {customHistory.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono"
                  >
                    <div className="text-slate-500 text-[10px]">{rec.timestamp}</div>
                    <div className="text-slate-300">
                      Range [{rec.min} – {rec.max}]
                    </div>
                    <div className="font-extrabold text-cyan-300 text-sm bg-cyan-950/60 px-2.5 py-0.5 rounded border border-cyan-800/50">
                      = {rec.result}
                    </div>
                  </div>
                ))}
                {customHistory.length === 0 && (
                  <p className="text-xs text-slate-500 italic text-center py-6">
                    No custom rolls yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
