/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Coins,
  Plus,
  RotateCcw,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { DOTA2_HEROES, DotaAttribute, DotaHero } from '../../data/dota2HeroesData';
import {
  BuildTimelineEntry,
  DOTA2_ITEMS,
  DotaBuildPhase,
  DotaItem,
  DotaItemCategory,
  calculateHeroBuildStats,
} from '../../data/dota2ItemsData';

interface BuildPreset {
  id: string;
  label: string;
  heroId: string;
  level: number;
  targetGpm: number;
  items: { itemId: string; phase: DotaBuildPhase; includedInStats: boolean }[];
}

const BUILD_PRESETS: BuildPreset[] = [
  {
    id: 'carry-jugg',
    label: 'Carry Farming & Crits (Juggernaut)',
    heroId: 'juggernaut',
    level: 20,
    targetGpm: 620,
    items: [
      { itemId: 'quelling-blade', phase: 'Early Game', includedInStats: false },
      { itemId: 'magic-wand', phase: 'Early Game', includedInStats: false },
      { itemId: 'power-treads', phase: 'Early Game', includedInStats: true },
      { itemId: 'battle-fury', phase: 'Early Game', includedInStats: true },
      { itemId: 'manta-style', phase: 'Mid Game', includedInStats: true },
      { itemId: 'black-king-bar', phase: 'Mid Game', includedInStats: true },
      { itemId: 'butterfly', phase: 'Late Game', includedInStats: true },
      { itemId: 'satanic', phase: 'Late Game', includedInStats: true },
    ],
  },
  {
    id: 'mid-storm',
    label: 'Mid Tempo Burst (Storm Spirit)',
    heroId: 'storm-spirit',
    level: 19,
    targetGpm: 560,
    items: [
      { itemId: 'null-talisman', phase: 'Early Game', includedInStats: false },
      { itemId: 'power-treads', phase: 'Early Game', includedInStats: true },
      { itemId: 'witch-blade', phase: 'Early Game', includedInStats: true },
      { itemId: 'orchid-malevolence', phase: 'Mid Game', includedInStats: true },
      { itemId: 'black-king-bar', phase: 'Mid Game', includedInStats: true },
      { itemId: 'aghanims-scepter', phase: 'Late Game', includedInStats: true },
      { itemId: 'scythe-of-vyse', phase: 'Late Game', includedInStats: true },
    ],
  },
  {
    id: 'offlane-axe',
    label: 'Offlane Initiator (Axe)',
    heroId: 'axe',
    level: 18,
    targetGpm: 490,
    items: [
      { itemId: 'bracer', phase: 'Early Game', includedInStats: false },
      { itemId: 'phase-boots', phase: 'Early Game', includedInStats: true },
      { itemId: 'blink-dagger', phase: 'Early Game', includedInStats: true },
      { itemId: 'blade-mail', phase: 'Mid Game', includedInStats: true },
      { itemId: 'black-king-bar', phase: 'Mid Game', includedInStats: true },
      { itemId: 'aghanims-shard', phase: 'Mid Game', includedInStats: true },
      { itemId: 'shivas-guard', phase: 'Late Game', includedInStats: true },
    ],
  },
  {
    id: 'support-cm',
    label: 'Hard Support Utility (Crystal Maiden)',
    heroId: 'crystal-maiden',
    level: 15,
    targetGpm: 340,
    items: [
      { itemId: 'magic-wand', phase: 'Early Game', includedInStats: true },
      { itemId: 'tranquil-boots', phase: 'Early Game', includedInStats: true },
      { itemId: 'glimmer-cape', phase: 'Early Game', includedInStats: true },
      { itemId: 'force-staff', phase: 'Mid Game', includedInStats: true },
      { itemId: 'aghanims-shard', phase: 'Mid Game', includedInStats: true },
      { itemId: 'black-king-bar', phase: 'Late Game', includedInStats: true },
    ],
  },
];

const ATTR_STYLES: Record<DotaAttribute, { label: string; text: string }> = {
  strength: { label: 'Strength', text: 'text-rose-400' },
  agility: { label: 'Agility', text: 'text-emerald-400' },
  intelligence: { label: 'Intelligence', text: 'text-sky-400' },
  universal: { label: 'Universal', text: 'text-purple-400' },
};

const PHASE_OPTIONS: DotaBuildPhase[] = ['Early Game', 'Mid Game', 'Late Game'];

function buildEntriesFromPreset(preset: BuildPreset): BuildTimelineEntry[] {
  return preset.items
    .map((p, idx) => {
      const item = DOTA2_ITEMS.find((i) => i.id === p.itemId);
      if (!item) return null;
      return {
        uid: `${item.id}-${idx}-${Date.now()}`,
        item,
        phase: p.phase,
        includedInStats: p.includedInStats,
      };
    })
    .filter((x): x is BuildTimelineEntry => x !== null);
}

function formatMatchMinute(cumulativeGold: number, gpm: number): string {
  // Hero starts with 600 starting gold; net timing from cumulative spend at average GPM
  const netGoldRequired = Math.max(0, cumulativeGold - 600);
  const totalMinutes = netGoldRequired / Math.max(200, gpm);
  const mins = Math.floor(totalMinutes);
  const secs = Math.floor((totalMinutes - mins) * 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function Dota2ItemBuildPlanner() {
  const [selectedHeroId, setSelectedHeroId] = useState<string>(BUILD_PRESETS[0].heroId);
  const [heroLevel, setHeroLevel] = useState<number>(BUILD_PRESETS[0].level);
  const [targetGpm, setTargetGpm] = useState<number>(BUILD_PRESETS[0].targetGpm);
  const [timeline, setTimeline] = useState<BuildTimelineEntry[]>(() =>
    buildEntriesFromPreset(BUILD_PRESETS[0])
  );

  const [itemSearch, setItemSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | DotaItemCategory>('All');
  const [heroSearch, setHeroSearch] = useState<string>('');
  const [showHeroPicker, setShowHeroPicker] = useState<boolean>(false);

  const selectedHero: DotaHero = useMemo(() => {
    return DOTA2_HEROES.find((h) => h.id === selectedHeroId) || DOTA2_HEROES[0];
  }, [selectedHeroId]);

  const filteredHeroes = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    if (!q) return DOTA2_HEROES;
    return DOTA2_HEROES.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.roles.some((r) => r.toLowerCase().includes(q)) ||
        h.attr.toLowerCase().includes(q)
    );
  }, [heroSearch]);

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return DOTA2_ITEMS.filter((it) => {
      const matchCat = categoryFilter === 'All' || it.category === categoryFilter;
      const matchQuery =
        !q ||
        it.name.toLowerCase().includes(q) ||
        it.effectSummary.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [itemSearch, categoryFilter]);

  const stats = useMemo(
    () => calculateHeroBuildStats(selectedHero.id, selectedHero.attr, heroLevel, timeline),
    [selectedHero.id, selectedHero.attr, heroLevel, timeline]
  );

  // Timeline with running cumulative gold and estimated minute timing
  const timelineWithTimings = useMemo(() => {
    let runningGold = 0;
    return timeline.map((entry, idx) => {
      runningGold += entry.item.cost;
      return {
        ...entry,
        stepNumber: idx + 1,
        cumulativeGold: runningGold,
        eta: formatMatchMinute(runningGold, targetGpm),
      };
    });
  }, [timeline, targetGpm]);

  const activeCount = useMemo(
    () => timeline.filter((e) => e.includedInStats).length,
    [timeline]
  );

  const handleAddItem = (item: DotaItem) => {
    const nextEntry: BuildTimelineEntry = {
      uid: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      item,
      phase: item.defaultPhase,
      includedInStats: true,
    };
    setTimeline((prev) => [...prev, nextEntry]);
  };

  const handleRemoveEntry = (uid: string) => {
    setTimeline((prev) => prev.filter((e) => e.uid !== uid));
  };

  const handleMoveEntry = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= timeline.length) return;
    setTimeline((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  const handleChangePhase = (uid: string, phase: DotaBuildPhase) => {
    setTimeline((prev) => prev.map((e) => (e.uid === uid ? { ...e, phase } : e)));
  };

  const handleToggleIncluded = (uid: string) => {
    setTimeline((prev) =>
      prev.map((e) => (e.uid === uid ? { ...e, includedInStats: !e.includedInStats } : e))
    );
  };

  const handleApplyPreset = (preset: BuildPreset) => {
    setSelectedHeroId(preset.heroId);
    setHeroLevel(preset.level);
    setTargetGpm(preset.targetGpm);
    setTimeline(buildEntriesFromPreset(preset));
    setShowHeroPicker(false);
  };

  const handleClearBuild = () => {
    setTimeline([]);
  };

  return (
    <div className="space-y-8">
      {/* Top Planner Header & Quick Role Presets */}
      <div className="bg-[#0b101d] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                Dota 2 Item Build Planner &amp; Stat Calculator
              </h2>
              <p className="text-xs text-slate-400">
                Select your hero, queue items into a phased progression timeline, calculate gold timings, and inspect total combat stats.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClearBuild}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-xs font-semibold text-slate-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Build ({timeline.length})
          </button>
        </div>

        {/* Presets Bar */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Sample Builds:
          </span>
          {BUILD_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                selectedHeroId === preset.heroId && timeline.length === preset.items.length
                  ? 'bg-amber-500/15 border-amber-400/60 text-amber-200'
                  : 'bg-[#0f1422] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: Hero Selection, Level & Target GPM Controls */}
      <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Selected Hero Control (5 Cols) */}
          <div className="lg:col-span-5 flex items-center justify-between gap-3 bg-[#0b101d] border border-slate-800 rounded-xl p-3.5">
            <div className="min-w-0">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Selected Hero</span>
                <span aria-hidden="true">·</span>
                <span className={`font-semibold ${ATTR_STYLES[selectedHero.attr].text}`}>
                  {ATTR_STYLES[selectedHero.attr].label}
                </span>
              </div>
              <div className="text-lg font-bold text-white truncate mt-0.5">
                {selectedHero.name}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {selectedHero.attackType} · {selectedHero.roles.join(', ')}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHeroPicker((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-xs font-bold text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {showHeroPicker ? 'Close Roster' : 'Change Hero'}
            </button>
          </div>

          {/* Hero Level Slider (3.5 Cols -> 3 cols) */}
          <div className="lg:col-span-3 bg-[#0b101d] border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="hero-level-range" className="text-slate-400 font-semibold">
                Hero Level
              </label>
              <span className="font-mono tabular-nums font-bold text-white">
                Lvl {heroLevel} / 30
              </span>
            </div>
            <input
              id="hero-level-range"
              type="range"
              min={1}
              max={30}
              value={heroLevel}
              onChange={(e) => setHeroLevel(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Target GPM Slider (4 Cols) */}
          <div className="lg:col-span-4 bg-[#0b101d] border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="target-gpm-range" className="text-slate-400 font-semibold">
                Target Match Pace (GPM)
              </label>
              <span className="font-mono tabular-nums font-bold text-amber-300">
                {targetGpm} GPM
              </span>
            </div>
            <input
              id="target-gpm-range"
              type="range"
              min={250}
              max={950}
              step={10}
              value={targetGpm}
              onChange={(e) => setTargetGpm(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Collapsible Searchable Hero Grid */}
        {showHeroPicker && (
          <div className="pt-3 border-t border-slate-800/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-300">
                Choose Hero ({filteredHeroes.length} available)
              </span>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search hero name or role..."
                  className="w-full bg-[#0b101d] border border-slate-700 text-white rounded-xl pl-9 pr-3 py-1.5 text-xs placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 max-h-[240px] overflow-y-auto pr-1">
              {filteredHeroes.map((hero) => {
                const isSelected = hero.id === selectedHeroId;
                return (
                  <button
                    key={hero.id}
                    type="button"
                    onClick={() => {
                      setSelectedHeroId(hero.id);
                      setShowHeroPicker(false);
                    }}
                    className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-400 text-white'
                        : 'bg-[#0b101d] border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-bold truncate">{hero.name}</div>
                    <div className={`text-[10px] font-medium ${ATTR_STYLES[hero.attr].text}`}>
                      {hero.roles[0]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: Two-Column Shop Catalog (Left 6 Cols) + Build Order Timeline & Stats (Right 6 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Item Shop Selector (6 Cols) */}
        <div className="lg:col-span-6 bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Item Catalog ({filteredItems.length})
              </h3>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                placeholder="Search item or effect..."
                className="w-full bg-[#0b101d] border border-slate-700 text-white rounded-xl pl-9 pr-3 py-1.5 text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Starting', 'Boots', 'Damage', 'Defense', 'Caster'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Item Cards List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[600px] overflow-y-auto pr-1">
            {filteredItems.map((item) => {
              const countInBuild = timeline.filter((e) => e.item.id === item.id).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAddItem(item)}
                  className="p-3 rounded-xl bg-[#0b101d] hover:bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 text-left transition-all flex flex-col justify-between gap-2 cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {item.category} · {item.defaultPhase}
                        {countInBuild > 0 && ` · In build (×${countInBuild})`}
                      </div>
                    </div>
                    <span className="text-xs font-mono tabular-nums font-bold text-amber-400 shrink-0">
                      {item.cost.toLocaleString()}g
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {item.effectSummary}
                  </p>

                  <div className="flex items-center justify-end text-[11px] font-semibold text-cyan-400 group-hover:text-cyan-300">
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    <span>Add to Timeline</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Stats Summary & Build Order Timeline (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          {/* STATS SUMMARY CARD */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Swords className="w-4 h-4 text-cyan-400" />
                  <span>{selectedHero.name} Stats Summary (Lvl {heroLevel})</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Includes {activeCount} active item{activeCount === 1 ? '' : 's'} ({stats.activeItemsCost.toLocaleString()}g loadout value)
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <span className="text-[10px] uppercase text-slate-400 block">Total Build Gold</span>
                <span className="text-lg font-black text-amber-400">
                  {stats.totalGoldCost.toLocaleString()} Gold
                </span>
              </div>
            </div>

            {/* Attributes Strip */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3 text-center">
                <span className="text-[11px] font-semibold text-rose-400 block">Strength</span>
                <span className="text-xl font-bold font-mono tabular-nums text-white">
                  {stats.str}
                </span>
              </div>
              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3 text-center">
                <span className="text-[11px] font-semibold text-emerald-400 block">Agility</span>
                <span className="text-xl font-bold font-mono tabular-nums text-white">
                  {stats.agi}
                </span>
              </div>
              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3 text-center">
                <span className="text-[11px] font-semibold text-sky-400 block">Intelligence</span>
                <span className="text-xl font-bold font-mono tabular-nums text-white">
                  {stats.int}
                </span>
              </div>
            </div>

            {/* Combat & Survival Metrics Table */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3">
                <span className="text-slate-400 block">Max Health</span>
                <span className="text-base font-bold font-mono tabular-nums text-emerald-400">
                  {stats.maxHp.toLocaleString()}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 block">
                  +{stats.hpRegen}/s regen
                </span>
              </div>

              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3">
                <span className="text-slate-400 block">Max Mana</span>
                <span className="text-base font-bold font-mono tabular-nums text-sky-400">
                  {stats.maxMana.toLocaleString()}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 block">
                  +{stats.manaRegen}/s regen
                </span>
              </div>

              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3">
                <span className="text-slate-400 block">Attack Damage</span>
                <span className="text-base font-bold font-mono tabular-nums text-white">
                  {stats.attackDamage}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 block">
                  {stats.attackSpeed} AS
                </span>
              </div>

              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3">
                <span className="text-slate-400 block">Armor &amp; EHP</span>
                <span className="text-base font-bold font-mono tabular-nums text-amber-300">
                  {stats.armor} Armor
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 block">
                  {stats.physicalEhp.toLocaleString()} Phys EHP
                </span>
              </div>

              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3">
                <span className="text-slate-400 block">Magic Resist</span>
                <span className="text-base font-bold font-mono tabular-nums text-violet-300">
                  {stats.magicResistancePct}%
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 block">
                  +{stats.spellAmpPct}% Spell Amp
                </span>
              </div>

              <div className="bg-[#0b101d] border border-slate-800 rounded-xl p-3">
                <span className="text-slate-400 block">Mobility &amp; Sustain</span>
                <span className="text-base font-bold font-mono tabular-nums text-cyan-300">
                  {stats.moveSpeed} MS
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 block">
                  {stats.evasionPct}% Eva · {stats.lifestealPct}% LS
                </span>
              </div>
            </div>
          </div>

          {/* BUILD ORDER TIMELINE CARD */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Build Order Timeline ({timeline.length} items)
                </h3>
              </div>

              <div className="text-xs font-mono tabular-nums text-slate-300 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  Full Build ETA:{' '}
                  <strong className="text-white">
                    ~{formatMatchMinute(stats.totalGoldCost, targetGpm)}
                  </strong>
                </span>
              </div>
            </div>

            {timelineWithTimings.length === 0 ? (
              <div className="text-center py-10 px-4 rounded-xl bg-[#0b101d] border border-dashed border-slate-800 space-y-2">
                <ShoppingBag className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">Your Build Queue Is Empty</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click any item from the shop catalog on the left or pick a sample build preset above to generate your item timeline.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {timelineWithTimings.map((entry, idx) => (
                  <div
                    key={entry.uid}
                    className={`p-3 rounded-xl border transition-colors ${
                      entry.includedInStats
                        ? 'bg-[#0b101d] border-slate-800'
                        : 'bg-[#0b101d]/50 border-slate-800/50 opacity-75'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-200 flex items-center justify-center font-mono tabular-nums text-xs font-bold shrink-0">
                          {entry.stepNumber}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {entry.item.name}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-400">
                            {entry.item.cost.toLocaleString()}g · Cumul:{' '}
                            {entry.cumulativeGold.toLocaleString()}g · ~{entry.eta}
                          </div>
                        </div>
                      </div>

                      {/* Controls: Phase, Stats Toggle, Reorder, Delete */}
                      <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                        <select
                          aria-label={`Build phase for ${entry.item.name}`}
                          value={entry.phase}
                          onChange={(e) =>
                            handleChangePhase(entry.uid, e.target.value as DotaBuildPhase)
                          }
                          className="bg-slate-900 border border-slate-700 text-slate-200 text-[11px] rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 cursor-pointer"
                        >
                          {PHASE_OPTIONS.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleToggleIncluded(entry.uid)}
                          title={
                            entry.includedInStats
                              ? 'Included in final stats (click to mark sold/early)'
                              : 'Sold/early item excluded from final stats (click to include)'
                          }
                          className={`px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                            entry.includedInStats
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : 'bg-slate-900 border-slate-700 text-slate-400'
                          }`}
                        >
                          {entry.includedInStats ? 'Active' : 'Sold'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleMoveEntry(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${entry.item.name} earlier`}
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleMoveEntry(idx, 1)}
                          disabled={idx === timelineWithTimings.length - 1}
                          aria-label={`Move ${entry.item.name} later`}
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveEntry(entry.uid)}
                          aria-label={`Remove ${entry.item.name}`}
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-rose-400 hover:bg-rose-950/60 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Total Cost Breakdown Strip */}
            <div className="pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-xs text-center font-mono tabular-nums">
              <div className="bg-[#0b101d] rounded-lg p-2 border border-slate-800/80">
                <span className="text-[10px] text-slate-400 block">Early Items</span>
                <span className="font-bold text-slate-200">
                  {timeline
                    .filter((e) => e.phase === 'Early Game')
                    .reduce((acc, e) => acc + e.item.cost, 0)
                    .toLocaleString()}
                  g
                </span>
              </div>
              <div className="bg-[#0b101d] rounded-lg p-2 border border-slate-800/80">
                <span className="text-[10px] text-slate-400 block">Mid Items</span>
                <span className="font-bold text-cyan-300">
                  {timeline
                    .filter((e) => e.phase === 'Mid Game')
                    .reduce((acc, e) => acc + e.item.cost, 0)
                    .toLocaleString()}
                  g
                </span>
              </div>
              <div className="bg-[#0b101d] rounded-lg p-2 border border-slate-800/80">
                <span className="text-[10px] text-slate-400 block">Late Items</span>
                <span className="font-bold text-amber-300">
                  {timeline
                    .filter((e) => e.phase === 'Late Game')
                    .reduce((acc, e) => acc + e.item.cost, 0)
                    .toLocaleString()}
                  g
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Item Build Planning Guidelines */}
      <div className="bg-[#0b101d] border border-slate-800 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-emerald-400" />
          Item Timing &amp; Slot Efficiency Notes
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-400">
          <div className="p-3 rounded-xl bg-[#0f1422] border border-slate-800/60 space-y-1">
            <strong className="text-white block font-semibold">6-Slot Cap &amp; Consumed Upgrades</strong>
            Aghanim&apos;s Shard (1,400g) consumes instantly for zero inventory slots. Mark early Magic Wand or Bracer as &ldquo;Sold&rdquo; once replaced in late game.
          </div>
          <div className="p-3 rounded-xl bg-[#0f1422] border border-slate-800/60 space-y-1">
            <strong className="text-white block font-semibold">Physical EHP Scaling</strong>
            Armor scales effective physical HP by +6% per point. Combining raw HP items with armor multiplies durability far faster than stacking one alone.
          </div>
          <div className="p-3 rounded-xl bg-[#0f1422] border border-slate-800/60 space-y-1">
            <strong className="text-white block font-semibold">Multiplicative Magic Resist</strong>
            Hero Intelligence adds +0.1% base magic resistance per point, stacked multiplicatively with Eternal Shroud or Pipe of Insight.
          </div>
        </div>
      </div>
    </div>
  );
}
