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
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  LOL_CHAMPION_RP_TIERS,
  LOL_RP_BUNDLES,
  LOL_RP_REFERENCE_NOTES,
  LOL_SKIN_TIER_PRESETS,
  solveLolRpToUsd,
  solveLolUsdToRp,
} from '../../data/lolRpData';

type ConverterMode = 'rp_to_usd' | 'usd_to_rp';

export default function LolRpToUsdConverter() {
  const [mode, setMode] = useState<ConverterMode>('rp_to_usd');
  const [rpInput, setRpInput] = useState<string>('1820');
  const [usdInput, setUsdInput] = useState<string>('15.98');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedRp = useMemo(() => {
    const val = parseInt(rpInput, 10);
    if (!Number.isFinite(val) || val < 1) return 1820;
    return Math.min(500000, val);
  }, [rpInput]);

  const parsedUsd = useMemo(() => {
    const val = parseFloat(usdInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(50000, val);
  }, [usdInput]);

  const rpToUsdPlan = useMemo(() => solveLolRpToUsd(parsedRp), [parsedRp]);
  const usdToRpPlan = useMemo(() => solveLolUsdToRp(parsedUsd), [parsedUsd]);

  const handleSelectSkinPreset = (rp: number) => {
    setMode('rp_to_usd');
    setRpInput(String(rp));
  };

  const handleReset = () => {
    setMode('rp_to_usd');
    setRpInput('1820');
    setUsdInput('15.98');
  };

  const handleCopy = async () => {
    const lines: string[] = [];
    if (mode === 'rp_to_usd') {
      lines.push(
        `League of Legends RP → USD (${rpToUsdPlan.targetRp.toLocaleString()} RP Goal)`
      );
      lines.push(`Cheapest NA Bundle Total: $${rpToUsdPlan.totalUsd.toFixed(2)}`);
      lines.push(
        `Bundle Combo: ${rpToUsdPlan.formulaSummary} (${rpToUsdPlan.totalRpReceived.toLocaleString()} RP received, ${rpToUsdPlan.leftoverRp.toLocaleString()} RP leftover)`
      );
      lines.push(
        `Effective Rate: ${rpToUsdPlan.effectiveRpPerDollar.toFixed(2)} RP per $`
      );
    } else {
      lines.push(
        `League of Legends USD → RP ($${parsedUsd.toFixed(2)} Budget)`
      );
      lines.push(
        `Max Purchasable RP: ${usdToRpPlan.totalRpReceived.toLocaleString()} RP`
      );
      lines.push(
        `Bundle Combo: ${usdToRpPlan.formulaSummary} (Spent $${usdToRpPlan.totalSpentUsd.toFixed(2)}, Unspent $${usdToRpPlan.unspentBudgetUsd.toFixed(2)})`
      );
      lines.push(
        `Effective Rate: ${usdToRpPlan.effectiveRpPerDollar.toFixed(2)} RP per $`
      );
    }
    lines.push(LOL_RP_REFERENCE_NOTES.referencePriceNotice);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const activeSkinPreset = LOL_SKIN_TIER_PRESETS.find((p) => p.rp === parsedRp);

  return (
    <div className="space-y-6">
      {/* Header & Utility Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Coins className="w-4 h-4 shrink-0" />
            <span>NA Reference Bundles · Set 19 Aug 2022 (Unchanged through 2026)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends RP ↔ USD Converter &amp; Cheapest Bundle Solver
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

      {/* Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
        <span className="text-xs font-semibold text-[var(--text-soft)]">
          Conversion Direction
        </span>
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
          <button
            type="button"
            onClick={() => setMode('rp_to_usd')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'rp_to_usd'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>RP → USD (Cheapest Combo)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('usd_to_rp')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'usd_to_rp'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>USD → RP (Max Yield)</span>
          </button>
        </div>
      </div>

      {/* Input & Skin Preset Controls */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        {mode === 'rp_to_usd' ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="lol-rp-input"
                className="text-xs font-semibold text-[var(--text)]"
              >
                Target Riot Points (RP) Goal
              </label>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                Solves lowest USD cost across 6 NA bundles · tie-breaks on min leftover RP
              </span>
            </div>
            <input
              id="lol-rp-input"
              type="number"
              min={1}
              max={500000}
              step={1}
              value={rpInput}
              onChange={(e) => setRpInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Skin Tier Presets (One-Tap Fill)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LOL_SKIN_TIER_PRESETS.map((preset) => {
                  const isActive = parsedRp === preset.rp;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectSkinPreset(preset.rp)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        isActive
                          ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary-light)]'
                      }`}
                    >
                      {preset.label}: {preset.rp.toLocaleString()} RP
                    </button>
                  );
                })}
              </div>
              {activeSkinPreset?.note && (
                <p className="text-xs text-[var(--accent)]">
                  Note: {activeSkinPreset.note}
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="lol-usd-input"
                className="text-xs font-semibold text-[var(--text)]"
              >
                USD Budget ($)
              </label>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                Maximizes total RP purchasable within budget (min bundle $4.99)
              </span>
            </div>
            <input
              id="lol-usd-input"
              type="number"
              min={0}
              max={50000}
              step="0.01"
              value={usdInput}
              onChange={(e) => setUsdInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[var(--muted)] mr-1">
                Quick Budgets:
              </span>
              {[4.99, 10.99, 15.98, 21.99, 34.99, 49.99, 99.99].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setUsdInput(amt.toFixed(2))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    Math.abs(parsedUsd - amt) < 0.001
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  ${amt.toFixed(2)}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Primary KPI Grid */}
      {mode === 'rp_to_usd' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
            <div className="text-xs font-semibold text-[var(--primary-light)]">
              Cheapest NA Total
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
              ${rpToUsdPlan.totalUsd.toFixed(2)}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              {rpToUsdPlan.totalBundles} bundle
              {rpToUsdPlan.totalBundles === 1 ? '' : 's'} ·{' '}
              {rpToUsdPlan.totalRpReceived.toLocaleString()} RP received
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Bundle Combination
            </div>
            <div className="text-sm sm:text-base font-bold font-mono text-[var(--text)] tabular-nums">
              {rpToUsdPlan.formulaSummary}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              Goal: {rpToUsdPlan.targetRp.toLocaleString()} RP
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Leftover RP
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              +{rpToUsdPlan.leftoverRp.toLocaleString()} RP
            </div>
            <div className="text-xs text-[var(--muted)]">
              Remaining balance after purchase
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Effective Rate
            </div>
            <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
              {rpToUsdPlan.effectiveRpPerDollar.toFixed(1)} RP/$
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
              Max RP Purchasable
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
              {usdToRpPlan.totalRpReceived.toLocaleString()} RP
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              Within ${parsedUsd.toFixed(2)} budget
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Bundle Combination
            </div>
            <div className="text-sm sm:text-base font-bold font-mono text-[var(--text)] tabular-nums">
              {usdToRpPlan.formulaSummary}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              {usdToRpPlan.totalBundles} bundle
              {usdToRpPlan.totalBundles === 1 ? '' : 's'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Total Spent / Unspent
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              ${usdToRpPlan.totalSpentUsd.toFixed(2)}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              Unspent cash: ${usdToRpPlan.unspentBudgetUsd.toFixed(2)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Effective Rate
            </div>
            <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
              {usdToRpPlan.effectiveRpPerDollar.toFixed(1)} RP/$
            </div>
            <div className="text-xs text-[var(--muted)]">
              Actual RP per dollar spent
            </div>
          </div>
        </div>
      )}

      {/* Active Bundle Breakdown Table */}
      {(mode === 'rp_to_usd' ? rpToUsdPlan.breakdown : usdToRpPlan.breakdown).length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Selected Bundle Breakdown
            </h3>
            <span className="text-xs text-[var(--muted)] font-mono">
              Exact NA shop packs combined
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2.5 px-4 font-semibold">Bundle Tier</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Qty</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Subtotal RP</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Subtotal USD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {(mode === 'rp_to_usd' ? rpToUsdPlan.breakdown : usdToRpPlan.breakdown).map(
                  (item) => (
                    <tr key={item.bundle.id} className="text-[var(--text)]">
                      <td className="py-2.5 px-4 font-mono">
                        ${item.bundle.priceUsd.toFixed(2)} →{' '}
                        {item.bundle.totalRp.toLocaleString()} RP ({item.bundle.rpPerDollarLabel})
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums">
                        {item.count}×
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                        {item.subtotalRp.toLocaleString()} RP
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums">
                        ${item.subtotalUsd.toFixed(2)}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Official §1 Reference Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* NA RP Bundle Table */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              NA RP Bundle Table (§1 Reference)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Reference prices, set 19 Aug 2022, unchanged through 2026 (EUR uses same numbers in €)
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2 px-4 font-semibold">USD Price (EUR €)</th>
                  <th className="py-2 px-4 font-semibold text-right">Total RP</th>
                  <th className="py-2 px-4 font-semibold text-right">Efficiency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {LOL_RP_BUNDLES.map((b) => (
                  <tr key={b.id} className="text-[var(--text)] hover:bg-[var(--surface)]/50">
                    <td className="py-2 px-4 font-mono tabular-nums">
                      ${b.priceUsd.toFixed(2)}
                    </td>
                    <td className="py-2 px-4 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                      {b.totalRp.toLocaleString()} RP
                    </td>
                    <td className="py-2 px-4 text-right font-mono text-[var(--text-soft)] tabular-nums">
                      {b.rpPerDollarLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Skin Tiers & Champion RP Prices by BE Tier */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Skin RP Tiers &amp; Champion BE-Tier RP Reference (§1)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              {LOL_RP_REFERENCE_NOTES.skinExceptionNote}
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Champion RP Prices by Blue Essence (BE) Tier
            </div>
            <div className="grid grid-cols-5 gap-2">
              {LOL_CHAMPION_RP_TIERS.map((tier) => (
                <button
                  key={tier.rp}
                  type="button"
                  onClick={() => handleSelectSkinPreset(tier.rp)}
                  className="p-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-center transition-colors cursor-pointer"
                >
                  <div className="font-mono text-sm font-bold text-[var(--text)] tabular-nums">
                    {tier.rp}
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">RP</div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              {LOL_RP_REFERENCE_NOTES.referencePriceNotice} Clicking any tier above loads its exact
              RP goal into the cheapest-bundle solver.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
