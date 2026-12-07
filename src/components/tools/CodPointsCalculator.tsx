/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Coins,
  DollarSign,
  ShoppingCart,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  Shield,
  ArrowRightLeft,
  Tag,
  Package,
  Layers,
  ChevronRight,
  TrendingDown,
} from 'lucide-react';
import {
  COD_POINTS_PACKS_VERIFIED,
  solveCheapestPacksForCp,
  solveMaxCpForBudget,
  BATTLE_PASS_BASE_PRICE_CP,
  BATTLE_PASS_BUNDLE_PRICE_CP,
} from '../../data/codBattlePassAndPointsData';

type CalculatorTab = 'cheapest-pack' | 'converter';

export default function CodPointsCalculator() {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('cheapest-pack');

  // Cheapest Pack Planner State
  const [targetCpInput, setTargetCpInput] = useState<string>('2400');

  // Converter State
  const [convertDirection, setConvertDirection] = useState<'cp-to-usd' | 'usd-to-cp'>('cp-to-usd');
  const [convertCpInput, setConvertCpInput] = useState<string>('1100');
  const [convertUsdInput, setConvertUsdInput] = useState<string>('20.00');

  const [copied, setCopied] = useState<boolean>(false);

  // Parse Target CP
  const parsedTargetCp = useMemo(() => {
    const raw = parseInt(targetCpInput.replace(/,/g, ''), 10);
    return isNaN(raw) || raw < 0 ? 0 : raw;
  }, [targetCpInput]);

  // Solve Cheapest Pack Mix
  const cheapestPlan = useMemo(() => {
    return solveCheapestPacksForCp(parsedTargetCp);
  }, [parsedTargetCp]);

  // Converter Calculations
  const cpToUsdResult = useMemo(() => {
    const cp = parseInt(convertCpInput.replace(/,/g, ''), 10);
    const safeCp = isNaN(cp) || cp < 0 ? 0 : cp;
    return solveCheapestPacksForCp(safeCp);
  }, [convertCpInput]);

  const usdToCpResult = useMemo(() => {
    const usd = parseFloat(convertUsdInput.replace(/,/g, ''));
    const safeUsd = isNaN(usd) || usd < 0 ? 0 : usd;
    return solveMaxCpForBudget(safeUsd);
  }, [convertUsdInput]);

  const handleReset = () => {
    setTargetCpInput('2400');
    setConvertCpInput('1100');
    setConvertUsdInput('20.00');
  };

  const handleCopy = () => {
    let lines: string[] = [];

    if (activeTab === 'cheapest-pack') {
      lines = [
        `[COD Points Cheapest-Pack Plan]`,
        `Target CP: ${parsedTargetCp.toLocaleString()} CP`,
        `Optimal Price: $${cheapestPlan.totalPriceUsd.toFixed(2)} USD`,
        `CP Received: ${cheapestPlan.totalCpReceived.toLocaleString()} CP (${cheapestPlan.leftoverCp.toLocaleString()} leftover)`,
        `Packs: ${cheapestPlan.packs.map((p) => `${p.count}x ${p.pack.label} ($${p.subtotalPriceUsd})`).join(', ')}`,
        `Calculated on GamingToolsHub.com/tools/cod-points-calculator`,
      ];
    } else if (convertDirection === 'cp-to-usd') {
      lines = [
        `[COD Points Converter: CP → USD]`,
        `Target: ${cpToUsdResult.targetCp.toLocaleString()} CP`,
        `Cheapest Cost: $${cpToUsdResult.totalPriceUsd.toFixed(2)} USD`,
        `Packs to buy: ${cpToUsdResult.packs.map((p) => `${p.count}x ${p.pack.label}`).join(' + ')}`,
        `Calculated on GamingToolsHub.com/tools/cod-points-calculator`,
      ];
    } else {
      lines = [
        `[COD Points Converter: USD Budget → Maximum CP]`,
        `Budget: $${usdToCpResult.budgetUsd.toFixed(2)} USD`,
        `Maximum CP Obtained: ${usdToCpResult.totalCp.toLocaleString()} CP`,
        `Spent: $${usdToCpResult.totalSpentUsd.toFixed(2)} USD ($${usdToCpResult.budgetRemainingUsd.toFixed(2)} change remaining)`,
        `Packs: ${usdToCpResult.packs.map((p) => `${p.count}x ${p.pack.label}`).join(' + ')}`,
        `Calculated on GamingToolsHub.com/tools/cod-points-calculator`,
      ];
    }

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                <Shield className="w-3.5 h-3.5" />
                COD Points packs — US stores, verified Dec 2026
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">COD Points Calculator & Cheapest-Pack Planner</h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Find the exact lowest-cost combination of official COD Points packs to reach any target amount, or convert
              between USD budgets and maximum obtainable CP.
            </p>
          </div>

          <div className="flex items-center gap-2 self-stretch md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('cheapest-pack')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'cheapest-pack'
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750'
              }`}
            >
              Cheapest-Pack Solver
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('converter')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'converter'
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750'
              }`}
            >
              CP ⇄ USD Converter
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
              title="Reset inputs"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Target Buttons Strip */}
        <div className="pt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mr-2">
            <Tag className="w-3.5 h-3.5 text-violet-400" />
            Quick Targets:
          </span>
          <button
            type="button"
            onClick={() => {
              setTargetCpInput(BATTLE_PASS_BASE_PRICE_CP.toString());
              setConvertCpInput(BATTLE_PASS_BASE_PRICE_CP.toString());
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-950/60 hover:bg-violet-900/60 text-violet-200 border border-violet-800/60 transition"
          >
            Battle Pass ({BATTLE_PASS_BASE_PRICE_CP.toLocaleString()} CP)
          </button>
          <button
            type="button"
            onClick={() => {
              setTargetCpInput(BATTLE_PASS_BUNDLE_PRICE_CP.toString());
              setConvertCpInput(BATTLE_PASS_BUNDLE_PRICE_CP.toString());
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-200 border border-indigo-800/60 transition"
          >
            Battle Pass Bundle ({BATTLE_PASS_BUNDLE_PRICE_CP.toLocaleString()} CP)
          </button>
          {[500, 3000, 5000, 6100, 10000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => {
                setTargetCpInput(amt.toString());
                setConvertCpInput(amt.toString());
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              {amt.toLocaleString()} CP
            </button>
          ))}
        </div>
      </div>

      {/* Main Mode View */}
      {activeTab === 'cheapest-pack' ? (
        /* TAB 1: Cheapest-Pack Solver */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Inputs (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <ShoppingCart className="w-5 h-5 text-violet-400" />
                <div>
                  <h3 className="font-semibold text-white">Target COD Points Desired</h3>
                  <p className="text-xs text-slate-400">
                    Enter any CP target (e.g. for a skin bundle, weapon blueprint, or battle pass).
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Target COD Points (CP)
                </label>
                <div className="relative">
                  <Coins className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={targetCpInput}
                    onChange={(e) => setTargetCpInput(e.target.value)}
                    placeholder="e.g. 2400 or 10000"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white text-base font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>

              {/* Slider for quick adjustments */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span>Slider range: 200 to 13,000 CP</span>
                  <span className="font-semibold text-violet-300">{parsedTargetCp.toLocaleString()} CP</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={13000}
                  step={100}
                  value={Math.min(13000, Math.max(200, parsedTargetCp))}
                  onChange={(e) => setTargetCpInput(e.target.value)}
                  className="w-full accent-violet-600 bg-slate-800 rounded-lg cursor-pointer h-2"
                />
              </div>

              <div className="pt-2 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/80">
                <span>Optimizer Criteria:</span>
                <span className="font-medium text-slate-300">
                  Minimum total USD · Ties broken by fewer packs
                </span>
              </div>
            </div>

            {/* Reference Table Component */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-violet-400" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    COD Points packs — US stores, verified Dec 2026
                  </h4>
                </div>
                <span className="text-[11px] text-slate-500">7 Official Tiers</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                      <th className="py-2 px-2">Pack</th>
                      <th className="py-2 px-2">Breakdown</th>
                      <th className="py-2 px-2 text-right">Price (USD)</th>
                      <th className="py-2 px-2 text-right">Cost per 1k CP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {COD_POINTS_PACKS_VERIFIED.map((p) => {
                      const costPer1k = (p.priceUsd / (p.cp / 1000)).toFixed(2);
                      return (
                        <tr key={p.id} className="hover:bg-slate-800/40 text-slate-300">
                          <td className="py-2.5 px-2 font-sans font-medium text-white flex items-center gap-2">
                            <span>{p.label}</span>
                            {p.popular && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] bg-violet-500/20 text-violet-300 font-bold">
                                Popular
                              </span>
                            )}
                            {p.bestValue && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">
                                Best Value
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-2 font-sans text-slate-400">
                            {p.bonusCp > 0 ? (
                              <span>
                                {p.baseCp.toLocaleString()} +{' '}
                                <span className="text-amber-400 font-semibold">+{p.bonusCp.toLocaleString()} bonus</span>
                              </span>
                            ) : (
                              <span>Base {p.baseCp}</span>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-right text-emerald-300 font-bold">${p.priceUsd.toFixed(2)}</td>
                          <td className="py-2.5 px-2 text-right text-slate-400">${costPer1k}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Output Column (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Output Hero Card */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/40 border border-violet-500/30 rounded-2xl p-6 shadow-2xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5" />
                  Cheapest Purchase Solution
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {cheapestPlan.totalPacksCount} {cheapestPlan.totalPacksCount === 1 ? 'pack' : 'packs'}
                </span>
              </div>

              {/* Price Headline */}
              <div>
                <div className="text-xs text-slate-400 font-medium">Optimal Purchase Cost</div>
                <div className="text-4xl font-extrabold text-white tracking-tight mt-1 flex items-baseline gap-2">
                  <span className="text-emerald-400">${cheapestPlan.totalPriceUsd.toFixed(2)}</span>
                  <span className="text-sm font-semibold text-slate-400">USD</span>
                </div>
                <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
                  <span>Target: {parsedTargetCp.toLocaleString()} CP</span>
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                  <span>Total Received: {cheapestPlan.totalCpReceived.toLocaleString()} CP</span>
                </div>
              </div>

              {/* Leftover Badge */}
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs">
                <span className="text-slate-400">Leftover COD Points:</span>
                <span className="font-bold text-amber-300 font-mono">
                  +{cheapestPlan.leftoverCp.toLocaleString()} CP
                </span>
              </div>

              {/* Pack Mix Breakdown List */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-violet-400" />
                  Required Pack Mix ({cheapestPlan.totalPacksCount} Total)
                </div>

                {cheapestPlan.packs.length === 0 ? (
                  <div className="text-xs text-slate-500 py-3 text-center">Enter a target amount above 0 CP.</div>
                ) : (
                  <div className="space-y-2">
                    {cheapestPlan.packs.map((item) => (
                      <div
                        key={item.pack.id}
                        className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-violet-600/30 text-violet-300 font-bold flex items-center justify-center text-xs border border-violet-500/30">
                            {item.count}×
                          </span>
                          <div>
                            <span className="font-semibold text-white block">{item.pack.label}</span>
                            <span className="text-[11px] text-slate-400">
                              {item.subtotalCp.toLocaleString()} CP total
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-emerald-400 block">${item.subtotalPriceUsd.toFixed(2)}</span>
                          <span className="text-[10px] text-slate-500">${item.pack.priceUsd.toFixed(2)} ea</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition shadow-lg shadow-violet-600/30"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    Copied Plan to Clipboard!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Pack Combination
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: CP ⇄ USD Converter */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="w-5 h-5 text-violet-400" />
                  <h3 className="font-semibold text-white">Conversion Mode</h3>
                </div>
                <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setConvertDirection('cp-to-usd')}
                    className={`px-3 py-1 rounded-md transition font-medium ${
                      convertDirection === 'cp-to-usd'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    CP → USD Cost
                  </button>
                  <button
                    type="button"
                    onClick={() => setConvertDirection('usd-to-cp')}
                    className={`px-3 py-1 rounded-md transition font-medium ${
                      convertDirection === 'usd-to-cp'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    USD Budget → Max CP
                  </button>
                </div>
              </div>

              {convertDirection === 'cp-to-usd' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      COD Points Required
                    </label>
                    <div className="relative">
                      <Coins className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={convertCpInput}
                        onChange={(e) => setConvertCpInput(e.target.value)}
                        placeholder="e.g. 1100"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white text-base font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    Runs the cheapest-pack solver to determine the lowest possible cash price in US stores.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Your Budget in USD ($)
                    </label>
                    <div className="relative">
                      <DollarSign className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={convertUsdInput}
                        onChange={(e) => setConvertUsdInput(e.target.value)}
                        placeholder="e.g. 20.00"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white text-base font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Presets:</span>
                    {[10, 20, 50, 100].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setConvertUsdInput(b.toFixed(2))}
                        className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
                      >
                        ${b}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                  Conversion Results
                </span>
                <span className="text-xs text-slate-400 font-mono">Verified Pricing</span>
              </div>

              {convertDirection === 'cp-to-usd' ? (
                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-slate-400">Total Purchase Cost:</span>
                    <div className="text-3xl font-extrabold text-emerald-400 mt-1">
                      ${cpToUsdResult.totalPriceUsd.toFixed(2)} USD
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Yields {cpToUsdResult.totalCpReceived.toLocaleString()} CP (+
                      {cpToUsdResult.leftoverCp.toLocaleString()} leftover)
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <div className="text-xs font-semibold text-slate-300">Packs Required:</div>
                    {cpToUsdResult.packs.map((p) => (
                      <div
                        key={p.pack.id}
                        className="flex justify-between items-center text-xs bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60"
                      >
                        <span className="text-white">
                          {p.count}× {p.pack.label}
                        </span>
                        <span className="font-bold text-emerald-300">${p.subtotalPriceUsd.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-slate-400">Maximum COD Points Obtainable:</span>
                    <div className="text-3xl font-extrabold text-amber-300 mt-1">
                      {usdToCpResult.totalCp.toLocaleString()} CP
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Total spent: ${usdToCpResult.totalSpentUsd.toFixed(2)} · Change remaining: $
                      {usdToCpResult.budgetRemainingUsd.toFixed(2)}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <div className="text-xs font-semibold text-slate-300">Packs to Purchase:</div>
                    {usdToCpResult.packs.length === 0 ? (
                      <div className="text-xs text-slate-500">Minimum pack is $1.99 for 200 CP.</div>
                    ) : (
                      usdToCpResult.packs.map((p) => (
                        <div
                          key={p.pack.id}
                          className="flex justify-between items-center text-xs bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60"
                        >
                          <span className="text-white">
                            {p.count}× {p.pack.label}
                          </span>
                          <span className="font-bold text-amber-300">+{p.subtotalCp.toLocaleString()} CP</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs transition"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Conversion Result
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
