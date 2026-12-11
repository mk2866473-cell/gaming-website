/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Heart,
  Zap,
  Shield,
  Swords,
  Activity,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  Flame,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DotaAttribute } from '../../data/dota2HeroesData';
import {
  HERO_ATTRIBUTE_PRESETS,
  ATTRIBUTE_ITEMS_LIST,
  AttributeBonusItem,
  calculateDota2DerivedStats,
  AttributeCalculatorInput,
  HP_PER_STR,
  HP_REGEN_PER_STR,
  ARMOR_PER_AGI,
  MANA_PER_INT,
  MANA_REGEN_PER_INT,
} from '../../data/dota2AttributesData';

export default function Dota2AttributeStatsCalculator() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('axe');
  const [heroAttr, setHeroAttr] = useState<DotaAttribute>('strength');
  const [heroLevel, setHeroLevel] = useState<number>(18);

  // Strength parameters
  const [baseStr, setBaseStr] = useState<number>(25);
  const [strGain, setStrGain] = useState<number>(2.8);
  const [bonusStrManual, setBonusStrManual] = useState<number>(0);

  // Agility parameters
  const [baseAgi, setBaseAgi] = useState<number>(20);
  const [agiGain, setAgiGain] = useState<number>(2.0);
  const [bonusAgiManual, setBonusAgiManual] = useState<number>(0);

  // Intelligence parameters
  const [baseInt, setBaseInt] = useState<number>(18);
  const [intGain, setIntGain] = useState<number>(1.6);
  const [bonusIntManual, setBonusIntManual] = useState<number>(0);

  // Base Combat attributes
  const [baseDamage, setBaseDamage] = useState<number>(30);
  const [baseArmor, setBaseArmor] = useState<number>(-1);
  const [bat, setBat] = useState<number>(1.7);
  const [baseHpRegen, setBaseHpRegen] = useState<number>(2.5);
  const [baseManaRegen, setBaseManaRegen] = useState<number>(0.0);

  // Flat combat additions
  const [bonusFlatDamage, setBonusFlatDamage] = useState<number>(0);
  const [bonusFlatArmor, setBonusFlatArmor] = useState<number>(0);
  const [bonusFlatHp, setBonusFlatHp] = useState<number>(0);
  const [bonusFlatMana, setBonusFlatMana] = useState<number>(0);
  const [bonusFlatAttackSpeed, setBonusFlatAttackSpeed] = useState<number>(0);
  const [bonusFlatHpRegen, setBonusFlatHpRegen] = useState<number>(0);
  const [bonusFlatManaRegen, setBonusFlatManaRegen] = useState<number>(0);
  const [bonusItemMagicResPct, setBonusItemMagicResPct] = useState<number>(0);

  // Equipped Items from quick picker
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>(['bracer']);
  const [showAdvancedModifiers, setShowAdvancedModifiers] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Handle Preset selection
  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId === 'custom') return;

    const preset = HERO_ATTRIBUTE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setHeroAttr(preset.attr);
    setBaseStr(preset.baseStr);
    setStrGain(preset.strGain);
    setBaseAgi(preset.baseAgi);
    setAgiGain(preset.agiGain);
    setBaseInt(preset.baseInt);
    setIntGain(preset.intGain);
    setBaseDamage(preset.baseDamage);
    setBaseArmor(preset.baseArmor);
    setBat(preset.bat);
    setBaseHpRegen(preset.baseHpRegen);
    setBaseManaRegen(preset.baseManaRegen);
  };

  // Toggle item from quick list
  const toggleItem = (item: AttributeBonusItem) => {
    setSelectedItemIds((prev) =>
      prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
    );
  };

  // Aggregate item stats
  const itemStatTotals = useMemo(() => {
    let str = 0;
    let agi = 0;
    let int = 0;
    let bonusHp = 0;
    let bonusMana = 0;
    let bonusArmor = 0;
    let bonusAttackSpeed = 0;
    let bonusDamage = 0;
    let bonusHpRegen = 0;
    let bonusManaRegen = 0;
    let bonusMagicResFactor = 1.0;

    selectedItemIds.forEach((id) => {
      const item = ATTRIBUTE_ITEMS_LIST.find((i) => i.id === id);
      if (!item) return;

      // Check Apex special case
      if (item.id === 'apex') {
        if (heroAttr === 'universal') {
          str += 25;
          agi += 25;
          int += 25;
        } else if (heroAttr === 'strength') {
          str += 75;
        } else if (heroAttr === 'agility') {
          agi += 75;
        } else {
          int += 75;
        }
      } else {
        str += item.str + item.allStats;
        agi += item.agi + item.allStats;
        int += item.int + item.allStats;
      }

      if (item.bonusHp) bonusHp += item.bonusHp;
      if (item.bonusMana) bonusMana += item.bonusMana;
      if (item.bonusArmor) bonusArmor += item.bonusArmor;
      if (item.bonusAttackSpeed) bonusAttackSpeed += item.bonusAttackSpeed;
      if (item.bonusDamage) bonusDamage += item.bonusDamage;
      if (item.bonusHpRegen) bonusHpRegen += item.bonusHpRegen;
      if (item.bonusManaRegen) bonusManaRegen += item.bonusManaRegen;
      if (item.bonusMagicResPct) {
        bonusMagicResFactor *= 1 - item.bonusMagicResPct;
      }
    });

    return {
      str,
      agi,
      int,
      bonusHp,
      bonusMana,
      bonusArmor,
      bonusAttackSpeed,
      bonusDamage,
      bonusHpRegen,
      bonusManaRegen,
      itemMagicResPct: 1 - bonusMagicResFactor,
    };
  }, [selectedItemIds, heroAttr]);

  // Derived stats calculation
  const stats = useMemo(() => {
    const input: AttributeCalculatorInput = {
      attr: heroAttr,
      level: heroLevel,
      baseStr,
      strGain,
      bonusStr: bonusStrManual + itemStatTotals.str,
      baseAgi,
      agiGain,
      bonusAgi: bonusAgiManual + itemStatTotals.agi,
      baseInt,
      intGain,
      bonusInt: bonusIntManual + itemStatTotals.int,
      baseDamage,
      bonusFlatDamage: bonusFlatDamage + itemStatTotals.bonusDamage,
      baseArmor,
      bonusFlatArmor: bonusFlatArmor + itemStatTotals.bonusArmor,
      bonusFlatHp: bonusFlatHp + itemStatTotals.bonusHp,
      bonusFlatMana: bonusFlatMana + itemStatTotals.bonusMana,
      bonusFlatAttackSpeed: bonusFlatAttackSpeed + itemStatTotals.bonusAttackSpeed,
      bonusFlatHpRegen: bonusFlatHpRegen + itemStatTotals.bonusHpRegen,
      bonusFlatManaRegen: bonusFlatManaRegen + itemStatTotals.bonusManaRegen,
      bonusItemMagicResPct:
        1 - (1 - bonusItemMagicResPct) * (1 - itemStatTotals.itemMagicResPct),
      bat,
    };

    return calculateDota2DerivedStats(input, baseHpRegen, baseManaRegen);
  }, [
    heroAttr,
    heroLevel,
    baseStr,
    strGain,
    bonusStrManual,
    baseAgi,
    agiGain,
    bonusAgiManual,
    baseInt,
    intGain,
    bonusIntManual,
    baseDamage,
    bonusFlatDamage,
    baseArmor,
    bonusFlatArmor,
    bonusFlatHp,
    bonusFlatMana,
    bonusFlatAttackSpeed,
    bonusFlatHpRegen,
    bonusFlatManaRegen,
    bonusItemMagicResPct,
    bat,
    baseHpRegen,
    baseManaRegen,
    itemStatTotals,
  ]);

  const handleCopySummary = () => {
    const text = `Dota 2 Attribute & Derived Stats:
Level ${heroLevel} ${heroAttr.toUpperCase()} Hero
STR: ${stats.totalStr} | AGI: ${stats.totalAgi} | INT: ${stats.totalInt} (Total: ${stats.totalAttributes})
HP: ${stats.maxHp.toLocaleString()} (+${stats.totalHpRegen}/s regen) | Mana: ${stats.maxMana.toLocaleString()} (+${stats.totalManaRegen}/s regen)
Armor: ${stats.totalArmor} (${stats.physicalDamageReductionPct}% reduction, ${stats.physicalEhp.toLocaleString()} Phys EHP)
Magic Res: ${stats.totalMagicResPct}% (${stats.magicEhp.toLocaleString()} Magic EHP)
Attack Damage: ${stats.totalAttackDamage} | Attack Speed: ${stats.totalAttackSpeed} (${stats.attacksPerSecond} hits/sec) | DPS: ${stats.physicalDps.toLocaleString()}
Calculated on gamingtoolshub.com/tools/dota2-attribute-stats-calculator`;

    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleReset = () => {
    handleSelectPreset('axe');
    setHeroLevel(18);
    setBonusStrManual(0);
    setBonusAgiManual(0);
    setBonusIntManual(0);
    setBonusFlatDamage(0);
    setBonusFlatArmor(0);
    setBonusFlatHp(0);
    setBonusFlatMana(0);
    setBonusFlatAttackSpeed(0);
    setBonusFlatHpRegen(0);
    setBonusFlatManaRegen(0);
    setBonusItemMagicResPct(0);
    setSelectedItemIds(['bracer']);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Preset Configuration Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
                <Flame className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Dota 2 Attribute & Derived Stats Engine
              </h2>
            </div>
            <p className="text-sm text-zinc-400 mt-1">
              Real-time STR, AGI, and INT conversion into HP, Mana, Armor, Attack Speed, Magic Resistance, and DPS.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySummary}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition"
              title="Copy stats summary to clipboard"
            >
              {copiedSummary ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedSummary ? 'Copied!' : 'Copy Stats'}
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition"
              title="Reset to default Axe baseline"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Preset & Level Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
              Hero Preset
            </label>
            <select
              value={selectedPresetId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500 transition"
            >
              <optgroup label="Strength Heroes">
                <option value="axe">Axe (Strength · Initiator)</option>
                <option value="pudge">Pudge (Strength · Meat Hook)</option>
                <option value="sven">Sven (Strength · God's Strength)</option>
                <option value="centaur-warrunner">Centaur Warrunner (Strength · High STR Gain)</option>
              </optgroup>
              <optgroup label="Agility Heroes">
                <option value="juggernaut">Juggernaut (Agility · Low BAT 1.4)</option>
                <option value="anti-mage">Anti-Mage (Agility · Fast BAT 1.4)</option>
                <option value="phantom-assassin">Phantom Assassin (Agility · High AGI Gain)</option>
                <option value="drow-ranger">Drow Ranger (Agility · Precision Aura)</option>
              </optgroup>
              <optgroup label="Intelligence Heroes">
                <option value="invoker">Invoker (Intelligence · Spell Specialist)</option>
                <option value="crystal-maiden">Crystal Maiden (Intelligence · Support)</option>
                <option value="storm-spirit">Storm Spirit (Intelligence · Mana Spender)</option>
                <option value="rubick">Rubick (Intelligence · Spell Steal)</option>
              </optgroup>
              <optgroup label="Universal Heroes">
                <option value="abaddon">Abaddon (Universal · +0.7 Dmg/all stat)</option>
                <option value="vengeful-spirit">Vengeful Spirit (Universal · +0.7 Dmg/all stat)</option>
                <option value="windranger">Windranger (Universal · +0.7 Dmg/all stat)</option>
                <option value="magnus">Magnus (Universal · Empower Core)</option>
              </optgroup>
              <optgroup label="Custom Setup">
                <option value="custom">Custom Hero (Manual Configuration)</option>
              </optgroup>
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Hero Level: <span className="text-white font-bold text-sm">Level {heroLevel}</span>
              </label>
              <span className="text-xs text-zinc-400">+{heroLevel - 1} attribute growth steps</span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              value={heroLevel}
              onChange={(e) => setHeroLevel(Number(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-400 mt-1">
              <span>Lvl 1</span>
              <span>Lvl 6</span>
              <span>Lvl 12</span>
              <span>Lvl 18</span>
              <span>Lvl 25</span>
              <span>Lvl 30</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
              Primary Attribute Type
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              <button
                onClick={() => setHeroAttr('strength')}
                className={`py-1.5 text-xs font-semibold rounded-lg border transition ${
                  heroAttr === 'strength'
                    ? 'bg-red-950/70 text-red-400 border-red-500'
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-200'
                }`}
              >
                STR (+1)
              </button>
              <button
                onClick={() => setHeroAttr('agility')}
                className={`py-1.5 text-xs font-semibold rounded-lg border transition ${
                  heroAttr === 'agility'
                    ? 'bg-emerald-950/70 text-emerald-400 border-emerald-500'
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-200'
                }`}
              >
                AGI (+1)
              </button>
              <button
                onClick={() => setHeroAttr('intelligence')}
                className={`py-1.5 text-xs font-semibold rounded-lg border transition ${
                  heroAttr === 'intelligence'
                    ? 'bg-sky-950/70 text-sky-400 border-sky-500'
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-200'
                }`}
              >
                INT (+1)
              </button>
              <button
                onClick={() => setHeroAttr('universal')}
                className={`py-1.5 text-xs font-semibold rounded-lg border transition ${
                  heroAttr === 'universal'
                    ? 'bg-amber-950/70 text-amber-400 border-amber-500'
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-200'
                }`}
              >
                UNIV (+0.7)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main 3 Attribute Inputs Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* STRENGTH CARD */}
        <div className="bg-gradient-to-b from-red-950/30 to-zinc-900 border border-red-900/40 rounded-xl p-4 sm:p-5 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-red-900/30 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-red-500/20 text-red-400">
                  <Heart className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-red-400">Strength (STR)</h3>
                  <span className="text-[11px] text-zinc-400">
                    {heroAttr === 'strength'
                      ? 'Primary (+1 Attack Damage)'
                      : heroAttr === 'universal'
                      ? 'Universal (+0.7 Damage)'
                      : 'Secondary (+0 Damage)'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-white">{stats.totalStr}</span>
                <span className="block text-[10px] text-zinc-400 uppercase">Total STR</span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Base STR (Level 1)</span>
                  <span className="font-semibold text-white">{baseStr}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={baseStr}
                  onChange={(e) => {
                    setBaseStr(Number(e.target.value));
                    setSelectedPresetId('custom');
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Growth (+STR per Level)</span>
                  <span className="font-semibold text-white">+{strGain}</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="6"
                  value={strGain}
                  onChange={(e) => {
                    setStrGain(Number(e.target.value));
                    setSelectedPresetId('custom');
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Manual Bonus STR</span>
                  <span className="font-semibold text-red-400">
                    +{bonusStrManual + itemStatTotals.str}
                  </span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={bonusStrManual}
                  onChange={(e) => setBonusStrManual(Number(e.target.value))}
                  placeholder="Items or Talents bonus"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-red-900/30 text-xs text-zinc-400 space-y-1 bg-red-950/20 p-2.5 rounded-lg">
            <div className="flex justify-between">
              <span>Health Pool from STR:</span>
              <span className="font-semibold text-white">+{stats.strHp.toLocaleString()} HP</span>
            </div>
            <div className="flex justify-between">
              <span>HP Regen from STR:</span>
              <span className="font-semibold text-white">+{stats.strHpRegen.toFixed(2)}/s</span>
            </div>
            <div className="text-[10px] text-zinc-400 pt-1 border-t border-red-900/20">
              Formula: +{HP_PER_STR} HP & +{HP_REGEN_PER_STR} HP/s per 1 Strength
            </div>
          </div>
        </div>

        {/* AGILITY CARD */}
        <div className="bg-gradient-to-b from-emerald-950/30 to-zinc-900 border border-emerald-900/40 rounded-xl p-4 sm:p-5 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-emerald-900/30 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <Activity className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-emerald-400">Agility (AGI)</h3>
                  <span className="text-[11px] text-zinc-400">
                    {heroAttr === 'agility'
                      ? 'Primary (+1 Attack Damage)'
                      : heroAttr === 'universal'
                      ? 'Universal (+0.7 Damage)'
                      : 'Secondary (+0 Damage)'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-white">{stats.totalAgi}</span>
                <span className="block text-[10px] text-zinc-400 uppercase">Total AGI</span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Base AGI (Level 1)</span>
                  <span className="font-semibold text-white">{baseAgi}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={baseAgi}
                  onChange={(e) => {
                    setBaseAgi(Number(e.target.value));
                    setSelectedPresetId('custom');
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Growth (+AGI per Level)</span>
                  <span className="font-semibold text-white">+{agiGain}</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="6"
                  value={agiGain}
                  onChange={(e) => {
                    setAgiGain(Number(e.target.value));
                    setSelectedPresetId('custom');
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Manual Bonus AGI</span>
                  <span className="font-semibold text-emerald-400">
                    +{bonusAgiManual + itemStatTotals.agi}
                  </span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={bonusAgiManual}
                  onChange={(e) => setBonusAgiManual(Number(e.target.value))}
                  placeholder="Items or Talents bonus"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-emerald-900/30 text-xs text-zinc-400 space-y-1 bg-emerald-950/20 p-2.5 rounded-lg">
            <div className="flex justify-between">
              <span>Armor from AGI:</span>
              <span className="font-semibold text-white">+{stats.agiArmor.toFixed(2)} Armor</span>
            </div>
            <div className="flex justify-between">
              <span>Attack Speed from AGI:</span>
              <span className="font-semibold text-white">+{stats.agiAttackSpeed} AS</span>
            </div>
            <div className="text-[10px] text-zinc-400 pt-1 border-t border-emerald-900/20">
              Formula: +1/6 Armor (~0.167) & +1 Attack Speed per 1 Agility
            </div>
          </div>
        </div>

        {/* INTELLIGENCE CARD */}
        <div className="bg-gradient-to-b from-sky-950/30 to-zinc-900 border border-sky-900/40 rounded-xl p-4 sm:p-5 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-sky-900/30 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400">
                  <Zap className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-sky-400">Intelligence (INT)</h3>
                  <span className="text-[11px] text-zinc-400">
                    {heroAttr === 'intelligence'
                      ? 'Primary (+1 Attack Damage)'
                      : heroAttr === 'universal'
                      ? 'Universal (+0.7 Damage)'
                      : 'Secondary (+0 Damage)'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-white">{stats.totalInt}</span>
                <span className="block text-[10px] text-zinc-400 uppercase">Total INT</span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Base INT (Level 1)</span>
                  <span className="font-semibold text-white">{baseInt}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={baseInt}
                  onChange={(e) => {
                    setBaseInt(Number(e.target.value));
                    setSelectedPresetId('custom');
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Growth (+INT per Level)</span>
                  <span className="font-semibold text-white">+{intGain}</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="6"
                  value={intGain}
                  onChange={(e) => {
                    setIntGain(Number(e.target.value));
                    setSelectedPresetId('custom');
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>Manual Bonus INT</span>
                  <span className="font-semibold text-sky-400">
                    +{bonusIntManual + itemStatTotals.int}
                  </span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={bonusIntManual}
                  onChange={(e) => setBonusIntManual(Number(e.target.value))}
                  placeholder="Items or Talents bonus"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-sky-900/30 text-xs text-zinc-400 space-y-1 bg-sky-950/20 p-2.5 rounded-lg">
            <div className="flex justify-between">
              <span>Mana Pool from INT:</span>
              <span className="font-semibold text-white">+{stats.intMana.toLocaleString()} Mana</span>
            </div>
            <div className="flex justify-between">
              <span>Mana Regen from INT:</span>
              <span className="font-semibold text-white">+{stats.intManaRegen.toFixed(2)}/s</span>
            </div>
            <div className="text-[10px] text-zinc-400 pt-1 border-t border-sky-900/20">
              Formula: +{MANA_PER_INT} Mana, +{MANA_REGEN_PER_INT} MP/s & +0.1% Magic Res per 1 INT
            </div>
          </div>
        </div>
      </div>

      {/* Quick Attribute Items & Toggle Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Quick Equip Stat Items & Modifiers
            </h4>
          </div>
          <span className="text-xs text-zinc-400">
            {selectedItemIds.length} item{selectedItemIds.length !== 1 ? 's' : ''} active
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {ATTRIBUTE_ITEMS_LIST.map((item) => {
            const isEquipped = selectedItemIds.includes(item.id);
            return (
              <button
                key={item.id}
                onClick={() => toggleItem(item)}
                className={`p-2 rounded-lg text-left border text-xs transition flex flex-col justify-between ${
                  isEquipped
                    ? 'bg-amber-950/40 border-amber-500/60 text-white'
                    : 'bg-zinc-950/70 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
                title={item.description}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-zinc-200 truncate">{item.name}</span>
                  {isEquipped && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                </div>
                <div className="text-[10px] text-zinc-400 truncate">
                  {item.allStats > 0
                    ? `+${item.allStats} All Stats`
                    : item.str > 0
                    ? `+${item.str} STR`
                    : item.agi > 0
                    ? `+${item.agi} AGI`
                    : `+${item.int} INT`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Advanced Modifiers Collapsible Button */}
        <div className="mt-4 pt-3 border-t border-zinc-800">
          <button
            onClick={() => setShowAdvancedModifiers(!showAdvancedModifiers)}
            className="flex items-center justify-between w-full text-xs font-semibold text-zinc-400 hover:text-white transition"
          >
            <span>Advanced Flat Combat Modifiers (Base Damage, BAT, Flat HP/Mana/Armor/AS)</span>
            {showAdvancedModifiers ? (
              <ChevronUp className="w-4 h-4 text-zinc-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-zinc-400" />
            )}
          </button>

          {showAdvancedModifiers && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-3 pt-3 border-t border-zinc-800/60">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Base Attack Time (BAT)</label>
                <input
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="2.5"
                  value={bat}
                  onChange={(e) => setBat(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Base Hero Damage</label>
                <input
                  type="number"
                  value={baseDamage}
                  onChange={(e) => setBaseDamage(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Base Hero Armor</label>
                <input
                  type="number"
                  step="0.5"
                  value={baseArmor}
                  onChange={(e) => setBaseArmor(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Flat Bonus Damage</label>
                <input
                  type="number"
                  value={bonusFlatDamage}
                  onChange={(e) => setBonusFlatDamage(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Flat Bonus Armor</label>
                <input
                  type="number"
                  value={bonusFlatArmor}
                  onChange={(e) => setBonusFlatArmor(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Flat Bonus Attack Speed</label>
                <input
                  type="number"
                  value={bonusFlatAttackSpeed}
                  onChange={(e) => setBonusFlatAttackSpeed(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Flat Bonus Health</label>
                <input
                  type="number"
                  value={bonusFlatHp}
                  onChange={(e) => setBonusFlatHp(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Flat Bonus Mana</label>
                <input
                  type="number"
                  value={bonusFlatMana}
                  onChange={(e) => setBonusFlatMana(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Derived Combat Stats Dashboard (High Density Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* SURVIVABILITY CARD */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 mb-4">
            <span className="p-1.5 rounded-lg bg-red-500/10 text-red-400">
              <Shield className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white">Health & Physical Defense</h3>
              <p className="text-xs text-zinc-400">Effective HP vs physical strikes</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Max Health (HP)</span>
              <span className="font-extrabold text-white text-lg">{stats.maxHp.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">HP Regeneration</span>
              <span className="font-semibold text-emerald-400">+{stats.totalHpRegen.toFixed(2)} / sec</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Total Armor</span>
              <div className="text-right">
                <span className="font-bold text-white">{stats.totalArmor.toFixed(1)}</span>
                <span className="text-[11px] text-zinc-400 block">
                  ({stats.agiArmor.toFixed(1)} from AGI)
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Physical Damage Reduction</span>
              <span className="font-semibold text-white">{stats.physicalDamageReductionPct}%</span>
            </div>
            <div className="flex justify-between items-center py-2 bg-red-950/20 px-3 rounded-lg border border-red-900/30">
              <span className="font-bold text-red-300">Physical EHP</span>
              <span className="font-black text-white text-xl">
                {stats.physicalEhp.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* MANA & MAGIC DEFENSE CARD */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 mb-4">
            <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400">
              <Zap className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white">Mana & Magic Defense</h3>
              <p className="text-xs text-zinc-400">Pool, regen & magic resistance</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Max Mana Pool</span>
              <span className="font-extrabold text-white text-lg">{stats.maxMana.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Mana Regeneration</span>
              <span className="font-semibold text-sky-400">+{stats.totalManaRegen.toFixed(2)} / sec</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Base Hero Resistance</span>
              <span className="font-semibold text-zinc-300">
                25.0% + {(stats.intMagicResPct).toFixed(1)}% (INT)
              </span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Total Magic Resistance</span>
              <span className="font-bold text-white">{stats.totalMagicResPct}%</span>
            </div>
            <div className="flex justify-between items-center py-2 bg-sky-950/20 px-3 rounded-lg border border-sky-900/30">
              <span className="font-bold text-sky-300">Magic EHP</span>
              <span className="font-black text-white text-xl">
                {stats.magicEhp.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* OFFENSE & DPS CARD */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 mb-4">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Swords className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white">Offense & Attack DPS</h3>
              <p className="text-xs text-zinc-400">Physical damage output</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Attack Damage</span>
              <div className="text-right">
                <span className="font-extrabold text-white text-lg">{stats.totalAttackDamage}</span>
                <span className="text-[11px] text-zinc-400 block">
                  (+{stats.attributeDamage} from stats)
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Attack Speed (AS)</span>
              <span className="font-semibold text-amber-400">{stats.totalAttackSpeed} AS</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Attacks Per Second</span>
              <span className="font-semibold text-white">{stats.attacksPerSecond} hits/s</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Seconds Per Attack</span>
              <span className="font-semibold text-zinc-300">{stats.secondsPerAttack}s</span>
            </div>
            <div className="flex justify-between items-center py-2 bg-amber-950/20 px-3 rounded-lg border border-amber-900/30">
              <span className="font-bold text-amber-300">Physical DPS</span>
              <span className="font-black text-white text-xl">
                {stats.physicalDps.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Attribute Scaling Breakdown Reference Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg overflow-x-auto">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-zinc-400" />
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">
            Active Hero Attribute Breakdown & Stat Contributions
          </h4>
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="py-2 pr-4 font-semibold">Attribute</th>
              <th className="py-2 px-3 font-semibold text-center">Amount</th>
              <th className="py-2 px-4 font-semibold">Per Point Multiplier</th>
              <th className="py-2 px-4 font-semibold">Total Delivered to Hero</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            <tr>
              <td className="py-2.5 pr-4 font-bold text-red-400 flex items-center gap-1.5">
                <Heart className="w-4 h-4" /> Strength (STR)
              </td>
              <td className="py-2.5 px-3 text-center font-bold text-white">{stats.totalStr}</td>
              <td className="py-2.5 px-4 text-zinc-300">
                +22 HP · +0.1 HP/s regen {heroAttr === 'strength' && '· +1 Damage (Primary)'}
                {heroAttr === 'universal' && '· +0.7 Damage (Univ)'}
              </td>
              <td className="py-2.5 px-4 text-zinc-200 font-medium">{stats.strSummary}</td>
            </tr>

            <tr>
              <td className="py-2.5 pr-4 font-bold text-emerald-400 flex items-center gap-1.5">
                <Activity className="w-4 h-4" /> Agility (AGI)
              </td>
              <td className="py-2.5 px-3 text-center font-bold text-white">{stats.totalAgi}</td>
              <td className="py-2.5 px-4 text-zinc-300">
                +1/6 Armor (~0.167) · +1 AS {heroAttr === 'agility' && '· +1 Damage (Primary)'}
                {heroAttr === 'universal' && '· +0.7 Damage (Univ)'}
              </td>
              <td className="py-2.5 px-4 text-zinc-200 font-medium">{stats.agiSummary}</td>
            </tr>

            <tr>
              <td className="py-2.5 pr-4 font-bold text-sky-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4" /> Intelligence (INT)
              </td>
              <td className="py-2.5 px-3 text-center font-bold text-white">{stats.totalInt}</td>
              <td className="py-2.5 px-4 text-zinc-300">
                +12 Mana · +0.05 MP/s regen · +0.1% Magic Res{' '}
                {heroAttr === 'intelligence' && '· +1 Damage (Primary)'}
                {heroAttr === 'universal' && '· +0.7 Damage (Univ)'}
              </td>
              <td className="py-2.5 px-4 text-zinc-200 font-medium">{stats.intSummary}</td>
            </tr>

            <tr className="bg-zinc-950/40 font-semibold">
              <td className="py-2.5 pr-4 text-amber-400">Total Combined Stats</td>
              <td className="py-2.5 px-3 text-center text-white font-black">{stats.totalAttributes}</td>
              <td className="py-2.5 px-4 text-zinc-400">Sum of all 3 attributes across level & items</td>
              <td className="py-2.5 px-4 text-amber-300">
                {heroAttr === 'universal'
                  ? `Delivers +${stats.attributeDamage} Universal Attack Damage (0.7 × ${stats.totalAttributes})`
                  : `Primary attribute (${heroAttr}) provides +${stats.attributeDamage} Attack Damage`}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
