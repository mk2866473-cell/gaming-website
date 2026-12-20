/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Shuffle, Sparkles, Shield, Swords, Target, Copy, Check, Flame, Trophy } from 'lucide-react';

type LegendClass = 'Assault' | 'Skirmisher' | 'Recon' | 'Support' | 'Controller';
type Difficulty = 'Casual' | 'Hardcore' | 'Chaotic';

interface LegendInfo {
  id: string;
  name: string;
  legendClass: LegendClass;
  title: string;
  tactical: string;
  ultimate: string;
  passive: string;
  playstyle: string;
}

const ALL_LEGENDS: LegendInfo[] = [
  // Assault
  { id: 'bangalore', name: 'Bangalore', legendClass: 'Assault', title: 'Professional Soldier', tactical: 'Smoke Launcher', ultimate: 'Rolling Thunder', passive: 'Double Time', playstyle: 'Aggressive smoke resets and airstrike area denial.' },
  { id: 'fuse', name: 'Fuse', legendClass: 'Assault', title: 'Bombastic Explosives Enthusiast', tactical: 'Knuckle Cluster', ultimate: 'The Motherlode', passive: 'Grenadier', playstyle: 'Heavy explosive pressure and ring trapping.' },
  { id: 'ash', name: 'Ash', legendClass: 'Assault', title: 'Incisive Instigator', tactical: 'Arc Snare', ultimate: 'Phase Tear', passive: 'Marked for Death', playstyle: 'Target tethers and one-way squad breach portals.' },
  { id: 'maggie', name: 'Mad Maggie', legendClass: 'Assault', title: 'Rebel Warlord', tactical: 'Riot Drill', ultimate: 'Wrecking Ball', passive: 'Warlord’s Ire', playstyle: 'Anti-cover drill pressure with shotgun speed boost.' },
  { id: 'ballistic', name: 'Ballistic', legendClass: 'Assault', title: 'Refined Gunslinger', tactical: 'Whistler', ultimate: 'Tempest', passive: 'Sling Weapon', playstyle: 'Weapon overheating and golden squad buff storms.' },

  // Skirmisher
  { id: 'horizon', name: 'Horizon', legendClass: 'Skirmisher', title: 'Gravitational Manipulator', tactical: 'Gravity Lift', ultimate: 'Black Hole', passive: 'Spacewalk', playstyle: 'Vertical team height and vortex grenade wipes.' },
  { id: 'pathfinder', name: 'Pathfinder', legendClass: 'Skirmisher', title: 'Forward Scout', tactical: 'Grappling Hook', ultimate: 'Zipline Gun', passive: 'Insider Knowledge', playstyle: 'High-speed flanks and macro squad repositioning.' },
  { id: 'wraith', name: 'Wraith', legendClass: 'Skirmisher', title: 'Interdimensional Skirmisher', tactical: 'Into the Void', ultimate: 'Dimensional Rift', passive: 'Voices from the Void', playstyle: 'Invulnerable entry scouting and safe portal rotates.' },
  { id: 'octane', name: 'Octane', legendClass: 'Skirmisher', title: 'The Adrenaline Junkie', tactical: 'Stim', ultimate: 'Launch Pad', passive: 'Swift Mend', playstyle: 'Fast gap closing and high-momentum third-party entries.' },
  { id: 'valkyrie', name: 'Valkyrie', legendClass: 'Skirmisher', title: 'Winged Avenger', tactical: 'Missile Swarm', ultimate: 'Skyward Dive', passive: 'VTOL Jets', playstyle: 'Jetpack off-angles and full squad map redeploys.' },
  { id: 'revenant', name: 'Revenant', legendClass: 'Skirmisher', title: 'Synthetic Nightmare', tactical: 'Shadow Pounce', ultimate: 'Forged Shadows', passive: 'Assassin’s Instinct', playstyle: 'Leaping duel isolation and overshield resets.' },
  { id: 'alter', name: 'Alter', legendClass: 'Skirmisher', title: 'Void Breaker', tactical: 'Void Passage', ultimate: 'Void Nexus', passive: 'Gift from the Rift', playstyle: 'Building wall phase-throughs and squad revival recall.' },

  // Recon
  { id: 'bloodhound', name: 'Bloodhound', legendClass: 'Recon', title: 'Technological Tracker', tactical: 'Eye of the Allfather', ultimate: 'Beast of the Hunt', passive: 'Tracker', playstyle: 'Area scan wallhacks and high-speed hunting.' },
  { id: 'crypto', name: 'Crypto', legendClass: 'Recon', title: 'Surveillance Expert', tactical: 'Surveillance Drone', ultimate: 'Drone EMP', passive: 'Neurolink', playstyle: 'Remote beacon scans, banner recovery, and 50-shield EMPs.' },
  { id: 'seer', name: 'Seer', legendClass: 'Recon', title: 'Ambush Artist', tactical: 'Focus of Attention', ultimate: 'Exhibit', passive: 'Heartseeker', playstyle: 'Audio heartbeat detection and zone wallhack domes.' },
  { id: 'vantage', name: 'Vantage', legendClass: 'Recon', title: 'Survivalist Sniper', tactical: 'Echo Relocation', ultimate: 'Sniper’s Mark', passive: 'Spotter’s Lens', playstyle: 'Bullet-drop preview and 15% team damage marks.' },
  { id: 'sparrow', name: 'Sparrow', legendClass: 'Recon', title: 'Phantom Archer', tactical: 'Tracker Dart', ultimate: 'Stinger Bolt', passive: 'Double Jump', playstyle: 'Double-jump agility with Tracker Dart remote Survey Beacon scans and AoE shock traps.' },

  // Support
  { id: 'newcastle', name: 'Newcastle', legendClass: 'Support', title: 'Heroic Defender', tactical: 'Mobile Shield', ultimate: 'Castle Wall', passive: 'Retrieve the Wounded', playstyle: 'Shielded revive drag and instant fortified castle ramparts.' },
  { id: 'lifeline', name: 'Lifeline', legendClass: 'Support', title: 'Combat Medic', tactical: 'D.O.C. Heal Drone (Follow)', ultimate: 'D.O.C. Halo Shield', passive: 'Combat Revive & Glide', playstyle: 'Hands-free drone revives, combat gliding, and 360° Halo fast-heal dome.' },
  { id: 'conduit', name: 'Conduit', legendClass: 'Support', title: 'Shield Healer', tactical: 'Radiant Transfer', ultimate: 'Energy Barricade', passive: 'Savior’s Speed', playstyle: 'Mid-fight temporary shield boosts and zone-blocking jammers.' },
  { id: 'loba', name: 'Loba', legendClass: 'Support', title: 'Translocating Thief', tactical: 'Burglar’s Best Friend', ultimate: 'Black Market Boutique', passive: 'Eye for Quality', playstyle: 'Infinite endgame ammo/shields and instant POI looting.' },
  { id: 'gibraltar', name: 'Gibraltar', legendClass: 'Support', title: 'Shielded Fortress', tactical: 'Dome of Protection', ultimate: 'Defensive Bombardment', passive: 'Gun Shield', playstyle: '360° bubble protection and heavy air-strike finishes.' },
  { id: 'mirage', name: 'Mirage', legendClass: 'Support', title: 'Holographic Trickster', tactical: 'Psyche Out', ultimate: 'Life of the Party', passive: 'Now You See Me...', playstyle: 'Invisible team revives and decoy bamboozle chaos.' },

  // Controller
  { id: 'wattson', name: 'Wattson', legendClass: 'Controller', title: 'Static Defender', tactical: 'Perimeter Security', ultimate: 'Interception Pylon', passive: 'Spark of Genius', playstyle: 'Anti-ordinance pylon trophy and electric fence locks.' },
  { id: 'catalyst', name: 'Catalyst', legendClass: 'Controller', title: 'Defensive Conjurer', tactical: 'Piercing Spikes', ultimate: 'Dark Veil', passive: 'Barricade', playstyle: 'Door reinforcements and giant ferrofluid vision walls.' },
  { id: 'caustic', name: 'Caustic', legendClass: 'Controller', title: 'Toxic Trapper', tactical: 'Nox Gas Trap', ultimate: 'Nox Gas Grenade', passive: 'Nox Vision', playstyle: 'Building gas lockdowns and Fortified duel resilience.' },
  { id: 'rampart', name: 'Rampart', legendClass: 'Controller', title: 'Base of Fire', tactical: 'Amped Cover', ultimate: 'Mobile Minigun "Sheila"', passive: 'Modded Loader', playstyle: '+20% amped weapon damage walls and portable minigun wipes.' },
];

const WEAPON_CONSTRAINTS = [
  'Shotguns & Pistols Only (Close-Range Brawling)',
  'Sniper / Marksman + SMG Loadout',
  'Energy Weapons Only (Havoc, Volt, Nemesis, Triple Take)',
  'Heavy Ammo Only (Flatline, Hemlok, Prowler, 30-30)',
  'Single-Fire / Semi-Auto Only (No full-auto sprays)',
  'Akimbo Weapons Preferred (P2020 or Mozambique)',
  'Floor Loot Only (No Replicator or Care Package weapons)',
  'First Two Weapons You Pick Up Off Drop (No Swapping Guns)',
];

const CONDITION_CONSTRAINTS = [
  'Shield Cells Only (No Shield Batteries allowed)',
  'Must hit every Evo Harvester in your path before Ring 3',
  'No Crafting at Replicators (Loot & Box Shields only)',
  'Cannot shoot until an enemy fires at your squad first',
  'Must push toward the nearest gunfire gunshot audio immediately',
  'White / Blue Armor Max (No upgrading or swapping into Red)',
  'Carry at least 4 Grenades into every Top 5 fight',
  'Must finish knocked enemies with a Finisher whenever safe',
];

const WIN_GOALS = [
  'Secure Top 3 with 5+ combined squad kills',
  'Deal 2,000+ Damage in the match (Hammer Badge pace)',
  'Win the match without any teammate being fully eliminated',
  'Eliminate the Kill Leader squad or Champion Squad',
  'Win using only ground weapons found in your initial POI',
  'Secure 3+ squad kills in the final Round 4/5 ring',
];

const CLASS_BADGES: Record<LegendClass, string> = {
  Assault: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  Skirmisher: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  Recon: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  Support: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Controller: 'border-purple-500/40 bg-purple-500/15 text-purple-300',
};

export default function ApexRandomLegendGenerator() {
  const [classFilter, setClassFilter] = useState<'All' | LegendClass>('All');
  const [difficulty, setDifficulty] = useState<Difficulty>('Casual');
  const [selectedLegend, setSelectedLegend] = useState<LegendInfo>(() => ALL_LEGENDS[0]);
  const [challenge, setChallenge] = useState<{
    weapon: string;
    condition: string;
    goal: string;
  }>(() => ({
    weapon: WEAPON_CONSTRAINTS[0],
    condition: CONDITION_CONSTRAINTS[0],
    goal: WIN_GOALS[0],
  }));
  const [copied, setCopied] = useState<boolean>(false);
  const [isRolling, setIsRolling] = useState<boolean>(false);

  const eligibleLegends = useMemo(() => {
    return ALL_LEGENDS.filter((l) => classFilter === 'All' || l.legendClass === classFilter);
  }, [classFilter]);

  const rollRandomLegend = () => {
    setIsRolling(true);
    let counter = 0;
    const interval = setInterval(() => {
      const tempPick = eligibleLegends[Math.floor(Math.random() * eligibleLegends.length)];
      setSelectedLegend(tempPick);
      counter++;
      if (counter >= 8) {
        clearInterval(interval);
        setIsRolling(false);
      }
    }, 60);
  };

  const rollChallenge = () => {
    const w = WEAPON_CONSTRAINTS[Math.floor(Math.random() * WEAPON_CONSTRAINTS.length)];
    const c = CONDITION_CONSTRAINTS[Math.floor(Math.random() * CONDITION_CONSTRAINTS.length)];
    const g = WIN_GOALS[Math.floor(Math.random() * WIN_GOALS.length)];
    setChallenge({ weapon: w, condition: c, goal: g });
  };

  const rollEverything = () => {
    rollRandomLegend();
    rollChallenge();
  };

  const copyChallengeToClipboard = () => {
    const text = `Apex Challenge: [${selectedLegend.name} (${selectedLegend.legendClass})]\n• Loadout: ${challenge.weapon}\n• Rule: ${challenge.condition}\n• Goal: ${challenge.goal}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Control Bar: Class Filter & Action Buttons */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block mb-1.5">
              Filter By Legend Class
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Assault', 'Skirmisher', 'Recon', 'Support', 'Controller'] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setClassFilter(cls)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    classFilter === cls
                      ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
                  }`}
                >
                  {cls} {cls === 'All' ? `(${ALL_LEGENDS.length})` : `(${ALL_LEGENDS.filter((l) => l.legendClass === cls).length})`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={rollEverything}
              disabled={isRolling}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition disabled:opacity-50"
            >
              <Shuffle className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} /> Roll Legend &amp; Challenge
            </button>
            <button
              type="button"
              onClick={rollRandomLegend}
              disabled={isRolling}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-zinc-200 hover:border-rose-500 transition disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-rose-400" /> Legend Only
            </button>
          </div>
        </div>
      </div>

      {/* Featured Selected Legend Hero Card */}
      <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-br from-rose-950/40 via-zinc-950 to-zinc-900/80 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${CLASS_BADGES[selectedLegend.legendClass]}`}>
                {selectedLegend.legendClass} Class
              </span>
              <span className="text-xs text-zinc-400">{selectedLegend.title}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">
              {selectedLegend.name}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 mt-1 max-w-xl">
              {selectedLegend.playstyle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyChallengeToClipboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied Challenge' : 'Share Challenge'}
            </button>
          </div>
        </div>

        {/* Ability Breakdown Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-800/80">
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">Tactical Ability</div>
            <div className="text-sm font-bold text-white mt-1">{selectedLegend.tactical}</div>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Passive Ability</div>
            <div className="text-sm font-bold text-white mt-1">{selectedLegend.passive}</div>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">Ultimate Ability</div>
            <div className="text-sm font-bold text-white mt-1">{selectedLegend.ultimate}</div>
          </div>
        </div>
      </div>

      {/* Challenge Generator Panel */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Random Apex Legends Match Challenge</h3>
          </div>
          <button
            type="button"
            onClick={rollChallenge}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 hover:border-amber-400 transition"
          >
            <Shuffle className="w-3.5 h-3.5 text-amber-400" /> Re-roll Challenge Only
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
              <Swords className="w-3.5 h-3.5" /> Weapon Restriction
            </div>
            <div className="text-sm font-bold text-white mt-2 leading-snug">
              {challenge.weapon}
            </div>
            <div className="text-xs text-zinc-400 mt-1">Primary and secondary firearm rule</div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Shield className="w-3.5 h-3.5" /> Combat Handicap / Condition
            </div>
            <div className="text-sm font-bold text-white mt-2 leading-snug">
              {challenge.condition}
            </div>
            <div className="text-xs text-zinc-400 mt-1">Healing or positioning constraint</div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Trophy className="w-3.5 h-3.5" /> Victory Condition / Goal
            </div>
            <div className="text-sm font-bold text-white mt-2 leading-snug">
              {challenge.goal}
            </div>
            <div className="text-xs text-zinc-400 mt-1">Match milestone to claim success</div>
          </div>
        </div>
      </div>

      {/* Roster Quick Selector Grid */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          All {eligibleLegends.length} Eligible Legends in Current Filter (Click to Inspect)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {eligibleLegends.map((leg) => {
            const isSelected = leg.id === selectedLegend.id;
            return (
              <button
                key={leg.id}
                type="button"
                onClick={() => setSelectedLegend(leg)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  isSelected
                    ? 'border-rose-500 bg-rose-500/20 text-white ring-1 ring-rose-400/50'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-600'
                }`}
              >
                <div className="text-xs font-bold truncate">{leg.name}</div>
                <div className="text-[11px] text-zinc-400 mt-0.5 truncate">{leg.legendClass}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
