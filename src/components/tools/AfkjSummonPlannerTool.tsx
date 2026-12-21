/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Sparkles, Coins, CheckCircle2, Calculator, Info } from 'lucide-react';

interface BannerOption {
  id: 'all_hero' | 'rate_up' | 'epic_recruitment' | 'stargaze';
  name: string;
  hardPity: number;
  baseSLevelRate: number; // raw per-pull rate (%)
  consolidatedRate: number; // official consolidated rate including pity (%)
  diamondsPerSingle: number | null; // null when Diamonds cannot be used directly
  diamondsPerTenPull: number | null;
  letterLabel: string;
  currencyRule: string;
}

const AFKJ_BANNERS: BannerOption[] = [
  {
    id: 'all_hero',
    name: 'All-Hero Recruitment (Wishlist · 60 Pity)',
    hardPity: 60,
    baseSLevelRate: 0.72,
    consolidatedRate: 2.05,
    diamondsPerSingle: 300,
    diamondsPerTenPull: 2700, // 10% discount on 10-pull
    letterLabel: 'Invite Letters',
    currencyRule: 'Uses Invite Letters or Diamonds (300/pull or 2,700 per 10-pull). 10-pull guarantees an A-Level+ hero.',
  },
  {
    id: 'rate_up',
    name: 'Rate-Up Recruitment (Featured S-Level · 40 Pity)',
    hardPity: 40,
    baseSLevelRate: 0.97,
    consolidatedRate: 3.0,
    diamondsPerSingle: 300,
    diamondsPerTenPull: 3000, // No 10-pull discount on Rate-Up
    letterLabel: 'Rate-Up Invite Letters',
    currencyRule: 'Uses Rate-Up Invite Letters or Diamonds (300/pull, 3,000 per 10-pull — no 10% discount). 100% featured hero on S-Level drop.',
  },
  {
    id: 'epic_recruitment',
    name: 'Epic Recruitment (Epic Wishlist · 30 Pity)',
    hardPity: 30,
    baseSLevelRate: 3.43,
    consolidatedRate: 5.22,
    diamondsPerSingle: null,
    diamondsPerTenPull: null,
    letterLabel: 'Epic Invite Letters',
    currencyRule: 'Uses Epic Invite Letters ONLY — Diamonds cannot be spent directly on Epic Recruitment.',
  },
  {
    id: 'stargaze',
    name: 'Stargaze Station (Celestial / Hypogean · 40 Pity)',
    hardPity: 40,
    baseSLevelRate: 1.4,
    consolidatedRate: 3.25,
    diamondsPerSingle: null,
    diamondsPerTenPull: null,
    letterLabel: 'Stellar Crystals',
    currencyRule: 'Uses Stellar Crystals ONLY — Diamonds cannot be spent directly at the Stargaze Station.',
  },
];

export default function AfkjSummonPlannerTool() {
  const [selectedBannerId, setSelectedBannerId] = useState<BannerOption['id']>('all_hero');
  const [diamonds, setDiamonds] = useState<number>(27000);
  const [useTenPullDiscount, setUseTenPullDiscount] = useState<boolean>(true);
  const [inviteLetters, setInviteLetters] = useState<number>(30);
  const [rateUpLetters, setRateUpLetters] = useState<number>(20);
  const [epicLetters, setEpicLetters] = useState<number>(10);
  const [stellarCrystals, setStellarCrystals] = useState<number>(15);
  const [currentPityProgress, setCurrentPityProgress] = useState<number>(18);

  const activeBanner = useMemo(() => {
    return AFKJ_BANNERS.find((b) => b.id === selectedBannerId) || AFKJ_BANNERS[0];
  }, [selectedBannerId]);

  const safePity = Math.min(currentPityProgress, activeBanner.hardPity);

  const calculations = useMemo(() => {
    let pullsFromDiamonds = 0;
    if (activeBanner.diamondsPerSingle !== null && activeBanner.diamondsPerTenPull !== null) {
      if (selectedBannerId === 'all_hero' && useTenPullDiscount) {
        const tenPullPacks = Math.floor(diamonds / activeBanner.diamondsPerTenPull);
        const leftoverDiamonds = diamonds % activeBanner.diamondsPerTenPull;
        pullsFromDiamonds = tenPullPacks * 10 + Math.floor(leftoverDiamonds / activeBanner.diamondsPerSingle);
      } else {
        pullsFromDiamonds = Math.floor(diamonds / activeBanner.diamondsPerSingle);
      }
    }

    let bannerLetters = inviteLetters;
    if (selectedBannerId === 'rate_up') bannerLetters = rateUpLetters;
    else if (selectedBannerId === 'epic_recruitment') bannerLetters = epicLetters;
    else if (selectedBannerId === 'stargaze') bannerLetters = stellarCrystals;

    const totalPulls = pullsFromDiamonds + bannerLetters;
    const remainingToPity = Math.max(0, activeBanner.hardPity - safePity);

    const isGuaranteedPity = totalPulls >= remainingToPity;
    const summonsShort = Math.max(0, remainingToPity - totalPulls);
    const guaranteedSLevelCopies = Math.floor((totalPulls + safePity) / activeBanner.hardPity);

    // Non-pity probability of hitting an early S-Level drop using base per-pull rate;
    // at remainingToPity pulls or more, hard pity guarantees 100% at least 1 copy.
    const baseDecimal = activeBanner.baseSLevelRate / 100;
    const prePityProb = isGuaranteedPity ? 1 : 1 - Math.pow(1 - baseDecimal, totalPulls);

    return {
      pullsFromDiamonds,
      bannerLetters,
      totalPulls,
      remainingToPity,
      summonsShort,
      isGuaranteedPity,
      guaranteedSLevelCopies,
      probabilityPercent: (prePityProb * 100).toFixed(1),
    };
  }, [
    activeBanner,
    selectedBannerId,
    diamonds,
    useTenPullDiscount,
    inviteLetters,
    rateUpLetters,
    epicLetters,
    stellarCrystals,
    safePity,
  ]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 via-purple-900/20 to-zinc-900 border border-purple-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Official Banner Pity &amp; Currency Engine
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Sparkles className="w-6 h-6 text-purple-400" />
              AFK Journey Summon &amp; Pity Planner
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Calculate total summons across All-Hero (60 pity · 2.05%), Rate-Up (40 pity · 3.00% no 50/50), Epic (30 pity · Epic Letters only), and Stargaze (40 pity · Stellar Crystals only).
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right shrink-0">
            <div>
              <div className="text-xs text-zinc-400">Total Summons Ready</div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                {calculations.totalPulls} Pulls
              </div>
            </div>
            <div className="border-l border-zinc-800 pl-4">
              <div className="text-xs text-zinc-400">Guaranteed S-Level</div>
              <div className="text-2xl font-black text-emerald-400 font-mono">
                {calculations.guaranteedSLevelCopies} Copies
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Coins className="w-5 h-5 text-purple-400" />
            1. Select Banner &amp; Input Reserves
          </h3>

          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Recruitment Banner:</label>
            <select
              value={selectedBannerId}
              onChange={(e) => setSelectedBannerId(e.target.value as BannerOption['id'])}
              className="w-full bg-zinc-950 text-xs text-amber-300 font-semibold border border-zinc-800 rounded px-2.5 py-2 focus:border-purple-500 outline-none"
            >
              {AFKJ_BANNERS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.consolidatedRate}% Consolidated)
                </option>
              ))}
            </select>
          </div>

          <div className="p-2.5 rounded-lg bg-purple-950/25 border border-purple-500/25 flex items-start gap-2 text-[11px] text-zinc-300">
            <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <span>{activeBanner.currencyRule}</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-zinc-400 flex justify-between mb-1">
                <span>
                  Stored Diamonds
                  {activeBanner.diamondsPerSingle === null ? ' (Not usable on this banner)' : ':'}
                </span>
                <span className="font-mono text-amber-300 font-bold">
                  {activeBanner.diamondsPerSingle === null
                    ? 'N/A'
                    : `${diamonds.toLocaleString()} (${calculations.pullsFromDiamonds} pulls)`}
                </span>
              </label>
              <input
                type="number"
                step="300"
                disabled={activeBanner.diamondsPerSingle === null}
                value={diamonds}
                onChange={(e) => setDiamonds(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-purple-500 outline-none disabled:opacity-40"
              />
              {selectedBannerId === 'all_hero' && (
                <label className="flex items-center gap-2 text-[11px] text-zinc-300 mt-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useTenPullDiscount}
                    onChange={(e) => setUseTenPullDiscount(e.target.checked)}
                    className="w-3.5 h-3.5 accent-purple-500"
                  />
                  <span>Spend Diamonds in 10-pulls (2,700 Diamonds per 10)</span>
                </label>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400 mb-1 block">Invite Letters:</label>
                <input
                  type="number"
                  value={inviteLetters}
                  onChange={(e) => setInviteLetters(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 mb-1 block">Rate-Up Letters:</label>
                <input
                  type="number"
                  value={rateUpLetters}
                  onChange={(e) => setRateUpLetters(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 mb-1 block">Epic Invite Letters:</label>
                <input
                  type="number"
                  value={epicLetters}
                  onChange={(e) => setEpicLetters(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 mb-1 block">Stellar Crystals:</label>
                <input
                  type="number"
                  value={stellarCrystals}
                  onChange={(e) => setStellarCrystals(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-purple-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-400 flex justify-between mb-1">
                <span>Current Pity Progress:</span>
                <span className="font-mono text-amber-300 font-bold">
                  {safePity} / {activeBanner.hardPity}
                </span>
              </label>
              <input
                type="range"
                min="0"
                max={activeBanner.hardPity}
                value={safePity}
                onChange={(e) => setCurrentPityProgress(parseInt(e.target.value, 10))}
                className="w-full accent-purple-500"
              />
            </div>
          </div>
        </div>

        {/* Outcome Card */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-purple-400" />
              2. Pity Outcome &amp; Odds Analysis
            </h3>

            <div
              className={`p-4 rounded-xl border mb-4 ${
                calculations.isGuaranteedPity
                  ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-950/20 border-amber-500/40 text-amber-300'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-base mb-1">
                <CheckCircle2 className="w-5 h-5" />
                {calculations.isGuaranteedPity
                  ? 'Hard Pity Reached!'
                  : `Needs ${calculations.summonsShort} More Summon${calculations.summonsShort === 1 ? '' : 's'} for Pity`}
              </div>
              <p className="text-xs text-zinc-300">
                Using {calculations.totalPulls} eligible summons ({calculations.bannerLetters} {activeBanner.letterLabel} + {calculations.pullsFromDiamonds} from Diamonds), you are guaranteed at least{' '}
                <strong className="text-white">
                  {calculations.guaranteedSLevelCopies} S-Level copy{calculations.guaranteedSLevelCopies === 1 ? '' : 's'}
                </strong>
                .
              </p>
            </div>

            <div className="bg-zinc-950/80 p-3.5 rounded-lg border border-zinc-800 text-xs space-y-2 font-mono">
              <div className="text-zinc-400 flex justify-between">
                <span>Base Per-Pull S-Level Rate:</span>
                <span className="text-zinc-200 font-bold">{activeBanner.baseSLevelRate}%</span>
              </div>
              <div className="text-zinc-400 flex justify-between">
                <span>Consolidated Rate (w/ Pity):</span>
                <span className="text-purple-300 font-bold">{activeBanner.consolidatedRate}%</span>
              </div>
              <div className="text-zinc-400 flex justify-between border-t border-zinc-800 pt-2">
                <span>Chance of ≥1 S-Level in {calculations.totalPulls} Pulls:</span>
                <span className="text-amber-300 font-bold">{calculations.probabilityPercent}%</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-400 p-3 bg-purple-950/30 border border-purple-500/30 rounded-lg mt-4">
            Banner Tip: Always fill all Wishlist slots on All-Hero Recruitment (60 pity, 2,700 Diamonds per 10-pull) before pulling; Rate-Up guarantees the featured hero at 40 pity with no 50/50 loss.
          </div>
        </div>
      </div>
    </div>
  );
}
