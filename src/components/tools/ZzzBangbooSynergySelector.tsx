/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Copy, Check, Info, CheckCircle2, XCircle
} from 'lucide-react';

type AgentSpecialty = 'Attack' | 'Stun' | 'Anomaly' | 'Support' | 'Defense';

interface BangbooDef {
  id: string;
  name: string;
  rank: 'S' | 'A';
  synergyCondition: string;
  requiredFaction?: string;
  requiredAttribute?: string;
  requiredSpecialty?: AgentSpecialty;
  requiredCount: number;
  attribute: string;
  activeSkill: string;
  passiveBonus: string;
  chainAttackNote: string;
}

interface AgentProfile {
  id: string;
  name: string;
  faction: string;
  attribute: string;
  specialty: AgentSpecialty;
}

const AGENTS: AgentProfile[] = [
  { id: 'ellen', name: 'Ellen Joe', faction: 'Victoria Housekeeping', attribute: 'Ice', specialty: 'Attack' },
  { id: 'lycaon', name: 'Von Lycaon', faction: 'Victoria Housekeeping', attribute: 'Ice', specialty: 'Stun' },
  { id: 'rina', name: 'Alexandrina (Rina)', faction: 'Victoria Housekeeping', attribute: 'Electric', specialty: 'Support' },
  { id: 'corin', name: 'Corin Wickes', faction: 'Victoria Housekeeping', attribute: 'Physical', specialty: 'Attack' },
  { id: 'miyabi', name: 'Hoshimi Miyabi', faction: 'Section 6', attribute: 'Ice', specialty: 'Anomaly' },
  { id: 'yanagi', name: 'Tsukishiro Yanagi', faction: 'Section 6', attribute: 'Electric', specialty: 'Anomaly' },
  { id: 'harumasa', name: 'Asaba Harumasa', faction: 'Section 6', attribute: 'Electric', specialty: 'Attack' },
  { id: 'soukaku', name: 'Soukaku', faction: 'Section 6', attribute: 'Ice', specialty: 'Support' },
  { id: 'zhu_yuan', name: 'Zhu Yuan', faction: 'Criminal Investigation', attribute: 'Ether', specialty: 'Attack' },
  { id: 'qingyi', name: 'Qingyi', faction: 'Criminal Investigation', attribute: 'Electric', specialty: 'Stun' },
  { id: 'seth', name: 'Seth Lowell', faction: 'Criminal Investigation', attribute: 'Electric', specialty: 'Defense' },
  { id: 'jane', name: 'Jane Doe', faction: 'Criminal Investigation', attribute: 'Physical', specialty: 'Anomaly' },
  { id: 'burnice', name: 'Burnice White', faction: 'Sons of Calydon', attribute: 'Fire', specialty: 'Anomaly' },
  { id: 'caesar', name: 'Caesar King', faction: 'Sons of Calydon', attribute: 'Physical', specialty: 'Defense' },
  { id: 'lighter', name: 'Lighter', faction: 'Sons of Calydon', attribute: 'Fire', specialty: 'Stun' },
  { id: 'lucy', name: 'Luciana (Lucy)', faction: 'Sons of Calydon', attribute: 'Fire', specialty: 'Support' },
  { id: 'piper', name: 'Piper Wheel', faction: 'Sons of Calydon', attribute: 'Physical', specialty: 'Anomaly' },
  { id: 'astra', name: 'Astra Yao', faction: 'Stars of Lyra', attribute: 'Ether', specialty: 'Support' },
  { id: 'evelyn', name: 'Evelyn Chevalier', faction: 'Stars of Lyra', attribute: 'Fire', specialty: 'Attack' },
  { id: 'soldier11', name: 'Soldier 11', faction: 'Obol Squad', attribute: 'Fire', specialty: 'Attack' },
  { id: 'koleda', name: 'Koleda Belobog', faction: 'Belobog Heavy Industries', attribute: 'Fire', specialty: 'Stun' },
  { id: 'ben', name: 'Ben Bigger', faction: 'Belobog Heavy Industries', attribute: 'Fire', specialty: 'Defense' },
  { id: 'grace', name: 'Grace Howard', faction: 'Belobog Heavy Industries', attribute: 'Electric', specialty: 'Anomaly' },
  { id: 'anton', name: 'Anton Ivanov', faction: 'Belobog Heavy Industries', attribute: 'Electric', specialty: 'Attack' },
  { id: 'anby', name: 'Anby Demara', faction: 'Cunning Hares', attribute: 'Electric', specialty: 'Stun' },
  { id: 'billy', name: 'Billy Kid', faction: 'Cunning Hares', attribute: 'Physical', specialty: 'Attack' },
  { id: 'nicole', name: 'Nicole Demara', faction: 'Cunning Hares', attribute: 'Ether', specialty: 'Support' },
  { id: 'nekomata', name: 'Nekomata', faction: 'Cunning Hares', attribute: 'Physical', specialty: 'Attack' },
];

const BANGBOOS: BangbooDef[] = [
  {
    id: 'resonaboo',
    name: 'Resonaboo',
    rank: 'S',
    attribute: 'Ether',
    synergyCondition: 'Requires 2+ Ether Agents in squad',
    requiredAttribute: 'Ether',
    requiredCount: 2,
    activeSkill: 'Throws an Ether energy black hole that pulls enemies in and deals sustained Ether DMG + Ether Anomaly Buildup.',
    passiveBonus: 'When squad has 2+ Ether Agents: Bangboo Chain Attack inflicts +100% Ether Anomaly Buildup.',
    chainAttackNote: 'AoE Ether Black Hole detonation (Ether Anomaly Buildup).'
  },
  {
    id: 'sharkboo',
    name: 'Sharkboo',
    rank: 'S',
    attribute: 'Ice',
    synergyCondition: 'Requires 2+ Ice Agents in squad',
    requiredAttribute: 'Ice',
    requiredCount: 2,
    activeSkill: 'Places a tracking shark landmine on the field that chases enemies and explodes for Ice DMG.',
    passiveBonus: 'When squad has 2+ Ice Agents: Bangboo Chain Attack inflicts +100% Ice Anomaly Buildup.',
    chainAttackNote: 'Subterranean shark bite AoE (Ice DMG + Anomaly Buildup).'
  },
  {
    id: 'rocketboo',
    name: 'Rocketboo',
    rank: 'S',
    attribute: 'Fire',
    synergyCondition: 'Requires 2+ Fire Agents in squad',
    requiredAttribute: 'Fire',
    requiredCount: 2,
    activeSkill: 'Fires a high-explosive homing rocket that detonates for Fire DMG and Fire Anomaly Buildup.',
    passiveBonus: 'When squad has 2+ Fire Agents: Bangboo Chain Attack inflicts +100% Fire Anomaly Buildup.',
    chainAttackNote: 'Guided rocket barrage (Fire DMG + Anomaly Buildup).'
  },
  {
    id: 'plugboo',
    name: 'Plugboo',
    rank: 'S',
    attribute: 'Electric',
    synergyCondition: 'Requires 2+ Electric Agents in squad',
    requiredAttribute: 'Electric',
    requiredCount: 2,
    activeSkill: 'Launches an electromagnet shockwave dealing Electric DMG and accumulating Electric Anomaly Buildup.',
    passiveBonus: 'When squad has 2+ Electric Agents: Bangboo Chain Attack inflicts +100% Electric Anomaly Buildup.',
    chainAttackNote: 'High-voltage shock blast (Electric DMG + Anomaly Buildup).'
  },
  {
    id: 'officer_cui',
    name: 'Officer Cui',
    rank: 'S',
    attribute: 'Physical',
    synergyCondition: 'Requires 2+ Criminal Investigation Agents',
    requiredFaction: 'Criminal Investigation',
    requiredCount: 2,
    activeSkill: 'Pounces forward with a two-phase tearing and biting attack, dealing Physical DMG.',
    passiveBonus: 'When squad has 2+ Criminal Investigation Agents: Active Skill has a 50% chance to trigger an extra biting hit (up to 3 consecutive triggers); Bangboo Chain Attack DMG +35%.',
    chainAttackNote: 'Continuous biting combo dealing Physical DMG.'
  },
  {
    id: 'butler',
    name: 'Butler',
    rank: 'S',
    attribute: 'Physical',
    synergyCondition: 'Requires 2+ Victoria Housekeeping Agents',
    requiredFaction: 'Victoria Housekeeping',
    requiredCount: 2,
    activeSkill: 'Serves afternoon tea snacks to the on-field Agent, generating Energy for them.',
    passiveBonus: 'When squad has 2+ Victoria Housekeeping Agents: Active Skill generates +20% additional Energy.',
    chainAttackNote: 'Rapid frying-pan melee strike dealing Physical DMG.'
  },
  {
    id: 'safety',
    name: 'Safety',
    rank: 'S',
    attribute: 'Physical',
    synergyCondition: 'Requires 2+ Belobog Heavy Industries Agents',
    requiredFaction: 'Belobog Heavy Industries',
    requiredCount: 2,
    activeSkill: 'Enters driving mode and charges into enemies with a drill attack dealing Physical DMG.',
    passiveBonus: 'When squad has 2+ Belobog Heavy Industries Agents: Bangboo Chain Attack DMG +20% (an extra +20% if target is Burned or Shocked).',
    chainAttackNote: 'Multi-hit demolition drill attack dealing Physical DMG.'
  },
  {
    id: 'agent_gulliver',
    name: 'Agent Gulliver',
    rank: 'S',
    attribute: 'Electric',
    synergyCondition: 'Requires 2+ Section 6 Agents',
    requiredFaction: 'Section 6',
    requiredCount: 2,
    activeSkill: 'Fires 3 piercing electric shots dealing Electric DMG and Electric Anomaly Buildup.',
    passiveBonus: 'When squad has 2+ Section 6 Agents: Active & Chain DMG rises vs Shocked targets, and hitting targets under non-Electric Anomalies boosts Electric Anomaly Buildup.',
    chainAttackNote: 'High-impact piercing electric shot (Electric Anomaly Buildup).'
  },
  {
    id: 'red_moccus',
    name: 'Red Moccus',
    rank: 'S',
    attribute: 'Physical',
    synergyCondition: 'Requires 2+ Sons of Calydon Agents',
    requiredFaction: 'Sons of Calydon',
    requiredCount: 2,
    activeSkill: 'Rides a motorized chopper into enemies to deal AoE Physical DMG (reduces cooldown when defeating a target).',
    passiveBonus: 'When squad has 2+ Sons of Calydon Agents: Active Skill DMG +25%; cooldown reduced when triggering on single/boss targets.',
    chainAttackNote: 'Turbocharged bike crash dealing AoE Physical DMG.'
  },
  {
    id: 'amillion',
    name: 'Amillion',
    rank: 'S',
    attribute: 'Physical',
    synergyCondition: 'Requires 2+ Cunning Hares Agents',
    requiredFaction: 'Cunning Hares',
    requiredCount: 2,
    activeSkill: 'Fires a Gatling machine gun dealing Physical DMG to targets ahead.',
    passiveBonus: 'When squad has 2+ Cunning Hares Agents: Bangboo Chain Attack DMG +45% (further increased when hitting fewer targets).',
    chainAttackNote: 'Heavy machine-gun salvo dealing Physical DMG.'
  },
  {
    id: 'snap',
    name: 'Snap',
    rank: 'S',
    attribute: 'Physical',
    synergyCondition: 'Requires 2+ Stars of Lyra Agents',
    requiredFaction: 'Stars of Lyra',
    requiredCount: 2,
    activeSkill: 'Takes snapshots on the field that heal the on-field Agent or grant an Agent DMG buff.',
    passiveBonus: 'When squad has 2+ Stars of Lyra Agents: Increases the DMG buff granted by snapshots and enhances HP recovery.',
    chainAttackNote: 'Flash-camera burst dealing Physical DMG.'
  },
  {
    id: 'avocaboo',
    name: 'Avocaboo',
    rank: 'A',
    attribute: 'Healing Utility',
    synergyCondition: 'Requires at least 1 Support Agent in squad',
    requiredSpecialty: 'Support',
    requiredCount: 1,
    activeSkill: 'Shoots juice bullets at the active Agent (max 15 triggers per combat); missed shots stay on the ground to heal on pickup.',
    passiveBonus: 'When squad has 1+ Support Agent: Active Skill heals +20% more HP and gains +3 additional charges.',
    chainAttackNote: 'No Chain Attack skill (pure healing Active Skill Bangboo).'
  },
  {
    id: 'penguinboo',
    name: 'Penguinboo',
    rank: 'A',
    attribute: 'Ice',
    synergyCondition: 'Requires 2+ Ice Agents in squad',
    requiredAttribute: 'Ice',
    requiredCount: 2,
    activeSkill: 'Slides forward at high speed, tackling enemies for Ice DMG and Ice Anomaly Buildup.',
    passiveBonus: 'When squad has 2+ Ice Agents: Bangboo Chain Attack Ice Anomaly Buildup increased by +60%.',
    chainAttackNote: 'Spinning ice-slide strike dealing Ice DMG.'
  },
  {
    id: 'cryboo',
    name: 'Cryboo',
    rank: 'A',
    attribute: 'Fire',
    synergyCondition: 'Requires 2+ Fire Agents in squad',
    requiredAttribute: 'Fire',
    requiredCount: 2,
    activeSkill: 'Throws a Fire bomb forward that explodes in an AoE for Fire DMG and Burn buildup.',
    passiveBonus: 'When squad has 2+ Fire Agents: Bangboo Chain Attack Fire Anomaly Buildup increased by +60%.',
    chainAttackNote: 'Explosive fireball dealing AoE Fire DMG.'
  },
  {
    id: 'electroboo',
    name: 'Electroboo',
    rank: 'A',
    attribute: 'Electric',
    synergyCondition: 'Requires 2+ Electric Agents in squad',
    requiredAttribute: 'Electric',
    requiredCount: 2,
    activeSkill: 'Drops an electric trap that detonates when touched, dealing Electric DMG and Shock buildup.',
    passiveBonus: 'When squad has 2+ Electric Agents: Bangboo Chain Attack Electric Anomaly Buildup increased by +60%.',
    chainAttackNote: 'Electric burst dealing AoE Electric DMG.'
  },
  {
    id: 'devilboo',
    name: 'Devilboo',
    rank: 'A',
    attribute: 'Ether',
    synergyCondition: 'Requires 2+ Ether Agents in squad',
    requiredAttribute: 'Ether',
    requiredCount: 2,
    activeSkill: 'Shoots piercing Ether bolts that deal Ether DMG and Corruption buildup.',
    passiveBonus: 'When squad has 2+ Ether Agents: Bangboo Chain Attack Ether Anomaly Buildup increased by +60%.',
    chainAttackNote: 'Ether projectile barrage dealing Ether DMG.'
  },
];

export default function ZzzBangbooSynergySelector() {
  const [slot1Agent, setSlot1Agent] = useState<string>('ellen');
  const [slot2Agent, setSlot2Agent] = useState<string>('lycaon');
  const [slot3Agent, setSlot3Agent] = useState<string>('soukaku');
  const [selectedBangbooId, setSelectedBangbooId] = useState<string>('sharkboo');
  const [copied, setCopied] = useState<boolean>(false);

  const squad = useMemo(() => {
    return [
      AGENTS.find(a => a.id === slot1Agent) || AGENTS[0],
      AGENTS.find(a => a.id === slot2Agent) || AGENTS[1],
      AGENTS.find(a => a.id === slot3Agent) || AGENTS[2]
    ];
  }, [slot1Agent, slot2Agent, slot3Agent]);

  const bangboo = useMemo(() => {
    return BANGBOOS.find(b => b.id === selectedBangbooId) || BANGBOOS[0];
  }, [selectedBangbooId]);

  const synergyCheck = useMemo(() => {
    const factionCounts: Record<string, number> = {};
    const attributeCounts: Record<string, number> = {};
    const specialtyCounts: Record<string, number> = {};

    squad.forEach(agent => {
      factionCounts[agent.faction] = (factionCounts[agent.faction] || 0) + 1;
      attributeCounts[agent.attribute] = (attributeCounts[agent.attribute] || 0) + 1;
      specialtyCounts[agent.specialty] = (specialtyCounts[agent.specialty] || 0) + 1;
    });

    let matchedCount = 0;
    let requirementLabel = '';

    if (bangboo.requiredFaction) {
      matchedCount = factionCounts[bangboo.requiredFaction] || 0;
      requirementLabel = `${bangboo.requiredFaction} Agents`;
    } else if (bangboo.requiredAttribute) {
      matchedCount = attributeCounts[bangboo.requiredAttribute] || 0;
      requirementLabel = `${bangboo.requiredAttribute} Agents`;
    } else if (bangboo.requiredSpecialty) {
      matchedCount = specialtyCounts[bangboo.requiredSpecialty] || 0;
      requirementLabel = `${bangboo.requiredSpecialty} Agents`;
    }

    const isSynergyActive = matchedCount >= bangboo.requiredCount;

    return {
      isSynergyActive,
      matchedCount,
      requiredCount: bangboo.requiredCount,
      requirementLabel,
      factionCounts,
      attributeCounts,
      specialtyCounts
    };
  }, [squad, bangboo]);

  const handleCopy = () => {
    const text = `ZZZ Bangboo Synergy Build:
Squad: ${squad.map(a => `${a.name} (${a.faction} · ${a.attribute} ${a.specialty})`).join(' + ')}
Selected Bangboo: ${bangboo.name} (${bangboo.rank}-Rank · ${bangboo.attribute})
Additional Ability: ${synergyCheck.isSynergyActive ? 'ACTIVE' : 'INACTIVE'} (${synergyCheck.matchedCount}/${synergyCheck.requiredCount} ${synergyCheck.requirementLabel})
Effect: ${bangboo.passiveBonus}
Active Skill: ${bangboo.activeSkill}`;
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
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800">
              BANGBOO ADDITIONAL ABILITY CHECKER
            </span>
            <span className="text-xs text-slate-400">Free Boopon Gacha Support</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Bangboo Synergy Selector
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Verify exact squad Faction, Attribute, or Specialty requirements to unlock your Bangboo&apos;s Additional Ability.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Squad Synergy'}
        </button>
      </div>

      {/* 3 Squad Agent Selectors */}
      <div className="space-y-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">3-Member Squad Lineup</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Agent 1 (Slot 1)', val: slot1Agent, set: setSlot1Agent },
            { label: 'Agent 2 (Slot 2)', val: slot2Agent, set: setSlot2Agent },
            { label: 'Agent 3 (Slot 3)', val: slot3Agent, set: setSlot3Agent }
          ].map((slot, idx) => (
            <div key={idx} className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-amber-400">{slot.label}</span>
              <select
                value={slot.val}
                onChange={(e) => slot.set(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white font-bold"
              >
                {AGENTS.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.faction} · {a.attribute} · {a.specialty})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Bangboo Picker Cards */}
      <div className="space-y-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Select Bangboo ({BANGBOOS.length} Verified S-Rank &amp; A-Rank Options)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {BANGBOOS.map(b => (
            <button
              key={b.id}
              onClick={() => setSelectedBangbooId(b.id)}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedBangbooId === b.id
                  ? 'bg-amber-950/80 border-amber-500 shadow-md ring-1 ring-amber-500'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-white truncate">{b.name}</span>
                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                  b.rank === 'S' ? 'bg-amber-500/20 text-amber-300' : 'bg-purple-500/20 text-purple-300'
                }`}>
                  {b.rank}-Rank
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1 truncate">{b.synergyCondition}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Synergy Result Card */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Status Badge */}
        <div className="flex flex-col items-center justify-center p-4 bg-slate-900/60 rounded-xl border border-slate-800 text-center">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Additional Ability</span>
          <div className="my-2 flex items-center gap-2">
            {synergyCheck.isSynergyActive ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            ) : (
              <XCircle className="w-8 h-8 text-rose-400" />
            )}
            <span className={`text-2xl font-black ${
              synergyCheck.isSynergyActive ? 'text-emerald-300' : 'text-rose-300'
            }`}>
              {synergyCheck.isSynergyActive ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
          <span className="text-xs text-slate-300 font-bold">
            {synergyCheck.matchedCount} / {synergyCheck.requiredCount} {synergyCheck.requirementLabel}
          </span>
        </div>

        {/* Skill Details */}
        <div className="space-y-2 md:col-span-2 text-xs">
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <span className="font-bold text-amber-300 block mb-1">Trigger Requirement:</span>
            <p className="text-slate-300">{bangboo.synergyCondition}</p>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <span className="font-bold text-cyan-300 block mb-1">Additional Ability (Passive):</span>
            <p className={`leading-relaxed ${synergyCheck.isSynergyActive ? 'text-emerald-300' : 'text-slate-500 line-through'}`}>
              {bangboo.passiveBonus}
            </p>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="font-bold text-slate-300 block mb-0.5">Active Skill:</span>
              <p className="text-slate-400 leading-relaxed">{bangboo.activeSkill}</p>
            </div>
            <div>
              <span className="font-bold text-slate-300 block mb-0.5">Chain Attack:</span>
              <p className="text-slate-400 leading-relaxed">{bangboo.chainAttackNote}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Note: Exact Bangboo Active Skill and Chain Attack multipliers scale with Bangboo Level (1–60) and Core Refinement (1★–5★). Elemental S-Rank Bangboos (Sharkboo, Rocketboo, Plugboo, Resonaboo) require matching Attribute Agents—faction counts do not substitute unless specified (such as Butler or Safety).
        </p>
      </div>
    </div>
  );
}
