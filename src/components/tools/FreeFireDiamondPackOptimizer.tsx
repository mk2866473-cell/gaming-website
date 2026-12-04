/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Info,
  Package,
  RotateCcw,
} from 'lucide-react';
import {
  FREE_FIRE_DIAMOND_ECONOMY_NOTES,
  FreeFireDiamondLadderId,
  FreeFireDiamondPack,
  formatFreeFireCurrency,
  formatPerDiamondRate,
  getDefaultDiamondPacks,
  solveFreeFireDiamondPacks,
} from '../../data/freeFireDiamondData';

const QUICK_TARGETS = [390, 399, 800, 899, 1450, 5600, 14500];

export default function FreeFireDiamondPackOptimizer() {
  const [ladder, setLadder] = useState<FreeFireDiamondLadderId>('usd');
  const [usdPacks, setUsdPacks] = useState<FreeFireDiamondPack[]>(() =>
    getDefaultDiamondPacks('usd')
  );
  const [inrPacks, setInrPacks] = useState<FreeFireDiamondPack[]>(() =>
    getDefaultDiamondPacks('inr')
  );
  const [targetInput, setTargetInput] = useState<string>('14500');
  const [copied, setCopied] = useState<boolean>(false);

  const activePacks = ladder === 'usd' ? usdPacks : inrPacks;
  const setActivePacks = ladder === 'usd' ? setUsdPacks : setInrPacks;

  const targetDiamonds = useMemo(() => {
    const parsed = parseInt(targetInput, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return 1;
    return Math.min(500000, parsed);
  }, [targetInput]);

  const plan = useMemo(() => {
    return solveFreeFireDiamondPacks(targetDiamonds, activePacks, ladder);
  }, [targetDiamonds, activePacks, ladder]);

  const handleUpdatePack = (
    packId: string,
    field: 'baseDiamonds' | 'bonusDiamonds' | 'price',
    rawVal: string
  ) => {
    const parsed = parseFloat(rawVal);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setActivePacks((prev) =>
      prev.map((pack) => {
        if (pack.id !== packId) return pack;
        const nextBase =
          field === 'baseDiamonds'
            ? Math.max(0, Math.round(parsed))
            : pack.baseDiamonds;
        const nextBonus =
          field === 'bonusDiamonds'
            ? Math.max(0, Math.round(parsed))
            : pack.bonusDiamonds;
        const nextPrice =
          field === 'price'
            ? Math.max(0.01, Math.round(parsed * 100) / 100)
            : pack.price;
        return {
          ...pack,
          baseDiamonds: nextBase,
          bonusDiamonds: nextBonus,
          totalDiamonds: Math.max(1, nextBase + nextBonus),
          price: nextPrice,
        };
      })
    );
  };

  const handleReset = () => {
    setActivePacks(getDefaultDiamondPacks(ladder));
    setTargetInput(ladder === 'inr' ? '800' : '14500');
  };

  const handleSwitchLadder = (nextLadder: FreeFireDiamondLadderId) => {
    setLadder(nextLadder);
  };

  const handleCopy = async () => {
    if (!plan) return;
    const lines = [
      `Free Fire Diamond Pack Optimizer (${ladder.toUpperCase()} · Target ${plan.goalDiamonds.toLocaleString()}💎)`,
      `Minimum Spend: ${formatFreeFireCurrency(plan.totalCost, ladder)}`,
      `Optimal Bundle: ${plan.formulaSummary}`,
      `Total Received: ${plan.totalDiamondsReceived.toLocaleString()}💎 (Leftover: ${plan.leftoverDiamonds.toLocaleString()}💎)`,
      `Cost Rate: ${plan.primaryRateLabel} (${plan.secondaryRateLabel})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Package className="w-4 h-4" />
            <span>
              §9 Cheapest Bundle Solver · Minimises Spend, Tie-Breaks on Least
              Leftover 💎
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Free Fire &amp; MAX Diamond Pack Optimizer
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 text-[var(--accent)] border border-[var(--accent)]/30 text-xs font-semibold transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied Bundle
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Bundle
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Ladder
          </button>
        </div>
      </div>

      {/* Target Input + Currency Ladder */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="ff-optimizer-target"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
            >
              Custom Target Diamonds
            </label>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Rule: min cost → min leftover 💎
            </span>
          </div>
          <input
            id="ff-optimizer-target"
            type="number"
            min={1}
            max={500000}
            step={1}
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase text-[var(--text-muted)] mr-1">
              Quick Targets:
            </span>
            {QUICK_TARGETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setTargetInput(String(amt))}
                className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                  targetDiamonds === amt
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {amt.toLocaleString()}💎
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
            Store Currency Ladder
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSwitchLadder('usd')}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                ladder === 'usd'
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              USD ($)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLadder('inr')}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                ladder === 'inr'
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              INR (₹)
            </button>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Both ladders keep all 6 verified tiers editable below.
          </p>
        </div>
      </div>

      {/* Optimal Results KPI Grid */}
      {plan && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/35 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Optimal Total Cost
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
              {formatFreeFireCurrency(plan.totalCost, ladder)}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Formula: {plan.formulaSummary}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              Total Diamonds Received
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
              {plan.totalDiamondsReceived.toLocaleString()}💎
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Target: {plan.goalDiamonds.toLocaleString()}💎 (
              {plan.totalPackCount} packs)
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Leftover Diamonds
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              +{plan.leftoverDiamonds.toLocaleString()}💎
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Lowest excess for min spend
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Per-Diamond Cost
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono text-[var(--text)]">
              {plan.primaryRateLabel}
            </div>
            <div className="text-xs font-mono text-[var(--text-muted)]">
              {plan.secondaryRateLabel}
            </div>
          </div>
        </div>
      )}

      {/* Optimal Pack Combination Table */}
      {plan && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Optimal Pack Breakdown
            </h3>
            <span className="text-xs font-mono text-[var(--accent)]">
              {plan.formulaSummary} ={' '}
              {plan.totalDiamondsReceived.toLocaleString()}💎
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] uppercase tracking-wider">
                  <th className="py-2.5 px-3 font-semibold">Pack Tier</th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Pack Price
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Quantity
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Diamonds Added
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Subtotal Spend
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {plan.breakdown.map((item) => (
                  <tr key={item.pack.id} className="text-[var(--text)]">
                    <td className="py-2.5 px-3 font-mono font-bold">
                      {item.pack.totalDiamonds.toLocaleString()}💎
                      {item.pack.bonusDiamonds > 0
                        ? ` (${item.pack.baseDiamonds}+${item.pack.bonusDiamonds})`
                        : ''}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--text-muted)]">
                      {formatFreeFireCurrency(item.pack.price, ladder)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--accent)]">
                      ×{item.count}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {item.subtotalDiamonds.toLocaleString()}💎
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-300">
                      {formatFreeFireCurrency(item.subtotalCost, ladder)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Full Editable §6a Ladder Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Editable {ladder === 'usd' ? 'USD ($)' : 'INR (₹)'} Pack Ladder
              (§6a Dated Reference Defaults)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Edit pack prices or add first-top-up bonus diamonds to recalculate
              the optimal bundle immediately.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] uppercase tracking-wider">
                <th className="py-2.5 px-3 font-semibold">Base 💎</th>
                <th className="py-2.5 px-3 font-semibold">Bonus 💎</th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Total 💎
                </th>
                <th className="py-2.5 px-3 font-semibold">
                  Price ({ladder === 'usd' ? '$' : '₹'})
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Unit Efficiency
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {activePacks.map((pack) => {
                const rate = formatPerDiamondRate(
                  pack.price,
                  pack.totalDiamonds,
                  ladder
                );
                return (
                  <tr key={pack.id} className="text-[var(--text)]">
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={1}
                        step={1}
                        aria-label={`Optimizer base diamonds ${pack.id}`}
                        value={pack.baseDiamonds}
                        onChange={(e) =>
                          handleUpdatePack(
                            pack.id,
                            'baseDiamonds',
                            e.target.value
                          )
                        }
                        className="w-24 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        aria-label={`Optimizer bonus diamonds ${pack.id}`}
                        value={pack.bonusDiamonds}
                        onChange={(e) =>
                          handleUpdatePack(
                            pack.id,
                            'bonusDiamonds',
                            e.target.value
                          )
                        }
                        className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs"
                      />
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold">
                      {pack.totalDiamonds.toLocaleString()}💎
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={0.01}
                        step={ladder === 'usd' ? '0.01' : '1'}
                        aria-label={`Optimizer price ${pack.id}`}
                        value={pack.price}
                        onChange={(e) =>
                          handleUpdatePack(pack.id, 'price', e.target.value)
                        }
                        className="w-24 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs text-amber-300"
                      />
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[var(--text-muted)]">
                      {rate.primaryRateLabel}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notices */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 text-xs text-amber-100/90">
        <div className="flex items-center gap-2 font-semibold text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Editable Store Prices &amp; Exclusions</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          <li>{FREE_FIRE_DIAMOND_ECONOMY_NOTES.datedReferenceWarning}</li>
          <li>{FREE_FIRE_DIAMOND_ECONOMY_NOTES.storeAndBonusNote}</li>
          <li>{FREE_FIRE_DIAMOND_ECONOMY_NOTES.excludedTiersNote}</li>
        </ul>
      </div>

      <div className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <span>
          Worked checks: INR 800💎 → 520 + 3×100 = 820💎 (₹640, leftover 20💎);
          USD 399💎 → 310 + 100 = 410💎 ($3.98, leftover 11💎); USD 14,500💎 →
          2×5,600 + 2,180 + 1,060 + 100 = 14,540💎 ($130.95, leftover 40💎).
        </span>
      </div>
    </div>
  );
}
