/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const POKEMON_TYPES = [
  'Normal',
  'Fire',
  'Water',
  'Electric',
  'Grass',
  'Ice',
  'Fighting',
  'Poison',
  'Ground',
  'Flying',
  'Psychic',
  'Bug',
  'Rock',
  'Ghost',
  'Dragon',
  'Dark',
  'Steel',
  'Fairy'
] as const;

export type PokemonType = (typeof POKEMON_TYPES)[number];
export type TypeMultiplier = 4 | 2 | 1 | 0.5 | 0.25 | 0;

interface TypeChartRule {
  superEffective: readonly PokemonType[];
  notVeryEffective: readonly PokemonType[];
  immune: readonly PokemonType[];
}

/**
 * Canonical 18x18 Gen 6-9 Type Effectiveness Chart (single source of truth).
 * Attacking -> x2 / x0.5 / x0; unlisted defender types = x1.
 */
export const GEN6_9_TYPE_CHART: Record<PokemonType, TypeChartRule> = {
  Normal: {
    superEffective: [],
    notVeryEffective: ['Rock', 'Steel'],
    immune: ['Ghost']
  },
  Fire: {
    superEffective: ['Grass', 'Ice', 'Bug', 'Steel'],
    notVeryEffective: ['Fire', 'Water', 'Rock', 'Dragon'],
    immune: []
  },
  Water: {
    superEffective: ['Fire', 'Ground', 'Rock'],
    notVeryEffective: ['Water', 'Grass', 'Dragon'],
    immune: []
  },
  Electric: {
    superEffective: ['Water', 'Flying'],
    notVeryEffective: ['Electric', 'Grass', 'Dragon'],
    immune: ['Ground']
  },
  Grass: {
    superEffective: ['Water', 'Ground', 'Rock'],
    notVeryEffective: ['Fire', 'Grass', 'Poison', 'Flying', 'Bug', 'Dragon', 'Steel'],
    immune: []
  },
  Ice: {
    superEffective: ['Grass', 'Ground', 'Flying', 'Dragon'],
    notVeryEffective: ['Fire', 'Water', 'Ice', 'Steel'],
    immune: []
  },
  Fighting: {
    superEffective: ['Normal', 'Ice', 'Rock', 'Dark', 'Steel'],
    notVeryEffective: ['Poison', 'Flying', 'Psychic', 'Bug', 'Fairy'],
    immune: ['Ghost']
  },
  Poison: {
    superEffective: ['Grass', 'Fairy'],
    notVeryEffective: ['Poison', 'Ground', 'Rock', 'Ghost'],
    immune: ['Steel']
  },
  Ground: {
    superEffective: ['Fire', 'Electric', 'Poison', 'Rock', 'Steel'],
    notVeryEffective: ['Grass', 'Bug'],
    immune: ['Flying']
  },
  Flying: {
    superEffective: ['Grass', 'Fighting', 'Bug'],
    notVeryEffective: ['Electric', 'Rock', 'Steel'],
    immune: []
  },
  Psychic: {
    superEffective: ['Fighting', 'Poison'],
    notVeryEffective: ['Psychic', 'Steel'],
    immune: ['Dark']
  },
  Bug: {
    superEffective: ['Grass', 'Psychic', 'Dark'],
    notVeryEffective: ['Fire', 'Fighting', 'Poison', 'Flying', 'Ghost', 'Steel', 'Fairy'],
    immune: []
  },
  Rock: {
    superEffective: ['Fire', 'Ice', 'Flying', 'Bug'],
    notVeryEffective: ['Fighting', 'Ground', 'Steel'],
    immune: []
  },
  Ghost: {
    superEffective: ['Psychic', 'Ghost'],
    notVeryEffective: ['Dark'],
    immune: ['Normal']
  },
  Dragon: {
    superEffective: ['Dragon'],
    notVeryEffective: ['Steel'],
    immune: ['Fairy']
  },
  Dark: {
    superEffective: ['Psychic', 'Ghost'],
    notVeryEffective: ['Fighting', 'Dark', 'Fairy'],
    immune: []
  },
  Steel: {
    superEffective: ['Ice', 'Rock', 'Fairy'],
    notVeryEffective: ['Fire', 'Water', 'Electric', 'Steel'],
    immune: []
  },
  Fairy: {
    superEffective: ['Fighting', 'Dragon', 'Dark'],
    notVeryEffective: ['Fire', 'Poison', 'Steel'],
    immune: []
  }
};

export const TYPE_BADGE_COLORS: Record<PokemonType, string> = {
  Normal: 'bg-stone-500/20 text-stone-200 border-stone-400/40',
  Fire: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
  Water: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
  Electric: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
  Grass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  Ice: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/40',
  Fighting: 'bg-red-500/20 text-red-300 border-red-400/40',
  Poison: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
  Ground: 'bg-yellow-600/20 text-yellow-300 border-yellow-500/40',
  Flying: 'bg-indigo-400/20 text-indigo-200 border-indigo-400/40',
  Psychic: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
  Bug: 'bg-lime-500/20 text-lime-300 border-lime-400/40',
  Rock: 'bg-amber-700/25 text-amber-200 border-amber-500/40',
  Ghost: 'bg-purple-600/25 text-purple-300 border-purple-400/40',
  Dragon: 'bg-violet-600/25 text-violet-300 border-violet-400/40',
  Dark: 'bg-zinc-600/30 text-zinc-200 border-zinc-400/40',
  Steel: 'bg-slate-400/20 text-slate-200 border-slate-400/40',
  Fairy: 'bg-rose-400/20 text-rose-200 border-rose-400/40'
};

export function getSingleTypeMultiplier(
  attacking: PokemonType,
  defending: PokemonType
): 2 | 1 | 0.5 | 0 {
  const rule = GEN6_9_TYPE_CHART[attacking];
  if (rule.immune.includes(defending)) return 0;
  if (rule.superEffective.includes(defending)) return 2;
  if (rule.notVeryEffective.includes(defending)) return 0.5;
  return 1;
}

export function getDualTypeMultiplier(
  attacking: PokemonType,
  defending1: PokemonType,
  defending2: PokemonType | null
): TypeMultiplier {
  const m1 = getSingleTypeMultiplier(attacking, defending1);
  if (!defending2 || defending2 === defending1) {
    return m1;
  }
  const m2 = getSingleTypeMultiplier(attacking, defending2);
  return (m1 * m2) as TypeMultiplier;
}

export const MULTIPLIER_BUCKETS: readonly TypeMultiplier[] = [4, 2, 1, 0.5, 0.25, 0];

export function groupAttackingTypesForDefender(
  type1: PokemonType,
  type2: PokemonType | null
): Record<TypeMultiplier, PokemonType[]> {
  const safeType2 = type2 && type2 !== type1 ? type2 : null;
  const grouped: Record<TypeMultiplier, PokemonType[]> = {
    4: [],
    2: [],
    1: [],
    0.5: [],
    0.25: [],
    0: []
  };

  for (const attacking of POKEMON_TYPES) {
    const mult = getDualTypeMultiplier(attacking, type1, safeType2);
    grouped[mult].push(attacking);
  }

  return grouped;
}

export interface TeamSlotConfig {
  slotIndex: number;
  type1: PokemonType | null;
  type2: PokemonType | null;
}

export interface TeamMatrixRow {
  attackingType: PokemonType;
  slotMultipliers: { slotIndex: number; multiplier: TypeMultiplier }[];
  weak4Count: number;
  weak2Count: number;
  totalWeakCount: number;
  resistCount: number;
  immuneCount: number;
  netCoverage: number;
}

export interface SlotExposureSummary {
  slotIndex: number;
  type1: PokemonType;
  type2: PokemonType | null;
  weak4Count: number;
  weak2Count: number;
  totalWeakCount: number;
  resistOrImmuneCount: number;
}

export interface TeamDefensiveAnalysis {
  activeSlots: { slotIndex: number; type1: PokemonType; type2: PokemonType | null }[];
  matrix: TeamMatrixRow[];
  worstWeaknesses: TeamMatrixRow[];
  unresistedWeaknesses: TeamMatrixRow[];
  slotExposure: SlotExposureSummary[];
}

export function normalizeSlotTypes(
  type1: PokemonType | null,
  type2: PokemonType | null
): { type1: PokemonType | null; type2: PokemonType | null } {
  if (!type1) {
    return type2 ? { type1: type2, type2: null } : { type1: null, type2: null };
  }
  if (type2 === type1) {
    return { type1, type2: null };
  }
  return { type1, type2 };
}

export function analyzeTeamDefensiveCoverage(slots: TeamSlotConfig[]): TeamDefensiveAnalysis {
  const activeSlots: { slotIndex: number; type1: PokemonType; type2: PokemonType | null }[] = [];

  for (const slot of slots) {
    const norm = normalizeSlotTypes(slot.type1, slot.type2);
    if (norm.type1) {
      activeSlots.push({
        slotIndex: slot.slotIndex,
        type1: norm.type1,
        type2: norm.type2
      });
    }
  }

  const matrix: TeamMatrixRow[] = POKEMON_TYPES.map((attackingType) => {
    let weak4Count = 0;
    let weak2Count = 0;
    let resistCount = 0;
    let immuneCount = 0;

    const slotMultipliers = activeSlots.map((slot) => {
      const multiplier = getDualTypeMultiplier(attackingType, slot.type1, slot.type2);
      if (multiplier === 4) weak4Count += 1;
      else if (multiplier === 2) weak2Count += 1;
      else if (multiplier === 0.5 || multiplier === 0.25) resistCount += 1;
      else if (multiplier === 0) immuneCount += 1;

      return { slotIndex: slot.slotIndex, multiplier };
    });

    const totalWeakCount = weak4Count + weak2Count;
    const netCoverage = resistCount + immuneCount - totalWeakCount;

    return {
      attackingType,
      slotMultipliers,
      weak4Count,
      weak2Count,
      totalWeakCount,
      resistCount,
      immuneCount,
      netCoverage
    };
  });

  const worstWeaknesses = [...matrix]
    .filter((row) => row.totalWeakCount > 0)
    .sort((a, b) => {
      if (b.totalWeakCount !== a.totalWeakCount) return b.totalWeakCount - a.totalWeakCount;
      if (b.weak4Count !== a.weak4Count) return b.weak4Count - a.weak4Count;
      return a.netCoverage - b.netCoverage;
    });

  const unresistedWeaknesses = worstWeaknesses.filter(
    (row) => row.resistCount === 0 && row.immuneCount === 0
  );

  const slotExposure: SlotExposureSummary[] = activeSlots
    .map((slot) => {
      let weak4Count = 0;
      let weak2Count = 0;
      let resistOrImmuneCount = 0;

      for (const row of matrix) {
        const entry = row.slotMultipliers.find((m) => m.slotIndex === slot.slotIndex);
        if (!entry) continue;
        if (entry.multiplier === 4) weak4Count += 1;
        else if (entry.multiplier === 2) weak2Count += 1;
        else if (entry.multiplier < 1) resistOrImmuneCount += 1;
      }

      return {
        slotIndex: slot.slotIndex,
        type1: slot.type1,
        type2: slot.type2,
        weak4Count,
        weak2Count,
        totalWeakCount: weak4Count + weak2Count,
        resistOrImmuneCount
      };
    })
    .sort((a, b) => {
      if (b.totalWeakCount !== a.totalWeakCount) return b.totalWeakCount - a.totalWeakCount;
      if (b.weak4Count !== a.weak4Count) return b.weak4Count - a.weak4Count;
      return a.resistOrImmuneCount - b.resistOrImmuneCount;
    });

  return {
    activeSlots,
    matrix,
    worstWeaknesses,
    unresistedWeaknesses,
    slotExposure
  };
}
