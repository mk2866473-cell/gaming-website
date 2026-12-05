/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Coins,
  Copy,
  Info,
  Plus,
  RotateCcw,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  NightMarketOfferInput,
  VALORANT_NIGHT_MARKET_RULES,
  VALORANT_VP_PACKS,
  VALORANT_VP_PRESETS,
  VALORANT_VP_REFERENCE_NOTES,
  ValorantCurrency,
  calculateNightMarketOffers,
  formatValorantMoney,
  solveValorantCurrencyToVp,
  solveValorantVpToCurrency,
} from '../../data/valorantVpData';

type ConverterMode = 'vp_to_currency' | 'currency_to_vp';

const DEFAULT_NIGHT_MARKET_OFFERS: NightMarketOfferInput[] = [
  { id: 'slot-1', label: 'Slot 1 (Premium)', storeVp: 1775, discountPct: 30, selected: true },
  { id: 'slot-2', label: 'Slot 2 (Select)', storeVp: 875, discountPct: 10, selected: true },
];

const QUICK_USD_BUDGETS = [4.99, 9.99, 19.99, 20.0, 34.99, 49.99, 99.99];
const QUICK_EUR_BUDGETS = [5, 10, 20, 35, 50, 100];

export default function ValorantVpConverter() {
  const [currency, setCurrency] = useState<ValorantCurrency>('usd');
  const [mode, setMode] = useState<ConverterMode>('vp_to_currency');
  const [vpInput, setVpInput] = useState<string>('1775');
  const [budgetInput, setBudgetInput] = useState<string>('20.00');
  const [offers, setOffers] = useState<NightMarketOfferInput[]>(DEFAULT_NIGHT_MARKET_OFFERS);
  const [copied, setCopied] = useState<boolean>(false);

  const currencyLabel = currency === 'usd' ? 'USD ($)' : 'EUR (€)';

  const parsedVp = useMemo(() => {
    const val = parseInt(vpInput, 10);
    if (!Number.isFinite(val) || val < 1) return 1775;
    return Math.min(500000, val);
  }, [vpInput]);

  const parsedBudget = useMemo(() => {
    const val = parseFloat(budgetInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(50000, val);
  }, [budgetInput]);

  const vpToCurrencyPlan = useMemo(
    () => solveValorantVpToCurrency(parsedVp, currency),
    [parsedVp, currency]
  );

  const currencyToVpPlan = useMemo(
    () => solveValorantCurrencyToVp(parsedBudget, currency),
    [parsedBudget, currency]
  );

  const nightMarketSummary = useMemo(
    () => calculateNightMarketOffers(offers),
    [offers]
  );

  const handleCurrencySwitch = (next: ValorantCurrency) => {
    setCurrency(next);
    if (next === 'usd' && budgetInput === '20') {
      setBudgetInput('20.00');
    } else if (next === 'eur' && budgetInput === '20.00') {
      setBudgetInput('20');
    }
  };

  const handleSelectPreset = (vp: number) => {
    setMode('vp_to_currency');
    setVpInput(String(vp));
  };

  const handleApplyNightMarketTotal = () => {
    if (nightMarketSummary.totalPayVp <= 0) return;
    setMode('vp_to_currency');
    setVpInput(String(nightMarketSummary.totalPayVp));
  };

  const handleAddOffer = () => {
    if (offers.length >= 6) return;
    const nextNum = offers.length + 1;
    setOffers((prev) => [
      ...prev,
      {
        id: `slot-${Date.now()}-${nextNum}`,
        label: `Slot ${nextNum}`,
        storeVp: 1275,
        discountPct: 25,
        selected: true,
      },
    ]);
  };

  const handleUpdateOffer = (
    id: string,
    patch: Partial<Omit<NightMarketOfferInput, 'id'>>
  ) => {
    setOffers((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleRemoveOffer = (id: string) => {
    setOffers((prev) => (prev.length <= 1 ? prev : prev.filter((item) => item.id !== id)));
  };

  const handleReset = () => {
    setCurrency('usd');
    setMode('vp_to_currency');
    setVpInput('1775');
    setBudgetInput('20.00');
    setOffers(DEFAULT_NIGHT_MARKET_OFFERS);
  };

  const handleCopy = async () => {
    const unitSymbol = currency === 'usd' ? '$' : '€';
    const lines: string[] = [];

    if (mode === 'vp_to_currency') {
      lines.push(
        `Valorant VP → ${currency.toUpperCase()} (${vpToCurrencyPlan.targetVp.toLocaleString()} VP Goal)`
      );
      lines.push(
        `Cheapest Pack Total: ${formatValorantMoney(vpToCurrencyPlan.totalCurrency, currency)}`
      );
      lines.push(
        `Pack Combo: ${vpToCurrencyPlan.formulaSummary} (${vpToCurrencyPlan.totalVpReceived.toLocaleString()} VP received, ${vpToCurrencyPlan.leftoverVp.toLocaleString()} VP leftover)`
      );
      lines.push(
        `Effective Rate: ${vpToCurrencyPlan.effectiveVpPerUnit.toFixed(2)} VP/${unitSymbol}`
      );
    } else {
      lines.push(
        `Valorant ${currency.toUpperCase()} → VP (${formatValorantMoney(parsedBudget, currency)} Budget)`
      );
      lines.push(
        `Max Purchasable VP: ${currencyToVpPlan.totalVpReceived.toLocaleString()} VP`
      );
      lines.push(
        `Pack Combo: ${currencyToVpPlan.formulaSummary} (Spent ${formatValorantMoney(currencyToVpPlan.totalSpentCurrency, currency)}, Unspent ${formatValorantMoney(currencyToVpPlan.unspentBudgetCurrency, currency)})`
      );
      lines.push(
        `Effective Rate: ${currencyToVpPlan.effectiveVpPerUnit.toFixed(2)} VP/${unitSymbol}`
      );
    }

    if (nightMarketSummary.totalPayVp > 0) {
      lines.push(
        `Night Market (${nightMarketSummary.selectedCount} selected): ${nightMarketSummary.totalPayVp.toLocaleString()} VP pay vs ${nightMarketSummary.totalStoreVp.toLocaleString()} VP store (Saved ${nightMarketSummary.totalSavedVp.toLocaleString()} VP)`
      );
    }
    lines.push(VALORANT_VP_REFERENCE_NOTES.referencePriceNotice);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const quickBudgets = currency === 'usd' ? QUICK_USD_BUDGETS : QUICK_EUR_BUDGETS;
  const activeBreakdown =
    mode === 'vp_to_currency'
      ? vpToCurrencyPlan.breakdown
      : currencyToVpPlan.breakdown;

  return (
    <div className="space-y-6">
      {/* Header & Utility Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Coins className="w-4 h-4 shrink-0" />
            <span>Reference Prices · Checked 1 Dec 2026 · US USD &amp; EUR Mirror</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant VP ↔ {currencyLabel} Converter &amp; Cheapest Pack Solver
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Result</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Mode & Currency Switchers */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-soft)] mr-1">
            Mode
          </span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setMode('vp_to_currency')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'vp_to_currency'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>VP → {currency.toUpperCase()} (Cheapest Combo)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('currency_to_vp')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'currency_to_vp'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{currency.toUpperCase()} → VP (Max Yield)</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-soft)]">
            Store Currency
          </span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => handleCurrencySwitch('usd')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currency === 'usd'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              US USD ($)
            </button>
            <button
              type="button"
              onClick={() => handleCurrencySwitch('eur')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currency === 'eur'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              EUR (€ Mirror)
            </button>
          </div>
        </div>
      </div>

      {/* Input & Presets */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        {mode === 'vp_to_currency' ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="valorant-vp-input"
                className="text-xs font-semibold text-[var(--text)]"
              >
                Target Valorant Points (VP) Goal
              </label>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                Solves lowest {currency.toUpperCase()} spend · tie-breaks on min leftover VP
              </span>
            </div>
            <input
              id="valorant-vp-input"
              type="number"
              min={1}
              max={500000}
              step={1}
              value={vpInput}
              onChange={(e) => setVpInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Skin Edition, Bundle &amp; Battle Pass Presets</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VALORANT_VP_PRESETS.map((preset) => {
                  const isActive = parsedVp === preset.vp;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.vp)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        isActive
                          ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary-light)]'
                      }`}
                    >
                      {preset.label}: {preset.vp.toLocaleString()} VP
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="valorant-budget-input"
                className="text-xs font-semibold text-[var(--text)]"
              >
                {currency === 'usd' ? 'USD Budget ($)' : 'EUR Budget (€)'}
              </label>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                Maximizes total VP within budget (min pack{' '}
                {currency === 'usd' ? '$4.99' : '€5'})
              </span>
            </div>
            <input
              id="valorant-budget-input"
              type="number"
              min={0}
              max={50000}
              step={currency === 'usd' ? '0.01' : '1'}
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[var(--muted)] mr-1">
                Quick Budgets:
              </span>
              {quickBudgets.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() =>
                    setBudgetInput(currency === 'usd' ? amt.toFixed(2) : String(amt))
                  }
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    Math.abs(parsedBudget - amt) < 0.001
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {formatValorantMoney(amt, currency)}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Primary KPI Grid */}
      {mode === 'vp_to_currency' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
            <div className="text-xs font-semibold text-[var(--primary-light)]">
              Cheapest {currency.toUpperCase()} Total
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
              {formatValorantMoney(vpToCurrencyPlan.totalCurrency, currency)}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              {vpToCurrencyPlan.totalPacks} pack
              {vpToCurrencyPlan.totalPacks === 1 ? '' : 's'} ·{' '}
              {vpToCurrencyPlan.totalVpReceived.toLocaleString()} VP received
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Pack Combination
            </div>
            <div className="text-sm sm:text-base font-bold font-mono text-[var(--text)] tabular-nums">
              {vpToCurrencyPlan.formulaSummary}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              Goal: {vpToCurrencyPlan.targetVp.toLocaleString()} VP
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Leftover VP
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              +{vpToCurrencyPlan.leftoverVp.toLocaleString()} VP
            </div>
            <div className="text-xs text-[var(--muted)]">
              {vpToCurrencyPlan.leftoverVp === 0
                ? 'Exact match with zero waste'
                : 'Remaining VP after purchase'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Effective Rate
            </div>
            <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
              {vpToCurrencyPlan.effectiveVpPerUnit.toFixed(1)} VP/
              {currency === 'usd' ? '$' : '€'}
            </div>
            <div className="text-xs text-[var(--muted)]">
              Combo yield efficiency
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
            <div className="text-xs font-semibold text-[var(--primary-light)]">
              Max VP Purchasable
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
              {currencyToVpPlan.totalVpReceived.toLocaleString()} VP
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              Within {formatValorantMoney(parsedBudget, currency)} budget
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Pack Combination
            </div>
            <div className="text-sm sm:text-base font-bold font-mono text-[var(--text)] tabular-nums">
              {currencyToVpPlan.formulaSummary}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              {currencyToVpPlan.totalPacks} pack
              {currencyToVpPlan.totalPacks === 1 ? '' : 's'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Total Spent / Unspent
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              {formatValorantMoney(currencyToVpPlan.totalSpentCurrency, currency)}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              Unspent cash:{' '}
              {formatValorantMoney(currencyToVpPlan.unspentBudgetCurrency, currency)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Effective Rate
            </div>
            <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
              {currencyToVpPlan.effectiveVpPerUnit.toFixed(1)} VP/
              {currency === 'usd' ? '$' : '€'}
            </div>
            <div className="text-xs text-[var(--muted)]">
              Actual VP per {currency.toUpperCase()} spent
            </div>
          </div>
        </div>
      )}

      {/* Selected Pack Breakdown Table */}
      {activeBreakdown.length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Selected VP Pack Breakdown
            </h3>
            <span className="text-xs text-[var(--muted)] font-mono">
              Exact {currency === 'usd' ? 'US store' : 'EUR mirror'} packs combined
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2.5 px-4 font-semibold">VP Pack Tier</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Qty</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Subtotal VP</th>
                  <th className="py-2.5 px-4 font-semibold text-right">
                    Subtotal {currency.toUpperCase()}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {activeBreakdown.map((item) => {
                  const packUnitPrice =
                    currency === 'usd' ? item.pack.priceUsd : item.pack.priceEur;
                  const rateLabel =
                    currency === 'usd'
                      ? item.pack.vpPerDollarLabel
                      : item.pack.vpPerEurLabel;
                  return (
                    <tr key={item.pack.id} className="text-[var(--text)]">
                      <td className="py-2.5 px-4 font-mono tabular-nums">
                        {formatValorantMoney(packUnitPrice, currency)} →{' '}
                        {item.pack.totalVp.toLocaleString()} VP ({rateLabel})
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums">
                        {item.count}×
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                        {item.subtotalVp.toLocaleString()} VP
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums">
                        {formatValorantMoney(item.subtotalCurrency, currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* §16 Night Market Offer Calculator */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Tag className="w-4 h-4 text-[var(--accent)]" />
              <span>Night Market Discount Calculator (§16 · Up to 6 Offers)</span>
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Enter your store VP price and 10–49% discount per offer to see rounded VP totals and
              combined savings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAddOffer}
              disabled={offers.length >= 6}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                offers.length >= 6
                  ? 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] cursor-not-allowed opacity-60'
                  : 'bg-[var(--surface-raised)] hover:bg-[var(--border)] border-[var(--border)] text-[var(--text)] cursor-pointer'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Offer ({offers.length}/6)</span>
            </button>

            <button
              type="button"
              onClick={handleApplyNightMarketTotal}
              disabled={nightMarketSummary.totalPayVp <= 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--primary)] hover:opacity-90 text-white text-xs font-bold transition-opacity cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>
                Price {nightMarketSummary.totalPayVp.toLocaleString()} VP in Converter
              </span>
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Night Market Rows */}
          <div className="space-y-2.5">
            {nightMarketSummary.offers.map((offer, idx) => (
              <div
                key={offer.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]"
              >
                <div className="md:col-span-4 flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Include offer ${idx + 1} in Night Market total`}
                    checked={offer.selected}
                    onChange={(e) =>
                      handleUpdateOffer(offer.id, { selected: e.target.checked })
                    }
                    className="w-4 h-4 accent-[var(--primary)] cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    aria-label={`Offer ${idx + 1} label`}
                    value={offer.label}
                    maxLength={40}
                    onChange={(e) =>
                      handleUpdateOffer(offer.id, { label: e.target.value })
                    }
                    placeholder={`Offer ${idx + 1}`}
                    className="w-full px-2.5 py-1.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>

                <div className="md:col-span-3 flex items-center gap-1.5">
                  <label
                    htmlFor={`nm-vp-${offer.id}`}
                    className="text-[11px] text-[var(--muted)] whitespace-nowrap shrink-0"
                  >
                    Store VP
                  </label>
                  <input
                    id={`nm-vp-${offer.id}`}
                    type="number"
                    min={0}
                    max={10000}
                    step={25}
                    value={offer.storeVp}
                    onChange={(e) =>
                      handleUpdateOffer(offer.id, {
                        storeVp: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>

                <div className="md:col-span-2 flex items-center gap-1.5">
                  <label
                    htmlFor={`nm-pct-${offer.id}`}
                    className="text-[11px] text-[var(--muted)] whitespace-nowrap shrink-0"
                  >
                    Off %
                  </label>
                  <input
                    id={`nm-pct-${offer.id}`}
                    type="number"
                    min={10}
                    max={49}
                    step={1}
                    value={offer.discountPct}
                    onChange={(e) =>
                      handleUpdateOffer(offer.id, {
                        discountPct: parseInt(e.target.value, 10) || 10,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>

                <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-3">
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-xs font-bold text-[var(--accent)]">
                      {offer.discountedVp.toLocaleString()} VP
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      Save {offer.savedVp.toLocaleString()} VP
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove offer ${idx + 1}`}
                    onClick={() => handleRemoveOffer(offer.id)}
                    disabled={offers.length <= 1}
                    className="p-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-rose-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Night Market Totals Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] space-y-0.5">
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                Total Night Market Cost ({nightMarketSummary.selectedCount} Selected)
              </div>
              <div className="text-xl font-black font-mono text-[var(--text)] tabular-nums">
                {nightMarketSummary.totalPayVp.toLocaleString()} VP
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] space-y-0.5">
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                Total VP Saved vs Store Price
              </div>
              <div className="text-xl font-black font-mono text-emerald-400 tabular-nums">
                +{nightMarketSummary.totalSavedVp.toLocaleString()} VP
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] space-y-0.5">
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                Store Total &amp; Blended Discount
              </div>
              <div className="text-xl font-bold font-mono text-[var(--accent)] tabular-nums">
                {nightMarketSummary.totalStoreVp.toLocaleString()} VP ·{' '}
                {nightMarketSummary.effectiveDiscountPct.toFixed(1)}% off
              </div>
            </div>
          </div>

          {/* §16 Labelled Reference Rules (No Dates / No Countdown) */}
          <div className="pt-3 border-t border-[var(--border)] space-y-2">
            <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>Night Market Eligibility &amp; Mechanics Reference (§16)</span>
            </div>
            <ul className="space-y-1 text-xs text-[var(--muted)] leading-relaxed list-disc pl-5">
              {VALORANT_NIGHT_MARKET_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* §1 Reference Pack Table & Tier Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* VP Pack Reference Table */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Valorant VP Pack Table (§1 Reference)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Reference prices, checked 1 Dec 2026 (US USD &amp; EUR mirror for same VP tiers)
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2 px-4 font-semibold">US USD</th>
                  <th className="py-2 px-4 font-semibold">EUR Mirror</th>
                  <th className="py-2 px-4 font-semibold text-right">Base + Bonus = Total VP</th>
                  <th className="py-2 px-4 font-semibold text-right">USD Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {VALORANT_VP_PACKS.map((p) => (
                  <tr key={p.id} className="text-[var(--text)] hover:bg-[var(--surface)]/50">
                    <td className="py-2 px-4 font-mono tabular-nums">
                      ${p.priceUsd.toFixed(2)}
                    </td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      €{p.priceEur}
                    </td>
                    <td className="py-2 px-4 text-right font-mono tabular-nums">
                      <span className="text-[var(--muted)]">
                        {p.baseVp.toLocaleString()} + {p.bonusVp.toLocaleString()} ={' '}
                      </span>
                      <span className="font-bold text-[var(--accent)]">
                        {p.totalVp.toLocaleString()} VP
                      </span>
                    </td>
                    <td className="py-2 px-4 text-right font-mono text-[var(--text-soft)] tabular-nums">
                      {p.vpPerDollarLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Skin Tiers & Bundle Reference */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Skin Editions, Bundles &amp; Battle Pass Reference (§1)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              {VALORANT_VP_REFERENCE_NOTES.bundleNotice}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {VALORANT_VP_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.vp)}
                className="p-2.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-left transition-colors cursor-pointer"
              >
                <div className="font-mono text-sm font-bold text-[var(--text)] tabular-nums">
                  {preset.vp.toLocaleString()} VP
                </div>
                <div className="text-[11px] text-[var(--muted)] truncate">
                  {preset.label}
                </div>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              {VALORANT_VP_REFERENCE_NOTES.referencePriceNotice} Clicking any preset above loads
              its exact VP goal into the minimum-cost solver.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
