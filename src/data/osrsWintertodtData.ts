/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const OSRS_WINTERTODT_REQ_FIREMAKING = 50;
export const OSRS_WINTERTODT_MIN_REWARD_POINTS = 500;
export const OSRS_WINTERTODT_PHOENIX_DENOMINATOR = 5000;

export interface OsrsWintertodtActionSpec {
  id:
    | 'light_brazier'
    | 'cut_root'
    | 'feed_root'
    | 'fletch_kindling'
    | 'feed_kindling'
    | 'fix_brazier'
    | 'make_potion';
  label: string;
  points: number;
  skill: 'Firemaking' | 'Woodcutting' | 'Fletching' | 'Construction' | 'Herblore';
  xpMultiplier: number;
  requiresPoh?: boolean;
  note?: string;
}

/**
 * 4a + 4b: Verified points per action and level-scaled XP multipliers.
 */
export const OSRS_WINTERTODT_ACTIONS: ReadonlyArray<OsrsWintertodtActionSpec> = [
  {
    id: 'light_brazier',
    label: 'Lighting a brazier',
    points: 25,
    skill: 'Firemaking',
    xpMultiplier: 6
  },
  {
    id: 'cut_root',
    label: 'Cutting a bruma root',
    points: 0,
    skill: 'Woodcutting',
    xpMultiplier: 0.3,
    note: '0 points (XP only)'
  },
  {
    id: 'feed_root',
    label: 'Feeding a bruma root',
    points: 10,
    skill: 'Firemaking',
    xpMultiplier: 3
  },
  {
    id: 'fletch_kindling',
    label: 'Fletching root → kindling',
    points: 0,
    skill: 'Fletching',
    xpMultiplier: 0.6,
    note: '0 points (XP only)'
  },
  {
    id: 'feed_kindling',
    label: 'Feeding bruma kindling',
    points: 25,
    skill: 'Firemaking',
    xpMultiplier: 3.8
  },
  {
    id: 'fix_brazier',
    label: 'Fixing a broken brazier',
    points: 25,
    skill: 'Construction',
    xpMultiplier: 4,
    requiresPoh: true,
    note: 'Construction XP only if player owns a POH'
  },
  {
    id: 'make_potion',
    label: 'Creating a rejuvenation potion',
    points: 0,
    skill: 'Herblore',
    xpMultiplier: 0.1,
    note: 'Herblore XP (healing pyromancer gives 75 pts)'
  }
];

export const OSRS_WINTERTODT_HEAL_PYROMANCER_POINTS = 75; // Raised Oct 2024; was 30
export const OSRS_WINTERTODT_SUBDUE_FM_MULTIPLIER = 100; // Requires >= 500 points

/**
 * 4d: Pyromancer outfit Firemaking XP bonuses (osrsmath + XP Department/RuneFanatics).
 * Note: Whether the outfit boosts the 100x subdue XP is UNVERIFIED — never asserted here.
 */
export interface OsrsPyromancerPiece {
  id: 'hood' | 'garb' | 'robe' | 'boots';
  label: string;
  bonusPct: number;
}

export const OSRS_PYROMANCER_PIECES: ReadonlyArray<OsrsPyromancerPiece> = [
  { id: 'hood', label: 'Pyromancer hood', bonusPct: 0.4 },
  { id: 'garb', label: 'Pyromancer garb', bonusPct: 0.8 },
  { id: 'robe', label: 'Pyromancer robe', bonusPct: 0.6 },
  { id: 'boots', label: 'Pyromancer boots', bonusPct: 0.2 }
];

export const OSRS_PYROMANCER_SET_BONUS_PCT = 0.5; // Total 2.5% when all 4 worn

export interface OsrsWintertodtActionCounts {
  lightBrazier: number;
  cutRoot: number;
  feedRoot: number;
  fletchKindling: number;
  feedKindling: number;
  fixBrazier: number;
  healPyromancer: number;
  makePotion: number;
}

export interface OsrsWintertodtLevels {
  firemaking: number;
  woodcutting: number;
  fletching: number;
  construction: number;
  herblore: number;
  ownsPoh: boolean;
}

export interface OsrsWintertodtOutfitState {
  hood: boolean;
  garb: boolean;
  robe: boolean;
  boots: boolean;
}

export interface OsrsWintertodtGameResult {
  totalPoints: number;
  qualifiesForReward: boolean;
  guaranteedRolls: number;
  leftoverPoints: number;
  bonusRollChancePct: number;
  expectedRolls: number;
  phoenixChanceAtMinRollsPct: number; // Exact for guaranteed rolls
  phoenixChanceExpectedPct: number;
  actionFiremakingXpBase: number;
  actionFiremakingXpWithOutfit: number;
  subdueFiremakingXp: number;
  totalFiremakingXpBase: number;
  totalFiremakingXpActionsWithOutfit: number;
  woodcuttingXp: number;
  fletchingXp: number;
  constructionXp: number;
  herbloreXp: number;
  outfitBonusPct: number;
}

export function getPyromancerBonusPct(outfit: OsrsWintertodtOutfitState): number {
  let pct = 0;
  let count = 0;
  if (outfit.hood) {
    pct += 0.4;
    count++;
  }
  if (outfit.garb) {
    pct += 0.8;
    count++;
  }
  if (outfit.robe) {
    pct += 0.6;
    count++;
  }
  if (outfit.boots) {
    pct += 0.2;
    count++;
  }
  if (count === 4) {
    pct += OSRS_PYROMANCER_SET_BONUS_PCT;
  }
  return Math.round(pct * 10) / 10;
}

/**
 * 4c: 500 points = 2 rolls; every further full 500 points = +1 guaranteed roll;
 * every 5 leftover points = 1% chance of 1 more roll.
 * No unverified max-rolls cap (26 vs 28) is imposed.
 */
export function calculateWintertodtRolls(points: number): {
  qualifies: boolean;
  guaranteedRolls: number;
  leftoverPoints: number;
  bonusRollChancePct: number;
  expectedRolls: number;
} {
  const cleanPoints = Math.max(0, Math.floor(points));
  if (cleanPoints < OSRS_WINTERTODT_MIN_REWARD_POINTS) {
    return {
      qualifies: false,
      guaranteedRolls: 0,
      leftoverPoints: 0,
      bonusRollChancePct: 0,
      expectedRolls: 0
    };
  }
  const extraFullBlocks = Math.floor((cleanPoints - 500) / 500);
  const guaranteedRolls = 2 + extraFullBlocks;
  const leftoverPoints = cleanPoints % 500;
  const bonusRollChancePct = leftoverPoints / 5; // Every 5 leftover points = 1% chance
  const expectedRolls = guaranteedRolls + bonusRollChancePct / 100;
  return {
    qualifies: true,
    guaranteedRolls,
    leftoverPoints,
    bonusRollChancePct,
    expectedRolls
  };
}

export function calculateWintertodtGame(
  counts: OsrsWintertodtActionCounts,
  levels: OsrsWintertodtLevels,
  outfit: OsrsWintertodtOutfitState
): OsrsWintertodtGameResult {
  const cLight = Math.max(0, Math.floor(counts.lightBrazier));
  const cCut = Math.max(0, Math.floor(counts.cutRoot));
  const cFeedRoot = Math.max(0, Math.floor(counts.feedRoot));
  const cFletch = Math.max(0, Math.floor(counts.fletchKindling));
  const cFeedKindling = Math.max(0, Math.floor(counts.feedKindling));
  const cFix = Math.max(0, Math.floor(counts.fixBrazier));
  const cHeal = Math.max(0, Math.floor(counts.healPyromancer));
  const cPotion = Math.max(0, Math.floor(counts.makePotion));

  const totalPoints =
    cLight * 25 +
    cFeedRoot * 10 +
    cFeedKindling * 25 +
    cFix * 25 +
    cHeal * OSRS_WINTERTODT_HEAL_PYROMANCER_POINTS;

  const rolls = calculateWintertodtRolls(totalPoints);
  const outfitBonusPct = getPyromancerBonusPct(outfit);
  const outfitMult = 1 + outfitBonusPct / 100;

  const fmLvl = Math.max(1, Math.min(99, Math.floor(levels.firemaking)));
  const wcLvl = Math.max(1, Math.min(99, Math.floor(levels.woodcutting)));
  const fletchLvl = Math.max(1, Math.min(99, Math.floor(levels.fletching)));
  const conLvl = Math.max(1, Math.min(99, Math.floor(levels.construction)));
  const herbLvl = Math.max(1, Math.min(99, Math.floor(levels.herblore)));

  const actionFiremakingXpBase =
    cLight * 6 * fmLvl +
    cFeedRoot * 3 * fmLvl +
    cFeedKindling * 3.8 * fmLvl;

  const actionFiremakingXpWithOutfit = actionFiremakingXpBase * outfitMult;
  const subdueFiremakingXp = rolls.qualifies
    ? OSRS_WINTERTODT_SUBDUE_FM_MULTIPLIER * fmLvl
    : 0;

  const totalFiremakingXpBase = actionFiremakingXpBase + subdueFiremakingXp;
  const totalFiremakingXpActionsWithOutfit =
    actionFiremakingXpWithOutfit + subdueFiremakingXp;

  const woodcuttingXp = cCut * 0.3 * wcLvl;
  const fletchingXp = cFletch * 0.6 * fletchLvl;
  const constructionXp = levels.ownsPoh ? cFix * 4 * conLvl : 0;
  const herbloreXp = cPotion * 0.1 * herbLvl;

  const pMiss = 1 - 1 / OSRS_WINTERTODT_PHOENIX_DENOMINATOR;
  const phoenixChanceAtMinRollsPct =
    rolls.guaranteedRolls > 0
      ? (1 - Math.pow(pMiss, rolls.guaranteedRolls)) * 100
      : 0;
  const phoenixChanceExpectedPct =
    rolls.expectedRolls > 0
      ? (1 - Math.pow(pMiss, rolls.expectedRolls)) * 100
      : 0;

  return {
    totalPoints,
    qualifiesForReward: rolls.qualifies,
    guaranteedRolls: rolls.guaranteedRolls,
    leftoverPoints: rolls.leftoverPoints,
    bonusRollChancePct: rolls.bonusRollChancePct,
    expectedRolls: rolls.expectedRolls,
    phoenixChanceAtMinRollsPct,
    phoenixChanceExpectedPct,
    actionFiremakingXpBase,
    actionFiremakingXpWithOutfit,
    subdueFiremakingXp,
    totalFiremakingXpBase,
    totalFiremakingXpActionsWithOutfit,
    woodcuttingXp,
    fletchingXp,
    constructionXp,
    herbloreXp,
    outfitBonusPct
  };
}
