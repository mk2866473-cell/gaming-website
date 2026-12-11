/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Crosshair,
  Flame,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Target,
  Zap,
} from 'lucide-react';
import {
  DOTA2_DAMAGE_MODIFIERS,
  calculateDota2Damage,
  getArmorMultiplier,
} from '../../data/dota2DamageData';

const SCENARIO_PRESETS = [
  {
    name: 'Late Carry Right-Click vs Tank',
    rawPhys: 340,
    rawMagic: 850,
    hp: 3200,
    armor: 14,
    magicRes: 27,
    items: ['def-assault-cuirass', 'atk-desolator', 'def-eternal-shroud'],
  },
  {
    name: 'Laguna / Finger Burst vs Support',
    rawPhys: 120,
    rawMagic: 950,
    hp: 1550,
    armor: 6,
    magicRes: 26,
    items: ['def-glimmer-cape', 'atk-kaya', 'atk-ethereal'],
  },
  {
    name: 'Minus-Armor Siege Shred',
    rawPhys: 260,
    rawMagic: 300,
    hp: 2400,
    armor: 10,
    magicRes: 25,
    items: ['atk-desolator', 'atk-assault-cuirass', 'atk-orb-corrosion'],
  },
  {
    name: 'Pipe + BKB Magic Mitigation',
    rawPhys: 180,
    rawMagic: 1200,
    hp: 2600,
    armor: 12,
    magicRes: 27,
    items: ['def-pipe', 'def-bkb'],
  },
];

const ARMOR_CURVE_POINTS = [-15, -10, -5, 0, 5, 10, 15, 20, 25, 30, 40];

export default function Dota2DamageCalculator() {
  const [rawPhysicalDamage, setRawPhysicalDamage] = useState<number>(250);
  const [rawMagicDamage, setRawMagicDamage] = useState<number>(750);
  const [targetHp, setTargetHp] = useState<number>(2200);
  const [targetBaseArmor, setTargetBaseArmor] = useState<number>(10);
  const [targetBaseMagicResPct, setTargetBaseMagicResPct] = useState<number>(27);
  const [activeModifierIds, setActiveModifierIds] = useState<string[]>([
    'def-blade-mail',
    'atk-desolator',
    'def-eternal-shroud',
  ]);

  const result = useMemo(
    () =>
      calculateDota2Damage({
        rawPhysicalDamage,
        rawMagicDamage,
        targetHp,
        targetBaseArmor,
        targetBaseMagicResPct,
        activeModifierIds,
      }),
    [
      rawPhysicalDamage,
      rawMagicDamage,
      targetHp,
      targetBaseArmor,
      targetBaseMagicResPct,
      activeModifierIds,
    ]
  );

  const toggleModifier = (id: string) => {
    setActiveModifierIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleReset = () => {
    setRawPhysicalDamage(250);
    setRawMagicDamage(750);
    setTargetHp(2200);
    setTargetBaseArmor(10);
    setTargetBaseMagicResPct(27);
    setActiveModifierIds([]);
  };

  const applyPreset = (preset: (typeof SCENARIO_PRESETS)[number]) => {
    setRawPhysicalDamage(preset.rawPhys);
    setRawMagicDamage(preset.rawMagic);
    setTargetHp(preset.hp);
    setTargetBaseArmor(preset.armor);
    setTargetBaseMagicResPct(preset.magicRes);
    setActiveModifierIds(preset.items);
  };

  const physicalModifiers = useMemo(
    () => DOTA2_DAMAGE_MODIFIERS.filter((m) => m.type === 'physical'),
    []
  );
  const magicModifiers = useMemo(
    () => DOTA2_DAMAGE_MODIFIERS.filter((m) => m.type === 'magic'),
    []
  );

  return (
    <div className="space-y-8">
      {/* Top Banner Header Card */}
      <div className="bg-[#0b101d] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
              <Crosshair className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                Dota 2 Physical Armor &amp; Magic Resistance Calculator
              </h2>
              <p className="text-xs text-slate-400">
                Compare exact post-mitigation damage, Effective HP (EHP), and hits to kill before and after equipping Dota 2 items.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-xs font-semibold text-slate-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear All Items
          </button>
        </div>

        {/* Combat Presets */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Combat Scenarios:
          </span>
          {SCENARIO_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#0f1422] hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 transition-colors cursor-pointer"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: Input Parameters (Left 5 Cols) + With/Without Comparison Outputs (Right 7 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* INPUT CONTROLS (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Attacker Raw Damage Inputs */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800/80 pb-2.5">
              <Swords className="w-4 h-4 text-rose-400" />
              <span>1. Incoming Attack &amp; Spell Damage</span>
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="raw-phys-input" className="text-slate-300 font-semibold">
                    Raw Physical Attack Damage
                  </label>
                  <span className="font-mono tabular-nums text-amber-300 font-bold">
                    {rawPhysicalDamage} dmg
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="raw-phys-input"
                    type="number"
                    min={0}
                    max={5000}
                    step={10}
                    value={rawPhysicalDamage}
                    onChange={(e) =>
                      setRawPhysicalDamage(Math.max(0, Math.min(5000, Number(e.target.value) || 0)))
                    }
                    className="w-24 px-2.5 py-1.5 rounded-lg bg-[#0b101d] border border-slate-700 text-white font-mono tabular-nums text-sm font-bold text-center focus:outline-none focus:border-cyan-500"
                  />
                  <input
                    type="range"
                    min={40}
                    max={1000}
                    step={10}
                    value={Math.min(1000, rawPhysicalDamage)}
                    onChange={(e) => setRawPhysicalDamage(Number(e.target.value))}
                    aria-label="Raw physical damage slider"
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="raw-magic-input" className="text-slate-300 font-semibold">
                    Raw Magical Spell Damage
                  </label>
                  <span className="font-mono tabular-nums text-sky-300 font-bold">
                    {rawMagicDamage} dmg
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="raw-magic-input"
                    type="number"
                    min={0}
                    max={5000}
                    step={25}
                    value={rawMagicDamage}
                    onChange={(e) =>
                      setRawMagicDamage(Math.max(0, Math.min(5000, Number(e.target.value) || 0)))
                    }
                    className="w-24 px-2.5 py-1.5 rounded-lg bg-[#0b101d] border border-slate-700 text-white font-mono tabular-nums text-sm font-bold text-center focus:outline-none focus:border-cyan-500"
                  />
                  <input
                    type="range"
                    min={50}
                    max={1800}
                    step={25}
                    value={Math.min(1800, rawMagicDamage)}
                    onChange={(e) => setRawMagicDamage(Number(e.target.value))}
                    aria-label="Raw magical damage slider"
                    className="flex-1 accent-sky-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Defender Base Stats (Without Items) */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800/80 pb-2.5">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>2. Defender Base Profile (No Items)</span>
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="target-hp-input" className="text-slate-300 font-semibold">
                    Target Max Health
                  </label>
                  <span className="font-mono tabular-nums text-emerald-400 font-bold">
                    {targetHp.toLocaleString()} HP
                  </span>
                </div>
                <input
                  id="target-hp-input"
                  type="range"
                  min={500}
                  max={6000}
                  step={50}
                  value={targetHp}
                  onChange={(e) => setTargetHp(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="target-armor-input" className="text-slate-300 font-semibold">
                    Base Hero Armor (Without Items)
                  </label>
                  <span className="font-mono tabular-nums text-amber-300 font-bold">
                    {targetBaseArmor} Armor
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="target-armor-input"
                    type="number"
                    min={-25}
                    max={80}
                    step={1}
                    value={targetBaseArmor}
                    onChange={(e) =>
                      setTargetBaseArmor(Math.max(-25, Math.min(80, Number(e.target.value) || 0)))
                    }
                    className="w-20 px-2 py-1.5 rounded-lg bg-[#0b101d] border border-slate-700 text-white font-mono tabular-nums text-sm font-bold text-center focus:outline-none focus:border-cyan-500"
                  />
                  <input
                    type="range"
                    min={-15}
                    max={45}
                    step={1}
                    value={Math.max(-15, Math.min(45, targetBaseArmor))}
                    onChange={(e) => setTargetBaseArmor(Number(e.target.value))}
                    aria-label="Base hero armor slider"
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="target-mr-input" className="text-slate-300 font-semibold">
                    Base Magic Resistance (25% + INT)
                  </label>
                  <span className="font-mono tabular-nums text-violet-300 font-bold">
                    {targetBaseMagicResPct}%
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="target-mr-input"
                    type="number"
                    min={0}
                    max={80}
                    step={1}
                    value={targetBaseMagicResPct}
                    onChange={(e) =>
                      setTargetBaseMagicResPct(
                        Math.max(0, Math.min(80, Number(e.target.value) || 0))
                      )
                    }
                    className="w-20 px-2 py-1.5 rounded-lg bg-[#0b101d] border border-slate-700 text-white font-mono tabular-nums text-sm font-bold text-center focus:outline-none focus:border-cyan-500"
                  />
                  <input
                    type="range"
                    min={0}
                    max={55}
                    step={1}
                    value={Math.min(55, targetBaseMagicResPct)}
                    onChange={(e) => setTargetBaseMagicResPct(Number(e.target.value))}
                    aria-label="Base magic resistance slider"
                    className="flex-1 accent-violet-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* COMPARISON OUTPUT PANEL (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* PHYSICAL DAMAGE: WITHOUT ITEMS VS WITH ITEMS */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" />
                <span>Physical Damage vs Armor Breakdown</span>
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Armor Shift: <strong className="text-white">{result.baseArmor}</strong> →{' '}
                <strong
                  className={
                    result.modifiedArmor >= result.baseArmor ? 'text-emerald-400' : 'text-rose-400'
                  }
                >
                  {result.modifiedArmor} Armor
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Without Items */}
              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Without Items (Base Armor)
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">Actual Hit Damage</span>
                  <span className="text-2xl font-black font-mono tabular-nums text-white">
                    {result.basePhysDamageDealt}
                  </span>
                </div>
                <div className="space-y-1 text-xs pt-2 border-t border-slate-800/80 font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Armor Reduction:</span>
                    <span className="text-amber-300">{result.basePhysReductionPct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Damage Multiplier:</span>
                    <span className="text-slate-200">{result.basePhysMultiplier}×</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Physical EHP:</span>
                    <span className="text-emerald-400 font-bold">
                      {result.basePhysEhp.toLocaleString()} HP
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Attacks to Kill:</span>
                    <span className="text-slate-200 font-bold">{result.basePhysHitsToKill} hits</span>
                  </div>
                </div>
              </div>

              {/* With Items */}
              <div className="bg-[#0b101d] border border-amber-500/30 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  With Equipped Items ({result.modifiedArmor} Armor)
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">Actual Hit Damage</span>
                  <span className="text-2xl font-black font-mono tabular-nums text-amber-300">
                    {result.modifiedPhysDamageDealt}
                  </span>
                </div>
                <div className="space-y-1 text-xs pt-2 border-t border-slate-800/80 font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Armor Reduction:</span>
                    <span
                      className={
                        result.modifiedPhysReductionPct >= 0 ? 'text-amber-300' : 'text-rose-400'
                      }
                    >
                      {result.modifiedPhysReductionPct}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Damage Multiplier:</span>
                    <span className="text-slate-200">
                      {result.modifiedPhysMultiplier}×
                      {result.flatPhysBlocked > 0 ? ` (−${result.flatPhysBlocked} block)` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Physical EHP:</span>
                    <span className="text-emerald-400 font-bold">
                      {result.modifiedPhysEhp.toLocaleString()} HP
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Attacks to Kill:</span>
                    <span className="text-white font-bold">{result.modifiedPhysHitsToKill} hits</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MAGIC DAMAGE: WITHOUT ITEMS VS WITH ITEMS */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-sky-400" />
                <span>Magic Damage vs Magic Resistance Breakdown</span>
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Magic Res: <strong className="text-white">{result.baseMagicResPct}%</strong> →{' '}
                <strong className="text-sky-300">{result.modifiedMagicResPct}%</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Without Items */}
              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Without Items ({result.baseMagicResPct}% Base)
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">Actual Spell Damage</span>
                  <span className="text-2xl font-black font-mono tabular-nums text-white">
                    {result.baseMagicDamageDealt}
                  </span>
                </div>
                <div className="space-y-1 text-xs pt-2 border-t border-slate-800/80 font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Damage Taken Mult:</span>
                    <span className="text-slate-200">{result.baseMagicMultiplier}×</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Magic EHP:</span>
                    <span className="text-sky-400 font-bold">
                      {result.baseMagicEhp.toLocaleString()} HP
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Casts to Kill:</span>
                    <span className="text-slate-200 font-bold">{result.baseMagicCastsToKill} casts</span>
                  </div>
                </div>
              </div>

              {/* With Items */}
              <div className="bg-[#0b101d] border border-sky-500/30 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                  With Equipped Items ({result.modifiedMagicResPct}% Res)
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">Actual Spell Damage</span>
                  <span className="text-2xl font-black font-mono tabular-nums text-sky-300">
                    {result.modifiedMagicDamageDealt}
                  </span>
                </div>
                <div className="space-y-1 text-xs pt-2 border-t border-slate-800/80 font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Net Spell Mult:</span>
                    <span className="text-slate-200">
                      {result.modifiedMagicMultiplier}×
                      {result.magicBarrierTotal > 0 ? ` (−${result.magicBarrierTotal} shield)` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Magic EHP:</span>
                    <span className="text-sky-400 font-bold">
                      {result.modifiedMagicEhp.toLocaleString()} HP
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Casts to Kill:</span>
                    <span className="text-white font-bold">{result.modifiedMagicCastsToKill} casts</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Toggleable Dota 2 Item Modifiers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Physical Armor & Shred Items */}
        <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              <span>Toggle Physical Armor &amp; Shred Items</span>
            </h3>
            <span className="text-xs text-slate-400">Attacker &amp; Defender</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {physicalModifiers.map((mod) => {
              const isActive = activeModifierIds.includes(mod.id);
              const isAttacker = mod.side === 'attacker';
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => toggleModifier(mod.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isActive
                      ? isAttacker
                        ? 'bg-rose-500/15 border-rose-400 text-white'
                        : 'bg-amber-500/15 border-amber-400 text-white'
                      : 'bg-[#0b101d] border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold truncate">{mod.name}</span>
                    <span
                      className={`text-[10px] font-mono uppercase font-bold ${
                        isAttacker ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {isAttacker ? 'Attacker' : 'Defender'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{mod.note}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Magic Res & Spell Amp Items */}
        <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Flame className="w-4 h-4 text-sky-400" />
              <span>Toggle Magic Res &amp; Spell Amp Items</span>
            </h3>
            <span className="text-xs text-slate-400">Multiplicative Stack</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {magicModifiers.map((mod) => {
              const isActive = activeModifierIds.includes(mod.id);
              const isAttacker = mod.side === 'attacker';
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => toggleModifier(mod.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isActive
                      ? isAttacker
                        ? 'bg-violet-500/15 border-violet-400 text-white'
                        : 'bg-sky-500/15 border-sky-400 text-white'
                      : 'bg-[#0b101d] border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold truncate">{mod.name}</span>
                    <span
                      className={`text-[10px] font-mono uppercase font-bold ${
                        isAttacker ? 'text-violet-400' : 'text-sky-400'
                      }`}
                    >
                      {isAttacker ? 'Attacker' : 'Defender'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{mod.note}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 3: Armor Mitigation Reference Curve Table */}
      <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Dota 2 Armor Reduction Reference Curve
            </h3>
            <p className="text-xs text-slate-400">
              Damage Multiplier = 1 − (0.06 × Armor) ÷ (1 + 0.06 × |Armor|). Every +1 positive armor adds +6% Physical EHP linearly.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-amber-300">
            Active: {result.modifiedArmor} Armor ({result.modifiedPhysReductionPct}%)
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2">
          {ARMOR_CURVE_POINTS.map((arm) => {
            const mult = getArmorMultiplier(arm);
            const redPct = Number(((1 - mult) * 100).toFixed(1));
            const isNear = Math.abs(result.modifiedArmor - arm) <= 2.5;
            return (
              <div
                key={arm}
                className={`p-2.5 rounded-xl border text-center font-mono tabular-nums ${
                  isNear
                    ? 'bg-amber-500/15 border-amber-400 text-white'
                    : 'bg-[#0b101d] border-slate-800 text-slate-400'
                }`}
              >
                <div className="text-xs font-bold text-white">{arm} Arm</div>
                <div
                  className={`text-[11px] mt-1 font-semibold ${
                    redPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {redPct >= 0 ? `−${redPct}%` : `+${Math.abs(redPct)}%`}
                </div>
                <div className="text-[10px] text-slate-500">{mult.toFixed(2)}×</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
