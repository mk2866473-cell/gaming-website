/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Zap, TrendingUp, Info } from 'lucide-react';

interface VillageAnchor {
  level: number;
  cost: number;
  name?: string;
}

// Verified Coin Master village construction costs (25 upgrades per village: 5 buildings x 5 stars)
const VILLAGE_ANCHORS: VillageAnchor[] = [
  { level: 1, cost: 3_100_000, name: 'Land of Vikings' },
  { level: 10, cost: 34_800_000, name: 'Atlantis' },
  { level: 25, cost: 67_000_000, name: 'The Tribe' },
  { level: 50, cost: 279_000_000, name: 'Easter' },
  { level: 100, cost: 2_800_000_000, name: 'Royal Monkey' },
  { level: 150, cost: 23_800_000_000, name: 'Baker Shop' },
  { level: 200, cost: 104_200_000_000, name: 'Ice Hockey' },
  { level: 210, cost: 140_000_000_000, name: 'Motorbike' },
  { level: 220, cost: 188_400_000_000, name: 'Odysseus' },
  { level: 250, cost: 464_400_000_000, name: 'Pastry Shop' },
  { level: 300, cost: 2_003_000_000_000, name: 'Victorian Sci-Fi' },
  { level: 350, cost: 7_300_000_000_000, name: 'Basketball Park' },
  { level: 400, cost: 32_600_000_000_000, name: 'Postman Patch' },
  { level: 450, cost: 140_500_000_000_000, name: 'Duck Crosswalk' },
  { level: 500, cost: 620_700_000_000_000, name: 'Unicorn Utopia' }
];

function getEstimatedVillageCost(lvl: number): { cost: number; exactName?: string; isVerifiedAnchor: boolean } {
  const clamped = Math.max(1, Math.round(lvl));
  const exact = VILLAGE_ANCHORS.find((a) => a.level === clamped);
  if (exact) {
    return { cost: exact.cost, exactName: exact.name, isVerifiedAnchor: true };
  }

  if (clamped > 500) {
    const last = VILLAGE_ANCHORS[VILLAGE_ANCHORS.length - 1];
    const scaled = Math.round(last.cost * Math.pow(1.03, clamped - last.level));
    return { cost: scaled, isVerifiedAnchor: false };
  }

  for (let i = 0; i < VILLAGE_ANCHORS.length - 1; i++) {
    const a = VILLAGE_ANCHORS[i];
    const b = VILLAGE_ANCHORS[i + 1];
    if (clamped > a.level && clamped < b.level) {
      const t = (clamped - a.level) / (b.level - a.level);
      const logCost = Math.log(a.cost) + t * (Math.log(b.cost) - Math.log(a.cost));
      return { cost: Math.round(Math.exp(logCost)), isVerifiedAnchor: false };
    }
  }

  return { cost: VILLAGE_ANCHORS[0].cost, isVerifiedAnchor: true };
}

function formatCoinsCompact(coins: number): string {
  if (coins >= 1e15) return `${(coins / 1e15).toFixed(2)} Quadrillion`;
  if (coins >= 1e12) return `${(coins / 1e12).toFixed(2)} Trillion`;
  if (coins >= 1e9) return `${(coins / 1e9).toFixed(2)} Billion`;
  if (coins >= 1e6) return `${(coins / 1e6).toFixed(2)} Million`;
  return coins.toLocaleString();
}

export default function CmVillageCalculator() {
  const [level, setLevel] = useState<number>(100);
  const [discountPct, setDiscountPct] = useState<number>(20);

  const costData = useMemo(() => {
    const current = getEstimatedVillageCost(level);
    const next = getEstimatedVillageCost(level + 1);

    return {
      total: current.cost,
      exactName: current.exactName,
      isVerifiedAnchor: current.isVerifiedAnchor,
      perItem: Math.round(current.cost / 25),
      nextVillage: next.cost,
      withDiscount: Math.round(current.cost * (1 - discountPct / 100))
    };
  }, [level, discountPct]);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-zinc-900 border border-amber-500/30 rounded-xl p-6 shadow-lg shadow-black/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <Zap className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Village Cost Calculator</h2>
            <p className="text-xs text-zinc-400">
              Anchored to verified Coin Master village costs (Lvl 100 = 2.8B, Lvl 200 = 104.2B, Lvl 500 = 620.7T) with Village Mania discounts.
            </p>
          </div>
        </div>
      </div>

      {/* Milestone Quick Jumps */}
      <div className="bg-[#090d16] border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-zinc-400">Verified Cost Milestones:</span>
        <div className="flex flex-wrap gap-2">
          {[1, 50, 100, 150, 200, 300, 400, 500].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevel(lvl)}
              className={`px-3 py-1 rounded text-xs font-mono font-bold border transition-all ${
                level === lvl
                  ? 'bg-amber-500 text-black border-amber-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-amber-500/40'
              }`}
            >
              Lvl {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#090d16] border border-zinc-800 rounded-xl p-6 space-y-6">
          <div>
            <div className="flex justify-between items-center mb-4 gap-2">
              <label className="text-sm font-bold text-zinc-300">Target Village Level:</label>
              <span className="text-xs font-bold text-amber-400 border border-amber-500/20 px-2.5 py-1">
                LEVEL {level}{costData.exactName ? ` · ${costData.exactName}` : ''}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="550"
              step="1"
              value={Math.min(550, level)}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500 mb-2"
            />
            <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
              <span>LVL 1</span>
              <span>LVL 100 (2.8B)</span>
              <span>LVL 200 (104.2B)</span>
              <span>LVL 550</span>
            </div>
            <div className="mt-4">
              <input
                type="number"
                min="1"
                max="1000"
                value={level}
                onChange={(e) => setLevel(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))}
                className="w-full bg-zinc-950 p-2.5 rounded border border-zinc-800 text-white text-center font-mono focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
          </div>

          <div className="p-5 bg-zinc-950 rounded-xl border border-amber-500/20 space-y-1.5">
            <div className="text-xs text-zinc-400 flex items-center justify-between gap-2 font-medium">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                {costData.isVerifiedAnchor ? 'Verified Milestone Construction Cost' : 'Estimated Construction Cost'}
              </span>
              <span className="text-[10px] font-mono text-amber-400/90">
                {costData.isVerifiedAnchor ? 'Anchored Point' : 'Interpolated Estimate'}
              </span>
            </div>
            <div className="text-3xl font-black text-white">
              {formatCoinsCompact(costData.total)} <span className="text-xs font-mono text-amber-500 uppercase tracking-widest">Coins</span>
            </div>
            <div className="text-[11px] font-mono text-zinc-400 break-all">
              Exact integer: {costData.total.toLocaleString()} coins
            </div>
          </div>
        </div>

        <div className="bg-[#090d16] border border-zinc-800 rounded-xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm py-2 border-b border-zinc-800/50">
              <span className="text-zinc-400">Avg. Cost per Upgrade (1/25):</span>
              <span className="text-white font-mono font-bold">{formatCoinsCompact(costData.perItem)}</span>
            </div>
            <div className="flex items-center justify-between text-sm py-2 border-b border-zinc-800/50">
              <span className="text-zinc-400">Next Village (Lvl {level + 1}):</span>
              <span className="text-white font-mono font-bold">{formatCoinsCompact(costData.nextVillage)}</span>
            </div>

            <div className="space-y-2 py-2 border-b border-zinc-800/50">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Village Mania Event Discount:</span>
                <span className="text-emerald-400 font-bold">-{discountPct}%</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[20, 30, 50, 65].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => setDiscountPct(pct)}
                    className={`py-1 rounded text-xs font-mono font-bold border transition-all ${
                      discountPct === pct
                        ? 'bg-emerald-500 text-black border-emerald-400'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    -{pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-sm py-1">
              <span className="text-emerald-400 font-semibold italic">Discounted Build Cost (-{discountPct}%):</span>
              <span className="text-emerald-400 font-mono font-bold">{formatCoinsCompact(costData.withDiscount)}</span>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3.5 p-4 border border-blue-500/20 rounded-xl bg-blue-950/10">
            <div className="w-8 h-8 bg-blue-500/10 flex items-center justify-center shrink-0 rounded-lg">
              <Info className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-[11px] text-blue-200/80 leading-relaxed">
              <strong className="text-blue-300 block mb-0.5">Data & Strategy Note:</strong>
              Prices at benchmark levels (1, 10, 25, 50, 100 = 2.8B, 150 = 23.8B, 200 = 104.2B, 250 = 464.4B, 300 = 2.0T, 350 = 7.3T, 400 = 32.6T, 450 = 140.5T, 500 = 620.7T) use verified community cost tables; intermediate levels are log-interpolated estimates. Build only during Village Mania events.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
