/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  History,
  Lock,
  RefreshCw,
  Shuffle,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import { BRAWLERS_DATABASE, BrawlerClass, BrawlerSpec } from './BrawlStarsBrawlerCounterPicker';

export type BrawlerRarity = 'Starting / Rare' | 'Super Rare' | 'Epic' | 'Mythic' | 'Legendary';

export type ChallengeDifficulty = 'Casual' | 'Competitive' | 'Hardcore';

interface EnrichedBrawler extends BrawlerSpec {
  rarity: BrawlerRarity;
  gadgets: [string, string];
  starPowers: [string, string];
}

const RARITY_BY_ID: Record<string, BrawlerRarity> = {
  shelly: 'Starting / Rare',
  colt: 'Starting / Rare',
  bull: 'Starting / Rare',
  barley: 'Starting / Rare',
  poco: 'Starting / Rare',
  rosa: 'Starting / Rare',
  'el-primo': 'Starting / Rare',
  dynamike: 'Super Rare',
  rico: 'Super Rare',
  tick: 'Super Rare',
  frank: 'Epic',
  bibi: 'Epic',
  edgar: 'Epic',
  piper: 'Epic',
  angelo: 'Epic',
  belle: 'Epic',
  nani: 'Epic',
  mandy: 'Epic',
  colette: 'Epic',
  emz: 'Epic',
  griff: 'Epic',
  mortis: 'Mythic',
  fang: 'Mythic',
  melodie: 'Mythic',
  surge: 'Legendary',
  chester: 'Legendary',
  spike: 'Legendary',
  leon: 'Legendary',
  kenji: 'Legendary',
  sandy: 'Legendary',
  gale: 'Epic',
  lou: 'Mythic',
  'mr-p': 'Mythic',
  byron: 'Mythic',
  max: 'Mythic',
  buster: 'Mythic',
};

const KIT_LABELS_BY_ID: Record<
  string,
  { gadgets: [string, string]; starPowers: [string, string] }
> = {
  shelly: {
    gadgets: ['Fast Forward', 'Clay Pigeons'],
    starPowers: ['Shell Shock', 'Band-Aid'],
  },
  colt: {
    gadgets: ['Speedloader', 'Silver Bullet'],
    starPowers: ['Slick Boots', 'Magnum Special'],
  },
  frank: {
    gadgets: ['Active Noise Canceling', 'Irresistible Attraction'],
    starPowers: ['Power Grab', 'Sponge'],
  },
  edgar: {
    gadgets: ['Let’s Fly', 'Hardcore'],
    starPowers: ['Hard Landing', 'Fisticuffs'],
  },
  piper: {
    gadgets: ['Auto Aimer', 'Homemade Recipe'],
    starPowers: ['Ambush', 'Snappy Sniping'],
  },
  mortis: {
    gadgets: ['Combo Spinner', 'Survival Shovel'],
    starPowers: ['Creepy Harvest', 'Coiled Snake'],
  },
  gale: {
    gadgets: ['Spring Ejector', 'Twister'],
    starPowers: ['Blustery Blow', 'Freezing Snow'],
  },
  colette: {
    gadgets: ['Na-ah!', 'Gotcha!'],
    starPowers: ['Push It', 'Mass Tax'],
  },
  dynamike: {
    gadgets: ['Fidget Spinner', 'Satchel Charge'],
    starPowers: ['Dyna-Jump', 'Demolition'],
  },
  leon: {
    gadgets: ['Clone Projector', 'Lollipop Drop'],
    starPowers: ['Smoke Trails', 'Invisiheal'],
  },
  surge: {
    gadgets: ['Power Surge', 'Power Shield'],
    starPowers: ['To the Max!', 'Serve Ice Cold'],
  },
  fang: {
    gadgets: ['Corn-Fu', 'Roundhouse Kick'],
    starPowers: ['Fresh Kicks', 'Divine Soles'],
  },
};

const ENRICHED_BRAWLERS: EnrichedBrawler[] = BRAWLERS_DATABASE.map((b) => {
  const customKit = KIT_LABELS_BY_ID[b.id];
  return {
    ...b,
    rarity: RARITY_BY_ID[b.id] ?? 'Epic',
    gadgets: customKit?.gadgets ?? [`${b.name} Gadget #1`, `${b.name} Gadget #2`],
    starPowers: customKit?.starPowers ?? [`${b.name} Star Power #1`, `${b.name} Star Power #2`],
  };
});

const GEARS_POOL = [
  'Damage Gear (+15% below 50% HP)',
  'Shield Gear (+900 Shield HP)',
  'Speed Gear (Bush Speed)',
  'Health Gear (+50% Regen)',
  'Vision Gear (2s Bush Reveal)',
  'Gadget Cooldown Gear (-15% CD)',
];

interface ChallengeSpec {
  id: string;
  title: string;
  difficulty: ChallengeDifficulty;
  rule: string;
}

const CHALLENGES: ChallengeSpec[] = [
  {
    id: 'no-auto-aim',
    title: 'Manual Aim Only',
    difficulty: 'Casual',
    rule: 'Every main attack and Super must be manually dragged—no quick-tap auto-aim.',
  },
  {
    id: 'bush-free',
    title: 'Zero Bush Camping',
    difficulty: 'Casual',
    rule: 'You may pass through grass only while moving; never wait inside bushes to ambush.',
  },
  {
    id: 'save-super',
    title: 'Finisher Super Only',
    difficulty: 'Casual',
    rule: 'Use your Super exclusively to secure a knockout, goal, or objective save.',
  },
  {
    id: 'star-player-win',
    title: 'Star Player Win',
    difficulty: 'Competitive',
    rule: 'Win a 3v3 match while finishing as Star Player on the end screen.',
  },
  {
    id: 'zero-deaths',
    title: 'Flawless Clean Sheet',
    difficulty: 'Competitive',
    rule: 'Win the match with zero deaths—retreat and heal rather than trading.',
  },
  {
    id: 'no-gadget',
    title: 'No Gadget Allowed',
    difficulty: 'Competitive',
    rule: 'Win a full match without activating your Gadget button even once.',
  },
  {
    id: 'no-hypercharge',
    title: 'Pure Base Kit Run',
    difficulty: 'Hardcore',
    rule: 'Win without popping Hypercharge or Gadget; rely strictly on positioning and base Super.',
  },
  {
    id: 'pacifist-ball',
    title: 'Objective Specialist',
    difficulty: 'Hardcore',
    rule: 'Score both Brawl Ball goals or hold 10 Gems at countdown without chasing extra kills.',
  },
  {
    id: 'double-down',
    title: '2-Win Streak Lock',
    difficulty: 'Hardcore',
    rule: 'Keep this exact randomized brawler + kit loadout until you win two consecutive games.',
  },
];

const CLASS_OPTIONS: Array<'All' | BrawlerClass> = [
  'All',
  'Tank',
  'Assassin',
  'Marksman',
  'Damage Dealer',
  'Controller',
  'Artillery',
  'Support',
];

const RARITY_OPTIONS: Array<'All' | BrawlerRarity> = [
  'All',
  'Starting / Rare',
  'Super Rare',
  'Epic',
  'Mythic',
  'Legendary',
];

const DIFFICULTY_OPTIONS: Array<'All' | ChallengeDifficulty> = [
  'All',
  'Casual',
  'Competitive',
  'Hardcore',
];

interface KitCombo {
  gadget: string;
  starPower: string;
  gears: [string, string];
}

interface RollEntry {
  id: number;
  brawler: EnrichedBrawler;
  kit: KitCombo;
  challenge: ChallengeSpec;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function pickTwoGears(): [string, string] {
  const copy = [...GEARS_POOL];
  const idx1 = Math.floor(Math.random() * copy.length);
  const first = copy.splice(idx1, 1)[0];
  const second = pickRandom(copy);
  return [first, second];
}

export default function BrawlStarsRandomBrawlerGenerator() {
  const [classFilter, setClassFilter] = useState<'All' | BrawlerClass>('All');
  const [rarityFilter, setRarityFilter] = useState<'All' | BrawlerRarity>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | ChallengeDifficulty>('All');

  const [lockBrawler, setLockBrawler] = useState(false);
  const [lockKit, setLockKit] = useState(false);
  const [lockChallenge, setLockChallenge] = useState(false);

  const [brawler, setBrawler] = useState<EnrichedBrawler>(ENRICHED_BRAWLERS[0]);
  const [kit, setKit] = useState<KitCombo>({
    gadget: ENRICHED_BRAWLERS[0].gadgets[0],
    starPower: ENRICHED_BRAWLERS[0].starPowers[0],
    gears: [GEARS_POOL[0], GEARS_POOL[1]],
  });
  const [challenge, setChallenge] = useState<ChallengeSpec>(CHALLENGES[3]);
  const [history, setHistory] = useState<RollEntry[]>([]);
  const [copied, setCopied] = useState(false);

  const brawlerPool = useMemo(() => {
    const filtered = ENRICHED_BRAWLERS.filter((b) => {
      if (classFilter !== 'All' && b.brawlerClass !== classFilter) return false;
      if (rarityFilter !== 'All' && b.rarity !== rarityFilter) return false;
      return true;
    });
    return filtered.length > 0 ? filtered : ENRICHED_BRAWLERS;
  }, [classFilter, rarityFilter]);

  const challengePool = useMemo(() => {
    const filtered = CHALLENGES.filter(
      (c) => difficultyFilter === 'All' || c.difficulty === difficultyFilter
    );
    return filtered.length > 0 ? filtered : CHALLENGES;
  }, [difficultyFilter]);

  const pushHistory = (nextBrawler: EnrichedBrawler, nextKit: KitCombo, nextChallenge: ChallengeSpec) => {
    setHistory((prev) => [
      { id: Date.now() + Math.floor(Math.random() * 1000), brawler: nextBrawler, kit: nextKit, challenge: nextChallenge },
      ...prev.slice(0, 9),
    ]);
  };

  const rollAll = () => {
    const nextBrawler = lockBrawler ? brawler : pickRandom(brawlerPool);
    const nextKit: KitCombo = lockKit
      ? kit
      : {
          gadget: pickRandom(nextBrawler.gadgets),
          starPower: pickRandom(nextBrawler.starPowers),
          gears: pickTwoGears(),
        };
    const nextChallenge = lockChallenge ? challenge : pickRandom(challengePool);

    setBrawler(nextBrawler);
    setKit(nextKit);
    setChallenge(nextChallenge);
    pushHistory(nextBrawler, nextKit, nextChallenge);
  };

  const rerollBrawlerOnly = () => {
    if (lockBrawler) return;
    const nextBrawler = pickRandom(brawlerPool);
    const nextKit: KitCombo = lockKit
      ? kit
      : {
          gadget: pickRandom(nextBrawler.gadgets),
          starPower: pickRandom(nextBrawler.starPowers),
          gears: pickTwoGears(),
        };
    setBrawler(nextBrawler);
    setKit(nextKit);
    pushHistory(nextBrawler, nextKit, challenge);
  };

  const rerollKitOnly = () => {
    if (lockKit) return;
    const nextKit: KitCombo = {
      gadget: pickRandom(brawler.gadgets),
      starPower: pickRandom(brawler.starPowers),
      gears: pickTwoGears(),
    };
    setKit(nextKit);
    pushHistory(brawler, nextKit, challenge);
  };

  const rerollChallengeOnly = () => {
    if (lockChallenge) return;
    const nextChallenge = pickRandom(challengePool);
    setChallenge(nextChallenge);
    pushHistory(brawler, kit, nextChallenge);
  };

  const resultSummaryText = useMemo(
    () =>
      [
        `Brawl Stars Randomizer Loadout`,
        `Brawler: ${brawler.name} (${brawler.brawlerClass} · ${brawler.rarity} · ${brawler.range} Range)`,
        `Gadget: ${kit.gadget}`,
        `Star Power: ${kit.starPower}`,
        `Gears: ${kit.gears[0]} + ${kit.gears[1]}`,
        `Challenge [${challenge.difficulty}]: ${challenge.title} — ${challenge.rule}`,
      ].join('\n'),
    [brawler, kit, challenge]
  );

  const handleCopy = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(resultSummaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Filters & Main Roll Action */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-zinc-400 block">
              Class Filter ({brawlerPool.length} matching)
            </span>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value as 'All' | BrawlerClass)}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-white font-semibold focus:border-amber-500 focus:outline-none"
            >
              {CLASS_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Classes' : c}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-zinc-400 block">Rarity Filter</span>
            <select
              value={rarityFilter}
              onChange={(e) => setRarityFilter(e.target.value as 'All' | BrawlerRarity)}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-white font-semibold focus:border-amber-500 focus:outline-none"
            >
              {RARITY_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Rarities' : r}
                </option>
              ))}
            </select>
          </label>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-zinc-400 block">Challenge Difficulty</span>
            <div className="flex gap-1.5">
              {DIFFICULTY_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficultyFilter(d)}
                  className={`flex-1 py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    difficultyFilter === d
                      ? 'bg-amber-500 border-amber-400 text-zinc-950'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={rollAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-4 h-4" />
            <span>Roll Random Brawler &amp; Challenge</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied Result</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Loadout &amp; Challenge</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3-Card Output: Brawler, Kit Loadout, Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: Brawler */}
        <div className="rounded-2xl border border-amber-500/30 bg-zinc-900/80 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-400">01. Random Brawler</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLockBrawler((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    lockBrawler
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {lockBrawler ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  <span>{lockBrawler ? 'Locked' : 'Lock'}</span>
                </button>
                <button
                  type="button"
                  onClick={rerollBrawlerOnly}
                  disabled={lockBrawler}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white disabled:opacity-40 text-[11px] font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reroll</span>
                </button>
              </div>
            </div>

            <div>
              <div className="text-2xl font-extrabold text-white">{brawler.name}</div>
              <div className="text-xs text-zinc-400 mt-1">
                {brawler.brawlerClass} · {brawler.rarity} · {brawler.range} Range
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-300">
              <div className="font-semibold text-white mb-1">{brawler.roleLabel}</div>
              <p className="text-zinc-400">{brawler.counterTip}</p>
            </div>
          </div>
        </div>

        {/* Card 2: Gadget / Star Power / Gears */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-400">
                02. Gadget, Star Power &amp; Gears
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLockKit((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    lockKit
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {lockKit ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  <span>{lockKit ? 'Locked' : 'Lock'}</span>
                </button>
                <button
                  type="button"
                  onClick={rerollKitOnly}
                  disabled={lockKit}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white disabled:opacity-40 text-[11px] font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reroll</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-zinc-400">Gadget</div>
                <div className="text-sm font-bold text-emerald-300 mt-0.5">{kit.gadget}</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-zinc-400">Star Power</div>
                <div className="text-sm font-bold text-amber-300 mt-0.5">{kit.starPower}</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-zinc-400">2 Random Gears</div>
                <div className="text-xs font-semibold text-sky-300 mt-1 space-y-0.5">
                  <div>1. {kit.gears[0]}</div>
                  <div>2. {kit.gears[1]}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Random Challenge */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-400">03. Random Challenge</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLockChallenge((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    lockChallenge
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {lockChallenge ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  <span>{lockChallenge ? 'Locked' : 'Lock'}</span>
                </button>
                <button
                  type="button"
                  onClick={rerollChallengeOnly}
                  disabled={lockChallenge}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white disabled:opacity-40 text-[11px] font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reroll</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-violet-400 shrink-0" />
                  <span>{challenge.title}</span>
                </h3>
                <span
                  className={`text-xs font-bold ${
                    challenge.difficulty === 'Hardcore'
                      ? 'text-rose-400'
                      : challenge.difficulty === 'Competitive'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                  }`}
                >
                  {challenge.difficulty}
                </span>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs text-zinc-300 leading-relaxed">
                {challenge.rule}
              </div>
            </div>

            <pre className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-[11px] text-zinc-400 font-mono whitespace-pre-wrap leading-relaxed">
              {resultSummaryText}
            </pre>
          </div>
        </div>
      </div>

      {/* Roll History */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" />
            <span>Recent Roll History ({history.length}/10)</span>
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Click Roll Random Brawler &amp; Challenge above to record your recent rolled builds and
            challenge rules.
          </p>
        ) : (
          <div className="space-y-2">
            {history.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-bold text-white">
                    <span className="font-mono text-zinc-500 mr-2 tabular-nums">#{idx + 1}</span>
                    {item.brawler.name}{' '}
                    <span className="font-normal text-zinc-400">
                      ({item.brawler.brawlerClass} · {item.brawler.rarity})
                    </span>
                  </div>
                  <div className="text-zinc-400 truncate">
                    {item.kit.gadget} · {item.kit.starPower} · {item.challenge.title} [
                    {item.challenge.difficulty}]
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBrawler(item.brawler);
                    setKit(item.kit);
                    setChallenge(item.challenge);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold cursor-pointer shrink-0 self-start sm:self-auto"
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
