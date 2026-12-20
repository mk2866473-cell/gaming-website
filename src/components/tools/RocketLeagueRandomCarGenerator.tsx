/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Car,
  Check,
  Copy,
  Dices,
  Flame,
  History,
  Lock,
  Palette,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  Unlock,
} from 'lucide-react';
import { RL_HITBOXES, HitboxClassSpec } from './RocketLeagueHitboxComparison';
import { RL_CARS_DATABASE, RlCarSpec } from './RocketLeagueCarComparison';

export type ChallengeDifficulty = 'all' | 'easy' | 'medium' | 'hard';

interface RlChallenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  ruleTip: string;
}

interface PresetCombo {
  decal: string;
  paintFinish: string;
  wheel: string;
  boost: string;
  trail: string;
  colorTheme: string;
  swatchHex: string;
}

interface GeneratedLoadout {
  id: string;
  timestamp: string;
  car: RlCarSpec;
  hitbox: HitboxClassSpec;
  decal: string;
  paintFinish: string;
  wheel: string;
  boost: string;
  trail: string;
  colorTheme: string;
  swatchHex: string;
  challenge: RlChallenge;
}

type LockKey = 'car' | 'decal' | 'wheel' | 'boost' | 'trail' | 'challenge';

const LICENSED_NO_DECAL_CAR_IDS = new Set([
  'batmobile-16',
  'skyline',
  'battle-bus',
  'dodge-charger',
]);

const DECAL_IDEAS = [
  'Interstellar (Clean Fade)',
  'Mainframe (Cyber Grid)',
  'Shisa / Stripes (Esports Clean)',
  'Anodized Matte Minimal',
  '20XX (Dual-Tone Ripple)',
  'Stipple Gait (Dark Pulse)',
  'Heatwave (Edge Glow)',
  'Tidal Stream (Oceanic Flow)',
  'Dissolver (Molten Contrast)',
  'Dune Racer / Ombre (Two-Tone)',
  'Huntress (Neon Outline)',
  'Slurpee / Pearlescent Stock',
];

const PAINT_FINISH_IDEAS = [
  'Anodized Pearl (Primary) + Matte (Accent)',
  'Matte (Primary) + Anodized Gold (Accent)',
  'Pearlescent Matte + Metallic Smooth',
  'Satin (Primary) + Semigloss (Accent)',
  'Toon Matte + Brushed Metal',
  'Metallic Pearl + Sun-Damaged Dark',
];

const WHEEL_IDEAS = [
  'Cristianos (Classic Pro)',
  'Black Dieci (Stealth Clean)',
  'White Zombas (Bright Minimal)',
  'Black OEM (Matte Rim)',
  'Goldstones / Alpha Wheels (Gold Flex)',
  'Astro-CSX (Sleek Street)',
  'Tunica (Low-Profile Track)',
  'Hypnotik (Swirl Match)',
  'Draco (Aggressive Tread)',
  'Vortex / Stern (Classic Spoken)',
  'Infinium (Dual Neon Ring)',
  'Glaive Inverted (Razor Blade)',
];

const BOOST_IDEAS = [
  'Standard / Alpha Boost (Classic Gold)',
  'Black Standard (Low-Profile)',
  'Sparkles (Crisp Pro Minimal)',
  'Ion / Titanium White Ion',
  'Thermal / Flamethrower (Bold Plume)',
  'Lightning (Electric Streak)',
  'Helios (RLCS Clean)',
  'Faded Cosmos (Cosmic Trail)',
  'Bubble / Plasma (Retro Arcade)',
  'Pixel Fire (8-Bit Retro)',
];

const TRAIL_IDEAS = [
  'Classic / Lightspeed (Thin Line)',
  'Luminous (Bright Streak)',
  'Laser Wave III (Sharp Neon)',
  'Tachyon III (Slim Metallic)',
  'Zigzag (Electric Cut)',
  'Blazer (Fiery Edge)',
  'Truth Beam (Clean White)',
  'EQ (Pulse Bars)',
];

const COLOR_THEMES: Array<{ name: string; hex: string }> = [
  { name: 'Cobalt & Sky Cyan', hex: '#38bdf8' },
  { name: 'Crimson & Gold Anodized', hex: '#f43f5e' },
  { name: 'Emerald & Carbon Matte', hex: '#10b981' },
  { name: 'Violet & Magenta Pearl', hex: '#a855f7' },
  { name: 'Solar Amber & Obsidian', hex: '#f59e0b' },
  { name: 'Glacier White & Charcoal', hex: '#e4e4e7' },
  { name: 'Mint Lime & Deep Navy', hex: '#84cc16' },
  { name: 'Sunset Coral & Indigo', hex: '#fb7185' },
];

const CHALLENGES_POOL: RlChallenge[] = [
  // Easy / Warmup
  {
    id: 'small-pads-only',
    title: 'Small Pads Only (No 100 Orbs)',
    description: 'Play an entire match collecting only 12-boost small pads—never touch a 100-boost corner or midfield orb.',
    difficulty: 'easy',
    ruleTip: 'Stick to the central rotation lane (3 small pads = 36 boost) so you stay goal-side.',
  },
  {
    id: 'only-powershots',
    title: 'Only Powershots on Net',
    description: 'Every shot on target must be a half-volley or boomed clear right after the ball bounces.',
    difficulty: 'easy',
    ruleTip: 'Wait a split second behind the bounce and flip directly into the ball’s lower equator.',
  },
  {
    id: 'backpost-discipline',
    title: 'Strict Backpost Anchor',
    description: 'Every defensive rotation must curve cleanly behind the far goalpost before stepping out to challenge.',
    difficulty: 'easy',
    ruleTip: 'Never cut mid-line when a teammate is already shadowing in the corner.',
  },
  {
    id: 'quick-chat-comms',
    title: 'Pass-First Playmaker',
    description: 'Score or assist at least 2 team goals from midfield infield passes or backboard centers.',
    difficulty: 'easy',
    ruleTip: 'Look up early for your teammate before automatically booming the ball forward.',
  },

  // Medium / Ranked
  {
    id: 'win-with-merc',
    title: 'Win a Match with the Merc',
    description: 'Equip the Merc (tallest 63.16 uu roof hitbox) and win a ranked or casual match while winning 5+ 50/50 challenges.',
    difficulty: 'medium',
    ruleTip: 'Use Merc’s massive vertical roof profile to stuff low flicks and dunk opponents head-on.',
  },
  {
    id: 'aerial-goal-required',
    title: 'Crossbar Aerial Finisher',
    description: 'Score at least 1 goal where contact happens above crossbar height without touching the floor.',
    difficulty: 'medium',
    ruleTip: 'Fast-aerial early with 40+ boost when the ball pops high off the enemy backboard.',
  },
  {
    id: 'zero-demo-cleanup',
    title: 'No-Boost Recovery Save',
    description: 'Make a goal-line save with under 24 boost using wavedashes and single-jump positioning.',
    difficulty: 'medium',
    ruleTip: 'Hold Powerslide as you land from walls to preserve momentum without burning boost.',
  },
  {
    id: 'flick-master',
    title: 'Dribble & Flick Finisher',
    description: 'Carry the ball on your roof for at least 1.5 seconds and score a 45° or front-flip flick.',
    difficulty: 'medium',
    ruleTip: 'Match ball speed before popping the nose cleanly under the center of mass.',
  },
  {
    id: 'demo-playmaker',
    title: 'Bump & Demo Assist',
    description: 'Create an open-net goal for yourself or a teammate by bumping or demolishing the goalie during rotation.',
    difficulty: 'medium',
    ruleTip: 'Check your defender’s corner exit timing right after centering the ball.',
  },

  // Hard / Chaos
  {
    id: 'no-boost-match',
    title: 'Zero Boost Challenge (0% Tank)',
    description: 'Unbind Boost (or keep 0 boost intentionally) for an entire match and win purely on flips, wavedashes, and positional reads.',
    difficulty: 'hard',
    ruleTip: 'Chain diagonal flips for supersonic speed and conserve every ounce of momentum through curves.',
  },
  {
    id: 'reverse-goal',
    title: 'Reverse-Gear Goal Scorer',
    description: 'Score a goal while driving backwards in reverse (or half-flipping into reverse finish).',
    difficulty: 'hard',
    ruleTip: 'Tap reverse early on an open breakaway or clean up a slow goal-line bounce.',
  },
  {
    id: 'ceiling-or-reset',
    title: 'Ceiling Shot / Flip Reset Attempt',
    description: 'Score using a ceiling drop-shot or flip reset touch off the side wall in a live match.',
    difficulty: 'hard',
    ruleTip: 'Pop the ball softly toward midfield off the wall rather than booming it straight to the defender.',
  },
  {
    id: 'camera-swap-chaos',
    title: 'Max Distance + Ball-Cam Lock',
    description: 'Finish a full game without toggling off Ball Cam (even when grabbing corner boost or dribbling).',
    difficulty: 'hard',
    ruleTip: 'Line up boost pads purely from peripheral memory while keeping eyes locked on the play.',
  },
];

function pickRandom<T>(arr: T[], exclude?: T): T {
  if (arr.length <= 1) return arr[0];
  const filtered = exclude ? arr.filter((item) => item !== exclude) : arr;
  const source = filtered.length > 0 ? filtered : arr;
  return source[Math.floor(Math.random() * source.length)];
}

function getHitboxById(id: HitboxClassSpec['id']): HitboxClassSpec {
  return RL_HITBOXES.find((h) => h.id === id) || RL_HITBOXES[0];
}

function createLoadout(
  hitboxFilter: 'all' | HitboxClassSpec['id'],
  difficultyFilter: ChallengeDifficulty,
  prev?: GeneratedLoadout,
  locks?: Record<LockKey, boolean>
): GeneratedLoadout {
  const carPool =
    hitboxFilter === 'all'
      ? RL_CARS_DATABASE
      : RL_CARS_DATABASE.filter((c) => c.hitboxId === hitboxFilter);

  const challengePool =
    difficultyFilter === 'all'
      ? CHALLENGES_POOL
      : CHALLENGES_POOL.filter((ch) => ch.difficulty === difficultyFilter);

  const chosenCar =
    locks?.car && prev ? prev.car : pickRandom(carPool, prev?.car);
  const isLicensedBody = LICENSED_NO_DECAL_CAR_IDS.has(chosenCar.id);
  const wasLicensedBody = prev ? LICENSED_NO_DECAL_CAR_IDS.has(prev.car.id) : false;

  const chosenTheme =
    locks?.decal && prev
      ? { name: prev.colorTheme, hex: prev.swatchHex }
      : pickRandom(COLOR_THEMES);

  const decal = isLicensedBody
    ? 'OEM / Licensed Body Only (No Universal Decals)'
    : locks?.decal && prev && !wasLicensedBody
    ? prev.decal
    : pickRandom(DECAL_IDEAS, prev?.decal);

  const paintFinish = isLicensedBody
    ? 'Locked OEM / Body-Specific Finishes Only'
    : locks?.decal && prev && !wasLicensedBody
    ? prev.paintFinish
    : pickRandom(PAINT_FINISH_IDEAS, prev?.paintFinish);

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    car: chosenCar,
    hitbox: getHitboxById(chosenCar.hitboxId),
    decal,
    paintFinish,
    wheel: locks?.wheel && prev ? prev.wheel : pickRandom(WHEEL_IDEAS, prev?.wheel),
    boost: locks?.boost && prev ? prev.boost : pickRandom(BOOST_IDEAS, prev?.boost),
    trail: locks?.trail && prev ? prev.trail : pickRandom(TRAIL_IDEAS, prev?.trail),
    colorTheme: chosenTheme.name,
    swatchHex: chosenTheme.hex,
    challenge:
      locks?.challenge && prev
        ? prev.challenge
        : pickRandom(challengePool, prev?.challenge),
  };
}

export default function RocketLeagueRandomCarGenerator() {
  const [hitboxFilter, setHitboxFilter] = useState<'all' | HitboxClassSpec['id']>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<ChallengeDifficulty>('all');
  const [locks, setLocks] = useState<Record<LockKey, boolean>>({
    car: false,
    decal: false,
    wheel: false,
    boost: false,
    trail: false,
    challenge: false,
  });

  const [current, setCurrent] = useState<GeneratedLoadout>(() =>
    createLoadout('all', 'all')
  );
  const [history, setHistory] = useState<GeneratedLoadout[]>([]);
  const [copied, setCopied] = useState(false);

  const handleRollAll = () => {
    setHistory((prev) => [current, ...prev].slice(0, 8));
    setCurrent((prev) => createLoadout(hitboxFilter, difficultyFilter, prev, locks));
  };

  const handleRerollSingle = (slot: LockKey) => {
    const tempLocks: Record<LockKey, boolean> = {
      car: slot !== 'car',
      decal: slot !== 'decal',
      wheel: slot !== 'wheel',
      boost: slot !== 'boost',
      trail: slot !== 'trail',
      challenge: slot !== 'challenge',
    };
    setHistory((prev) => [current, ...prev].slice(0, 8));
    setCurrent((prev) => createLoadout(hitboxFilter, difficultyFilter, prev, tempLocks));
  };

  const toggleLock = (slot: LockKey) => {
    setLocks((prev) => ({ ...prev, [slot]: !prev[slot] }));
  };

  const handleUnlockAll = () => {
    setLocks({
      car: false,
      decal: false,
      wheel: false,
      boost: false,
      trail: false,
      challenge: false,
    });
  };

  const shareText = useMemo(() => {
    return [
      `Rocket League Random Loadout & Challenge`,
      `Car Body: ${current.car.name} (${current.hitbox.name} Hitbox — ${current.hitbox.length}L × ${current.hitbox.width}W × ${current.hitbox.height}H uu)`,
      `Palette & Decal: ${current.colorTheme} | ${current.decal} (${current.paintFinish})`,
      `Wheels: ${current.wheel}`,
      `Boost: ${current.boost}`,
      `Trail: ${current.trail}`,
      `Challenge [${current.challenge.difficulty.toUpperCase()}]: ${current.challenge.title} — ${current.challenge.description}`,
    ].join('\n');
  }, [current]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const lockedCount = Object.values(locks).filter(Boolean).length;

  const diffBadgeClass = (diff: RlChallenge['difficulty']) => {
    if (diff === 'easy') return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300';
    if (diff === 'medium') return 'bg-amber-500/15 border-amber-500/40 text-amber-300';
    return 'bg-rose-500/15 border-rose-500/40 text-rose-300';
  };

  return (
    <div className="space-y-6">
      {/* Control Bar: Filters + Spin + Copy */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Hitbox & Difficulty Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-zinc-400">Hitbox Filter</span>
              <select
                value={hitboxFilter}
                onChange={(e) =>
                  setHitboxFilter(e.target.value as 'all' | HitboxClassSpec['id'])
                }
                className="rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-xs font-semibold text-white focus:border-violet-500 focus:outline-none cursor-pointer"
              >
                <option value="all">Any Hitbox (All 20 Cars)</option>
                {RL_HITBOXES.map((hb) => (
                  <option key={hb.id} value={hb.id}>
                    {hb.name} Hitbox Only
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-zinc-400">Challenge Difficulty</span>
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'easy', label: 'Easy' },
                    { id: 'medium', label: 'Medium' },
                    { id: 'hard', label: 'Hard' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDifficultyFilter(d.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      difficultyFilter === d.id
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {lockedCount > 0 && (
              <button
                type="button"
                onClick={handleUnlockAll}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5" />
                Unlock All ({lockedCount})
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Loadout
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRollAll}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 hover:from-violet-500 hover:to-sky-500 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-violet-600/20 transition-all cursor-pointer"
            >
              <Dices className="w-4 h-4" />
              Randomize Loadout
            </button>
          </div>
        </div>
      </div>

      {/* Main Generated Result: Car Body + Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Car Body Card */}
        <div className="lg:col-span-6 rounded-2xl border border-sky-500/35 bg-gradient-to-br from-sky-950/30 to-zinc-950 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
              <Car className="w-4 h-4" /> Car Body &amp; Hitbox
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleLock('car')}
                className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                  locks.car
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white'
                }`}
                title={locks.car ? 'Unlock car body' : 'Lock car body'}
              >
                {locks.car ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => handleRerollSingle('car')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Reroll
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                {current.car.name}
              </h3>
              <span className="px-2.5 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/40 text-sky-200 text-xs font-bold">
                {current.hitbox.name} Hitbox
              </span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {current.car.handlingFeel}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 p-2.5">
              <div className="text-zinc-400 text-[11px]">Length</div>
              <div className="font-bold text-white">{current.hitbox.length} uu</div>
            </div>
            <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 p-2.5">
              <div className="text-zinc-400 text-[11px]">Width</div>
              <div className="font-bold text-white">{current.hitbox.width} uu</div>
            </div>
            <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 p-2.5">
              <div className="text-zinc-400 text-[11px]">Top Height</div>
              <div className="font-bold text-white">{current.hitbox.topHeight} uu</div>
            </div>
          </div>

          <div className="text-xs text-zinc-400 flex items-center gap-2 pt-1">
            <Shield className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span>{current.car.strengths}</span>
          </div>
        </div>

        {/* Random Challenge Card */}
        <div className="lg:col-span-6 rounded-2xl border border-violet-500/35 bg-gradient-to-br from-violet-950/30 to-zinc-950 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
              <Trophy className="w-4 h-4" /> Match Challenge Rule
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleLock('challenge')}
                className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                  locks.challenge
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white'
                }`}
                title={locks.challenge ? 'Unlock challenge' : 'Lock challenge'}
              >
                {locks.challenge ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : (
                  <Unlock className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleRerollSingle('challenge')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Reroll
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-md border text-[11px] font-bold uppercase ${diffBadgeClass(
                  current.challenge.difficulty
                )}`}
              >
                {current.challenge.difficulty}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                {current.challenge.title}
              </h3>
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed">
              {current.challenge.description}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3 text-xs text-zinc-300 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white">Strategy Tip: </span>
              {current.challenge.ruleTip}
            </div>
          </div>
        </div>
      </div>

      {/* Cosmetic Garage Combo Ideas (Decal/Paint, Wheels, Boost, Trail) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Decal & Paint Finish */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-pink-400" /> Decal &amp; Paint
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleLock('decal')}
                className={`p-1 rounded border cursor-pointer ${
                  locks.decal
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
                title="Lock decal & palette"
              >
                {locks.decal ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => handleRerollSingle('decal')}
                disabled={LICENSED_NO_DECAL_CAR_IDS.has(current.car.id)}
                className={`p-1 rounded bg-zinc-950 border border-zinc-800 ${
                  LICENSED_NO_DECAL_CAR_IDS.has(current.car.id)
                    ? 'text-zinc-600 opacity-50 cursor-not-allowed'
                    : 'text-zinc-400 hover:text-white cursor-pointer'
                }`}
                title={
                  LICENSED_NO_DECAL_CAR_IDS.has(current.car.id)
                    ? 'Licensed body — universal decals disabled'
                    : 'Reroll decal & palette'
                }
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0 border border-white/20"
                style={{ backgroundColor: current.swatchHex }}
              />
              <span className="text-xs font-bold text-white">{current.colorTheme}</span>
              {LICENSED_NO_DECAL_CAR_IDS.has(current.car.id) && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold">
                  Licensed
                </span>
              )}
            </div>
            <div className="text-sm font-bold text-violet-200">{current.decal}</div>
            <div className="text-[11px] text-zinc-400 mt-1">{current.paintFinish}</div>
          </div>
        </div>

        {/* Wheels */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-sky-400" /> Wheels
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleLock('wheel')}
                className={`p-1 rounded border cursor-pointer ${
                  locks.wheel
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
                title="Lock wheels"
              >
                {locks.wheel ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => handleRerollSingle('wheel')}
                className="p-1 rounded bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                title="Reroll wheels"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-white">{current.wheel}</div>
            <div className="text-[11px] text-zinc-400 mt-1">
              Clean wheel profile matched to {current.car.name} wheel wells.
            </div>
          </div>
        </div>

        {/* Boost */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" /> Boost
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleLock('boost')}
                className={`p-1 rounded border cursor-pointer ${
                  locks.boost
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
                title="Lock boost"
              >
                {locks.boost ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => handleRerollSingle('boost')}
                className="p-1 rounded bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                title="Reroll boost"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-white">{current.boost}</div>
            <div className="text-[11px] text-zinc-400 mt-1">
              Audio &amp; trail visibility pairing for aerial reads.
            </div>
          </div>
        </div>

        {/* Trail */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Supersonic Trail
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleLock('trail')}
                className={`p-1 rounded border cursor-pointer ${
                  locks.trail
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
                title="Lock trail"
              >
                {locks.trail ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => handleRerollSingle('trail')}
                className="p-1 rounded bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                title="Reroll trail"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-white">{current.trail}</div>
            <div className="text-[11px] text-zinc-400 mt-1">
              Clean supersonic tire streak without cluttering camera view.
            </div>
          </div>
        </div>
      </div>

      {/* Shareable Summary Box */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/85 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Shareable Combo &amp; Challenge Text
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="text-xs font-semibold text-violet-300 hover:text-violet-200 flex items-center gap-1 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed">
          {shareText}
        </pre>
      </div>

      {/* Recent Rolls History */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <History className="w-4 h-4 text-violet-400" />
            Recent Rolls History ({history.length})
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Click &ldquo;Randomize Loadout&rdquo; or reroll individual slots to build a roll history you can restore anytime.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {history.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono text-zinc-500">{item.timestamp}</span>
                    <span className="font-bold text-white truncate">
                      {item.car.name} ({item.hitbox.name})
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {item.challenge.title} · {item.wheel} · {item.boost}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrent(item)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-semibold text-zinc-200 flex-shrink-0 cursor-pointer"
                >
                  Restore
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
