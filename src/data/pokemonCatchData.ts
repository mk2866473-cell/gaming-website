/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const CATCH_RATE_PRESETS = [255, 200, 120, 90, 75, 45, 30, 3] as const;

export type PokemonStatusId =
  | 'none'
  | 'sleep'
  | 'freeze'
  | 'paralysis'
  | 'poison'
  | 'burn';

export interface PokemonStatusOption {
  id: PokemonStatusId;
  label: string;
  multiplier: number;
}

export const POKEMON_STATUS_OPTIONS: PokemonStatusOption[] = [
  { id: 'none', label: 'None', multiplier: 1.0 },
  { id: 'sleep', label: 'Sleep', multiplier: 2.5 },
  { id: 'freeze', label: 'Freeze', multiplier: 2.5 },
  { id: 'paralysis', label: 'Paralysis', multiplier: 1.5 },
  { id: 'poison', label: 'Poison', multiplier: 1.5 },
  { id: 'burn', label: 'Burn', multiplier: 1.5 }
];

export type PokeBallId =
  | 'poke-ball'
  | 'great-ball'
  | 'ultra-ball'
  | 'master-ball'
  | 'quick-ball'
  | 'dusk-ball'
  | 'net-ball'
  | 'repeat-ball'
  | 'timer-ball'
  | 'nest-ball'
  | 'dive-ball'
  | 'luxury-ball'
  | 'heal-ball'
  | 'premier-ball'
  | 'friend-ball'
  | 'level-ball'
  | 'love-ball'
  | 'moon-ball'
  | 'fast-ball'
  | 'heavy-ball'
  | 'dream-ball'
  | 'beast-ball';

export interface PokeBallMeta {
  id: PokeBallId;
  name: string;
  baseRateSummary: string;
  conditionSummary: string;
}

export const POKE_BALL_OPTIONS: PokeBallMeta[] = [
  { id: 'poke-ball', name: 'Poké Ball', baseRateSummary: '1×', conditionSummary: 'Standard catch multiplier' },
  { id: 'great-ball', name: 'Great Ball', baseRateSummary: '1.5×', conditionSummary: 'Always 1.5× catch multiplier' },
  { id: 'ultra-ball', name: 'Ultra Ball', baseRateSummary: '2×', conditionSummary: 'Always 2× catch multiplier' },
  { id: 'master-ball', name: 'Master Ball', baseRateSummary: '100%', conditionSummary: 'Guaranteed catch without shake checks' },
  { id: 'quick-ball', name: 'Quick Ball', baseRateSummary: '5× / 1×', conditionSummary: '5× on Turn 1; 1× afterward' },
  { id: 'dusk-ball', name: 'Dusk Ball', baseRateSummary: '3× / 1×', conditionSummary: '3× at night or in caves; 1× otherwise' },
  { id: 'net-ball', name: 'Net Ball', baseRateSummary: '3.5× / 1×', conditionSummary: '3.5× on Water- or Bug-type targets; 1× otherwise' },
  { id: 'repeat-ball', name: 'Repeat Ball', baseRateSummary: '3.5× / 1×', conditionSummary: '3.5× if species is already registered; 1× otherwise' },
  { id: 'timer-ball', name: 'Timer Ball', baseRateSummary: '1×–4×', conditionSummary: 'min(1 + 0.3 × turns passed, 4) (cap 4× at 10+)' },
  { id: 'nest-ball', name: 'Nest Ball', baseRateSummary: '1×–4×', conditionSummary: 'max(1, (41 − target level) / 10) for Lv ≤ 29 (Gen 6–9)' },
  { id: 'dive-ball', name: 'Dive Ball', baseRateSummary: '3.5× / 1×', conditionSummary: '3.5× when encountering on/in water; 1× otherwise' },
  { id: 'luxury-ball', name: 'Luxury Ball', baseRateSummary: '1×', conditionSummary: 'Standard 1× multiplier (boosts friendship gain)' },
  { id: 'heal-ball', name: 'Heal Ball', baseRateSummary: '1×', conditionSummary: 'Standard 1× multiplier (heals on capture)' },
  { id: 'premier-ball', name: 'Premier Ball', baseRateSummary: '1×', conditionSummary: 'Standard 1× multiplier' },
  { id: 'friend-ball', name: 'Friend Ball', baseRateSummary: '1×', conditionSummary: 'Standard 1× multiplier (raises base friendship)' },
  { id: 'level-ball', name: 'Level Ball', baseRateSummary: '1× / 2× / 4× / 8×', conditionSummary: 'Scales by player-to-target level ratio' },
  { id: 'love-ball', name: 'Love Ball', baseRateSummary: '8× / 1×', conditionSummary: '8× if opposite gender & same species; 1× otherwise' },
  { id: 'moon-ball', name: 'Moon Ball', baseRateSummary: '4× / 1×', conditionSummary: '4× on Moon Stone evolution families; 1× otherwise' },
  { id: 'fast-ball', name: 'Fast Ball', baseRateSummary: '4× / 1×', conditionSummary: '4× if target base Speed ≥ 100; 1× otherwise' },
  { id: 'heavy-ball', name: 'Heavy Ball', baseRateSummary: 'Catch Rate Δ', conditionSummary: 'Adjusts base catch rate by target weight (−20 to +30), min 1' },
  { id: 'dream-ball', name: 'Dream Ball', baseRateSummary: '4× / 1×', conditionSummary: '4× when target is asleep (Gen 8+); 1× otherwise' },
  { id: 'beast-ball', name: 'Beast Ball', baseRateSummary: '5× / 0.1×', conditionSummary: '5× on Ultra Beasts; 0.1× on standard Pokémon' }
];

export interface PokedexCritTier {
  id: string;
  label: string;
  multiplier: number;
}

export const POKEDEX_CRIT_TIERS: PokedexCritTier[] = [
  { id: 'under-31', label: '0–30 caught (0×)', multiplier: 0 },
  { id: '31-plus', label: '31+ caught (0.5×)', multiplier: 0.5 },
  { id: '151-plus', label: '151+ caught (1×)', multiplier: 1 },
  { id: '301-plus', label: '301+ caught (1.5×)', multiplier: 1.5 },
  { id: '451-plus', label: '451+ caught (2×)', multiplier: 2 },
  { id: '600-plus', label: '600+ caught (2.5×)', multiplier: 2.5 }
];

export type LevelBallRatio = 1 | 2 | 4 | 8;

export interface CatchCalculatorInput {
  catchRate: number;
  hpPercent: number;
  status: PokemonStatusId;
  ballId: PokeBallId;
  targetLevel: number;
  applyLowLevelBonus: boolean;
  throwsCount: number;
  // Ball-specific condition values
  isFirstTurn: boolean;
  isNightOrCave: boolean;
  isWaterOrBug: boolean;
  isAlreadyCaught: boolean;
  turnsPassed: number;
  isInWater: boolean;
  levelBallMultiplier: LevelBallRatio;
  isOppositeGenderSameSpecies: boolean;
  isMoonStoneFamily: boolean;
  isBaseSpeed100Plus: boolean;
  targetWeightKg: number;
  isUltraBeast: boolean;
  // Secondary critical capture
  pokedexTierId: string;
  hasCatchingCharm: boolean;
}

export interface CatchCalculatorResult {
  clampedCatchRate: number;
  effectiveCatchRate: number;
  heavyBallDelta: number | null;
  ballBonus: number;
  statusBonus: number;
  lowLevelBonus: number;
  isGuaranteed: boolean;
  aValue: number;
  bValue: number;
  catchProbabilityPerThrow: number;
  catchPercentPerThrow: number;
  withinXThrowsPercent: number;
  expectedBalls: number | null;
  ballsFor90Confidence: number;
  ballsFor95Confidence: number;
  criticalCapturePercent: number;
  pokedexCritMultiplier: number;
}

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function getHeavyBallDelta(weightKg: number): number {
  const safeWeight = Number.isFinite(weightKg) ? Math.max(0, weightKg) : 0;
  if (safeWeight < 100) return -20;
  if (safeWeight < 200) return 0;
  if (safeWeight < 300) return 20;
  return 30;
}

export function getBallBonus(input: CatchCalculatorInput): number {
  const level = clampInt(input.targetLevel, 1, 100);
  const turns = Math.max(0, clampInt(input.turnsPassed, 0, 999));

  switch (input.ballId) {
    case 'poke-ball':
    case 'luxury-ball':
    case 'heal-ball':
    case 'premier-ball':
    case 'friend-ball':
    case 'heavy-ball':
      return 1;
    case 'great-ball':
      return 1.5;
    case 'ultra-ball':
      return 2;
    case 'master-ball':
      return 255;
    case 'quick-ball':
      return input.isFirstTurn ? 5 : 1;
    case 'dusk-ball':
      return input.isNightOrCave ? 3 : 1;
    case 'net-ball':
      return input.isWaterOrBug ? 3.5 : 1;
    case 'repeat-ball':
      return input.isAlreadyCaught ? 3.5 : 1;
    case 'timer-ball':
      return Math.min(1 + 0.3 * turns, 4);
    case 'nest-ball':
      return level <= 29 ? Math.max(1, (41 - level) / 10) : 1;
    case 'dive-ball':
      return input.isInWater ? 3.5 : 1;
    case 'level-ball':
      return input.levelBallMultiplier;
    case 'love-ball':
      return input.isOppositeGenderSameSpecies ? 8 : 1;
    case 'moon-ball':
      return input.isMoonStoneFamily ? 4 : 1;
    case 'fast-ball':
      return input.isBaseSpeed100Plus ? 4 : 1;
    case 'dream-ball':
      return input.status === 'sleep' ? 4 : 1;
    case 'beast-ball':
      return input.isUltraBeast ? 5 : 0.1;
  }
}

export function calculateCatchOdds(input: CatchCalculatorInput): CatchCalculatorResult {
  const clampedCatchRate = clampInt(input.catchRate, 3, 255);
  const hpPercent = clampInt(input.hpPercent, 1, 100);
  const targetLevel = clampInt(input.targetLevel, 1, 100);
  const throwsCount = clampInt(input.throwsCount, 1, 50);

  const statusEntry =
    POKEMON_STATUS_OPTIONS.find((opt) => opt.id === input.status) ?? POKEMON_STATUS_OPTIONS[0];
  const statusBonus = statusEntry.multiplier;

  let heavyBallDelta: number | null = null;
  let effectiveCatchRate = clampedCatchRate;
  if (input.ballId === 'heavy-ball') {
    heavyBallDelta = getHeavyBallDelta(input.targetWeightKg);
    effectiveCatchRate = Math.max(1, clampedCatchRate + heavyBallDelta);
  }

  const ballBonus = getBallBonus(input);
  const lowLevelBonus =
    input.applyLowLevelBonus && targetLevel <= 13 ? (36 - 2 * targetLevel) / 10 : 1;

  const isMasterBall = input.ballId === 'master-ball';
  const hpTerm = (300 - 2 * hpPercent) / 300;
  const rawA = hpTerm * effectiveCatchRate * ballBonus * statusBonus * lowLevelBonus;
  const isGuaranteed = isMasterBall || rawA >= 255;

  const aValue = isMasterBall ? 255 : rawA;
  const bValue = isGuaranteed ? 65536 : 65536 / Math.pow(255 / Math.max(aValue, 0.0001), 3 / 16);

  const catchProbabilityPerThrow = isGuaranteed
    ? 1
    : Math.min(1, Math.max(0, Math.pow(aValue / 255, 0.75)));

  const catchPercentPerThrow = catchProbabilityPerThrow * 100;
  const withinXThrowsPercent = isGuaranteed
    ? 100
    : (1 - Math.pow(1 - catchProbabilityPerThrow, throwsCount)) * 100;

  const expectedBalls =
    catchProbabilityPerThrow > 0 ? 1 / catchProbabilityPerThrow : null;

  const ballsFor90Confidence = isGuaranteed
    ? 1
    : Math.ceil(Math.log(1 - 0.9) / Math.log(1 - catchProbabilityPerThrow));
  const ballsFor95Confidence = isGuaranteed
    ? 1
    : Math.ceil(Math.log(1 - 0.95) / Math.log(1 - catchProbabilityPerThrow));

  const tier =
    POKEDEX_CRIT_TIERS.find((item) => item.id === input.pokedexTierId) ??
    POKEDEX_CRIT_TIERS[POKEDEX_CRIT_TIERS.length - 1];
  const pokedexCritMultiplier = tier.multiplier;

  const baseCritProbability =
    Math.floor((Math.min(255, aValue) * pokedexCritMultiplier) / 6) / 256;
  const critProbability = isMasterBall
    ? 0
    : Math.min(1, baseCritProbability * (input.hasCatchingCharm ? 1.5 : 1));

  return {
    clampedCatchRate,
    effectiveCatchRate,
    heavyBallDelta,
    ballBonus,
    statusBonus,
    lowLevelBonus,
    isGuaranteed,
    aValue,
    bValue,
    catchProbabilityPerThrow,
    catchPercentPerThrow,
    withinXThrowsPercent,
    expectedBalls,
    ballsFor90Confidence,
    ballsFor95Confidence,
    criticalCapturePercent: critProbability * 100,
    pokedexCritMultiplier
  };
}

export const DEFAULT_CATCH_INPUT: CatchCalculatorInput = {
  catchRate: 45,
  hpPercent: 100,
  status: 'none',
  ballId: 'ultra-ball',
  targetLevel: 50,
  applyLowLevelBonus: false,
  throwsCount: 10,
  isFirstTurn: true,
  isNightOrCave: true,
  isWaterOrBug: true,
  isAlreadyCaught: true,
  turnsPassed: 10,
  isInWater: true,
  levelBallMultiplier: 4,
  isOppositeGenderSameSpecies: true,
  isMoonStoneFamily: true,
  isBaseSpeed100Plus: true,
  targetWeightKg: 150,
  isUltraBeast: false,
  pokedexTierId: '451-plus',
  hasCatchingCharm: false
};
