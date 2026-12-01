/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  OSRS_MAX_LEVEL,
  OSRS_MIN_LEVEL,
  clampOsrsLevel,
  clampOsrsXp,
  getOsrsLevelForXp,
  getOsrsXpForLevel
} from './osrsXpData';

export type OsrsPrayerBoneId =
  | 'bones'
  | 'big_bones'
  | 'babydragon_bones'
  | 'wyrm_bones'
  | 'dragon_bones'
  | 'wyvern_bones'
  | 'fayrg_bones'
  | 'lava_dragon_bones'
  | 'raurg_bones'
  | 'hydra_bones'
  | 'dagannoth_bones'
  | 'ourg_bones'
  | 'superior_dragon_bones';

export type OsrsPrayerMethodId =
  | 'bury'
  | 'gilded_altar'
  | 'chaos_altar'
  | 'ectofuntus'
  | 'libation_bowl';

export interface OsrsPrayerBone {
  id: OsrsPrayerBoneId;
  name: string;
  buryXp: number | null;
  gildedXpOverride?: number;
  libationXp?: number;
  minPrayerLevel: number;
}

export interface OsrsPrayerMethod {
  id: OsrsPrayerMethodId;
  name: string;
  shortLabel: string;
  multiplierLabel: string;
  description: string;
}

export const OSRS_PRAYER_BONES: ReadonlyArray<OsrsPrayerBone> = [
  { id: 'bones', name: 'Bones', buryXp: 4.5, minPrayerLevel: 1 },
  {
    id: 'big_bones',
    name: 'Big bones',
    buryXp: 15,
    gildedXpOverride: 52.5,
    minPrayerLevel: 1
  },
  {
    id: 'babydragon_bones',
    name: 'Babydragon bones',
    buryXp: 30,
    minPrayerLevel: 1
  },
  { id: 'wyrm_bones', name: 'Wyrm bones', buryXp: 50, minPrayerLevel: 1 },
  {
    id: 'dragon_bones',
    name: 'Dragon bones',
    buryXp: 72,
    gildedXpOverride: 252,
    libationXp: 348,
    minPrayerLevel: 1
  },
  { id: 'wyvern_bones', name: 'Wyvern bones', buryXp: 72, minPrayerLevel: 1 },
  { id: 'fayrg_bones', name: 'Fayrg bones', buryXp: 84, minPrayerLevel: 1 },
  {
    id: 'lava_dragon_bones',
    name: 'Lava dragon bones',
    buryXp: 85,
    gildedXpOverride: 297.5,
    minPrayerLevel: 1
  },
  { id: 'raurg_bones', name: 'Raurg bones', buryXp: 96, minPrayerLevel: 1 },
  {
    id: 'hydra_bones',
    name: 'Hydra bones',
    buryXp: null,
    gildedXpOverride: 385,
    minPrayerLevel: 1
  },
  {
    id: 'dagannoth_bones',
    name: 'Dagannoth bones',
    buryXp: 125,
    gildedXpOverride: 437.5,
    minPrayerLevel: 1
  },
  { id: 'ourg_bones', name: 'Ourg bones', buryXp: 140, minPrayerLevel: 1 },
  {
    id: 'superior_dragon_bones',
    name: 'Superior dragon bones',
    buryXp: 150,
    gildedXpOverride: 525,
    minPrayerLevel: 70
  }
];

export const OSRS_PRAYER_METHODS: ReadonlyArray<OsrsPrayerMethod> = [
  {
    id: 'bury',
    name: 'Bury (Base XP)',
    shortLabel: 'Bury (1×)',
    multiplierLabel: '1× Base XP',
    description: 'Standard burying in inventory (1× base XP).'
  },
  {
    id: 'gilded_altar',
    name: 'Gilded Altar (Both Burners)',
    shortLabel: 'Gilded Altar (3.5×)',
    multiplierLabel: '3.5× Base XP',
    description: 'Player-owned house Gilded Altar with both incense burners lit (3.5×).'
  },
  {
    id: 'chaos_altar',
    name: 'Chaos Altar (3.5× + 50% Bone Save)',
    shortLabel: 'Chaos Altar (Avg 7×)',
    multiplierLabel: '3.5× + 50% save (~2× offerings)',
    description:
      'Wilderness Chaos Altar awards 3.5× per offering with a 50% chance not to consume the bone (expected ~504 XP per Dragon bone).'
  },
  {
    id: 'ectofuntus',
    name: 'Ectofuntus',
    shortLabel: 'Ectofuntus (4×)',
    multiplierLabel: '4× Base XP',
    description: 'Grinding bones into bonemeal and worshipping the Ectofuntus (4×).'
  },
  {
    id: 'libation_bowl',
    name: 'Libation Bowl (Teomat, Sunfire Wine)',
    shortLabel: 'Libation Bowl (348 Dragon)',
    multiplierLabel: '348 XP (Dragon bones only)',
    description:
      'Verified Teomat Libation Bowl rate given specifically for Dragon bones (348 XP per bone).'
  }
];

export function getOsrsPrayerXpPerBone(
  bone: OsrsPrayerBone,
  methodId: OsrsPrayerMethodId
): number | null {
  switch (methodId) {
    case 'bury':
      return bone.buryXp;
    case 'gilded_altar':
      if (bone.gildedXpOverride !== undefined) return bone.gildedXpOverride;
      return bone.buryXp !== null ? bone.buryXp * 3.5 : null;
    case 'chaos_altar': {
      const gilded = getOsrsPrayerXpPerBone(bone, 'gilded_altar');
      return gilded !== null ? gilded * 2 : null;
    }
    case 'ectofuntus':
      return bone.buryXp !== null ? bone.buryXp * 4 : null;
    case 'libation_bowl':
      return bone.libationXp ?? null;
  }
}

export interface OsrsPrayerPlanInput {
  currentXp: number;
  targetLevel: number;
  boneId: OsrsPrayerBoneId;
  methodId: OsrsPrayerMethodId;
  pricePerBone: number | null;
}

export interface OsrsPrayerPlanResult {
  currentXp: number;
  currentLevel: number;
  targetLevel: number;
  targetXp: number;
  xpRemaining: number;
  bone: OsrsPrayerBone;
  method: OsrsPrayerMethod;
  xpPerBone: number | null;
  bonesNeeded: number | null;
  belowSuperiorRequirement: boolean;
  pricePerBone: number | null;
  totalCost: number | null;
}

export function calculateOsrsPrayerPlan(
  input: OsrsPrayerPlanInput
): OsrsPrayerPlanResult {
  const currentXp = clampOsrsXp(input.currentXp);
  const currentLevel = getOsrsLevelForXp(currentXp);
  const targetLevel = Math.max(
    OSRS_MIN_LEVEL,
    Math.min(OSRS_MAX_LEVEL, clampOsrsLevel(input.targetLevel))
  );
  const targetXp = getOsrsXpForLevel(targetLevel);
  const xpRemaining = Math.max(0, targetXp - currentXp);

  const bone =
    OSRS_PRAYER_BONES.find((b) => b.id === input.boneId) ??
    OSRS_PRAYER_BONES[4]; // Dragon bones
  const method =
    OSRS_PRAYER_METHODS.find((m) => m.id === input.methodId) ??
    OSRS_PRAYER_METHODS[1]; // Gilded altar

  const xpPerBone = getOsrsPrayerXpPerBone(bone, method.id);
  const bonesNeeded =
    xpPerBone !== null && xpPerBone > 0
      ? xpRemaining === 0
        ? 0
        : Math.ceil(xpRemaining / xpPerBone)
      : null;

  const belowSuperiorRequirement = currentLevel < bone.minPrayerLevel;

  const validPrice =
    input.pricePerBone !== null &&
    Number.isFinite(input.pricePerBone) &&
    input.pricePerBone > 0
      ? input.pricePerBone
      : null;

  const totalCost =
    validPrice !== null && bonesNeeded !== null
      ? bonesNeeded * validPrice
      : null;

  return {
    currentXp,
    currentLevel,
    targetLevel,
    targetXp,
    xpRemaining,
    bone,
    method,
    xpPerBone,
    bonesNeeded,
    belowSuperiorRequirement,
    pricePerBone: validPrice,
    totalCost
  };
}
