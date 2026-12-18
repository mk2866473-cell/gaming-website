/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OsrsSkillMethodOption } from './osrsSkillMethodEngine';

export type OsrsEssenceRequirement =
  | 'Rune/Pure'
  | 'Pure'
  | 'Dark essence fragment';

export interface OsrsRunecraftRune extends OsrsSkillMethodOption {
  category: 'Standard Altars';
  essenceType: OsrsEssenceRequirement;
  supportsDaeyalt: boolean;
  /** Multiple rune level thresholds: [multiplier, levelRequired]. Empty = never multiplies. */
  multiThresholds: ReadonlyArray<{ multiplier: number; level: number; note?: string }>;
  zmiEligible: boolean;
  gotrPortalTier?: 'Weak' | 'Medium' | 'Strong' | 'Overcharged';
}

/**
 * 3a + 3b: Verified XP per essence used (NOT per rune produced).
 */
export const OSRS_RUNECRAFT_RUNES: ReadonlyArray<OsrsRunecraftRune> = [
  {
    id: 'air_rune',
    name: 'Air rune',
    category: 'Standard Altars',
    requiredLevel: 1,
    xpPerAction: 5,
    essenceType: 'Rune/Pure',
    supportsDaeyalt: true,
    multiThresholds: [
      { multiplier: 2, level: 11 },
      { multiplier: 3, level: 22 },
      { multiplier: 4, level: 33 },
      { multiplier: 5, level: 44 },
      { multiplier: 6, level: 55 },
      { multiplier: 7, level: 66 },
      { multiplier: 8, level: 77 },
      { multiplier: 9, level: 88 },
      { multiplier: 10, level: 99 }
    ],
    zmiEligible: true,
    gotrPortalTier: 'Weak',
    materialsSummary: 'Rune/Pure essence (5 XP/ess)'
  },
  {
    id: 'mind_rune',
    name: 'Mind rune',
    category: 'Standard Altars',
    requiredLevel: 2,
    xpPerAction: 5.5,
    essenceType: 'Rune/Pure',
    supportsDaeyalt: true,
    multiThresholds: [
      { multiplier: 2, level: 14 },
      { multiplier: 3, level: 28 },
      { multiplier: 4, level: 42 },
      { multiplier: 5, level: 56 },
      { multiplier: 6, level: 70 },
      { multiplier: 7, level: 84 },
      { multiplier: 8, level: 98 }
    ],
    zmiEligible: true,
    gotrPortalTier: 'Weak',
    materialsSummary: 'Rune/Pure essence (5.5 XP/ess)'
  },
  {
    id: 'water_rune',
    name: 'Water rune',
    category: 'Standard Altars',
    requiredLevel: 5,
    xpPerAction: 6,
    essenceType: 'Rune/Pure',
    supportsDaeyalt: true,
    multiThresholds: [
      { multiplier: 2, level: 19 },
      { multiplier: 3, level: 38 },
      { multiplier: 4, level: 57 },
      { multiplier: 5, level: 76 },
      { multiplier: 6, level: 95 }
    ],
    zmiEligible: true,
    gotrPortalTier: 'Medium',
    materialsSummary: 'Rune/Pure essence (6 XP/ess)'
  },
  {
    id: 'earth_rune',
    name: 'Earth rune',
    category: 'Standard Altars',
    requiredLevel: 9,
    xpPerAction: 6.5,
    essenceType: 'Rune/Pure',
    supportsDaeyalt: true,
    multiThresholds: [
      { multiplier: 2, level: 26 },
      { multiplier: 3, level: 52 },
      { multiplier: 4, level: 78 },
      { multiplier: 5, level: 104, note: 'Requires +5 boost' }
    ],
    zmiEligible: true,
    gotrPortalTier: 'Strong',
    materialsSummary: 'Rune/Pure essence (6.5 XP/ess)'
  },
  {
    id: 'fire_rune',
    name: 'Fire rune',
    category: 'Standard Altars',
    requiredLevel: 14,
    xpPerAction: 7,
    essenceType: 'Rune/Pure',
    supportsDaeyalt: true,
    multiThresholds: [
      { multiplier: 2, level: 35 },
      { multiplier: 3, level: 70 }
    ],
    zmiEligible: true,
    gotrPortalTier: 'Overcharged',
    materialsSummary: 'Rune/Pure essence (7 XP/ess)'
  },
  {
    id: 'body_rune',
    name: 'Body rune',
    category: 'Standard Altars',
    requiredLevel: 20,
    xpPerAction: 7.5,
    essenceType: 'Rune/Pure',
    supportsDaeyalt: true,
    multiThresholds: [
      { multiplier: 2, level: 46 },
      { multiplier: 3, level: 92 }
    ],
    zmiEligible: true,
    gotrPortalTier: 'Weak',
    materialsSummary: 'Rune/Pure essence (7.5 XP/ess)'
  },
  {
    id: 'cosmic_rune',
    name: 'Cosmic rune',
    category: 'Standard Altars',
    requiredLevel: 27,
    xpPerAction: 8,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [{ multiplier: 2, level: 59 }],
    zmiEligible: true,
    gotrPortalTier: 'Medium',
    materialsSummary: 'Pure essence (8 XP/ess)'
  },
  {
    id: 'sunfire_rune',
    name: 'Sunfire rune',
    category: 'Standard Altars',
    requiredLevel: 33,
    xpPerAction: 9,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [
      { multiplier: 2, level: 49 },
      { multiplier: 3, level: 98 }
    ],
    zmiEligible: false,
    materialsSummary: 'Pure essence (9 XP/ess)'
  },
  {
    id: 'chaos_rune',
    name: 'Chaos rune',
    category: 'Standard Altars',
    requiredLevel: 35,
    xpPerAction: 8.5,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [{ multiplier: 2, level: 74 }],
    zmiEligible: true,
    gotrPortalTier: 'Medium',
    materialsSummary: 'Pure essence (8.5 XP/ess)'
  },
  {
    id: 'astral_rune',
    name: 'Astral rune',
    category: 'Standard Altars',
    requiredLevel: 40,
    xpPerAction: 8.7,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [{ multiplier: 2, level: 82 }],
    zmiEligible: true,
    materialsSummary: 'Pure essence (8.7 XP/ess)'
  },
  {
    id: 'nature_rune',
    name: 'Nature rune',
    category: 'Standard Altars',
    requiredLevel: 44,
    xpPerAction: 9,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [{ multiplier: 2, level: 91 }],
    zmiEligible: true,
    gotrPortalTier: 'Strong',
    materialsSummary: 'Pure essence (9 XP/ess)'
  },
  {
    id: 'law_rune',
    name: 'Law rune',
    category: 'Standard Altars',
    requiredLevel: 54,
    xpPerAction: 9.5,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [{ multiplier: 2, level: 95 }],
    zmiEligible: true,
    gotrPortalTier: 'Strong',
    materialsSummary: 'Pure essence (9.5 XP/ess)'
  },
  {
    id: 'death_rune',
    name: 'Death rune',
    category: 'Standard Altars',
    requiredLevel: 65,
    xpPerAction: 10,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [{ multiplier: 2, level: 99 }],
    zmiEligible: true,
    gotrPortalTier: 'Overcharged',
    materialsSummary: 'Pure essence (10 XP/ess)'
  },
  {
    id: 'blood_rune_true',
    name: 'Blood rune (True Altar)',
    category: 'Standard Altars',
    requiredLevel: 77,
    xpPerAction: 10.5,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [],
    zmiEligible: true,
    gotrPortalTier: 'Overcharged',
    materialsSummary: 'Pure essence (10.5 XP/ess)'
  },
  {
    id: 'blood_rune_arceuus',
    name: 'Blood rune (Arceuus)',
    category: 'Standard Altars',
    requiredLevel: 77,
    xpPerAction: 23.8,
    essenceType: 'Dark essence fragment',
    supportsDaeyalt: false,
    multiThresholds: [],
    zmiEligible: false,
    materialsSummary: 'Dark essence fragment (23.8 XP/frag · 97.7 XP/block)'
  },
  {
    id: 'soul_rune_arceuus',
    name: 'Soul rune (Arceuus)',
    category: 'Standard Altars',
    requiredLevel: 90,
    xpPerAction: 29.7,
    essenceType: 'Dark essence fragment',
    supportsDaeyalt: false,
    multiThresholds: [],
    zmiEligible: true,
    materialsSummary: 'Dark essence fragment (29.7 XP/frag · 121.3 XP/block)'
  },
  {
    id: 'wrath_rune',
    name: 'Wrath rune',
    category: 'Standard Altars',
    requiredLevel: 95,
    xpPerAction: 8,
    essenceType: 'Pure',
    supportsDaeyalt: true,
    multiThresholds: [],
    zmiEligible: false,
    materialsSummary: 'Pure essence (8 XP/ess)'
  }
];

/**
 * Arceuus dense essence block math:
 * 1 dense block -> 2.5 XP at Dark Altar -> 4 dark fragments.
 * Blood per block = 2.5 + 4 * 23.8 = 97.7 XP
 * Soul per block = 2.5 + 4 * 29.7 = 121.3 XP
 */
export const ARCEUUS_DENSE_BLOCK_MATH = {
  darkAltarXpPerBlock: 2.5,
  fragmentsPerBlock: 4,
  bloodXpPerFragment: 23.8,
  bloodXpPerBlock: 97.7,
  soulXpPerFragment: 29.7,
  soulXpPerBlock: 121.3
} as const;

export function getRuneMultiplierAtLevel(
  rune: OsrsRunecraftRune,
  runecraftLevel: number
): number {
  let mult = 1;
  for (const t of rune.multiThresholds) {
    if (runecraftLevel >= t.level && t.multiplier > mult) {
      mult = t.multiplier;
    }
  }
  return mult;
}

/**
 * 3c. Combination Runes — XP per rune CREATED (not per essence).
 * 50% base failure rate without Binding necklace or Magic Imbue.
 */
export interface OsrsCombinationRune {
  id: string;
  name: string;
  components: string;
  requiredLevel: number;
  lowerAltarLabel: string;
  xpLowerAltar: number;
  higherAltarLabel: string | null;
  xpHigherAltar: number | null;
}

export const OSRS_COMBINATION_RUNES: ReadonlyArray<OsrsCombinationRune> = [
  {
    id: 'mist',
    name: 'Mist rune',
    components: 'Air + Water',
    requiredLevel: 6,
    lowerAltarLabel: 'Air altar',
    xpLowerAltar: 8,
    higherAltarLabel: 'Water altar',
    xpHigherAltar: 8.5
  },
  {
    id: 'dust',
    name: 'Dust rune',
    components: 'Air + Earth',
    requiredLevel: 10,
    lowerAltarLabel: 'Air altar',
    xpLowerAltar: 8.3,
    higherAltarLabel: 'Earth altar',
    xpHigherAltar: 9
  },
  {
    id: 'mud',
    name: 'Mud rune',
    components: 'Water + Earth',
    requiredLevel: 13,
    lowerAltarLabel: 'Water altar',
    xpLowerAltar: 9.3,
    higherAltarLabel: 'Earth altar',
    xpHigherAltar: 9.5
  },
  {
    id: 'smoke',
    name: 'Smoke rune',
    components: 'Air + Fire',
    requiredLevel: 15,
    lowerAltarLabel: 'Air altar',
    xpLowerAltar: 8.5,
    higherAltarLabel: 'Fire altar',
    xpHigherAltar: 9.5
  },
  {
    id: 'steam',
    name: 'Steam rune',
    components: 'Water + Fire',
    requiredLevel: 19,
    lowerAltarLabel: 'Water altar',
    xpLowerAltar: 9.3,
    higherAltarLabel: 'Fire altar',
    xpHigherAltar: 10
  },
  {
    id: 'lava',
    name: 'Lava rune',
    components: 'Earth + Fire',
    requiredLevel: 23,
    lowerAltarLabel: 'Earth altar',
    xpLowerAltar: 10,
    higherAltarLabel: 'Fire altar',
    xpHigherAltar: 10.5
  },
  {
    id: 'aether',
    name: 'Aether rune',
    components: 'Cosmic + Soul',
    requiredLevel: 90,
    lowerAltarLabel: 'Single value',
    xpLowerAltar: 20,
    higherAltarLabel: null,
    xpHigherAltar: null
  }
];

/**
 * 3d. ZMI / Ourania Altar level-band averages (must be labelled "average, level-dependent").
 */
export const OSRS_ZMI_LEVEL_BAND_AVERAGES: ReadonlyArray<{
  id: string;
  bandLabel: string;
  avgXpPerPureEssence: number;
}> = [
  { id: 'zmi_1_9', bandLabel: 'Levels 1–9 (average, level-dependent)', avgXpPerPureEssence: 9.39 },
  { id: 'zmi_10_19', bandLabel: 'Levels 10–19 (average, level-dependent)', avgXpPerPureEssence: 10.52 },
  { id: 'zmi_20_29', bandLabel: 'Levels 20–29 (average, level-dependent)', avgXpPerPureEssence: 11.34 },
  { id: 'zmi_30_39', bandLabel: 'Levels 30–39 (average, level-dependent)', avgXpPerPureEssence: 12.27 },
  { id: 'zmi_40_49', bandLabel: 'Levels 40–49 (average, level-dependent)', avgXpPerPureEssence: 12.9 },
  { id: 'zmi_50_59', bandLabel: 'Levels 50–59 (average, level-dependent)', avgXpPerPureEssence: 13.47 },
  { id: 'zmi_60_69', bandLabel: 'Levels 60–69 (average, level-dependent)', avgXpPerPureEssence: 13.63 },
  { id: 'zmi_70_79', bandLabel: 'Levels 70–79 (average, level-dependent)', avgXpPerPureEssence: 14.59 },
  { id: 'zmi_80_89', bandLabel: 'Levels 80–89 (average, level-dependent)', avgXpPerPureEssence: 14.9 },
  { id: 'zmi_90_98', bandLabel: 'Levels 90–98 (average, level-dependent)', avgXpPerPureEssence: 15.35 },
  { id: 'zmi_99', bandLabel: 'Level 99 (average, level-dependent)', avgXpPerPureEssence: 15.58 }
];

/**
 * 3e. Guardians of the Rift (GOTR) fixed constants.
 */
export interface OsrsGotrCellTier {
  tier: 'Weak' | 'Medium' | 'Strong' | 'Overcharged';
  altars: string;
  placeBarrierEnergy: number;
  strengthenEnergy: number | null;
  rechargeEnergy: number;
  cellUseRunecraftXp: number;
  createGuardianEnergy: number;
  createGuardianCraftingXp: number;
}

export const OSRS_GOTR_CONSTANTS = {
  minRunecraftLevel: 27,
  questRequirement: 'Temple of the Eye',
  guardianStoneXp: 5,
  guardianStoneEnergyNormal: 2,
  guardianStoneEnergyPoly: 3,
  endOfGameBonusMultiplier: 45,
  endOfGameMinTotalEnergy: 300,
  energyPerRewardPoint: 100,
  maxEnergyPerType: 1000,
  maxTotalEnergyPerGame: 1200,
  repairTileFragments: 12,
  repairTileEnergyEachType: 25
} as const;

export const OSRS_GOTR_CELL_TIERS: ReadonlyArray<OsrsGotrCellTier> = [
  {
    tier: 'Weak',
    altars: 'Air, Mind, Body',
    placeBarrierEnergy: 17,
    strengthenEnergy: null,
    rechargeEnergy: 2,
    cellUseRunecraftXp: 30,
    createGuardianEnergy: 6,
    createGuardianCraftingXp: 80
  },
  {
    tier: 'Medium',
    altars: 'Water, Cosmic, Chaos',
    placeBarrierEnergy: 20,
    strengthenEnergy: 7,
    rechargeEnergy: 5,
    cellUseRunecraftXp: 100,
    createGuardianEnergy: 15,
    createGuardianCraftingXp: 80
  },
  {
    tier: 'Strong',
    altars: 'Earth, Nature, Law',
    placeBarrierEnergy: 24,
    strengthenEnergy: 13,
    rechargeEnergy: 9,
    cellUseRunecraftXp: 180,
    createGuardianEnergy: 27,
    createGuardianCraftingXp: 80
  },
  {
    tier: 'Overcharged',
    altars: 'Fire, Death, Blood',
    placeBarrierEnergy: 30,
    strengthenEnergy: 22,
    rechargeEnergy: 15,
    cellUseRunecraftXp: 250,
    createGuardianEnergy: 45,
    createGuardianCraftingXp: 80
  }
];
