/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Coins,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  PUBG_UC_ECONOMY_NOTES,
  PUBG_UC_GOAL_PRESETS,
  PubgUcLadderId,
  PubgUcPack,
  formatCurrencyAmount,
  formatUcRate,
  getCostPerUc,
  getDefaultPacksForLadder,
  optimizeUcPacks,
} from '../../data/pubgMobileUcData';

type ConversionDirection = 'uc_to_currency' | 'currency_to_uc';

export default function PubgMobileUcConverter() {
  const [ladder, setLadder] = useState<PubgUcLadderId>('global_usd');
  const [usdPacks, setUsdPacks] = useState<PubgUcPack[]>(() =>
    getDefaultPacksForLadder('global_usd')
  );
  const [inrPacks, setInrPacks] = useState<PubgUcPack[]>(() =>
    getDefaultPacksForLadder('bgmi_inr')
  );

  const [direction, setDirection] = useState<ConversionDirection>('uc_to_currency');
  const [ucAmountInput, setUcAmountInput] = useState<string>('660');
  const [currencyInput, setCurrencyInput] = useState<string>('9.99');
  const [benchmarkPackIdx, setBenchmarkPackIdx] = useState<number>(2); // Default 660 UC tier

  const activePacks = ladder === 'global_usd' ? usdPacks : inrPacks;
  const setActivePacks = ladder === 'global_usd' ? setUsdPacks : setInrPacks;

  const handleSwitchLadder = (nextLadder: PubgUcLadderId) => {
    setLadder(nextLadder);
    if (nextLadder === 'global_usd') {
      setCurrencyInput('9.99');
    } else {
      setCurrencyInput('750');
    }
  };

  const handleUpdatePackField = (
    packId: string,
    field: 'baseUc' | 'bonusUc' | 'price',
    rawVal: string
  ) => {
    const parsed = parseFloat(rawVal);
    if (!Number.isFinite(parsed) || parsed < 0) return;

    setActivePacks((prev) =>
      prev.map((pack) => {
        if (pack.id !== packId) return pack;
        const nextBase = field === 'baseUc' ? Math.round(parsed) : pack.baseUc;
        const nextBonus = field === 'bonusUc' ? Math.round(parsed) : pack.bonusUc;
        const nextPrice =
          field === 'price' ? Math.round(parsed * 100) / 100 : pack.price;
        return {
          ...pack,
          baseUc: Math.max(0, nextBase),
          bonusUc: Math.max(0, nextBonus),
          totalUc: Math.max(1, nextBase + nextBonus),
          price: Math.max(0.01, nextPrice),
        };
      })
    );
  };

  const handleResetActiveLadder = () => {
    setActivePacks(getDefaultPacksForLadder(ladder));
    setBenchmarkPackIdx(2);
    if (ladder === 'global_usd') {
      setUcAmountInput('660');
      setCurrencyInput('9.99');
    } else {
      setUcAmountInput('660');
      setCurrencyInput('750');
    }
  };

  const selectedBenchmarkPack =
    activePacks[Math.min(benchmarkPackIdx, activePacks.length - 1)] ?? activePacks[0];

  const benchmarkRate = useMemo(() => {
    return getCostPerUc(selectedBenchmarkPack.price, selectedBenchmarkPack.totalUc);
  }, [selectedBenchmarkPack]);

  const parsedUcInput = useMemo(() => {
    const val = parseFloat(ucAmountInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(1000000, val);
  }, [ucAmountInput]);

  const parsedCurrencyInput = useMemo(() => {
    const val = parseFloat(currencyInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(10000000, val);
  }, [currencyInput]);

  const exactBundleForUc = useMemo(() => {
    if (direction !== 'uc_to_currency' || parsedUcInput <= 0) return null;
    return optimizeUcPacks(parsedUcInput, activePacks, ladder);
  }, [direction, parsedUcInput, activePacks, ladder]);

  const currencyLabel = ladder === 'global_usd' ? 'USD ($)' : 'INR (₹)';
  const perUcUnitLabel = ladder === 'global_usd' ? '$ per UC' : '₹ per UC';

  const convertedOutput = useMemo(() => {
    if (direction === 'uc_to_currency') {
      const linearCost = parsedUcInput * benchmarkRate;
      return {
        primaryLabel: `At ${selectedBenchmarkPack.totalUc.toLocaleString()} UC Tier Rate`,
        primaryValue: formatCurrencyAmount(linearCost, ladder),
        rateText: `${formatUcRate(benchmarkRate, ladder)} per UC`,
      };
    }

    const ucEquivalent = benchmarkRate > 0 ? parsedCurrencyInput / benchmarkRate : 0;
    return {
      primaryLabel: `Estimated UC at ${selectedBenchmarkPack.totalUc.toLocaleString()} UC Tier Rate`,
      primaryValue: `${Math.floor(ucEquivalent).toLocaleString()} UC`,
      exactDecimal: `${ucEquivalent.toFixed(1)} UC exact`,
      rateText: `${formatUcRate(benchmarkRate, ladder)} per UC`,
    };
  }, [
    direction,
    parsedUcInput,
    parsedCurrencyInput,
    benchmarkRate,
    selectedBenchmarkPack,
    ladder,
  ]);

  return (
    <div className="space-y-6">
      {/* Header & Currency Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Coins className="w-4 h-4" />
            <span>Editable Store Ladders · Total UC = Base + Bonus · $ / ₹ per UC</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            PUBG Mobile (USD) &amp; BGMI (INR) UC Converter
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
            <button
              type="button"
              onClick={() => handleSwitchLadder('global_usd')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                ladder === 'global_usd'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Global USD ($)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLadder('bgmi_inr')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                ladder === 'bgmi_inr'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              BGMI India (₹)
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetActiveLadder}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset {ladder === 'global_usd' ? 'USD' : 'INR'} Ladder</span>
          </button>
        </div>
      </div>

      {/* Converter Panel + Live Result */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Inputs */}
        <div className="lg:col-span-7 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 p-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
              <button
                type="button"
                onClick={() => setDirection('uc_to_currency')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  direction === 'uc_to_currency'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                UC → {currencyLabel}
              </button>
              <button
                type="button"
                onClick={() => setDirection('currency_to_uc')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  direction === 'currency_to_uc'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                {currencyLabel} → UC
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setDirection((d) =>
                  d === 'uc_to_currency' ? 'currency_to_uc' : 'uc_to_currency'
                )
              }
              aria-label="Swap conversion direction"
              className="p-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {direction === 'uc_to_currency' ? (
            <div className="space-y-3">
              <label
                htmlFor="uc-conv-amount"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
              >
                UC Amount to Price
              </label>
              <input
                id="uc-conv-amount"
                type="number"
                min={1}
                step={10}
                value={ucAmountInput}
                onChange={(e) => setUcAmountInput(e.target.value)}
                className="field w-full px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {PUBG_UC_GOAL_PRESETS.map((goal) => (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setUcAmountInput(String(goal.uc))}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                      Math.round(parsedUcInput) === goal.uc
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)] hover:text-white'
                    }`}
                  >
                    {goal.label} ({goal.uc})
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <label
                htmlFor="uc-conv-currency"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
              >
                Budget in {currencyLabel}
              </label>
              <input
                id="uc-conv-currency"
                type="number"
                min={0.01}
                step={ladder === 'global_usd' ? 1 : 50}
                value={currencyInput}
                onChange={(e) => setCurrencyInput(e.target.value)}
                className="field w-full px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {activePacks.map((pack, idx) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => {
                      setCurrencyInput(String(pack.price));
                      setBenchmarkPackIdx(idx);
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)] hover:text-white cursor-pointer"
                  >
                    {formatCurrencyAmount(pack.price, ladder)} ({pack.totalUc.toLocaleString()} UC)
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Reference Pack Tier Selector */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[var(--text-soft)]">
                Benchmark Pack Rate Tier
              </span>
              <span className="font-mono text-[var(--accent)] tabular-nums">
                {formatUcRate(benchmarkRate, ladder)} per UC
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {activePacks.map((pack, idx) => (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setBenchmarkPackIdx(idx)}
                  className={`py-2 px-1.5 rounded-lg text-center border transition-colors cursor-pointer ${
                    benchmarkPackIdx === idx
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  <div className="text-xs font-mono font-bold tabular-nums">
                    {pack.totalUc.toLocaleString()}
                  </div>
                  <div className="text-[10px] font-mono opacity-85 tabular-nums">
                    {formatCurrencyAmount(pack.price, ladder)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Output Summary */}
        <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              {convertedOutput.primaryLabel}
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-mono text-[var(--accent)] tabular-nums">
              {convertedOutput.primaryValue}
            </div>
            <div className="text-xs font-mono text-[var(--text-soft)] tabular-nums">
              Unit Rate: {convertedOutput.rateText} ({selectedBenchmarkPack.baseUc.toLocaleString()} base +{' '}
              {selectedBenchmarkPack.bonusUc.toLocaleString()} bonus ={' '}
              {selectedBenchmarkPack.totalUc.toLocaleString()} UC)
              {direction === 'currency_to_uc' && 'exactDecimal' in convertedOutput && (
                <> · {convertedOutput.exactDecimal}</>
              )}
            </div>
          </div>

          {exactBundleForUc && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1.5 text-xs">
              <div className="font-bold text-[var(--text)]">
                Cheapest Official Pack Bundle (≥ {Math.round(parsedUcInput).toLocaleString()} UC)
              </div>
              <div className="font-mono font-bold text-sm text-[var(--primary-light)] tabular-nums">
                {formatCurrencyAmount(exactBundleForUc.totalCost, ladder)} for{' '}
                {exactBundleForUc.totalUcReceived.toLocaleString()} UC (
                {formatUcRate(exactBundleForUc.effectiveCostPerUc, ladder)} per UC)
              </div>
              <div className="text-[11px] text-[var(--muted)] font-mono">
                {exactBundleForUc.breakdown
                  .map(
                    (b) =>
                      `${b.count}× ${b.pack.totalUc.toLocaleString()} UC (${formatCurrencyAmount(
                        b.pack.price,
                        ladder
                      )})`
                  )
                  .join(' + ')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Editable Pack Ladder Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              {ladder === 'global_usd'
                ? '7a. Global USD Packs (Official Store Ladder — Editable Reference Prices)'
                : '7b. BGMI India Packs (Official Top-Up Channel Ladder — Editable Reference Prices)'}
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Edit any pack’s Base UC, Bonus UC, or Price ({ladder === 'global_usd' ? 'USD' : 'INR'}) to update {perUcUnitLabel} and conversions live.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[var(--accent)]">
            {perUcUnitLabel} computed on Total UC
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm font-mono tabular-nums">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[11px] uppercase tracking-wider text-[var(--muted)]">
                <th className="py-3 px-4 font-sans">Tier</th>
                <th className="py-3 px-3 text-right">Base UC</th>
                <th className="py-3 px-3 text-right">Bonus UC</th>
                <th className="py-3 px-3 text-right">Total UC</th>
                <th className="py-3 px-3 text-right">
                  Price ({ladder === 'global_usd' ? '$' : '₹'})
                </th>
                <th className="py-3 px-4 text-right">{perUcUnitLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {activePacks.map((pack, idx) => {
                const rate = getCostPerUc(pack.price, pack.totalUc);
                const isSelected = benchmarkPackIdx === idx;
                return (
                  <tr
                    key={pack.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-[rgba(34,211,238,0.06)]' : 'hover:bg-[var(--surface)]/50'
                    }`}
                  >
                    <td className="py-3 px-4 font-sans">
                      <button
                        type="button"
                        onClick={() => setBenchmarkPackIdx(idx)}
                        className={`text-xs font-semibold cursor-pointer ${
                          isSelected
                            ? 'text-[var(--accent)] underline'
                            : 'text-[var(--text)] hover:text-[var(--primary-light)]'
                        }`}
                      >
                        {pack.totalUc.toLocaleString()} UC Pack
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <label className="sr-only" htmlFor={`${pack.id}-base`}>
                        Base UC
                      </label>
                      <input
                        id={`${pack.id}-base`}
                        type="number"
                        min={1}
                        value={pack.baseUc}
                        onChange={(e) =>
                          handleUpdatePackField(pack.id, 'baseUc', e.target.value)
                        }
                        className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right text-xs text-[var(--text)]"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <label className="sr-only" htmlFor={`${pack.id}-bonus`}>
                        Bonus UC
                      </label>
                      <input
                        id={`${pack.id}-bonus`}
                        type="number"
                        min={0}
                        value={pack.bonusUc}
                        onChange={(e) =>
                          handleUpdatePackField(pack.id, 'bonusUc', e.target.value)
                        }
                        className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right text-xs text-[var(--text-soft)]"
                      />
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-[var(--text)]">
                      {pack.totalUc.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <label className="sr-only" htmlFor={`${pack.id}-price`}>
                        Pack Price
                      </label>
                      <input
                        id={`${pack.id}-price`}
                        type="number"
                        min={0.01}
                        step={ladder === 'global_usd' ? 0.01 : 1}
                        value={pack.price}
                        onChange={(e) =>
                          handleUpdatePackField(pack.id, 'price', e.target.value)
                        }
                        className="w-24 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right text-xs font-bold text-[var(--accent)]"
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[var(--primary-light)]">
                      {formatUcRate(rate, ladder)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Regional & Account Separation Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <div className="font-bold text-[var(--text)]">
              Regional Variants &amp; In-App INR Pricing Note
            </div>
            <ul className="space-y-1 text-[var(--text-soft)] leading-relaxed list-disc pl-4">
              <li>{PUBG_UC_ECONOMY_NOTES.globalRegionalVariant}</li>
              <li>{PUBG_UC_ECONOMY_NOTES.globalExcludedTier}</li>
              <li>{PUBG_UC_ECONOMY_NOTES.bgmiInAppListingNote}</li>
            </ul>
          </div>
        </div>

        <div className="bg-amber-950/20 border border-amber-500/35 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <div className="font-bold text-amber-300">
              BGMI vs. Global PUBG Mobile UC Separation
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {PUBG_UC_ECONOMY_NOTES.nonTransferableNote} Switch between the Global USD ($) and
              BGMI India (₹) tabs above rather than applying foreign-exchange multipliers across
              separate account ecosystems.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
