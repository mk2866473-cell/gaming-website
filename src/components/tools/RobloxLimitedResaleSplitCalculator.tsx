/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Percent, ShieldCheck, UserCheck, Info, RotateCcw } from 'lucide-react';

export default function RobloxLimitedResaleSplitCalculator() {
  const [resalePrice, setResalePrice] = useState<number>(10000);
  const [isOriginalCreator, setIsOriginalCreator] = useState<boolean>(false);

  const calculation = useMemo(() => {
    const price = Math.max(0, Math.round(resalePrice || 0));
    const resellerAmount = Math.round(price * 0.5);
    const creatorAmount = Math.round(price * 0.1);
    const affiliateAmount = Math.round(price * 0.1);
    const robloxAmount = Math.round(price * 0.3);
    const combinedCreatorResellerAmount = Math.round(price * 0.6);

    return {
      price,
      resellerAmount,
      creatorAmount,
      affiliateAmount,
      robloxAmount,
      combinedCreatorResellerAmount,
      effectiveKeptAmount: isOriginalCreator ? combinedCreatorResellerAmount : resellerAmount,
      effectiveKeptPercent: isOriginalCreator ? 60 : 50
    };
  }, [resalePrice, isOriginalCreator]);

  return (
    <div className="space-y-6">
      {/* Quick Presets */}
      <div className="flex flex-wrap gap-2 items-center bg-[var(--bg)] p-3.5 rounded-xl border border-[var(--border)] text-xs">
        <span className="font-semibold text-[var(--text-soft)]">Quick Resale Prices:</span>
        {[1000, 2500, 5000, 10000, 25000, 50000, 100000].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setResalePrice(preset)}
            className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-colors cursor-pointer ${
              calculation.price === preset
                ? 'bg-[rgba(139,92,246,0.2)] border-[var(--primary)] text-white font-bold'
                : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-white border-[var(--border)]'
            }`}
          >
            {preset.toLocaleString()} R$
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setResalePrice(10000);
            setIsOriginalCreator(false);
          }}
          className="ml-auto px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--muted)] hover:text-[var(--text)] text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Main Input & Original Creator Toggle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <label
            htmlFor="resale-price-input"
            className="text-xs font-bold text-[var(--text-soft)] block uppercase tracking-wider"
          >
            Limited Item Resale Price (Robux)
          </label>
          <div className="relative">
            <input
              id="resale-price-input"
              aria-label="Limited Item Resale Price in Robux"
              type="number"
              min="0"
              step="1"
              value={resalePrice}
              onChange={(e) => setResalePrice(Math.max(0, Math.round(Number(e.target.value) || 0)))}
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3 text-2xl font-extrabold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--primary)] pl-12 tabular-nums"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-[var(--muted)] text-lg">
              R$
            </span>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Fixed 4-way split rounded to whole Robux: 50% Reseller · 10% Original Creator · 10% Seller-Affiliate · 30% Roblox.
          </p>
        </div>

        <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[var(--text-soft)] uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[var(--primary-light)]" />
              Creator Ownership Rule
            </span>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              When ON, you keep both the 50% reseller share and the 10% original creator commission for a 60% total payout.
            </p>
          </div>

          <label
            htmlFor="original-creator-toggle"
            className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
              isOriginalCreator
                ? 'bg-[rgba(139,92,246,0.15)] border-[var(--primary)] text-[var(--text)]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--primary)]'
            }`}
          >
            <span className="text-xs font-semibold leading-snug">
              I am the original creator reselling my own item
            </span>
            <input
              id="original-creator-toggle"
              aria-label="I am the original creator reselling my own item"
              type="checkbox"
              checked={isOriginalCreator}
              onChange={(e) => setIsOriginalCreator(e.target.checked)}
              className="w-4 h-4 accent-[var(--primary)] shrink-0 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Combined 60% Banner when Original Creator Toggle is ON */}
      {isOriginalCreator && (
        <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--primary-light)] block">
              Original Creator Resale Total (50% Reseller + 10% Creator = 60%)
            </span>
            <p className="text-xs text-[var(--text-soft)]">
              You collect both the reseller payout ({calculation.resellerAmount.toLocaleString()} R$) and the original creator commission ({calculation.creatorAmount.toLocaleString()} R$).
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <span className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--text)] tabular-nums">
              {calculation.combinedCreatorResellerAmount.toLocaleString()}
            </span>
            <span className="text-sm font-mono font-bold text-[var(--primary-light)] ml-1.5">
              R$ kept (60%)
            </span>
          </div>
        </div>
      )}

      {/* 4-Way Split Output Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Reseller 50% */}
        <div className="bg-[var(--bg)] border border-emerald-500/40 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">
              Reseller
            </span>
            <span className="text-[11px] font-mono font-bold text-emerald-400">50%</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 tabular-nums">
            {calculation.resellerAmount.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[var(--muted)]">R$</span>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            {isOriginalCreator ? 'Included in your 60% combined payout' : 'Paid to you as the seller'}
          </p>
        </div>

        {/* 2. Original Creator 10% */}
        <div
          className={`bg-[var(--bg)] rounded-xl p-4 space-y-1.5 border ${
            isOriginalCreator ? 'border-[var(--primary)]' : 'border-cyan-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-cyan-400">
              Original Creator
            </span>
            <span className="text-[11px] font-mono font-bold text-cyan-400">10%</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-400 tabular-nums">
            {calculation.creatorAmount.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[var(--muted)]">R$</span>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            {isOriginalCreator ? 'Collected by you (+10% bonus)' : 'Royalty to item creator'}
          </p>
        </div>

        {/* 3. Seller-Affiliate 10% */}
        <div className="bg-[var(--bg)] border border-amber-500/40 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
              Seller-Affiliate
            </span>
            <span className="text-[11px] font-mono font-bold text-amber-400">10%</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-400 tabular-nums">
            {calculation.affiliateAmount.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[var(--muted)]">R$</span>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Commission for sale affiliate
          </p>
        </div>

        {/* 4. Roblox 30% */}
        <div className="bg-[var(--bg)] border border-rose-500/40 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400">
              Roblox Platform
            </span>
            <span className="text-[11px] font-mono font-bold text-rose-400">30%</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-rose-400 tabular-nums">
            {calculation.robloxAmount.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[var(--muted)]">R$</span>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Platform marketplace fee
          </p>
        </div>
      </div>

      {/* Visual Split Bar */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
            <Percent className="w-3.5 h-3.5 text-[var(--primary-light)]" />
            Resale Payout Distribution ({calculation.price.toLocaleString()} R$ Gross)
          </span>
          <span className="font-mono font-bold text-[var(--text)] tabular-nums">
            You keep {calculation.effectiveKeptAmount.toLocaleString()} R$ ({calculation.effectiveKeptPercent}%)
          </span>
        </div>
        <div className="h-3 w-full rounded-full overflow-hidden flex bg-[var(--surface)] border border-[var(--border)]">
          <div
            style={{ width: '50%' }}
            className="bg-emerald-500/80 h-full"
            title="Reseller: 50%"
          />
          <div
            style={{ width: '10%' }}
            className={`${isOriginalCreator ? 'bg-[var(--primary)]' : 'bg-cyan-500/80'} h-full`}
            title="Original Creator: 10%"
          />
          <div
            style={{ width: '10%' }}
            className="bg-amber-500/80 h-full"
            title="Seller-Affiliate: 10%"
          />
          <div
            style={{ width: '30%' }}
            className="bg-rose-500/80 h-full"
            title="Roblox: 30%"
          />
        </div>
      </div>

      {/* Limited Resale Rules Notice */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs text-[var(--muted)] leading-relaxed">
        <div className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-[var(--text-soft)]">Resale-Only Rules:</strong> This 50% / 10% / 10% / 30% split applies only to resales of community-created Limited items where the original creator enabled reselling.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>
            Only active <strong className="text-[var(--text-soft)]">Roblox Premium</strong> members can resell Limiteds, and a newly purchased Limited can be held for up to <strong className="text-[var(--text-soft)]">30 days</strong> before it becomes eligible for resale.
          </span>
        </div>
      </div>
    </div>
  );
}
