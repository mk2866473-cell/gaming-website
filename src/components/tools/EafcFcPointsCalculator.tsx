/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Coins,
  Copy,
  Info,
  Package,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Tag,
} from 'lucide-react';
import {
  FC_POINTS_DATASET_LABEL,
  FC_POINTS_PACKS_VERIFIED,
  FcPointsPriceMode,
  PREMIUM_SEASON_PASS_FP,
  solveCheapestFcPacks,
  solveMaxFcPointsForUsd,
} from '../../data/eafcPointsData';

type ActiveSection = 'planner' | 'converter';

export default function EafcFcPointsCalculator() {
  const [activeTab, setActiveTab] = useState<ActiveSection>('planner');
  const [priceMode, setPriceMode] = useState<FcPointsPriceMode>('list');

  // Cheapest-pack planner state
  const [targetFpInput, setTargetFpInput] = useState<string>('1000');

  // Converter state
  const [convertDirection, setConvertDirection] = useState<'fp-to-usd' | 'usd-to-fp'>('fp-to-usd');
  const [convertFpInput, setConvertFpInput] = useState<string>('10000');
  const [convertUsdInput, setConvertUsdInput] = useState<string>('25.00');

  const [copied, setCopied] = useState(false);

  const parsedTargetFp = useMemo(() => {
    const val = parseInt(targetFpInput.replace(/,/g, ''), 10);
    return Number.isFinite(val) && val > 0 ? val : 0;
  }, [targetFpInput]);

  const parsedConvertFp = useMemo(() => {
    const val = parseInt(convertFpInput.replace(/,/g, ''), 10);
    return Number.isFinite(val) && val > 0 ? val : 0;
  }, [convertFpInput]);

  const parsedConvertUsd = useMemo(() => {
    const val = parseFloat(convertUsdInput.replace(/,/g, ''));
    return Number.isFinite(val) && val > 0 ? val : 0;
  }, [convertUsdInput]);

  const plannerResult = useMemo(
    () => solveCheapestFcPacks(parsedTargetFp, priceMode),
    [parsedTargetFp, priceMode]
  );

  const fpToUsdResult = useMemo(
    () => solveCheapestFcPacks(parsedConvertFp, priceMode),
    [parsedConvertFp, priceMode]
  );

  const usdToFpResult = useMemo(
    () => solveMaxFcPointsForUsd(parsedConvertUsd, priceMode),
    [parsedConvertUsd, priceMode]
  );

  const handleReset = () => {
    setTargetFpInput('1000');
    setConvertFpInput('10000');
    setConvertUsdInput('25.00');
    setPriceMode('list');
  };

  const handleCopy = () => {
    const modeLabel = priceMode === 'ea-play' ? 'EA Play Prices' : 'List Prices';
    let lines: string[] = [];

    if (activeTab === 'planner') {
      lines = [
        `EA FC Points Cheapest-Pack Plan (${modeLabel})`,
        `Target: ${plannerResult.targetFp.toLocaleString()} FP`,
        `Optimal Price: $${plannerResult.totalUsd.toFixed(2)} USD`,
        `FP Received: ${plannerResult.fpReceived.toLocaleString()} FP (${plannerResult.leftoverFp.toLocaleString()} leftover)`,
        `Packs: ${plannerResult.packs.map((p) => `${p.count} × ${p.pack.label} ($${p.subtotalUsd.toFixed(2)})`).join(' + ')}`,
      ];
    } else if (convertDirection === 'fp-to-usd') {
      lines = [
        `EA FC Points → USD (${modeLabel})`,
        `Target: ${fpToUsdResult.targetFp.toLocaleString()} FP`,
        `Cheapest Real Cost: $${fpToUsdResult.totalUsd.toFixed(2)} USD`,
        `Mix: ${fpToUsdResult.packs.map((p) => `${p.count} × ${p.pack.label}`).join(' + ')}`,
      ];
    } else {
      lines = [
        `USD → Maximum EA FC Points (${modeLabel})`,
        `Budget: $${usdToFpResult.budgetUsd.toFixed(2)} USD`,
        `Most FP Obtainable: ${usdToFpResult.maxFp.toLocaleString()} FP`,
        `Spent: $${usdToFpResult.spentUsd.toFixed(2)} USD ($${usdToFpResult.remainingUsd.toFixed(2)} remaining)`,
        `Mix: ${usdToFpResult.packs.map((p) => `${p.count} × ${p.pack.label}`).join(' + ')}`,
      ];
    }

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Interactive Card */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[11px] font-mono font-bold text-violet-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{FC_POINTS_DATASET_LABEL}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              FC Points Calculator &amp; Cheapest-Pack Planner
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
              Optimize any FC Points target across verified US store packs, compare the solver&apos;s
              cheapest pack mix against the single nearest one-click pack, or convert USD budgets to
              maximum obtainable FC Points.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('planner')}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'planner'
                  ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
              }`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Cheapest-Pack Planner</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('converter')}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'converter'
                  ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>FP ⇄ USD Converter</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset inputs"
              className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Price Mode Toggle */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>Pricing Tier</span>
            </span>
            <p className="text-xs text-[var(--muted)]">
              {priceMode === 'ea-play'
                ? 'EA Play mode runs strictly over the 7 packs with verified EA Play prices. The 18,500 FP pack ($149.99 list) has no verified EA Play price and is excluded — verify in-store if a 10% EA Play discount (~$134.99) applies.'
                : 'List price mode searches across all 8 verified US store FC Points packs (100 to 18,500 FP).'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPriceMode('list')}
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                priceMode === 'list'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              List Prices (8 Packs)
            </button>
            <button
              type="button"
              onClick={() => setPriceMode('ea-play')}
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                priceMode === 'ea-play'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              EA Play Prices (7 Packs)
            </button>
          </div>
        </div>

        {/* TAB 1: Cheapest-Pack Planner */}
        {activeTab === 'planner' ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-5 space-y-1.5">
                <label
                  htmlFor="eafc-fp-target"
                  className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
                >
                  Target FC Points Needed
                </label>
                <div className="relative">
                  <Coins className="w-4 h-4 text-violet-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="eafc-fp-target"
                    type="number"
                    min={0}
                    step={50}
                    value={targetFpInput}
                    onChange={(e) => setTargetFpInput(e.target.value)}
                    placeholder="e.g. 1000"
                    className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl pl-10 pr-4 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTargetFpInput(String(PREMIUM_SEASON_PASS_FP))}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    parsedTargetFp === PREMIUM_SEASON_PASS_FP
                      ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                      : 'bg-[var(--surface)] border-[var(--border)] text-violet-300 hover:border-violet-500/40'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Premium Season Pass (1,000 FP)</span>
                </button>
                {[300, 2800, 5900, 10000, 12000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTargetFpInput(String(preset))}
                    className={`px-3 py-2 rounded-xl border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                      parsedTargetFp === preset
                        ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                    }`}
                  >
                    {preset.toLocaleString()} FP
                  </button>
                ))}
              </div>
            </div>

            {/* Side-by-side Comparison: Optimal Mix vs Single Nearest Pack */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Optimal Solver Mix */}
              <div className="bg-emerald-500/5 border border-emerald-500/40 rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                      Cheapest Pack Combination (Optimal Mix)
                    </span>
                    <div className="text-3xl font-extrabold font-mono text-emerald-400 tabular-nums mt-1">
                      ${plannerResult.totalUsd.toFixed(2)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-violet-300 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-2.5">
                    <span className="text-[10px] text-[var(--muted)] uppercase block">
                      Points Received
                    </span>
                    <span className="text-sm font-mono font-bold text-[var(--text)] tabular-nums">
                      {plannerResult.fpReceived.toLocaleString()} FP
                    </span>
                  </div>
                  <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-2.5">
                    <span className="text-[10px] text-[var(--muted)] uppercase block">
                      Leftover
                    </span>
                    <span className="text-sm font-mono font-bold text-emerald-300 tabular-nums">
                      {plannerResult.leftoverFp.toLocaleString()} FP
                    </span>
                  </div>
                  <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-2.5">
                    <span className="text-[10px] text-[var(--muted)] uppercase block">
                      Total Packs
                    </span>
                    <span className="text-sm font-mono font-bold text-[var(--text)] tabular-nums">
                      {plannerResult.totalPackCount}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] block">
                    Exact Pack Breakdown
                  </span>
                  {plannerResult.packs.length > 0 ? (
                    <div className="space-y-1.5">
                      {plannerResult.packs.map((line) => (
                        <div
                          key={line.pack.id}
                          className="flex items-center justify-between text-xs bg-[var(--bg)] border border-[var(--border)] rounded-xl px-3 py-2 font-mono"
                        >
                          <span className="text-[var(--text)] font-bold">
                            {line.count} × {line.pack.label}
                          </span>
                          <span className="text-[var(--text-soft)] tabular-nums">
                            {line.subtotalFp.toLocaleString()} FP ·{' '}
                            <strong className="text-emerald-400">
                              ${line.subtotalUsd.toFixed(2)}
                            </strong>
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--muted)]">
                      Enter a positive FC Points target above 0.
                    </p>
                  )}
                </div>
              </div>

              {/* Single Nearest Pack (One-Click Option) */}
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400 block">
                    Single Nearest Pack (One-Click Option)
                  </span>
                  {plannerResult.singleNearestPack ? (
                    <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums mt-1">
                      ${plannerResult.singleNearestPack.priceUsd.toFixed(2)}
                    </div>
                  ) : (
                    <div className="text-lg font-bold text-[var(--muted)] mt-2">
                      No single pack covers {plannerResult.targetFp.toLocaleString()} FP
                    </div>
                  )}
                </div>

                {plannerResult.singleNearestPack ? (
                  <>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-2.5">
                        <span className="text-[10px] text-[var(--muted)] uppercase block">
                          Single Pack
                        </span>
                        <span className="text-sm font-mono font-bold text-[var(--text)] tabular-nums">
                          {plannerResult.singleNearestPack.pack.label}
                        </span>
                      </div>
                      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-2.5">
                        <span className="text-[10px] text-[var(--muted)] uppercase block">
                          Leftover
                        </span>
                        <span className="text-sm font-mono font-bold text-violet-300 tabular-nums">
                          {plannerResult.singleNearestPack.leftoverFp.toLocaleString()} FP
                        </span>
                      </div>
                      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-2.5">
                        <span className="text-[10px] text-[var(--muted)] uppercase block">
                          Mix Savings
                        </span>
                        <span className="text-sm font-mono font-bold text-emerald-400 tabular-nums">
                          $
                          {(
                            (plannerResult.singleNearestPack.priceCents -
                              plannerResult.totalCents) /
                            100
                          ).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-[var(--muted)] leading-relaxed">
                      {plannerResult.singleNearestPack.priceCents === plannerResult.totalCents &&
                      plannerResult.totalPackCount === 1
                        ? `The single ${plannerResult.singleNearestPack.pack.label} pack ($${plannerResult.singleNearestPack.priceUsd.toFixed(2)}) is already the lowest-cost option.`
                        : `Buying one ${plannerResult.singleNearestPack.pack.label} pack costs $${plannerResult.singleNearestPack.priceUsd.toFixed(2)} with ${plannerResult.singleNearestPack.leftoverFp.toLocaleString()} leftover FP, whereas the solver's mix saves $${((plannerResult.singleNearestPack.priceCents - plannerResult.totalCents) / 100).toFixed(2)}.`}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {priceMode === 'ea-play'
                      ? 'The largest single pack with a verified EA Play price is 12,000 FP ($89.99). Multiple packs are required for higher targets.'
                      : 'The largest single US store pack is 18,500 FP ($149.99). Multiple packs are required for higher targets.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: FP ⇄ USD Converter */
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setConvertDirection('fp-to-usd')}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  convertDirection === 'fp-to-usd'
                    ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
                }`}
              >
                FC Points → Cheapest USD Cost
              </button>
              <button
                type="button"
                onClick={() => setConvertDirection('usd-to-fp')}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  convertDirection === 'usd-to-fp'
                    ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
                }`}
              >
                USD Budget → Most FC Points
              </button>
            </div>

            {convertDirection === 'fp-to-usd' ? (
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="conv-fp-input"
                      className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
                    >
                      Enter FC Points
                    </label>
                    <input
                      id="conv-fp-input"
                      type="number"
                      min={0}
                      step={50}
                      value={convertFpInput}
                      onChange={(e) => setConvertFpInput(e.target.value)}
                      className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="bg-[var(--bg)] border border-emerald-500/35 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] uppercase font-bold text-emerald-400 block">
                        Cheapest Real Cost
                      </span>
                      <span className="text-2xl font-extrabold font-mono text-emerald-400 tabular-nums">
                        ${fpToUsdResult.totalUsd.toFixed(2)} USD
                      </span>
                      <span className="text-[11px] text-[var(--muted)] block font-mono">
                        {fpToUsdResult.fpReceived.toLocaleString()} FP (
                        {fpToUsdResult.leftoverFp.toLocaleString()} leftover)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-violet-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {fpToUsdResult.packs.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {fpToUsdResult.packs.map((line) => (
                      <span
                        key={line.pack.id}
                        className="px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
                      >
                        {line.count} × {line.pack.label} (${line.subtotalUsd.toFixed(2)})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="conv-usd-input"
                      className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
                    >
                      Enter USD Budget ($)
                    </label>
                    <input
                      id="conv-usd-input"
                      type="number"
                      min={0}
                      step={0.5}
                      value={convertUsdInput}
                      onChange={(e) => setConvertUsdInput(e.target.value)}
                      className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="bg-[var(--bg)] border border-emerald-500/35 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] uppercase font-bold text-emerald-400 block">
                        Most FC Points Budget Buys
                      </span>
                      <span className="text-2xl font-extrabold font-mono text-emerald-400 tabular-nums">
                        {usdToFpResult.maxFp.toLocaleString()} FP
                      </span>
                      <span className="text-[11px] text-[var(--muted)] block font-mono">
                        Spent ${usdToFpResult.spentUsd.toFixed(2)} · $
                        {usdToFpResult.remainingUsd.toFixed(2)} unused
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-violet-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {usdToFpResult.packs.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {usdToFpResult.packs.map((line) => (
                      <span
                        key={line.pack.id}
                        className="px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
                      >
                        {line.count} × {line.pack.label} (${line.subtotalUsd.toFixed(2)})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reference Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
              {FC_POINTS_DATASET_LABEL}
            </h3>
          </div>
          <span className="text-[11px] text-[var(--muted)] font-mono">
            Premium Season Pass = 1,000 FP
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)] uppercase tracking-wider text-[11px]">
                <th className="py-2.5 pr-4 font-bold">FC Points Pack</th>
                <th className="py-2.5 pr-4 font-bold">List Price (USD)</th>
                <th className="py-2.5 pr-4 font-bold">EA Play Price (USD)</th>
                <th className="py-2.5 font-bold">FP per $1 (List)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {FC_POINTS_PACKS_VERIFIED.map((pack) => {
                const isExcludedEaPlay = pack.eaPlayPriceUsd === null;
                return (
                  <tr key={pack.id} className="hover:bg-[var(--surface)]/40">
                    <td className="py-2.5 pr-4 font-mono font-bold text-[var(--text)]">
                      {pack.fp.toLocaleString()} FP
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[var(--text-soft)]">
                      ${pack.listPriceUsd.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">
                      {isExcludedEaPlay ? (
                        <span className="text-amber-300/90">
                          Unverified — verify in store (~$134.99 if 10% off)
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-semibold">
                          ${pack.eaPlayPriceUsd!.toFixed(2)}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 font-mono text-violet-300">
                      {(pack.fp / pack.listPriceUsd).toFixed(1)} FP/$
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
          <p>
            Why buying multiple 100 FP packs or combining larger packs can beat a single click: in
            US stores, 10 × 100 FP costs <strong className="text-[var(--text-soft)]">$9.90</strong>{' '}
            ($8.90 with EA Play) for exactly 1,000 FP (Premium Season Pass), beating the 1,050 FP
            pack at $9.99 ($8.99 EA Play). Similarly, reaching 10,000 FP with 5,900 + 2,800 + 13 ×
            100 FP costs <strong className="text-[var(--text-soft)]">$87.85</strong> instead of
            buying the $99.99 12,000 FP pack.
          </p>
        </div>
      </div>
    </div>
  );
}
