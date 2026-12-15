/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Coins,
  Heart,
  RotateCcw,
  Sparkles,
  Tag,
} from 'lucide-react';

export type FriendshipLevel = 'good' | 'great' | 'ultra' | 'best';

export type TradeTypeId =
  | 'regular_owned'
  | 'regular_new_dex'
  | 'shiny_legendary_owned'
  | 'shiny_legendary_new_dex';

export interface FriendshipLevelMeta {
  id: FriendshipLevel;
  label: string;
  shortLabel: string;
  daysNote: string;
}

export interface TradeTypeMeta {
  id: TradeTypeId;
  label: string;
  shortLabel: string;
  description: string;
  isSpecialTrade: boolean;
  costs: Record<FriendshipLevel, number>;
}

export const FRIENDSHIP_LEVELS: FriendshipLevelMeta[] = [
  { id: 'good', label: 'Good Friends', shortLabel: 'Good', daysNote: '1 day' },
  { id: 'great', label: 'Great Friends', shortLabel: 'Great', daysNote: '7 days' },
  { id: 'ultra', label: 'Ultra Friends', shortLabel: 'Ultra', daysNote: '30 days' },
  { id: 'best', label: 'Best Friends', shortLabel: 'Best', daysNote: '90 days' },
];

export const TRADE_TYPES: TradeTypeMeta[] = [
  {
    id: 'regular_owned',
    label: 'Regular Trade (Already Owned)',
    shortLabel: 'Regular (Owned)',
    description: 'Non-shiny, non-legendary Pokémon both trainers have registered.',
    isSpecialTrade: false,
    costs: { good: 100, great: 80, ultra: 40, best: 20 },
  },
  {
    id: 'regular_new_dex',
    label: 'New Pokédex Entry (Regular)',
    shortLabel: 'New Dex (Regular)',
    description: 'Non-shiny, non-legendary Pokémon not yet in the receiver’s Pokédex.',
    isSpecialTrade: true,
    costs: { good: 20000, great: 16000, ultra: 1600, best: 800 },
  },
  {
    id: 'shiny_legendary_owned',
    label: 'Shiny or Legendary (Already Owned)',
    shortLabel: 'Shiny / Leg. (Owned)',
    description: 'Shiny or Legendary Pokémon already registered in the receiver’s Pokédex.',
    isSpecialTrade: true,
    costs: { good: 20000, great: 16000, ultra: 1600, best: 800 },
  },
  {
    id: 'shiny_legendary_new_dex',
    label: 'Shiny or Legendary (New Entry)',
    shortLabel: 'Shiny / Leg. (New Dex)',
    description: 'Unregistered Shiny or Legendary Pokémon (highest Stardust tier).',
    isSpecialTrade: true,
    costs: { good: 1000000, great: 800000, ultra: 80000, best: 40000 },
  },
];

export interface PokemonGoTradeResult {
  validBalance: boolean;
  balanceError?: string;
  tradeType: TradeTypeMeta;
  friendship: FriendshipLevelMeta;
  stardustCost: number;
  goodFriendsCost: number;
  savingsVsGood: number;
  discountPctVsGood: number;
  stardustBalanceUsed: number;
  tradesAffordable: number;
  leftoverStardust: number;
  shortfallForOneTrade: number;
}

export function calculatePokemonGoTrade(
  tradeTypeId: TradeTypeId,
  friendshipLevel: FriendshipLevel,
  stardustBalance: number
): PokemonGoTradeResult {
  const tradeType = TRADE_TYPES.find((t) => t.id === tradeTypeId) ?? TRADE_TYPES[0];
  const friendship =
    FRIENDSHIP_LEVELS.find((f) => f.id === friendshipLevel) ?? FRIENDSHIP_LEVELS[0];

  const stardustCost = tradeType.costs[friendship.id];
  const goodFriendsCost = tradeType.costs.good;
  const savingsVsGood = Math.max(0, goodFriendsCost - stardustCost);
  const discountPctVsGood =
    goodFriendsCost > 0 ? (savingsVsGood / goodFriendsCost) * 100 : 0;

  if (!Number.isFinite(stardustBalance) || stardustBalance < 0) {
    return {
      validBalance: false,
      balanceError: 'Stardust balance must be 0 or greater.',
      tradeType,
      friendship,
      stardustCost,
      goodFriendsCost,
      savingsVsGood,
      discountPctVsGood,
      stardustBalanceUsed: 0,
      tradesAffordable: 0,
      leftoverStardust: 0,
      shortfallForOneTrade: stardustCost,
    };
  }

  const stardustBalanceUsed = Math.floor(stardustBalance);
  const tradesAffordable = stardustCost > 0 ? Math.floor(stardustBalanceUsed / stardustCost) : 0;
  const leftoverStardust = stardustBalanceUsed - tradesAffordable * stardustCost;
  const shortfallForOneTrade = Math.max(0, stardustCost - stardustBalanceUsed);

  return {
    validBalance: true,
    tradeType,
    friendship,
    stardustCost,
    goodFriendsCost,
    savingsVsGood,
    discountPctVsGood,
    stardustBalanceUsed,
    tradesAffordable,
    leftoverStardust,
    shortfallForOneTrade,
  };
}

function parseBalanceInput(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

export default function PokemonGoTradeStardustCalculator() {
  const [tradeTypeId, setTradeTypeId] = useState<TradeTypeId>('shiny_legendary_new_dex');
  const [friendshipLevel, setFriendshipLevel] = useState<FriendshipLevel>('best');
  const [balanceText, setBalanceText] = useState<string>('200000');

  const stardustBalance = parseBalanceInput(balanceText);

  const result = useMemo(
    () => calculatePokemonGoTrade(tradeTypeId, friendshipLevel, stardustBalance),
    [tradeTypeId, friendshipLevel, stardustBalance]
  );

  const handleReset = () => {
    setTradeTypeId('shiny_legendary_new_dex');
    setFriendshipLevel('best');
    setBalanceText('200000');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Heart className="w-5 h-5 text-[var(--accent)]" />
                Trade Setup
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Select trade type, friendship tier, and your Stardust balance.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Trade Type Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Trade Type
            </span>
            <div className="space-y-2" role="radiogroup" aria-label="Trade type">
              {TRADE_TYPES.map((type) => {
                const selected = tradeTypeId === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTradeTypeId(type.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                        : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text)]">
                        {type.label}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold border ${
                          type.isSpecialTrade
                            ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                            : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {type.isSpecialTrade ? 'Special Trade (1/day)' : 'Standard Trade'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--muted)] mt-1">
                      {type.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Friendship Level */}
          <div>
            <span className="block text-sm font-medium text-[var(--text-soft)] mb-2">
              Friendship Level
            </span>
            <div
              className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2"
              role="group"
              aria-label="Friendship level"
            >
              {FRIENDSHIP_LEVELS.map((tier) => {
                const active = friendshipLevel === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setFriendshipLevel(tier.id)}
                    aria-pressed={active}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors min-h-[48px] ${
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    <div className="text-xs font-semibold">{tier.label}</div>
                    <div className="text-[11px] text-[var(--muted)]">{tier.daysNote}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stardust Balance Input */}
          <div>
            <label
              htmlFor="pogo-stardust-balance"
              className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
            >
              Your Stardust Balance
            </label>
            <input
              id="pogo-stardust-balance"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              value={balanceText}
              onChange={(e) => setBalanceText(e.target.value)}
              aria-invalid={!result.validBalance}
              className={`field w-full min-h-[44px] font-mono tabular-nums ${
                !result.validBalance ? 'border-rose-500/70' : ''
              }`}
            />
            {!result.validBalance && result.balanceError && (
              <p role="alert" className="text-xs text-rose-300 mt-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {result.balanceError}
              </p>
            )}
            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {[
                { label: '50K', val: '50000' },
                { label: '200K', val: '200000' },
                { label: '500K', val: '500000' },
                { label: '1M', val: '1000000' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setBalanceText(preset.val)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] py-1.5 text-xs font-medium text-[var(--text-soft)] hover:border-[var(--primary)]/40 hover:text-[var(--text)] transition-colors min-h-[36px]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
                Trade Cost Summary
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.tradeType.label} · {result.friendship.label}
              </p>
            </div>
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                result.tradeType.isSpecialTrade
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              }`}
            >
              {result.tradeType.isSpecialTrade
                ? 'Special Trade (1/day limit)'
                : 'Regular Trade (up to 100/day)'}
            </span>
          </div>

          {/* 3 Primary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-soft)]">
                <Coins className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                Stardust Cost
              </div>
              <div
                data-testid="pogo-trade-cost"
                className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
              >
                {formatNumber(result.stardustCost)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                Per trainer per trade
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                <Tag className="w-3.5 h-3.5 text-emerald-300" />
                Savings vs Good Friends
              </div>
              <div
                data-testid="pogo-trade-savings"
                className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums"
              >
                {formatNumber(result.savingsVsGood)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                {result.discountPctVsGood > 0
                  ? `${result.discountPctVsGood.toFixed(0)}% discount off ${formatNumber(result.goodFriendsCost)}`
                  : 'Baseline Good Friends rate (0% off)'}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="text-xs text-[var(--muted)]">Trades Affordable</div>
              <div
                data-testid="pogo-trades-affordable"
                className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
              >
                {result.validBalance ? formatNumber(result.tradesAffordable) : '—'}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                {!result.validBalance
                  ? 'Enter a valid Stardust balance'
                  : result.tradesAffordable > 0
                    ? `${formatNumber(result.leftoverStardust)} Stardust leftover`
                    : `Need ${formatNumber(result.shortfallForOneTrade)} more Stardust`}
              </div>
            </div>
          </div>

          {/* Plain Explanation of Special Trades */}
          <div
            className={`rounded-xl border p-4 flex items-start gap-2.5 text-xs ${
              result.tradeType.isSpecialTrade
                ? 'border-amber-500/35 bg-amber-500/10 text-amber-100'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)]'
            }`}
          >
            <CalendarClock
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                result.tradeType.isSpecialTrade ? 'text-amber-300' : 'text-[var(--primary-light)]'
              }`}
            />
            <div className="space-y-1.5 leading-relaxed">
              <div className="font-semibold text-[var(--text)]">
                What Counts as a Special Trade? (1 per Day Limit)
              </div>
              <p className="text-[var(--text-soft)]">
                A <strong>Special Trade</strong> is any trade involving a <strong>Shiny</strong>,{' '}
                <strong>Legendary / Ultra Beast</strong>, <strong>Purified Pokémon</strong>, or{' '}
                <strong>any Pokémon not yet registered in your Pokédex</strong> (including new forms
                or costumes). Each trainer can normally complete only{' '}
                <strong>1 Special Trade per day</strong>, whereas regular already-owned Pokémon allow
                up to 100 standard trades per day.
                {result.tradeType.isSpecialTrade &&
                  result.validBalance &&
                  result.tradesAffordable > 1 && (
                    <>
                      {' '}
                      At 1 Special Trade per day, {formatNumber(result.tradesAffordable)} trades
                      would take {formatNumber(result.tradesAffordable)} days.
                    </>
                  )}
              </p>
            </div>
          </div>

          {/* Full Cost Matrix Table */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text)]">
                Full Trade Stardust Cost Table
              </h3>
              <span className="text-[11px] text-[var(--muted)]">
                Selected cell highlighted · tap any cost to switch
              </span>
            </div>

            {/* Mobile Cost Cards */}
            <div className="space-y-2.5 md:hidden">
              {TRADE_TYPES.map((type) => {
                const rowActive = type.id === tradeTypeId;
                return (
                  <div
                    key={type.id}
                    className={`rounded-xl border p-3 space-y-2 ${
                      rowActive
                        ? 'border-[var(--primary)]/50 bg-[var(--primary)]/10'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text)]">
                        {type.shortLabel}
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          type.isSpecialTrade ? 'text-amber-300' : 'text-emerald-300'
                        }`}
                      >
                        {type.isSpecialTrade ? 'Special (1/day)' : 'Standard'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {FRIENDSHIP_LEVELS.map((tier) => {
                        const cellActive = rowActive && tier.id === friendshipLevel;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => {
                              setTradeTypeId(type.id);
                              setFriendshipLevel(tier.id);
                            }}
                            className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                              cellActive
                                ? 'border-2 border-[var(--primary)] bg-[var(--primary)]/25 text-[var(--text)] font-bold'
                                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)]'
                            }`}
                          >
                            <div className="text-[10px] text-[var(--muted)]">{tier.label}</div>
                            <div className="text-xs font-mono tabular-nums mt-0.5 flex items-center gap-1">
                              {cellActive && (
                                <CheckCircle2 className="w-3 h-3 text-[var(--primary-light)] shrink-0" />
                              )}
                              {formatNumber(type.costs[tier.id])}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Full Matrix Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                    <th className="py-2 pr-3 font-medium">Trade Type</th>
                    {FRIENDSHIP_LEVELS.map((tier) => (
                      <th
                        key={tier.id}
                        className={`py-2 px-2 font-medium text-right ${
                          tier.id === friendshipLevel ? 'text-[var(--primary-light)] font-semibold' : ''
                        }`}
                      >
                        {tier.shortLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {TRADE_TYPES.map((type) => {
                    const rowActive = type.id === tradeTypeId;
                    return (
                      <tr
                        key={type.id}
                        className={rowActive ? 'bg-[var(--primary)]/10' : ''}
                      >
                        <td className="py-2.5 pr-3 font-medium text-[var(--text)] whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span>{type.shortLabel}</span>
                            {type.isSpecialTrade && (
                              <span className="text-[10px] text-amber-300">(Special)</span>
                            )}
                          </div>
                        </td>
                        {FRIENDSHIP_LEVELS.map((tier) => {
                          const cellActive = rowActive && tier.id === friendshipLevel;
                          return (
                            <td key={tier.id} className="py-1.5 px-1 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setTradeTypeId(type.id);
                                  setFriendshipLevel(tier.id);
                                }}
                                aria-current={cellActive ? 'true' : undefined}
                                className={`w-full rounded-md px-2 py-1.5 font-mono tabular-nums text-right transition-colors ${
                                  cellActive
                                    ? 'border-2 border-[var(--primary)] bg-[var(--primary)]/25 text-[var(--text)] font-bold'
                                    : tier.id === friendshipLevel
                                      ? 'bg-[var(--primary)]/5 text-[var(--text)] hover:bg-[var(--surface-raised)]'
                                      : 'text-[var(--text-soft)] hover:bg-[var(--surface-raised)]'
                                }`}
                              >
                                <span className="inline-flex items-center justify-end gap-1">
                                  {cellActive && (
                                    <CheckCircle2 className="w-3 h-3 text-[var(--primary-light)] shrink-0" />
                                  )}
                                  {formatNumber(type.costs[tier.id])}
                                </span>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
