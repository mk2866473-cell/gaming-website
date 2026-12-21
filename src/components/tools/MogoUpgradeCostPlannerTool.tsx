/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Coins, Zap, Building, Info } from 'lucide-react';

export default function MogoUpgradeCostPlannerTool() {
  const [boardNumber, setBoardNumber] = useState<number>(120);
  const [firstUpgradeCostBillion, setFirstUpgradeCostBillion] = useState<number>(0.85);
  const [hasBuildersBash, setHasBuildersBash] = useState<boolean>(true);
  const [buildersBashDiscount, setBuildersBashDiscount] = useState<number>(30);

  const upgradeCalculations = useMemo(() => {
    // Verified Monopoly GO community formula:
    // Full board (5 landmarks × 5 upgrades = 25 upgrades) costs ~112× the cheapest initial 1st landmark upgrade
    // (with ~115× recommended as a safe cash buffer to clear the entire board cleanly).
    const standardEstimateB = firstUpgradeCostBillion * 112;
    const safeBufferB = firstUpgradeCostBillion * 115;

    const discountFactor = hasBuildersBash ? 1 - buildersBashDiscount / 100 : 1.0;
    const discountedCostB = standardEstimateB * discountFactor;
    const discountedSafeBufferB = safeBufferB * discountFactor;
    const cashSavingsB = standardEstimateB - discountedCostB;

    return {
      standardEstimateB: standardEstimateB.toFixed(2),
      safeBufferB: safeBufferB.toFixed(2),
      discountedCostB: discountedCostB.toFixed(2),
      discountedSafeBufferB: discountedSafeBufferB.toFixed(2),
      cashSavingsB: cashSavingsB.toFixed(2)
    };
  }, [firstUpgradeCostBillion, hasBuildersBash, buildersBashDiscount]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-red-900/20 to-zinc-900 border border-red-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30">
              112× Initial Upgrade Estimator &amp; Builder&apos;s Bash
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Building className="w-6 h-6 text-red-400" />
              Monopoly GO Board Upgrade &amp; Cost Planner
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Estimate total cash needed for all 25 landmark upgrades using the community 112× initial upgrade rule and Builder&apos;s Bash discounts.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right">
            <div>
              <div className="text-xs text-zinc-400">Est. Total Board Cash</div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                ~${upgradeCalculations.discountedCostB}B
              </div>
              <div className="text-[11px] text-zinc-400 font-mono">
                Safe buffer (115×): ~${upgradeCalculations.discountedSafeBufferB}B
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Board Inputs */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Coins className="w-5 h-5 text-red-400" />
            1. Live Board Cost &amp; Discounts
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Current Board # (Reference):</label>
              <input
                type="number"
                min="1"
                value={boardNumber}
                onChange={e => setBoardNumber(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full bg-zinc-950 text-xs text-zinc-200 font-bold border border-zinc-800 rounded px-2.5 py-2 focus:border-red-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">1st Landmark Upgrade ($B):</label>
              <input
                type="number"
                min="0.001"
                step="0.05"
                value={firstUpgradeCostBillion}
                onChange={e => setFirstUpgradeCostBillion(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full bg-zinc-950 text-xs text-amber-300 font-bold border border-zinc-800 rounded px-2.5 py-2 focus:border-red-500 outline-none"
              />
            </div>
          </div>
          <p className="text-[11px] text-zinc-400">
            Tip: Enter the cheapest first upgrade shown on an empty board (in Billions, e.g. <code className="text-zinc-200">0.05</code> for $50M or <code className="text-zinc-200">1.2</code> for $1.2B).
          </p>

          <div className="pt-2 border-t border-zinc-800 space-y-3">
            <label className="flex items-center justify-between bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 cursor-pointer">
              <span className="text-xs text-zinc-200">Active Builder&apos;s Bash Event?</span>
              <input
                type="checkbox"
                checked={hasBuildersBash}
                onChange={e => setHasBuildersBash(e.target.checked)}
                className="w-4 h-4 accent-red-500"
              />
            </label>

            {hasBuildersBash && (
              <div className="flex items-center justify-between text-xs bg-zinc-950/40 p-2.5 rounded border border-zinc-800">
                <span className="text-zinc-400">Tiered Discount (-10% to -50%)</span>
                <select
                  value={buildersBashDiscount}
                  onChange={e => setBuildersBashDiscount(parseInt(e.target.value, 10))}
                  className="bg-zinc-900 text-amber-300 font-bold border border-zinc-700 rounded px-2 py-1 outline-none"
                >
                  <option value={10}>-10% (Tier 1)</option>
                  <option value={20}>-20% (Tier 2)</option>
                  <option value={30}>-30% Average</option>
                  <option value={40}>-40% (Tier 4)</option>
                  <option value={50}>-50% Max Tier</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Right: Calculations */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-red-400" />
              2. Cash Requirements (Board #{boardNumber})
            </h3>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 flex justify-between">
                <span className="text-zinc-400">Standard Board Est. (112×):</span>
                <span className="text-zinc-300">~${upgradeCalculations.standardEstimateB}B Cash</span>
              </div>

              <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 flex justify-between">
                <span className="text-zinc-400">Safe Finish Buffer (115×):</span>
                <span className="text-zinc-300">~${upgradeCalculations.safeBufferB}B Cash</span>
              </div>

              {hasBuildersBash && (
                <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 flex justify-between">
                  <span className="text-zinc-400">Builder&apos;s Bash Savings (-{buildersBashDiscount}%):</span>
                  <span className="text-emerald-400 font-bold">-${upgradeCalculations.cashSavingsB}B Cash</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-3 bg-red-950/30 border border-red-500/30 rounded-lg text-xs text-zinc-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Scopely scales exact board cash dynamically by Net Worth and balance patches, so there is no fixed board-number formula. Using 112×–115× your 1st landmark upgrade reliably covers all 25 upgrades (5 landmarks × 5 levels = 5 Color Wheel hotel sets).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
