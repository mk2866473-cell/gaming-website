/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  Layers,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  VALORANT_BP_CONSTANTS,
  VALORANT_BP_MATCH_XP_EXAMPLES,
  VALORANT_BP_TIER_REFERENCE_ROWS,
  calculateBattlePassPlan,
} from '../../data/valorantProgressionEconomyData';
import { formatValorantMoney, solveValorantVpToCurrency } from '../../data/valorantVpData';

interface BpPreset {
  id: string;
  label: string;
  currentTier: number;
  xpTowardNext: number;
  targetTier: number;
  matchesPerDay: number;
  roundsPlayed: number;
  roundsWon: number;
  weeklyXp: number;
  daysRemaining: number;
  premiumOwned: boolean;
}

const BP_PRESETS: BpPreset[] = [
  {
    id: 'tier30-50-check',
    label: 'Tier 30 → 50 (5 games/day, 13–7 win)',
    currentTier: 30,
    xpTowardNext: 0,
    targetTier: 50,
    matchesPerDay: 5,
    roundsPlayed: 20,
    roundsWon: 13,
    weeklyXp: 0,
    daysRemaining: 25,
    premiumOwned: false,
  },
  {
    id: 'fresh-tier50',
    label: 'Tier 1 → 50 Full Main Pass (980,000 XP)',
    currentTier: 1,
    xpTowardNext: 0,
    targetTier: 50,
    matchesPerDay: 4,
    roundsPlayed: 20,
    roundsWon: 13,
    weeklyXp: 25000,
    daysRemaining: 50,
    premiumOwned: true,
  },
  {
    id: 'full-epilogue-55',
    label: 'Tier 1 → 55 Inc. Epilogue (1,162,500 XP)',
    currentTier: 1,
    xpTowardNext: 0,
    targetTier: 55,
    matchesPerDay: 4,
    roundsPlayed: 20,
    roundsWon: 13,
    weeklyXp: 25000,
    daysRemaining: 55,
    premiumOwned: true,
  },
];

export default function ValorantBattlePassPlanner() {
  const [currentTierInput, setCurrentTierInput] = useState<string>('30');
  const [xpProgressInput, setXpProgressInput] = useState<string>('0');
  const [targetTierInput, setTargetTierInput] = useState<string>('50');
  const [matchesPerDayInput, setMatchesPerDayInput] = useState<string>('5');
  const [roundsPlayedInput, setRoundsPlayedInput] = useState<string>('20');
  const [roundsWonInput, setRoundsWonInput] = useState<string>('13');
  const [weeklyMissionXpInput, setWeeklyMissionXpInput] = useState<string>('0');
  const [daysRemainingInput, setDaysRemainingInput] = useState<string>('25');
  const [premiumOwned, setPremiumOwned] = useState<boolean>(false);
  const [tierBuyVpInput, setTierBuyVpInput] = useState<string>(
    String(VALORANT_BP_CONSTANTS.defaultTierBuyCostVp)
  );
  const [copied, setCopied] = useState<boolean>(false);

  const plan = useMemo(
    () =>
      calculateBattlePassPlan({
        currentTier: parseInt(currentTierInput, 10) || 1,
        xpTowardNextTier: parseInt(xpProgressInput, 10) || 0,
        targetTier: parseInt(targetTierInput, 10) || 50,
        matchesPerDay: parseFloat(matchesPerDayInput) || 0,
        roundsPlayed: parseInt(roundsPlayedInput, 10) || 0,
        roundsWon: parseInt(roundsWonInput, 10) || 0,
        weeklyMissionXp: parseInt(weeklyMissionXpInput, 10) || 0,
        daysRemainingInAct: parseInt(daysRemainingInput, 10) || 1,
        premiumOwned,
        tierBuyCostVp: parseInt(tierBuyVpInput, 10) || 0,
      }),
    [
      currentTierInput,
      xpProgressInput,
      targetTierInput,
      matchesPerDayInput,
      roundsPlayedInput,
      roundsWonInput,
      weeklyMissionXpInput,
      daysRemainingInput,
      premiumOwned,
      tierBuyVpInput,
    ]
  );

  const buyTiersUsd = useMemo(
    () =>
      plan.buyMissingTiersVp > 0
        ? solveValorantVpToCurrency(plan.buyMissingTiersVp, 'usd')
        : null,
    [plan.buyMissingTiersVp]
  );

  const applyPreset = (p: BpPreset) => {
    setCurrentTierInput(String(p.currentTier));
    setXpProgressInput(String(p.xpTowardNext));
    setTargetTierInput(String(p.targetTier));
    setMatchesPerDayInput(String(p.matchesPerDay));
    setRoundsPlayedInput(String(p.roundsPlayed));
    setRoundsWonInput(String(p.roundsWon));
    setWeeklyMissionXpInput(String(p.weeklyXp));
    setDaysRemainingInput(String(p.daysRemaining));
    setPremiumOwned(p.premiumOwned);
  };

  const handleReset = () => {
    applyPreset(BP_PRESETS[0]);
    setTierBuyVpInput(String(VALORANT_BP_CONSTANTS.defaultTierBuyCostVp));
  };

  const handleCopy = async () => {
    const lines = [
      `Valorant Battle Pass Plan: Tier ${plan.currentTier} → Tier ${plan.targetTier}`,
      `XP Remaining: ${plan.xpRemaining.toLocaleString()} XP`,
      `Daily XP Pace: ${Math.round(plan.totalDailyXp).toLocaleString()} XP/day (${plan.effectiveMatchXp.toLocaleString()} XP/match)`,
      `Days Needed: ${plan.daysNeeded === null ? 'N/A' : `${plan.daysNeeded} days`} (${plan.finishesBeforeActEnd ? 'Finishes before Act end' : 'Behind Act pace'})`,
      `Missing Non-Epilogue Tiers (${plan.missingBuyableTiers}): ${plan.buyMissingTiersVp.toLocaleString()} VP @ editable tier price`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const progressPct =
    plan.targetCumulativeXp > 0
      ? Math.min(
          100,
          Math.round(
            ((plan.targetCumulativeXp - plan.xpRemaining) / plan.targetCumulativeXp) * 100
          )
        )
      : 100;

  return (
    <div className="space-y-6">
      {/* Main Planner Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Battle Pass XP &amp; Act Pacing Calculator (§11)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              50 standard tiers (980,000 XP) + 5 Epilogue tiers (1,162,500 XP full pass) · 4,000 XP/day daily checkpoints
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {BP_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            {/* Tier Range & Current Progress */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Current Tier (1–55)
                </label>
                <input
                  type="number"
                  min={1}
                  max={55}
                  value={currentTierInput}
                  onChange={(e) => setCurrentTierInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  XP Toward Next Tier (opt.)
                </label>
                <input
                  type="number"
                  min={0}
                  max={Math.max(0, plan.nextTierTotalXp - 1)}
                  value={xpProgressInput}
                  onChange={(e) => setXpProgressInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
                <span className="block text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
                  {plan.currentTier < 55
                    ? `Next tier needs ${plan.nextTierTotalXp.toLocaleString()} XP`
                    : 'Max tier 55 reached'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Target Tier (50 or 55)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={2}
                    max={55}
                    value={targetTierInput}
                    onChange={(e) => setTargetTierInput(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                  />
                  <button
                    type="button"
                    onClick={() => setTargetTierInput('50')}
                    className={`px-2.5 rounded-xl text-xs font-medium border cursor-pointer ${
                      plan.targetTier === 50
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    50
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetTierInput('55')}
                    className={`px-2.5 rounded-xl text-xs font-medium border cursor-pointer ${
                      plan.targetTier === 55
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    55
                  </button>
                </div>
              </div>
            </div>

            {/* Match Scoreline & Matches/Day */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-200">
                  Match Scoreline &amp; Pace (100 × Played + 200 × Won)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {VALORANT_BP_MATCH_XP_EXAMPLES.map((ex) => (
                    <button
                      key={ex.label}
                      type="button"
                      onClick={() => {
                        setRoundsPlayedInput(String(ex.roundsPlayed));
                        setRoundsWonInput(String(ex.roundsWon));
                      }}
                      className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 cursor-pointer"
                    >
                      {ex.label} ({ex.baseXp.toLocaleString()})
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Rounds Played / Match
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={roundsPlayedInput}
                    onChange={(e) => setRoundsPlayedInput(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Rounds Won / Match
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={roundsWonInput}
                    onChange={(e) => setRoundsWonInput(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Matches per Day
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    step={0.5}
                    value={matchesPerDayInput}
                    onChange={(e) => setMatchesPerDayInput(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>
            </div>

            {/* Weekly Mission XP (User Input), Days Left & Premium Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Weekly Mission XP / Week
                </label>
                <input
                  type="number"
                  min={0}
                  max={500000}
                  step={1000}
                  value={weeklyMissionXpInput}
                  onChange={(e) => setWeeklyMissionXpInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
                <span className="block text-[11px] text-slate-400 mt-1">
                  Not published by Riot — enter your Act weekly XP
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Days Remaining in Act
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={daysRemainingInput}
                  onChange={(e) => setDaysRemainingInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-300 mb-1.5">
                  Premium Pass (1,000 VP)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPremiumOwned(true)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      premiumOwned
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    Yes (+3%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPremiumOwned(false)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      !premiumOwned
                        ? 'bg-slate-800 border-slate-600 text-white'
                        : 'bg-slate-950 border-slate-700 text-slate-400'
                    }`}
                  >
                    No (Free)
                  </button>
                </div>
                <span className="block text-[11px] text-slate-400 mt-1">
                  +3% match XP after purchase (not retroactive)
                </span>
              </div>
            </div>
          </div>

          {/* Right Result Column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl bg-slate-950/90 border border-slate-800 p-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  Target: Tier {plan.targetTier} ({plan.targetCumulativeXp.toLocaleString()} XP cum.)
                </span>
                <span
                  className={`font-semibold ${
                    plan.finishesBeforeActEnd ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {plan.xpRemaining === 0
                    ? 'Target Reached'
                    : plan.finishesBeforeActEnd
                      ? 'Finishes Before Act End'
                      : 'Behind Act Pace'}
                </span>
              </div>

              <div>
                <div className="text-4xl font-bold font-mono tabular-nums text-white">
                  {plan.xpRemaining.toLocaleString()}{' '}
                  <span className="text-base font-normal text-slate-400">XP left</span>
                </div>
                <div className="mt-2 h-2.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-violet-500 transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
                  <span>{progressPct}% toward Tier {plan.targetTier}</span>
                  <span>
                    {(plan.currentCumulativeXp + plan.xpTowardNextClamped).toLocaleString()} earned
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-slate-400 block">Days Needed</span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-white mt-0.5 block">
                    {plan.daysNeeded === null ? '∞' : `${plan.daysNeeded}d`}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {plan.daysMargin !== null
                      ? plan.daysMargin >= 0
                        ? `${plan.daysMargin}d buffer vs Act`
                        : `${Math.abs(plan.daysMargin)}d short`
                      : 'Add daily matches'}
                  </span>
                </div>

                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-slate-400 block">Daily XP Income</span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-white mt-0.5 block">
                    {Math.round(plan.totalDailyXp).toLocaleString()}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {plan.effectiveMatchXp.toLocaleString()} XP/match + 4,000 daily
                  </span>
                </div>
              </div>

              {!plan.finishesBeforeActEnd && plan.extraMatchesPerDay !== null && (
                <div className="rounded-lg bg-amber-950/30 border border-amber-500/40 p-3 text-xs text-amber-200">
                  At your current scoreline ({plan.effectiveMatchXp.toLocaleString()} XP/match), you need{' '}
                  <strong className="font-mono tabular-nums">
                    +{plan.extraMatchesPerDay.toFixed(1)}
                  </strong>{' '}
                  extra matches/day ({plan.requiredMatchesPerDay?.toFixed(1)} total/day) to finish in{' '}
                  {daysRemainingInput} days.
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono tabular-nums">
                Match: {Math.round(plan.dailyMatchXp).toLocaleString()} + Daily: 4,000 + Weekly/7: {Math.round(plan.dailyWeeklyXp).toLocaleString()}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Worth-It View: Premium Pass (1,000 VP) vs Buying Tiers Outright (Editable 300 VP) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              Worth-It Cost Comparison: Premium Pass vs Buying Missing Tiers
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Compare the 1,000 VP Premium Battle Pass against buying remaining non-Epilogue tiers outright.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col justify-between">
            <span className="text-xs text-slate-400">Premium Battle Pass Unlock</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
              1,000 VP
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Adds +3% match XP from purchase onward + unlocks 100 premium RP (160 total with free track).
            </p>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col justify-between">
            <label
              htmlFor="bp-tier-buy-price"
              className="text-xs font-medium text-slate-300 block"
            >
              Editable Tier-Buy Price (VP / Tier)
            </label>
            <input
              id="bp-tier-buy-price"
              type="number"
              min={0}
              max={2000}
              value={tierBuyVpInput}
              onChange={(e) => setTierBuyVpInput(e.target.value)}
              className="mt-2 w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
            />
            <span className="text-[11px] text-amber-300 mt-2">
              single-source — check the in-game price (non-Epilogue tiers 2–50 only)
            </span>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col justify-between">
            <span className="text-xs text-slate-400">
              Buy Missing Tiers ({plan.missingBuyableTiers} non-Epilogue tiers)
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
              {plan.buyMissingTiersVp.toLocaleString()} VP
            </div>
            <p className="text-xs text-slate-400 mt-2 font-mono tabular-nums">
              {buyTiersUsd
                ? `≈ ${formatValorantMoney(buyTiersUsd.totalCurrency, 'usd')} USD (${buyTiersUsd.formulaSummary})`
                : '0 non-Epilogue tiers remaining'}
            </p>
          </div>
        </div>
      </div>

      {/* §11 Verified Tier Table & Match-XP Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-violet-400" />
              §11 Battle Pass Tier XP Reference (Tiers 1–55)
            </h3>
            <span className="text-xs text-slate-400">750n + 500 (Tiers 2–50)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3 font-medium">Milestone</th>
                  <th className="py-2 pr-3 font-medium text-right">Tier XP</th>
                  <th className="py-2 pr-3 font-medium text-right">Cumulative</th>
                  <th className="py-2 font-medium pl-3">Formula / Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {VALORANT_BP_TIER_REFERENCE_ROWS.map((row) => (
                  <tr key={row.tierLabel}>
                    <td className="py-2 pr-3 font-medium text-white">{row.tierLabel}</td>
                    <td className="py-2 pr-3 text-right font-mono tabular-nums">
                      {row.tierXp.toLocaleString()}
                    </td>
                    <td className="py-2 pr-3 text-right font-mono tabular-nums text-violet-300">
                      {row.cumulativeXp.toLocaleString()}
                    </td>
                    <td className="py-2 pl-3 text-slate-400">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              Match XP Examples (§11)
            </h3>
            <span className="text-xs text-slate-400">Unrated / Competitive</span>
          </div>

          <div className="space-y-2 text-xs">
            {VALORANT_BP_MATCH_XP_EXAMPLES.map((ex) => (
              <div
                key={ex.label}
                className="flex items-center justify-between rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2"
              >
                <span className="text-slate-200 font-medium">{ex.label}</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {ex.baseXp.toLocaleString()} XP ·{' '}
                  <span className="text-emerald-400">{ex.premiumXp.toLocaleString()} (+3%)</span>
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3.5 text-xs text-slate-300 space-y-1">
            <div className="font-medium text-white flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-violet-400" />
              Secondary-Source Mode Estimates
            </div>
            <p className="text-slate-400">
              Spike Rush ≈ {VALORANT_BP_CONSTANTS.secondaryEstimateSpikeRushXp.toLocaleString()} XP and Deathmatch ≈{' '}
              {VALORANT_BP_CONSTANTS.secondaryEstimateDeathmatchXp.toLocaleString()} XP (secondary-source estimates, not official formulas).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
