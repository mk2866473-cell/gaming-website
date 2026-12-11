/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Filter,
  Info,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Users,
  X,
} from 'lucide-react';
import {
  DOTA2_HEROES,
  DotaAttribute,
  DotaHero,
  DotaRole,
  calculateCounterPicks,
} from '../../data/dota2HeroesData';

const ATTRIBUTE_COLORS: Record<DotaAttribute, { bg: string; border: string; text: string; label: string }> = {
  strength: { bg: 'bg-rose-950/40', border: 'border-rose-600/50', text: 'text-rose-400', label: 'STR' },
  agility: { bg: 'bg-emerald-950/40', border: 'border-emerald-600/50', text: 'text-emerald-400', label: 'AGI' },
  intelligence: { bg: 'bg-sky-950/40', border: 'border-sky-600/50', text: 'text-sky-400', label: 'INT' },
  universal: { bg: 'bg-purple-950/40', border: 'border-purple-600/50', text: 'text-purple-400', label: 'UNI' },
};

const DRAFT_PRESETS = [
  {
    name: 'Illusion Swarm',
    desc: 'Phantom Lancer + Chaos Knight + Broodmother',
    heroes: ['phantom-lancer', 'chaos-knight', 'broodmother'],
  },
  {
    name: 'High Mobility',
    desc: 'Storm Spirit + Phantom Assassin + Weaver',
    heroes: ['storm-spirit', 'phantom-assassin', 'weaver'],
  },
  {
    name: 'Heavy Sustain & Regen',
    desc: 'Huskar + Morphling + Necrophos + Bristleback',
    heroes: ['huskar', 'morphling', 'necrophos', 'bristleback'],
  },
  {
    name: 'Glass Cannons',
    desc: 'Sniper + Drow Ranger + Zeus',
    heroes: ['sniper', 'drow-ranger', 'zeus'],
  },
  {
    name: 'Teamfight Initiators',
    desc: 'Enigma + Axe + Faceless Void',
    heroes: ['enigma', 'axe', 'faceless-void'],
  },
];

export default function Dota2HeroCounterPicker() {
  const [selectedEnemyIds, setSelectedEnemyIds] = useState<string[]>([
    'phantom-assassin',
    'bristleback',
  ]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [attrFilter, setAttrFilter] = useState<'all' | DotaAttribute>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | DotaRole>('all');
  const [suggestionRoleFilter, setSuggestionRoleFilter] = useState<'all' | DotaRole>('all');

  // Add / remove enemy hero
  const toggleEnemyHero = (heroId: string) => {
    if (selectedEnemyIds.includes(heroId)) {
      setSelectedEnemyIds(selectedEnemyIds.filter((id) => id !== heroId));
    } else {
      if (selectedEnemyIds.length >= 5) return;
      setSelectedEnemyIds([...selectedEnemyIds, heroId]);
    }
  };

  const removeEnemyHero = (heroId: string) => {
    setSelectedEnemyIds(selectedEnemyIds.filter((id) => id !== heroId));
  };

  const clearSelection = () => {
    setSelectedEnemyIds([]);
  };

  // Filter hero grid
  const filteredHeroes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOTA2_HEROES.filter((h) => {
      const matchSearch =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.roles.some((r) => r.toLowerCase().includes(q)) ||
        h.attr.toLowerCase().includes(q);
      const matchAttr = attrFilter === 'all' || h.attr === attrFilter;
      const matchRole = roleFilter === 'all' || h.roles.includes(roleFilter);
      return matchSearch && matchAttr && matchRole;
    });
  }, [searchQuery, attrFilter, roleFilter]);

  // Selected enemy hero objects
  const selectedEnemyObjects = useMemo(() => {
    return selectedEnemyIds
      .map((id) => DOTA2_HEROES.find((h) => h.id === id))
      .filter((h): h is DotaHero => !!h);
  }, [selectedEnemyIds]);

  // Calculate counter suggestions
  const rawCounterPicks = useMemo(() => {
    return calculateCounterPicks(selectedEnemyIds);
  }, [selectedEnemyIds]);

  // Filtered counter suggestions by role
  const counterPicks = useMemo(() => {
    if (suggestionRoleFilter === 'all') return rawCounterPicks;
    return rawCounterPicks.filter((res) => res.hero.roles.includes(suggestionRoleFilter));
  }, [rawCounterPicks, suggestionRoleFilter]);

  return (
    <div className="space-y-8">
      {/* Top Banner Context Card */}
      <div className="bg-[#0b101d] border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                Dota 2 Hero Counter Picker &amp; Draft Advisor
              </h2>
              <p className="text-xs text-slate-400">
                Pick up to 5 enemy heroes to calculate mathematical counter advantages, breakdown reasons, and avoid counter-synergies.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearSelection}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Draft ({selectedEnemyIds.length}/5)
          </button>
        </div>
      </div>

      {/* SECTION 1: Selected Enemy Lineup (5 Slots) */}
      <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Enemy Team Lineup ({selectedEnemyIds.length}/5)
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            {selectedEnemyIds.length === 0
              ? 'Select enemy heroes from the grid below to view counter picks'
              : selectedEnemyIds.length === 5
              ? 'Enemy team complete — view optimal counter compositions below'
              : `Select ${5 - selectedEnemyIds.length} more enemy ${5 - selectedEnemyIds.length === 1 ? 'hero' : 'heroes'} or browse counters`}
          </span>
        </div>

        {/* 5 Hero Slots Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[0, 1, 2, 3, 4].map((slotIdx) => {
            const hero = selectedEnemyObjects[slotIdx];
            if (hero) {
              const colors = ATTRIBUTE_COLORS[hero.attr];
              return (
                <div
                  key={hero.id}
                  className={`relative p-3.5 rounded-xl border ${colors.border} ${colors.bg} flex flex-col justify-between group transition-all`}
                >
                  <button
                    type="button"
                    onClick={() => removeEnemyHero(hero.id)}
                    aria-label={`Remove ${hero.name}`}
                    className="absolute top-2 right-2 p-1 rounded-md bg-slate-900/80 hover:bg-rose-900/80 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="space-y-1 pr-6">
                    <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${colors.text}`}>
                      {colors.label} · {hero.attackType}
                    </span>
                    <h4 className="text-sm font-bold text-white leading-tight">
                      {hero.name}
                    </h4>
                  </div>

                  <div className="text-[10px] text-slate-400 font-medium mt-2 pt-2 border-t border-slate-800/60">
                    {hero.roles.slice(0, 2).join(' · ')}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={`empty-${slotIdx}`}
                className="p-3.5 rounded-xl border border-dashed border-slate-800 bg-[#0b101d]/60 flex flex-col items-center justify-center min-h-[96px] text-center text-slate-500"
              >
                <Users className="w-5 h-5 mb-1.5 opacity-40 text-slate-500" />
                <span className="text-xs font-semibold text-slate-500">Slot {slotIdx + 1}</span>
                <span className="text-[10px] text-slate-600">Click hero below</span>
              </div>
            );
          })}
        </div>

        {/* Quick Sample Enemy Lineups */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Quick Presets:
          </span>
          {DRAFT_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setSelectedEnemyIds(preset.heroes)}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0b101d] hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 font-medium transition-all cursor-pointer"
              title={preset.desc}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 2: Hero Picker Roster Grid with Search & Filters */}
      <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Search &amp; Pick Enemy Heroes ({filteredHeroes.length})
            </h3>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hero name..."
              className="w-full bg-[#0b101d] border border-slate-700 text-white rounded-xl pl-9 pr-3 py-1.5 text-xs placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Attribute & Role Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          {/* Attributes */}
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-[11px] text-slate-400 font-semibold mr-1">Attr:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'strength', label: 'Strength' },
              { id: 'agility', label: 'Agility' },
              { id: 'intelligence', label: 'Intelligence' },
              { id: 'universal', label: 'Universal' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAttrFilter(tab.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  attrFilter === tab.id
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Roles */}
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-[11px] text-slate-400 font-semibold mr-1">Role:</span>
            {['all', 'Carry', 'Mid', 'Offlane', 'Support'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  roleFilter === role
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {role === 'all' ? 'All Roles' : role}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 max-h-[360px] overflow-y-auto pr-1">
          {filteredHeroes.map((hero) => {
            const isSelected = selectedEnemyIds.includes(hero.id);
            const colors = ATTRIBUTE_COLORS[hero.attr];
            return (
              <button
                key={hero.id}
                type="button"
                onClick={() => toggleEnemyHero(hero.id)}
                disabled={!isSelected && selectedEnemyIds.length >= 5}
                className={`p-2.5 rounded-xl border text-left transition-all relative cursor-pointer ${
                  isSelected
                    ? 'bg-rose-500/20 border-rose-400 text-white shadow-sm ring-1 ring-rose-400/30'
                    : selectedEnemyIds.length >= 5
                    ? 'bg-[#0b101d]/40 border-slate-900 text-slate-600 cursor-not-allowed opacity-50'
                    : 'bg-[#0b101d] border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] font-mono font-bold uppercase ${colors.text}`}>
                    {colors.label}
                  </span>
                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-rose-500 text-black flex items-center justify-center font-bold text-[10px]">
                      ✓
                    </span>
                  )}
                </div>
                <div className="text-xs font-bold truncate mt-1 text-slate-200">
                  {hero.name}
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  {hero.roles[0]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: Calculated Best Counter Picks */}
      <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              <span>Recommended Counter Picks</span>
              {counterPicks.length > 0 && (
                <span className="text-xs font-mono font-normal text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
                  {counterPicks.length} options found
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Ranked by aggregate counter advantage points, specific spell interactions, and minimal cross-matchup vulnerabilities.
            </p>
          </div>

          {/* Filter Counter Suggestions by Role */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-400 font-semibold mr-1">Filter Role:</span>
            {['all', 'Carry', 'Mid', 'Offlane', 'Support'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSuggestionRoleFilter(r as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  suggestionRoleFilter === r
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {r === 'all' ? 'All Roles' : r}
              </button>
            ))}
          </div>
        </div>

        {/* Counter Results List */}
        {selectedEnemyIds.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-2xl bg-[#0b101d] border border-slate-800 space-y-3">
            <ShieldAlert className="w-10 h-10 text-slate-600 mx-auto" />
            <h4 className="text-sm font-bold text-slate-300">No Enemy Heroes Selected Yet</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Select 1 to 5 enemy heroes from the grid above or click one of the quick draft presets to calculate tailored counter picks.
            </p>
          </div>
        ) : counterPicks.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-2xl bg-[#0b101d] border border-slate-800 space-y-2">
            <p className="text-sm font-semibold text-slate-300">
              No matching {suggestionRoleFilter} heroes counter the selected lineup.
            </p>
            <p className="text-xs text-slate-500">
              Try switching the role filter to &ldquo;All Roles&rdquo; to view recommended counters.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {counterPicks.slice(0, 10).map((pick, rankIdx) => {
              const hero = pick.hero;
              const colors = ATTRIBUTE_COLORS[hero.attr];
              const maxPossible = Math.max(12, selectedEnemyIds.length * 4);
              const progressPct = Math.min(100, Math.round((pick.totalScore / maxPossible) * 100));

              return (
                <div
                  key={hero.id}
                  className="bg-[#0b101d] border border-slate-800 hover:border-slate-700/80 rounded-2xl p-4 sm:p-5 transition-all space-y-3.5"
                >
                  {/* Hero Header & Score Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-bold text-xs text-emerald-400 shrink-0">
                        #{rankIdx + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-bold text-white">
                            {hero.name}
                          </h4>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${colors.bg} ${colors.border} ${colors.text} font-bold`}>
                            {colors.label} · {hero.attackType}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 font-medium">
                          Roles: {hero.roles.join(', ')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-mono text-slate-400 block">
                          Advantage Score
                        </span>
                        <span className="text-lg font-black font-mono text-emerald-400">
                          +{pick.totalScore} pts
                        </span>
                      </div>
                      <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden hidden sm:block">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${Math.max(15, progressPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Why Pick This Hero (Counter Reasons) */}
                  <div className="space-y-2">
                    <span className="text-[11px] uppercase font-mono tracking-wider text-slate-400 font-bold block">
                      Tactical Counter Breakdown ({pick.reasons.length} {pick.reasons.length === 1 ? 'matchup' : 'matchups'})
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {pick.reasons.map((r, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-[#0f1422] border border-slate-800/80 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              vs {r.enemyName}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                                r.strength === 'hard'
                                  ? 'bg-rose-950/60 text-rose-300 border border-rose-800/40'
                                  : r.strength === 'strong'
                                  ? 'bg-amber-950/60 text-amber-300 border border-amber-800/40'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {r.strength} counter
                            </span>
                          </div>
                          <p className="text-slate-400 leading-relaxed text-[11px]">
                            {r.reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Countered By Drawbacks Warning (if any selected enemy counters this pick) */}
                  {pick.drawbacks.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-800/30 text-xs text-amber-300 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Watch Out (Cross-Vulnerability):</span>
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-amber-200/80 text-[11px]">
                        {pick.drawbacks.map((d, dIdx) => (
                          <li key={dIdx}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Drafting Pro Tips Card */}
      <div className="bg-[#0b101d] border border-slate-800 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-cyan-400" />
          Dota 2 Counter-Picking Principles
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-400">
          <div className="p-3 rounded-xl bg-[#0f1422] border border-slate-800/60 space-y-1">
            <strong className="text-white block font-semibold">1. Mechanics Beat Stats</strong>
            Break disables passives (Viper vs Bristleback/Spectre), and continuous damage burns Refraction (Venomancer/Jakiro vs TA).
          </div>
          <div className="p-3 rounded-xl bg-[#0f1422] border border-slate-800/60 space-y-1">
            <strong className="text-white block font-semibold">2. Respect BKB Piercing</strong>
            Look for spells like Berserker&apos;s Call, Fiend&apos;s Grip, Static Link, or Doom that pierce Black King Bar when enemy cores buy early immunity.
          </div>
          <div className="p-3 rounded-xl bg-[#0f1422] border border-slate-800/60 space-y-1">
            <strong className="text-white block font-semibold">3. Check Dispel Type</strong>
            Strong dispels (Abaddon, Legion) purge stuns and hexes; normal dispels only purge slows and basic silences.
          </div>
        </div>
      </div>
    </div>
  );
}
