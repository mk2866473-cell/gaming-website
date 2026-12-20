/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';

import {
  BRAWL_STARS_ROSTER,
  CanonicalBrawler,
  BrawlerClass,
  BrawlerRange,
  BrawlModeOption,
  MapStyleOption,
} from "../../utils/brawlStarsData";

export type { BrawlerClass, BrawlerRange, BrawlModeOption, MapStyleOption };
export type BrawlerSpec = CanonicalBrawler;
export const BRAWLERS_DATABASE: CanonicalBrawler[] = BRAWL_STARS_ROSTER;

const MODE_LABELS: Array<{ id: BrawlModeOption; label: string }> = [
  { id: 'brawl-ball', label: 'Brawl Ball' },
  { id: 'gem-grab', label: 'Gem Grab' },
  { id: 'knockout-bounty', label: 'Knockout / Bounty' },
  { id: 'heist', label: 'Heist' },
  { id: 'hot-zone', label: 'Hot Zone' },
];

const MAP_STYLE_LABELS: Array<{ id: MapStyleOption; label: string }> = [
  { id: 'balanced', label: 'Balanced Mid' },
  { id: 'open', label: 'Open / Long-Range' },
  { id: 'bushy', label: 'Wall / Bush Heavy' },
];

const CLASS_FILTERS: Array<'All' | BrawlerClass> = [
  'All',
  'Tank',
  'Assassin',
  'Marksman',
  'Damage Dealer',
  'Controller',
  'Artillery',
  'Support',
];

const CLASS_BADGE_STYLE: Record<BrawlerClass, string> = {
  Tank: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
  Assassin: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
  Marksman: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
  'Damage Dealer': 'bg-amber-500/15 border-amber-500/40 text-amber-300',
  Controller: 'bg-violet-500/15 border-violet-500/40 text-violet-300',
  Artillery: 'bg-orange-500/15 border-orange-500/40 text-orange-300',
  Support: 'bg-teal-500/15 border-teal-500/40 text-teal-300',
};

interface EvaluatedPick {
  brawler: BrawlerSpec;
  score: number; // 0-100
  reasons: string[];
  risks: string[];
}

export default function BrawlStarsBrawlerCounterPicker() {
  const [selectedEnemyIds, setSelectedEnemyIds] = useState<string[]>([
    'frank',
    'edgar',
    'dynamike',
  ]);
  const [mode, setMode] = useState<BrawlModeOption>('brawl-ball');
  const [mapStyle, setMapStyle] = useState<MapStyleOption>('balanced');
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<'All' | BrawlerClass>('All');

  const selectedEnemies = useMemo(
    () =>
      selectedEnemyIds
        .map((id) => BRAWLERS_DATABASE.find((b) => b.id === id))
        .filter((b): b is BrawlerSpec => Boolean(b)),
    [selectedEnemyIds]
  );

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BRAWLERS_DATABASE.filter((b) => {
      if (classFilter !== 'All' && b.brawlerClass !== classFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.brawlerClass.toLowerCase().includes(q) ||
        b.roleLabel.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, classFilter]);

  const toggleEnemy = (id: string) => {
    setSelectedEnemyIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const applySamplePreset = (ids: string[], nextMode: BrawlModeOption, nextMap: MapStyleOption) => {
    setSelectedEnemyIds(ids);
    setMode(nextMode);
    setMapStyle(nextMap);
  };

  const { topCounters, avoidPicks } = useMemo(() => {
    const candidates = BRAWLERS_DATABASE.filter(
      (b) => !selectedEnemyIds.includes(b.id)
    );

    const evaluated: EvaluatedPick[] = candidates.map((cand) => {
      let score = 55;
      const reasons: string[] = [];
      const risks: string[] = [];

      // Mode & map synergy
      if (cand.strongModes.includes(mode)) {
        score += 9;
        reasons.push(`Strong meta pick for ${MODE_LABELS.find((m) => m.id === mode)?.label}`);
      } else {
        score -= 4;
      }

      if (cand.mapAffinity.includes(mapStyle)) {
        score += 5;
      } else if (mapStyle === 'open' && cand.range === 'Short') {
        score -= 14;
        risks.push('Short range struggles on open sniper lanes');
      } else if (mapStyle === 'bushy' && cand.brawlerClass === 'Marksman') {
        score -= 9;
        risks.push('Low close-range peel on wall/bush-heavy terrain');
      }

      // Matchup against each enemy
      for (const enemy of selectedEnemies) {
        const directCounters = cand.tags.filter((t) => enemy.weakTo.includes(t));
        const enemyCountersMe = enemy.tags.filter((t) => cand.weakTo.includes(t));

        if (directCounters.length > 0) {
          const boost = Math.min(18, 8 + directCounters.length * 4);
          score += boost;
          reasons.push(`Counters ${enemy.name} (${directCounters.slice(0, 2).join(', ')})`);
        }

        if (enemyCountersMe.length > 0) {
          const penalty = Math.min(18, 7 + enemyCountersMe.length * 4);
          score -= penalty;
          risks.push(`Vulnerable to ${enemy.name} (${enemyCountersMe[0]})`);
        }

        // Extra class synergy hints
        if (cand.brawlerClass === 'Artillery' && enemy.brawlerClass === 'Tank' && !enemy.tags.includes('wall-break')) {
          score += 4;
        }
      }

      const clampedScore = Math.max(12, Math.min(99, Math.round(score)));
      return {
        brawler: cand,
        score: clampedScore,
        reasons: reasons.slice(0, 3),
        risks: risks.slice(0, 3),
      };
    });

    const sortedBest = [...evaluated].sort((a, b) => b.score - a.score);
    const sortedWorst = [...evaluated].sort((a, b) => a.score - b.score);

    return {
      topCounters: sortedBest.slice(0, 6),
      avoidPicks: sortedWorst.slice(0, 4),
    };
  }, [selectedEnemyIds, selectedEnemies, mode, mapStyle]);

  return (
    <div className="space-y-6">
      {/* Mode / Map Controls & Quick Presets */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-zinc-400 block">Game Mode</span>
            <div className="flex flex-wrap gap-1.5">
              {MODE_LABELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    mode === m.id
                      ? 'bg-amber-500 border-amber-400 text-zinc-950'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-zinc-400 block">Map Terrain Type</span>
            <div className="flex flex-wrap gap-1.5">
              {MAP_STYLE_LABELS.map((ms) => (
                <button
                  key={ms.id}
                  type="button"
                  onClick={() => setMapStyle(ms.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    mapStyle === ms.id
                      ? 'bg-violet-600 border-violet-500 text-white'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  {ms.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Enemy Slots Display */}
        <div className="pt-3 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-300 mr-1">
              Enemy Team ({selectedEnemies.length}/3):
            </span>
            {selectedEnemies.length === 0 ? (
              <span className="text-xs text-zinc-500">Pick up to 3 enemy brawlers below</span>
            ) : (
              selectedEnemies.map((enemy) => (
                <button
                  key={enemy.id}
                  type="button"
                  onClick={() => toggleEnemy(enemy.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                >
                  <span>{enemy.name}</span>
                  <span className="text-[10px] text-rose-300/80">({enemy.brawlerClass})</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => applySamplePreset(['piper', 'angelo', 'tick'], 'knockout-bounty', 'open')}
              className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold cursor-pointer"
            >
              Preset: Snipers + Thrower
            </button>
            <button
              type="button"
              onClick={() => applySamplePreset(['frank', 'rosa', 'poco'], 'brawl-ball', 'bushy')}
              className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold cursor-pointer"
            >
              Preset: Double Tank + Poco
            </button>
            {selectedEnemies.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedEnemyIds([])}
                className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Brawler Picker Grid */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/65 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brawler by name, class, or role..."
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CLASS_FILTERS.map((cf) => (
              <button
                key={cf}
                type="button"
                onClick={() => setClassFilter(cf)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                  classFilter === cf
                    ? 'bg-sky-600 border-sky-500 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {cf}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-64 overflow-y-auto pr-1">
          {filteredRoster.map((b) => {
            const isPicked = selectedEnemyIds.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => toggleEnemy(b.id)}
                className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                  isPicked
                    ? 'border-rose-500 bg-rose-950/35 ring-1 ring-rose-500/40'
                    : 'border-zinc-800 bg-zinc-950/80 hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-white truncate">{b.name}</span>
                  {isPicked && <CheckCircle2 className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />}
                </div>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${
                      CLASS_BADGE_STYLE[b.brawlerClass]
                    }`}
                  >
                    {b.brawlerClass}
                  </span>
                  <span className="text-[10px] text-zinc-500">{b.range}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommendations: Best Counters & Brawlers to Avoid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Counter Picks */}
        <div className="lg:col-span-8 rounded-2xl border border-emerald-500/30 bg-zinc-900/75 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Top Recommended Counter Picks
            </h3>
            <span className="text-xs text-zinc-400">
              {selectedEnemies.length > 0
                ? `Ranked vs ${selectedEnemies.map((e) => e.name).join(', ')}`
                : 'Showing mode & map meta picks'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {topCounters.map((pick, idx) => (
              <div
                key={pick.brawler.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/85 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-zinc-500">#{idx + 1}</span>
                      <span className="text-base font-extrabold text-white">
                        {pick.brawler.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                          CLASS_BADGE_STYLE[pick.brawler.brawlerClass]
                        }`}
                      >
                        {pick.brawler.brawlerClass}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {pick.brawler.roleLabel} · {pick.brawler.range} Range
                    </div>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold whitespace-nowrap">
                    {pick.score} / 100
                  </div>
                </div>

                {pick.reasons.length > 0 ? (
                  <ul className="space-y-1 text-xs text-zinc-300">
                    {pick.reasons.map((r, rIdx) => (
                      <li key={rIdx} className="flex items-start gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-400">{pick.brawler.counterTip}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Brawlers to Avoid */}
        <div className="lg:col-span-4 rounded-2xl border border-rose-500/30 bg-zinc-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <h3 className="text-base font-bold text-white">Brawlers To Avoid</h3>
          </div>

          <div className="space-y-3">
            {avoidPicks.map((pick) => (
              <div
                key={pick.brawler.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/85 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white">{pick.brawler.name}</span>
                    <span className="text-[10px] text-zinc-400">{pick.brawler.brawlerClass}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold">
                    {pick.score} / 100
                  </span>
                </div>

                {pick.risks.length > 0 ? (
                  <p className="text-xs text-rose-200/90 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0 mt-0.5" />
                    <span>{pick.risks[0]}</span>
                  </p>
                ) : (
                  <p className="text-xs text-zinc-400">
                    Low synergy vs current enemy draft and mode terrain.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
