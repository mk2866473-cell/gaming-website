/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Gem,
  Coins,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  ShoppingBag,
  Zap,
  Copy,
  Check,
  RotateCcw,
  DollarSign,
  ShieldCheck,
  Percent,
  HelpCircle,
  Award
} from 'lucide-react';

export interface GemPack {
  gems: number;
  usd: number;
  eur: number;
  gbp: number;
  cad: number;
  aud: number;
  label: string;
  scStoreGems: number; // +10% bonus in Supercell Store
  popular?: boolean;
  bestValue?: boolean;
}

export const GEM_PACKS: GemPack[] = [
  {
    gems: 30,
    usd: 1.99,
    eur: 2.29,
    gbp: 1.99,
    cad: 2.79,
    aud: 2.99,
    label: 'Pocket Stash',
    scStoreGems: 33,
  },
  {
    gems: 80,
    usd: 4.99,
    eur: 5.99,
    gbp: 4.99,
    cad: 6.99,
    aud: 7.99,
    label: 'Brawler Pouch',
    scStoreGems: 88,
  },
  {
    gems: 170,
    usd: 9.99,
    eur: 11.99,
    gbp: 9.99,
    cad: 13.99,
    aud: 14.99,
    label: 'Standard Bag',
    scStoreGems: 187,
    popular: true,
  },
  {
    gems: 360,
    usd: 19.99,
    eur: 23.99,
    gbp: 19.99,
    cad: 27.99,
    aud: 30.99,
    label: 'Heist Box',
    scStoreGems: 396,
  },
  {
    gems: 950,
    usd: 49.99,
    eur: 59.99,
    gbp: 49.99,
    cad: 69.99,
    aud: 79.99,
    label: 'Vault Chest',
    scStoreGems: 1045,
  },
  {
    gems: 2000,
    usd: 99.99,
    eur: 119.99,
    gbp: 99.99,
    cad: 139.99,
    aud: 159.99,
    label: 'Starr Safe',
    scStoreGems: 2200,
    bestValue: true,
  },
];

export interface ItemCostDef {
  id: string;
  name: string;
  gemCost: number;
  category: 'Progression' | 'Cosmetic' | 'Shop Trap';
  valueRating: 'S' | 'A' | 'B' | 'C' | 'F';
  coinEquiv: number;
  description: string;
  coinsPerGem: number;
}

export const PURCHASABLE_ITEMS: ItemCostDef[] = [
  {
    id: 'hypercharge-release',
    name: 'Hypercharge Release Offer',
    gemCost: 79,
    category: 'Progression',
    valueRating: 'S',
    coinEquiv: 5000,
    description: 'Direct 5,000 Coin Hypercharge bypass for 79 gems upon initial brawler release.',
    coinsPerGem: 63.29,
  },
  {
    id: 'skin-rare',
    name: 'Rare Skin',
    gemCost: 29,
    category: 'Cosmetic',
    valueRating: 'A',
    coinEquiv: 0,
    description: 'Entry-tier recolor skin (can alternatively be bought for 1,000 Bling).',
    coinsPerGem: 0,
  },
  {
    id: 'skin-super-rare',
    name: 'Super Rare Skin',
    gemCost: 79,
    category: 'Cosmetic',
    valueRating: 'B',
    coinEquiv: 0,
    description: 'Custom model, textures, and minor animations (or 2,750 Bling).',
    coinsPerGem: 0,
  },
  {
    id: 'skin-epic',
    name: 'Epic Skin',
    gemCost: 149,
    category: 'Cosmetic',
    valueRating: 'B',
    coinEquiv: 0,
    description: 'Full custom effects, animations, pins & defeat animation (or 5,000 Bling).',
    coinsPerGem: 0,
  },
  {
    id: 'skin-mythic',
    name: 'Mythic Skin',
    gemCost: 199,
    category: 'Cosmetic',
    valueRating: 'A',
    coinEquiv: 0,
    description: 'Gem-exclusive premium overhaul, custom voicelines, model transformation.',
    coinsPerGem: 0,
  },
  {
    id: 'skin-legendary',
    name: 'Legendary Skin',
    gemCost: 299,
    category: 'Cosmetic',
    valueRating: 'A',
    coinEquiv: 0,
    description: 'Top-tier cosmetic flex with exclusive pins, spray, profile icon & custom voice.',
    coinsPerGem: 0,
  },
  {
    id: 'shop-coins-small',
    name: 'Direct Shop: 400 Coins',
    gemCost: 50,
    category: 'Shop Trap',
    valueRating: 'F',
    coinEquiv: 400,
    description: 'Direct shop coin conversion. Extreme coin inefficiency compared to Hypercharges.',
    coinsPerGem: 8.0,
  },
  {
    id: 'shop-coins-med',
    name: 'Direct Shop: 1,200 Coins',
    gemCost: 140,
    category: 'Shop Trap',
    valueRating: 'F',
    coinEquiv: 1200,
    description: 'Direct coin buy. ~7.4x worse coin yield per gem than 79-gem Hypercharges.',
    coinsPerGem: 8.57,
  },
  {
    id: 'shop-coins-large',
    name: 'Direct Shop: 2,600 Coins',
    gemCost: 280,
    category: 'Shop Trap',
    valueRating: 'F',
    coinEquiv: 2600,
    description: 'Direct bulk coins. Still ~6.8x worse than buying Hypercharges for 79 gems.',
    coinsPerGem: 9.29,
  },
];

type Currency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD';

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  AUD: 'A$',
};

export default function BrawlStarsGemCalculator() {
  const [gemAmount, setGemAmount] = useState<number>(170);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('USD');
  const [activeTab, setActiveTab] = useState<'buying-power' | 'pack-valuator' | 'coin-pass-math' | 'tier-list'>('buying-power');
  const [copied, setCopied] = useState<boolean>(false);

  // Quick preset gem amounts
  const presets = [30, 79, 149, 170, 199, 299, 500];

  // Buying power computations
  const buyingPower = useMemo(() => {
    const validGems = Math.max(0, gemAmount || 0);

    // Hypercharge breakdown
    const hyperchargesCount = Math.floor(validGems / 79);
    const hyperchargeCoinsUnlocked = hyperchargesCount * 5000;
    const hyperchargeRemainder = validGems % 79;
    const gemsToNextHypercharge = validGems === 0 ? 79 : (79 - (validGems % 79)) % 79;

    // Skin options
    const rareSkinsCount = Math.floor(validGems / 29);
    const superRareSkinsCount = Math.floor(validGems / 79);
    const epicSkinsCount = Math.floor(validGems / 149);
    const mythicSkinsCount = Math.floor(validGems / 199);
    const legendarySkinsCount = Math.floor(validGems / 299);

    // Direct shop coin comparison (if spent at ~8.5 coins/gem average)
    const directShopCoinsEst = Math.round(validGems * 8.57);
    const hyperchargeCoinsPotential = Math.round((validGems / 79) * 5000);
    const coinLossVsHypercharge = Math.max(0, hyperchargeCoinsPotential - directShopCoinsEst);

    // Milestones check
    const milestones = [
      { name: 'Rare Skin (29g)', cost: 29 },
      { name: 'Hypercharge Offer (79g)', cost: 79 },
      { name: 'Epic Skin (149g)', cost: 149 },
      { name: 'Mythic Skin (199g)', cost: 199 },
      { name: 'Legendary Skin (299g)', cost: 299 },
    ].map(m => ({
      ...m,
      achieved: validGems >= m.cost,
      gemsNeeded: Math.max(0, m.cost - validGems),
    }));

    return {
      validGems,
      hyperchargesCount,
      hyperchargeCoinsUnlocked,
      hyperchargeRemainder,
      gemsToNextHypercharge,
      rareSkinsCount,
      superRareSkinsCount,
      epicSkinsCount,
      mythicSkinsCount,
      legendarySkinsCount,
      directShopCoinsEst,
      hyperchargeCoinsPotential,
      coinLossVsHypercharge,
      milestones,
    };
  }, [gemAmount]);

  // Pack valuator table computations
  const packTable = useMemo(() => {
    return GEM_PACKS.map(pack => {
      let cost = pack.usd;
      if (selectedCurrency === 'EUR') cost = pack.eur;
      if (selectedCurrency === 'GBP') cost = pack.gbp;
      if (selectedCurrency === 'CAD') cost = pack.cad;
      if (selectedCurrency === 'AUD') cost = pack.aud;

      const costPerGemInApp = cost / pack.gems;
      const costPerGemScStore = cost / pack.scStoreGems;
      const savingsPct = ((costPerGemInApp - costPerGemScStore) / costPerGemInApp) * 100;

      return {
        ...pack,
        cost,
        costPerGemInApp,
        costPerGemScStore,
        savingsPct,
      };
    });
  }, [selectedCurrency]);

  const handleCopyPlan = () => {
    const sym = CURRENCY_SYMBOLS[selectedCurrency];
    const text = [
      `⭐ BRAWL STARS GEM VALUATION PLAN ⭐`,
      `Gem Balance: ${buyingPower.validGems} Gems`,
      ``,
      `--- BUYING POWER & EQUIVALENCE ---`,
      `• Hypercharge 79g Offers: ${buyingPower.hyperchargesCount} (Unlocks ${buyingPower.hyperchargeCoinsUnlocked.toLocaleString()} Coins of value)`,
      `• Leftover Gems after Hypercharges: ${buyingPower.hyperchargeRemainder} gems`,
      `• Rare Skins (29g): Up to ${buyingPower.rareSkinsCount}`,
      `• Super Rare Skins (79g): Up to ${buyingPower.superRareSkinsCount}`,
      `• Epic Skins (149g): Up to ${buyingPower.epicSkinsCount}`,
      `• Mythic Skins (199g): Up to ${buyingPower.mythicSkinsCount}`,
      `• Legendary Skins (299g): Up to ${buyingPower.legendarySkinsCount}`,
      ``,
      `--- COIN CONVERSION TRAP WARNING ---`,
      `• Direct Shop Coin Value: ~${buyingPower.directShopCoinsEst.toLocaleString()} Coins (at ~8.57 coins/gem)`,
      `• Hypercharge Route Value: ~${buyingPower.hyperchargeCoinsPotential.toLocaleString()} Coins (at 63.29 coins/gem)`,
      `• Value Difference: Lost ~${buyingPower.coinLossVsHypercharge.toLocaleString()} Coins if buying direct shop coins!`,
      ``,
      `--- SUPERCELL STORE BONUS ---`,
      `• Supercell Store provides +10% bonus gems on all pack purchases for the same ${sym} price.`,
      `*Prices are reference estimates that vary by country, store tax, and promotions.*`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleReset = () => {
    setGemAmount(170);
    setSelectedCurrency('USD');
  };

  const currencySymbol = CURRENCY_SYMBOLS[selectedCurrency];

  return (
    <div className="space-y-6">
      {/* Top Banner / Disclaimer */}
      <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/20 text-slate-300 text-xs sm:text-sm flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-200">
            Brawl Stars Gem Economy Valuator & Progression Guide
          </p>
          <p className="text-slate-400 leading-relaxed">
            Gems are Brawl Stars’ premium currency. Spend them efficiently on <strong>79-Gem Hypercharge releases</strong> (63.3 coins/gem) or <strong>Gem-Exclusive Skins</strong> (Mythic/Legendary). Avoid direct shop coin purchases, which return as low as ~8 coins per gem.
          </p>
        </div>
      </div>

      {/* Main Interactive Controls Box */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 to-emerald-500/20 border border-amber-500/30 flex items-center justify-center">
              <Gem className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Gem Calculator & Purchasing Power
              </h2>
              <p className="text-xs text-slate-400">
                Input your gem count to view buying power, milestone gaps, and conversion values
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyPlan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700/60 transition"
              title="Copy Gem Breakdown to Clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Plan'}
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800/60 hover:bg-zinc-700/60 text-slate-400 hover:text-slate-200 border border-zinc-700/40 transition"
              title="Reset to default 170 gems"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Input & Presets */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-6 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Current or Target Gems
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="99999"
                value={gemAmount}
                onChange={e => setGemAmount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-mono text-base font-bold focus:outline-none focus:border-amber-400 transition"
                placeholder="e.g. 170"
              />
              <Gem className="w-5 h-5 text-amber-400 absolute left-3 top-3" />
            </div>
          </div>

          <div className="md:col-span-6 space-y-2">
            <span className="block text-xs font-semibold text-slate-400">Quick Presets</span>
            <div className="flex flex-wrap gap-1.5">
              {presets.map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setGemAmount(amt)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition border ${
                    gemAmount === amt
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold'
                      : 'bg-zinc-800/60 border-zinc-700/60 text-slate-300 hover:bg-zinc-700 hover:text-white'
                  }`}
                >
                  {amt} Gems
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Highlight Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
              <Zap className="w-3.5 h-3.5" />
              Hypercharges Afforded
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">
              {buyingPower.hyperchargesCount}
              <span className="text-xs font-normal text-slate-400 ml-1">
                ({buyingPower.hyperchargesCount > 0 ? `${buyingPower.hyperchargesCount * 79}g` : '0g'})
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Unlocks {buyingPower.hyperchargeCoinsUnlocked.toLocaleString()} Coin value
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <Coins className="w-3.5 h-3.5" />
              Peak Coin Efficiency
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-300 mt-1">
              63.3
              <span className="text-xs font-normal text-slate-400 ml-1">coins/gem</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              via 79-Gem Hypercharges
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-rose-400 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" />
              Direct Shop Trap
            </div>
            <div className="text-xl sm:text-2xl font-black text-rose-300 mt-1">
              ~8.5
              <span className="text-xs font-normal text-slate-400 ml-1">coins/gem</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              7.4x lower progression yield
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-violet-400 font-medium">
              <ShoppingBag className="w-3.5 h-3.5" />
              Next Milestone
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">
              {buyingPower.milestones.find(m => !m.achieved) ? (
                <>
                  +{buyingPower.milestones.find(m => !m.achieved)?.gemsNeeded}
                  <span className="text-xs font-normal text-slate-400 ml-1">gems</span>
                </>
              ) : (
                <span className="text-emerald-400 text-sm">All Tiers Met</span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 truncate">
              for {buyingPower.milestones.find(m => !m.achieved)?.name || 'Legendary Skin'}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800/80">
          <button
            type="button"
            onClick={() => setActiveTab('buying-power')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'buying-power'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-zinc-800/50 text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            What {buyingPower.validGems} Gems Can Buy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pack-valuator')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'pack-valuator'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-zinc-800/50 text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            Gem Packs & Store Bonus
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('coin-pass-math')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'coin-pass-math'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-zinc-800/50 text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Brawl Pass vs Gem Math
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tier-list')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'tier-list'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-zinc-800/50 text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Award className="w-4 h-4" />
            Best-Value Recommendations
          </button>
        </div>

        {/* TAB 1: BUYING POWER BREAKDOWN */}
        {activeTab === 'buying-power' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Cosmetics Affordability */}
              <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Skin Tier Affordability
                  </h3>
                  <span className="text-[11px] text-slate-500">Max single-tier items</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-zinc-900 border border-zinc-800/70">
                    <span className="text-slate-300">Rare Skins (29 Gems)</span>
                    <span className="font-mono font-bold text-amber-300">
                      {buyingPower.rareSkinsCount} skin{buyingPower.rareSkinsCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-zinc-900 border border-zinc-800/70">
                    <span className="text-slate-300">Super Rare Skins (79 Gems)</span>
                    <span className="font-mono font-bold text-amber-300">
                      {buyingPower.superRareSkinsCount} skin{buyingPower.superRareSkinsCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-zinc-900 border border-zinc-800/70">
                    <span className="text-slate-300">Epic Skins (149 Gems)</span>
                    <span className="font-mono font-bold text-amber-300">
                      {buyingPower.epicSkinsCount} skin{buyingPower.epicSkinsCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-zinc-900 border border-zinc-800/70">
                    <span className="text-slate-300">Mythic Skins (199 Gems · Gem Exclusive)</span>
                    <span className="font-mono font-bold text-amber-300">
                      {buyingPower.mythicSkinsCount} skin{buyingPower.mythicSkinsCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-zinc-900 border border-zinc-800/70">
                    <span className="text-slate-300">Legendary Skins (299 Gems · Gem Exclusive)</span>
                    <span className="font-mono font-bold text-amber-300">
                      {buyingPower.legendarySkinsCount} skin{buyingPower.legendarySkinsCount === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progression vs Trap Comparison */}
              <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-emerald-400" />
                    Coin Efficiency Comparison
                  </h3>
                  <span className="text-[11px] text-slate-500">Progression ROI</span>
                </div>

                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
                    <span>Hypercharge Release Route (Optimal)</span>
                    <span>~63.3 coins/gem</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Buying {buyingPower.hyperchargesCount} Hypercharge offer{buyingPower.hyperchargesCount === 1 ? '' : 's'} yields{' '}
                    <strong className="text-emerald-300">
                      {buyingPower.hyperchargeCoinsUnlocked.toLocaleString()} Coins
                    </strong>{' '}
                    in value with {buyingPower.hyperchargeRemainder} gems leftover.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-500/30 space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-rose-300">
                    <span>Direct Shop Coins (Severe Loss)</span>
                    <span>~8.5 coins/gem</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Dumping all {buyingPower.validGems} gems on shop coins yields only ~
                    <strong className="text-rose-300">
                      {buyingPower.directShopCoinsEst.toLocaleString()} Coins
                    </strong>. You forfeit approx.{' '}
                    <strong className="text-rose-400">
                      {buyingPower.coinLossVsHypercharge.toLocaleString()} Coins
                    </strong>{' '}
                    in purchasing leverage!
                  </p>
                </div>
              </div>
            </div>

            {/* Milestones Progress Bar Table */}
            <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                Target Milestone Gaps
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {buyingPower.milestones.map(m => {
                  const pct = Math.min(100, Math.round((buyingPower.validGems / m.cost) * 100));
                  return (
                    <div
                      key={m.name}
                      className={`p-3 rounded-lg border transition ${
                        m.achieved
                          ? 'bg-emerald-950/20 border-emerald-500/30'
                          : 'bg-zinc-900 border-zinc-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-white">{m.name}</span>
                        {m.achieved ? (
                          <span className="text-[10px] font-bold text-emerald-400">UNLOCKED</span>
                        ) : (
                          <span className="text-[10px] text-slate-400">-{m.gemsNeeded}g</span>
                        )}
                      </div>
                      <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden my-1.5">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            m.achieved ? 'bg-emerald-400' : 'bg-amber-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>{pct}%</span>
                        <span>{m.cost} gems</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PACK VALUATOR & SUPERCELL STORE BONUS */}
        {activeTab === 'pack-valuator' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-slate-200">
                  Select Regional Currency (Reference Samples)
                </span>
                <p className="text-[11px] text-slate-400">
                  Prices are typical base retail figures. Real-world charges vary with local sales tax, VAT, and platform fees.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(['USD', 'EUR', 'GBP', 'CAD', 'AUD'] as Currency[]).map(cur => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setSelectedCurrency(cur)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition border ${
                      selectedCurrency === cur
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-zinc-900 border-zinc-700/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cur} ({CURRENCY_SYMBOLS[cur]})
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-950/90 text-slate-400 font-semibold border-b border-zinc-800">
                  <tr>
                    <th className="py-3 px-4">Pack Name</th>
                    <th className="py-3 px-4">In-App Gems</th>
                    <th className="py-3 px-4">Supercell Store (+10%)</th>
                    <th className="py-3 px-4">Price ({selectedCurrency})</th>
                    <th className="py-3 px-4">In-App Cost / Gem</th>
                    <th className="py-3 px-4">Store Cost / Gem</th>
                    <th className="py-3 px-4">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-slate-300">
                  {packTable.map(pack => (
                    <tr
                      key={pack.gems}
                      className={`hover:bg-zinc-800/40 transition ${
                        pack.bestValue ? 'bg-amber-950/20' : pack.popular ? 'bg-violet-950/15' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-semibold text-white">
                        <div className="flex items-center gap-1.5">
                          {pack.label}
                          {pack.popular && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 font-bold">
                              Popular
                            </span>
                          )}
                          {pack.bestValue && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                              Best Rate
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-amber-300">
                        {pack.gems}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                        {pack.scStoreGems} <span className="text-[10px] text-emerald-500 font-normal">(+10%)</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-white">
                        {currencySymbol}{pack.cost.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-400">
                        {currencySymbol}{pack.costPerGemInApp.toFixed(4)}
                      </td>
                      <td className="py-3 px-4 font-mono text-emerald-300 font-semibold">
                        {currencySymbol}{pack.costPerGemScStore.toFixed(4)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            pack.gems >= 950
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : pack.gems >= 170
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-zinc-800 text-slate-400'
                          }`}
                        >
                          {pack.gems >= 950 ? 'Bulk Tier' : pack.gems >= 170 ? 'Standard Tier' : 'Entry Tier'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800 text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                <Percent className="w-3.5 h-3.5" />
                Why the Official Supercell Store Matters
              </div>
              <p className="leading-relaxed">
                Supercell’s web store bypasses Apple and Google 30% platform cuts, allowing them to award <strong>+10% more bonus gems</strong> on every bundle for the identical retail price (e.g. 187 gems instead of 170 for {currencySymbol}9.99). Never buy packs inside the in-game app if you have access to the Supercell Store.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: BRAWL PASS & PROGRESSION VALUE MATH */}
        {activeTab === 'coin-pass-math' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Brawl Pass Direct Purchase Value
                    </h3>
                    <p className="text-[11px] text-slate-400">Monthly progression benchmark</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex justify-between p-2 rounded bg-zinc-900 border border-zinc-800">
                    <span>Retail Price (USD approx)</span>
                    <span className="font-bold text-white">$6.99 (Pass) / $9.99 (Plus)</span>
                  </div>
                  <div className="flex justify-between p-2 rounded bg-zinc-900 border border-zinc-800">
                    <span>Extra Coins Awarded</span>
                    <span className="font-bold text-emerald-400">+8,000 Coins (+11,000 Plus)</span>
                  </div>
                  <div className="flex justify-between p-2 rounded bg-zinc-900 border border-zinc-800">
                    <span>Extra Power Points</span>
                    <span className="font-bold text-amber-300">+2,000 PP (+3,500 Plus)</span>
                  </div>
                  <div className="flex justify-between p-2 rounded bg-zinc-900 border border-zinc-800">
                    <span>Extra Credits & Bling</span>
                    <span className="font-bold text-violet-300">+1,000 Credits · +2,200 Bling</span>
                  </div>
                  <div className="flex justify-between p-2 rounded bg-zinc-900 border border-zinc-800">
                    <span>Extra Gems Returned</span>
                    <span className="font-bold text-amber-400">+50 Gems rebate</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-[11px] text-emerald-200 leading-relaxed">
                  <strong>Estimated Progression Multiplier: 18x to 22x!</strong> If you attempted to buy 8,000 coins and 2,000 power points directly with gems via shop rates, you would need over 1,200 gems ($70+ USD value).
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      The Shop Coins Conversion Trap
                    </h3>
                    <p className="text-[11px] text-slate-400">Why never to exchange gems for coins directly</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800 space-y-1">
                    <div className="flex justify-between font-semibold text-rose-300">
                      <span>Direct Coin Shop Option: 140 Gems</span>
                      <span>1,200 Coins</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Yields only <strong>8.57 coins per gem</strong>.
                    </p>
                  </div>

                  <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800 space-y-1">
                    <div className="flex justify-between font-semibold text-emerald-300">
                      <span>Hypercharge Release Offer: 79 Gems</span>
                      <span>5,000 Coins</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Yields <strong>63.29 coins per gem</strong> — a staggering <strong>738% higher coin yield</strong>!
                    </p>
                  </div>

                  <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800 space-y-1">
                    <div className="flex justify-between font-semibold text-amber-300">
                      <span>Two Hypercharges: 158 Gems</span>
                      <span>10,000 Coins value</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      For almost the same gems as the 140g coin pack (1,200 coins), you gain 10,000 coins worth of maxed abilities!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: BEST-VALUE RECOMMENDATIONS TIER LIST */}
        {activeTab === 'tier-list' && (
          <div className="space-y-3">
            {/* S Tier */}
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-amber-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-500 text-black font-black text-xs">
                    S-TIER
                  </span>
                  <span className="font-bold text-white text-sm">
                    Maximum Progression & Value Purchases
                  </span>
                </div>
                <span className="text-xs text-amber-300 font-semibold">Highest Priority</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>
                  <strong className="text-white">79-Gem Hypercharge Release Offers:</strong> Bypasses the 5,000 Coin cost directly for 79 gems (63.29 coins/gem). The single best progression investment in Brawl Stars.
                </li>
                <li>
                  <strong className="text-white">Supercell Store Bundle Purchases:</strong> Provides +10% bonus gems across every pack at no additional charge.
                </li>
              </ul>
            </div>

            {/* A Tier */}
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-emerald-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500 text-black font-black text-xs">
                    A-TIER
                  </span>
                  <span className="font-bold text-white text-sm">
                    Top Cosmetic Investments & Rare Sales
                  </span>
                </div>
                <span className="text-xs text-emerald-300 font-semibold">Recommended</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>
                  <strong className="text-white">Mythic (199g) & Legendary (299g) Skins:</strong> Cannot be acquired via Bling. If your goal is cosmetics, save gems exclusively for these top-tier skins.
                </li>
                <li>
                  <strong className="text-white">50% Off Flash Sales:</strong> Epic skins for 79 gems or discounted milestone hypercharge bundles.
                </li>
              </ul>
            </div>

            {/* B Tier */}
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-blue-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-blue-500 text-black font-black text-xs">
                    B-TIER
                  </span>
                  <span className="font-bold text-white text-sm">
                    Standard Cosmetic Purchases
                  </span>
                </div>
                <span className="text-xs text-blue-300 font-semibold">Optional / Style</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>
                  <strong className="text-white">Epic (149g) & Super Rare (79g) Skins:</strong> Great artwork, but remember these can be farmed for free with Bling (5,000 / 2,750 Bling) earned from Ranked progression and Starr Drops.
                </li>
              </ul>
            </div>

            {/* C Tier */}
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-700 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-zinc-700 text-white font-black text-xs">
                    C-TIER
                  </span>
                  <span className="font-bold text-white text-sm">
                    Situational / Low Efficiency
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-semibold">Proceed with Caution</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>
                  <strong className="text-white">Early Access Brawler Packs:</strong> Only suitable if you play competitively and need immediate day-one ranked eligibility; otherwise wait for credit unlocks.
                </li>
                <li>
                  <strong className="text-white">XP Doublers:</strong> Modest progression return; only worth considering during double Starr Drop weekend events.
                </li>
              </ul>
            </div>

            {/* F Tier */}
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-rose-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-rose-500 text-white font-black text-xs">
                    F-TIER
                  </span>
                  <span className="font-bold text-rose-300 text-sm">
                    Shop Traps (Never Spend Gems Here)
                  </span>
                </div>
                <span className="text-xs text-rose-400 font-bold">Worst Value</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>
                  <strong className="text-white">Direct Shop Coins (140g for 1,200 coins):</strong> Horrible value (~8.57 coins/gem vs 63.3 with Hypercharges). Never buy coins directly with gems.
                </li>
                <li>
                  <strong className="text-white">Direct Power Points from Shop:</strong> Power Points naturally accumulate faster than coins in Brawl Stars; spending gems on them creates coin deficits.
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Reference Disclaimers */}
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-[11px] text-slate-500 space-y-1">
        <p className="font-semibold text-slate-400">
          * Economy & Pricing Disclaimers
        </p>
        <p>
          Prices and coin conversion rates are based on standard Supercell global pricing standards and community-tracked offer rotations. Real-world purchase costs vary by region, currency fluctuations, local sales tax / VAT, and seasonal promotions. Always confirm in-app costs in the official Brawl Stars client or Supercell Store before spending real money.
        </p>
      </div>
    </div>
  );
}
