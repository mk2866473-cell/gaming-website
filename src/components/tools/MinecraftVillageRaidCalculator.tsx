/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Gem,
  Info,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';

export type RaidDifficulty = 'easy' | 'normal' | 'hard';
export type BadOmenLevel = 1 | 2 | 3 | 4 | 5;

export interface RaidDifficultyMeta {
  id: RaidDifficulty;
  name: string;
  waveRangeLabel: string;
  description: string;
  baseWaves: number;
  maxWaves: number;
}

export const RAID_DIFFICULTIES: Record<RaidDifficulty, RaidDifficultyMeta> = {
  easy: {
    id: 'easy',
    name: 'Easy',
    waveRangeLabel: '3–5 waves',
    description: 'Shortest raid length; lighter illager pressure and fewer late-wave bosses.',
    baseWaves: 3,
    maxWaves: 5,
  },
  normal: {
    id: 'normal',
    name: 'Normal',
    waveRangeLabel: '5–7 waves',
    description: 'Balanced mid-to-late waves including Ravagers from Wave 3 and Evokers in late waves.',
    baseWaves: 5,
    maxWaves: 7,
  },
  hard: {
    id: 'hard',
    name: 'Hard',
    waveRangeLabel: '7–8 waves',
    description: 'Longest standard Java raid with heavy Ravager, Witch, and Evoker presence in Waves 5–8.',
    baseWaves: 7,
    maxWaves: 8,
  },
};

export interface IllagerUnitInfo {
  id: 'pillager' | 'vindicator' | 'ravager' | 'witch' | 'evoker';
  name: string;
  appears: boolean;
  fromWaveLabel: string;
  presenceRangeNote: string;
  notableDrops: string;
}

export interface RaidWaveRow {
  wave: number;
  isFinalWave: boolean;
  pillagers: boolean;
  vindicators: boolean;
  witches: boolean;
  ravagers: boolean;
  evokers: boolean;
  approxMobRange: string;
  waveSummary: string;
}

export interface RaidCalculationResult {
  valid: boolean;
  error?: string;
  difficulty: RaidDifficulty;
  difficultyMeta: RaidDifficultyMeta;
  badOmenLevel: BadOmenLevel;
  romanLevel: string;
  totalWaves: number;
  heroDiscountApproxPct: number;
  enemyRoster: IllagerUnitInfo[];
  waveRows: RaidWaveRow[];
  approxEmeraldsRange: string;
  approxTotemsRange: string;
  approxSaddlesNote: string;
  waveProgressionSummary: {
    phase: string;
    waves: string;
    summary: string;
  }[];
}

const ROMAN_LEVELS: Record<BadOmenLevel, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
};

/**
 * Standard Java wave counts matching:
 * - Easy: 3 (Bad Omen I) up to 5 (Bad Omen V)
 * - Normal: 5 (Bad Omen I) up to 7 (Bad Omen V)
 * - Hard: 7 (Bad Omen I) up to 8 (Bad Omen II-V)
 */
export function getStandardJavaWaveCount(
  difficulty: RaidDifficulty,
  badOmenLevel: BadOmenLevel
): number {
  if (difficulty === 'easy') {
    if (badOmenLevel === 1) return 3;
    if (badOmenLevel <= 3) return 4;
    return 5;
  }
  if (difficulty === 'normal') {
    if (badOmenLevel === 1) return 5;
    if (badOmenLevel <= 3) return 6;
    return 7;
  }
  // Hard: 7 at Bad Omen I, 8 at Bad Omen II-V
  return badOmenLevel === 1 ? 7 : 8;
}

/**
 * Hero of the Village discount scales ~30% (Level I) to ~55% (Level V):
 * 30% + (level - 1) * 6.25% = 30%, 36.25%, 42.5%, 48.75%, 55% (approx.)
 */
export function getApproxHeroDiscountPct(badOmenLevel: BadOmenLevel): number {
  return Number((30 + (badOmenLevel - 1) * 6.25).toFixed(1));
}

export function calculateVillageRaid(
  difficulty: RaidDifficulty,
  badOmenLevelInput: number
): RaidCalculationResult {
  const meta = RAID_DIFFICULTIES[difficulty] || RAID_DIFFICULTIES.normal;

  if (
    !Number.isFinite(badOmenLevelInput) ||
    !Number.isInteger(badOmenLevelInput) ||
    badOmenLevelInput < 1 ||
    badOmenLevelInput > 5
  ) {
    return {
      valid: false,
      error: 'Bad Omen level must be a whole number from 1 to 5.',
      difficulty,
      difficultyMeta: meta,
      badOmenLevel: 1,
      romanLevel: 'I',
      totalWaves: meta.baseWaves,
      heroDiscountApproxPct: 30,
      enemyRoster: [],
      waveRows: [],
      approxEmeraldsRange: '~15–40',
      approxTotemsRange: '~1–2',
      approxSaddlesNote: 'Approx. 0–2 saddles',
      waveProgressionSummary: [],
    };
  }

  const badOmenLevel = badOmenLevelInput as BadOmenLevel;
  const totalWaves = getStandardJavaWaveCount(difficulty, badOmenLevel);
  const heroDiscountApproxPct = getApproxHeroDiscountPct(badOmenLevel);

  const ravagersAppear = difficulty !== 'easy' ? totalWaves >= 3 : totalWaves >= 5;
  const evokersAppear = totalWaves >= 5;
  const witchesAppear = totalWaves >= 3;

  const enemyRoster: IllagerUnitInfo[] = [
    {
      id: 'pillager',
      name: 'Pillager',
      appears: true,
      fromWaveLabel: 'Wave 1+',
      presenceRangeNote: 'Core ranged raiders in every wave (approx. 3–7+ per wave depending on wave/difficulty).',
      notableDrops: 'Crossbows (chance), Emeralds (approx. 0–1+)',
    },
    {
      id: 'vindicator',
      name: 'Vindicator',
      appears: true,
      fromWaveLabel: difficulty === 'easy' ? 'Wave 2+' : 'Wave 1+',
      presenceRangeNote: 'Fast melee axe raiders; few early on, more frequent in mid/late waves (approx. 1–5+ per wave).',
      notableDrops: 'Emeralds (approx. 0–2+), Iron Axes (chance)',
    },
    {
      id: 'witch',
      name: 'Witch',
      appears: witchesAppear,
      fromWaveLabel: witchesAppear ? (difficulty === 'hard' ? 'Wave 3+' : 'Wave 3–4+') : 'Not in 3-wave raids',
      presenceRangeNote: witchesAppear
        ? 'Support raiders throwing splash healing/harming potions (approx. 0–3 per wave).'
        : 'Usually absent when total waves are capped at 3.',
      notableDrops: 'Redstone, Glowstone, Sugar, Bottles (approx. ranges)',
    },
    {
      id: 'ravager',
      name: 'Ravager',
      appears: ravagersAppear,
      fromWaveLabel:
        difficulty === 'easy'
          ? ravagersAppear
            ? 'Wave 5 (late bonus)'
            : 'Rare/None in Waves 1–4'
          : 'Wave 3+',
      presenceRangeNote:
        difficulty === 'easy'
          ? 'Minimal presence on Easy; mainly an issue if reaching Wave 5.'
          : 'Heavy siege beasts charging from Wave 3 onward, sometimes ridden by illagers (approx. 1–2+ per wave).',
      notableDrops: '1 Saddle per Ravager (approx. 1–5 total on Normal/Hard)',
    },
    {
      id: 'evoker',
      name: 'Evoker',
      appears: evokersAppear,
      fromWaveLabel: evokersAppear ? 'Wave 5+' : 'Does not spawn (< 5 waves)',
      presenceRangeNote: evokersAppear
        ? 'Summons Vexes & fang attacks in late waves (approx. 1–2+ per late wave).'
        : 'Does not spawn in 3–4 wave Easy raids.',
      notableDrops: 'Totem of Undying (~1 per Evoker), Emeralds',
    },
  ];

  let approxEmeraldsRange = '~5–18';
  let approxTotemsRange = '0 (no Evokers in Waves 1–4)';
  let approxSaddlesNote = 'Approx. 0–1 saddles';

  if (difficulty === 'easy') {
    approxEmeraldsRange = totalWaves >= 5 ? '~10–28' : '~5–18';
    approxTotemsRange = totalWaves >= 5 ? '~0–1 (approx. range, late wave only)' : '0 (Evokers spawn Wave 5+)';
    approxSaddlesNote = totalWaves >= 5 ? 'Approx. 0–1 saddles' : '0 saddles (Ravagers rarely spawn on Easy 1–4)';
  } else if (difficulty === 'normal') {
    approxEmeraldsRange = totalWaves >= 7 ? '~20–50+' : '~15–40';
    approxTotemsRange = totalWaves >= 7 ? '~1–3 (approx. range)' : '~1–2 (approx. range)';
    approxSaddlesNote = 'Approx. 1–3 saddles from Wave 3+ Ravagers';
  } else {
    approxEmeraldsRange = totalWaves >= 8 ? '~35–85+' : '~30–70+';
    approxTotemsRange = totalWaves >= 8 ? '~3–5+ (approx. range)' : '~2–4 (approx. range)';
    approxSaddlesNote = 'Approx. 2–5+ saddles from Wave 3–8 Ravagers';
  }

  const waveProgressionSummary: RaidCalculationResult['waveProgressionSummary'] = [
    {
      phase: 'Early Waves',
      waves: totalWaves >= 3 ? 'Waves 1–2' : `Waves 1–${totalWaves}`,
      summary:
        difficulty === 'easy'
          ? 'Mostly Pillagers with light Vindicator support starting around Wave 2.'
          : 'Pillagers and Vindicators establish perimeter pressure; no Ravagers or Evokers yet.',
    },
  ];

  if (totalWaves >= 3) {
    waveProgressionSummary.push({
      phase: 'Mid-Raid Escalation',
      waves: totalWaves >= 5 ? 'Waves 3–4' : `Waves 3–${totalWaves}`,
      summary:
        difficulty === 'easy'
          ? 'Larger Pillager/Vindicator groups with occasional Witch potion support.'
          : 'Ravagers enter from Wave 3 alongside Witches, Pillagers, and Vindicators.',
    });
  }

  if (totalWaves >= 5) {
    waveProgressionSummary.push({
      phase: 'Late & Bonus Waves',
      waves: totalWaves === 5 ? 'Wave 5' : `Waves 5–${totalWaves}`,
      summary:
        'Evokers join (summoning Vexes and dropping Totems) alongside Ravager riders and peak illager density.',
    });
  }

  const waveRows: RaidWaveRow[] = Array.from({ length: totalWaves }, (_, i) => {
    const wave = i + 1;
    const isFinalWave = wave === totalWaves;
    const pillagers = true;
    const vindicators = difficulty === 'easy' ? wave >= 2 : true;
    const witches = difficulty === 'hard' ? wave >= 3 : wave >= 4;
    const ravagers = difficulty === 'easy' ? wave >= 5 : wave >= 3;
    const evokers = wave >= 5;

    let approxMobRange = '~4–7 mobs (approx.)';
    if (difficulty === 'easy') {
      approxMobRange = wave <= 2 ? '~3–6 mobs (approx.)' : '~5–9 mobs (approx.)';
    } else if (difficulty === 'normal') {
      approxMobRange =
        wave <= 2
          ? '~5–8 mobs (approx.)'
          : wave <= 4
            ? '~7–11 mobs (approx.)'
            : '~9–14+ mobs (approx.)';
    } else {
      approxMobRange =
        wave <= 2
          ? '~6–10 mobs (approx.)'
          : wave <= 4
            ? '~9–14 mobs (approx.)'
            : '~12–18+ mobs (approx.)';
    }

    const activeNames: string[] = [];
    if (pillagers) activeNames.push('Pillagers');
    if (vindicators) activeNames.push('Vindicators');
    if (witches) activeNames.push('Witches');
    if (ravagers) activeNames.push('Ravagers');
    if (evokers) activeNames.push('Evokers');

    let waveSummary = activeNames.join(', ');
    if (evokers) {
      waveSummary += ' · Totem chance (approx.)';
    } else if (ravagers) {
      waveSummary += ' · Siege wave';
    }

    return {
      wave,
      isFinalWave,
      pillagers,
      vindicators,
      witches,
      ravagers,
      evokers,
      approxMobRange,
      waveSummary,
    };
  });

  return {
    valid: true,
    difficulty,
    difficultyMeta: meta,
    badOmenLevel,
    romanLevel: ROMAN_LEVELS[badOmenLevel],
    totalWaves,
    heroDiscountApproxPct,
    enemyRoster,
    waveRows,
    approxEmeraldsRange,
    approxTotemsRange,
    approxSaddlesNote,
    waveProgressionSummary,
  };
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function MinecraftVillageRaidCalculator() {
  const [difficulty, setDifficulty] = useState<RaidDifficulty>('normal');
  const [badOmenText, setBadOmenText] = useState<string>('1');

  const parsedBadOmen = parseNumStrict(badOmenText);
  const isBadOmenValid =
    Number.isFinite(parsedBadOmen) &&
    Number.isInteger(parsedBadOmen) &&
    parsedBadOmen >= 1 &&
    parsedBadOmen <= 5;

  const badOmenError = useMemo(() => {
    if (badOmenText.trim() === '') return 'Enter a Bad Omen level from 1 to 5.';
    if (
      !Number.isFinite(parsedBadOmen) ||
      !Number.isInteger(parsedBadOmen) ||
      parsedBadOmen < 1 ||
      parsedBadOmen > 5
    ) {
      return 'Bad Omen level must be a whole number from 1 to 5.';
    }
    return null;
  }, [badOmenText, parsedBadOmen]);

  const result = useMemo(
    () => calculateVillageRaid(difficulty, parsedBadOmen),
    [difficulty, parsedBadOmen]
  );

  const handleReset = () => {
    setDifficulty('normal');
    setBadOmenText('1');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Swords className="w-5 h-5 text-rose-400" />
                Raid Difficulty &amp; Bad Omen
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Standard Java Edition raid wave scaling (Easy 3–5, Normal 5–7, Hard 7–8).
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Difficulty Selector */}
          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Game Difficulty
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="group" aria-label="Game difficulty">
              {(['easy', 'normal', 'hard'] as RaidDifficulty[]).map((diffKey) => {
                const meta = RAID_DIFFICULTIES[diffKey];
                const isSelected = difficulty === diffKey;
                return (
                  <button
                    key={diffKey}
                    type="button"
                    onClick={() => setDifficulty(diffKey)}
                    className={`rounded-xl border p-3 text-left sm:text-center transition-all min-h-[64px] ${
                      isSelected
                        ? 'border-rose-400 bg-rose-500/15 text-rose-100 ring-1 ring-rose-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-rose-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold text-[var(--text)]">{meta.name}</div>
                    <div className="text-[11px] font-mono text-rose-300 mt-0.5 tabular-nums">
                      {meta.waveRangeLabel}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              {RAID_DIFFICULTIES[difficulty].description}
            </p>
          </div>

          {/* Bad Omen Level (1-5) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mc-raid-bad-omen"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Bad Omen Level (1–5)
              </label>
              <input
                id="mc-raid-bad-omen"
                type="number"
                inputMode="numeric"
                min={1}
                max={5}
                step={1}
                value={badOmenText}
                onChange={(e) => setBadOmenText(e.target.value)}
                aria-invalid={!isBadOmenValid}
                className={`field w-20 min-h-[38px] text-center font-mono tabular-nums text-sm ${
                  !isBadOmenValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                }`}
              />
            </div>

            <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Bad Omen level presets">
              {([1, 2, 3, 4, 5] as BadOmenLevel[]).map((lvl) => {
                const isSelected = isBadOmenValid && parsedBadOmen === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setBadOmenText(String(lvl))}
                    className={`rounded-xl border py-2.5 px-1 sm:px-2 text-center transition-all min-h-[52px] ${
                      isSelected
                        ? 'border-rose-400 bg-rose-500/20 text-rose-100 ring-1 ring-rose-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-rose-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold">{ROMAN_LEVELS[lvl]}</div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5">Lvl {lvl}</div>
                  </button>
                );
              })}
            </div>

            {badOmenError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{badOmenError}</span>
              </p>
            )}

            <p className="text-[11px] text-[var(--muted)]">
              Higher Bad Omen levels increase total raid waves (standard Java values) and upgrade your Hero of the Village reward tier upon victory.
            </p>
          </div>

          {/* Wave Phase Timeline */}
          {result.valid && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
              <div className="text-xs font-semibold text-[var(--text)]">
                Wave Escalation Overview ({result.totalWaves} Waves)
              </div>
              <div className="space-y-2">
                {result.waveProgressionSummary.map((item) => (
                  <div
                    key={item.phase}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[var(--text)]">{item.phase}</span>
                      <span className="font-mono text-[11px] text-rose-300">{item.waves}</span>
                    </div>
                    <p className="text-[11px] text-[var(--muted)] mt-1 leading-snug">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
                Raid Waves, Illagers &amp; Rewards
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `${result.difficultyMeta.name} Difficulty · Bad Omen ${result.romanLevel} · Standard Java wave count`
                  : 'Enter a valid Bad Omen level (1–5) to calculate raid waves and rewards.'}
              </p>
            </div>
            {result.valid && (
              <span className="rounded-md border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-200">
                Bad Omen {result.romanLevel}
              </span>
            )}
          </div>

          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              {/* 3 Summary Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Total Waves */}
                <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-4">
                  <div className="text-xs text-rose-200 flex items-center justify-between">
                    <span>Total Raid Waves</span>
                    <Swords className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <div
                    data-testid="mc-raid-waves"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-rose-100 tabular-nums"
                  >
                    {result.totalWaves}{' '}
                    <span className="text-sm font-normal font-sans text-rose-200/80">waves</span>
                  </div>
                  <div className="text-[11px] text-rose-200/80 mt-1">
                    Standard Java ({result.difficultyMeta.waveRangeLabel})
                  </div>
                </div>

                {/* 2. Hero of the Village Discount */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Hero of the Village</span>
                    <Award className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div
                    data-testid="mc-raid-hero"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums"
                  >
                    ~{result.heroDiscountApproxPct}%{' '}
                    <span className="text-sm font-normal font-sans text-[var(--text-soft)]">off</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1">
                    Level {result.romanLevel} (~30–55% approx. range)
                  </div>
                </div>

                {/* 3. Approx. Totems & Emeralds */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Approx. Emerald Drops</span>
                    <Gem className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="mc-raid-emeralds"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    {result.approxEmeraldsRange}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1">
                    Approx. range (varies by RNG/Looting)
                  </div>
                </div>
              </div>

              {/* Wave-by-Wave Breakdown Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Swords className="w-4 h-4 text-rose-400" />
                    Wave-by-Wave Breakdown ({result.totalWaves} Waves)
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    Group sizes are approximate ranges
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full min-w-[540px] text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Wave</th>
                        <th className="py-2.5 px-3 font-semibold">Pillager / Vindicator</th>
                        <th className="py-2.5 px-3 font-semibold">Witch</th>
                        <th className="py-2.5 px-3 font-semibold">Ravager</th>
                        <th className="py-2.5 px-3 font-semibold">Evoker</th>
                        <th className="py-2.5 px-3 font-semibold">Approx. Group Size</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] tabular-nums">
                      {result.waveRows.map((row) => (
                        <tr
                          key={row.wave}
                          className={
                            row.isFinalWave
                              ? 'bg-rose-500/10 font-medium text-[var(--text)]'
                              : 'text-[var(--text-soft)]'
                          }
                        >
                          <td className="py-2.5 px-3 font-mono font-semibold whitespace-nowrap">
                            Wave {row.wave}
                            {row.isFinalWave && (
                              <span className="ml-1.5 text-[10px] text-rose-300 font-sans font-bold">
                                (Final)
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {row.vindicators ? 'Pillager + Vindicator' : 'Pillager'}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {row.witches ? (
                              <span className="text-emerald-300 font-semibold">Yes</span>
                            ) : (
                              <span className="text-[var(--muted)]">—</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {row.ravagers ? (
                              <span className="text-amber-300 font-semibold">Yes</span>
                            ) : (
                              <span className="text-[var(--muted)]">No</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {row.evokers ? (
                              <span className="text-purple-300 font-semibold">Yes</span>
                            ) : (
                              <span className="text-[var(--muted)]">No</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap">
                            {row.approxMobRange}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Illager Roster & Starting Wave Summary */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Users className="w-4 h-4 text-rose-400" />
                    Illager Types &amp; Wave Entry
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    Approximate presence ranges (no fixed exact counts)
                  </span>
                </div>

                <div className="space-y-2.5">
                  {result.enemyRoster.map((unit) => (
                    <div
                      key={unit.id}
                      className={`rounded-lg border p-3 transition-colors ${
                        unit.appears
                          ? 'border-[var(--border)] bg-[var(--surface)]'
                          : 'border-[var(--border)] bg-[var(--surface)]/50 opacity-60'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              unit.appears ? 'text-emerald-400' : 'text-[var(--muted)]'
                            }`}
                          />
                          <span className="text-xs font-bold text-[var(--text)]">{unit.name}</span>
                        </div>
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-mono font-semibold ${
                            unit.appears
                              ? 'bg-rose-500/15 text-rose-200 border border-rose-500/30'
                              : 'bg-[var(--bg)] text-[var(--muted)] border border-[var(--border)]'
                          }`}
                        >
                          {unit.fromWaveLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-soft)] mt-1.5 leading-snug">
                        {unit.presenceRangeNote}
                      </p>
                      <p className="text-[11px] text-[var(--muted)] mt-1">
                        Drops: {unit.notableDrops}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expected Rewards Summary (Explicitly Approximate) */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Expected Raid Rewards (Approximate Ranges)
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">Not exact guarantees</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-1">
                    <div className="font-semibold text-[var(--text)]">Totems of Undying (Evokers)</div>
                    <div className="font-mono text-sm font-bold text-amber-300">
                      {result.approxTotemsRange}
                    </div>
                    <p className="text-[11px] text-[var(--muted)]">
                      Evokers spawn in late waves (Wave 5+) and drop 1 Totem each; Looting does not increase Totem drops.
                    </p>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-1">
                    <div className="font-semibold text-[var(--text)]">Emeralds &amp; Bonus Loot</div>
                    <div className="font-mono text-sm font-bold text-emerald-300">
                      {result.approxEmeraldsRange} Emeralds (approx.)
                    </div>
                    <p className="text-[11px] text-[var(--muted)]">
                      {result.approxSaddlesNote}; plus possible Enchanted Books (Bedrock/version dependent), iron gear, and potions.
                    </p>
                  </div>
                </div>
              </div>

              {/* Hero of the Village & Java Note */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-1.5 text-xs text-[var(--text-soft)] leading-relaxed">
                <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
                  <Info className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Hero of the Village &amp; Raid Mechanics Note</span>
                </div>
                <p className="text-[11px] text-[var(--muted)]">
                  Winning grants <strong>Hero of the Village</strong> matching your Bad Omen level (I–V) for 40 minutes, cutting villager emerald prices by roughly <strong>30%–55%</strong> (approximately <span className="font-mono text-[var(--text-soft)]">~{result.heroDiscountApproxPct}%</span> at Level {result.romanLevel}) and causing villagers in Java Edition to toss profession gifts. Wave counts shown follow standard Java scaling (note: some Java versions cap bonus waves at +1 above base 3/5/7 for Bad Omen II+).
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
