/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Dices,
  Shuffle,
  Users,
  Sparkles,
  Trophy,
  Swords,
  ShieldAlert,
  Copy,
  Check,
  Filter,
  RotateCcw,
} from 'lucide-react';
import {
  DOTA2_HEROES,
  DotaHero,
  DotaAttribute,
  DotaRole,
} from '../../data/dota2HeroesData';

export type AttrFilter = 'all' | DotaAttribute;
export type RoleFilter = 'All' | DotaRole;
export type AttackFilter = 'All' | 'Melee' | 'Ranged';
export type ChallengeDifficulty = 'Any' | 'Chill' | 'Spicy' | 'Chaos';

export interface DotaChallenge {
  id: string;
  title: string;
  difficulty: 'Chill' | 'Spicy' | 'Chaos';
  description: string;
  suggestedRoles?: DotaRole[];
}

export const DOTA2_CHALLENGES: DotaChallenge[] = [
  {
    id: 'smoke-captain',
    title: 'Smoke & Mirrors',
    difficulty: 'Chill',
    description: 'Buy and pop at least 3 Smokes of Deceit with 2+ allies before Minute 25.',
    suggestedRoles: ['Support', 'Offlane', 'Mid'],
  },
  {
    id: 'early-cs',
    title: 'Lane Dominator (65+ CS @ 10m)',
    difficulty: 'Chill',
    description: 'Hit at least 65 last hits or 15+ denies before the 10:00 mark.',
    suggestedRoles: ['Carry', 'Mid'],
  },
  {
    id: 'stack-lord',
    title: 'Neutral Stack Architect',
    difficulty: 'Chill',
    description: 'Create 6 or more neutral creep stacks (including at least 2 Ancient stacks).',
    suggestedRoles: ['Support', 'Offlane'],
  },
  {
    id: 'shard-rush',
    title: '15:00 Tormentor / Shard Timing',
    difficulty: 'Chill',
    description: 'Acquire your Aghanim’s Shard cleanly at 15:00 or rally your team for the 20:00 Tormentor.',
  },
  {
    id: 'wisdom-heist',
    title: 'Wisdom Rune Thief',
    difficulty: 'Spicy',
    description: 'Steal at least one enemy Wisdom Rune at 7:00, 14:00, or 21:00.',
    suggestedRoles: ['Support', 'Offlane'],
  },
  {
    id: 'zero-deaths-early',
    title: 'Untouchable Laning Phase',
    difficulty: 'Spicy',
    description: 'Finish the first 12 minutes of the match with 0 deaths while participating in 4+ kills.',
  },
  {
    id: 'blink-initiator',
    title: 'Sub-14m Blink Timing',
    difficulty: 'Spicy',
    description: 'Complete Blink Dagger before Minute 14:00 and immediately land a smoke initiation.',
    suggestedRoles: ['Offlane', 'Mid', 'Support'],
  },
  {
    id: 'deward-king',
    title: 'Vision Sweeper (6+ Dewards)',
    difficulty: 'Spicy',
    description: 'Destroy at least 6 enemy Observer Wards across the match.',
    suggestedRoles: ['Support'],
  },
  {
    id: 'utility-only',
    title: 'Save-Your-Carry Protocol',
    difficulty: 'Spicy',
    description: 'Build at least two team-save utility items (Force Staff, Glimmer, Lotus, or Solar Crest).',
    suggestedRoles: ['Support', 'Offlane'],
  },
  {
    id: 'no-bkb-matrix',
    title: 'No-BKB Matrix Dodger',
    difficulty: 'Chaos',
    description: 'Win the game without buying Black King Bar—rely solely on positioning, Manta, Eul’s, or Linken’s.',
    suggestedRoles: ['Carry', 'Mid'],
  },
  {
    id: 'dagon-burst',
    title: 'Burst Meme Timing',
    difficulty: 'Chaos',
    description: 'Work a Dagon, Phylactery, or Ethereal Blade into your mid-game build and secure 5+ kills with it.',
    suggestedRoles: ['Mid', 'Support'],
  },
  {
    id: 'divine-closer',
    title: 'All-In Divine Rapier Push',
    difficulty: 'Chaos',
    description: 'Purchase a Divine Rapier when closing out Tier-3 highground (and don’t drop it!).',
    suggestedRoles: ['Carry', 'Mid'],
  },
  {
    id: 'aegis-solo',
    title: 'Roshan Hunter',
    difficulty: 'Spicy',
    description: 'Call and secure the first Roshan before Minute 22:00 with an early Smoke + Medallion/Solar.',
  },
  {
    id: 'siege-engine',
    title: 'Top Building Damage',
    difficulty: 'Spicy',
    description: 'Finish the match with the #1 Building Damage score across all 10 players in the lobby.',
    suggestedRoles: ['Carry', 'Mid', 'Offlane'],
  },
];

const ATTR_STYLES: Record<
  DotaAttribute,
  { label: string; badgeClass: string; borderClass: string }
> = {
  strength: {
    label: 'Strength',
    badgeClass: 'bg-red-500/15 text-red-300 border-red-500/40',
    borderClass: 'border-red-500/40',
  },
  agility: {
    label: 'Agility',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    borderClass: 'border-emerald-500/40',
  },
  intelligence: {
    label: 'Intelligence',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    borderClass: 'border-cyan-500/40',
  },
  universal: {
    label: 'Universal',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/40',
    borderClass: 'border-violet-500/40',
  },
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function Dota2RandomHeroGenerator() {
  const [attrFilter, setAttrFilter] = useState<AttrFilter>('all');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('All');
  const [attackFilter, setAttackFilter] = useState<AttackFilter>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<ChallengeDifficulty>('Any');
  const [includeChallenge, setIncludeChallenge] = useState<boolean>(true);

  const [rolledHero, setRolledHero] = useState<DotaHero>(() => pickRandom(DOTA2_HEROES));
  const [rolledChallenge, setRolledChallenge] = useState<DotaChallenge>(() =>
    pickRandom(DOTA2_CHALLENGES)
  );
  const [fiveStack, setFiveStack] = useState<{ pos: string; hero: DotaHero }[] | null>(null);
  const [history, setHistory] = useState<{ hero: DotaHero; challenge?: DotaChallenge }[]>([]);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const heroById = useMemo(() => {
    const map = new Map<string, DotaHero>();
    DOTA2_HEROES.forEach((h) => map.set(h.id, h));
    return map;
  }, []);

  const filteredHeroes = useMemo(() => {
    return DOTA2_HEROES.filter((hero) => {
      if (attrFilter !== 'all' && hero.attr !== attrFilter) return false;
      if (roleFilter !== 'All' && !hero.roles.includes(roleFilter)) return false;
      if (attackFilter !== 'All' && hero.attackType !== attackFilter) return false;
      return true;
    });
  }, [attrFilter, roleFilter, attackFilter]);

  const filteredChallenges = useMemo(() => {
    return DOTA2_CHALLENGES.filter((c) => {
      if (difficultyFilter !== 'Any' && c.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [difficultyFilter]);

  const pickChallengeForHero = (hero: DotaHero): DotaChallenge => {
    const pool = filteredChallenges.length > 0 ? filteredChallenges : DOTA2_CHALLENGES;
    const roleMatches = pool.filter(
      (c) => !c.suggestedRoles || c.suggestedRoles.some((r) => hero.roles.includes(r))
    );
    return pickRandom(roleMatches.length > 0 ? roleMatches : pool);
  };

  const handleRollSingle = () => {
    const pool = filteredHeroes.length > 0 ? filteredHeroes : DOTA2_HEROES;
    // Try avoiding repeating exact same hero twice in a row when pool > 1
    const candidates =
      pool.length > 1 ? pool.filter((h) => h.id !== rolledHero.id) : pool;
    const nextHero = pickRandom(candidates);
    const nextChallenge = pickChallengeForHero(nextHero);

    setFiveStack(null);
    setRolledHero(nextHero);
    setRolledChallenge(nextChallenge);
    setHistory((prev) =>
      [{ hero: nextHero, challenge: includeChallenge ? nextChallenge : undefined }, ...prev].slice(
        0,
        6
      )
    );
  };

  const handleRerollChallengeOnly = () => {
    const pool = filteredChallenges.length > 0 ? filteredChallenges : DOTA2_CHALLENGES;
    const candidates =
      pool.length > 1 ? pool.filter((c) => c.id !== rolledChallenge.id) : pool;
    const next = pickRandom(candidates);
    setRolledChallenge(next);
  };

  const handleRollFiveStack = () => {
    const slots: { pos: string; role: DotaRole }[] = [
      { pos: 'Pos 1 · Safe Carry', role: 'Carry' },
      { pos: 'Pos 2 · Midlane', role: 'Mid' },
      { pos: 'Pos 3 · Offlane', role: 'Offlane' },
      { pos: 'Pos 4 · Soft Support', role: 'Support' },
      { pos: 'Pos 5 · Hard Support', role: 'Support' },
    ];
    const usedIds = new Set<string>();
    const team: { pos: string; hero: DotaHero }[] = [];

    slots.forEach((slot) => {
      let pool = DOTA2_HEROES.filter(
        (h) =>
          !usedIds.has(h.id) &&
          h.roles.includes(slot.role) &&
          (attrFilter === 'all' || h.attr === attrFilter)
      );
      if (pool.length === 0) {
        pool = DOTA2_HEROES.filter((h) => !usedIds.has(h.id) && h.roles.includes(slot.role));
      }
      if (pool.length === 0) {
        pool = DOTA2_HEROES.filter((h) => !usedIds.has(h.id));
      }
      const chosen = pickRandom(pool);
      usedIds.add(chosen.id);
      team.push({ pos: slot.pos, hero: chosen });
    });

    setFiveStack(team);
    setRolledHero(team[0].hero);
    setRolledChallenge(pickChallengeForHero(team[0].hero));
  };

  const handleResetFilters = () => {
    setAttrFilter('all');
    setRoleFilter('All');
    setAttackFilter('All');
    setDifficultyFilter('Any');
  };

  const handleCopyResult = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    const text = fiveStack
      ? `Dota 2 5-Stack Random Draft:\n${fiveStack
          .map((s) => `${s.pos}: ${s.hero.name}`)
          .join('\n')}`
      : `Dota 2 Random Hero: ${rolledHero.name} (${ATTR_STYLES[rolledHero.attr].label} · ${rolledHero.roles.join(
          '/'
        )})${
          includeChallenge
            ? `\nChallenge [${rolledChallenge.difficulty}]: ${rolledChallenge.title} — ${rolledChallenge.description}`
            : ''
        }`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    });
  };

  const attrStyle = ATTR_STYLES[rolledHero.attr];

  return (
    <div className="space-y-6">
      {/* Filter & Roll Controls Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-violet-400" />
            <h2 className="text-sm sm:text-base font-bold text-white">
              Filter Hero Pool &amp; Challenge Difficulty
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-emerald-400 font-bold">
              {filteredHeroes.length} / {DOTA2_HEROES.length} Heroes Match
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-[11px] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Attribute Filter */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-zinc-400 block">Primary Attribute</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'strength', label: 'STR' },
                  { id: 'agility', label: 'AGI' },
                  { id: 'intelligence', label: 'INT' },
                  { id: 'universal', label: 'UNI' },
                ] as { id: AttrFilter; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAttrFilter(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                    attrFilter === item.id
                      ? 'bg-violet-600/25 border-violet-500 text-violet-200'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Role Filter */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-zinc-400 block">Role / Lane</span>
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Carry', 'Mid', 'Offlane', 'Support'] as RoleFilter[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    roleFilter === r
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Attack Type + Challenge Difficulty */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="attack-filter" className="text-xs font-semibold text-zinc-400 block">
                Attack Type
              </label>
              <select
                id="attack-filter"
                value={attackFilter}
                onChange={(e) => setAttackFilter(e.target.value as AttackFilter)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500"
              >
                <option value="All">All (Melee + Ranged)</option>
                <option value="Melee">Melee Only</option>
                <option value="Ranged">Ranged Only</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="diff-filter" className="text-xs font-semibold text-zinc-400 block">
                Challenge Mode
              </label>
              <select
                id="diff-filter"
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as ChallengeDifficulty)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500"
              >
                <option value="Any">Any Difficulty</option>
                <option value="Chill">Chill Goals</option>
                <option value="Spicy">Spicy Goals</option>
                <option value="Chaos">Chaos / Cavern</option>
              </select>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-800">
          <button
            type="button"
            onClick={handleRollSingle}
            disabled={filteredHeroes.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-bold shadow-lg cursor-pointer transition-all"
          >
            <Dices className="w-4 h-4" />
            <span>Randomize Hero</span>
          </button>

          <button
            type="button"
            onClick={handleRollFiveStack}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
          >
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Roll Full 5-Stack (Pos 1–5)</span>
          </button>

          <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer ml-auto">
            <input
              type="checkbox"
              checked={includeChallenge}
              onChange={(e) => setIncludeChallenge(e.target.checked)}
              className="accent-amber-400 rounded cursor-pointer"
            />
            <span>Include Match Challenge</span>
          </label>

          <button
            type="button"
            onClick={handleCopyResult}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 cursor-pointer"
          >
            {copiedText ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Draft</span>
              </>
            )}
          </button>
        </div>

        {filteredHeroes.length === 0 && (
          <div className="text-xs text-amber-300 bg-amber-950/30 border border-amber-500/40 rounded-lg p-3">
            No heroes match that exact Attribute + Role + Attack combination—reset one filter above or rolling will draw from the full roster.
          </div>
        )}
      </div>

      {/* Main Output: 5-Stack View OR Single Hero + Challenge View */}
      {fiveStack ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>Random 5-Stack Captain’s Lineup (Zero Duplicates)</span>
            </h3>
            <button
              type="button"
              onClick={() => setFiveStack(null)}
              className="text-xs text-violet-300 hover:underline cursor-pointer"
            >
              Back to Single Hero Card
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {fiveStack.map((slot) => {
              const s = ATTR_STYLES[slot.hero.attr];
              return (
                <div
                  key={slot.pos}
                  className={`bg-zinc-950/80 border ${s.borderClass} rounded-xl p-3.5 space-y-2`}
                >
                  <div className="text-[11px] font-mono text-zinc-400 font-semibold">
                    {slot.pos}
                  </div>
                  <div className="text-base font-extrabold text-white">{slot.hero.name}</div>
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${s.badgeClass}`}
                    >
                      {s.label}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300">
                      {slot.hero.attackType}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Rolled Hero Card */}
          <div
            className={`lg:col-span-7 bg-zinc-900 border ${attrStyle.borderClass} rounded-xl p-5 sm:p-6 space-y-4`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${attrStyle.badgeClass}`}
                  >
                    {attrStyle.label}
                  </span>
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-zinc-950 border border-zinc-700 text-zinc-300">
                    {rolledHero.attackType}
                  </span>
                </div>
                <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                  {rolledHero.name}
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {rolledHero.roles.map((r) => (
                  <span
                    key={r}
                    className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-700 text-xs font-bold text-cyan-300"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>

            {/* Strengths / Counters & Weaknesses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3.5 space-y-2">
                <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5" />
                  <span>Strong Matchups ({rolledHero.name} Counters)</span>
                </div>
                {rolledHero.counters.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-zinc-300">
                    {rolledHero.counters.slice(0, 3).map((c) => (
                      <li key={c.enemyId} className="leading-snug">
                        <strong className="text-white">
                          {heroById.get(c.enemyId)?.name || c.enemyId}:
                        </strong>{' '}
                        {c.reason}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-400">Flexible all-around draft pick.</p>
                )}
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3.5 space-y-2">
                <div className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Watch Out For (Weaknesses)</span>
                </div>
                <ul className="space-y-1.5 text-xs text-zinc-300">
                  {rolledHero.weaknesses.slice(0, 3).map((w, idx) => (
                    <li key={idx} className="leading-snug">
                      • {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Random Challenge Card */}
          <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
            {includeChallenge ? (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <Trophy className="w-4 h-4" />
                      <span>Random Match Challenge</span>
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        rolledChallenge.difficulty === 'Chaos'
                          ? 'bg-red-500/15 border-red-500/40 text-red-300'
                          : rolledChallenge.difficulty === 'Spicy'
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      }`}
                    >
                      {rolledChallenge.difficulty}
                    </span>
                  </div>

                  <h4 className="text-xl font-extrabold text-white">
                    {rolledChallenge.title}
                  </h4>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {rolledChallenge.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-500">
                    Role-matched to {rolledHero.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleRerollChallengeOnly}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-amber-300 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Reroll Challenge</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-8 space-y-2 text-zinc-400">
                <Sparkles className="w-6 h-6 text-zinc-600" />
                <p className="text-xs">
                  Match Challenges are hidden. Check &ldquo;Include Match Challenge&rdquo; above to add bonus ranked/unranked side goals.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Roll History */}
      {history.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Recent Hero Rolls ({history.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((item, idx) => (
              <button
                key={`${item.hero.id}-${idx}`}
                type="button"
                onClick={() => {
                  setFiveStack(null);
                  setRolledHero(item.hero);
                  if (item.challenge) setRolledChallenge(item.challenge);
                }}
                className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 cursor-pointer flex items-center gap-2"
              >
                <span className="font-bold">{item.hero.name}</span>
                <span className="text-[10px] font-mono text-zinc-500">
                  {item.hero.roles[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
