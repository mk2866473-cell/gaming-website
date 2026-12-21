import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Award,
  CheckCircle2,
  XCircle,
  Info
} from 'lucide-react';

interface GearSlotConfig {
  id: string;
  name: string;
  category: 'Weapon / Tool' | 'Clothing Slot';
  tier: 't1' | 't2' | 't3' | 't4';
  upgradeLevel: number; // 0, 1, 2, 3 rarity steps
  infusionsCount: number; // 0, 1, 2, 3 infusion slots
}

// Calibrated to Nightingale Realms Rebuilt post-rework scale (~20 early -> ~135 endgame cap)
const BASE_TIER_GS: Record<GearSlotConfig['tier'], number> = {
  t1: 20, // Simple / Common (T1)
  t2: 45, // Refined / Uncommon (T2)
  t3: 75, // Excellent / Rare (T3)
  t4: 105 // Ascended / Mystic (T4-T5)
};

// Exact 8 Gear Score slots in Nightingale: Active Main-Hand + 7 Clothing slots.
// Off-Hand (Umbrella, Lantern, Sickle, etc.) does NOT contribute directly to Gear Score.
const INITIAL_SLOTS: GearSlotConfig[] = [
  { id: 'mainhand', name: 'Main Hand (Active Weapon / Tool)', category: 'Weapon / Tool', tier: 't2', upgradeLevel: 1, infusionsCount: 1 },
  { id: 'hat', name: 'Hat (Headgear)', category: 'Clothing Slot', tier: 't2', upgradeLevel: 1, infusionsCount: 0 },
  { id: 'gear', name: 'Gear (Outerwear / Coat)', category: 'Clothing Slot', tier: 't2', upgradeLevel: 1, infusionsCount: 1 },
  { id: 'top', name: 'Top (Shirt / Vest)', category: 'Clothing Slot', tier: 't2', upgradeLevel: 0, infusionsCount: 0 },
  { id: 'bottom', name: 'Bottom (Trousers / Skirt)', category: 'Clothing Slot', tier: 't2', upgradeLevel: 0, infusionsCount: 0 },
  { id: 'gloves', name: 'Gloves', category: 'Clothing Slot', tier: 't1', upgradeLevel: 1, infusionsCount: 0 },
  { id: 'shoes', name: 'Shoes (Boots)', category: 'Clothing Slot', tier: 't2', upgradeLevel: 0, infusionsCount: 0 },
  { id: 'back', name: 'Back (Pack / Cape)', category: 'Clothing Slot', tier: 't1', upgradeLevel: 1, infusionsCount: 0 }
];

const REALM_GATES = [
  { name: 'Abeyance Realm (T1)', minGS: 10 },
  { name: "Sylvan's Cradle / Antiquarian (T2)", minGS: 25 },
  { name: "Welkin's Reach / Astrolabe (T2)", minGS: 35 },
  { name: 'Provisioner Realm (T3)', minGS: 45 },
  { name: 'Herbarium Realm (T3)', minGS: 55 },
  { name: 'Gloom & Hunt Realms (T3)', minGS: 70 },
  { name: 'The Watch & Gauntlet (T4)', minGS: 95 },
  { name: 'Ascended Apex / Max Ceiling', minGS: 120 }
];

export default function NightingaleGearScoreCalculator() {
  const [slots, setSlots] = useState<GearSlotConfig[]>(INITIAL_SLOTS);
  const [mainHandHolstered, setMainHandHolstered] = useState<boolean>(false);

  const calculateSlotGS = (slot: GearSlotConfig) => {
    if (slot.id === 'mainhand' && mainHandHolstered) return 0;
    const base = BASE_TIER_GS[slot.tier] || 20;
    const upgradeBonus = slot.upgradeLevel * 6;
    const infusionBonus = slot.infusionsCount * 4;
    return base + upgradeBonus + infusionBonus;
  };

  const totalGearScore = useMemo(() => {
    const sum = slots.reduce((acc, slot) => acc + calculateSlotGS(slot), 0);
    return Math.round(sum / slots.length);
  }, [slots, mainHandHolstered]);

  const updateSlot = <K extends keyof GearSlotConfig>(id: string, field: K, val: GearSlotConfig[K]) => {
    setSlots((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: val } : s))
    );
  };

  const setAllTiers = (tier: GearSlotConfig['tier']) => {
    setSlots((prev) => prev.map((s) => ({ ...s, tier })));
  };

  return (
    <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 text-slate-100 shadow-xl">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Gear Score Tier & Infusion Leveling Calculator
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">
              Estimate equipped Gear Score across Main Hand + all 7 Clothing slots (Hat, Gear, Top, Bottom, Gloves, Shoes, Back) under Realms Rebuilt scaling.
            </p>
          </div>
        </div>
      </div>

      {/* Off-hand & Main-hand mechanics note */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-300">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p>
            <strong>8 Active GS Slots:</strong> Gear Score averages your held <strong>Main-Hand</strong> item + <strong>7 Clothing slots</strong>.
            Off-hand items (Umbrellas / Lanterns) do <em>not</em> count toward Gear Score, and sheathing your Main-Hand counts as 0.
          </p>
        </div>
        <button
          onClick={() => setMainHandHolstered((v) => !v)}
          className={`shrink-0 px-3 py-1.5 rounded text-xs font-semibold border transition-all ${
            mainHandHolstered
              ? 'bg-rose-950/60 border-rose-500/40 text-rose-300'
              : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
          }`}
        >
          {mainHandHolstered ? 'Main Hand: Sheathed (0 GS)' : 'Main Hand: Drawn (Active)'}
        </button>
      </div>

      {/* Top Controls & Preset Tiers */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-300">Quick Gear Tier Presets:</span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setAllTiers('t1')}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded text-xs font-medium"
          >
            All Simple (T1)
          </button>
          <button
            onClick={() => setAllTiers('t2')}
            className="px-3 py-1.5 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 rounded text-xs font-medium"
          >
            All Refined (T2)
          </button>
          <button
            onClick={() => setAllTiers('t3')}
            className="px-3 py-1.5 bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/40 text-cyan-300 rounded text-xs font-medium"
          >
            All Excellent (T3)
          </button>
          <button
            onClick={() => setAllTiers('t4')}
            className="px-3 py-1.5 bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-amber-300 rounded text-xs font-medium"
          >
            All Ascended / Apex (T4–T5)
          </button>
        </div>
      </div>

      {/* Equipment Slots Grid (8 Slots) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {slots.map((slot) => {
          const slotGS = calculateSlotGS(slot);
          const isHolstered = slot.id === 'mainhand' && mainHandHolstered;
          return (
            <div
              key={slot.id}
              className={`bg-slate-950/80 border rounded-xl p-4 space-y-3 ${
                isHolstered ? 'border-rose-500/40 opacity-75' : 'border-slate-800'
              }`}
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-2 gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 block">{slot.category}</span>
                  <span className="font-semibold text-xs text-white truncate block">{slot.name}</span>
                </div>
                <span className="text-sm font-bold text-emerald-400 border border-emerald-500/20 px-2 py-0.5 shrink-0">
                  GS {slotGS}
                </span>
              </div>

              {/* Tier Select */}
              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 block">Workbench / Material Tier:</label>
                <select
                  value={slot.tier}
                  onChange={(e) => updateSlot(slot.id, 'tier', e.target.value as GearSlotConfig['tier'])}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-white"
                >
                  <option value="t1">Simple / T1 (~20 GS)</option>
                  <option value="t2">Refined / T2 (~45 GS)</option>
                  <option value="t3">Excellent / T3 (~75 GS)</option>
                  <option value="t4">Ascended / T4–T5 (~105 GS)</option>
                </select>
              </div>

              {/* Upgrade Bench Level */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Upgrade Bench Steps:</span>
                  <span className="text-emerald-300 font-semibold">+{slot.upgradeLevel * 6} GS</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[0, 1, 2, 3].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => updateSlot(slot.id, 'upgradeLevel', lvl)}
                      className={`py-1 text-[11px] rounded border transition-all ${
                        slot.upgradeLevel === lvl
                          ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      +{lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Infusions Count */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Infusion / Charm Bonus:</span>
                  <span className="text-cyan-300 font-semibold">+{slot.infusionsCount * 4} GS</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[0, 1, 2, 3].map((inf) => (
                    <button
                      key={inf}
                      onClick={() => updateSlot(slot.id, 'infusionsCount', inf)}
                      className={`py-1 text-[11px] rounded border transition-all ${
                        slot.infusionsCount === inf
                          ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {inf}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Dashboard & Realm Access Matrix */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-emerald-500/20 pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-500/80">
              REALMS REBUILT GEAR ESTIMATE
            </span>
            <h3 className="text-xl font-bold text-white mt-1">Estimated Average Gear Score</h3>
          </div>
          <div className="text-center sm:text-right">
            <span className="text-4xl font-extrabold text-emerald-400 drop-shadow-md">
              GS {totalGearScore}
            </span>
            <span className="text-xs text-slate-400 block mt-0.5">
              Average across 8 slots (Main Hand + 7 Clothing · Endgame cap ~135)
            </span>
          </div>
        </div>

        {/* Realm Access Matrix */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" /> Recommended Balanced Progression Benchmarks
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {REALM_GATES.map((gate, i) => {
              const unlocked = totalGearScore >= gate.minGS;
              return (
                <div
                  key={i}
                  className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
                    unlocked
                      ? 'bg-slate-900/90 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-950/40 border-slate-800 text-slate-500 opacity-60'
                  }`}
                >
                  <div>
                    <span className="font-semibold block">{gate.name}</span>
                    <span className="text-[11px] text-slate-400">Target GS {gate.minGS}+</span>
                  </div>
                  {unlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500/60 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
