/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Sparkles, RefreshCw, CheckCircle2, Lock, Info
} from 'lucide-react';

type BracketPool = 'Lv 5–15' | 'Lv 20–35' | 'Lv 40–50';

interface SpecializationPerk {
  id: string;
  name: string;
  bracket: BracketPool;
  minLevel: number;
  tier: 'S-Tier' | 'A-Tier' | 'B-Tier';
  category: 'Economy & Energy Links' | 'Acid & Mining' | 'Combat & Munitions' | 'Base & Crafting';
  description: string;
  synergyTip: string;
}

const SPECIALIZATIONS: SpecializationPerk[] = [
  // Bracket 1: Levels 5–15 Pool
  { id: 'portable-rainwater', name: 'Portable Rainwater Collector', bracket: 'Lv 5–15', minLevel: 5, tier: 'B-Tier', category: 'Base & Crafting', description: 'Automatically gathers rainwater in your backpack over time.', synergyTip: 'Handy early-game hydration utility.' },
  { id: 'gathering-knife', name: 'Artisan Gathering Knife', bracket: 'Lv 5–15', minLevel: 5, tier: 'A-Tier', category: 'Economy & Energy Links', description: 'Skinning animals yields bonus hides and meat cuts.', synergyTip: 'Useful for early leather & cooking recipes.' },
  { id: 'campfire-gourmet', name: 'Campfire Gourmet', bracket: 'Lv 5–15', minLevel: 5, tier: 'B-Tier', category: 'Base & Crafting', description: 'Dishes cooked on basic campfires grant bonus Sanity recovery.', synergyTip: 'Early sanity management.' },
  { id: 'backpack-expansion', name: 'Backpack Expansion', bracket: 'Lv 5–15', minLevel: 5, tier: 'S-Tier', category: 'Base & Crafting', description: 'Increases maximum inventory carry weight capacity.', synergyTip: 'High QOL across every region.' },
  { id: 'smelting-yield', name: 'Furnace Smelting Boost', bracket: 'Lv 5–15', minLevel: 5, tier: 'A-Tier', category: 'Base & Crafting', description: 'Bonus ingot yields when smelting Copper, Bronze, and Iron ores.', synergyTip: 'Reduces ore farming time.' },
  { id: 'stardust-tea', name: 'Stardust Tea Master', bracket: 'Lv 5–15', minLevel: 5, tier: 'A-Tier', category: 'Economy & Energy Links', description: 'Unlocks upgraded Stardust Tea for pollution resistance.', synergyTip: 'Helpful when moving into polluted Acid farm spots.' },

  // Bracket 2: Levels 20–35 Pool
  { id: 'sulfur-chemist', name: 'Sulfur Chemist', bracket: 'Lv 20–35', minLevel: 20, tier: 'S-Tier', category: 'Acid & Mining', description: 'Craft 1 Pure Acid using 5 Sulfur + 50 Energy Links at a Synthesis Bench.', synergyTip: 'Turns abundant Sulfur into Pure Acid anywhere.' },
  { id: 'combo-chipset', name: 'Combo Chipset', bracket: 'Lv 20–35', minLevel: 20, tier: 'S-Tier', category: 'Economy & Energy Links', description: 'Craft Combo Chipsets from electronics & crystal parts to sell to settlement vendors for 12,000 EL each.', synergyTip: 'Fastest way to cap weekly settlement NPC vendor EL.' },
  { id: 'solar-drill', name: 'Solar Drill', bracket: 'Lv 20–35', minLevel: 20, tier: 'S-Tier', category: 'Acid & Mining', description: 'Electric mining drill that recharges battery in sunlight with bonus ore yield.', synergyTip: 'Core endgame gathering tool.' },
  { id: 'oil-processing', name: 'Oil Processing', bracket: 'Lv 20–35', minLevel: 20, tier: 'S-Tier', category: 'Acid & Mining', description: 'Refines Stardust Ore + Portable Mixed Fuel into Stardust Source.', synergyTip: 'Pairs with Blackfell oil field bases for passive Stardust.' },
  { id: 'biomass-missiles', name: 'Biomass Missiles', bracket: 'Lv 20–35', minLevel: 20, tier: 'S-Tier', category: 'Combat & Munitions', description: 'Crafts Biomass Missiles for breaking Prime War Silver Calamity Shields.', synergyTip: 'Essential for Prime War turrets.' },
  { id: 'gold-silver-artisan', name: 'Gold & Silver Ingot Artisan', bracket: 'Lv 20–35', minLevel: 20, tier: 'A-Tier', category: 'Economy & Energy Links', description: 'Smelt Gold and Silver Ore into high-value vendor ingots.', synergyTip: 'Pairs with Digby Boy rare ore drops.' },
  { id: 'solar-generator-boost', name: 'Solar Generator Output Boost', bracket: 'Lv 20–35', minLevel: 20, tier: 'A-Tier', category: 'Base & Crafting', description: 'Increases territory Solar Generator wattage (+10W per unit).', synergyTip: 'Frees power for extra Water Pumps.' },

  // Bracket 3: Levels 40–50 Pool
  { id: 'electric-furnace', name: 'Electric Furnace: Yield & Speed', bracket: 'Lv 40–50', minLevel: 40, tier: 'S-Tier', category: 'Base & Crafting', description: 'Powered Electric Furnaces smelt faster and grant bonus Tungsten/Aluminum ingots.', synergyTip: 'High-priority endgame workshop upgrade.' },
  { id: 'stardust-generator', name: 'Stardust Resonance Generator', bracket: 'Lv 40–50', minLevel: 40, tier: 'S-Tier', category: 'Acid & Mining', description: 'Territory power/resource facility for endgame Stardust Source generation.', synergyTip: 'Supports Tier V blueprint crafting & calibration.' },
  { id: 'he-ap-ammo', name: 'Advanced AP Munitions', bracket: 'Lv 40–50', minLevel: 40, tier: 'S-Tier', category: 'Combat & Munitions', description: 'Bonus yield and potency when crafting endgame Tungsten AP rounds.', synergyTip: 'Top-tier raid DPS economy.' },
  { id: 'tungsten-mastery', name: 'Tungsten Ingot Mastery', bracket: 'Lv 40–50', minLevel: 40, tier: 'A-Tier', category: 'Base & Crafting', description: 'Reduces Tungsten Ore smelting cost & boosts output.', synergyTip: 'Cuts Red Sands mining grind.' },
  { id: 'buffet-kitchen', name: 'Multi-Buff Kitchen', bracket: 'Lv 40–50', minLevel: 40, tier: 'A-Tier', category: 'Base & Crafting', description: 'Improves kitchen buff stacking / duration for raid prep.', synergyTip: 'Great for LEA Lab and Pro Monolith clears.' }
];

const MILESTONES = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

function getMilestonePool(lvl: number): BracketPool {
  if (lvl <= 15) return 'Lv 5–15';
  if (lvl <= 35) return 'Lv 20–35';
  return 'Lv 40–50';
}

export default function OnceHumanMemeticPlanner() {
  const [selectedPerks, setSelectedPerks] = useState<Record<number, string>>({
    5: 'backpack-expansion',
    10: 'smelting-yield',
    15: 'stardust-tea',
    20: 'sulfur-chemist',
    25: 'combo-chipset',
    30: 'solar-drill',
    35: 'oil-processing',
    40: 'electric-furnace',
    45: 'he-ap-ammo',
    50: 'stardust-generator'
  });

  const [memoryCleanerTokens, setMemoryCleanerTokens] = useState<number>(5);

  const takenPerkIds = useMemo(() => {
    const map = new Map<string, number>();
    Object.entries(selectedPerks).forEach(([lvlStr, perkId]) => {
      if (perkId) map.set(perkId, Number(lvlStr));
    });
    return map;
  }, [selectedPerks]);

  const selectPerkForLevel = (lvl: number, perk: SpecializationPerk) => {
    // Block impossible bracket assignment (cannot put higher bracket perk in lower slot)
    if (perk.minLevel > lvl) return;
    // Block duplicate selection across different milestone slots
    const existingOwnerLvl = takenPerkIds.get(perk.id);
    if (existingOwnerLvl !== undefined && existingOwnerLvl !== lvl) return;

    setSelectedPerks((prev) => ({ ...prev, [lvl]: perk.id }));
  };

  const useResetToken = (lvl: number) => {
    if (memoryCleanerTokens <= 0) return;
    const eligible = SPECIALIZATIONS.filter((p) => {
      if (p.minLevel > lvl) return false;
      const owner = takenPerkIds.get(p.id);
      return owner === undefined;
    });
    if (eligible.length > 0) {
      setMemoryCleanerTokens((prev) => prev - 1);
      setSelectedPerks((prev) => ({ ...prev, [lvl]: eligible[0].id }));
    }
  };

  const scoreReport = useMemo(() => {
    let sTierCount = 0;
    let aTierCount = 0;
    Object.values(selectedPerks).forEach((id) => {
      const perk = SPECIALIZATIONS.find((p) => p.id === id);
      if (perk?.tier === 'S-Tier') sTierCount++;
      if (perk?.tier === 'A-Tier') aTierCount++;
    });
    const ratingScore = Math.min(100, Math.round(sTierCount * 10 + aTierCount * 6 + 10));
    const grade =
      ratingScore >= 90 ? 'S+ Economy & Raid Build' : ratingScore >= 75 ? 'A-Tier Meta Build' : 'B-Tier Balanced';
    return { sTierCount, aTierCount, ratingScore, grade };
  }, [selectedPerks]);

  return (
    <div className="space-y-8">
      {/* Overview Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>3 Bracket Pools (Lv 5–15 • 20–35 • 40–50)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Memetic Specialization &amp; Memory Cleaner Planner
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
              Plan your 10 Memetic Specialization slots (Levels 5–50) using authentic bracket pools. Higher slots can roll lower-bracket perks, while lower-level slots block higher-bracket picks and duplicate specializations are prevented across slots.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 bg-slate-950/80 border border-amber-500/40 rounded-xl p-4">
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-2xl font-black text-amber-400">{scoreReport.ratingScore}%</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">{scoreReport.grade}</div>
            </div>
            <div className="text-center px-3">
              <div className="text-2xl font-black text-purple-400">{memoryCleanerTokens} / 5</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Memory Cleaners</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bracket & Fragment Mechanics Note */}
      <div className="bg-slate-900/70 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-amber-300">Pool &amp; Specialization Fragment Rules:</strong> Each level milestone offers 4 random choices from its eligible bracket pool (Lv 5–15, Lv 20–35, or Lv 40–50). Use <strong>Memory Cleaners</strong> to re-roll a slot within its bracket, or consume a <strong>Specialization Memory Fragment</strong> item to inject a specific perk directly.
        </p>
      </div>

      {/* 10 Milestone Cards */}
      <div className="space-y-4">
        {MILESTONES.map((lvl) => {
          const poolLabel = getMilestonePool(lvl);
          const activePerkId = selectedPerks[lvl];
          const activePerk = SPECIALIZATIONS.find((p) => p.id === activePerkId);
          // Show perks belonging to this bracket natively, plus lower brackets only if currently needed
          const eligiblePerks = SPECIALIZATIONS.filter((p) => p.minLevel <= lvl && p.bracket === poolLabel);

          return (
            <div
              key={lvl}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-500/40 text-amber-300 font-mono font-black flex items-center justify-center shrink-0">
                    {lvl}
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 font-semibold">
                      Level {lvl} Slot • <span className="text-amber-300">{poolLabel} Bracket</span>
                    </div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <span>{activePerk?.name || 'Select Perk'}</span>
                      {activePerk && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-black uppercase ${
                            activePerk.tier === 'S-Tier'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-purple-600 text-white'
                          }`}
                        >
                          {activePerk.tier}
                        </span>
                      )}
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => useResetToken(lvl)}
                  disabled={memoryCleanerTokens <= 0}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 hover:border-purple-500/50 text-slate-300 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
                  <span>Memory Cleaner ({memoryCleanerTokens} Left)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                {eligiblePerks.map((perk) => {
                  const isSelected = activePerkId === perk.id;
                  const ownerLvl = takenPerkIds.get(perk.id);
                  const takenElsewhere = ownerLvl !== undefined && ownerLvl !== lvl;

                  return (
                    <button
                      type="button"
                      key={perk.id}
                      disabled={takenElsewhere}
                      onClick={() => selectPerkForLevel(lvl, perk)}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        takenElsewhere
                          ? 'bg-slate-950/40 border-slate-900 opacity-50 cursor-not-allowed'
                          : isSelected
                          ? 'bg-amber-950/40 border-amber-500/60 shadow-md cursor-pointer'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700 cursor-pointer'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="font-bold text-xs text-white flex items-center gap-1.5">
                          <span>{perk.name}</span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-black ${
                              perk.tier === 'S-Tier'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-purple-500/20 text-purple-300'
                            }`}
                          >
                            {perk.tier}
                          </span>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-amber-400 text-slate-950'
                              : takenElsewhere
                              ? 'text-rose-400'
                              : 'border border-slate-700'
                          }`}
                        >
                          {isSelected ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : takenElsewhere ? (
                            <Lock className="w-3 h-3" />
                          ) : null}
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                        {takenElsewhere ? `Already active in Lv.${ownerLvl} slot.` : perk.description}
                      </p>

                      <div className="text-[10px] text-amber-400/90 mt-2 pt-2 border-t border-slate-800/80">
                        💡 {perk.synergyTip}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
