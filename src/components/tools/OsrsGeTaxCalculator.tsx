/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  OSRS_GE_EXEMPT_ITEMS,
  OSRS_GE_TAX_CAP_GP,
  OSRS_GE_TAX_CAP_PRICE_GP,
  calculateOsrsGeTax
} from '../../data/osrsPrompt5Data';

export default function OsrsGeTaxCalculator() {
  const [sellPriceRaw, setSellPriceRaw] = useState<string>('10000000');
  const [quantityRaw, setQuantityRaw] = useState<string>('1');
  const [buyPriceRaw, setBuyPriceRaw] = useState<string>('');
  const [isExempt, setIsExempt] = useState<boolean>(false);
  const [legacyOnePercent, setLegacyOnePercent] = useState<boolean>(false);

  const parsedSell = sellPriceRaw.trim() === '' ? 0 : Number(sellPriceRaw);
  const parsedQty = quantityRaw.trim() === '' ? 1 : Number(quantityRaw);
  const parsedBuy = buyPriceRaw.trim() === '' ? null : Number(buyPriceRaw);

  const result = useMemo(
    () =>
      calculateOsrsGeTax({
        sellPrice: Number.isFinite(parsedSell) && parsedSell >= 0 ? parsedSell : 0,
        quantity: Number.isFinite(parsedQty) && parsedQty >= 1 ? parsedQty : 1,
        isExempt,
        legacyOnePercentOffer: legacyOnePercent,
        buyPrice:
          parsedBuy !== null && Number.isFinite(parsedBuy) && parsedBuy >= 0
            ? parsedBuy
            : null
      }),
    [parsedSell, parsedQty, isExempt, legacyOnePercent, parsedBuy]
  );

  const handleReset = () => {
    setSellPriceRaw('10000000');
    setQuantityRaw('1');
    setBuyPriceRaw('');
    setIsExempt(false);
    setLegacyOnePercent(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Grand Exchange Tax &amp; Flip Margin Calculator (2% Rate)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Computes seller-paid 2% Grand Exchange convenience tax (updated 29 May 2025),
            5,000,000 gp per-item cap, per-item floor rounding, and optional user-entered
            flip margin/ROI (no hardcoded GE prices).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setSellPriceRaw('10000000');
              setQuantityRaw('1');
              setIsExempt(false);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            10M Check
          </button>
          <button
            type="button"
            onClick={() => {
              setSellPriceRaw('300000000');
              setQuantityRaw('1');
              setIsExempt(false);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            300M Cap
          </button>
          <button
            type="button"
            onClick={() => {
              setSellPriceRaw('99');
              setQuantityRaw('1');
              setIsExempt(false);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            99 gp Check
          </button>
          <button
            type="button"
            onClick={() => {
              setSellPriceRaw('49');
              setQuantityRaw('1');
              setIsExempt(false);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            49 gp (&lt;50)
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer inline-flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Formula & <50 gp Caution */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 text-xs text-[var(--text-soft)]">
        <div className="font-semibold text-[var(--text)]">
          Verified Grand Exchange Tax Formula (29 May 2025 Update)
        </div>
        <div className="font-mono text-[11px] text-[var(--primary-light)] space-y-0.5">
          <div>Tax per item = min( floor(Sell Price × 0.02), 5,000,000 )</div>
          <div>
            Net per item = Sell Price − Tax · Total Tax = Tax per item × Quantity · Margin
            = Sell − Tax − Buy
          </div>
        </div>
        <p className="text-[11px] text-[var(--muted)] leading-relaxed">
          Paid by the seller on sale completion (buyers pay 0; cancelled/unsold offers pay
          0). Under the 2% rate, items sold under <strong>50 gp</strong> pay 0 tax purely as
          a floor artefact (<code className="text-[var(--accent)]">floor(49 × 0.02) = 0</code>
          , whereas <code className="text-[var(--accent)]">50 gp</code> pays 1 gp) — the old
          &ldquo;&lt;100 gp exempt&rdquo; rumour is incorrect.
        </p>
      </div>

      {/* Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-ge-sell-price"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Sell Price Per Item (gp, User-Entered)
            </label>
            <input
              id="osrs-ge-sell-price"
              type="number"
              min={0}
              step={1}
              value={sellPriceRaw}
              onChange={(e) => setSellPriceRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-ge-quantity"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Quantity
            </label>
            <input
              id="osrs-ge-quantity"
              type="number"
              min={1}
              step={1}
              value={quantityRaw}
              onChange={(e) => setQuantityRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-ge-buy-price"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Buy Price Per Item (Optional Flip Mode)
            </label>
            <input
              id="osrs-ge-buy-price"
              type="number"
              min={0}
              step={1}
              placeholder="Optional (user-entered)"
              value={buyPriceRaw}
              onChange={(e) => setBuyPriceRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 border-t border-[var(--border)] text-xs text-[var(--text-soft)]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isExempt}
              onChange={(e) => setIsExempt(e.target.checked)}
              className="accent-[var(--primary)]"
            />
            <span>Item is on the GE Tax-Exempt List (0 gp tax at any price)</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={legacyOnePercent}
              onChange={(e) => setLegacyOnePercent(e.target.checked)}
              className="accent-[var(--primary)]"
            />
            <span>Legacy offer placed before 29 May 2025 (1% rate)</span>
          </label>
        </div>
      </div>

      {/* Zero-Tax / Cap Notices */}
      {result.isCapped && (
        <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)]/40 rounded-xl p-3.5 text-xs text-[var(--text-soft)]">
          <strong>5,000,000 gp Cap Reached:</strong> Because Sell Price exceeds{' '}
          {OSRS_GE_TAX_CAP_PRICE_GP.toLocaleString()} gp (at 2%), per-item tax is capped at{' '}
          <strong>{OSRS_GE_TAX_CAP_GP.toLocaleString()} gp</strong>.
        </div>
      )}

      {result.isZeroFloorArtefact && (
        <div className="bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.3)] rounded-xl p-3.5 flex items-start gap-2 text-xs text-[var(--text-soft)]">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Floor Artefact (0 gp tax):</strong>{' '}
            <code className="text-[var(--accent)]">
              floor({result.sellPrice} × 0.0{result.ratePercent}) = 0
            </code>
            . Sales under 50 gp (at the 2% rate) pay 0 gp due to whole-gp floor rounding per
            item — not an exemption threshold.
          </p>
        </div>
      )}

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Tax Per Item ({result.isExempt ? 'Exempt' : `${result.ratePercent}%`})
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {result.taxPerItem.toLocaleString()} gp
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.isCapped
              ? 'Capped at 5,000,000 gp'
              : result.isExempt
                ? 'Exempt item (0 gp)'
                : `floor(${result.sellPrice.toLocaleString()} × 0.0${result.ratePercent})`}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Net Proceeds Per Item
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.netPerItem.toLocaleString()} gp
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.sellPrice.toLocaleString()} − {result.taxPerItem.toLocaleString()}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Stack Tax ({result.quantity.toLocaleString()}×)
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.totalTax.toLocaleString()} gp
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Tax computed per item first
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Net Proceeds ({result.quantity.toLocaleString()}×)
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.totalNet.toLocaleString()} gp
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Gross: {result.totalGross.toLocaleString()} gp
          </div>
        </div>
      </div>

      {/* Flip Margin Outputs */}
      {result.buyPrice !== null && result.marginPerItem !== null && result.totalProfit !== null && (
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Flip Margin &amp; Post-Tax ROI Breakdown
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Margin After Tax / Item
              </span>
              <div
                className={`text-2xl font-bold font-mono tabular-nums ${
                  result.marginPerItem >= 0
                    ? 'text-[var(--accent)]'
                    : 'text-amber-400'
                }`}
              >
                {result.marginPerItem >= 0 ? '+' : ''}
                {result.marginPerItem.toLocaleString()} gp
              </div>
              <div className="text-[11px] font-mono text-[var(--muted)]">
                Sell ({result.sellPrice.toLocaleString()}) − Tax (
                {result.taxPerItem.toLocaleString()}) − Buy (
                {result.buyPrice.toLocaleString()})
              </div>
            </div>

            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Total Flip Profit ({result.quantity.toLocaleString()}×)
              </span>
              <div
                className={`text-2xl font-bold font-mono tabular-nums ${
                  result.totalProfit >= 0
                    ? 'text-[var(--primary-light)]'
                    : 'text-amber-400'
                }`}
              >
                {result.totalProfit >= 0 ? '+' : ''}
                {result.totalProfit.toLocaleString()} gp
              </div>
              <div className="text-[11px] font-mono text-[var(--muted)]">
                Capital: {(result.buyPrice * result.quantity).toLocaleString()} gp
              </div>
            </div>

            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Post-Tax ROI (Margin / Buy)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {result.roiPct !== null ? `${result.roiPct.toFixed(2)}%` : '—'}
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                Net profit divided by buy price
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Verified Exempt Items Reference List */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Verified GE Tax-Exempt Items List (Any Price, Updated 29 May 2025)
          </h3>
          <p className="text-xs text-[var(--muted)]">
            These specific items pay 0 gp Grand Exchange tax regardless of sale price.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {OSRS_GE_EXEMPT_ITEMS.map((group) => (
            <div
              key={group.category}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-2"
            >
              <div className="text-xs font-bold text-[var(--primary-light)]">
                {group.category}
              </div>
              <ul className="text-[11px] text-[var(--text-soft)] space-y-1 leading-snug">
                {group.items.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Rate History &amp; Price Policy:</strong>{' '}
          Introduced on 9 December 2021 at 1%, then increased to 2% and expanded with
          new-player exempt foods/items on 29 May 2025. Zero live or hardcoded Grand Exchange
          item prices are embedded anywhere on this page.
        </p>
      </div>
    </div>
  );
}
