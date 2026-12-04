/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Gem,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  FREE_FIRE_DIAMOND_ECONOMY_NOTES,
  FREE_FIRE_DIAMOND_GOAL_PRESETS,
  FreeFireDiamondLadderId,
  FreeFireDiamondPack,
  formatFreeFireCurrency,
  getDefaultDiamondPacks,
  solveFreeFireDiamondPacks,
} from '../../data/freeFireDiamondData';

export default function FreeFireDiamondCostCalculator() {
  const [ladder, setLadder] = useState<FreeFireDiamondLadderId>('usd');
  const [usdPacks, setUsdPacks] = useState<FreeFireDiamondPack[]>(() =>
    getDefaultDiamondPacks('usd')
  );
  const [inrPacks, setInrPacks] = useState<FreeFireDiamondPack[]>(() =>
    getDefaultDiamondPacks('inr')
  );
  const [selectedPresetId, setSelectedPresetId] =
    useState<string>('booyah_pass_plus');
  const [goalInput, setGoalInput] = useState<string>('899');
  const [copied, setCopied] = useState<boolean>(false);

  const activePacks = ladder === 'usd' ? usdPacks : inrPacks;
  const setActivePacks = ladder === 'usd' ? setUsdPacks : setInrPacks;

  const goalDiamonds = useMemo(() => {
    const val = parseInt(goalInput, 10);
    if (!Number.isFinite(val) || val < 1) return 1;
    return Math.min(500000, val);
  }, [goalInput]);

  const plan = useMemo(() => {
    return solveFreeFireDiamondPacks(goalDiamonds, activePacks, ladder);
  }, [goalDiamonds, activePacks, ladder]);

  const activePreset = useMemo(
    () =>
      FREE_FIRE_DIAMOND_GOAL_PRESETS.find((p) => p.id === selectedPresetId) ??
      null,
    [selectedPresetId]
  );

  const handleSelectPreset = (presetId: string, diamonds: number) => {
    setSelectedPresetId(presetId);
    setGoalInput(String(diamonds));
  };

  const handleGoalChange = (rawVal: string) => {
    setGoalInput(rawVal);
    const num = parseInt(rawVal, 10);
    const matched = FREE_FIRE_DIAMOND_GOAL_PRESETS.find(
      (p) => p.diamonds === num
    );
    setSelectedPresetId(matched ? matched.id : 'custom');
  };

  const handleUpdatePackPrice = (packId: string, rawPrice: string) => {
    const parsed = parseFloat(rawPrice);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setActivePacks((prev) =>
      prev.map((pack) =>
        pack.id === packId
          ? { ...pack, price: Math.round(parsed * 100) / 100 }
          : pack
      )
    );
  };

  const handleUpdatePackDiamonds = (
    packId: string,
    field: 'baseDiamonds' | 'bonusDiamonds',
    rawVal: string
  ) => {
    const parsed = parseInt(rawVal, 10);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setActivePacks((prev) =>
      prev.map((pack) => {
        if (pack.id !== packId) return pack;
        const nextBase = field === 'baseDiamonds' ? parsed : pack.baseDiamonds;
        const nextBonus =
          field === 'bonusDiamonds' ? parsed : pack.bonusDiamonds;
        return {
          ...pack,
          baseDiamonds: nextBase,
          bonusDiamonds: nextBonus,
          totalDiamonds: Math.max(1, nextBase + nextBonus),
        };
      })
    );
  };

  const handleReset = () => {
    setActivePacks(getDefaultDiamondPacks(ladder));
    setSelectedPresetId('booyah_pass_plus');
    setGoalInput('899');
  };

  const handleCopy = async () => {
    if (!plan) return;
    const lines = [
      `Free Fire Diamond Cost Plan — Goal: ${plan.goalDiamonds.toLocaleString()}💎 (${ladder.toUpperCase()})`,
      `Total Cost: ${formatFreeFireCurrency(plan.totalCost, ladder)}`,
      `Total Diamonds Received: ${plan.totalDiamondsReceived.toLocaleString()}💎`,
      `Leftover Diamonds: ${plan.leftoverDiamonds.toLocaleString()}💎`,
      `Rate: ${plan.primaryRateLabel}`,
      `Pack Breakdown: ${plan.formulaSummary}`,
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
            <Gem className="w-4 h-4" />
            <span>
              §6b Goal Presets · Cheapest §6a Pack Combination (USD / INR)
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Free Fire &amp; MAX Diamond Cost Calculator (Goal → Money)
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
                Copied Plan
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Cost Plan
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Goal Presets (§6b + Evo Gun L1->L7 14,500💎 from Prompt 3) */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          §6b Item &amp; Upgrade Goal Presets
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {FREE_FIRE_DIAMOND_GOAL_PRESETS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id, preset.diamonds)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text)]">
                    {preset.label}
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {preset.diamonds.toLocaleString()}💎
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-1 line-clamp-2">
                  {preset.category}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Goal + Currency Switch */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
          <label
            htmlFor="ff-cost-goal-input"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
          >
            Target Diamond Goal (Custom or Preset)
          </label>
          <input
            id="ff-cost-goal-input"
            type="number"
            min={1}
            max={500000}
            step={1}
            value={goalInput}
            onChange={(e) => handleGoalChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />
          {activePreset && (
            <p className="text-[11px] text-[var(--text-muted)]">
              {activePreset.note}
            </p>
          )}
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Active Currency Ladder
            </span>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Prices editable below
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLadder('usd')}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                ladder === 'usd'
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              USD ($) Ladder
            </button>
            <button
              type="button"
              onClick={() => setLadder('inr')}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                ladder === 'inr'
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              INR (₹) Ladder
            </button>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      {plan && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/35 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Minimum Total Cost
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
              {formatFreeFireCurrency(plan.totalCost, ladder)}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              {plan.totalPackCount} pack{plan.totalPackCount === 1 ? '' : 's'}{' '}
              needed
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
              Covers {plan.goalDiamonds.toLocaleString()}💎 goal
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
              Remaining after goal purchase
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Effective Rate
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

      {/* Optimal Pack Combination Breakdown */}
      {plan && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Cheapest Pack Combination ({plan.formulaSummary})
            </h3>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Goal: {plan.goalDiamonds.toLocaleString()}💎
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] uppercase tracking-wider">
                  <th className="py-2.5 px-3 font-semibold">Pack Tier</th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Unit Price
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">Qty</th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Subtotal 💎
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Subtotal Cost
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
              <tfoot>
                <tr className="border-t-2 border-[var(--border)] bg-[var(--surface)] font-bold text-[var(--text)]">
                  <td className="py-2.5 px-3" colSpan={2}>
                    Total Bundle ({plan.totalPackCount} packs)
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    ×{plan.totalPackCount}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {plan.totalDiamondsReceived.toLocaleString()}💎
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-amber-300">
                    {formatFreeFireCurrency(plan.totalCost, ladder)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Editable Store Ladder Table */}
      <details className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden">
        <summary className="px-4 py-3 text-xs font-bold text-[var(--text)] cursor-pointer select-none flex items-center justify-between">
          <span>
            Customize §6a {ladder === 'usd' ? 'USD ($)' : 'INR (₹)'} Pack
            Prices &amp; First-Top-Up Bonus Diamonds
          </span>
          <span className="text-[var(--accent)] font-mono">Edit Ladder</span>
        </summary>
        <div className="p-3 border-t border-[var(--border)] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase">
                <th className="py-2 px-2">Base 💎</th>
                <th className="py-2 px-2">Bonus 💎</th>
                <th className="py-2 px-2">Total 💎</th>
                <th className="py-2 px-2">
                  Price ({ladder === 'usd' ? '$' : '₹'})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {activePacks.map((pack) => (
                <tr key={pack.id}>
                  <td className="py-1.5 px-2">
                    <input
                      type="number"
                      min={1}
                      value={pack.baseDiamonds}
                      onChange={(e) =>
                        handleUpdatePackDiamonds(
                          pack.id,
                          'baseDiamonds',
                          e.target.value
                        )
                      }
                      className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs"
                    />
                  </td>
                  <td className="py-1.5 px-2">
                    <input
                      type="number"
                      min={0}
                      value={pack.bonusDiamonds}
                      onChange={(e) =>
                        handleUpdatePackDiamonds(
                          pack.id,
                          'bonusDiamonds',
                          e.target.value
                        )
                      }
                      className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs"
                    />
                  </td>
                  <td className="py-1.5 px-2 font-mono font-bold">
                    {pack.totalDiamonds.toLocaleString()}💎
                  </td>
                  <td className="py-1.5 px-2">
                    <input
                      type="number"
                      min={0.01}
                      step={ladder === 'usd' ? '0.01' : '1'}
                      value={pack.price}
                      onChange={(e) =>
                        handleUpdatePackPrice(pack.id, e.target.value)
                      }
                      className="w-24 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs text-amber-300"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      {/* Notes */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 text-xs text-amber-100/90">
        <div className="flex items-center gap-2 font-semibold text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Dated Reference Prices &amp; Exclusions</span>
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
          Evo Gun L1 → L7 token preset uses 14,500💎 from the Evo Gun Token
          Calculator (1,450 tokens × 10💎 editable default).
        </span>
      </div>
    </div>
  );
}
