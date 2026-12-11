/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  GitCompareArrows,
  ArrowLeftRight,
  Sparkles,
  Swords,
  Shield,
  Zap,
  Heart,
  Droplets,
  ShieldAlert,
} from 'lucide-react';
import { DOTA2_HEROES, DotaHero, DotaAttribute } from '../../data/dota2HeroesData';
import {
  HERO_ATTRIBUTE_PRESETS,
  calculateDota2DerivedStats,
} from '../../data/dota2AttributesData';

interface StatProfile {
  baseStr: number;
  strGain: number;
  baseAgi: number;
  agiGain: number;
  baseInt: number;
  intGain: number;
  baseDamage: number;
  baseArmor: number;
  baseHpRegen: number;
  baseManaRegen: number;
  bat: number;
  verified: boolean;
}

// Supplemental verified presets for ultra-popular comparison heroes beyond dota2AttributesData
const EXTRA_HERO_STATS: Record<string, StatProfile> = {
  mars: { baseStr: 23, strGain: 3.7, baseAgi: 20, agiGain: 1.7, baseInt: 21, intGain: 2.2, baseDamage: 32, baseArmor: -1.0, baseHpRegen: 0.25, baseManaRegen: 0.5, bat: 1.8, verified: true },
  earthshaker: { baseStr: 22, strGain: 3.7, baseAgi: 12, agiGain: 1.4, baseInt: 18, intGain: 2.1, baseDamage: 27, baseArmor: 2.0, baseHpRegen: 1.0, baseManaRegen: 0.0, bat: 1.7, verified: true },
  'wraith-king': { baseStr: 22, strGain: 3.2, baseAgi: 16, agiGain: 1.7, baseInt: 18, intGain: 1.6, baseDamage: 39, baseArmor: -1.0, baseHpRegen: 0.5, baseManaRegen: 0.0, bat: 1.7, verified: true },
  slark: { baseStr: 20, strGain: 1.9, baseAgi: 21, agiGain: 1.7, baseInt: 16, intGain: 1.7, baseDamage: 33, baseArmor: -1.0, baseHpRegen: 1.5, baseManaRegen: 0.0, bat: 1.7, verified: true },
  'faceless-void': { baseStr: 20, strGain: 2.4, baseAgi: 19, agiGain: 3.0, baseInt: 15, intGain: 1.5, baseDamage: 37, baseArmor: 1.0, baseHpRegen: 0.5, baseManaRegen: 0.0, bat: 1.7, verified: true },
  medusa: { baseStr: 0, strGain: 0, baseAgi: 22, agiGain: 3.4, baseInt: 27, intGain: 3.7, baseDamage: 26, baseArmor: -1.0, baseHpRegen: 0.25, baseManaRegen: 0.0, bat: 1.7, verified: true },
  sniper: { baseStr: 19, strGain: 2.0, baseAgi: 27, agiGain: 3.2, baseInt: 15, intGain: 2.6, baseDamage: 16, baseArmor: -1.0, baseHpRegen: 0.25, baseManaRegen: 0.0, bat: 1.7, verified: true },
  'shadow-fiend': { baseStr: 19, strGain: 2.7, baseAgi: 20, agiGain: 3.5, baseInt: 18, intGain: 2.2, baseDamage: 21, baseArmor: 1.0, baseHpRegen: 0.25, baseManaRegen: 0.3, bat: 1.7, verified: true },
  lina: { baseStr: 20, strGain: 2.4, baseAgi: 23, agiGain: 2.4, baseInt: 30, intGain: 3.8, baseDamage: 22, baseArmor: 0.0, baseHpRegen: 0.25, baseManaRegen: 0.25, bat: 1.6, verified: true },
  zeus: { baseStr: 19, strGain: 2.1, baseAgi: 11, agiGain: 1.2, baseInt: 22, intGain: 3.3, baseDamage: 34, baseArmor: 1.0, baseHpRegen: 0.25, baseManaRegen: 0.0, bat: 1.7, verified: true },
  puck: { baseStr: 17, strGain: 2.4, baseAgi: 22, agiGain: 2.5, baseInt: 23, intGain: 3.8, baseDamage: 25, baseArmor: -2.0, baseHpRegen: 0.5, baseManaRegen: 0.5, bat: 1.7, verified: true },
  lion: { baseStr: 18, strGain: 2.2, baseAgi: 15, agiGain: 1.5, baseInt: 19, intGain: 3.5, baseDamage: 29, baseArmor: 0.0, baseHpRegen: 0.25, baseManaRegen: 0.0, bat: 1.7, verified: true },
  tiny: { baseStr: 30, strGain: 4.0, baseAgi: 0, agiGain: 0.0, baseInt: 17, intGain: 2.2, baseDamage: 32, baseArmor: 0.0, baseHpRegen: 1.5, baseManaRegen: 0.0, bat: 1.7, verified: true },
  'ember-spirit': { baseStr: 22, strGain: 2.6, baseAgi: 22, agiGain: 3.2, baseInt: 20, intGain: 2.2, baseDamage: 33, baseArmor: 1.0, baseHpRegen: 0.75, baseManaRegen: 0.0, bat: 1.7, verified: true },
};

function getHeroStatProfile(hero: DotaHero): StatProfile {
  const fromPresets = HERO_ATTRIBUTE_PRESETS.find((p) => p.id === hero.id);
  if (fromPresets) {
    return {
      baseStr: fromPresets.baseStr,
      strGain: fromPresets.strGain,
      baseAgi: fromPresets.baseAgi,
      agiGain: fromPresets.agiGain,
      baseInt: fromPresets.baseInt,
      intGain: fromPresets.intGain,
      baseDamage: fromPresets.baseDamage,
      baseArmor: fromPresets.baseArmor,
      baseHpRegen: fromPresets.baseHpRegen,
      baseManaRegen: fromPresets.baseManaRegen,
      bat: fromPresets.bat,
      verified: true,
    };
  }
  const fromExtra = EXTRA_HERO_STATS[hero.id];
  if (fromExtra) return fromExtra;

  // Fallback attribute archetype estimate for the remaining roster
  if (hero.attr === 'strength') {
    return {
      baseStr: 24,
      strGain: 3.1,
      baseAgi: 16,
      agiGain: 1.7,
      baseInt: 17,
      intGain: 1.7,
      baseDamage: 33,
      baseArmor: 0.0,
      baseHpRegen: 0.75,
      baseManaRegen: 0.0,
      bat: 1.7,
      verified: false,
    };
  }
  if (hero.attr === 'agility') {
    return {
      baseStr: 19,
      strGain: 2.1,
      baseAgi: 24,
      agiGain: 3.0,
      baseInt: 16,
      intGain: 1.7,
      baseDamage: 27,
      baseArmor: 0.0,
      baseHpRegen: 0.5,
      baseManaRegen: 0.0,
      bat: 1.7,
      verified: false,
    };
  }
  if (hero.attr === 'intelligence') {
    return {
      baseStr: 19,
      strGain: 2.1,
      baseAgi: 16,
      agiGain: 1.7,
      baseInt: 24,
      intGain: 3.4,
      baseDamage: 26,
      baseArmor: 0.0,
      baseHpRegen: 0.25,
      baseManaRegen: 0.25,
      bat: 1.7,
      verified: false,
    };
  }
  return {
    baseStr: 21,
    strGain: 2.3,
    baseAgi: 19,
    agiGain: 2.0,
    baseInt: 20,
    intGain: 2.1,
    baseDamage: 24,
    baseArmor: 0.0,
    baseHpRegen: 0.5,
    baseManaRegen: 0.0,
    bat: 1.7,
    verified: false,
  };
}

const ATTR_BADGES: Record<DotaAttribute, string> = {
  strength: 'bg-red-500/15 text-red-300 border-red-500/40',
  agility: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  intelligence: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  universal: 'bg-violet-500/15 text-violet-300 border-violet-500/40',
};

export default function Dota2HeroComparison() {
  const [heroAId, setHeroAId] = useState<string>('juggernaut');
  const [heroBId, setHeroBId] = useState<string>('phantom-assassin');
  const [level, setLevel] = useState<number>(1);

  const heroA = useMemo(
    () => DOTA2_HEROES.find((h) => h.id === heroAId) || DOTA2_HEROES[0],
    [heroAId]
  );
  const heroB = useMemo(
    () => DOTA2_HEROES.find((h) => h.id === heroBId) || DOTA2_HEROES[1],
    [heroBId]
  );

  const profileA = useMemo(() => getHeroStatProfile(heroA), [heroA]);
  const profileB = useMemo(() => getHeroStatProfile(heroB), [heroB]);

  const statsA = useMemo(
    () =>
      calculateDota2DerivedStats(
        {
          attr: heroA.attr,
          level,
          baseStr: profileA.baseStr,
          strGain: profileA.strGain,
          bonusStr: 0,
          baseAgi: profileA.baseAgi,
          agiGain: profileA.agiGain,
          bonusAgi: 0,
          baseInt: profileA.baseInt,
          intGain: profileA.intGain,
          bonusInt: 0,
          baseDamage: profileA.baseDamage,
          bonusFlatDamage: 0,
          baseArmor: profileA.baseArmor,
          bonusFlatArmor: 0,
          bonusFlatHp: 0,
          bonusFlatMana: 0,
          bonusFlatAttackSpeed: 0,
          bonusFlatHpRegen: 0,
          bonusFlatManaRegen: 0,
          bonusItemMagicResPct: 0,
          bat: profileA.bat,
        },
        profileA.baseHpRegen,
        profileA.baseManaRegen
      ),
    [heroA.attr, level, profileA]
  );

  const statsB = useMemo(
    () =>
      calculateDota2DerivedStats(
        {
          attr: heroB.attr,
          level,
          baseStr: profileB.baseStr,
          strGain: profileB.strGain,
          bonusStr: 0,
          baseAgi: profileB.baseAgi,
          agiGain: profileB.agiGain,
          bonusAgi: 0,
          baseInt: profileB.baseInt,
          intGain: profileB.intGain,
          bonusInt: 0,
          baseDamage: profileB.baseDamage,
          bonusFlatDamage: 0,
          baseArmor: profileB.baseArmor,
          bonusFlatArmor: 0,
          bonusFlatHp: 0,
          bonusFlatMana: 0,
          bonusFlatAttackSpeed: 0,
          bonusFlatHpRegen: 0,
          bonusFlatManaRegen: 0,
          bonusItemMagicResPct: 0,
          bat: profileB.bat,
        },
        profileB.baseHpRegen,
        profileB.baseManaRegen
      ),
    [heroB.attr, level, profileB]
  );

  const handleSwap = () => {
    setHeroAId(heroBId);
    setHeroBId(heroAId);
  };

  const applyMatchup = (a: string, b: string, lvl: number) => {
    setHeroAId(a);
    setHeroBId(b);
    setLevel(lvl);
  };

  const comparisonRows: {
    label: string;
    icon: React.ReactNode;
    valA: number;
    valB: number;
    formatA: string;
    formatB: string;
    lowerIsBetter?: boolean;
    subNoteA?: string;
    subNoteB?: string;
  }[] = [
    {
      label: 'Max Health (HP)',
      icon: <Heart className="w-3.5 h-3.5 text-emerald-400" />,
      valA: statsA.maxHp,
      valB: statsB.maxHp,
      formatA: `${statsA.maxHp} HP`,
      formatB: `${statsB.maxHp} HP`,
      subNoteA: `${statsA.totalHpRegen} HP/s`,
      subNoteB: `${statsB.totalHpRegen} HP/s`,
    },
    {
      label: 'Max Mana (MP)',
      icon: <Droplets className="w-3.5 h-3.5 text-cyan-400" />,
      valA: statsA.maxMana,
      valB: statsB.maxMana,
      formatA: `${statsA.maxMana} MP`,
      formatB: `${statsB.maxMana} MP`,
      subNoteA: `${statsA.totalManaRegen} MP/s`,
      subNoteB: `${statsB.totalManaRegen} MP/s`,
    },
    {
      label: 'Total Armor & Phys EHP',
      icon: <Shield className="w-3.5 h-3.5 text-amber-400" />,
      valA: statsA.totalArmor,
      valB: statsB.totalArmor,
      formatA: `${statsA.totalArmor.toFixed(1)} (${statsA.physicalDamageReductionPct}%)`,
      formatB: `${statsB.totalArmor.toFixed(1)} (${statsB.physicalDamageReductionPct}%)`,
      subNoteA: `${statsA.physicalEhp} Phys EHP`,
      subNoteB: `${statsB.physicalEhp} Phys EHP`,
    },
    {
      label: 'Attack Damage',
      icon: <Swords className="w-3.5 h-3.5 text-red-400" />,
      valA: statsA.totalAttackDamage,
      valB: statsB.totalAttackDamage,
      formatA: `${statsA.totalAttackDamage} dmg`,
      formatB: `${statsB.totalAttackDamage} dmg`,
      subNoteA: `${statsA.physicalDps} base DPS`,
      subNoteB: `${statsB.physicalDps} base DPS`,
    },
    {
      label: 'Attack Speed & BAT',
      icon: <Zap className="w-3.5 h-3.5 text-violet-400" />,
      valA: statsA.attacksPerSecond,
      valB: statsB.attacksPerSecond,
      formatA: `${statsA.attacksPerSecond}/s (BAT ${profileA.bat})`,
      formatB: `${statsB.attacksPerSecond}/s (BAT ${profileB.bat})`,
      subNoteA: `${statsA.totalAttackSpeed} AS`,
      subNoteB: `${statsB.totalAttackSpeed} AS`,
    },
    {
      label: 'Strength (HP & Regen)',
      icon: <span className="text-[10px] font-black text-red-400">STR</span>,
      valA: statsA.totalStr,
      valB: statsB.totalStr,
      formatA: `${statsA.totalStr.toFixed(1)}`,
      formatB: `${statsB.totalStr.toFixed(1)}`,
      subNoteA: `${profileA.baseStr} + ${profileA.strGain}/lvl`,
      subNoteB: `${profileB.baseStr} + ${profileB.strGain}/lvl`,
    },
    {
      label: 'Agility (Armor & AS)',
      icon: <span className="text-[10px] font-black text-emerald-400">AGI</span>,
      valA: statsA.totalAgi,
      valB: statsB.totalAgi,
      formatA: `${statsA.totalAgi.toFixed(1)}`,
      formatB: `${statsB.totalAgi.toFixed(1)}`,
      subNoteA: `${profileA.baseAgi} + ${profileA.agiGain}/lvl`,
      subNoteB: `${profileB.baseAgi} + ${profileB.agiGain}/lvl`,
    },
    {
      label: 'Intelligence (Mana & MR)',
      icon: <span className="text-[10px] font-black text-cyan-400">INT</span>,
      valA: statsA.totalInt,
      valB: statsB.totalInt,
      formatA: `${statsA.totalInt.toFixed(1)}`,
      formatB: `${statsB.totalInt.toFixed(1)}`,
      subNoteA: `${profileA.baseInt} + ${profileA.intGain}/lvl`,
      subNoteB: `${profileB.baseInt} + ${profileB.intGain}/lvl`,
    },
    {
      label: 'Magic Resistance',
      icon: <ShieldAlert className="w-3.5 h-3.5 text-sky-400" />,
      valA: statsA.totalMagicResPct,
      valB: statsB.totalMagicResPct,
      formatA: `${statsA.totalMagicResPct}%`,
      formatB: `${statsB.totalMagicResPct}%`,
      subNoteA: `${statsA.magicEhp} Magic EHP`,
      subNoteB: `${statsB.magicEhp} Magic EHP`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Presets Strip */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
          <Sparkles className="w-4 h-4 text-violet-400" />
          <span>Popular Lane / Matchup Comparisons:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Juggernaut vs PA (Lv 1)', a: 'juggernaut', b: 'phantom-assassin', l: 1 },
            { label: 'Axe vs Centaur (Lv 6)', a: 'axe', b: 'centaur-warrunner', l: 6 },
            { label: 'Invoker vs Storm (Lv 12)', a: 'invoker', b: 'storm-spirit', l: 12 },
            { label: 'CM vs Rubick (Lv 1)', a: 'crystal-maiden', b: 'rubick', l: 1 },
            { label: 'Anti-Mage vs Medusa (Lv 18)', a: 'anti-mage', b: 'medusa', l: 18 },
          ].map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => applyMatchup(m.a, m.b, m.l)}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 cursor-pointer"
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Pickers + Level Control */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* Hero A Select */}
          <div className="md:col-span-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="hero-a-select" className="font-bold text-cyan-300 uppercase tracking-wider">
                Hero A
              </label>
              <span className="text-[11px] text-zinc-400">
                {profileA.verified ? 'Verified Base Stats' : 'Archetype Profile'}
              </span>
            </div>
            <select
              id="hero-a-select"
              value={heroA.id}
              onChange={(e) => setHeroAId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-cyan-500"
            >
              {DOTA2_HEROES.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.attr.slice(0, 3).toUpperCase()} · {h.roles.join('/')})
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div className="md:col-span-1 flex justify-center pt-4 md:pt-5">
            <button
              type="button"
              onClick={handleSwap}
              className="p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white cursor-pointer transition-colors"
              title="Swap Heroes"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {/* Hero B Select */}
          <div className="md:col-span-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="hero-b-select" className="font-bold text-amber-300 uppercase tracking-wider">
                Hero B
              </label>
              <span className="text-[11px] text-zinc-400">
                {profileB.verified ? 'Verified Base Stats' : 'Archetype Profile'}
              </span>
            </div>
            <select
              id="hero-b-select"
              value={heroB.id}
              onChange={(e) => setHeroBId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-amber-500"
            >
              {DOTA2_HEROES.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.attr.slice(0, 3).toUpperCase()} · {h.roles.join('/')})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Hero Level Slider */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitCompareArrows className="w-4 h-4 text-violet-400" />
              <label htmlFor="compare-level" className="text-xs font-bold text-zinc-200">
                Comparison Hero Level
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[1, 6, 12, 18, 25, 30].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                    level === lvl
                      ? 'bg-violet-600/25 border-violet-500 text-violet-200'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Lv {lvl}
                </button>
              ))}
            </div>
          </div>

          <input
            id="compare-level"
            type="range"
            min={1}
            max={30}
            step={1}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full accent-violet-500 cursor-pointer"
          />
        </div>
      </div>

      {/* Role & Identity Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { hero: heroA, tag: 'Hero A', accent: 'border-cyan-500/40' },
          { hero: heroB, tag: 'Hero B', accent: 'border-amber-500/40' },
        ].map(({ hero, tag, accent }) => (
          <div
            key={tag}
            className={`bg-zinc-900 border ${accent} rounded-xl p-4 space-y-2.5`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase text-zinc-400">{tag} · Level {level}</span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${ATTR_BADGES[hero.attr]}`}
                >
                  {hero.attr}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-950 border border-zinc-700 text-zinc-300">
                  {hero.attackType}
                </span>
              </div>
            </div>
            <div className="text-xl font-black text-white">{hero.name}</div>
            <div className="flex flex-wrap gap-1.5">
              {hero.roles.map((r) => (
                <span
                  key={r}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-200"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Side-by-Side Comparison Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950 border-b border-zinc-800 text-xs font-bold uppercase tracking-wider text-zinc-400">
                <th className="py-3 px-4">Stat / Metric (Lv {level})</th>
                <th className="py-3 px-4 text-cyan-300">{heroA.name}</th>
                <th className="py-3 px-4 text-center">Edge</th>
                <th className="py-3 px-4 text-amber-300 text-right">{heroB.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70 text-xs sm:text-sm">
              {comparisonRows.map((row) => {
                const diff = row.valA - row.valB;
                const tie = Math.abs(diff) < 0.05;
                const aWins = !tie && (row.lowerIsBetter ? diff < 0 : diff > 0);
                const bWins = !tie && !aWins;

                return (
                  <tr key={row.label} className="hover:bg-zinc-950/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-zinc-200">
                      <div className="flex items-center gap-2">
                        {row.icon}
                        <span>{row.label}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono">
                      <div className={aWins ? 'text-emerald-400 font-extrabold' : 'text-zinc-200 font-semibold'}>
                        {row.formatA}
                      </div>
                      {row.subNoteA && (
                        <div className="text-[11px] text-zinc-500">{row.subNoteA}</div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center font-mono text-[11px]">
                      {tie ? (
                        <span className="text-zinc-500">Even</span>
                      ) : aWins ? (
                        <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-bold">
                          ← +{Math.abs(diff).toFixed(diff % 1 === 0 ? 0 : 1)}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold">
                          +{Math.abs(diff).toFixed(diff % 1 === 0 ? 0 : 1)} →
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 font-mono text-right">
                      <div className={bWins ? 'text-emerald-400 font-extrabold' : 'text-zinc-200 font-semibold'}>
                        {row.formatB}
                      </div>
                      {row.subNoteB && (
                        <div className="text-[11px] text-zinc-500">{row.subNoteB}</div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Weaknesses & Matchup Head-to-Head Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2">
          <div className="text-xs font-bold text-cyan-300">
            {heroA.name} — Key Weaknesses
          </div>
          <ul className="space-y-1 text-xs text-zinc-300">
            {heroA.weaknesses.slice(0, 3).map((w, idx) => (
              <li key={idx}>• {w}</li>
            ))}
          </ul>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2">
          <div className="text-xs font-bold text-amber-300">
            {heroB.name} — Key Weaknesses
          </div>
          <ul className="space-y-1 text-xs text-zinc-300">
            {heroB.weaknesses.slice(0, 3).map((w, idx) => (
              <li key={idx}>• {w}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
