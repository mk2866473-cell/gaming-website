/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Zap, Flame, Shield, Target, Sparkles, Calculator, 
  HelpCircle, ChevronDown, ChevronUp, Check, Copy, RotateCcw,
  Sliders, Award, Crosshair, Cpu, Gauge
} from 'lucide-react';

interface DescendantPreset {
  id: string;
  name: string;
  element: 'Electric' | 'Fire' | 'Chill' | 'Toxic' | 'Non-Attribute';
  archetype: 'Singular' | 'Dimension' | 'Fusion' | 'Tech';
  skillPowerModifier: number; // reference base skill modifier percentage
  baseCritRate: number; // percentage e.g. 10%
  critDamage: number; // base crit multiplier e.g. 1.5x
  description: string;
  signatureSkill: string;
}

const DESCENDANTS: DescendantPreset[] = [
  {
    id: 'bunny',
    name: 'Bunny / Ultimate Bunny',
    element: 'Electric',
    archetype: 'Singular',
    skillPowerModifier: 320,
    baseCritRate: 10,
    critDamage: 1.5,
    description: 'High voltage mob clearing and boss shocking.',
    signatureSkill: 'Lightning Emission (Skill 3)'
  },
  {
    id: 'lepic',
    name: 'Lepic / Ultimate Lepic',
    element: 'Fire',
    archetype: 'Tech',
    skillPowerModifier: 2450,
    baseCritRate: 15,
    critDamage: 1.6,
    description: 'Colossus melt boss killer with Overkill traction grenades.',
    signatureSkill: 'Overkill Traction Rounds (Skill 4)'
  },
  {
    id: 'gley',
    name: 'Gley / Ultimate Gley',
    element: 'Non-Attribute',
    archetype: 'Dimension',
    skillPowerModifier: 480,
    baseCritRate: 5,
    critDamage: 1.3,
    description: 'Infinite ammo frenzy scaling and Massacre skill ticks.',
    signatureSkill: 'Massacre (Skill 4)'
  },
  {
    id: 'freyna',
    name: 'Freyna / Ultimate Freyna',
    element: 'Toxic',
    archetype: 'Tech',
    skillPowerModifier: 620,
    baseCritRate: 5,
    critDamage: 1.5,
    description: 'Room-wide Poison and Room 0 Trauma spread.',
    signatureSkill: 'Venom Baptism (Skill 4)'
  },
  {
    id: 'valby',
    name: 'Valby / Ultimate Valby',
    element: 'Non-Attribute',
    archetype: 'Fusion',
    skillPowerModifier: 280,
    baseCritRate: 5,
    critDamage: 1.4,
    description: 'Clean Water puddle zone DOT and Laundry debuff.',
    signatureSkill: 'Clean Up (Skill 3)'
  },
  {
    id: 'hailey',
    name: 'Hailey',
    element: 'Chill',
    archetype: 'Singular',
    skillPowerModifier: 3800,
    baseCritRate: 50,
    critDamage: 2.2,
    description: 'High-crit railgun single-hit boss burst.',
    signatureSkill: 'Zenith Railgun (Skill 4)'
  }
];

export default function TfdSkillDamageSimulator() {
  const [selectedDescendantId, setSelectedDescendantId] = useState<string>('bunny');
  const [reactorPower, setReactorPower] = useState<number>(11500);
  const [reactorOptimizationActive, setReactorOptimizationActive] = useState<boolean>(true); // 1.6x Ultimate mounting
  const [skillPowerBoostPercent, setSkillPowerBoostPercent] = useState<number>(26); // General Skill Power Boost (e.g. Slayer 4pc +26.1%)
  const [skillPowerModifierAdd, setSkillPowerModifierAdd] = useState<number>(45); // Additive SPM modules
  const [elementalBonusPercent, setElementalBonusPercent] = useState<number>(35); // Element Skill Power Boost Ratio
  const [archetypeBonusPercent, setArchetypeBonusPercent] = useState<number>(25); // Archetype Skill Power Boost Ratio
  const [critRateModPercent, setCritRateModPercent] = useState<number>(120); // Front Lines + Skill Insight
  const [critDamageModPercent, setCritDamageModPercent] = useState<number>(95);
  const [estimatedTargetMitigationPercent, setEstimatedTargetMitigationPercent] = useState<number>(30);
  const [targetType, setTargetType] = useState<'normal' | 'colossus'>('colossus');

  const activeDescendant = useMemo(() => {
    return DESCENDANTS.find(d => d.id === selectedDescendantId) || DESCENDANTS[0];
  }, [selectedDescendantId]);

  // Real TFD multiplicative Skill Power bucket pipeline
  const results = useMemo(() => {
    const mountingMult = reactorOptimizationActive ? 1.6 : 1.0;
    const effectiveReactorPower = reactorPower * mountingMult;

    // Multiplicative Skill Power Boost buckets: Reactor * General * Element * Archetype
    const generalBucket = 1 + skillPowerBoostPercent / 100;
    const elementBucket = 1 + elementalBonusPercent / 100;
    const archetypeBucket = 1 + archetypeBonusPercent / 100;
    const totalSkillPower = effectiveReactorPower * generalBucket * elementBucket * archetypeBucket;

    // Skill Power Modifier adds directly to Base Skill Power Modifier %
    const totalModifier = (activeDescendant.skillPowerModifier + skillPowerModifierAdd) / 100;

    // Base Non-Crit Hit Damage
    const baseHitDamage = totalSkillPower * totalModifier;

    // Effective Crit Stats
    const finalCritRate = Math.min(100, activeDescendant.baseCritRate * (1 + critRateModPercent / 100));
    const finalCritDamage = activeDescendant.critDamage * (1 + critDamageModPercent / 100);

    // Critical Hit Damage
    const criticalHitDamage = baseHitDamage * finalCritDamage;

    // Average Expected Damage (Weighted)
    const critChance = finalCritRate / 100;
    const averageExpectedDamage = (baseHitDamage * (1 - critChance)) + (criticalHitDamage * critChance);

    // Estimated Target Defense / Resist Mitigation (user-adjustable estimate)
    const effectiveMitigation = targetType === 'colossus'
      ? Math.max(0, Math.min(90, estimatedTargetMitigationPercent)) / 100
      : Math.max(0, Math.min(90, Math.min(15, estimatedTargetMitigationPercent))) / 100;
    const netDamageToBoss = averageExpectedDamage * (1 - effectiveMitigation);
    const netCritDamageToBoss = criticalHitDamage * (1 - effectiveMitigation);

    return {
      effectiveReactorPower,
      totalSkillPower,
      totalModifierPercent: Math.round(totalModifier * 100),
      baseHitDamage: Math.round(baseHitDamage),
      finalCritRate: finalCritRate.toFixed(1),
      finalCritDamage: finalCritDamage.toFixed(2),
      criticalHitDamage: Math.round(criticalHitDamage),
      averageExpectedDamage: Math.round(averageExpectedDamage),
      netDamageToBoss: Math.round(netDamageToBoss),
      netCritDamageToBoss: Math.round(netCritDamageToBoss),
      effectiveMitigationPercent: Math.round(effectiveMitigation * 100)
    };
  }, [activeDescendant, reactorPower, reactorOptimizationActive, skillPowerBoostPercent, skillPowerModifierAdd, elementalBonusPercent, archetypeBonusPercent, critRateModPercent, critDamageModPercent, estimatedTargetMitigationPercent, targetType]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/70 p-5 sm:p-6 shadow-2xl">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
              <Zap className="w-4 h-4 text-cyan-300" />
              <span>THE FIRST DESCENDANT</span>
              <span className="text-zinc-600">·</span>
              <span className="text-emerald-400 font-mono">SKILL DAMAGE SIMULATOR</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Descendant Skill Damage Simulator
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Calculate skill burst damage using Reactor Skill Power, 1.6x Ultimate weapon mounting, multiplicative Skill Power / Element / Archetype buckets, and additive Skill Power Modifiers.
            </p>
          </div>

          <div className="flex items-center gap-2.5 bg-slate-900/90 border border-slate-700/80 px-4 py-3 rounded-xl shadow-inner shrink-0">
            <Target className="w-6 h-6 text-cyan-400" />
            <div>
              <span className="text-[11px] text-slate-400 block">Critical Hit Damage (Raw)</span>
              <span className="text-lg font-black text-cyan-300 font-mono">{results.criticalHitDamage.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Quick Result Meter */}
        <div className="mt-6 pt-5 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-xs text-slate-400 block">Boosted Skill Power</span>
            <span className="text-lg font-bold font-mono text-cyan-400">{Math.round(results.totalSkillPower).toLocaleString()}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-xs text-slate-400 block">Total Skill Modifier</span>
            <span className="text-lg font-bold font-mono text-amber-400">{results.totalModifierPercent}%</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-xs text-slate-400 block">Crit Rate / Crit DMG</span>
            <span className="text-lg font-bold font-mono text-purple-400">{results.finalCritRate}% / {results.finalCritDamage}×</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-xs text-slate-400 block">Est. Net Avg ({results.effectiveMitigationPercent}% Mit.)</span>
            <span className="text-lg font-bold font-mono text-emerald-400">{results.netDamageToBoss.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>Descendant & Reactor Setup</span>
            </h2>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Select Descendant Preset (Reference Base Skill %)</label>
              <select
                value={selectedDescendantId}
                onChange={(e) => setSelectedDescendantId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-none focus:border-cyan-500"
              >
                {DESCENDANTS.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.element} • {d.archetype} • {d.skillPowerModifier}% base)</option>
                ))}
              </select>
              <span className="text-[11px] text-cyan-400/90 mt-1 block">Signature Reference: {activeDescendant.signatureSkill} ({activeDescendant.skillPowerModifier}% base Skill Modifier)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Reactor Base Skill Power</label>
                <input
                  type="number"
                  step="500"
                  value={reactorPower}
                  onChange={(e) => setReactorPower(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Target Enemy Profile</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value as 'normal' | 'colossus')}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-none focus:border-cyan-500"
                >
                  <option value="colossus">Void Intercept Colossus (Est. Mitigation)</option>
                  <option value="normal">Field Monster / Vulgus</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <span className="text-sm font-bold text-white">Ultimate Reactor Optimization (160% / 1.6×)</span>
                <span className="text-xs text-slate-400 block">Unlocks 160% Skill Power when weapon mounting condition is met</span>
              </div>
              <input
                type="checkbox"
                checked={reactorOptimizationActive}
                onChange={(e) => setReactorOptimizationActive(e.target.checked)}
                className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
              />
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-amber-400" />
              <span>Multiplicative Skill Power Buckets & Modifiers</span>
            </h2>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>General Skill Power Boost Ratio (e.g. Slayer / Modules): +{skillPowerBoostPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  value={skillPowerBoostPercent}
                  onChange={(e) => setSkillPowerBoostPercent(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Elemental Skill Power Boost Ratio (Specialist / Reactor): +{elementalBonusPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  value={elementalBonusPercent}
                  onChange={(e) => setElementalBonusPercent(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Archetype Skill Power Boost Ratio (Singular/Tech/Fusion/Dim.): +{archetypeBonusPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  value={archetypeBonusPercent}
                  onChange={(e) => setArchetypeBonusPercent(parseInt(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Skill Power Modifier Add (Focus / Technician Modules): +{skillPowerModifierAdd}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  value={skillPowerModifierAdd}
                  onChange={(e) => setSkillPowerModifierAdd(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Skill Critical Hit Rate Bonus (Front Lines + Insight): +{critRateModPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="300"
                  value={critRateModPercent}
                  onChange={(e) => setCritRateModPercent(parseInt(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Skill Critical Hit Damage Bonus (Emergency Measures): +{critDamageModPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="250"
                  value={critDamageModPercent}
                  onChange={(e) => setCritDamageModPercent(parseInt(e.target.value))}
                  className="w-full accent-purple-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Estimated Target DEF/Resist Mitigation: {results.effectiveMitigationPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="70"
                  value={estimatedTargetMitigationPercent}
                  onChange={(e) => setEstimatedTargetMitigationPercent(parseInt(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Output Dashboard */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-6 rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-slate-900 to-cyan-950/40 shadow-xl space-y-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-cyan-400" />
              <span>Simulated Combat Damage Output</span>
            </h2>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Single Non-Crit Hit (Pre-Mitigation)</span>
                  <span className="text-xl font-bold font-mono text-slate-200">{results.baseHitDamage.toLocaleString()}</span>
                </div>
                <span className="text-xs font-mono px-2 py-1 bg-slate-800 text-slate-400 rounded">1.0× Raw</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 flex items-center justify-between">
                <div>
                  <span className="text-xs text-amber-300 block">Single Critical Strike (Pre-Mitigation)</span>
                  <span className="text-2xl font-black font-mono text-amber-300">{results.criticalHitDamage.toLocaleString()}</span>
                </div>
                <span className="text-xs font-mono px-2 py-1 bg-amber-950 text-amber-400 border border-amber-600/40 rounded font-bold">
                  {results.finalCritDamage}× CRIT
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/40 flex items-center justify-between">
                <div>
                  <span className="text-xs text-cyan-300 block">Average Expected Hit (Pre-Mitigation)</span>
                  <span className="text-xl font-bold font-mono text-cyan-300">{results.averageExpectedDamage.toLocaleString()}</span>
                </div>
                <span className="text-xs font-mono text-slate-400">{results.finalCritRate}% Crit Chance</span>
              </div>

              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-300 block">Estimated Net Hit vs Target (~{results.effectiveMitigationPercent}% Mitigation)</span>
                  <span className="text-2xl font-black font-mono text-emerald-400">{results.netDamageToBoss.toLocaleString()}</span>
                </div>
                <span className="text-xs font-mono text-emerald-300">Est. Post-Mitigation</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs text-slate-300">
              <h3 className="font-bold text-white uppercase tracking-wider">TFD Skill Bucket Rule</h3>
              <p className="leading-relaxed">
                Base Skill Power comes directly from your Reactor (×1.6 when holding the matched Ultimate weapon), then multiplies across independent Boost Ratio buckets (General × Element × Archetype). Skill Power Modifier % is added flat onto the skill's base percentage—so low-modifier DOT skills benefit most from Modifier modules, while high-modifier nukes benefit most from Boost Ratio buckets.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
