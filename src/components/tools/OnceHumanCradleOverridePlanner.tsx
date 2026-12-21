/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Zap, CheckCircle2, Bookmark, Lock, Info
} from 'lucide-react';

type BuildKeyword = 'Any' | 'Power Surge' | 'Shrapnel' | 'Frost Vortex' | 'Burn' | 'Unstable Bomber';

interface CradlePerk {
  id: string;
  name: string;
  tier: number;
  category: 'Weapon' | 'Status / Elemental' | 'Survival' | 'Deviant';
  description: string;
  bonuses: {
    weaponDmg?: number;
    statusDmg?: number;
    critDmg?: number;
    shieldBonus?: number;
    deviantDmg?: number;
  };
  keyWordAffinity?: Exclude<BuildKeyword, 'Any'>;
}

const CRADLE_PERKS: CradlePerk[] = [
  // Tier 1
  { id: 'auto-weapon', name: 'Automatic Weapon Enhancement', tier: 1, category: 'Weapon', description: 'Boosts Assault Rifle & SMG Weapon Damage after hits.', bonuses: { weaponDmg: 15 } },
  { id: 'handgun-specialist', name: 'Handgun Specialist', tier: 1, category: 'Weapon', description: 'Boosts Pistol & Revolver Weapon Damage and reload speed.', bonuses: { weaponDmg: 20 } },
  { id: 'shotgun-blast', name: 'Close Quarters Blast', tier: 1, category: 'Weapon', description: 'Increases Shotgun damage against nearby targets.', bonuses: { weaponDmg: 18 } },
  { id: 'tactical-combo', name: 'Tactical Combo', tier: 1, category: 'Weapon', description: 'Weapon swapping temporarily boosts reload speed & fire rate.', bonuses: { weaponDmg: 5 } },
  { id: 'anti-anomaly', name: 'Anti-Anomaly Barrier', tier: 1, category: 'Survival', description: 'Reduces Deviation & anomaly damage taken.', bonuses: { shieldBonus: 10 } },

  // Tier 2
  { id: 'status-boost', name: 'Status Enhancement', tier: 2, category: 'Status / Elemental', description: 'Increases Status / Elemental damage across triggered procs.', bonuses: { statusDmg: 15 } },
  { id: 'heavy-firepower', name: 'Heavy Firepower', tier: 2, category: 'Weapon', description: 'Increases LMG & Sniper Rifle Weakspot & weapon damage.', bonuses: { weaponDmg: 10, critDmg: 10 } },
  { id: 'lone-wolf', name: 'Lone Wolf', tier: 2, category: 'Survival', description: 'Grants bonus damage when fighting without nearby allies.', bonuses: { weaponDmg: 12 } },
  { id: 'deviant-assist', name: 'Deviant Assistance', tier: 2, category: 'Deviant', description: 'Increases active Combat Deviant skill damage.', bonuses: { deviantDmg: 25 } },

  // Tier 3 (Keyword Specific)
  { id: 'shrapnel-souvenir', name: 'Shrapnel Souvenir', tier: 3, category: 'Weapon', description: 'Shrapnel triggers gain a chance to refund bullets directly to the magazine.', bonuses: { weaponDmg: 10 }, keyWordAffinity: 'Shrapnel' },
  { id: 'transient-impact', name: 'Transient Impact', tier: 3, category: 'Status / Elemental', description: 'Power Surge triggers chain secondary Shock arcs to nearby targets.', bonuses: { statusDmg: 20 }, keyWordAffinity: 'Power Surge' },
  { id: 'frost-compression', name: 'Frost Vortex Compression', tier: 3, category: 'Status / Elemental', description: 'Frost Vortex expands pull/control and boosts Frost damage.', bonuses: { statusDmg: 15 }, keyWordAffinity: 'Frost Vortex' },
  { id: 'pyroclast', name: 'Pyroclast / Blaze Detonation', tier: 3, category: 'Status / Elemental', description: 'Max Burn stacks trigger heavy fire detonation damage.', bonuses: { statusDmg: 25 }, keyWordAffinity: 'Burn' },
  { id: 'unstable-blast', name: 'Unstable Blast Wave', tier: 3, category: 'Weapon', description: 'Expands Unstable Bomber blast radius and explosion scaling.', bonuses: { weaponDmg: 15, critDmg: 15 }, keyWordAffinity: 'Unstable Bomber' },

  // Tier 4
  { id: 'deadly-reflex', name: 'Deadly Reflex', tier: 4, category: 'Survival', description: 'Perfect dodges temporarily increase Critical Damage.', bonuses: { critDmg: 25 } },
  { id: 'shield-reinforce', name: 'Shield Reinforcement', tier: 4, category: 'Survival', description: 'Increases Shield capacity & restores shield on kills.', bonuses: { shieldBonus: 20 } },
  { id: 'sprint-rebound', name: 'Combat Agility', tier: 4, category: 'Survival', description: 'Improves Sprint Speed & Stamina recovery during combat.', bonuses: { weaponDmg: 0 } },
  { id: 'sustained-suppress', name: 'Sustained Suppression', tier: 4, category: 'Weapon', description: 'Sustained firing stacks progressive Weapon DMG bonuses.', bonuses: { weaponDmg: 15 } },

  // Tier 5
  { id: 'cradle-awakening', name: 'Deviant Mastery / Awakening', tier: 5, category: 'Deviant', description: 'Summoning a Combat Deviant temporarily boosts your Weapon DMG.', bonuses: { weaponDmg: 15, deviantDmg: 15 } },
  { id: 'kinetic-overdrive', name: 'Kinetic Overdrive', tier: 5, category: 'Weapon', description: 'Kills temporarily boost Fire Rate and reload speed.', bonuses: { weaponDmg: 10 } },
  { id: 'thermal-discharge', name: 'Thermal / Status Discharge', tier: 5, category: 'Status / Elemental', description: 'Triggering status procs emits periodic area shockwaves.', bonuses: { statusDmg: 15 } }
];

const PRESET_BUILDS: Array<{ name: string; focus: BuildKeyword; perks: string[] }> = [
  {
    name: 'Power Surge SOCR Build',
    focus: 'Power Surge',
    perks: ['auto-weapon', 'status-boost', 'transient-impact', 'deviant-assist', 'deadly-reflex', 'cradle-awakening', 'shield-reinforce', 'lone-wolf']
  },
  {
    name: 'Shrapnel Rifle Boss Melter',
    focus: 'Shrapnel',
    perks: ['heavy-firepower', 'shrapnel-souvenir', 'deadly-reflex', 'sustained-suppress', 'kinetic-overdrive', 'cradle-awakening', 'shield-reinforce', 'auto-weapon']
  },
  {
    name: 'Frost Vortex CC Specialist',
    focus: 'Frost Vortex',
    perks: ['auto-weapon', 'status-boost', 'frost-compression', 'deviant-assist', 'cradle-awakening', 'shield-reinforce', 'thermal-discharge', 'deadly-reflex']
  },
  {
    name: 'Burn KVD Explosion Build',
    focus: 'Burn',
    perks: ['heavy-firepower', 'status-boost', 'pyroclast', 'thermal-discharge', 'cradle-awakening', 'deadly-reflex', 'shield-reinforce', 'sustained-suppress']
  }
];

export default function OnceHumanCradleOverridePlanner() {
  const [selectedFocus, setSelectedFocus] = useState<BuildKeyword>('Power Surge');
  const [selectedPerkIds, setSelectedPerkIds] = useState<string[]>(PRESET_BUILDS[0].perks);
  const [activeFilter, setActiveFilter] = useState<string>('All');

  const maxCapacity = 8;
  const currentCount = selectedPerkIds.length;
  const isFull = currentCount >= maxCapacity;

  const isPerkBlockedByFocus = (perk: CradlePerk, focus: BuildKeyword): boolean => {
    if (focus === 'Any' || !perk.keyWordAffinity) return false;
    return perk.keyWordAffinity !== focus;
  };

  const handleFocusChange = (focus: BuildKeyword) => {
    setSelectedFocus(focus);
    if (focus !== 'Any') {
      setSelectedPerkIds((prev) =>
        prev.filter((id) => {
          const perk = CRADLE_PERKS.find((p) => p.id === id);
          return perk ? !isPerkBlockedByFocus(perk, focus) : false;
        })
      );
    }
  };

  const togglePerk = (perk: CradlePerk) => {
    if (isPerkBlockedByFocus(perk, selectedFocus)) return;
    setSelectedPerkIds((prev) => {
      if (prev.includes(perk.id)) {
        return prev.filter((p) => p !== perk.id);
      }
      if (prev.length >= maxCapacity) {
        return prev; // Block > 8 slots
      }
      return [...prev, perk.id];
    });
  };

  const applyPreset = (preset: { name: string; focus: BuildKeyword; perks: string[] }) => {
    setSelectedFocus(preset.focus);
    setSelectedPerkIds(preset.perks.slice(0, maxCapacity));
  };

  const clearAll = () => {
    setSelectedPerkIds([]);
  };

  const buildSummary = useMemo(() => {
    let weaponDmg = 0;
    let statusDmg = 0;
    let critDmg = 0;
    let shieldBonus = 0;
    let deviantDmg = 0;

    selectedPerkIds.forEach((id) => {
      const perk = CRADLE_PERKS.find((p) => p.id === id);
      if (perk?.bonuses) {
        if (perk.bonuses.weaponDmg) weaponDmg += perk.bonuses.weaponDmg;
        if (perk.bonuses.statusDmg) statusDmg += perk.bonuses.statusDmg;
        if (perk.bonuses.critDmg) critDmg += perk.bonuses.critDmg;
        if (perk.bonuses.shieldBonus) shieldBonus += perk.bonuses.shieldBonus;
        if (perk.bonuses.deviantDmg) deviantDmg += perk.bonuses.deviantDmg;
      }
    });

    return { weaponDmg, statusDmg, critDmg, shieldBonus, deviantDmg };
  }, [selectedPerkIds]);

  const filteredPerks = useMemo(() => {
    if (activeFilter === 'All') return CRADLE_PERKS;
    return CRADLE_PERKS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  const categories = ['All', 'Weapon', 'Status / Elemental', 'Survival', 'Deviant'];
  const keywords: BuildKeyword[] = ['Any', 'Power Surge', 'Shrapnel', 'Frost Vortex', 'Burn', 'Unstable Bomber'];

  return (
    <div className="space-y-8">
      {/* Overview Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Season Cradle Overrides • Strict 8-Slot Cap</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Once Human Cradle Override Build Planner
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
              Plan 8-slot Cradle Override synergies by weapon keyword. Selecting a primary Keyword Focus locks out off-keyword overrides, and the hard 8-slot cap blocks over-allocation.
            </p>
          </div>

          <div className="w-full md:w-56 bg-slate-950/80 border border-cyan-500/40 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-semibold">Cradle Capacity:</span>
              <span className={`font-mono font-black ${isFull ? 'text-amber-400' : 'text-cyan-400'}`}>
                {currentCount} / {maxCapacity} Slots
              </span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-cyan-500 to-purple-400"
                style={{ width: `${Math.min(100, (currentCount / maxCapacity) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 pt-1">
              <span>{isFull ? 'Cap Reached (8/8)' : `${maxCapacity - currentCount} Slots Left`}</span>
              <button onClick={clearAll} className="text-rose-400 hover:text-rose-300">
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Season Rotation Notice */}
      <div className="bg-slate-900/70 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-amber-300">Seasonal Scenario Note:</strong> Specific Cradle Override nodes and exact percentage modifiers rotate across Scenarios (Manibus vs. Way of Winter vs. Evolution&apos;s Call). Aggregate totals on the right represent modeled archetype bonuses across common seasonal nodes.
        </p>
      </div>

      {/* Keyword Focus & Presets */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Weapon Keyword Focus (Blocks mismatched Tier-3 Keyword Overrides):
          </div>
          <div className="flex flex-wrap gap-2">
            {keywords.map((kw) => (
              <button
                key={kw}
                onClick={() => handleFocusChange(kw)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedFocus === kw
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {kw === 'Any' ? 'No Lock (Free Mix)' : kw}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
            <Bookmark className="w-4 h-4 text-amber-400" />
            <span>Quick Meta Build Presets:</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PRESET_BUILDS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => applyPreset(preset)}
                className="px-3 py-2 bg-slate-950 hover:bg-purple-950/40 border border-slate-800 hover:border-purple-500/40 rounded-xl text-left transition-all"
              >
                <div className="text-xs font-bold text-white truncate">{preset.name}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{preset.focus} • 8 Slots</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Perks Selection */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeFilter === cat
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredPerks.map((perk) => {
              const isSelected = selectedPerkIds.includes(perk.id);
              const blockedByFocus = isPerkBlockedByFocus(perk, selectedFocus);
              const blockedByCap = !isSelected && isFull;
              const isDisabled = blockedByFocus || blockedByCap;

              return (
                <button
                  type="button"
                  key={perk.id}
                  disabled={isDisabled}
                  onClick={() => togglePerk(perk)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    blockedByFocus
                      ? 'bg-slate-950/40 border-slate-900 text-slate-600 opacity-50 cursor-not-allowed'
                      : isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/60 shadow-lg shadow-cyan-950/40 cursor-pointer'
                      : blockedByCap
                      ? 'bg-slate-900/50 border-slate-800/60 opacity-60 cursor-not-allowed'
                      : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          Tier {perk.tier}
                        </span>
                        {perk.keyWordAffinity && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/30">
                            {perk.keyWordAffinity}
                          </span>
                        )}
                      </div>
                      <h4 className={`text-sm font-bold mt-1.5 ${isSelected ? 'text-cyan-300' : 'text-white'}`}>
                        {perk.name}
                      </h4>
                    </div>

                    <div
                      className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                        isSelected
                          ? 'bg-cyan-500 text-slate-950'
                          : isDisabled
                          ? 'border border-slate-800 text-rose-400'
                          : 'border border-slate-700 text-transparent'
                      }`}
                    >
                      {isSelected ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : isDisabled ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : null}
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {blockedByFocus
                      ? `Locked by ${selectedFocus} build focus (requires ${perk.keyWordAffinity}).`
                      : perk.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Col: Aggregate Combat Buffs */}
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-cyan-500/40 rounded-2xl p-5 space-y-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Modeled Override Buffs ({currentCount}/8)
            </h4>

            <div className="space-y-3">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-400">Est. Weapon Damage:</span>
                <span className="text-lg font-black font-mono text-cyan-400">+{buildSummary.weaponDmg}%</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-400">Est. Status / Elemental DMG:</span>
                <span className="text-lg font-black font-mono text-purple-400">+{buildSummary.statusDmg}%</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-400">Est. Crit Damage:</span>
                <span className="text-lg font-black font-mono text-amber-400">+{buildSummary.critDmg}%</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-400">Est. Shield Boost:</span>
                <span className="text-lg font-black font-mono text-emerald-400">+{buildSummary.shieldBonus}%</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-400">Est. Deviant Power:</span>
                <span className="text-lg font-black font-mono text-rose-400">+{buildSummary.deviantDmg}%</span>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-400 border-t border-slate-800">
              💡 <span className="font-semibold text-slate-300">Note:</span> Cradle Overrides swap freely outside active boss combat. Deselect an active node to free a slot once at 8/8.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
