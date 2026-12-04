/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Coins,
  Copy,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  FREE_FIRE_DIAMOND_ECONOMY_NOTES,
  FreeFireDiamondLadderId,
  FreeFireDiamondPack,
  formatFreeFireCurrency,
  formatPerDiamondRate,
  getDefaultDiamondPacks,
  solveFreeFireBudgetToDiamonds,
  solveFreeFireDiamondPacks,
} from '../../data/freeFireDiamondData';

type ConversionDirection = 'diamonds_to_money' | 'money_to_diamonds';

export default function FreeFireDiamondsMoneyConverter() {
  const [ladder, setLadder] = useState<FreeFireDiamondLadderId>('usd');
  const [usdPacks, setUsdPacks] = useState<FreeFireDiamondPack[]>(() =>
    getDefaultDiamondPacks('usd')
  );
  const [inrPacks, setInrPacks] = useState<FreeFireDiamondPack[]>(() =>
    getDefaultDiamondPacks('inr')
  );
  const [direction, setDirection] =
    useState<ConversionDirection>('diamonds_to_money');
  const [diamondsInput, setDiamondsInput] = useState<string>('5600');
  const [moneyInput, setMoneyInput] = useState<string>('49.99');
  const [copied, setCopied] = useState<boolean>(false);

  const activePacks = ladder === 'usd' ? usdPacks : inrPacks;
  const setActivePacks = ladder === 'usd' ? setUsdPacks : setInrPacks;

  const handleSwitchLadder = (nextLadder: FreeFireDiamondLadderId) => {
    setLadder(nextLadder);
    if (nextLadder === 'usd') {
      setMoneyInput('49.99');
    } else {
      setMoneyInput('4000');
    }
  };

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

  const handleResetActiveLadder = () => {
    setActivePacks(getDefaultDiamondPacks(ladder));
    setDiamondsInput('5600');
    setMoneyInput(ladder === 'usd' ? '49.99' : '4000');
  };

  const parsedDiamonds = useMemo(() => {
    const val = parseInt(diamondsInput, 10);
    if (!Number.isFinite(val) || val < 1) return 100;
    return Math.min(500000, val);
  }, [diamondsInput]);

  const parsedBudget = useMemo(() => {
    const val = parseFloat(moneyInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(5000000, val);
  }, [moneyInput]);

  const diamondsToMoneyPlan = useMemo(() => {
    return solveFreeFireDiamondPacks(parsedDiamonds, activePacks, ladder);
  }, [parsedDiamonds, activePacks, ladder]);

  const moneyToDiamondsPlan = useMemo(() => {
    return solveFreeFireBudgetToDiamonds(parsedBudget, activePacks, ladder);
  }, [parsedBudget, activePacks, ladder]);

  const applySampleDiamond = (
    amount: number,
    targetLadder?: FreeFireDiamondLadderId
  ) => {
    if (targetLadder && targetLadder !== ladder) {
      setLadder(targetLadder);
    }
    setDirection('diamonds_to_money');
    setDiamondsInput(String(amount));
  };

  const handleCopy = async () => {
    const lines: string[] = [];
    if (direction === 'diamonds_to_money' && diamondsToMoneyPlan) {
      lines.push(
        `Free Fire Diamonds → ${ladder.toUpperCase()} (${diamondsToMoneyPlan.goalDiamonds.toLocaleString()}💎)`
      );
      lines.push(
        `Estimated Cost: ${formatFreeFireCurrency(diamondsToMoneyPlan.totalCost, ladder)}`
      );
      lines.push(`Rate: ${diamondsToMoneyPlan.primaryRateLabel}`);
      lines.push(
        `Pack Combo: ${diamondsToMoneyPlan.formulaSummary} (${diamondsToMoneyPlan.totalDiamondsReceived.toLocaleString()}💎 total, ${diamondsToMoneyPlan.leftoverDiamonds}💎 leftover)`
      );
    } else {
      lines.push(
        `Free Fire ${ladder.toUpperCase()} → Diamonds (${formatFreeFireCurrency(parsedBudget, ladder)})`
      );
      lines.push(
        `Max Diamonds Purchasable: ${moneyToDiamondsPlan.totalDiamonds.toLocaleString()}💎`
      );
      lines.push(`Effective Rate: ${moneyToDiamondsPlan.primaryRateLabel}`);
      lines.push(`Pack Combo: ${moneyToDiamondsPlan.formulaSummary}`);
    }
    lines.push('Note: Pack prices are editable dated reference defaults.');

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
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Coins className="w-4 h-4" />
            <span>
              §6a Editable USD ($) &amp; INR (₹) Ladders · Cheapest Pack Engine
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Free Fire &amp; MAX Diamonds ↔ Money Converter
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
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Result
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleResetActiveLadder}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset {ladder === 'usd' ? 'USD' : 'INR'} Ladder
          </button>
        </div>
      </div>

      {/* Ladder & Direction Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Currency Ladder
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSwitchLadder('usd')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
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
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                ladder === 'inr'
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              INR (₹)
            </button>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Direction
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDirection('diamonds_to_money')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                direction === 'diamonds_to_money'
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              💎 → {ladder === 'usd' ? 'USD' : 'INR'}
            </button>
            <button
              type="button"
              onClick={() => setDirection('money_to_diamonds')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                direction === 'money_to_diamonds'
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {ladder === 'usd' ? 'USD' : 'INR'} → 💎
            </button>
          </div>
        </div>
      </div>

      {/* Input Panel + Quick Tier Pills */}
      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
        {direction === 'diamonds_to_money' ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="ff-converter-diamonds"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
              >
                Diamonds Amount to Price (via Cheapest §6a Pack Combo)
              </label>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                Pack sizes: 100 / 310 / 520 / 1,060 / 2,180 / 5,600
              </span>
            </div>
            <input
              id="ff-converter-diamonds"
              type="number"
              min={1}
              max={500000}
              step={1}
              value={diamondsInput}
              onChange={(e) => setDiamondsInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase text-[var(--text-muted)] mr-1">
                Quick Packs:
              </span>
              {[100, 310, 520, 1060, 2180, 5600, 14500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => applySampleDiamond(amt)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                    parsedDiamonds === amt
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {amt.toLocaleString()}💎
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="ff-converter-money"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
              >
                Budget in {ladder === 'usd' ? 'USD ($)' : 'INR (₹)'}
              </label>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                Finds max purchasable 💎 within budget
              </span>
            </div>
            <input
              id="ff-converter-money"
              type="number"
              min={0}
              max={5000000}
              step={ladder === 'usd' ? '0.01' : '1'}
              value={moneyInput}
              onChange={(e) => setMoneyInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase text-[var(--text-muted)] mr-1">
                Quick Budgets:
              </span>
              {(ladder === 'usd'
                ? [0.99, 2.99, 4.99, 8.97, 9.99, 19.99, 49.99]
                : [80, 250, 330, 400, 640, 800, 1600, 4000]
              ).map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setMoneyInput(String(amt))}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                    Math.abs(parsedBudget - amt) < 0.001
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {formatFreeFireCurrency(amt, ladder)}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Result KPI Cards */}
      {direction === 'diamonds_to_money' && diamondsToMoneyPlan ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/35 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Estimated Pack Cost ({ladder.toUpperCase()})
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
              {formatFreeFireCurrency(diamondsToMoneyPlan.totalCost, ladder)}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              For {diamondsToMoneyPlan.totalDiamondsReceived.toLocaleString()}💎
              received
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              Per-Diamond Rate
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-[var(--text)]">
              {diamondsToMoneyPlan.primaryRateLabel}
            </div>
            <div className="text-xs font-mono text-[var(--text-muted)]">
              {diamondsToMoneyPlan.secondaryRateLabel}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Pack Combination
            </div>
            <div className="text-sm font-bold font-mono text-[var(--text)]">
              {diamondsToMoneyPlan.formulaSummary}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              {diamondsToMoneyPlan.totalPackCount} pack
              {diamondsToMoneyPlan.totalPackCount === 1 ? '' : 's'} total
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Leftover Diamonds
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">
              +{diamondsToMoneyPlan.leftoverDiamonds.toLocaleString()}💎
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Target: {diamondsToMoneyPlan.goalDiamonds.toLocaleString()}💎
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/35 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Max Purchasable Diamonds
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
              {moneyToDiamondsPlan.totalDiamonds.toLocaleString()}💎
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Spent {formatFreeFireCurrency(moneyToDiamondsPlan.totalSpent, ladder)}{' '}
              of {formatFreeFireCurrency(parsedBudget, ladder)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              Effective Rate
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-[var(--text)]">
              {moneyToDiamondsPlan.primaryRateLabel}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Based on active edited ladder
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Pack Breakdown
            </div>
            <div className="text-sm font-bold font-mono text-[var(--text)]">
              {moneyToDiamondsPlan.formulaSummary}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              {moneyToDiamondsPlan.totalPackCount} pack
              {moneyToDiamondsPlan.totalPackCount === 1 ? '' : 's'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Unspent Change
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">
              {formatFreeFireCurrency(moneyToDiamondsPlan.unspentChange, ladder)}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Remaining after top-up packs
            </div>
          </div>
        </div>
      )}

      {/* Editable §6a Reference Ladder */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Editable {ladder === 'usd' ? 'USD ($)' : 'INR (₹)'} Pack Ladder
              (§6a Dated Reference Defaults)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Edit base 💎, first-top-up bonus 💎, or store price—every
              conversion updates live.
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
                  Price ({ladder === 'usd' ? 'USD $' : 'INR ₹'})
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Rate ($/100💎 or ₹/💎)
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
                        aria-label={`Base diamonds for ${pack.id}`}
                        value={pack.baseDiamonds}
                        onChange={(e) =>
                          handleUpdatePack(pack.id, 'baseDiamonds', e.target.value)
                        }
                        className="w-24 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        aria-label={`Bonus diamonds for ${pack.id}`}
                        value={pack.bonusDiamonds}
                        onChange={(e) =>
                          handleUpdatePack(pack.id, 'bonusDiamonds', e.target.value)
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
                        aria-label={`Price for ${pack.id}`}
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

      {/* Pricing Notes & Restrictions */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 text-xs text-amber-100/90">
        <div className="flex items-center gap-2 font-semibold text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Editable Dated Reference Notice</span>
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
          Uses the same cheapest-pack engine across §7/§8/§9: e.g. 100💎 → $0.99
          ($0.99 per 100💎), 310💎 → $2.99, 5,600💎 → $49.99 ($0.89 per 100💎)
          or ₹4,000 (₹0.71 per 💎).
        </span>
      </div>
    </div>
  );
}
