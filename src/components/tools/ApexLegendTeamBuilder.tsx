/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Users, CheckCircle2, AlertTriangle, Shuffle, Shield, Zap, Radar } from 'lucide-react';

type LegendClass = 'Assault' | 'Skirmisher' | 'Recon' | 'Support' | 'Controller';

interface ApexLegendSpec {
  id: string;
  name: string;
  legendClass: LegendClass;
  roleTag: string;
  mobility: number;
  control: number;
  info: number;
  sustain: number;
  rotation: number;
  hasTeamRotateUlt?: boolean;
  summary: string;
}

const LEGENDS: ApexLegendSpec[] = [
  // Assault
  { id: 'bangalore', name: 'Bangalore', legendClass: 'Assault', roleTag: 'Smoke / Entry', mobility: 75, control: 55, info: 25, sustain: 55, rotation: 60, summary: 'Double Time entry speed + smoke reset & Rolling Thunder zoning' },
  { id: 'fuse', name: 'Fuse', legendClass: 'Assault', roleTag: 'Breach / Poke', mobility: 30, control: 75, info: 35, sustain: 25, rotation: 25, summary: 'Knuckle Cluster cover pressure & Motherlode ring trap' },
  { id: 'ash', name: 'Ash', legendClass: 'Assault', roleTag: 'TP / Anchor Break', mobility: 70, control: 60, info: 65, sustain: 25, rotation: 75, hasTeamRotateUlt: true, summary: 'Arc Snare tether + one-way Phase Tear squad push' },
  { id: 'maggie', name: 'Mad Maggie', legendClass: 'Assault', roleTag: 'Shotgun Breacher', mobility: 75, control: 55, info: 45, sustain: 25, rotation: 50, summary: 'Riot Drill clears fortified cover + Wrecking Ball speed pad' },
  { id: 'ballistic', name: 'Ballistic', legendClass: 'Assault', roleTag: 'Duel Enabler', mobility: 55, control: 35, info: 25, sustain: 40, rotation: 40, summary: 'Tempest team reload speed & sling upgraded weapon push' },

  // Skirmisher
  { id: 'horizon', name: 'Horizon', legendClass: 'Skirmisher', roleTag: 'Height / Ult Wipes', mobility: 95, control: 65, info: 30, sustain: 35, rotation: 70, summary: 'Gravity Lift vertical height take + Black Hole nade wipe' },
  { id: 'pathfinder', name: 'Pathfinder', legendClass: 'Skirmisher', roleTag: 'Grapple / Zipline', mobility: 95, control: 30, info: 55, sustain: 30, rotation: 95, hasTeamRotateUlt: true, summary: 'Grapple fragger + Zipline cross-zone squad macro' },
  { id: 'wraith', name: 'Wraith', legendClass: 'Skirmisher', roleTag: 'Phase / Portal', mobility: 85, control: 35, info: 40, sustain: 50, rotation: 90, hasTeamRotateUlt: true, summary: 'Invulnerable scout + Dimensional Rift safe endgame rotate' },
  { id: 'octane', name: 'Octane', legendClass: 'Skirmisher', roleTag: 'Stim / Jump Pad', mobility: 95, control: 20, info: 20, sustain: 35, rotation: 80, hasTeamRotateUlt: true, summary: 'Fast third-party entry + Launch Pad gap close' },
  { id: 'valkyrie', name: 'Valkyrie', legendClass: 'Skirmisher', roleTag: 'Skyward Macro', mobility: 85, control: 45, info: 70, sustain: 30, rotation: 100, hasTeamRotateUlt: true, summary: 'Jetpack off-angles + Skyward Dive full map redeploy' },
  { id: 'revenant', name: 'Revenant', legendClass: 'Skirmisher', roleTag: 'Dive Fragger', mobility: 90, control: 35, info: 45, sustain: 65, rotation: 45, summary: 'Shadow Pounce dive + 75 HP Forged Shadows duel shield' },
  { id: 'alter', name: 'Alter', legendClass: 'Skirmisher', roleTag: 'Wall Breach / Recall', mobility: 80, control: 45, info: 40, sustain: 70, rotation: 85, hasTeamRotateUlt: true, summary: 'Void Passage building breach + Void Nexus knocked squad recall' },

  // Recon
  { id: 'bloodhound', name: 'Bloodhound', legendClass: 'Recon', roleTag: 'Scan / Tracker', mobility: 65, control: 30, info: 95, sustain: 30, rotation: 40, summary: 'Sonar pulse wallhacks + Beast of the Hunt smoke/fight sight' },
  { id: 'crypto', name: 'Crypto', legendClass: 'Recon', roleTag: 'Drone / EMP', mobility: 25, control: 65, info: 100, sustain: 45, rotation: 35, summary: 'Instant Beacon scan, safe banner grab & 50-shield Drone EMP' },
  { id: 'seer', name: 'Seer', legendClass: 'Recon', roleTag: 'Cancel / Micro Scan', mobility: 45, control: 55, info: 95, sustain: 30, rotation: 35, summary: 'Heartbeat sensor + Exhibit ultimate zone wallhack' },
  { id: 'vantage', name: 'Vantage', legendClass: 'Recon', roleTag: 'Long-Range Pick', mobility: 70, control: 40, info: 80, sustain: 25, rotation: 45, summary: 'Echo jump mobility + Sniper’s Mark 15% team damage amp' },
  { id: 'sparrow', name: 'Sparrow', legendClass: 'Recon', roleTag: 'Remote Scan / Trap', mobility: 65, control: 65, info: 95, sustain: 30, rotation: 50, summary: 'Double Jump agility + Tracker Dart remote Beacon scan & Stinger Bolt' },

  // Support
  { id: 'newcastle', name: 'Newcastle', legendClass: 'Support', roleTag: 'Mobile Cover / Rez', mobility: 50, control: 85, info: 25, sustain: 95, rotation: 45, summary: 'Mobile Shield + Shielded Drag Revive + Castle Wall fort' },
  { id: 'lifeline', name: 'Lifeline', legendClass: 'Support', roleTag: 'Hands-Free Reset', mobility: 45, control: 55, info: 25, sustain: 100, rotation: 35, summary: 'Combat Glide + D.O.C. Follow Heal + 360° D.O.C. Halo Shield dome' },
  { id: 'conduit', name: 'Conduit', legendClass: 'Support', roleTag: 'Shield Surge / Zoning', mobility: 60, control: 75, info: 25, sustain: 95, rotation: 40, summary: 'Radiant Transfer mid-fight temp shields + Energy Barricade' },
  { id: 'loba', name: 'Loba', legendClass: 'Support', roleTag: 'Black Market Loot', mobility: 75, control: 30, info: 40, sustain: 75, rotation: 50, summary: 'Burglar’s Bracelet flank + unlimited endgame ammo/shields' },
  { id: 'gibraltar', name: 'Gibraltar', legendClass: 'Support', roleTag: 'Dome Reset / Fortified', mobility: 25, control: 80, info: 25, sustain: 90, rotation: 35, summary: '360° Dome of Protection + Defensive Bombardment endgame zone' },
  { id: 'mirage', name: 'Mirage', legendClass: 'Support', roleTag: 'Cloak Rez / Bamboozle', mobility: 50, control: 35, info: 50, sustain: 80, rotation: 35, summary: 'Invisible revive & team healing decoy chaos' },

  // Controller
  { id: 'wattson', name: 'Wattson', legendClass: 'Controller', roleTag: 'Pylon / Anti-Nade', mobility: 25, control: 100, info: 35, sustain: 85, rotation: 30, summary: 'Interception Pylon eats all grenades/ults + shield regen' },
  { id: 'catalyst', name: 'Catalyst', legendClass: 'Controller', roleTag: 'Dark Veil / Door Reinforce', mobility: 35, control: 100, info: 35, sustain: 60, rotation: 75, summary: 'Reinforced doors + Dark Veil vision wall for safe crosses' },
  { id: 'caustic', name: 'Caustic', legendClass: 'Controller', roleTag: 'Gas Lockdown / Fortified', mobility: 25, control: 95, info: 55, sustain: 50, rotation: 30, summary: 'Nox Gas building lock + endgame gas grenade flush' },
  { id: 'rampart', name: 'Rampart', legendClass: 'Controller', roleTag: 'Amped Cover / Sheila', mobility: 30, control: 90, info: 25, sustain: 55, rotation: 30, summary: '+20% Amped bullet boost + Sheila minigun door shredder' },
];

const CLASS_STYLE: Record<LegendClass, string> = {
  Assault: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  Skirmisher: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  Recon: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  Support: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Controller: 'border-purple-500/40 bg-purple-500/15 text-purple-300',
};

const PRESET_COMPS: { label: string; ids: [string, string, string] }[] = [
  { label: 'Ranked Meta Reset', ids: ['bangalore', 'newcastle', 'catalyst'] },
  { label: 'Aggro Edge Dive', ids: ['horizon', 'bloodhound', 'conduit'] },
  { label: 'Macro Zone Hold', ids: ['valkyrie', 'wattson', 'loba'] },
  { label: 'EMP Breach Trio', ids: ['crypto', 'pathfinder', 'fuse'] },
];

export default function ApexLegendTeamBuilder() {
  const [squadIds, setSquadIds] = useState<[string, string, string]>(['bangalore', 'newcastle', 'bloodhound']);
  const [activeSlot, setActiveSlot] = useState<0 | 1 | 2>(0);
  const [classFilter, setClassFilter] = useState<'All' | LegendClass>('All');

  const squad = useMemo(
    () => squadIds.map((id) => LEGENDS.find((l) => l.id === id) ?? LEGENDS[0]) as [ApexLegendSpec, ApexLegendSpec, ApexLegendSpec],
    [squadIds]
  );

  const assignLegend = (legendId: string) => {
    const existingIndex = squadIds.indexOf(legendId);
    const next: [string, string, string] = [...squadIds] as [string, string, string];
    if (existingIndex !== -1 && existingIndex !== activeSlot) {
      // swap slots so no duplicate legend
      next[existingIndex] = squadIds[activeSlot];
    }
    next[activeSlot] = legendId;
    setSquadIds(next);
  };

  const randomizeSquad = () => {
    const shuffled = [...LEGENDS].sort(() => Math.random() - 0.5);
    setSquadIds([shuffled[0].id, shuffled[1].id, shuffled[2].id]);
  };

  const analysis = useMemo(() => {
    const classesPresent = new Set(squad.map((l) => l.legendClass));
    const hasSupport = classesPresent.has('Support');
    const hasController = classesPresent.has('Controller');
    const hasRecon = classesPresent.has('Recon');
    const hasAssault = classesPresent.has('Assault');
    const hasSkirmisher = classesPresent.has('Skirmisher');
    const hasRotateUlt = squad.some((l) => l.hasTeamRotateUlt || l.id === 'catalyst' || l.id === 'horizon');

    // Pillar coverage uses max + average blend so specialists count properly
    const pillar = (key: 'mobility' | 'control' | 'info' | 'sustain' | 'rotation') => {
      const vals = squad.map((l) => l[key]).sort((a, b) => b - a);
      return Math.min(100, Math.round(vals[0] * 0.65 + vals[1] * 0.25 + vals[2] * 0.1));
    };

    const scores = {
      mobility: pillar('mobility'),
      control: pillar('control'),
      info: pillar('info'),
      sustain: pillar('sustain'),
      rotation: pillar('rotation'),
    };

    const avgScore = Math.round(
      (scores.mobility + scores.control + scores.info + scores.sustain + scores.rotation) / 5
    );
    const diversityBonus = classesPresent.size === 3 ? 6 : classesPresent.size === 2 ? 2 : -8;
    const totalScore = Math.max(0, Math.min(100, avgScore + diversityBonus));
    const grade = totalScore >= 82 ? 'S' : totalScore >= 72 ? 'A' : totalScore >= 60 ? 'B' : 'C';

    const synergies: string[] = [];
    const warnings: string[] = [];
    const ids = new Set(squadIds);

    if (ids.has('bangalore') && (ids.has('bloodhound') || ids.has('seer') || ids.has('crypto') || ids.has('sparrow'))) {
      synergies.push('Smoke & Scan Combo: Bangalore smoke blocks enemy lines while Recon scans grant free beams.');
    }
    if ((ids.has('horizon') || ids.has('ash')) && (ids.has('fuse') || ids.has('caustic') || ids.has('maggie'))) {
      synergies.push('Wipe Combo: Gravity Lift / Black Hole or Arc Snare traps squads cleanly inside ability AoE.');
    }
    if ((ids.has('newcastle') || ids.has('gibraltar') || ids.has('lifeline')) && (ids.has('wattson') || ids.has('catalyst'))) {
      synergies.push('Fortress Reset: Support revive cover paired with Controller bunker denial makes holds nearly unpushable.');
    }
    if (ids.has('crypto') && (ids.has('pathfinder') || ids.has('octane') || ids.has('ash') || ids.has('revenant'))) {
      synergies.push('EMP Entry: Instant 50-shield crack followed immediately by mobility team teleport/jump.');
    }
    if (classesPresent.size === 3) {
      synergies.push('3 Distinct Classes: Zero overlap in class passives maximizes Ranked utility across the map.');
    }

    if (!hasSupport) {
      warnings.push('No Support Legend: Squad loses replicator Banner Crafting and Blue Supply Bin extra meds.');
    }
    if (!hasController && !hasRecon) {
      warnings.push('No Macro Intel: Missing both Ring Console (Controller) and Survey Beacon (Recon) scanning.');
    }
    if (!hasRotateUlt && scores.rotation < 65) {
      warnings.push('Limited Open-Field Rotation: Watch early zone pulls—few safe team crossing tools.');
    }
    if (classesPresent.size === 1) {
      warnings.push('Monoclass Composition: Picking 3 legends of the same class forfeits multi-class Ranked perks.');
    }

    return {
      scores,
      totalScore,
      grade,
      hasSupport,
      hasController,
      hasRecon,
      hasAssault,
      hasSkirmisher,
      synergies,
      warnings,
    };
  }, [squad, squadIds]);

  const filteredLegends = useMemo(
    () => LEGENDS.filter((l) => classFilter === 'All' || l.legendClass === classFilter),
    [classFilter]
  );

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Presets & Randomize */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {PRESET_COMPS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setSquadIds(p.ids)}
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-rose-500 hover:text-white transition"
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={randomizeSquad}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:border-rose-500 transition"
        >
          <Shuffle className="w-3.5 h-3.5 text-rose-400" /> Random Trio
        </button>
      </div>

      {/* 3 Active Squad Slots */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {squad.map((leg, idx) => {
          const isSlotActive = activeSlot === idx;
          return (
            <button
              key={`slot-${idx}`}
              type="button"
              onClick={() => setActiveSlot(idx as 0 | 1 | 2)}
              className={`rounded-2xl border p-4 text-left transition ${
                isSlotActive
                  ? 'border-rose-500 bg-gradient-to-br from-rose-950/50 to-zinc-950 ring-1 ring-rose-500/40'
                  : 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Slot {idx + 1} {isSlotActive ? '· Editing' : '· Click to Swap'}
                </span>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${CLASS_STYLE[leg.legendClass]}`}>
                  {leg.legendClass}
                </span>
              </div>
              <div className="text-xl font-extrabold text-white mt-1.5">{leg.name}</div>
              <div className="text-xs font-semibold text-rose-300 mt-0.5">{leg.roleTag}</div>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{leg.summary}</p>
            </button>
          );
        })}
      </div>

      {/* Synergy Score & Coverage Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Grade + Class Perks */}
        <div className="lg:col-span-5 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-rose-400" /> Squad Synergy Grade
              </div>
              <div className="text-3xl font-extrabold font-mono text-white mt-1">
                Tier {analysis.grade} <span className="text-base text-zinc-400">({analysis.totalScore}/100)</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl border border-rose-500/40 bg-rose-500/15 flex items-center justify-center text-2xl font-black text-rose-300">
              {analysis.grade}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-zinc-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Ranked Map Perks Unlocked
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: 'Banner Crafting (Support)', ok: analysis.hasSupport },
                { label: 'Ring Console (Controller)', ok: analysis.hasController },
                { label: 'Survey Scan (Recon)', ok: analysis.hasRecon },
                { label: 'Red Bins (Assault)', ok: analysis.hasAssault },
              ].map((perk) => (
                <div
                  key={perk.label}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 ${
                    perk.ok
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-950/60 text-zinc-500'
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${perk.ok ? 'text-emerald-400' : 'text-zinc-600'}`} />
                  <span>{perk.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: 5 Role Pillars + Synergies / Warnings */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Radar className="w-3.5 h-3.5 text-sky-400" /> Squad Role Coverage
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Entry & Vertical Mobility', val: analysis.scores.mobility },
              { label: 'Team Rotation / Macro', val: analysis.scores.rotation },
              { label: 'Reset / Revive Sustain', val: analysis.scores.sustain },
              { label: 'Building / Zone Control', val: analysis.scores.control },
              { label: 'Intel / Enemy Recon', val: analysis.scores.info },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300 font-medium">{bar.label}</span>
                  <span className="font-mono font-bold text-white">{bar.val}%</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${bar.val >= 75 ? 'bg-emerald-500' : bar.val >= 50 ? 'bg-amber-400' : 'bg-rose-500'}`}
                    style={{ width: `${bar.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-zinc-800 text-xs">
            {analysis.synergies.map((s) => (
              <div key={s} className="flex items-start gap-2 text-emerald-300">
                <Zap className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{s}</span>
              </div>
            ))}
            {analysis.warnings.map((w) => (
              <div key={w} className="flex items-start gap-2 text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Roster Picker */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-rose-400" />
            Click a Legend to Assign to Slot {activeSlot + 1}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Assault', 'Skirmisher', 'Recon', 'Support', 'Controller'] as const).map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassFilter(cls)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                  classFilter === cls
                    ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-white'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
          {filteredLegends.map((leg) => {
            const slotIdx = squadIds.indexOf(leg.id);
            const inSquad = slotIdx !== -1;
            return (
              <button
                key={leg.id}
                type="button"
                onClick={() => assignLegend(leg.id)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  inSquad
                    ? 'border-rose-500/70 bg-rose-500/15'
                    : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-white truncate">{leg.name}</span>
                  {inSquad && (
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200">
                      S{slotIdx + 1}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5 truncate">{leg.legendClass} · {leg.roleTag}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
