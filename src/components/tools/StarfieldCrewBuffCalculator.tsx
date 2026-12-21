/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Users, Award, Plus, CheckCircle2, Info
} from 'lucide-react';

export interface CrewMember {
  id: string;
  name: string;
  title: string;
  location: string;
  cost: string;
  skills: {
    name: string;
    rank: number;
    effect: string;
  }[];
  notes: string;
}

const CREW_ROSTER: CrewMember[] = [
  {
    id: 'sam_coe',
    name: 'Sam Coe',
    title: 'Freestar Ranger & Ace Pilot',
    location: 'Akila City / The Lodge',
    cost: 'Free (Story Companion)',
    skills: [
      { name: 'Piloting', rank: 4, effect: '+1 Free Engine Power Pip & +30% Ship Max Top Speed' },
      { name: 'Payloads', rank: 2, effect: '+10% Total Ship Cargo Capacity' },
      { name: 'Rifle Certification', rank: 3, effect: '+30% Personal Rifle Damage' }
    ],
    notes: 'Essential flight officer: adds 1 free green pip to Engines, raises max top speed, and expands cargo hold.'
  },
  {
    id: 'vasco',
    name: 'Vasco',
    title: 'Constellation Expeditionary Robot',
    location: 'The Lodge, New Atlantis',
    cost: 'Free (Story Companion)',
    skills: [
      { name: 'Aneutronic Fusion', rank: 1, effect: '+1 Bonus Reactor Power Pip' },
      { name: 'Shield Systems', rank: 2, effect: '+20% Ship Shield Capacity' },
      { name: 'EM Weapon Systems', rank: 1, effect: '+5% Ship EM Weapon Damage' }
    ],
    notes: 'Grants +1 permanent reactor power pip and early-game shield reinforcement.'
  },
  {
    id: 'omari_hassan',
    name: 'Omari Hassan',
    title: 'Veteran Ship Shield Specialist',
    location: 'The Hitching Post, Akila City',
    cost: '13,500 Credits (Hireable)',
    skills: [
      { name: 'Shield Systems', rank: 3, effect: '+20% Ship Shield Capacity & +1 Free Shield Power Pip' },
      { name: 'Starship Engineering', rank: 1, effect: '+5% Ship System Repair Speed' }
    ],
    notes: 'Top Shield Systems officer: matches Vasco\'s +20% capacity while also providing 1 free Shield power pip.'
  },
  {
    id: 'barrett',
    name: 'Barrett',
    title: 'Constellation Veteran Explorer',
    location: 'The Lodge, New Atlantis',
    cost: 'Free (Story Companion)',
    skills: [
      { name: 'Starship Engineering', rank: 4, effect: '+20% Ship System Repair Speed' },
      { name: 'Particle Beam Weapon Systems', rank: 3, effect: '+15% Ship Particle Beam Weapon Damage & Recharge' },
      { name: 'Robotics', rank: 2, effect: '+20% Personal Damage vs Robots' }
    ],
    notes: 'Best officer for particle beam weapon loadouts and fast mid-combat ship hull/system repair.'
  },
  {
    id: 'sarah_morgan',
    name: 'Sarah Morgan',
    title: 'Chair of Constellation',
    location: 'The Lodge, New Atlantis',
    cost: 'Free (Story Companion)',
    skills: [
      { name: 'Astrodynamics', rank: 4, effect: '-30% Grav Jump Fuel Cost & +30% Jump Range' },
      { name: 'Leadership', rank: 2, effect: 'Does not consume an active ship crew slot (story/follower)' },
      { name: 'Lasers', rank: 3, effect: '+30% Personal Laser Damage' }
    ],
    notes: 'Reduces Helium-3 grav jump fuel consumption by 30% and extends single-jump distance.'
  },
  {
    id: 'andreja',
    name: 'Andreja',
    title: 'House Va\'ruun Operative',
    location: 'The Lodge, New Atlantis',
    cost: 'Free (Story Companion)',
    skills: [
      { name: 'Energy Weapon Systems', rank: 2, effect: '+10% Ship Energy Weapon Damage & Recharge' },
      { name: 'Particle Beams', rank: 3, effect: '+30% Personal Handheld Particle Beam Damage' },
      { name: 'Stealth', rank: 4, effect: 'Personal ground stealth proficiency' }
    ],
    notes: 'Boosts ship laser/energy turrets (+10%); note her Particle Beams rank is for handheld rifles, not ship turrets.'
  },
  {
    id: 'gideon_aker',
    name: 'Gideon Aker',
    title: 'Viewport Mercenary Weapons Officer',
    location: 'The Viewport, New Atlantis',
    cost: '12,000 Credits (Hireable)',
    skills: [
      { name: 'Ballistic Weapon Systems', rank: 2, effect: '+10% Ship Ballistic Weapon Damage' },
      { name: 'Missile Weapon Systems', rank: 2, effect: '+10% Ship Missile Weapon Damage' }
    ],
    notes: 'Dual-weapon officer supporting ships equipped with ballistic autocannons and missile pods.'
  },
  {
    id: 'marika_boros',
    name: 'Marika Boros',
    title: 'Security Specialist & Gunner',
    location: 'The Viewport, New Atlantis',
    cost: '13,500 Credits (Hireable)',
    skills: [
      { name: 'Ballistics', rank: 2, effect: '+20% Personal Ballistic Damage' },
      { name: 'Shotgun Certification', rank: 1, effect: '+10% Personal Shotgun Damage' },
      { name: 'Particle Beam Weapon Systems', rank: 1, effect: '+5% Ship Particle Beam Weapon Damage' }
    ],
    notes: 'Reliable ground combat follower who also contributes a Rank 1 ship Particle Beam turret buff if Barrett is unassigned.'
  },
  {
    id: 'andromeda_kepler',
    name: 'Andromeda Kepler',
    title: 'Former Philosopher & Reactor Specialist',
    location: 'The Broken Spear, Cydonia',
    cost: '13,500 Credits (Hireable)',
    skills: [
      { name: 'Outpost Engineering', rank: 2, effect: 'Outpost module crafting cost reduction' },
      { name: 'Piloting', rank: 1, effect: 'Rank 1 Piloting (overridden if Sam Coe is assigned)' },
      { name: 'Aneutronic Fusion', rank: 1, effect: '+1 Bonus Reactor Power Pip (does not stack with Vasco)' }
    ],
    notes: 'Alternative source of +1 Reactor Power if Vasco is not assigned; Aneutronic Fusion does not stack across two crew.'
  }
];

export const StarfieldCrewBuffCalculator: React.FC = () => {
  const [shipCommandRank, setShipCommandRank] = useState<number>(3); // Rank 0 to 4
  const [assignedCrewIds, setAssignedCrewIds] = useState<string[]>([
    'sam_coe', 'vasco', 'omari_hassan', 'barrett'
  ]);

  // Max crew allowed by Ship Command perk
  // Base = 3 crew. Rank 1 = 4, Rank 2 = 5, Rank 3 = 6, Rank 4 = 8 crew.
  const maxCrewCapacity = shipCommandRank === 0 ? 3 : shipCommandRank === 1 ? 4 : shipCommandRank === 2 ? 5 : shipCommandRank === 3 ? 6 : 8;

  const toggleCrew = (id: string) => {
    if (assignedCrewIds.includes(id)) {
      if (assignedCrewIds.length <= 1) return;
      setAssignedCrewIds(assignedCrewIds.filter(c => c !== id));
    } else {
      if (assignedCrewIds.length >= maxCrewCapacity) return;
      setAssignedCrewIds([...assignedCrewIds, id]);
    }
  };

  // Calculations: Crew Skills Stacking Rule: Highest rank applies for each unique skill (non-stacking across crew)
  const buffs = useMemo(() => {
    const has = (id: string) => assignedCrewIds.includes(id);

    // Reactor Power (Aneutronic Fusion Rank 1 = +1 pip, non-stacking between Vasco & Andromeda)
    const bonusReactorPower = (has('vasco') || has('andromeda_kepler')) ? 1 : 0;

    // Engine Free Power & Speed (Sam Coe Piloting 4 = +1 free engine pip & +30% top speed)
    const freeEnginePower = has('sam_coe') ? 1 : 0;
    const topSpeedBonusPercent = has('sam_coe') ? 30 : 0;

    // Shield Systems: Omari (Rank 3 = +20% + 1 Free Shield Pip) vs Vasco (Rank 2 = +20%). Highest rank wins!
    let shieldCapacityBonus = 0;
    let freeShieldPower = 0;
    if (has('omari_hassan')) {
      shieldCapacityBonus = 20;
      freeShieldPower = 1;
    } else if (has('vasco')) {
      shieldCapacityBonus = 20;
    }

    // Cargo Payloads: Sam Coe (Rank 2 = +10%)
    const cargoBonusPercent = has('sam_coe') ? 10 : 0;

    // Grav Jump Fuel: Sarah Morgan (Astrodynamics 4 = -30% fuel, +30% range)
    const gravFuelDiscount = has('sarah_morgan') ? 30 : 0;
    const jumpRangeBonus = has('sarah_morgan') ? 30 : 0;

    // Particle Beam Weapon Systems (Ship): Barrett (Rank 3 = +15%) vs Marika Boros (Rank 1 = +5%)
    let particleDamageBonus = 0;
    if (has('barrett')) {
      particleDamageBonus = 15;
    } else if (has('marika_boros')) {
      particleDamageBonus = 5;
    }

    // Energy Weapon Systems (Ship): Andreja (Rank 2 = +10%)
    const energyDamageBonus = has('andreja') ? 10 : 0;

    // Ballistics, Missiles & EM (Ship)
    const ballisticDamageBonus = has('gideon_aker') ? 10 : 0;
    const missileDamageBonus = has('gideon_aker') ? 10 : 0;
    const emDamageBonus = has('vasco') ? 5 : 0;

    // Starship Engineering (Repair Speed): Barrett (Rank 4 = +20%) vs Omari (Rank 1 = +5%)
    let repairRateBonus = 0;
    if (has('barrett')) {
      repairRateBonus = 20;
    } else if (has('omari_hassan')) {
      repairRateBonus = 5;
    }

    return {
      bonusReactorPower,
      freeEnginePower,
      freeShieldPower,
      topSpeedBonusPercent,
      shieldCapacityBonus,
      cargoBonusPercent,
      gravFuelDiscount,
      jumpRangeBonus,
      particleDamageBonus,
      energyDamageBonus,
      ballisticDamageBonus,
      missileDamageBonus,
      emDamageBonus,
      repairRateBonus
    };
  }, [assignedCrewIds]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold rounded-full uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Fleet Officer Roster
              </span>
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold rounded-full">
                Ship Command Rank {shipCommandRank}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif">
              Crew Assignment Buff Calculator
            </h2>
            <p className="text-slate-400 text-sm max-w-2xl mt-1">
              Assign up to 8 crew officers. Models non-stacking crew skill rules, bonus reactor power, free engine and shield pips, +20% shield capacity, and weapon system multipliers.
            </p>
          </div>

          {/* Crew Limit Badge */}
          <div className="flex items-center gap-4 bg-slate-950 border border-slate-800 p-4 rounded-xl shrink-0">
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Active Crew Capacity</div>
              <div className="text-3xl font-black text-cyan-400 flex items-baseline gap-1">
                {assignedCrewIds.length} <span className="text-sm font-normal text-slate-500">/ {maxCrewCapacity} Slots</span>
              </div>
              <div className="text-[11px] text-amber-400 font-medium">
                Ship Command Rank {shipCommandRank}
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center">
              <Users className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </div>

        {/* Ship Command Rank Selector */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-400">Player Ship Command Skill Rank (Social Tree):</span>
          <div className="flex flex-wrap gap-1.5">
            {[0, 1, 2, 3, 4].map(rank => (
              <button
                key={rank}
                onClick={() => setShipCommandRank(rank)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  shipCommandRank === rank
                    ? 'bg-cyan-500 text-slate-950 shadow'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Rank {rank} ({rank === 0 ? '3 Crew' : rank === 1 ? '4 Crew' : rank === 2 ? '5 Crew' : rank === 3 ? '6 Crew' : '8 Crew'})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Active Buffs Output */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-400" /> Active Ship Buff Summary
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Bonus Reactor</div>
                <div className="text-2xl font-black text-amber-400 mt-1">+{buffs.bonusReactorPower} Pwr</div>
                <div className="text-[10px] text-slate-500">Vasco / Andromeda</div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Free System Pips</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">
                  +{buffs.freeEnginePower + buffs.freeShieldPower} Pip{(buffs.freeEnginePower + buffs.freeShieldPower) === 1 ? '' : 's'}
                </div>
                <div className="text-[10px] text-slate-500">
                  {buffs.freeEnginePower} Eng / {buffs.freeShieldPower} Shd
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Shield Capacity</div>
                <div className="text-2xl font-black text-cyan-400 mt-1">+{buffs.shieldCapacityBonus}%</div>
                <div className="text-[10px] text-slate-500">Omari R3 / Vasco R2</div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Cargo Expansion</div>
                <div className="text-2xl font-black text-purple-400 mt-1">+{buffs.cargoBonusPercent}%</div>
                <div className="text-[10px] text-slate-500">Sam Coe Payloads 2</div>
              </div>
            </div>

            {/* Additional Performance Buffs */}
            <div className="space-y-2 text-xs">
              <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                <span className="text-slate-300">Max Top Speed Boost:</span>
                <span className="font-bold text-emerald-400">+{buffs.topSpeedBonusPercent}%</span>
              </div>

              <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                <span className="text-slate-300">Grav Jump Fuel / Range:</span>
                <span className="font-bold text-amber-400">-{buffs.gravFuelDiscount}% Fuel / +{buffs.jumpRangeBonus}% LY</span>
              </div>

              <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                <span className="text-slate-300">Particle Beam Ship DMG:</span>
                <span className="font-bold text-cyan-400">+{buffs.particleDamageBonus}%</span>
              </div>

              <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                <span className="text-slate-300">Energy / Ballistic / Missile / EM:</span>
                <span className="font-bold text-slate-200">
                  +{buffs.energyDamageBonus}% / +{buffs.ballisticDamageBonus}% / +{buffs.missileDamageBonus}% / +{buffs.emDamageBonus}%
                </span>
              </div>

              <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                <span className="text-slate-300">Ship System Repair Speed:</span>
                <span className="font-bold text-purple-400">+{buffs.repairRateBonus}%</span>
              </div>
            </div>

            {/* Crew Stacking Note */}
            <div className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-xl text-[11px] text-slate-300 leading-relaxed flex gap-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-400">Stacking Rule:</strong> Duplicate crew skills do not stack with each other (only the highest rank applies, e.g. Omari&apos;s Shield Systems 3 overrides Vasco&apos;s Rank 2, and Vasco/Andromeda Aneutronic Fusion stays +1), but crew ranks stack with the player&apos;s personal skills.
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Crew Selection Cards */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" /> Click to Assign or Dismiss Officers
            </h3>
            <span className="text-xs text-slate-400">
              {assignedCrewIds.length} / {maxCrewCapacity} Assigned
            </span>
          </div>

          <div className="space-y-2.5">
            {CREW_ROSTER.map((crew) => {
              const isAssigned = assignedCrewIds.includes(crew.id);
              const isLimitReached = assignedCrewIds.length >= maxCrewCapacity;

              return (
                <div
                  key={crew.id}
                  onClick={() => toggleCrew(crew.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isAssigned
                      ? 'bg-cyan-950/30 border-cyan-500/50 shadow-sm'
                      : isLimitReached
                      ? 'bg-slate-900 border-slate-800 opacity-60'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-white font-serif">{crew.name}</span>
                        <span className="text-[10px] text-slate-400">• {crew.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">{crew.location} ({crew.cost})</div>
                    </div>

                    <div className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 flex items-center gap-1.5 ${
                      isAssigned
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-950 border border-slate-800 text-slate-400'
                    }`}>
                      {isAssigned ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      {isAssigned ? 'ASSIGNED' : 'ASSIGN'}
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {crew.skills.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-slate-950 border border-slate-800 text-slate-300">
                        <strong className="text-cyan-400">{s.name} {s.rank}:</strong> {s.effect}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
export default StarfieldCrewBuffCalculator;
