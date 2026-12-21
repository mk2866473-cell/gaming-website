import React, { useState, useMemo } from 'react';
import {
  Boxes,
  Sparkles,
  Info
} from 'lucide-react';

interface MaterialOption {
  id: string;
  name: string;
  tier: string;
  stats: {
    meleeDmgPct?: number;
    rangedDmgPct?: number;
    magicPowerPct?: number;
    critDmgPct?: number;
    healthBonus?: number;
    staminaBonus?: number;
    moveSpeedPct?: number;
    injuryResistPct?: number;
    fireResistPct?: number;
    poisonResistPct?: number;
  };
  specialTrait: string;
}

const INGOTS: MaterialOption[] = [
  { id: 'tin', name: 'Tin / Bronze Base Ingot', tier: 'T1–T2', stats: {}, specialTrait: 'Standard early-game metal without apex modifiers' },
  {
    id: 'pellucidic',
    name: 'Pellucidic Ingot (Sun Giant Ore)',
    tier: 'T4–T5',
    stats: { meleeDmgPct: 14, injuryResistPct: 17.5, fireResistPct: 12.5 },
    specialTrait: 'Up to +14% Melee Dmg, +17.5% Injury Resist, +12.5% Fire Resist (T4–T5)'
  },
  {
    id: 'pursuit',
    name: 'Pursuit Ingot',
    tier: 'T4–T5',
    stats: { rangedDmgPct: 15, critDmgPct: 15 },
    specialTrait: 'Premier late-game Ranged Damage & Critical firearm metal (estimated bonus)'
  },
  {
    id: 'sun-giant',
    name: 'Fabled Sun Giant Ingot',
    tier: 'T5',
    stats: { magicPowerPct: 10, staminaBonus: 30, fireResistPct: 15 },
    specialTrait: '+10% Magick Power, +30 Max Stamina, +15% Fire Resist'
  }
];

const WOODS: MaterialOption[] = [
  { id: 'timber', name: 'Softwood / Hardwood Timber', tier: 'T1–T2', stats: {}, specialTrait: 'Standard early-game wood' },
  {
    id: 'grendel-druid',
    name: 'Grendel Druid Wood',
    tier: 'T4–T5',
    stats: { magicPowerPct: 12, staminaBonus: 20 },
    specialTrait: '+8% to +12% Magick Power, +10 to +20 Max Stamina'
  },
  {
    id: 'ebonwood',
    name: 'Swamp / Ebonwood Timber',
    tier: 'T3–T4',
    stats: { injuryResistPct: 5, poisonResistPct: 10 },
    specialTrait: 'Defensive Injury (+2.5–5%) & Poison resistance wood'
  },
  {
    id: 'yew',
    name: 'Yew / Gilded Timber',
    tier: 'T3–T4',
    stats: { rangedDmgPct: 8, critDmgPct: 10 },
    specialTrait: 'Balanced ranged & critical timber (estimated sub-tier bonus)'
  }
];

const LEATHERS: MaterialOption[] = [
  { id: 'basic-hide', name: 'Basic Animal Hide', tier: 'T1–T2', stats: {}, specialTrait: 'Standard base hide / leather' },
  {
    id: 'harpy-leather',
    name: 'Fabled Harpy Hide / Leather',
    tier: 'T4',
    stats: { rangedDmgPct: 10, critDmgPct: 15, moveSpeedPct: 15 },
    specialTrait: 'Core Endgame Movement Speed, Ranged Damage & Crit Damage leather'
  },
  {
    id: 'jana-leather',
    name: 'Jana Apex Hide / Leather',
    tier: 'T4–T5',
    stats: { rangedDmgPct: 12, healthBonus: 45 },
    specialTrait: 'High Max Health + Ranged damage clothing fiber/leather'
  },
  {
    id: 'humbaba-leather',
    name: 'Fabled Humbaba Hide',
    tier: 'T4–T5',
    stats: { healthBonus: 60, meleeDmgPct: 10, poisonResistPct: 15 },
    specialTrait: '+50 to +60 Max Health, +8–10% Melee Dmg, +15% Poison Resist'
  }
];

const BONES: MaterialOption[] = [
  { id: 'basic-bone', name: 'Basic Creature Bone', tier: 'T1–T2', stats: {}, specialTrait: 'Standard early-game bone' },
  {
    id: 'humbaba-bone',
    name: 'Fabled Humbaba Bone',
    tier: 'T4–T5',
    stats: { healthBonus: 60, meleeDmgPct: 10, poisonResistPct: 15 },
    specialTrait: 'Apex Melee & Max Health bone (+60 HP, +10% Melee Dmg)'
  },
  {
    id: 'sun-giant-bone',
    name: 'Fabled Sun Giant Bone',
    tier: 'T5',
    stats: { magicPowerPct: 10, staminaBonus: 30, fireResistPct: 15 },
    specialTrait: '+10% Magick Power, +30 Max Stamina, +15% Fire Resist'
  },
  {
    id: 'harpy-bone',
    name: 'Fabled Harpy Bone',
    tier: 'T4',
    stats: { moveSpeedPct: 10, critDmgPct: 12 },
    specialTrait: 'Lightweight Mobility & Critical Damage bone component'
  }
];

export default function NightingaleResourceStatsOptimizer() {
  const [gearType, setGearType] = useState<'melee' | 'ranged' | 'armor'>('melee');
  const [selectedIngotId, setSelectedIngotId] = useState<string>('pellucidic');
  const [selectedWoodId, setSelectedWoodId] = useState<string>('yew');
  const [selectedLeatherId, setSelectedLeatherId] = useState<string>('humbaba-leather');
  const [selectedBoneId, setSelectedBoneId] = useState<string>('humbaba-bone');
  const [activePreset, setActivePreset] = useState<'crit' | 'tank' | 'magic' | 'speed' | null>(null);

  const selectedIngot = INGOTS.find((i) => i.id === selectedIngotId) || INGOTS[0];
  const selectedWood = WOODS.find((w) => w.id === selectedWoodId) || WOODS[0];
  const selectedLeather = LEATHERS.find((l) => l.id === selectedLeatherId) || LEATHERS[0];
  const selectedBone = BONES.find((b) => b.id === selectedBoneId) || BONES[0];

  const baseSpecs = useMemo(() => {
    if (gearType === 'melee') return { melee: 100, ranged: 0, magic: 50, health: 0, stamina: 0 };
    if (gearType === 'ranged') return { melee: 30, ranged: 120, magic: 40, health: 0, stamina: 0 };
    return { melee: 0, ranged: 0, magic: 60, health: 120, stamina: 50 };
  }, [gearType]);

  const combinedStats = useMemo(() => {
    let meleePct = 0;
    let rangedPct = 0;
    let magicPct = 0;
    let critDmg = 0;
    let healthAdd = 0;
    let staminaAdd = 0;
    let moveSpeed = 0;
    let injuryRes = 0;
    let fireRes = 0;
    let poisonRes = 0;

    [selectedIngot, selectedWood, selectedLeather, selectedBone].forEach((mat) => {
      const s = mat.stats;
      if (s.meleeDmgPct) meleePct += s.meleeDmgPct;
      if (s.rangedDmgPct) rangedPct += s.rangedDmgPct;
      if (s.magicPowerPct) magicPct += s.magicPowerPct;
      if (s.critDmgPct) critDmg += s.critDmgPct;
      if (s.healthBonus) healthAdd += s.healthBonus;
      if (s.staminaBonus) staminaAdd += s.staminaBonus;
      if (s.moveSpeedPct) moveSpeed += s.moveSpeedPct;
      if (s.injuryResistPct) injuryRes += s.injuryResistPct;
      if (s.fireResistPct) fireRes += s.fireResistPct;
      if (s.poisonResistPct) poisonRes += s.poisonResistPct;
    });

    const finalMeleeDmg = Math.round(baseSpecs.melee * (1 + meleePct / 100));
    const finalRangedDmg = Math.round(baseSpecs.ranged * (1 + rangedPct / 100));
    const finalMagicPower = Math.round(baseSpecs.magic * (1 + magicPct / 100));
    const finalHealth = baseSpecs.health + healthAdd;
    const finalStamina = baseSpecs.stamina + staminaAdd;

    return {
      meleePct,
      rangedPct,
      magicPct,
      critDmg,
      healthAdd,
      staminaAdd,
      moveSpeed,
      injuryRes,
      fireRes,
      poisonRes,
      finalMeleeDmg,
      finalRangedDmg,
      finalMagicPower,
      finalHealth,
      finalStamina
    };
  }, [selectedIngot, selectedWood, selectedLeather, selectedBone, baseSpecs]);

  const applyPreset = (preset: 'crit' | 'tank' | 'magic' | 'speed') => {
    setActivePreset(preset);
    if (preset === 'crit') {
      // Max Ranged / Crit Damage Build (Pursuit + Yew + Jana + Humbaba Bone)
      setGearType('ranged');
      setSelectedIngotId('pursuit');
      setSelectedWoodId('yew');
      setSelectedLeatherId('jana-leather');
      setSelectedBoneId('harpy-bone');
    } else if (preset === 'tank') {
      // Max Melee / Health / Resistance Build (Pellucidic + Ebonwood + Humbaba)
      setGearType('armor');
      setSelectedIngotId('pellucidic');
      setSelectedWoodId('ebonwood');
      setSelectedLeatherId('humbaba-leather');
      setSelectedBoneId('humbaba-bone');
    } else if (preset === 'magic') {
      // Max Magick Power & Stamina Build (Fabled Sun Giant + Grendel Druid)
      setGearType('armor');
      setSelectedIngotId('sun-giant');
      setSelectedWoodId('grendel-druid');
      setSelectedLeatherId('jana-leather');
      setSelectedBoneId('sun-giant-bone');
    } else if (preset === 'speed') {
      // Distinct Movement Speed & Exploration Build (Fabled Harpy Hide + Fabled Harpy Bone + Sun Giant + Grendel Druid)
      setGearType('armor');
      setSelectedIngotId('sun-giant');
      setSelectedWoodId('grendel-druid');
      setSelectedLeatherId('harpy-leather');
      setSelectedBoneId('harpy-bone');
    }
  };

  return (
    <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 text-slate-100 shadow-xl">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
            <Boxes className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Resource Inherent Stats & Material Heritage Optimizer
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">
              Compare how Realms Rebuilt endgame materials (Pellucidic, Pursuit, Jana, Humbaba, Fabled Harpy, Sun Giant, Grendel Druid) transfer stats into crafted gear.
            </p>
          </div>
        </div>
      </div>

      {/* Non-Stacking Rule Callout */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Non-Stacking Crafting Rule:</strong> Repeating the <em>exact same material</em> across multiple component slots of one item does <strong>not</strong> stack its percentage bonuses—each unique material applies once per item. Output numbers below are template estimates across mixed slots.
        </p>
      </div>

      {/* Preset Recommendation Buttons (4 distinct builds including fixed Speed preset) */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-300">Target Material Build Presets:</span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => applyPreset('crit')}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${
              activePreset === 'crit'
                ? 'bg-rose-500 text-white border-rose-400'
                : 'bg-rose-950/60 hover:bg-rose-900/60 border-rose-500/40 text-rose-300'
            }`}
          >
            Ranged & Crit Build
          </button>
          <button
            onClick={() => applyPreset('tank')}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${
              activePreset === 'tank'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-emerald-950/60 hover:bg-emerald-900/60 border-emerald-500/40 text-emerald-300'
            }`}
          >
            Melee, Health & Resist Build
          </button>
          <button
            onClick={() => applyPreset('magic')}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${
              activePreset === 'magic'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                : 'bg-cyan-950/60 hover:bg-cyan-900/60 border-cyan-500/40 text-cyan-300'
            }`}
          >
            Magick Power & Stamina Build
          </button>
          <button
            onClick={() => applyPreset('speed')}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${
              activePreset === 'speed'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-amber-950/60 hover:bg-amber-900/60 border-amber-500/40 text-amber-300'
            }`}
          >
            Max Movement Speed Build
          </button>
        </div>
      </div>

      {/* Gear Type Selection */}
      <div className="flex justify-center">
        <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex flex-wrap gap-2">
          <button
            onClick={() => setGearType('melee')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              gearType === 'melee'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Melee Weapon Template
          </button>
          <button
            onClick={() => setGearType('ranged')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              gearType === 'ranged'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Ranged Firearm Template
          </button>
          <button
            onClick={() => setGearType('armor')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              gearType === 'armor'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Clothing / Armor Template
          </button>
        </div>
      </div>

      {/* Material Input Selectors (4 Distinct Materials) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-semibold text-emerald-400 block">Metal / Ingot Component</label>
          <select
            value={selectedIngotId}
            onChange={(e) => { setActivePreset(null); setSelectedIngotId(e.target.value); }}
            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white"
          >
            {INGOTS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.tier} · {i.name}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-400 bg-slate-900 p-2 rounded border border-slate-800">
            {selectedIngot.specialTrait}
          </p>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-semibold text-emerald-400 block">Wood / Lumber Component</label>
          <select
            value={selectedWoodId}
            onChange={(e) => { setActivePreset(null); setSelectedWoodId(e.target.value); }}
            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white"
          >
            {WOODS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.tier} · {w.name}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-400 bg-slate-900 p-2 rounded border border-slate-800">
            {selectedWood.specialTrait}
          </p>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-semibold text-emerald-400 block">Hide / Leather / Cloth</label>
          <select
            value={selectedLeatherId}
            onChange={(e) => { setActivePreset(null); setSelectedLeatherId(e.target.value); }}
            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white"
          >
            {LEATHERS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.tier} · {l.name}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-400 bg-slate-900 p-2 rounded border border-slate-800">
            {selectedLeather.specialTrait}
          </p>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-semibold text-emerald-400 block">Bone / Apex Sub-Part</label>
          <select
            value={selectedBoneId}
            onChange={(e) => { setActivePreset(null); setSelectedBoneId(e.target.value); }}
            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white"
          >
            {BONES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.tier} · {b.name}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-400 bg-slate-900 p-2 rounded border border-slate-800">
            {selectedBone.specialTrait}
          </p>
        </div>
      </div>

      {/* Crafted Final Stat Profile Output */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-6 space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-emerald-500/20 pb-3">
          <Sparkles className="w-5 h-5 text-emerald-400" /> Estimated Material Heritage Stat Breakdown
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          {gearType === 'melee' && (
            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block">Melee Dmg Scale</span>
              <span className="text-lg font-bold text-emerald-400">{combinedStats.finalMeleeDmg}</span>
              <span className="text-[11px] text-slate-500 block">+{combinedStats.meleePct}% Inherent</span>
            </div>
          )}
          {gearType === 'ranged' && (
            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block">Ranged Dmg Scale</span>
              <span className="text-lg font-bold text-emerald-400">{combinedStats.finalRangedDmg}</span>
              <span className="text-[11px] text-slate-500 block">+{combinedStats.rangedPct}% Inherent</span>
            </div>
          )}
          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block">Magick Power</span>
            <span className="text-lg font-bold text-cyan-400">{combinedStats.finalMagicPower}</span>
            <span className="text-[11px] text-slate-500 block">+{combinedStats.magicPct}% Inherent</span>
          </div>
          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block">Movement Speed Bonus</span>
            <span className="text-lg font-bold text-amber-400">+{combinedStats.moveSpeed}%</span>
          </div>
          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block">Critical Dmg Bonus</span>
            <span className="text-lg font-bold text-rose-400">+{combinedStats.critDmg}%</span>
          </div>
          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block">Bonus Max Health</span>
            <span className="text-lg font-bold text-emerald-300">+{combinedStats.healthAdd} HP</span>
          </div>
          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block">Bonus Max Stamina</span>
            <span className="text-lg font-bold text-emerald-400">+{combinedStats.staminaAdd} Stam</span>
          </div>
          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block">Resistances (Inj / Fire / Psn)</span>
            <span className="text-sm font-bold text-slate-200">
              {combinedStats.injuryRes}% / {combinedStats.fireRes}% / {combinedStats.poisonRes}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
