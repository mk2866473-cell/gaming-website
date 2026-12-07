/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Gamepad2, Info, RotateCcw, Search, Star } from 'lucide-react';
import {
  EAFC_SKILL_MOVES,
  FAKE_SHOT_DEFINITION,
  SKILL_MOVES_LABEL,
  SKILL_MOVES_PLATFORM_MAP,
  SkillMovePlatform,
  SkillMoveStarRating,
  getSkillMoveTierCounts,
  getUnlockedSkillMoves,
  renderSkillMoveInput,
} from '../../data/eafcSkillMovesData';

const STAR_OPTIONS: SkillMoveStarRating[] = [1, 2, 3, 4, 5];

export default function EafcSkillMovesFinder() {
  const [selectedStars, setSelectedStars] = useState<SkillMoveStarRating>(5);
  const [platform, setPlatform] = useState<SkillMovePlatform>('playstation');
  const [searchQuery, setSearchQuery] = useState('');

  const tierCounts = useMemo(() => getSkillMoveTierCounts(), []);

  const cumulativeCountByRating = useMemo(() => {
    let running = 0;
    const map: Record<SkillMoveStarRating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const s of STAR_OPTIONS) {
      running += tierCounts[s];
      map[s] = running;
    }
    return map;
  }, [tierCounts]);

  const unlockedMoves = useMemo(
    () => getUnlockedSkillMoves(selectedStars, searchQuery),
    [selectedStars, searchQuery]
  );

  // If a searched move exists only above selectedStars, surface a helpful star-gate hint
  const lockedMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return EAFC_SKILL_MOVES.filter(
      (m) => m.stars > selectedStars && m.name.toLowerCase().includes(q)
    );
  }, [searchQuery, selectedStars]);

  const groupedUnlocked = useMemo(() => {
    return STAR_OPTIONS.filter((s) => s <= selectedStars)
      .map((stars) => ({
        stars,
        moves: unlockedMoves.filter((m) => m.stars === stars),
      }))
      .filter((group) => group.moves.length > 0);
  }, [selectedStars, unlockedMoves]);

  const handleReset = () => {
    setSelectedStars(5);
    setPlatform('playstation');
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              EA FC 27 Skill Moves Finder
            </h2>
            <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/30 text-violet-300">
              {SKILL_MOVES_LABEL}
            </span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Your card&apos;s star rating unlocks its tier and everything below; 5-star players can do every move on the list. Core verified set only (not the full game&apos;s situational moves).
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Controls Card: Star Rating Selector + Platform Toggle + Search */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Player Skill Rating (1-5 Stars) */}
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                Player Skill Moves Rating (Unlocks Tier &amp; Below)
              </span>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                {cumulativeCountByRating[selectedStars]} / {EAFC_SKILL_MOVES.length} unlocked
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {STAR_OPTIONS.map((rating) => {
                const active = selectedStars === rating;
                return (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setSelectedStars(rating)}
                    aria-pressed={active}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-violet-500/20 border-violet-400 text-violet-200 shadow-sm'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 font-mono font-extrabold text-sm">
                      <span>{rating}</span>
                      <Star
                        className={`w-3.5 h-3.5 ${
                          active ? 'text-amber-400 fill-amber-400' : 'text-[var(--muted)]'
                        }`}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-[var(--muted)] block mt-0.5 tabular-nums">
                      {cumulativeCountByRating[rating]} moves
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Platform Toggle */}
          <div className="lg:col-span-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400 block">
              Controller Prompts
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPlatform('playstation')}
                aria-pressed={platform === 'playstation'}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  platform === 'playstation'
                    ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                }`}
              >
                PlayStation (L1 / L2 / R1 / R3)
              </button>
              <button
                type="button"
                onClick={() => setPlatform('xbox')}
                aria-pressed={platform === 'xbox'}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  platform === 'xbox'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-emerald-500/40'
                }`}
              >
                Xbox (LB / LT / RB / Stick)
              </button>
            </div>
          </div>
        </div>

        {/* Search by Move Name */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-3 border-t border-[var(--border)]">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search skill moves by name"
              placeholder="Filter unlocked moves by name (e.g. Ball Roll, Roulette, Elastico)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl pl-10 pr-20 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="md:col-span-5 grid grid-cols-3 gap-2 text-center">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl py-2 px-2">
              <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
                Player Rating
              </span>
              <span className="text-sm font-extrabold font-mono text-violet-300 tabular-nums">
                {selectedStars}★ Card
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl py-2 px-2">
              <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
                Showing
              </span>
              <span className="text-sm font-extrabold font-mono text-emerald-400 tabular-nums">
                {unlockedMoves.length} / {EAFC_SKILL_MOVES.length}
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl py-2 px-2">
              <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
                Controls
              </span>
              <span className="text-sm font-extrabold text-[var(--text)]">
                {platform === 'playstation' ? 'PlayStation' : 'Xbox'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Control Mapping Legend & Fake Shot Definition */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5 text-xs">
        <div className="flex items-start gap-2 text-[var(--text-soft)]">
          <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[var(--text)]">{FAKE_SHOT_DEFINITION}</strong>{' '}
            Notation key:{' '}
            <span className="font-mono text-[var(--text)]">
              {SKILL_MOVES_PLATFORM_MAP.map((m) =>
                m.neutral === 'RS' || m.neutral === 'LS'
                  ? `${m.neutral} = ${m.meaning.toLowerCase()}`
                  : `${m.playstation} = ${m.xbox}`
              ).join(' · ')}
            </span>
            .
          </p>
        </div>
      </div>

      {/* Results List Grouped by Star Tier */}
      {groupedUnlocked.length > 0 ? (
        <div className="space-y-5">
          {groupedUnlocked.map((group) => (
            <div
              key={group.stars}
              className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold">
                    {group.stars}★ Tier
                  </span>
                  <h3 className="text-sm font-bold text-[var(--text)]">
                    {group.stars}-Star Skill Moves
                  </h3>
                </div>
                <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {group.moves.length} {group.moves.length === 1 ? 'move' : 'moves'}
                  {searchQuery.trim() ? ` (of ${tierCounts[group.stars]})` : ''}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {group.moves.map((move) => {
                  const renderedInput = renderSkillMoveInput(move.neutralInput, platform);
                  return (
                    <div
                      key={move.id}
                      className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-sm text-[var(--text)]">
                          {move.name}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-mono font-bold text-amber-300 shrink-0">
                          {move.stars}
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        </span>
                      </div>

                      <div
                        className={`text-xs font-mono font-semibold px-2.5 py-2 rounded-lg border ${
                          platform === 'xbox'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                            : 'bg-violet-500/10 border-violet-500/30 text-violet-200'
                        }`}
                      >
                        {renderedInput}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-6 text-center space-y-2.5">
          <p className="text-sm font-bold text-[var(--text)]">
            No unlocked skill moves match &ldquo;{searchQuery.trim()}&rdquo; at {selectedStars}★.
          </p>
          {lockedMatches.length > 0 && (
            <p className="text-xs text-amber-300">
              Locked above {selectedStars}★:{' '}
              {lockedMatches.map((m) => `${m.name} (${m.stars}★)`).join(', ')}. Switch your player rating higher to unlock.
            </p>
          )}
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-violet-300 hover:border-violet-400 cursor-pointer"
            >
              Clear Search
            </button>
            {lockedMatches.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedStars(
                    Math.max(...lockedMatches.map((m) => m.stars)) as SkillMoveStarRating
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-violet-500/20 border border-violet-400 text-xs font-bold text-violet-200 cursor-pointer"
              >
                Show {Math.max(...lockedMatches.map((m) => m.stars))}★ Moves
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
