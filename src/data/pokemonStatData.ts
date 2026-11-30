/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const STAT_KEYS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type NonHpStatKey = Exclude<StatKey, 'hp'>;

export const STAT_LABELS: Record<StatKey, { name: string; short: string }> = {
  hp: { name: 'HP', short: 'HP' },
  atk: { name: 'Attack', short: 'Atk' },
  def: { name: 'Defense', short: 'Def' },
  spa: { name: 'Sp. Atk', short: 'SpA' },
  spd: { name: 'Sp. Def', short: 'SpD' },
  spe: { name: 'Speed', short: 'Spe' }
};

export const MAX_IV = 31;
export const MAX_EV_PER_STAT = 252;
export const MAX_TOTAL_EV = 510;

export interface PokemonNature {
  id: string;
  name: string;
  plus: NonHpStatKey | null;
  minus: NonHpStatKey | null;
  summary: string;
}

export const POKEMON_NATURES: PokemonNature[] = [
  // Neutral (5)
  { id: 'hardy', name: 'Hardy', plus: null, minus: null, summary: 'Neutral' },
  { id: 'docile', name: 'Docile', plus: null, minus: null, summary: 'Neutral' },
  { id: 'serious', name: 'Serious', plus: null, minus: null, summary: 'Neutral' },
  { id: 'bashful', name: 'Bashful', plus: null, minus: null, summary: 'Neutral' },
  { id: 'quirky', name: 'Quirky', plus: null, minus: null, summary: 'Neutral' },
  // +Atk (4)
  { id: 'lonely', name: 'Lonely', plus: 'atk', minus: 'def', summary: '+Atk, −Def' },
  { id: 'brave', name: 'Brave', plus: 'atk', minus: 'spe', summary: '+Atk, −Spe' },
  { id: 'adamant', name: 'Adamant', plus: 'atk', minus: 'spa', summary: '+Atk, −SpA' },
  { id: 'naughty', name: 'Naughty', plus: 'atk', minus: 'spd', summary: '+Atk, −SpD' },
  // +Def (4)
  { id: 'bold', name: 'Bold', plus: 'def', minus: 'atk', summary: '+Def, −Atk' },
  { id: 'relaxed', name: 'Relaxed', plus: 'def', minus: 'spe', summary: '+Def, −Spe' },
  { id: 'impish', name: 'Impish', plus: 'def', minus: 'spa', summary: '+Def, −SpA' },
  { id: 'lax', name: 'Lax', plus: 'def', minus: 'spd', summary: '+Def, −SpD' },
  // +Spe (4)
  { id: 'timid', name: 'Timid', plus: 'spe', minus: 'atk', summary: '+Spe, −Atk' },
  { id: 'hasty', name: 'Hasty', plus: 'spe', minus: 'def', summary: '+Spe, −Def' },
  { id: 'jolly', name: 'Jolly', plus: 'spe', minus: 'spa', summary: '+Spe, −SpA' },
  { id: 'naive', name: 'Naive', plus: 'spe', minus: 'spd', summary: '+Spe, −SpD' },
  // +SpA (4)
  { id: 'modest', name: 'Modest', plus: 'spa', minus: 'atk', summary: '+SpA, −Atk' },
  { id: 'mild', name: 'Mild', plus: 'spa', minus: 'def', summary: '+SpA, −Def' },
  { id: 'quiet', name: 'Quiet', plus: 'spa', minus: 'spe', summary: '+SpA, −Spe' },
  { id: 'rash', name: 'Rash', plus: 'spa', minus: 'spd', summary: '+SpA, −SpD' },
  // +SpD (4)
  { id: 'calm', name: 'Calm', plus: 'spd', minus: 'atk', summary: '+SpD, −Atk' },
  { id: 'gentle', name: 'Gentle', plus: 'spd', minus: 'def', summary: '+SpD, −Def' },
  { id: 'sassy', name: 'Sassy', plus: 'spd', minus: 'spe', summary: '+SpD, −Spe' },
  { id: 'careful', name: 'Careful', plus: 'spd', minus: 'spa', summary: '+SpD, −SpA' }
];

export type StatValuesMap = Record<StatKey, number>;

export interface StatCalculatorInput {
  level: number;
  natureId: string;
  isShedinja: boolean;
  base: StatValuesMap;
  iv: StatValuesMap;
  ev: StatValuesMap;
}

export interface ComputedStatRow {
  key: StatKey;
  name: string;
  short: string;
  base: number;
  iv: number;
  ev: number;
  natureMultiplier: number;
  finalStat: number;
  minStat: number;
  maxStat: number;
}

export interface StatCalculatorResult {
  level: number;
  nature: PokemonNature;
  isShedinja: boolean;
  totalBaseStats: number;
  totalEvs: number;
  remainingEvs: number;
  evBudgetExceeded: boolean;
  rows: ComputedStatRow[];
  finalStats: StatValuesMap;
}

export const DEFAULT_STAT_INPUT: StatCalculatorInput = {
  level: 50,
  natureId: 'adamant',
  isShedinja: false,
  base: { hp: 80, atk: 100, def: 80, spa: 80, spd: 80, spe: 100 },
  iv: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
  ev: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 }
};

export function clampStatInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function getNatureMultiplier(nature: PokemonNature, key: StatKey): number {
  if (key === 'hp') return 1.0;
  if (nature.plus === key) return 1.1;
  if (nature.minus === key) return 0.9;
  return 1.0;
}

export function calculateHpStat(
  base: number,
  iv: number,
  ev: number,
  level: number,
  isShedinja: boolean
): number {
  if (isShedinja) return 1;
  return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
}

export function calculateOtherStat(
  base: number,
  iv: number,
  ev: number,
  level: number,
  natureMultiplier: number
): number {
  const preNature = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5;
  return Math.floor(Number((preNature * natureMultiplier).toFixed(9)));
}

export function calculatePokemonStats(input: StatCalculatorInput): StatCalculatorResult {
  const level = clampStatInt(input.level, 1, 100);
  const nature =
    POKEMON_NATURES.find((n) => n.id === input.natureId) ?? POKEMON_NATURES[0];

  let totalBaseStats = 0;
  let totalEvs = 0;

  const rows: ComputedStatRow[] = STAT_KEYS.map((key) => {
    const base = clampStatInt(input.base[key], 1, 255);
    const iv = clampStatInt(input.iv[key], 0, MAX_IV);
    const ev = clampStatInt(input.ev[key], 0, MAX_EV_PER_STAT);

    totalBaseStats += base;
    totalEvs += ev;

    const natureMultiplier = getNatureMultiplier(nature, key);
    const finalStat =
      key === 'hp'
        ? calculateHpStat(base, iv, ev, level, input.isShedinja)
        : calculateOtherStat(base, iv, ev, level, natureMultiplier);

    const minStat =
      key === 'hp'
        ? calculateHpStat(base, 0, 0, level, input.isShedinja)
        : calculateOtherStat(base, 0, 0, level, 0.9);

    const maxStat =
      key === 'hp'
        ? calculateHpStat(base, MAX_IV, MAX_EV_PER_STAT, level, input.isShedinja)
        : calculateOtherStat(base, MAX_IV, MAX_EV_PER_STAT, level, 1.1);

    return {
      key,
      name: STAT_LABELS[key].name,
      short: STAT_LABELS[key].short,
      base,
      iv,
      ev,
      natureMultiplier,
      finalStat,
      minStat,
      maxStat
    };
  });

  const finalStats = rows.reduce((acc, row) => {
    acc[row.key] = row.finalStat;
    return acc;
  }, {} as StatValuesMap);

  return {
    level,
    nature,
    isShedinja: input.isShedinja,
    totalBaseStats,
    totalEvs,
    remainingEvs: MAX_TOTAL_EV - totalEvs,
    evBudgetExceeded: totalEvs > MAX_TOTAL_EV,
    rows,
    finalStats
  };
}

export type EvStatType = 'hp' | 'other';
export type EvNatureMultiplier = 1.1 | 1.0 | 0.9;

export interface InverseEvInput {
  statType: EvStatType;
  isShedinja: boolean;
  base: number;
  iv: number;
  level: number;
  natureMultiplier: EvNatureMultiplier;
  targetStat: number;
  otherAllocatedEvs: number;
}

export interface EvStatMilestone {
  ev: number;
  stat: number;
  affordable: boolean;
}

export interface InverseEvResult {
  statType: EvStatType;
  isShedinja: boolean;
  base: number;
  iv: number;
  level: number;
  natureMultiplier: EvNatureMultiplier;
  targetStat: number;
  otherAllocatedEvs: number;
  remainingBudget: number;
  maxAffordableEv: number;
  minStatAt0: number;
  maxStatAt252: number;
  maxAchievableWithinBudget: number;
  possible: boolean;
  impossibleReason: 'none' | 'above-252-cap' | 'exceeds-510-total' | 'shedinja-fixed';
  requiredEv: number | null;
  unconstrainedEvNeeded: number | null;
  resultingStat: number | null;
  totalAllocatedIfApplied: number | null;
  remainingAfter: number | null;
  statSteps: EvStatMilestone[];
}

export const DEFAULT_INVERSE_EV_INPUT: InverseEvInput = {
  statType: 'other',
  isShedinja: false,
  base: 100,
  iv: 31,
  level: 50,
  natureMultiplier: 1.1,
  targetStat: 150,
  otherAllocatedEvs: 256
};

export function solveMinimumEvForTarget(input: InverseEvInput): InverseEvResult {
  const base = clampStatInt(input.base, 1, 255);
  const iv = clampStatInt(input.iv, 0, MAX_IV);
  const level = clampStatInt(input.level, 1, 100);
  const targetStat = clampStatInt(input.targetStat, 1, 999);
  const otherAllocatedEvs = clampStatInt(input.otherAllocatedEvs, 0, 508);
  const effectiveNature: EvNatureMultiplier =
    input.statType === 'hp' ? 1.0 : input.natureMultiplier;

  const remainingBudget = Math.max(0, MAX_TOTAL_EV - otherAllocatedEvs);
  const maxAffordableEv = Math.min(MAX_EV_PER_STAT, Math.floor(remainingBudget / 4) * 4);

  const computeStat = (ev: number): number =>
    input.statType === 'hp'
      ? calculateHpStat(base, iv, ev, level, input.isShedinja)
      : calculateOtherStat(base, iv, ev, level, effectiveNature);

  const minStatAt0 = computeStat(0);
  const maxStatAt252 = computeStat(MAX_EV_PER_STAT);
  const maxAchievableWithinBudget = computeStat(maxAffordableEv);

  let unconstrainedEvNeeded: number | null = null;
  let unconstrainedResultStat: number | null = null;
  const statSteps: EvStatMilestone[] = [];
  let prevStat = -1;

  for (let ev = 0; ev <= MAX_EV_PER_STAT; ev += 4) {
    const stat = computeStat(ev);
    if (unconstrainedEvNeeded === null && stat >= targetStat) {
      unconstrainedEvNeeded = ev;
      unconstrainedResultStat = stat;
    }
    if (stat !== prevStat || ev === MAX_EV_PER_STAT) {
      statSteps.push({
        ev,
        stat,
        affordable: ev + otherAllocatedEvs <= MAX_TOTAL_EV
      });
      prevStat = stat;
    }
  }

  let possible = false;
  let impossibleReason: InverseEvResult['impossibleReason'] = 'none';
  let requiredEv: number | null = null;
  let resultingStat: number | null = null;
  let totalAllocatedIfApplied: number | null = null;
  let remainingAfter: number | null = null;

  if (unconstrainedEvNeeded === null) {
    impossibleReason =
      input.statType === 'hp' && input.isShedinja ? 'shedinja-fixed' : 'above-252-cap';
  } else if (unconstrainedEvNeeded + otherAllocatedEvs > MAX_TOTAL_EV) {
    impossibleReason = 'exceeds-510-total';
  } else {
    possible = true;
    requiredEv = unconstrainedEvNeeded;
    resultingStat = unconstrainedResultStat;
    totalAllocatedIfApplied = unconstrainedEvNeeded + otherAllocatedEvs;
    remainingAfter = MAX_TOTAL_EV - totalAllocatedIfApplied;
  }

  return {
    statType: input.statType,
    isShedinja: input.isShedinja,
    base,
    iv,
    level,
    natureMultiplier: effectiveNature,
    targetStat,
    otherAllocatedEvs,
    remainingBudget,
    maxAffordableEv,
    minStatAt0,
    maxStatAt252,
    maxAchievableWithinBudget,
    possible,
    impossibleReason,
    requiredEv,
    unconstrainedEvNeeded,
    resultingStat,
    totalAllocatedIfApplied,
    remainingAfter,
    statSteps
  };
}
