/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * §11 Free Fire & Free Fire MAX Ballistics & Weapon Data Module
 *
 * Patch Label: OB55 (live since 16 Sep 2026).
 * Garena does not publish a per-shot HP damage table.
 * Armour models are in conflict (no single verified truth; all percentages are editable source-labelled presets).
 * Stat-bar ratings (0–100) are RATINGS, not HP damage.
 * HP-model anchor (AK 61 HP, 560 RPM) is labelled as a single-source family (calculators.games / freefirehub).
 */

export const FREE_FIRE_BALLISTICS_META = {
  patchLabel: 'OB55 (Live since 16 Sep 2026)',
  defaultTargetHp: 200,
  targetHpNote:
    'Target: 200 HP, no healing (Garena Craftland documentation confirms maximum health 200).',
  fireIntervalFormula: 'Fire interval = 60 / RPM',
  shotsToKillFormula: 'Shots to kill = ceil(HP / damage per hit)',
  ttkFormula: 'TTK = (shots − 1) × fire interval (first shot lands at t = 0)',
  dpsFormula: 'DPS = damage per hit × RPM / 60',
  nkbMitigationFormula:
    'Net Armour Mitigation = Base Vest Reduction × (1 − Total Weapon AP)',
  modelsInConflictWarning:
    'MODELS IN CONFLICT: Armour reduction percentages are NOT verified facts in Free Fire. Three conflicting published models exist. Every value is user-editable.',
  ob51Vest4Note:
    'OB51 removed the Lv4 vest from Battle Royale map spawns; Lv4 remains vestigial/historical.',
  craftlandHeadMultiplierWarning:
    'Garena Craftland docs state a 5.5 + Headshot DMG ratio formula which applies to Craftland custom modes, NOT standard Battle Royale. Standard v1 calculates body shots.',
} as const;

export type FreeFireArmourModelKey = 'calculators_games' | 'old_guides' | 'nkb';

export interface FreeFireVestPreset {
  id: FreeFireArmourModelKey;
  name: string;
  sourceFamily: string;
  description: string;
  vestPercentages: {
    lv0: number;
    lv1: number | null;
    lv2: number | null;
    lv3: number | null;
    lv4: number | null;
  };
}

export const FREE_FIRE_ARMOUR_PRESETS: ReadonlyArray<FreeFireVestPreset> = [
  {
    id: 'calculators_games',
    name: 'calculators.games OB55 Model',
    sourceFamily: 'calculators.games FAQ (OB55 Engine)',
    description:
      'Current-patch web calculator engine: Lv1 ~25%, Lv2 50%, Lv3 ~65%. Single source family.',
    vestPercentages: {
      lv0: 0,
      lv1: 25,
      lv2: 50,
      lv3: 65,
      lv4: null,
    },
  },
  {
    id: 'old_guides',
    name: 'Old-Guide Family (2020–22)',
    sourceFamily: 'gurugamer / gamingonphone / vcgamers (Mutually copied)',
    description:
      'Legacy 2020–2022 guide family: Lv1 33%, Lv2 50%, Lv3 66%, Lv4 70%. (OB51 removed Lv4 from BR spawns).',
    vestPercentages: {
      lv0: 0,
      lv1: 33,
      lv2: 50,
      lv3: 66,
      lv4: 70,
    },
  },
  {
    id: 'nkb',
    name: 'NKB Synergy Model (OB55)',
    sourceFamily: 'NKB synergy-builder FAQ worked example',
    description:
      'Published with explicit AP interaction formula: Lv3 Vest = 55% base reduction.',
    vestPercentages: {
      lv0: 0,
      lv1: null,
      lv2: null,
      lv3: 55,
      lv4: null,
    },
  },
];

export interface FreeFireStatBarWeapon {
  id: string;
  name: string;
  weaponClass: 'AR' | 'SMG' | 'SR';
  damageRating: number;
  rangeRating: number;
  rofRating: number;
  magSize: number;
  sourceAgreement: string;
}

/**
 * §11c In-Game Stat-Bar Table: RATINGS, not HP damage.
 * Cross-verified across 2+ independent sources (gamingonphone, mokoweb, ldshop, sportsdunia, BlueStacks).
 */
export const FREE_FIRE_STAT_BAR_WEAPONS: ReadonlyArray<FreeFireStatBarWeapon> = [
  {
    id: 'ak',
    name: 'AK',
    weaponClass: 'AR',
    damageRating: 61,
    rangeRating: 72,
    rofRating: 56,
    magSize: 30,
    sourceAgreement: 'gamingonphone, mokoweb, ldshop, freefirehub (Consensus 61/72/56/30)',
  },
  {
    id: 'groza',
    name: 'Groza',
    weaponClass: 'AR',
    damageRating: 61,
    rangeRating: 77,
    rofRating: 58,
    magSize: 30,
    sourceAgreement: 'gamingonphone (61), BlueStacks top-10 (61/77/58/30)',
  },
  {
    id: 'm4a1',
    name: 'M4A1',
    weaponClass: 'AR',
    damageRating: 53,
    rangeRating: 77,
    rofRating: 56,
    magSize: 30,
    sourceAgreement: 'gamingonphone, mokoweb (Consensus 53/77/56/30)',
  },
  {
    id: 'scar',
    name: 'SCAR',
    weaponClass: 'AR',
    damageRating: 53,
    rangeRating: 60,
    rofRating: 61,
    magSize: 30,
    sourceAgreement: 'mokoweb, BlueStacks guide, sportsdunia (Consensus 53/60/61/30)',
  },
  {
    id: 'mp40',
    name: 'MP40',
    weaponClass: 'SMG',
    damageRating: 48,
    rangeRating: 22,
    rofRating: 83,
    magSize: 20,
    sourceAgreement: 'mokoweb, gamingonphone, sportsdunia (Consensus 48/22/83/20)',
  },
  {
    id: 'vector',
    name: 'Vector',
    weaponClass: 'SMG',
    damageRating: 47,
    rangeRating: 32,
    rofRating: 81,
    magSize: 30,
    sourceAgreement: 'mokoweb, BlueStacks guide (Consensus 47/32/81/30)',
  },
  {
    id: 'awm',
    name: 'AWM',
    weaponClass: 'SR',
    damageRating: 90,
    rangeRating: 91,
    rofRating: 27,
    magSize: 5,
    sourceAgreement: 'gamingonphone, mokoweb, BlueStacks top-10 (Consensus 90/91/27/5)',
  },
];

export interface FreeFireHpWeaponPreset {
  id: string;
  name: string;
  sourceStatus: string;
  baseHpDamage: number;
  rpm: number;
  weaponApPct: number;
  notes: string;
}

/**
 * Prefilled only where source-labelled.
 * §11d The one HP-model anchor: calculators.games OB55 engine (cited by freefirehub OB52).
 */
export const FREE_FIRE_HP_PRESETS: ReadonlyArray<FreeFireHpWeaponPreset> = [
  {
    id: 'ak_anchor',
    name: 'AK (§11d HP-Model Anchor)',
    sourceStatus: 'Single Source Family: calculators.games / freefirehub',
    baseHpDamage: 61,
    rpm: 560,
    weaponApPct: 0,
    notes: '§11d Anchor: 61 HP damage, 560 RPM, no-vest TTK 0.32s, DPS 569.',
  },
  {
    id: 'm4a1_comparison',
    name: 'M4A1 (Comparison Baseline)',
    sourceStatus: 'Derived Comparison Model (53 Damage / 560 RPM)',
    baseHpDamage: 53,
    rpm: 560,
    weaponApPct: 0,
    notes: 'Tested in §11d comparison check: DPS 495 vs AK DPS 569.',
  },
  {
    id: 'nkb_ap_case',
    name: 'NKB AP Worked Check (50 Dmg / 77% AP)',
    sourceStatus: 'NKB FAQ Worked Example',
    baseHpDamage: 50,
    rpm: 600,
    weaponApPct: 77,
    notes: 'Used in NKB worked check: 50 dmg vs Lv3 vest (55%) with 77% AP = 43.7/hit.',
  },
];

export interface FreeFireBallisticsInput {
  baseDamage: number;
  rpm: number;
  vestReductionPct: number;
  weaponApPct: number;
  abilityDamagePct?: number;
  abilityApPct?: number;
  targetHp?: number;
}

export interface FreeFireBallisticsResult {
  baseDamage: number;
  effectiveBaseDamage: number;
  rpm: number;
  fireIntervalSeconds: number;
  vestReductionPct: number;
  totalApPct: number;
  netMitigationPct: number;
  damagePerHit: number;
  shotsToKill: number;
  ttkSeconds: number;
  dps: number;
  targetHp: number;
  excessDamage: number;
}

/**
 * §11a Verified Core Calculation Engine
 */
export function calculateFreeFireBallistics(
  input: FreeFireBallisticsInput
): FreeFireBallisticsResult {
  const baseDamage = Math.max(1, Number(input.baseDamage) || 1);
  const rpm = Math.max(1, Number(input.rpm) || 600);
  const targetHp = Math.max(1, Number(input.targetHp) || 200);

  const abilityDamagePct = Number(input.abilityDamagePct) || 0;
  const abilityApPct = Number(input.abilityApPct) || 0;
  const weaponApPct = Math.max(0, Math.min(100, Number(input.weaponApPct) || 0));

  // Character ability modifiers
  const effectiveBaseDamage = baseDamage * (1 + abilityDamagePct / 100);
  const totalApPct = Math.max(0, Math.min(100, weaponApPct + abilityApPct));

  // NKB Model: Net Mitigation = Base Reduction × (1 − Weapon AP)
  const baseVestReduction = Math.max(
    0,
    Math.min(100, Number(input.vestReductionPct) || 0)
  ) / 100;
  const netMitigationFraction = baseVestReduction * (1 - totalApPct / 100);
  const netMitigationPct = Number((netMitigationFraction * 100).toFixed(2));

  // Damage per hit (body)
  const damagePerHit = Math.max(
    0.1,
    effectiveBaseDamage * (1 - netMitigationFraction)
  );

  // Shots to kill = ceil(HP / damage per hit)
  const shotsToKill = Math.ceil(targetHp / damagePerHit);

  // Fire interval = 60 / RPM
  const fireIntervalSeconds = 60 / rpm;

  // TTK = (shots − 1) × fire interval (first shot lands at t = 0)
  const ttkSeconds =
    shotsToKill <= 1 ? 0 : (shotsToKill - 1) * fireIntervalSeconds;

  // DPS = damage per hit × RPM / 60
  const dps = (damagePerHit * rpm) / 60;

  const excessDamage = Math.max(0, shotsToKill * damagePerHit - targetHp);

  return {
    baseDamage,
    effectiveBaseDamage: Number(effectiveBaseDamage.toFixed(2)),
    rpm,
    fireIntervalSeconds: Number(fireIntervalSeconds.toFixed(4)),
    vestReductionPct: Number((baseVestReduction * 100).toFixed(1)),
    totalApPct,
    netMitigationPct,
    damagePerHit: Number(damagePerHit.toFixed(2)),
    shotsToKill,
    ttkSeconds: Number(ttkSeconds.toFixed(2)),
    dps: Math.round(dps),
    targetHp,
    excessDamage: Number(excessDamage.toFixed(2)),
  };
}

export interface FreeFireWeaponComparisonResult {
  weaponA: {
    name: string;
    sourceStatus: string;
    metrics: FreeFireBallisticsResult;
  };
  weaponB: {
    name: string;
    sourceStatus: string;
    metrics: FreeFireBallisticsResult;
  };
  winner: 'A' | 'B' | 'TIE';
  ttkDiffSeconds: number;
  dpsDiff: number;
  reason: string;
}

export function compareFreeFireWeapons(
  weaponA: { name: string; sourceStatus: string; input: FreeFireBallisticsInput },
  weaponB: { name: string; sourceStatus: string; input: FreeFireBallisticsInput }
): FreeFireWeaponComparisonResult {
  const metricsA = calculateFreeFireBallistics(weaponA.input);
  const metricsB = calculateFreeFireBallistics(weaponB.input);

  const ttkDiffSeconds = Number(
    Math.abs(metricsA.ttkSeconds - metricsB.ttkSeconds).toFixed(2)
  );
  const dpsDiff = Math.abs(metricsA.dps - metricsB.dps);

  let winner: 'A' | 'B' | 'TIE' = 'TIE';
  let reason = 'Both weapons achieve identical TTK and DPS under these inputs.';

  if (metricsA.ttkSeconds < metricsB.ttkSeconds) {
    winner = 'A';
    reason = `${weaponA.name} kills ${ttkDiffSeconds}s faster (${metricsA.ttkSeconds}s vs ${metricsB.ttkSeconds}s, ${metricsA.shotsToKill} vs ${metricsB.shotsToKill} shots).`;
  } else if (metricsB.ttkSeconds < metricsA.ttkSeconds) {
    winner = 'B';
    reason = `${weaponB.name} kills ${ttkDiffSeconds}s faster (${metricsB.ttkSeconds}s vs ${metricsA.ttkSeconds}s, ${metricsB.shotsToKill} vs ${metricsA.shotsToKill} shots).`;
  } else {
    // TTK tie: tie-break by higher DPS
    if (metricsA.dps > metricsB.dps) {
      winner = 'A';
      reason = `Both share ${metricsA.ttkSeconds}s TTK, but ${weaponA.name} outputs +${dpsDiff} higher DPS (${metricsA.dps} vs ${metricsB.dps}).`;
    } else if (metricsB.dps > metricsA.dps) {
      winner = 'B';
      reason = `Both share ${metricsB.ttkSeconds}s TTK, but ${weaponB.name} outputs +${dpsDiff} higher DPS (${metricsB.dps} vs ${metricsA.dps}).`;
    }
  }

  return {
    weaponA: {
      name: weaponA.name,
      sourceStatus: weaponA.sourceStatus,
      metrics: metricsA,
    },
    weaponB: {
      name: weaponB.name,
      sourceStatus: weaponB.sourceStatus,
      metrics: metricsB,
    },
    winner,
    ttkDiffSeconds,
    dpsDiff,
    reason,
  };
}
