/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Percent,
  Coins,
  Gem,
  Dices,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Info,
  Copy,
  Check,
  HelpCircle,
  Play,
  Layers,
  TrendingUp,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';

export type CurrencyType = 'diamonds' | 'coins' | 'tech_coins';

interface ConfidenceTier {
  percent: number;
  label: string;
  badge: string;
  attempts: number;
  actualProb: number;
  totalCost: number;
  totalPets: number;
  description: string;
}

interface TableRowData {
  attempt: number;
  successProb: number;
  failProb: number;
  totalCost: number;
  totalPets: number;
  isUserN?: boolean;
}

const CHANCE_PRESETS = [0.1, 1, 5, 10, 20, 35, 50, 75, 100];
const COST_PRESETS = [0, 10000, 50000, 100000, 250000, 1000000];
const PET_PRESETS = [3, 4, 5, 6, 12];
const ATTEMPT_PRESETS = [1, 3, 5, 10, 20, 50];

export default function PetSimFusionCalculator() {
  // Primary inputs
  const [successChance, setSuccessChance] = useState<number>(10);
  const [costPerAttempt, setCostPerAttempt] = useState<number>(50000);
  const [currency, setCurrency] = useState<CurrencyType>('diamonds');
  const [petsConsumed, setPetsConsumed] = useState<number>(3);
  const [plannedAttempts, setPlannedAttempts] = useState<number>(10);

  // Copy feedback
  const [copied, setCopied] = useState<boolean>(false);

  // Interactive RNG Simulator state
  const [simTotal, setSimTotal] = useState<number>(0);
  const [simWins, setSimWins] = useState<number>(0);
  const [simHistory, setSimHistory] = useState<Array<{ id: number; success: boolean; roll: number }>>([]);

  // Currency metadata
  const currencyInfo = useMemo(() => {
    switch (currency) {
      case 'coins':
        return { name: 'Coins', icon: Coins, color: 'text-amber-400' };
      case 'tech_coins':
        return { name: 'Tech Coins', icon: Coins, color: 'text-cyan-400' };
      case 'diamonds':
      default:
        return { name: 'Diamonds', icon: Gem, color: 'text-blue-400' };
    }
  }, [currency]);

  // Validation: Strictly 0.01% to 100%
  const isValidChance = typeof successChance === 'number' && !isNaN(successChance) && successChance >= 0.01 && successChance <= 100;
  const p = Math.max(0.0001, Math.min(1, (isValidChance ? successChance : 10) / 100));
  const validPlannedN = Math.max(1, Math.floor(plannedAttempts || 1));
  const validCost = Math.max(0, costPerAttempt || 0);
  const validPets = Math.max(1, Math.floor(petsConsumed || 1));

  // Formatter for large currencies
  const formatAmount = (num: number): string => {
    if (num === 0) return '0';
    const abs = Math.abs(num);
    if (abs >= 1_000_000_000) {
      return `${(num / 1_000_000_000).toFixed(2).replace(/\.00$/, '')}B`;
    }
    if (abs >= 1_000_000) {
      return `${(num / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
    }
    if (abs >= 10_000) {
      return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
    }
    return Math.round(num).toLocaleString();
  };

  // Real Math Calculations
  const expectedAttempts = useMemo(() => {
    if (!isValidChance) return 0;
    return 1 / p;
  }, [isValidChance, p]);

  const chanceInPlannedN = useMemo(() => {
    if (!isValidChance) return 0;
    if (p >= 1) return 100;
    // 1 - (1 - p)^N
    return (1 - Math.pow(1 - p, validPlannedN)) * 100;
  }, [isValidChance, p, validPlannedN]);

  const failChanceInPlannedN = useMemo(() => {
    if (!isValidChance) return 0;
    if (p >= 1) return 0;
    return Math.pow(1 - p, validPlannedN) * 100;
  }, [isValidChance, p, validPlannedN]);

  const expectedTotalCost = useMemo(() => {
    return expectedAttempts * validCost;
  }, [expectedAttempts, validCost]);

  const expectedTotalPets = useMemo(() => {
    return expectedAttempts * validPets;
  }, [expectedAttempts, validPets]);

  const plannedTotalCost = validPlannedN * validCost;
  const plannedTotalPets = validPlannedN * validPets;

  // Confidence calculations: ceil( ln(1 - confidence) / ln(1 - p) )
  const confidenceTiers = useMemo<ConfidenceTier[]>(() => {
    if (!isValidChance) return [];

    const getAttempts = (conf: number): number => {
      if (p >= 1) return 1;
      return Math.ceil(Math.log(1 - conf) / Math.log(1 - p));
    };

    const c50Attempts = getAttempts(0.5);
    const c90Attempts = getAttempts(0.9);
    const c99Attempts = getAttempts(0.99);

    const getActualProb = (att: number): number => {
      if (p >= 1) return 100;
      return (1 - Math.pow(1 - p, att)) * 100;
    };

    return [
      {
        percent: 50,
        label: '50% Confidence (Median)',
        badge: 'Coin Flip Benchmark',
        attempts: c50Attempts,
        actualProb: getActualProb(c50Attempts),
        totalCost: c50Attempts * validCost,
        totalPets: c50Attempts * validPets,
        description: 'Half of all players succeed within this attempt count. A fair 50/50 baseline.',
      },
      {
        percent: 90,
        label: '90% Confidence (Safe Target)',
        badge: 'Recommended Bankroll',
        attempts: c90Attempts,
        actualProb: getActualProb(c90Attempts),
        totalCost: c90Attempts * validCost,
        totalPets: c90Attempts * validPets,
        description: '9 out of 10 players succeed by this point. Recommended bankroll before fusing.',
      },
      {
        percent: 99,
        label: '99% Confidence (Bad-Luck Ceiling)',
        badge: 'Near Guarantee',
        attempts: c99Attempts,
        actualProb: getActualProb(c99Attempts),
        totalCost: c99Attempts * validCost,
        totalPets: c99Attempts * validPets,
        description: 'Only 1 in 100 players suffers worse luck. Safe ceiling to avoid running dry.',
      },
    ];
  }, [isValidChance, p, validCost, validPets]);

  // Probability Table Data
  const tableRows = useMemo<TableRowData[]>(() => {
    if (!isValidChance) return [];

    const standardSteps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 22, 25, 30, 40, 50, 75, 100];
    const stepsSet = new Set(standardSteps);
    stepsSet.add(validPlannedN);

    const sortedSteps = Array.from(stepsSet).sort((a, b) => a - b);

    // Limit maximum rows for clean UI
    const filteredSteps = sortedSteps.filter((step) => {
      if (step === validPlannedN) return true;
      if (step <= 10) return true;
      if (step === 22) return true; // High importance for 10% @ 90% confidence
      if (step <= 30 && step % 5 === 0) return true;
      if (step <= 100 && step % 10 === 0) return true;
      return false;
    });

    return filteredSteps.map((att) => {
      const sProb = p >= 1 ? 100 : (1 - Math.pow(1 - p, att)) * 100;
      const fProb = p >= 1 ? 0 : Math.pow(1 - p, att) * 100;
      return {
        attempt: att,
        successProb: sProb,
        failProb: fProb,
        totalCost: att * validCost,
        totalPets: att * validPets,
        isUserN: att === validPlannedN,
      };
    });
  }, [isValidChance, p, validPlannedN, validCost, validPets]);

  // Copy Summary Handler
  const handleCopySummary = () => {
    const text = [
      `=== Pet Simulator Fusion Probability Planner ===`,
      `In-Game Success Chance: ${successChance}% per attempt (read from game UI)`,
      `Cost per Attempt: ${validCost.toLocaleString()} ${currencyInfo.name}`,
      `Pets Consumed: ${validPets} pets/attempt`,
      `Planned Attempts: ${validPlannedN}`,
      ``,
      `--- Results ---`,
      `Expected Attempts to 1st Success: ${expectedAttempts.toFixed(1)} attempts`,
      `Success within ${validPlannedN} Attempts: ${chanceInPlannedN.toFixed(2)}% (${failChanceInPlannedN.toFixed(2)}% chance of 0 wins)`,
      `Expected Total Cost: ${formatAmount(expectedTotalCost)} ${currencyInfo.name}`,
      `Expected Total Pets: ${Math.round(expectedTotalPets)} pets`,
      ``,
      `--- Confidence Milestones ---`,
      ...confidenceTiers.map(
        (t) =>
          `• ${t.percent}% Confidence: ${t.attempts} attempts (${formatAmount(t.totalCost)} ${currencyInfo.name}, ${t.totalPets} pets, ${t.actualProb.toFixed(1)}% odds)`
      ),
      ``,
      `* Note: Odds calculated using exact binomial probability based on the entered game UI percentage.`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Reset to Defaults
  const handleReset = () => {
    setSuccessChance(10);
    setCostPerAttempt(50000);
    setCurrency('diamonds');
    setPetsConsumed(3);
    setPlannedAttempts(10);
    setSimTotal(0);
    setSimWins(0);
    setSimHistory([]);
  };

  // Simulation Roll logic
  const handleSimulate = (numRolls: number) => {
    if (!isValidChance) return;

    let newWins = 0;
    const newItems: Array<{ id: number; success: boolean; roll: number }> = [];

    for (let i = 0; i < numRolls; i++) {
      const roll = Math.random() * 100;
      const isSuccess = roll < successChance;
      if (isSuccess) newWins++;
      newItems.push({
        id: Date.now() + Math.random(),
        success: isSuccess,
        roll: Number(roll.toFixed(2)),
      });
    }

    setSimTotal((prev) => prev + numRolls);
    setSimWins((prev) => prev + newWins);
    setSimHistory((prev) => [...newItems.reverse(), ...prev].slice(0, 30));
  };

  const handleResetSim = () => {
    setSimTotal(0);
    setSimWins(0);
    setSimHistory([]);
  };

  // Color helper for probability gauge
  const getProbabilityColor = (prob: number) => {
    if (prob >= 80) return 'text-emerald-400';
    if (prob >= 50) return 'text-cyan-400';
    if (prob >= 25) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getProbabilityBg = (prob: number) => {
    if (prob >= 80) return 'bg-emerald-500';
    if (prob >= 50) return 'bg-cyan-500';
    if (prob >= 25) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 py-2 px-2 sm:px-4 text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Pet Simulator Math Engine
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3" />
              Binomial Distribution Model
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Pet Sim Fusion Probability Planner
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Calculate exact odds, attempt milestones, diamond/coin costs, and bankroll confidence from your in-game fusion machine rate.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
            title="Copy plan to clipboard"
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
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 transition"
            title="Reset to defaults"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Plain Explanation: Odds Come Directly from Game UI */}
      <div className="rounded-xl border border-blue-500/30 bg-blue-950/30 p-4 sm:p-5 flex items-start gap-3.5 text-slate-300 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <p className="font-semibold text-blue-300 text-sm sm:text-base">
            Where do these odds come from? (Read directly from your game UI)
          </p>
          <p className="text-slate-300 leading-relaxed">
            When you deposit pets into the Fusion Machine in <strong>Pet Simulator 99</strong> or <strong>Pet Simulator X</strong>, the game calculates and displays your exact success chance directly on the machine's UI screen based on your pet tiers, power points, and active server boosts.
          </p>
          <p className="text-slate-400 leading-relaxed">
            We <strong>never invent or guess official fusion odds</strong>. Simply enter the exact success percentage shown in your game machine (e.g. 10%, 20%, 35%). Our calculator applies verified binomial distribution mathematics to show you honest expected costs, realistic attempt counts, and the true probability of hitting at least one success across multiple tries.
          </p>
        </div>
      </div>

      {/* Main Grid: Inputs (Left) & Calculated Results (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Config Inputs (5 cols) */}
        <div className="lg:col-span-5 space-y-5 bg-slate-900/90 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-400" />
              Machine & Fusion Inputs
            </h2>
            <span className="text-[11px] text-slate-400">Validated 0.01% – 100%</span>
          </div>

          {/* 1. Success Chance % */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label htmlFor="success-chance-input" className="font-semibold text-slate-300 flex items-center gap-1.5">
                In-Game Machine Success Chance
                <span className="text-rose-400">*</span>
              </label>
              <span className={`font-mono font-bold text-sm ${isValidChance ? 'text-blue-400' : 'text-rose-400'}`}>
                {isValidChance ? `${successChance}%` : 'Invalid'}
              </span>
            </div>

            <div className="relative">
              <input
                id="success-chance-input"
                type="number"
                min="0.01"
                max="100"
                step="0.01"
                value={Number.isNaN(successChance) ? '' : successChance}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setSuccessChance(val);
                }}
                className={`w-full bg-slate-950 border rounded-lg px-3.5 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 pr-10 ${
                  isValidChance
                    ? 'border-slate-700 focus:ring-blue-500'
                    : 'border-rose-500 focus:ring-rose-500 bg-rose-950/20'
                }`}
                placeholder="10"
              />
              <span className="absolute right-3 top-2.5 text-slate-500 font-semibold text-sm pointer-events-none">
                %
              </span>
            </div>

            {/* Slider */}
            <input
              type="range"
              min="0.01"
              max="100"
              step="0.5"
              value={isValidChance ? successChance : 10}
              onChange={(e) => setSuccessChance(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />

            {/* Presets */}
            <div className="space-y-1 pt-1">
              <div className="text-[11px] text-slate-400 font-medium">Quick Chance Presets:</div>
              <div className="flex flex-wrap gap-1.5">
                {CHANCE_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setSuccessChance(pct)}
                    className={`text-xs px-2.5 py-1 rounded-md font-medium transition ${
                      successChance === pct
                        ? 'bg-blue-600 text-white font-semibold shadow-sm'
                        : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {!isValidChance && (
              <p className="text-xs text-rose-400 flex items-center gap-1.5 mt-1 bg-rose-950/40 p-2 rounded border border-rose-900/60">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                Please enter a valid success chance between 0.01% and 100%.
              </p>
            )}
          </div>

          {/* 2. Currency & Cost per Attempt */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <label htmlFor="cost-input" className="font-semibold text-slate-300">
                Cost per Attempt & Currency
              </label>
              <span className="text-slate-400 text-[11px]">
                {formatAmount(validCost)} {currencyInfo.name}
              </span>
            </div>

            {/* Currency Selector */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setCurrency('diamonds')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium border transition ${
                  currency === 'diamonds'
                    ? 'bg-blue-950/70 border-blue-500 text-blue-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Gem className="w-3.5 h-3.5 text-blue-400" />
                Diamonds
              </button>
              <button
                type="button"
                onClick={() => setCurrency('coins')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium border transition ${
                  currency === 'coins'
                    ? 'bg-amber-950/70 border-amber-500 text-amber-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                Coins
              </button>
              <button
                type="button"
                onClick={() => setCurrency('tech_coins')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium border transition ${
                  currency === 'tech_coins'
                    ? 'bg-cyan-950/70 border-cyan-500 text-cyan-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Coins className="w-3.5 h-3.5 text-cyan-400" />
                Tech Coins
              </button>
            </div>

            <div className="relative">
              <input
                id="cost-input"
                type="number"
                min="0"
                step="1000"
                value={costPerAttempt}
                onChange={(e) => setCostPerAttempt(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="50000"
              />
            </div>

            {/* Cost Presets */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] text-slate-400 self-center mr-1">Cost Presets:</span>
              {COST_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCostPerAttempt(c)}
                  className={`text-xs px-2 py-1 rounded-md font-medium transition ${
                    costPerAttempt === c
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {c === 0 ? 'Free' : formatAmount(c)}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Pets Consumed per Attempt */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                Pets Consumed Per Attempt
              </label>
              <span className="text-purple-400 font-mono font-bold text-xs">
                {validPets} pets
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {PET_PRESETS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPetsConsumed(cnt)}
                  className={`py-2 px-1 text-center rounded-lg text-xs font-semibold border transition ${
                    petsConsumed === cnt
                      ? 'bg-purple-900/60 border-purple-500 text-purple-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  {cnt} {cnt === 3 ? '(Min)' : cnt === 12 ? '(Max)' : ''}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              Standard PS99/PSX machines require between 3 and 12 pets per fusion attempt.
            </p>
          </div>

          {/* 4. Planned Attempts (N) */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <label htmlFor="planned-attempts-input" className="font-semibold text-slate-300">
                Planned Attempts to Test ($N$)
              </label>
              <span className="text-blue-400 font-mono font-bold text-xs">
                {validPlannedN} attempts
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlannedAttempts((prev) => Math.max(1, prev - 1))}
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg border border-slate-700"
              >
                -
              </button>
              <input
                id="planned-attempts-input"
                type="number"
                min="1"
                max="1000"
                value={plannedAttempts}
                onChange={(e) => setPlannedAttempts(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-center text-white font-mono text-base font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setPlannedAttempts((prev) => prev + 1)}
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg border border-slate-700"
              >
                +
              </button>
            </div>

            {/* Attempt presets */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] text-slate-400 self-center mr-1">Quick:</span>
              {ATTEMPT_PRESETS.map((att) => (
                <button
                  key={att}
                  type="button"
                  onClick={() => setPlannedAttempts(att)}
                  className={`text-xs px-2.5 py-1 rounded-md font-medium transition ${
                    plannedAttempts === att
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {att}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Calculated Outputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Expected Attempts */}
            <div className="bg-slate-900/90 rounded-2xl p-4 sm:p-5 border border-slate-800 relative overflow-hidden shadow-lg">
              <div className="absolute top-0 right-0 w-28 h-28 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider text-slate-400">
                  Expected Attempts to Win
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono text-[11px]">
                  1 ÷ p
                </span>
              </div>
              <div className="text-3xl font-extrabold text-white tracking-tight font-mono">
                {isValidChance ? expectedAttempts.toFixed(1) : '—'}
                <span className="text-sm font-normal text-slate-400 ml-1.5">attempts</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                On average, 1 success occurs every{' '}
                <strong className="text-blue-300 font-mono">
                  {isValidChance ? expectedAttempts.toFixed(1) : '—'}
                </strong>{' '}
                fusion attempts.
              </p>
            </div>

            {/* 2. Chance in Planned N Attempts */}
            <div className="bg-slate-900/90 rounded-2xl p-4 sm:p-5 border border-slate-800 relative overflow-hidden shadow-lg">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider text-slate-400">
                  Success within {validPlannedN} Attempts
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[11px]">
                  1 − (1−p)ᴺ
                </span>
              </div>
              <div className={`text-3xl font-extrabold tracking-tight font-mono ${getProbabilityColor(chanceInPlannedN)}`}>
                {isValidChance ? `${chanceInPlannedN.toFixed(1)}%` : '—'}
                <span className="text-xs font-normal text-slate-400 ml-1.5 font-sans">
                  ({chanceInPlannedN.toFixed(2)}%)
                </span>
              </div>

              {/* Progress gauge */}
              <div className="w-full bg-slate-800 rounded-full h-2 mt-2.5 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${getProbabilityBg(chanceInPlannedN)}`}
                  style={{ width: `${Math.min(100, Math.max(0, chanceInPlannedN))}%` }}
                />
              </div>

              <div className="flex justify-between items-center text-[11px] text-slate-400 mt-2">
                <span>≥ 1 Success: <strong className="text-slate-200">{chanceInPlannedN.toFixed(1)}%</strong></span>
                <span>All Fail: <strong className="text-rose-400">{failChanceInPlannedN.toFixed(1)}%</strong></span>
              </div>
            </div>

            {/* 3. Expected Total Cost */}
            <div className="bg-slate-900/90 rounded-2xl p-4 sm:p-5 border border-slate-800 relative overflow-hidden shadow-lg">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider text-slate-400">
                  Expected Cost to Win
                </span>
                <currencyInfo.icon className={`w-4 h-4 ${currencyInfo.color}`} />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono flex items-baseline gap-1.5">
                {isValidChance ? formatAmount(expectedTotalCost) : '—'}
                <span className="text-xs font-medium text-slate-400">{currencyInfo.name}</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Planned {validPlannedN} attempts cost{' '}
                <strong className="text-slate-200 font-mono">
                  {formatAmount(plannedTotalCost)} {currencyInfo.name}
                </strong>
                .
              </p>
            </div>

            {/* 4. Expected Pets Consumed */}
            <div className="bg-slate-900/90 rounded-2xl p-4 sm:p-5 border border-slate-800 relative overflow-hidden shadow-lg">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold uppercase tracking-wider text-slate-400">
                  Expected Pets Burned
                </span>
                <Layers className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-purple-300 tracking-tight font-mono">
                {isValidChance ? `${Math.round(expectedTotalPets)}` : '—'}
                <span className="text-xs font-normal text-slate-400 ml-1.5">pets</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Planned {validPlannedN} attempts burn{' '}
                <strong className="text-slate-200 font-mono">{plannedTotalPets} pets</strong>{' '}
                ({validPets} pets/attempt).
              </p>
            </div>
          </div>

          {/* Confidence Milestones: 50% / 90% / 99% */}
          <div className="bg-slate-900/90 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Bankroll Confidence Thresholds
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  How many attempts you need to guarantee high statistical confidence of success.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-400 bg-slate-950 px-2 py-1 rounded border border-slate-800 self-start sm:self-auto">
                ceil( ln(1−conf) ÷ ln(1−p) )
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {confidenceTiers.map((tier) => (
                <div
                  key={tier.percent}
                  className={`rounded-xl p-4 border transition-all ${
                    tier.percent === 90
                      ? 'bg-blue-950/40 border-blue-500/40 ring-1 ring-blue-500/20'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">{tier.percent}% Confidence</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        tier.percent === 90
                          ? 'bg-blue-500/20 text-blue-300'
                          : tier.percent === 99
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  </div>

                  <div className="text-2xl font-black text-white font-mono mb-1">
                    {tier.attempts}{' '}
                    <span className="text-xs font-normal text-slate-400">attempts</span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-300 border-t border-slate-800/80 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Total Cost:</span>
                      <span className="font-mono font-medium text-slate-200">
                        {formatAmount(tier.totalCost)} {currencyInfo.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Pets Needed:</span>
                      <span className="font-mono font-medium text-purple-300">
                        {tier.totalPets} pets
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Actual Odds:</span>
                      <span className="font-mono font-medium text-emerald-400">
                        {tier.actualProb.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 mt-2.5 leading-snug">
                    {tier.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Cumulative Probability Table */}
      <div className="bg-slate-900/90 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Cumulative Success Progression Table
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Exact probability of hitting at least 1 success as you increase your fusion attempts.
            </p>
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded bg-blue-500" />
            <span>Highlighted row = Your {validPlannedN} planned attempts</span>
          </div>
        </div>

        <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
          <table className="w-full text-left text-xs border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Attempts ($k$)</th>
                <th className="py-2.5 px-3">Cumulative Success Chance</th>
                <th className="py-2.5 px-3">Chance All Fail</th>
                <th className="py-2.5 px-3">Cumulative Cost</th>
                <th className="py-2.5 px-3">Pets Burned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {tableRows.map((row) => (
                <tr
                  key={row.attempt}
                  className={`transition ${
                    row.isUserN
                      ? 'bg-blue-950/60 font-bold border-l-4 border-l-blue-500'
                      : 'hover:bg-slate-850/50'
                  }`}
                >
                  <td className="py-2.5 px-3 text-white">
                    <span className="flex items-center gap-1.5">
                      <span>{row.attempt} {row.attempt === 1 ? 'attempt' : 'attempts'}</span>
                      {row.isUserN && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-500 text-white font-sans uppercase font-bold tracking-wide">
                          Your Target
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-20 sm:w-32 bg-slate-800 h-2 rounded-full overflow-hidden flex-shrink-0">
                        <div
                          className={`h-full ${getProbabilityBg(row.successProb)}`}
                          style={{ width: `${Math.min(100, Math.max(0, row.successProb))}%` }}
                        />
                      </div>
                      <span className={`font-semibold ${getProbabilityColor(row.successProb)}`}>
                        {row.successProb.toFixed(2)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">
                    <span className={row.failProb > 50 ? 'text-rose-400 font-semibold' : 'text-slate-400'}>
                      {row.failProb.toFixed(2)}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-200">
                    {formatAmount(row.totalCost)} {currencyInfo.name}
                  </td>
                  <td className="py-2.5 px-3 text-purple-300">
                    {row.totalPets} pets
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Live RNG Roll Simulator */}
      <div className="bg-slate-900/90 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Dices className="w-4 h-4 text-amber-400" />
              Live Fusion RNG Sandbox (Test Your Luck)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulate actual random fusions against your exact {successChance}% in-game probability rate.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSimulate(1)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow transition"
            >
              <Play className="w-3.5 h-3.5" />
              Roll 1x
            </button>
            <button
              type="button"
              onClick={() => handleSimulate(10)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
            >
              Roll 10x
            </button>
            <button
              type="button"
              onClick={() => handleSimulate(validPlannedN)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow transition"
            >
              Roll {validPlannedN}x (Planned)
            </button>
            {simTotal > 0 && (
              <button
                type="button"
                onClick={handleResetSim}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 transition"
                title="Clear simulation history"
              >
                Reset Sim
              </button>
            )}
          </div>
        </div>

        {/* Sim Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">Total Rolls</div>
            <div className="text-xl font-bold font-mono text-white">{simTotal}</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">Successes Hit</div>
            <div className="text-xl font-bold font-mono text-emerald-400">{simWins}</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">Observed Win Rate</div>
            <div className="text-xl font-bold font-mono text-cyan-400">
              {simTotal > 0 ? `${((simWins / simTotal) * 100).toFixed(1)}%` : '—'}
            </div>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">Theoretical Rate</div>
            <div className="text-xl font-bold font-mono text-slate-300">{successChance}%</div>
          </div>
        </div>

        {/* Visual Roll Feed */}
        {simHistory.length > 0 ? (
          <div className="space-y-1.5 pt-1">
            <div className="text-[11px] text-slate-400 font-semibold">
              Recent Roll Results (Latest First):
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1.5 bg-slate-950 rounded-xl border border-slate-800">
              {simHistory.map((h, i) => (
                <span
                  key={h.id || i}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono font-bold ${
                    h.success
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse'
                      : 'bg-slate-800/80 text-slate-400 border border-slate-700/50'
                  }`}
                >
                  {h.success ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      SUCCESS ({h.roll}%)
                    </>
                  ) : (
                    <>FAIL ({h.roll}%)</>
                  )}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic py-2 text-center">
            Click 'Roll 1x' or 'Roll 10x' above to simulate live machine fusions and observe streak variances.
          </p>
        )}
      </div>

      {/* Educational Guide: The Gambler's Fallacy & Probability Math */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
            <HelpCircle className="w-4 h-4" />
            Why 10 attempts at 10% isn't 100%
          </div>
          <p className="text-slate-400 leading-relaxed">
            A frequent myth is that 10 attempts at 10% success guarantees a win (10 × 10% = 100%). In reality, probabilities don't sum linearly because each roll is an independent event with no memory of past attempts.
          </p>
          <p className="text-slate-400 leading-relaxed">
            The chance that all 10 attempts fail is <code className="text-slate-200">0.90¹⁰ = 34.87%</code>. Therefore, the chance of getting at least one success in 10 attempts is <code className="text-emerald-400 font-bold">1 − 0.3487 = 65.13%</code> (approx. 65.1%). You actually need <code className="text-blue-300 font-bold">22 attempts</code> to achieve 90% confidence!
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-blue-300 font-semibold text-sm">
            <Sparkles className="w-4 h-4" />
            How to Use Confidence Tiers for Budgeting
          </div>
          <p className="text-slate-400 leading-relaxed">
            • <strong className="text-slate-200">50% Confidence:</strong> The median mark. Exactly half of all players will hit within this number of attempts.
          </p>
          <p className="text-slate-400 leading-relaxed">
            • <strong className="text-blue-300">90% Confidence:</strong> The recommended bankroll target. Budgeting for this tier ensures you only fall short 1 time out of 10.
          </p>
          <p className="text-slate-400 leading-relaxed">
            • <strong className="text-purple-300">99% Confidence:</strong> The bad-luck protection ceiling. Essential when fusing costly exclusive or high-value mutation pets.
          </p>
        </div>
      </div>
    </div>
  );
}
