/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  OSRS_MAX_LEVEL,
  OSRS_MIN_LEVEL,
  clampOsrsLevel,
  getOsrsXpForLevel
} from './osrsXpData';

export type OsrsCombatSkillKey =
  | 'attack'
  | 'strength'
  | 'defence'
  | 'hitpoints'
  | 'ranged'
  | 'magic'
  | 'prayer';

export type OsrsCombatStyle = 'Melee' | 'Ranged' | 'Magic';

export interface OsrsCombatLevels {
  attack: number;
  strength: number;
  defence: number;
  hitpoints: number;
  ranged: number;
  magic: number;
  prayer: number;
}

export interface OsrsCombatSkillUpgradeHint {
  skillKey: OsrsCombatSkillKey;
  skillLabel: string;
  currentLevel: number;
  targetLevel: number | null;
  levelsNeeded: number | null;
  xpNeeded: number | null;
  resultingCombatLevel: number | null;
}

export interface OsrsCombatLevelResult {
  levels: OsrsCombatLevels;
  base: number;
  melee: number;
  ranged: number;
  magic: number;
  maxStyleValue: number;
  dominatingStyles: OsrsCombatStyle[];
  dominatingLabel: string;
  rawCombat: number;
  combatLevel: number;
  nextCombatLevel: number | null;
  cheapestSingleSkillPath: OsrsCombatSkillUpgradeHint | null;
  oneLevelUpPaths: OsrsCombatSkillUpgradeHint[];
  skillUpgradeHints: OsrsCombatSkillUpgradeHint[];
}

export const OSRS_COMBAT_SKILL_META: ReadonlyArray<{
  key: OsrsCombatSkillKey;
  label: string;
  role: string;
}> = [
  { key: 'attack', label: 'Attack', role: 'Melee' },
  { key: 'strength', label: 'Strength', role: 'Melee' },
  { key: 'defence', label: 'Defence', role: 'Base' },
  { key: 'hitpoints', label: 'Hitpoints', role: 'Base' },
  { key: 'prayer', label: 'Prayer', role: 'Base (÷2)' },
  { key: 'ranged', label: 'Ranged', role: 'Ranged' },
  { key: 'magic', label: 'Magic', role: 'Magic' }
];

function computeCombatComponents(levels: OsrsCombatLevels) {
  const base =
    0.25 * (levels.defence + levels.hitpoints + Math.floor(levels.prayer / 2));
  const melee = 0.325 * (levels.attack + levels.strength);
  const ranged = 0.325 * (Math.floor(levels.ranged / 2) + levels.ranged);
  const magic = 0.325 * (Math.floor(levels.magic / 2) + levels.magic);
  const maxStyleValue = Math.max(melee, ranged, magic);
  const rawCombat = base + maxStyleValue;
  const combatLevel = Math.floor(rawCombat);

  return { base, melee, ranged, magic, maxStyleValue, rawCombat, combatLevel };
}

export function calculateOsrsCombatLevel(
  input: OsrsCombatLevels
): OsrsCombatLevelResult {
  const levels: OsrsCombatLevels = {
    attack: clampOsrsLevel(input.attack),
    strength: clampOsrsLevel(input.strength),
    defence: clampOsrsLevel(input.defence),
    hitpoints: clampOsrsLevel(input.hitpoints),
    ranged: clampOsrsLevel(input.ranged),
    magic: clampOsrsLevel(input.magic),
    prayer: clampOsrsLevel(input.prayer)
  };

  const { base, melee, ranged, magic, maxStyleValue, rawCombat, combatLevel } =
    computeCombatComponents(levels);

  const eps = 1e-9;
  const dominatingStyles: OsrsCombatStyle[] = [];
  if (Math.abs(melee - maxStyleValue) <= eps) dominatingStyles.push('Melee');
  if (Math.abs(ranged - maxStyleValue) <= eps) dominatingStyles.push('Ranged');
  if (Math.abs(magic - maxStyleValue) <= eps) dominatingStyles.push('Magic');

  const dominatingLabel =
    dominatingStyles.length === 1
      ? dominatingStyles[0]
      : `${dominatingStyles.join(' / ')} (Tied)`;

  const nextCombatLevel = combatLevel < 126 ? combatLevel + 1 : null;

  const skillUpgradeHints: OsrsCombatSkillUpgradeHint[] =
    OSRS_COMBAT_SKILL_META.map(({ key, label }) => {
      const currentLevel = levels[key];
      if (nextCombatLevel === null || currentLevel >= OSRS_MAX_LEVEL) {
        return {
          skillKey: key,
          skillLabel: label,
          currentLevel,
          targetLevel: null,
          levelsNeeded: null,
          xpNeeded: null,
          resultingCombatLevel: null
        };
      }

      let targetLevel: number | null = null;
      let resultingCombatLevel: number | null = null;

      for (let candidate = currentLevel + 1; candidate <= OSRS_MAX_LEVEL; candidate++) {
        const nextLevels: OsrsCombatLevels = { ...levels, [key]: candidate };
        const evaluated = computeCombatComponents(nextLevels);
        if (evaluated.combatLevel >= nextCombatLevel) {
          targetLevel = candidate;
          resultingCombatLevel = evaluated.combatLevel;
          break;
        }
      }

      if (targetLevel === null) {
        return {
          skillKey: key,
          skillLabel: label,
          currentLevel,
          targetLevel: null,
          levelsNeeded: null,
          xpNeeded: null,
          resultingCombatLevel: null
        };
      }

      const levelsNeeded = targetLevel - currentLevel;
      const xpNeeded =
        getOsrsXpForLevel(targetLevel) - getOsrsXpForLevel(currentLevel);

      return {
        skillKey: key,
        skillLabel: label,
        currentLevel,
        targetLevel,
        levelsNeeded,
        xpNeeded,
        resultingCombatLevel
      };
    });

  const reachableHints = skillUpgradeHints.filter(
    (h): h is OsrsCombatSkillUpgradeHint & { xpNeeded: number; levelsNeeded: number } =>
      h.xpNeeded !== null && h.levelsNeeded !== null
  );

  reachableHints.sort((a, b) => {
    if (a.xpNeeded !== b.xpNeeded) return a.xpNeeded - b.xpNeeded;
    if (a.levelsNeeded !== b.levelsNeeded) return a.levelsNeeded - b.levelsNeeded;
    return a.skillLabel.localeCompare(b.skillLabel);
  });

  const cheapestSingleSkillPath = reachableHints[0] ?? null;
  const oneLevelUpPaths = skillUpgradeHints.filter((h) => h.levelsNeeded === 1);

  return {
    levels,
    base,
    melee,
    ranged,
    magic,
    maxStyleValue,
    dominatingStyles,
    dominatingLabel,
    rawCombat,
    combatLevel,
    nextCombatLevel,
    cheapestSingleSkillPath,
    oneLevelUpPaths,
    skillUpgradeHints
  };
}

// ---------------------------------------------------------------------------
// OSRS Melee Max Hit (Effective Level +8 Convention)
// ---------------------------------------------------------------------------

export type OsrsMeleePotionId =
  | 'none'
  | 'strength_potion'
  | 'super_strength'
  | 'super_combat';

export type OsrsMeleePrayerId =
  | 'none'
  | 'burst_of_strength'
  | 'superhuman_strength'
  | 'ultimate_strength'
  | 'chivalry'
  | 'piety';

export type OsrsMeleeStanceId =
  | 'aggressive'
  | 'controlled'
  | 'accurate_defensive';

export interface OsrsMeleePotionOption {
  id: OsrsMeleePotionId;
  label: string;
  formulaLabel: string;
  computeBoost: (strengthLevel: number) => number;
}

export const OSRS_MELEE_POTIONS: ReadonlyArray<OsrsMeleePotionOption> = [
  {
    id: 'none',
    label: 'None',
    formulaLabel: '+0',
    computeBoost: () => 0
  },
  {
    id: 'strength_potion',
    label: 'Strength potion',
    formulaLabel: '+3 + floor(10% of level)',
    computeBoost: (level) => 3 + Math.floor((level * 10) / 100)
  },
  {
    id: 'super_strength',
    label: 'Super strength',
    formulaLabel: '+5 + floor(15% of level)',
    computeBoost: (level) => 5 + Math.floor((level * 15) / 100)
  },
  {
    id: 'super_combat',
    label: 'Super combat',
    formulaLabel: '+5 + floor(15% of level) (Atk/Str/Def)',
    computeBoost: (level) => 5 + Math.floor((level * 15) / 100)
  }
];

export interface OsrsMeleePrayerOption {
  id: OsrsMeleePrayerId;
  label: string;
  multiplier: number; // strength multiplier
  percent: number; // strength percent
  attackPercent: number; // attack multiplier percent
}

export const OSRS_MELEE_PRAYERS: ReadonlyArray<OsrsMeleePrayerOption> = [
  { id: 'none', label: 'None (×1.00)', multiplier: 1.0, percent: 100, attackPercent: 100 },
  {
    id: 'burst_of_strength',
    label: 'Burst of Strength (×1.05 Str / ×1.00 Atk)',
    multiplier: 1.05,
    percent: 105,
    attackPercent: 100
  },
  {
    id: 'superhuman_strength',
    label: 'Superhuman Strength (×1.10 Str / ×1.00 Atk)',
    multiplier: 1.1,
    percent: 110,
    attackPercent: 100
  },
  {
    id: 'ultimate_strength',
    label: 'Ultimate Strength (×1.15 Str / ×1.00 Atk)',
    multiplier: 1.15,
    percent: 115,
    attackPercent: 100
  },
  {
    id: 'chivalry',
    label: 'Chivalry (×1.18 Str / ×1.15 Atk)',
    multiplier: 1.18,
    percent: 118,
    attackPercent: 115
  },
  {
    id: 'piety',
    label: 'Piety (×1.23 Str / ×1.20 Atk)',
    multiplier: 1.23,
    percent: 123,
    attackPercent: 120
  }
];

export interface OsrsMeleeStanceOption {
  id: OsrsMeleeStanceId;
  label: string;
  bonus: number;
}

export const OSRS_MELEE_STANCES: ReadonlyArray<OsrsMeleeStanceOption> = [
  { id: 'aggressive', label: 'Aggressive (+3)', bonus: 3 },
  { id: 'controlled', label: 'Controlled (+1)', bonus: 1 },
  { id: 'accurate_defensive', label: 'Accurate / Defensive (+0)', bonus: 0 }
];

export interface OsrsMeleeMaxHitInput {
  strengthLevel: number;
  potion: OsrsMeleePotionId;
  prayer: OsrsMeleePrayerId;
  stance: OsrsMeleeStanceId;
  strengthBonus: number;
  specialMultiplier: number | null;
}

export interface OsrsMeleeMaxHitResult {
  baseStrengthLevel: number;
  potionLabel: string;
  potionBoost: number;
  boostedLevel: number;
  prayerLabel: string;
  prayerMultiplier: number;
  afterPrayer: number;
  stanceLabel: string;
  stanceBonus: number;
  effectiveStrength: number;
  strengthBonus: number;
  numerator: number;
  rawMaxHit: number;
  baseMaxHit: number;
  specialMultiplier: number | null;
  rawSpecialMaxHit: number | null;
  finalMaxHit: number;
}

export function computeEffectiveMeleeLevel(
  baseLevel: number,
  potionBoost: number,
  prayerPercent: number,
  stanceBonus: number
): number {
  const boostedLevel = baseLevel + potionBoost;
  // Integer percentage multiplication avoids IEEE-754 float artifacts (e.g. 100 * 1.15 = 114.99999999999999)
  const afterPrayer = Math.floor((boostedLevel * prayerPercent) / 100);
  return afterPrayer + stanceBonus + 8;
}

export function calculateOsrsMeleeMaxHit(
  input: OsrsMeleeMaxHitInput
): OsrsMeleeMaxHitResult {
  const baseStrengthLevel = Math.max(
    OSRS_MIN_LEVEL,
    Math.min(OSRS_MAX_LEVEL, clampOsrsLevel(input.strengthLevel))
  );

  const potionOption =
    OSRS_MELEE_POTIONS.find((p) => p.id === input.potion) ??
    OSRS_MELEE_POTIONS[0];
  const prayerOption =
    OSRS_MELEE_PRAYERS.find((p) => p.id === input.prayer) ??
    OSRS_MELEE_PRAYERS[0];
  const stanceOption =
    OSRS_MELEE_STANCES.find((s) => s.id === input.stance) ??
    OSRS_MELEE_STANCES[0];

  const potionBoost = potionOption.computeBoost(baseStrengthLevel);
  const boostedLevel = baseStrengthLevel + potionBoost;
  const afterPrayer = Math.floor((boostedLevel * prayerOption.percent) / 100);
  const stanceBonus = stanceOption.bonus;
  const effectiveStrength = computeEffectiveMeleeLevel(
    baseStrengthLevel,
    potionBoost,
    prayerOption.percent,
    stanceBonus
  );

  const strengthBonus = Number.isFinite(input.strengthBonus)
    ? Math.max(-64, Math.min(500, Math.floor(input.strengthBonus)))
    : 0;

  const numerator = effectiveStrength * (strengthBonus + 64) + 320;
  const rawMaxHit = numerator / 640;
  const baseMaxHit = Math.floor(rawMaxHit);

  const validSpecMultiplier =
    input.specialMultiplier !== null &&
    Number.isFinite(input.specialMultiplier) &&
    input.specialMultiplier > 0
      ? input.specialMultiplier
      : null;

  const rawSpecialMaxHit =
    validSpecMultiplier !== null ? baseMaxHit * validSpecMultiplier : null;
  const finalMaxHit =
    rawSpecialMaxHit !== null ? Math.floor(rawSpecialMaxHit) : baseMaxHit;

  return {
    baseStrengthLevel,
    potionLabel: potionOption.label,
    potionBoost,
    boostedLevel,
    prayerLabel: prayerOption.label,
    prayerMultiplier: prayerOption.multiplier,
    afterPrayer,
    stanceLabel: stanceOption.label,
    stanceBonus,
    effectiveStrength,
    strengthBonus,
    numerator,
    rawMaxHit,
    baseMaxHit,
    specialMultiplier: validSpecMultiplier,
    rawSpecialMaxHit,
    finalMaxHit
  };
}

// ---------------------------------------------------------------------------
// OSRS Melee DPS (Reuses Prompt 2 Effective-Level & Max-Hit Convention)
// ---------------------------------------------------------------------------

export type OsrsDpsStanceId =
  | 'accurate'
  | 'aggressive'
  | 'controlled'
  | 'defensive';

export interface OsrsDpsStanceOption {
  id: OsrsDpsStanceId;
  label: string;
  attackBonus: number;
  strengthBonus: number;
  maxHitStance: OsrsMeleeStanceId;
}

export const OSRS_DPS_STANCES: ReadonlyArray<OsrsDpsStanceOption> = [
  {
    id: 'aggressive',
    label: 'Aggressive (+3 Str)',
    attackBonus: 0,
    strengthBonus: 3,
    maxHitStance: 'aggressive'
  },
  {
    id: 'controlled',
    label: 'Controlled (+1 Atk / +1 Str)',
    attackBonus: 1,
    strengthBonus: 1,
    maxHitStance: 'controlled'
  },
  {
    id: 'accurate',
    label: 'Accurate (+3 Atk)',
    attackBonus: 3,
    strengthBonus: 0,
    maxHitStance: 'accurate_defensive'
  },
  {
    id: 'defensive',
    label: 'Defensive (+0 Atk / +0 Str)',
    attackBonus: 0,
    strengthBonus: 0,
    maxHitStance: 'accurate_defensive'
  }
];

export type OsrsAttackBoostId = 'none' | 'regular' | 'super';

export const OSRS_ATTACK_BOOSTS: ReadonlyArray<{
  id: OsrsAttackBoostId;
  label: string;
  formulaLabel: string;
  computeBoost: (attackLevel: number) => number;
}> = [
  {
    id: 'none',
    label: 'None (+0)',
    formulaLabel: '+0',
    computeBoost: () => 0
  },
  {
    id: 'regular',
    label: 'Attack potion (+3 + floor(10%))',
    formulaLabel: '+3 + floor(10% of level)',
    computeBoost: (level) => 3 + Math.floor((level * 10) / 100)
  },
  {
    id: 'super',
    label: 'Super attack / Super combat (+5 + floor(15%))',
    formulaLabel: '+5 + floor(15% of level)',
    computeBoost: (level) => 5 + Math.floor((level * 15) / 100)
  }
];

export interface OsrsMeleeDpsInput {
  attackLevel: number;
  strengthLevel: number;
  attackBoost: OsrsAttackBoostId;
  strengthPotion: OsrsMeleePotionId;
  prayer: OsrsMeleePrayerId;
  stance: OsrsDpsStanceId;
  attackBonus: number;
  strengthBonus: number;
  specialMultiplier: number | null;
  targetDefenceLevel: number;
  targetDefenceBonus: number;
  attackSpeedTicks: number;
  monsterHp: number;
}

export interface OsrsMeleeDpsResult {
  baseAttackLevel: number;
  attackPotionBoost: number;
  boostedAttackLevel: number;
  afterAttackPrayer: number;
  attackStanceBonus: number;
  effectiveAttack: number;
  attackBonus: number;
  attackRoll: number;
  targetDefenceLevel: number;
  targetDefenceBonus: number;
  defenceRoll: number;
  hitChance: number;
  maxHitResult: OsrsMeleeMaxHitResult;
  maxHit: number;
  averageDamagePerHit: number;
  expectedDamagePerSwing: number;
  attackSpeedTicks: number;
  attackIntervalSeconds: number;
  dps: number;
  monsterHp: number;
  ttkSeconds: number | null;
  ttkTicks: number | null;
}

export function calculateOsrsMeleeDps(
  input: OsrsMeleeDpsInput
): OsrsMeleeDpsResult {
  const baseAttackLevel = clampOsrsLevel(input.attackLevel);
  const stanceOption =
    OSRS_DPS_STANCES.find((s) => s.id === input.stance) ?? OSRS_DPS_STANCES[0];
  const prayerOption =
    OSRS_MELEE_PRAYERS.find((p) => p.id === input.prayer) ??
    OSRS_MELEE_PRAYERS[0];

  // Reuse Prompt 2's exact max-hit pipeline for Effective Strength & Max Hit
  const maxHitResult = calculateOsrsMeleeMaxHit({
    strengthLevel: input.strengthLevel,
    potion: input.strengthPotion,
    prayer: input.prayer,
    stance: stanceOption.maxHitStance,
    strengthBonus: input.strengthBonus,
    specialMultiplier: input.specialMultiplier
  });

  // Super combat boosts Attack identically (+5 + floor(15%)) alongside Strength
  const effectiveAttackBoostId: OsrsAttackBoostId =
    input.strengthPotion === 'super_combat' ? 'super' : input.attackBoost;
  const attackBoostOption =
    OSRS_ATTACK_BOOSTS.find((b) => b.id === effectiveAttackBoostId) ??
    OSRS_ATTACK_BOOSTS[0];

  const attackPotionBoost = attackBoostOption.computeBoost(baseAttackLevel);
  const boostedAttackLevel = baseAttackLevel + attackPotionBoost;
  const afterAttackPrayer = Math.floor(
    (boostedAttackLevel * prayerOption.attackPercent) / 100
  );
  const attackStanceBonus = stanceOption.attackBonus;
  const effectiveAttack = computeEffectiveMeleeLevel(
    baseAttackLevel,
    attackPotionBoost,
    prayerOption.attackPercent,
    attackStanceBonus
  );

  const attackBonus = Number.isFinite(input.attackBonus)
    ? Math.max(-64, Math.min(500, Math.floor(input.attackBonus)))
    : 0;
  const attackRoll = effectiveAttack * (attackBonus + 64);

  const targetDefenceLevel = Number.isFinite(input.targetDefenceLevel)
    ? Math.max(0, Math.min(2000, Math.floor(input.targetDefenceLevel)))
    : 1;
  const targetDefenceBonus = Number.isFinite(input.targetDefenceBonus)
    ? Math.max(-64, Math.min(2000, Math.floor(input.targetDefenceBonus)))
    : 0;
  const defenceRoll = (targetDefenceLevel + 9) * (targetDefenceBonus + 64);

  const rawHitChance =
    attackRoll > defenceRoll
      ? 1 - (defenceRoll + 2) / (2 * (attackRoll + 1))
      : attackRoll / (2 * (defenceRoll + 1));
  const hitChance = Math.max(0, Math.min(1, rawHitChance));

  const maxHit = maxHitResult.finalMaxHit;
  const averageDamagePerHit = maxHit / 2;
  const expectedDamagePerSwing = hitChance * averageDamagePerHit;

  const attackSpeedTicks =
    Number.isFinite(input.attackSpeedTicks) && input.attackSpeedTicks >= 1
      ? Math.min(20, Math.floor(input.attackSpeedTicks))
      : 4;
  const attackIntervalSeconds = 0.6 * attackSpeedTicks;

  const dps = (hitChance * maxHit) / (2 * 0.6 * attackSpeedTicks);

  const monsterHp =
    Number.isFinite(input.monsterHp) && input.monsterHp >= 1
      ? Math.min(1000000, Math.floor(input.monsterHp))
      : 100;
  const ttkSeconds = dps > 0 ? monsterHp / dps : null;
  const ttkTicks = ttkSeconds !== null ? ttkSeconds / 0.6 : null;

  return {
    baseAttackLevel,
    attackPotionBoost,
    boostedAttackLevel,
    afterAttackPrayer,
    attackStanceBonus,
    effectiveAttack,
    attackBonus,
    attackRoll,
    targetDefenceLevel,
    targetDefenceBonus,
    defenceRoll,
    hitChance,
    maxHitResult,
    maxHit,
    averageDamagePerHit,
    expectedDamagePerSwing,
    attackSpeedTicks,
    attackIntervalSeconds,
    dps,
    monsterHp,
    ttkSeconds,
    ttkTicks
  };
}
