/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ShoppingBag, Plus, Minus, RotateCcw, AlertTriangle, CheckCircle2, Shield, HeartPulse, Radio, Wrench, Layers } from 'lucide-react';

interface CraftableItem {
  id: string;
  name: string;
  category: 'Medical' | 'Gear' | 'Support' | 'Attachments';
  cost: number;
  craftSec: number;
  description: string;
}

const CRAFTABLE_ITEMS: CraftableItem[] = [
  // Medical
  { id: 'battery', name: 'Shield Battery', category: 'Medical', cost: 20, craftSec: 5, description: 'Restores 100% of current shield armor (5.0s cast).' },
  { id: 'medkit', name: 'Medkit', category: 'Medical', cost: 20, craftSec: 5, description: 'Restores 100% base health to full (8.0s cast).' },
  { id: 'battery_bundle', name: 'Shield Battery (Double Pack)', category: 'Medical', cost: 35, craftSec: 6, description: '2x Shield Batteries crafted in a single cycle.' },

  // Support / Macro
  { id: 'banner', name: 'Teammate Banner (Support)', category: 'Support', cost: 30, craftSec: 5, description: 'Crafts both expired/unrecovered teammate banners.' },
  { id: 'mobile_beacon', name: 'Mobile Respawn Beacon', category: 'Support', cost: 50, craftSec: 7, description: 'Deployable drop-ship beacon for mid-game revives.' },
  { id: 'ammo', name: 'Ammo Restock (2 Boxes)', category: 'Support', cost: 10, craftSec: 4, description: '60–120 rounds matching your equipped weapon.' },

  // Gear & Upgrades
  { id: 'evo_points', name: 'Evo Harvester Craft (+150 Pts)', category: 'Gear', cost: 45, craftSec: 5, description: 'Awards 150 personal Evo progression points.' },
  { id: 'purple_backpack', name: 'Purple Backpack (16 Slots)', category: 'Gear', cost: 75, craftSec: 8, description: 'Expands inventory capacity by 4 extra inventory slots.' },

  // Attachments
  { id: 'purple_mag', name: 'Extended Magazine (Tier 3)', category: 'Attachments', cost: 45, craftSec: 6, description: 'Maximum non-mythic magazine capacity and faster reload.' },
  { id: 'purple_stock', name: 'Standard / Sniper Stock (Tier 3)', category: 'Attachments', cost: 35, craftSec: 5, description: 'Reduces weapon holster, draw, and aim drift time.' },
  { id: 'optic', name: 'Precision Optic (2x Bruiser / 3x Ranger)', category: 'Attachments', cost: 30, craftSec: 5, description: 'High-visibility target acquisition sight.' },
  { id: 'hopup', name: 'Weapon Hop-Up (Gold Tier)', category: 'Attachments', cost: 50, craftSec: 7, description: 'Seasonal weapon modifier (Hammerpoint, Turbocharger, etc).' },
];

const PRESETS: { label: string; items: Record<string, number> }[] = [
  { label: 'Emergency Respawn', items: { banner: 1, mobile_beacon: 1 } },
  { label: 'Shield Batt Stack', items: { battery: 3, medkit: 1 } },
  { label: 'Endgame Combat Kit', items: { battery: 2, purple_mag: 1, optic: 1 } },
  { label: 'Budget Reset', items: { battery: 1, medkit: 1, ammo: 1 } },
];

export default function ApexCraftingPlanner() {
  const [currentMaterials, setCurrentMaterials] = useState<number>(45);
  const [quantities, setQuantities] = useState<Record<string, number>>(() => ({
    battery: 2,
    banner: 1,
  }));

  const updateQuantity = (itemId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[itemId] || 0;
      const next = Math.max(0, Math.min(20, current + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const setItemQuantityDirect = (itemId: string, qty: number) => {
    const val = Math.max(0, Math.min(20, qty));
    setQuantities((prev) => {
      if (val === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: val };
    });
  };

  const applyPreset = (presetItems: Record<string, number>) => {
    setQuantities(presetItems);
  };

  const clearPlan = () => {
    setQuantities({});
  };

  const calculations = useMemo(() => {
    let totalCost = 0;
    let totalTime = 0;
    let itemCount = 0;

    Object.entries(quantities).forEach(([id, qty]) => {
      const item = CRAFTABLE_ITEMS.find((i) => i.id === id);
      if (item && qty > 0) {
        totalCost += item.cost * qty;
        totalTime += item.craftSec * qty;
        itemCount += qty;
      }
    });

    const diff = currentMaterials - totalCost;
    const isAffordable = diff >= 0;
    const shortfall = isAffordable ? 0 : Math.abs(diff);
    const surplus = isAffordable ? diff : 0;

    // Standard Apex material canister grants 25 materials
    const canistersNeeded = shortfall > 0 ? Math.ceil(shortfall / 25) : 0;
    // Standard POI Harvester node contains 3 canisters (75 total materials)
    const harvestersNeeded = shortfall > 0 ? Math.ceil(shortfall / 75) : 0;

    return {
      totalCost,
      totalTime,
      itemCount,
      isAffordable,
      shortfall,
      surplus,
      canistersNeeded,
      harvestersNeeded,
    };
  }, [quantities, currentMaterials]);

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Materials Input & Quick Summary Bar */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <label htmlFor="apex-mats-input" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Current Crafting Materials on Hand
            </label>
            <p className="text-xs text-zinc-400 mt-0.5">
              Enter your squad or personal material balance (each canister awards +25 mats).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="apex-mats-input"
              type="number"
              min={0}
              max={1000}
              step={5}
              value={currentMaterials}
              onChange={(e) => setCurrentMaterials(Math.max(0, Number(e.target.value) || 0))}
              className="w-32 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xl font-mono font-bold text-white text-center focus:border-rose-500 focus:outline-none"
            />
            <span className="text-xs font-bold uppercase text-rose-300">MATS</span>
          </div>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.items)}
                className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-rose-500 hover:text-white transition"
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={clearPlan}
            className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition"
          >
            <RotateCcw className="w-3 h-3" /> Clear Cart
          </button>
        </div>
      </div>

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-br from-rose-950/50 to-zinc-950 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <ShoppingBag className="w-3.5 h-3.5" /> Total Materials Needed
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-white">
            {calculations.totalCost} <span className="text-base text-zinc-400">mats</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {calculations.itemCount} items ({calculations.totalTime}s craft time)
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {calculations.isAffordable ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            )}
            Status / Balance
          </div>
          <div
            className={`mt-1.5 text-3xl font-extrabold font-mono ${
              calculations.isAffordable ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {calculations.isAffordable ? `+${calculations.surplus}` : `−${calculations.shortfall}`}
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {calculations.isAffordable ? 'Fully Affordable Now' : `${calculations.shortfall} Materials Short`}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Layers className="w-3.5 h-3.5 text-sky-400" /> Canisters Required
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-sky-300">
            {calculations.canistersNeeded} <span className="text-base text-zinc-400">tanks</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">At +25 materials per canister</div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Wrench className="w-3.5 h-3.5 text-rose-400" /> POI Harvester Nodes
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-white">
            {calculations.harvestersNeeded} <span className="text-base text-zinc-400">nodes</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">3 canisters per standard station (+75)</div>
        </div>
      </div>

      {/* Replicator Items Catalog & Quantities */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Select Replicator Items &amp; Quantities</h2>
          <span className="text-xs text-zinc-400">
            {calculations.itemCount} items selected ({calculations.totalCost} mats)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {CRAFTABLE_ITEMS.map((item) => {
            const qty = quantities[item.id] || 0;
            const isSelected = qty > 0;
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 transition flex flex-col justify-between ${
                  isSelected
                    ? 'border-rose-500/60 bg-rose-500/10'
                    : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">{item.name}</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">{item.category} · {item.craftSec}s craft</div>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md border border-rose-500/40 bg-rose-500/15 text-rose-300">
                      {item.cost} Mats
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-zinc-800/80">
                  <div className="text-xs font-semibold text-zinc-300">
                    Subtotal: <span className="font-mono text-white">{item.cost * qty} Mats</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, -1)}
                      disabled={qty === 0}
                      className="w-7 h-7 rounded-lg border border-zinc-700 bg-zinc-900 flex items-center justify-center text-zinc-300 hover:text-white disabled:opacity-30"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={qty}
                      onChange={(e) => setItemQuantityDirect(item.id, Number(e.target.value) || 0)}
                      className="w-10 rounded-lg border border-zinc-700 bg-zinc-900 py-1 text-center font-mono text-xs font-bold text-white"
                    />
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-7 h-7 rounded-lg border border-zinc-700 bg-zinc-900 flex items-center justify-center text-zinc-300 hover:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
