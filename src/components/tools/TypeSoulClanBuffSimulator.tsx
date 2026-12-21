/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Copy, Check
} from 'lucide-react';

interface ClanData {
  name: string;
  rarity: 'Mythical' | 'Legendary' | 'Rare' | 'Common';
  race: 'Soul Reaper' | 'Arrancar' | 'Quincy' | 'Universal';
  buffs: string;
  hpBonus: number;
  reiatsuBonus: number;
  postureBonus: number;
  specialAbility: string;
  bestBuild: string;
}

const CLANS: ClanData[] = [
  // Soul Reaper Mythical (0.5%)
  { name: 'Yamamoto', rarity: 'Mythical', race: 'Soul Reaper', hpBonus: 20, reiatsuBonus: 20, postureBonus: 10, buffs: '+20 HP, +20 Reiatsu, Burn immunity', specialAbility: 'Flame Emperor: Immune to burn ticks; attacks inflict searing flames and boost Bankai duration.', bestBuild: 'Kendo / Kido' },
  { name: 'Zaraki', rarity: 'Mythical', race: 'Soul Reaper', hpBonus: 10, reiatsuBonus: 0, postureBonus: 15, buffs: '+15 Posture, +10 HP, Hyperarmor', specialAbility: 'Berserker Poise: Hyperarmor on heavy swings; damage increases when HP drops below 40%.', bestBuild: 'Pure Kendo / Hakuda' },
  { name: 'Kurosaki (Shinigami)', rarity: 'Mythical', race: 'Soul Reaper', hpBonus: 10, reiatsuBonus: 15, postureBonus: 10, buffs: '+15 Reiatsu, +10 HP, Enhanced Getsuga', specialAbility: 'Getsuga Tensho: Supercharges Getsuga slashes with heavy posture-breaking damage.', bestBuild: 'Speed / Kendo' },
  { name: 'Hyosube', rarity: 'Mythical', race: 'Soul Reaper', hpBonus: 10, reiatsuBonus: 20, postureBonus: 5, buffs: '+20 Reiatsu, +10 HP, Ink Blind', specialAbility: 'Black Ink: Kido and weapon attacks inflict visual blindness and 2s silence.', bestBuild: 'Pure Kido' },
  { name: 'Tsunayashiro', rarity: 'Mythical', race: 'Soul Reaper', hpBonus: 10, reiatsuBonus: 15, postureBonus: 5, buffs: '+15 Reiatsu, +10 HP, Spirit mimic', specialAbility: 'Enrakyoten: Increases spirit weapon versatility and speeds up reiatsu recovery.', bestBuild: 'Kido / Speed' },

  // Soul Reaper Legendary (3.0%)
  { name: 'Shihoin', rarity: 'Legendary', race: 'Soul Reaper', hpBonus: 5, reiatsuBonus: 5, postureBonus: 5, buffs: '+15% Speed, 3rd Flash Step, Zero stamina sprint', specialAbility: 'Goddess of Flash: Grants an extra consecutive flash step and immunity to slow.', bestBuild: 'Hakuda / Speed' },
  { name: 'Kuchiki', rarity: 'Legendary', race: 'Soul Reaper', hpBonus: 5, reiatsuBonus: 10, postureBonus: 5, buffs: '+10% Speed, Senbonzakura petal bleed', specialAbility: 'Cherry Blossom Shred: Basic attacks summon razor petals dealing bleed damage.', bestBuild: 'Speed' },
  { name: 'Hitsugaya', rarity: 'Legendary', race: 'Soul Reaper', hpBonus: 5, reiatsuBonus: 10, postureBonus: 5, buffs: '+10% Ice DMG, Freeze slow', specialAbility: 'Hyorinmaru Frost: Melee hits apply freezing stacks that slow enemy movement by 25%.', bestBuild: 'Kendo / Kido' },
  { name: 'Unohana', rarity: 'Legendary', race: 'Soul Reaper', hpBonus: 15, reiatsuBonus: 5, postureBonus: 5, buffs: '+15 HP, Out of combat HP regen', specialAbility: 'Minazuki Healing: Automatically regenerates HP when disengaged from combat.', bestBuild: 'Medic / Kendo' },

  // Soul Reaper Rare (10.0%)
  { name: 'Abarai', rarity: 'Rare', race: 'Soul Reaper', hpBonus: 5, reiatsuBonus: 0, postureBonus: 5, buffs: '+5% Melee Reach, +5 Posture', specialAbility: 'Extended reach on Katana and Greatsword swings.', bestBuild: 'Kendo' },
  { name: 'Kira', rarity: 'Rare', race: 'Soul Reaper', hpBonus: 0, reiatsuBonus: 5, postureBonus: 5, buffs: '+5% Posture DMG on parries', specialAbility: 'Increases opponent posture depletion when timing parries.', bestBuild: 'Speed' },

  // Arrancar Mythical (0.5%)
  { name: 'Cifer', rarity: 'Mythical', race: 'Arrancar', hpBonus: 10, reiatsuBonus: 15, postureBonus: 10, buffs: '+15 Reiatsu, +10 HP, Green Cero DMG', specialAbility: 'Murcielago Flight: High-speed aerial glide and enhanced Lanza del Relampago blast.', bestBuild: 'Speed / Kido' },
  { name: 'Starrk', rarity: 'Mythical', race: 'Arrancar', hpBonus: 10, reiatsuBonus: 15, postureBonus: 5, buffs: '+15% Speed, Cero Metralleta burst', specialAbility: 'Pack of Wolves: Summons spirit wolves tracking locked opponents.', bestBuild: 'Speed / Gunner' },
  { name: 'Jaegerjaquez', rarity: 'Mythical', race: 'Arrancar', hpBonus: 10, reiatsuBonus: 5, postureBonus: 15, buffs: '+15 Posture, +10 HP, Claw bleed', specialAbility: 'Pantera Prowl: High physical stagger and increased lunge distance.', bestBuild: 'Hakuda / Speed' },

  // Arrancar Legendary (3.0%)
  { name: 'Louisenbairn', rarity: 'Legendary', race: 'Arrancar', hpBonus: 10, reiatsuBonus: 10, postureBonus: 5, buffs: '+10 HP, Aging Miasma aura', specialAbility: 'Respira Aura: Decays enemy stamina and slows attack recovery.', bestBuild: 'Kendo / Hakuda' },
  { name: 'Harribel', rarity: 'Legendary', race: 'Arrancar', hpBonus: 10, reiatsuBonus: 10, postureBonus: 5, buffs: '+10 Reiatsu, Water damage surge', specialAbility: 'Tiburon Surge: Grants water burst projectiles and bonus knockback.', bestBuild: 'Kido / Speed' },

  // Quincy Mythical (0.5%)
  { name: 'Le Vaar', rarity: 'Mythical', race: 'Quincy', hpBonus: 15, reiatsuBonus: 10, postureBonus: 15, buffs: '+15 Poison RES, Lethal Dose', specialAbility: 'The Deathdealing: Reduces damage from attack elements previously sustained.', bestBuild: 'Kendo / Quincy Bow' },
  { name: 'B (Haschwalth)', rarity: 'Mythical', race: 'Quincy', hpBonus: 10, reiatsuBonus: 15, postureBonus: 10, buffs: '+15 Reiatsu, The Balance', specialAbility: 'The Balance: Deflects misfortune and converts parries into counter-bursts.', bestBuild: 'Kendo' },

  // Quincy Legendary (3.0%)
  { name: 'Valkyrie', rarity: 'Legendary', race: 'Quincy', hpBonus: 15, reiatsuBonus: 5, postureBonus: 10, buffs: '+15 HP, The Miracle', specialAbility: 'The Miracle: Posture and damage scale upward as health depletes.', bestBuild: 'Kendo' },
  { name: 'Barro', rarity: 'Legendary', race: 'Quincy', hpBonus: 5, reiatsuBonus: 15, postureBonus: 5, buffs: '+10% Arrow DMG, The X-Axis', specialAbility: 'X-Axis Pierce: Holy arrow projectiles pierce through standard guards.', bestBuild: 'Quincy Bow' },

  // Common
  { name: 'Common Clan', rarity: 'Common', race: 'Universal', hpBonus: 0, reiatsuBonus: 0, postureBonus: 0, buffs: 'Standard Clan (No passive buffs)', specialAbility: 'No innate bonus. Recommend rerolling with Clan Reroll items.', bestBuild: 'Any' },
];

export default function TypeSoulClanBuffSimulator() {
  const [selectedRace, setSelectedRace] = useState<'All' | 'Soul Reaper' | 'Arrancar' | 'Quincy'>('All');
  const [selectedClanName, setSelectedClanName] = useState<string>('Yamamoto');
  const [rerollsUsed, setRerollsUsed] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const filteredClans = useMemo(() => {
    if (selectedRace === 'All') return CLANS;
    return CLANS.filter(c => c.race === selectedRace || c.race === 'Universal');
  }, [selectedRace]);

  const clan = useMemo(() => {
    return CLANS.find(c => c.name === selectedClanName) || CLANS[0];
  }, [selectedClanName]);

  const handleRollClan = () => {
    setIsSpinning(true);
    setRerollsUsed(prev => prev + 1);

    setTimeout(() => {
      const roll = Math.random() * 100;
      let rolledClan = CLANS.find(c => c.rarity === 'Common') || CLANS[CLANS.length - 1];

      const racePool = selectedRace === 'All' 
        ? CLANS 
        : CLANS.filter(c => c.race === selectedRace || c.race === 'Universal');

      if (roll <= 0.5) {
        // Mythical (0.5%)
        const mythicals = racePool.filter(c => c.rarity === 'Mythical');
        if (mythicals.length) rolledClan = mythicals[Math.floor(Math.random() * mythicals.length)];
      } else if (roll <= 3.5) {
        // Legendary (3.0%)
        const legendaries = racePool.filter(c => c.rarity === 'Legendary');
        if (legendaries.length) rolledClan = legendaries[Math.floor(Math.random() * legendaries.length)];
      } else if (roll <= 13.5) {
        // Rare (10.0%)
        const rares = racePool.filter(c => c.rarity === 'Rare');
        if (rares.length) rolledClan = rares[Math.floor(Math.random() * rares.length)];
      }

      setSelectedClanName(rolledClan.name);
      setIsSpinning(false);
    }, 250);
  };

  const handleCopy = () => {
    const text = `Roblox Type Soul Clan Profile:
Clan: ${clan.name} (${clan.rarity} · ${clan.race})
Stats: +${clan.hpBonus} HP | +${clan.reiatsuBonus} Reiatsu | +${clan.postureBonus} Posture
Passive: ${clan.buffs}
Special Ability: ${clan.specialAbility}
Recommended Build: ${clan.bestBuild}
Simulated Spins Used: ${rerollsUsed}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 shadow-xl text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-950 text-red-300 border border-red-800">
              0.5% MYTHICAL · 3% LEGENDARY · 10% RARE
            </span>
            <span className="text-xs text-slate-400">Type Soul Official Drop Rates</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Clan Rarity & Buff Simulator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Simulate clan rerolls across Shinigami, Arrancar, and Quincy factions with verified HP, Reiatsu, and Posture passives.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            {copied ? 'Copied' : 'Share Clan'}
          </button>
        </div>
      </div>

      {/* Race Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Filter by Race:</span>
          {(['All', 'Soul Reaper', 'Arrancar', 'Quincy'] as const).map(r => (
            <button
              key={r}
              onClick={() => setSelectedRace(r)}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                selectedRace === r 
                  ? 'bg-red-600 text-white shadow' 
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <button
          onClick={handleRollClan}
          disabled={isSpinning}
          className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold text-xs shadow-md shadow-red-950/40 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isSpinning ? 'Rerolling...' : 'Spin Clan Reroll (0.5% Mythical)'}
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Selected Clan Details */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                clan.rarity === 'Mythical' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
                clan.rarity === 'Legendary' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                clan.rarity === 'Rare' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40' :
                'bg-slate-800 text-slate-400'
              }`}>
                {clan.rarity} · {clan.race}
              </span>
              <h3 className="text-3xl font-black text-white mt-2 font-serif">{clan.name}</h3>
              <p className="text-xs text-slate-400 mt-1">{clan.specialAbility}</p>
            </div>
            <div className="text-right text-xs text-slate-500 font-mono">
              Spins: <strong className="text-white">{rerollsUsed}</strong>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Bonus HP</span>
              <div className="text-xl font-black text-emerald-400 mt-1">+{clan.hpBonus} HP</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Reiatsu</span>
              <div className="text-xl font-black text-cyan-400 mt-1">+{clan.reiatsuBonus}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Posture</span>
              <div className="text-xl font-black text-amber-400 mt-1">+{clan.postureBonus}</div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex justify-between">
              <span className="text-slate-400">Passive Effects:</span>
              <span className="font-semibold text-slate-200">{clan.buffs}</span>
            </div>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex justify-between">
              <span className="text-slate-400">Recommended Build:</span>
              <span className="font-semibold text-amber-400">{clan.bestBuild}</span>
            </div>
          </div>
        </div>

        {/* Right: Clan Catalog */}
        <div className="lg:col-span-6 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Clan Roster ({filteredClans.length} Clans Available)
          </h4>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {filteredClans.map(c => (
              <div
                key={c.name}
                onClick={() => setSelectedClanName(c.name)}
                className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                  selectedClanName === c.name
                    ? 'bg-red-950/40 border-red-500 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{c.name}</span>
                    <span className="text-[10px] text-slate-500">({c.race})</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-xs">{c.buffs}</div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  c.rarity === 'Mythical' ? 'text-amber-400 bg-amber-950/40 border border-amber-500/30' :
                  c.rarity === 'Legendary' ? 'text-red-400 bg-red-950/40 border border-red-500/30' :
                  c.rarity === 'Rare' ? 'text-purple-400 bg-purple-950/40 border border-purple-500/30' :
                  'text-slate-400 bg-slate-900'
                }`}>
                  {c.rarity}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
