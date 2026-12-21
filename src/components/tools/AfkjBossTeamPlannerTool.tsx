/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Swords, Zap, Award, Target, Info } from 'lucide-react';

interface BossInfo {
  id: string;
  name: string;
  type: 'Dream Realm' | 'Primal Lord';
  damageProfile: string;
  bestArtifact: string;
  recommendedComps: {
    name: string;
    tier: string;
    heroes: string[];
    strategy: string;
    note: string;
  }[];
}

const BOSS_DATABASE: BossInfo[] = [
  {
    id: 'necrodrakon',
    name: 'Necrodrakon',
    type: 'Dream Realm',
    damageProfile: 'True Damage / Boss Shred',
    bestArtifact: 'Starshard / Tidesurge Spell',
    recommendedComps: [
      {
        name: 'Endless Phraesto Twins Carry',
        tier: 'Endless Meta',
        heroes: ['Phraesto', 'Elijah & Lailah', 'Smokey & Meerky', 'Senea / Marilee', 'Reinier / Sonja'],
        strategy: 'Phraesto clone anchors frontline while Elijah & Lailah accelerate energy and haste so carries stack True Damage through breath phases.',
        note: 'Swap Marilee or Odie in if Senea is unbuilt',
      },
      {
        name: 'F2P Accessible Dream Comp',
        tier: 'Standard Meta',
        heroes: ['Thoran', 'Kruger', 'Odie', 'Marilee', 'Smokey & Meerky'],
        strategy: 'Kruger shreds boss armor while Smokey & Meerky sustains through global dragon breath windows.',
        note: 'Prioritize Mythic+ +10 EX on Odie/Marilee',
      },
    ],
  },
  {
    id: 'snow_stomper',
    name: 'Snow Stomper',
    type: 'Dream Realm',
    damageProfile: 'Sustained Single-Target + Cleanse/Shield',
    bestArtifact: 'Starshard Spell',
    recommendedComps: [
      {
        name: 'Twins + Lily May Endless Core',
        tier: 'Endless Meta',
        heroes: ['Phraesto', 'Elijah & Lailah', 'Lily May', 'Smokey & Meerky', 'Koko / Mikola'],
        strategy: 'Lily May denies boss silence/storm interrupts while Twins + Smokey scale attack speed across the full timer.',
        note: 'Koko or Mikola prevents backline freeze wipes',
      },
      {
        name: 'Odie True Damage Standard',
        tier: 'Accessible Meta',
        heroes: ['Thoran', 'Koko', 'Odie', 'Marilee', 'Smokey & Meerky'],
        strategy: 'Koko damage reduction mitigates Blizzard ticks while Smokey keeps Odie and Marilee inside his aroma ring.',
        note: 'Strong before Cele/Hypo investments',
      },
    ],
  },
  {
    id: 'king_croaker',
    name: 'King Croaker',
    type: 'Dream Realm',
    damageProfile: 'Burst Bubble Break / Anti-Swallow',
    bestArtifact: 'Tidesurge / Starshard Spell',
    recommendedComps: [
      {
        name: 'Senea / Lily May Burst Endless',
        tier: 'Endless Meta',
        heroes: ['Phraesto', 'Elijah & Lailah', 'Lily May', 'Senea / Odie', 'Reinier'],
        strategy: 'High-frequency attacks shatter King Croaker’s water bubble before instant-KO swallow triggers; Phraesto clone baits frontline lock.',
        note: 'Reinier links highest-ATK carry',
      },
      {
        name: 'Marilee & Odie Execute Comp',
        tier: 'Standard Meta',
        heroes: ['Korin', 'Smokey & Meerky', 'Koko', 'Odie', 'Marilee'],
        strategy: 'Korin shields absorb splash bursts while Odie + Marilee melt the bubble shield.',
        note: 'Reliable non-Cele/Hypo option',
      },
    ],
  },
  {
    id: 'crystal_beetle',
    name: 'Crystal Beetle',
    type: 'Dream Realm',
    damageProfile: 'Multi-Hit Armor Crack / Summon Burst',
    bestArtifact: 'Starshard / Evocation Spell',
    recommendedComps: [
      {
        name: 'Phraesto & Twins Multi-Hit Shred',
        tier: 'Endless Meta',
        heroes: ['Phraesto', 'Elijah & Lailah', 'Lily May', 'Marilee', 'Sonja / Reinier'],
        strategy: 'Fast attack cadence breaks crystal carapace stacks quickly so hypercarries push full Endless damage.',
        note: 'Sonja boosts ally ATK & survival',
      },
    ],
  },
  {
    id: 'skyclops',
    name: 'Skyclops',
    type: 'Dream Realm',
    damageProfile: 'Laser Soak + AoE Summon Bait',
    bestArtifact: 'Crescent / Starshard Spell',
    recommendedComps: [
      {
        name: 'Phraesto Clone + Twins Endless',
        tier: 'Endless Meta',
        heroes: ['Phraesto', 'Elijah & Lailah', 'Odie', 'Smokey & Meerky', 'Mikola / Reinier'],
        strategy: 'Phraesto and his illusion absorb frontal laser beams away from ranged DPS while Twins accelerate ultimates.',
        note: 'Use Mikola for ATK buffing if Reinier swaps awkwardly',
      },
      {
        name: 'Summoner Meatshield Budget',
        tier: 'Standard Meta',
        heroes: ['Florabelle', 'Cecia', 'Smokey & Meerky', 'Koko', 'Odie'],
        strategy: 'Summoned spirits bait Skyclops beam targeting away from core backline carries.',
        note: 'Great early/mid-game budget option',
      },
    ],
  },
  {
    id: 'orson_primal',
    name: 'Orson / Seasonal Primal Lord',
    type: 'Primal Lord',
    damageProfile: 'Armor Shred + High Sustained DPS',
    bestArtifact: 'Seasonal / Starshard Spell',
    recommendedComps: [
      {
        name: 'Endless Primal Meta Core',
        tier: 'Primal Leaderboard',
        heroes: ['Phraesto', 'Elijah & Lailah', 'Kruger / Sonja', 'Lily May / Senea', 'Smokey & Meerky'],
        strategy: 'Pair Phraesto + Twins + Smokey core with Kruger physical shred and your highest-ascension single-target carry.',
        note: 'Adapt carry slot to active Season 8 magic/physical buff',
      },
    ],
  },
];

export default function AfkjBossTeamPlannerTool() {
  const [selectedBossId, setSelectedBossId] = useState<string>('necrodrakon');
  const [userResonanceLevel, setUserResonanceLevel] = useState<number>(240);
  const [hasKeyExWeapons, setHasKeyExWeapons] = useState<boolean>(true);

  const activeBoss = useMemo(() => {
    return BOSS_DATABASE.find((b) => b.id === selectedBossId) || BOSS_DATABASE[0];
  }, [selectedBossId]);

  const benchmarkProjection = useMemo(() => {
    const baseIndex = userResonanceLevel * 1.6;
    const exMultiplier = hasKeyExWeapons ? 1.45 : 1.0;
    const score = Math.round(baseIndex * exMultiplier);

    return {
      benchmarkIndex: score,
      bracketGuide:
        score >= 380
          ? 'Endless / Top Leaderboard Bracket'
          : score >= 240
          ? 'Hell / Master Bracket'
          : 'Early-Mid Server Bracket',
    };
  }, [userResonanceLevel, hasKeyExWeapons]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 via-purple-900/20 to-zinc-900 border border-purple-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Dream Realm &amp; Primal Lord Meta Reference
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Swords className="w-6 h-6 text-purple-400" />
              AFK Journey Daily Boss Team Planner
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Select a Dream Realm or Primal Lord boss to review current 2026 Endless meta cores, accessible alternatives, and artifact pairings.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right shrink-0">
            <div>
              <div className="text-xs text-zinc-400">Est. Progression Tier</div>
              <div className="text-sm font-bold text-amber-400">
                {benchmarkProjection.bracketGuide}
              </div>
              <div className="text-[10px] text-zinc-500">
                Resonance &amp; EX Heuristic ({benchmarkProjection.benchmarkIndex} idx)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Honest Meta Note */}
      <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Meta &amp; Damage Note:</strong> Exact Dream Realm damage numbers depend on active Seasonal Magic Charms, seasonal faction talents, Boss Endless HP scaling, and EX Weapon tiers (+10/+15). Check your district&apos;s Top 10 replays on reset day for minor seasonal artifact swaps.
        </p>
      </div>

      {/* Boss Selector Grid */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-purple-400" />
          1. Select Daily Target Boss
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BOSS_DATABASE.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedBossId(b.id)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                selectedBossId === b.id
                  ? 'bg-purple-950/40 border-purple-500/60 text-white shadow-lg shadow-purple-950/20'
                  : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              <div className="text-xs font-semibold text-purple-300 mb-0.5">{b.type}</div>
              <div className="text-sm font-bold text-white line-clamp-1">{b.name}</div>
              <div className="text-[11px] text-zinc-400 mt-1">
                Focus: <span className="text-amber-300 font-medium">{b.damageProfile}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Active Boss Analysis & Lineups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recommended Comps */}
        <div className="lg:col-span-2 bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-400" />
              Meta Comps for {activeBoss.name}
            </h3>
            <span className="text-xs px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Artifact: {activeBoss.bestArtifact}
            </span>
          </div>

          <div className="space-y-4">
            {activeBoss.recommendedComps.map((comp, idx) => (
              <div key={idx} className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-purple-300">{comp.name}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-500/20 text-purple-200 border border-purple-500/30">
                    {comp.tier}
                  </span>
                </div>

                {/* Hero Slot Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  {comp.heroes.map((hero, hIdx) => (
                    <div
                      key={hIdx}
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm"
                    >
                      <span className="w-2 h-2 rounded-full bg-purple-400" />
                      <span>{hero}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-zinc-300 border-t border-zinc-900 pt-2">
                  <strong className="text-purple-400">Tactical Strategy:</strong> {comp.strategy}
                </p>
                <p className="text-[11px] text-zinc-400">
                  <strong className="text-amber-300">Note:</strong> {comp.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Resonance & Hero Modifiers */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-400" />
              Account Investment Check
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400 flex justify-between mb-1">
                  <span>Base / Resonance Level:</span>
                  <span className="font-mono text-amber-300 font-bold">Lv {userResonanceLevel}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="300"
                  value={userResonanceLevel}
                  onChange={(e) => setUserResonanceLevel(parseInt(e.target.value, 10))}
                  className="w-full accent-purple-500"
                />
              </div>

              <label className="flex items-center justify-between bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 cursor-pointer gap-2">
                <span className="text-xs text-zinc-200">
                  Core Supports/Carries at Mythic+ (+10 EX or higher)?
                </span>
                <input
                  type="checkbox"
                  checked={hasKeyExWeapons}
                  onChange={(e) => setHasKeyExWeapons(e.target.checked)}
                  className="w-4 h-4 accent-purple-500 shrink-0"
                />
              </label>
            </div>
          </div>

          <div className="p-3 bg-purple-950/30 border border-purple-500/30 rounded-lg text-xs text-zinc-300 space-y-1">
            <div className="font-bold text-purple-300 uppercase tracking-wider text-[10px]">
              Faction Synergy Rule
            </div>
            <p>
              Faction buffs scale by your own deployed team (+10% for 3 same, +14% for 3+2, +18% for 4, +22% for 5). Each Celestial/Hypogean acts as a wildcard toward your largest faction and adds +1% ATK/HP.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
