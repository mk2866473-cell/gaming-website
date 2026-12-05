/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Coins,
  Copy,
  Info,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  VALORANT_RADIANITE_PACKS,
  VALORANT_RADIANITE_SPEND_COSTS,
  calculateRadianitePlan,
} from '../../data/valorantProgressionEconomyData';
import { ValorantCurrency, formatValorantMoney } from '../../data/valorantVpData';

interface RpPreset {
  id: string;
  label: string;
  levels: number;
  variants: number;
  balance: number;
  freeActs: number;
  premActs: number;
  eventPasses: number;
  basicTraining: boolean;
}

const RP_PRESETS: RpPreset[] = [
  {
    id: 'three-levels-one-var',
    label: '3 Levels + 1 Variant (45 RP → 4,400 VP)',
    levels: 3,
    variants: 1,
    balance: 0,
    freeActs: 0,
    premActs: 0,
    eventPasses: 0,
    basicTraining: false,
  },
  {
    id: 'full-skin-one-var',
    label: 'Full 4 Levels + 1 Variant (55 RP → 4,400 VP)',
    levels: 4,
    variants: 1,
    balance: 0,
    freeActs: 0,
    premActs: 0,
    eventPasses: 0,
    basicTraining: false,
  },
  {
    id: 'free-track-banked',
    label: '60 Free-Track RP Banked for 45 RP (0 VP)',
    levels: 3,
    variants: 1,
    balance: 60,
    freeActs: 0,
    premActs: 0,
    eventPasses: 0,
    basicTraining: false,
  },
  {
    id: 'full-skin-all-variants',
    label: 'Full 4 Levels + 3 Variants (85 RP)',
    levels: 4,
    variants: 3,
    balance: 0,
    freeActs: 0,
    premActs: 0,
    eventPasses: 0,
    basicTraining: false,
  },
];

export default function ValorantRadianitePlanner() {
  const [levelsInput, setLevelsInput] = useState<string>('3');
  const [variantsInput, setVariantsInput] = useState<string>('1');
  const [balanceInput, setBalanceInput] = useState<string>('0');
  const [freeActsInput, setFreeActsInput] = useState<string>('0');
  const [premActsInput, setPremActsInput] = useState<string>('0');
  const [eventPassesInput, setEventPassesInput] = useState<string>('0');
  const [includeBasicTraining, setIncludeBasicTraining] = useState<boolean>(false);
  const [currency, setCurrency] = useState<ValorantCurrency>('usd');
  const [copied, setCopied] = useState<boolean>(false);

  const plan = useMemo(
    () =>
      calculateRadianitePlan({
        upgradeLevelsWanted: parseInt(levelsInput, 10) || 0,
        variantsWanted: parseInt(variantsInput, 10) || 0,
        currentRpBalance: parseInt(balanceInput, 10) || 0,
        freeTrackActs: parseInt(freeActsInput, 10) || 0,
        premiumTrackActs: parseInt(premActsInput, 10) || 0,
        eventPasses: parseInt(eventPassesInput, 10) || 0,
        includeBasicTraining,
        currency,
      }),
    [
      levelsInput,
      variantsInput,
      balanceInput,
      freeActsInput,
      premActsInput,
      eventPassesInput,
      includeBasicTraining,
      currency,
    ]
  );

  const applyPreset = (p: RpPreset) => {
    setLevelsInput(String(p.levels));
    setVariantsInput(String(p.variants));
    setBalanceInput(String(p.balance));
    setFreeActsInput(String(p.freeActs));
    setPremActsInput(String(p.premActs));
    setEventPassesInput(String(p.eventPasses));
    setIncludeBasicTraining(p.basicTraining);
  };

  const handleReset = () => {
    applyPreset(RP_PRESETS[0]);
    setCurrency('usd');
  };

  const handleCopy = async () => {
    const { optimizer } = plan;
    const lines = [
      `Valorant Radianite Plan: ${levelsInput} upgrade levels (${plan.levelsRp} RP) + ${variantsInput} variants (${plan.variantsRp} RP) = ${plan.grossRpRequired} RP`,
      `After Balance (${plan.currentRpBalance} RP) & Expected Pass RP (${plan.expectedFreeOrPassRp} RP): ${optimizer.rpNeededToBuy} RP needed`,
      `Optimal RP Packs: ${optimizer.formulaSummary} = ${optimizer.totalVpCost.toLocaleString()} VP (${optimizer.leftoverRp} RP leftover)`,
      optimizer.usdConversion
        ? `Cheapest ${currency.toUpperCase()} VP Packs: ${formatValorantMoney(optimizer.usdConversion.totalCurrency, currency)} (${optimizer.usdConversion.formulaSummary})`
        : 'Cost: $0.00 (No RP purchase needed)',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const { optimizer } = plan;

  return (
    <div className="space-y-6">
      {/* Main Radianite Optimiser Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Radianite Points (RP) Pack Optimiser &amp; Battle Pass Yield Planner (§12)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              10 RP per upgrade level · 15 RP per variant (unlocks after full upgrade) · Exact cheapest 20 / 40 / 80 RP pack solver
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => setCurrency('usd')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  currency === 'usd' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setCurrency('eur')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  currency === 'eur' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                EUR (€)
              </button>
            </div>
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

        {/* Worked Presets */}
        <div className="flex flex-wrap gap-2">
          {RP_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Inputs */}
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Upgrade Levels Wanted (10 RP each)
                </label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={levelsInput}
                  onChange={(e) => setLevelsInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
                <span className="block text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
                  {plan.levelsRp.toLocaleString()} RP subtotal
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Color Variants Wanted (15 RP each)
                </label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={variantsInput}
                  onChange={(e) => setVariantsInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
                <span className="block text-[11px] text-slate-400 mt-1">
                  Requires full skin level upgrade first
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Current RP Balance
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  step={5}
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            {/* Free / Pass Expected RP */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  Free &amp; Battle Pass Expected Radianite (§12 Verified Yields)
                </span>
                <span className="font-mono tabular-nums text-emerald-400">
                  +{plan.expectedFreeOrPassRp.toLocaleString()} RP expected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Free-Track Acts (60 RP / Act)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={freeActsInput}
                    onChange={(e) => setFreeActsInput(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Premium BP Acts (160 RP / Act)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={premActsInput}
                    onChange={(e) => setPremActsInput(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    60 free + 100 premium per Act
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Event Passes (20 RP each)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={eventPassesInput}
                    onChange={(e) => setEventPassesInput(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={includeBasicTraining}
                  onChange={(e) => setIncludeBasicTraining(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-violet-600 focus:ring-violet-500"
                />
                Include Basic Training contract (+40 RP one-time)
              </label>
            </div>
          </div>

          {/* Right Optimal Output */}
          <div className="lg:col-span-5 rounded-xl bg-slate-950/90 border border-slate-800 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  Gross Wanted: {plan.grossRpRequired.toLocaleString()} RP
                </span>
                <span
                  className={`font-semibold ${
                    optimizer.rpNeededToBuy === 0 ? 'text-emerald-400' : 'text-violet-300'
                  }`}
                >
                  {optimizer.rpNeededToBuy === 0 ? 'Covered Without Buying' : 'VP Packs Required'}
                </span>
              </div>

              <div>
                <div className="text-4xl font-bold font-mono tabular-nums text-white">
                  {optimizer.rpNeededToBuy.toLocaleString()}{' '}
                  <span className="text-base font-normal text-slate-400">RP to buy</span>
                </div>
                <p className="text-xs text-slate-400 mt-1 font-mono tabular-nums">
                  {plan.grossRpRequired} wanted − {plan.currentRpBalance} balance −{' '}
                  {plan.expectedFreeOrPassRp} pass RP = {optimizer.rpNeededToBuy} RP
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-slate-400 block">Optimal VP Cost</span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-white mt-0.5 block">
                    {optimizer.totalVpCost.toLocaleString()} VP
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {optimizer.formulaSummary}
                  </span>
                </div>

                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-slate-400 block">Leftover RP</span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-0.5 block">
                    {optimizer.rpNeededToBuy === 0
                      ? plan.remainingBalanceIfSurplus
                      : optimizer.leftoverRp}{' '}
                    RP
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {optimizer.rpNeededToBuy === 0
                      ? 'Remaining unspent RP'
                      : `${optimizer.totalRpReceived} RP received total`}
                  </span>
                </div>
              </div>

              {/* Secondary USD/EUR Conversion via Prompt 1 Solver */}
              <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3.5 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">
                    Cheapest {currency.toUpperCase()} Cost (§1 VP Pack Solver)
                  </span>
                  <span className="font-mono tabular-nums text-base font-bold text-white">
                    {optimizer.usdConversion
                      ? formatValorantMoney(optimizer.usdConversion.totalCurrency, currency)
                      : formatValorantMoney(0, currency)}
                  </span>
                </div>
                {optimizer.usdConversion ? (
                  <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                    Buy VP: {optimizer.usdConversion.formulaSummary} (gives{' '}
                    {optimizer.usdConversion.totalVpReceived.toLocaleString()} VP,{' '}
                    {optimizer.usdConversion.leftoverVp.toLocaleString()} VP leftover)
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    No store VP purchase needed—your current balance or pass RP covers all upgrades.
                  </p>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                Tie-breaks: lowest VP → least leftover RP
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* §12 Pack Table & Free RP Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-violet-400" />
              §12 Radianite Store Packs (VP Only)
            </h3>
            <span className="text-xs text-slate-400">80 / 70 / 60 VP per RP</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3 font-medium">Pack</th>
                  <th className="py-2 pr-3 font-medium text-right">VP Cost</th>
                  <th className="py-2 pr-3 font-medium text-right">VP / RP Rate</th>
                  <th className="py-2 pl-3 font-medium">Value Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {VALORANT_RADIANITE_PACKS.map((pack) => (
                  <tr key={pack.id}>
                    <td className="py-2.5 pr-3 font-semibold text-white font-mono tabular-nums">
                      {pack.rpAmount} RP
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                      {pack.vpCost.toLocaleString()} VP
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-violet-300">
                      {pack.vpPerRp} VP / RP
                    </td>
                    <td className="py-2.5 pl-3 text-slate-400">{pack.discountNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              §12 Spending &amp; Free Track Reference
            </h3>
            <span className="text-xs text-slate-400">Verified Rates</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Skin Upgrade Level</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">
                {VALORANT_RADIANITE_SPEND_COSTS.upgradeLevelRp} RP / level
              </div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Color Variant Chroma</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">
                {VALORANT_RADIANITE_SPEND_COSTS.variantRp} RP / variant
              </div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Battle Pass Free / Premium</div>
              <div className="text-base font-bold font-mono tabular-nums text-emerald-400 mt-0.5">
                60 free + 100 prem (160)
              </div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Event Pass / Basic Training</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">
                20 RP / 40 RP
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3 flex items-start gap-2 text-xs text-slate-400">
            <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
            <span>
              Why 40 + 20 (4,400 VP) beats an 80-pack (4,800 VP): when needing 45–55 RP, combining 40 + 20 saves 400 VP even though the 80-pack has a lower per-RP rate.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
