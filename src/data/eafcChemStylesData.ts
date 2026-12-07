/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EafcPositionGroup =
  | 'Goalkeeper'
  | 'Defender'
  | 'Defensive Mid'
  | 'Midfielder'
  | 'Winger'
  | 'Striker';

export type OutfieldStatCategory = 'PAC' | 'SHO' | 'PAS' | 'DRI' | 'DEF' | 'PHY';
export type GoalkeeperStatCategory =
  | 'Diving'
  | 'Handling'
  | 'Kicking'
  | 'Reflexes'
  | 'Speed'
  | 'Positioning';

export type EafcStatCategory = OutfieldStatCategory | GoalkeeperStatCategory;
export type StylePool = 'Outfield' | 'Goalkeeper';
export type StyleSpreadType = 'concentrated' | 'spread' | 'basic';

export interface EafcChemStyleDefinition {
  id: string;
  name: string;
  pool: StylePool;
  categories: EafcStatCategory[];
  spreadType: StyleSpreadType;
  isDefaultBasic?: boolean;
}

export const EAFC_POSITION_GROUPS: Array<{
  id: EafcPositionGroup;
  pool: StylePool;
  defaultPrimary: EafcStatCategory;
  defaultSecondary: EafcStatCategory;
  quickPairs: Array<[EafcStatCategory, EafcStatCategory]>;
}> = [
  {
    id: 'Striker',
    pool: 'Outfield',
    defaultPrimary: 'PAC',
    defaultSecondary: 'SHO',
    quickPairs: [
      ['PAC', 'SHO'],
      ['SHO', 'DRI'],
      ['SHO', 'PHY'],
    ],
  },
  {
    id: 'Winger',
    pool: 'Outfield',
    defaultPrimary: 'PAC',
    defaultSecondary: 'DRI',
    quickPairs: [
      ['PAC', 'SHO'],
      ['PAC', 'PAS'],
      ['SHO', 'DRI'],
    ],
  },
  {
    id: 'Midfielder',
    pool: 'Outfield',
    defaultPrimary: 'PAS',
    defaultSecondary: 'DRI',
    quickPairs: [
      ['PAS', 'DRI'],
      ['PAC', 'PAS'],
      ['SHO', 'PAS'],
    ],
  },
  {
    id: 'Defensive Mid',
    pool: 'Outfield',
    defaultPrimary: 'PAC',
    defaultSecondary: 'DEF',
    quickPairs: [
      ['PAC', 'DEF'],
      ['PAS', 'DEF'],
      ['DEF', 'PHY'],
    ],
  },
  {
    id: 'Defender',
    pool: 'Outfield',
    defaultPrimary: 'PAC',
    defaultSecondary: 'DEF',
    quickPairs: [
      ['PAC', 'DEF'],
      ['DEF', 'PHY'],
      ['DRI', 'DEF'],
    ],
  },
  {
    id: 'Goalkeeper',
    pool: 'Goalkeeper',
    defaultPrimary: 'Reflexes',
    defaultSecondary: 'Speed',
    quickPairs: [
      ['Reflexes', 'Speed'],
      ['Diving', 'Handling'],
      ['Diving', 'Positioning'],
    ],
  },
];

export const OUTFIELD_CATEGORIES: OutfieldStatCategory[] = [
  'PAC',
  'SHO',
  'PAS',
  'DRI',
  'DEF',
  'PHY',
];

export const GOALKEEPER_CATEGORIES: GoalkeeperStatCategory[] = [
  'Diving',
  'Handling',
  'Kicking',
  'Reflexes',
  'Speed',
  'Positioning',
];

export interface ChemistryScalingInfo {
  chemistry: 0 | 1 | 2 | 3;
  plus9ClassGain: number;
  plus6ClassGain: number;
  plus3ClassGain: number;
  summary: string;
}

/**
 * Boost scaling (3/6/9 model), verified EA FC 27 (unchanged from FC 26).
 */
export const CHEMISTRY_SCALING_BY_LEVEL: Record<0 | 1 | 2 | 3, ChemistryScalingInfo> = {
  0: {
    chemistry: 0,
    plus9ClassGain: 0,
    plus6ClassGain: 0,
    plus3ClassGain: 0,
    summary: 'At 0 chemistry, a style gives nothing (+0); the player stays on exact base card attributes.',
  },
  1: {
    chemistry: 1,
    plus9ClassGain: 3,
    plus6ClassGain: 2,
    plus3ClassGain: 1,
    summary: 'At 1 chemistry, a +9-class attribute gains +3, a +6-class gains +2, and a +3-class gains +1.',
  },
  2: {
    chemistry: 2,
    plus9ClassGain: 6,
    plus6ClassGain: 4,
    plus3ClassGain: 2,
    summary: 'At 2 chemistry, a +9-class attribute gains +6, a +6-class gains +4, and a +3-class gains +2.',
  },
  3: {
    chemistry: 3,
    plus9ClassGain: 9,
    plus6ClassGain: 6,
    plus3ClassGain: 3,
    summary: 'At 3 chemistry, a +9-class attribute gains +9, a +6-class gains +6, and a +3-class gains +3.',
  },
};

/**
 * All 24 verified styles (19 outfield + 5 goalkeeper), unchanged from FC 26.
 * No per-attribute boost tables or prices are included.
 */
export const EAFC_CHEMISTRY_STYLES: EafcChemStyleDefinition[] = [
  // 19 Outfield styles
  {
    id: 'basic',
    name: 'Basic',
    pool: 'Outfield',
    categories: ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY'],
    spreadType: 'basic',
    isDefaultBasic: true,
  },
  {
    id: 'hunter',
    name: 'Hunter',
    pool: 'Outfield',
    categories: ['PAC', 'SHO'],
    spreadType: 'concentrated',
  },
  {
    id: 'hawk',
    name: 'Hawk',
    pool: 'Outfield',
    categories: ['PAC', 'SHO', 'PHY'],
    spreadType: 'spread',
  },
  {
    id: 'catalyst',
    name: 'Catalyst',
    pool: 'Outfield',
    categories: ['PAC', 'PAS'],
    spreadType: 'concentrated',
  },
  {
    id: 'engine',
    name: 'Engine',
    pool: 'Outfield',
    categories: ['PAC', 'PAS', 'DRI'],
    spreadType: 'spread',
  },
  {
    id: 'shadow',
    name: 'Shadow',
    pool: 'Outfield',
    categories: ['PAC', 'DEF'],
    spreadType: 'concentrated',
  },
  {
    id: 'anchor',
    name: 'Anchor',
    pool: 'Outfield',
    categories: ['PAC', 'DEF', 'PHY'],
    spreadType: 'spread',
  },
  {
    id: 'sniper',
    name: 'Sniper',
    pool: 'Outfield',
    categories: ['SHO', 'PHY'],
    spreadType: 'concentrated',
  },
  {
    id: 'finisher',
    name: 'Finisher',
    pool: 'Outfield',
    categories: ['SHO', 'DRI'],
    spreadType: 'concentrated',
  },
  {
    id: 'marksman',
    name: 'Marksman',
    pool: 'Outfield',
    categories: ['SHO', 'DRI', 'PHY'],
    spreadType: 'spread',
  },
  {
    id: 'deadeye',
    name: 'Deadeye',
    pool: 'Outfield',
    categories: ['SHO', 'PAS'],
    spreadType: 'concentrated',
  },
  {
    id: 'artist',
    name: 'Artist',
    pool: 'Outfield',
    categories: ['PAS', 'DRI'],
    spreadType: 'concentrated',
  },
  {
    id: 'architect',
    name: 'Architect',
    pool: 'Outfield',
    categories: ['PAS', 'PHY'],
    spreadType: 'concentrated',
  },
  {
    id: 'maestro',
    name: 'Maestro',
    pool: 'Outfield',
    categories: ['SHO', 'PAS', 'DRI'],
    spreadType: 'spread',
  },
  {
    id: 'powerhouse',
    name: 'Powerhouse',
    pool: 'Outfield',
    categories: ['PAS', 'DEF'],
    spreadType: 'concentrated',
  },
  {
    id: 'backbone',
    name: 'Backbone',
    pool: 'Outfield',
    categories: ['PAS', 'DEF', 'PHY'],
    spreadType: 'spread',
  },
  {
    id: 'guardian',
    name: 'Guardian',
    pool: 'Outfield',
    categories: ['DRI', 'DEF'],
    spreadType: 'concentrated',
  },
  {
    id: 'gladiator',
    name: 'Gladiator',
    pool: 'Outfield',
    categories: ['SHO', 'DEF'],
    spreadType: 'concentrated',
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    pool: 'Outfield',
    categories: ['DEF', 'PHY'],
    spreadType: 'concentrated',
  },

  // 5 Goalkeeper styles
  {
    id: 'gk-basic',
    name: 'GK Basic',
    pool: 'Goalkeeper',
    categories: ['Diving', 'Handling', 'Kicking', 'Reflexes', 'Speed', 'Positioning'],
    spreadType: 'basic',
    isDefaultBasic: true,
  },
  {
    id: 'wall',
    name: 'Wall',
    pool: 'Goalkeeper',
    categories: ['Diving', 'Handling', 'Kicking'],
    spreadType: 'spread',
  },
  {
    id: 'shield',
    name: 'Shield',
    pool: 'Goalkeeper',
    categories: ['Kicking', 'Reflexes', 'Speed'],
    spreadType: 'spread',
  },
  {
    id: 'cat',
    name: 'Cat',
    pool: 'Goalkeeper',
    categories: ['Reflexes', 'Speed', 'Positioning'],
    spreadType: 'spread',
  },
  {
    id: 'glove',
    name: 'Glove',
    pool: 'Goalkeeper',
    categories: ['Diving', 'Handling', 'Positioning'],
    spreadType: 'spread',
  },
];

export interface ChemStyleMatchResult {
  style: EafcChemStyleDefinition;
  extraCategories: EafcStatCategory[];
  isExactPairMatch: boolean;
  classificationLabel: 'concentrated' | 'spread';
}

/**
 * Matches all styles in the relevant pool (Outfield or Goalkeeper) whose category set
 * contains every chosen category (1 or 2), sorted by fewest total categories first,
 * then alphabetically.
 */
export function findMatchingChemStyles(
  positionGroup: EafcPositionGroup,
  selectedCategories: EafcStatCategory[]
): ChemStyleMatchResult[] {
  const pool: StylePool = positionGroup === 'Goalkeeper' ? 'Goalkeeper' : 'Outfield';
  const uniqueSelected = Array.from(new Set(selectedCategories));
  if (uniqueSelected.length === 0) return [];

  const matches = EAFC_CHEMISTRY_STYLES.filter(
    (style) =>
      style.pool === pool &&
      uniqueSelected.every((cat) => style.categories.includes(cat))
  );

  matches.sort((a, b) => {
    if (a.categories.length !== b.categories.length) {
      return a.categories.length - b.categories.length;
    }
    return a.name.localeCompare(b.name);
  });

  return matches.map((style) => {
    const extraCategories = style.categories.filter(
      (cat) => !uniqueSelected.includes(cat)
    );
    const classificationLabel: 'concentrated' | 'spread' =
      style.categories.length === 2 ? 'concentrated' : 'spread';
    const isExactPairMatch =
      uniqueSelected.length === 2 &&
      style.categories.length === 2 &&
      extraCategories.length === 0;

    return {
      style,
      extraCategories,
      isExactPairMatch,
      classificationLabel,
    };
  });
}
