/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Percent, DollarSign, Clock, Store, Info } from 'lucide-react';

export type UgcSaleLocation = 'marketplace' | 'other-experience' | 'own-experience';

export const UGC_DEVEX_RATE_USD = 0.0038;
export const UGC_DEVEX_MIN_ROBUX = 30000;
export const UGC_ESCROW_DAYS = 30;

export const MARKETPLACE_PROGRESSIVE_TIERS = [
  { minMultiple: 1, label: '1×', creatorPct: 30 },
  { minMultiple: 1.3, label: '1.3×', creatorPct: 37 },
  { minMultiple: 1.5, label: '1.5×', creatorPct: 41 },
  { minMultiple: 2, label: '2×', creatorPct: 50 },
  { minMultiple: 2.5, label: '2.5×', creatorPct: 57 },
  { minMultiple: 3, label: '3×', creatorPct: 62 },
  { minMultiple: 4, label: '4×', creatorPct: 67 },
  { minMultiple: 6, label: '6×+', creatorPct: 70 },
] as const;

export function getMarketplaceCreatorSharePct(itemPrice: number, priceFloor: number): number {
  const safePrice = Math.max(0, Math.floor(Number.isFinite(itemPrice) ? itemPrice : 0));
  const safeFloor = Math.max(1, Math.floor(Number.isFinite(priceFloor) ? priceFloor : 1));

  if (safePrice >= safeFloor * 6) return 70;
  if (safePrice >= safeFloor * 4) return 67;
  if (safePrice >= safeFloor * 3) return 62;
  if (safePrice * 10 >= safeFloor * 25) return 57;
  if (safePrice >= safeFloor * 2) return 50;
  if (safePrice * 10 >= safeFloor * 15) return 41;
  if (safePrice * 10 >= safeFloor * 13) return 37;
  return 30;
}

export function calculateUgcRoyalty(
  itemPrice: number,
  salesQuantity: number,
  location: UgcSaleLocation,
  priceFloor: number = 100
) {
  const safePrice = Math.max(0, Math.floor(Number.isFinite(itemPrice) ? itemPrice : 0));
  const safeQty = Math.max(1, Math.floor(Number.isFinite(salesQuantity) ? salesQuantity : 1));
  const safeFloor = Math.max(1, Math.floor(Number.isFinite(priceFloor) ? priceFloor : 1));
  const floorMultiple = safePrice / safeFloor;

  const creatorRatePct =
    location === 'own-experience'
      ? 70
      : location === 'other-experience'
      ? 30
      : getMarketplaceCreatorSharePct(safePrice, safeFloor);
  const experienceOwnerRatePct = location === 'other-experience' ? 40 : 0;
  const robloxSharePct = location === 'marketplace' ? 100 - creatorRatePct : 30;

  const creatorPerSale = Math.floor((safePrice * creatorRatePct) / 100);
  const creatorTotal = creatorPerSale * safeQty;
  const grossTotal = safePrice * safeQty;
  const experienceOwnerTotal = Math.floor((safePrice * experienceOwnerRatePct) / 100) * safeQty;
  const robloxShareTotal = grossTotal - creatorTotal - experienceOwnerTotal;
  const devexUsdEstimate = creatorTotal * UGC_DEVEX_RATE_USD;

  return {
    itemPrice: safePrice,
    priceFloor: safeFloor,
    floorMultiple,
    isBelowFloor: safePrice < safeFloor,
    salesQuantity: safeQty,
    location,
    creatorRatePct,
    experienceOwnerRatePct,
    robloxSharePct,
    creatorPerSale,
    creatorTotal,
    grossTotal,
    experienceOwnerTotal,
    robloxShareTotal,
    devexUsdEstimate
  };
}

export default function RobloxUgcCalculator() {
  const [itemPrice, setItemPrice] = useState<number>(100);
  const [priceFloor, setPriceFloor] = useState<number>(100);
  const [salesQuantity, setSalesQuantity] = useState<number>(1);
  const [location, setLocation] = useState<UgcSaleLocation>('marketplace');

  const result = useMemo(
    () => calculateUgcRoyalty(itemPrice, salesQuantity, location, priceFloor),
    [itemPrice, salesQuantity, location, priceFloor]
  );

  const locationOptions: { id: UgcSaleLocation; title: string; subtitle: string }[] = [
    {
      id: 'marketplace',
      title: 'Marketplace (Avatar Shop)',
      subtitle: 'Progressive 30%–70% to item creator based on price vs price floor'
    },
    {
      id: 'other-experience',
      title: "In Someone Else's Experience",
      subtitle: '30% to item creator + 40% to experience owner (30% Roblox)'
    },
    {
      id: 'own-experience',
      title: 'In My Own Experience',
      subtitle: '30% creator + 40% experience owner = 70% combined (30% Roblox)'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-6">
        {/* Sale Location Selector */}
        <div className="space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
            <Store className="w-4 h-4" />
            Select Where the UGC Item Is Sold
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {locationOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLocation(opt.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                  location === opt.id
                    ? 'bg-rose-500/20 border-rose-500/70 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <span className="text-xs font-bold block">{opt.title}</span>
                <span className="text-[11px] text-zinc-400 leading-snug block">{opt.subtitle}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Inputs */}
        <div className={`grid grid-cols-1 gap-4 ${location === 'marketplace' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-2.5">
            <label htmlFor="ugc-price-input" className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
              Item Price (Robux)
            </label>
            <input
              id="ugc-price-input"
              type="number"
              min={0}
              value={itemPrice}
              onChange={(e) => setItemPrice(Math.max(0, parseInt(e.target.value, 10) || 0))}
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white font-mono text-base focus:outline-none focus:border-emerald-500"
            />
            <div className="flex flex-wrap gap-1.5">
              {[100, 150, 200, 300, 600].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setItemPrice(preset)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                >
                  {preset} R$
                </button>
              ))}
            </div>
          </div>

          {location === 'marketplace' && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="ugc-floor-input" className="text-xs font-bold uppercase tracking-wider text-rose-400 block">
                  Item Price Floor (Robux)
                </label>
                <span className="text-[11px] font-mono font-bold text-rose-300">
                  {result.floorMultiple.toFixed(2)}× floor
                </span>
              </div>
              <input
                id="ugc-floor-input"
                type="number"
                min={1}
                value={priceFloor}
                onChange={(e) => setPriceFloor(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white font-mono text-base focus:outline-none focus:border-rose-500"
              />
              <div className="flex flex-wrap gap-1.5">
                {[50, 75, 95, 100, 150].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPriceFloor(preset)}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                  >
                    {preset} R$
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-2.5">
            <label htmlFor="ugc-sales-input" className="text-xs font-bold uppercase tracking-wider text-cyan-400 block">
              Sales Quantity
            </label>
            <input
              id="ugc-sales-input"
              type="number"
              min={1}
              value={salesQuantity}
              onChange={(e) => setSalesQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white font-mono text-base focus:outline-none focus:border-cyan-500"
            />
            <div className="flex flex-wrap gap-1.5">
              {[1, 10, 100, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSalesQuantity(preset)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                >
                  {preset.toLocaleString()} {preset === 1 ? 'sale' : 'sales'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Progressive Marketplace Tier Indicator */}
        {location === 'marketplace' && (
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-zinc-200">
                Marketplace Progressive Creator Share ({result.floorMultiple.toFixed(2)}× Price Floor)
              </span>
              <span className="font-mono text-emerald-400 font-bold">
                Creator: {result.creatorRatePct}% · Roblox Fee: {result.robloxSharePct}%
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {MARKETPLACE_PROGRESSIVE_TIERS.map((tier) => {
                const isActive = result.creatorRatePct === tier.creatorPct;
                return (
                  <div
                    key={tier.label}
                    className={`rounded-lg border px-2 py-1.5 text-center transition-colors ${
                      isActive
                        ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <span className="text-[10px] font-mono block">{tier.label}</span>
                    <span className="text-xs font-mono font-bold block">{tier.creatorPct}%</span>
                  </div>
                );
              })}
            </div>
            {result.isBelowFloor && (
              <p className="text-[11px] text-amber-400">
                Note: Item price ({result.itemPrice.toLocaleString()} R$) is below the {result.priceFloor.toLocaleString()} R$ price floor — using the base 30% creator share.
              </p>
            )}
          </div>
        )}

        {/* Result Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-zinc-950 border border-emerald-500/40 rounded-xl p-4 text-center">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block">
              Creator Earnings Per Sale ({result.creatorRatePct}%)
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-400 my-1 block">
              {result.creatorPerSale.toLocaleString()} R$
            </span>
            <span className="text-[11px] text-zinc-400 font-mono">
              From {result.itemPrice.toLocaleString()} R$ item price
            </span>
          </div>

          <div className="bg-zinc-950 border border-cyan-500/40 rounded-xl p-4 text-center">
            <span className="text-[10px] uppercase font-bold text-cyan-400 block">
              Total Creator Earnings ({result.salesQuantity.toLocaleString()} {result.salesQuantity === 1 ? 'Sale' : 'Sales'})
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-cyan-400 my-1 block">
              {result.creatorTotal.toLocaleString()} R$
            </span>
            <span className="text-[11px] text-zinc-400 font-mono">
              Gross revenue: {result.grossTotal.toLocaleString()} R$
            </span>
          </div>

          <div className="bg-zinc-950 border border-amber-500/40 rounded-xl p-4 text-center">
            <span className="text-[10px] uppercase font-bold text-amber-400 block">
              DevEx USD Estimate ($0.0038 / R$)
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-amber-400 my-1 block">
              ~${result.devexUsdEstimate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] text-zinc-400 font-mono">
              Estimate only (30,000 R$ min &amp; DevEx eligibility)
            </span>
          </div>
        </div>

        {/* Marketplace Fee & Escrow Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-start gap-2.5">
            <Percent className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-white block">Marketplace Progressive Share vs In-Experience</span>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                In the Marketplace, the <strong>creator share rises progressively</strong> above the item&apos;s price floor: from <strong>30% at 1×</strong> up to <strong>70% at 6×+ the floor</strong> (while Roblox&apos;s fee drops from 70% to 30%). In-experience sales stay flat at <strong>30% creator / 40% experience owner</strong> (or <strong>70%</strong> in your own experience).
              </p>
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-white block">30-Day Escrow Hold &amp; DevEx Eligibility</span>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                UGC commissions carry a <strong>30-day escrow hold</strong> before payout. USD values shown above are <strong>estimates</strong> at $0.0038/Robux — cashing out requires DevEx eligibility and at least <strong>30,000 Robux</strong>.
              </p>
            </div>
          </div>
        </div>

        {location === 'other-experience' && (
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs text-zinc-300">
            <Info className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              In-Experience Split Breakdown: <strong>{result.creatorTotal.toLocaleString()} R$ (30%)</strong> to item creator, <strong>{result.experienceOwnerTotal.toLocaleString()} R$ (40%)</strong> to experience owner, and <strong>{result.robloxShareTotal.toLocaleString()} R$ (30%)</strong> retained by Roblox.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
