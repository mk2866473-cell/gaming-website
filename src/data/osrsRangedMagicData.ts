/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OSRS_MAX_LEVEL, OSRS_MIN_LEVEL, clampOsrsLevel } from './osrsXpData';

// ============================================================================
// SHARED BATCH-1 HIT CHANCE & DPS HELPERS
// ============================================================================

export function computeOsrsHitChance(attackRoll: number, defenceRoll: number): number {
  const A = Math.max(0, attackRoll);
  const D = Math.max(0, defenceRoll);
  const raw =
    A > D ? 1 - (D + 2) / (2 * (A + 1)) : A / (2 * (D + 1));
  return Math.max(0, Math.min(1, raw));
}

export function computeOsrsDps(
  hitChance: number,
  maxHit: number,
  speedTicks: number
): number {
  const ticks = Math.max(1, speedTicks);
  return (hitChance * maxHit) / (2 * 0.6 * ticks);
}

// ============================================================================
// 8. RANGED MAX HIT & ACCURACY / DEFENCE ROLLS
// ============================================================================

export type OsrsRangedPotionId = 'none' | 'ranging' | 'bastion';

export const OSRS_RANGED_POTIONS: ReadonlyArray<{
  id: OsrsRangedPotionId;
  label: string;
  formulaLabel: string;
  computeBoost: (level: number) => number;
}> = [
  {
    id: 'none',
    label: 'None (+0)',
    formulaLabel: '+0',
    computeBoost: () => 0
  },
  {
    id: 'ranging',
    label: 'Ranging / Divine ranging potion',
    formulaLabel: '+4 + floor(level × 0.10)',
    computeBoost: (level) => 4 + Math.floor((level * 10) / 100)
  },
  {
    id: 'bastion',
    label: 'Bastion / Divine bastion potion',
    formulaLabel: '+4 + floor(level × 0.10) (+Def)',
    computeBoost: (level) => 4 + Math.floor((level * 10) / 100)
  }
];

export type OsrsRangedPrayerId =
  | 'none'
  | 'sharp_eye'
  | 'hawk_eye'
  | 'eagle_eye'
  | 'deadeye'
  | 'rigour';

export const OSRS_RANGED_PRAYERS: ReadonlyArray<{
  id: OsrsRangedPrayerId;
  label: string;
  strPercent: number;
  attPercent: number;
}> = [
  { id: 'none', label: 'None (×1.00)', strPercent: 100, attPercent: 100 },
  {
    id: 'sharp_eye',
    label: 'Sharp Eye (×1.05 Str / ×1.05 Atk)',
    strPercent: 105,
    attPercent: 105
  },
  {
    id: 'hawk_eye',
    label: 'Hawk Eye (×1.10 Str / ×1.10 Atk)',
    strPercent: 110,
    attPercent: 110
  },
  {
    id: 'eagle_eye',
    label: 'Eagle Eye (×1.15 Str / ×1.15 Atk)',
    strPercent: 115,
    attPercent: 115
  },
  {
    id: 'deadeye',
    label: 'Deadeye (×1.18 Str / ×1.18 Atk)',
    strPercent: 118,
    attPercent: 118
  },
  {
    id: 'rigour',
    label: 'Rigour (×1.23 Str / ×1.20 Atk)',
    strPercent: 123,
    attPercent: 120
  }
];

export type OsrsRangedStanceId = 'accurate' | 'rapid' | 'longrange';

export const OSRS_RANGED_STANCES: ReadonlyArray<{
  id: OsrsRangedStanceId;
  label: string;
  levelBonus: number;
}> = [
  { id: 'accurate', label: 'Accurate (+3 Ranged)', levelBonus: 3 },
  { id: 'rapid', label: 'Rapid (+0 Ranged, −1 tick on bows/darts)', levelBonus: 0 },
  { id: 'longrange', label: 'Longrange (+0 Ranged, +3 Def)', levelBonus: 0 }
];

export type OsrsRangedVoidId = 'none' | 'regular' | 'elite';

export const OSRS_RANGED_VOID: ReadonlyArray<{
  id: OsrsRangedVoidId;
  label: string;
  num: number;
  den: number;
  multiplier: number;
}> = [
  { id: 'none', label: 'No Void (×1.00)', num: 1, den: 1, multiplier: 1 },
  { id: 'regular', label: 'Regular Void Ranged (×1.10)', num: 11, den: 10, multiplier: 1.1 },
  { id: 'elite', label: 'Elite Void Ranged (×1.125)', num: 9, den: 8, multiplier: 1.125 }
];

export type OsrsRangedTaskNeckId = 'none' | 'slayer_i' | 'salve_i' | 'salve_ei';

export const OSRS_RANGED_TASK_NECK: ReadonlyArray<{
  id: OsrsRangedTaskNeckId;
  label: string;
  multiplier: number;
}> = [
  { id: 'none', label: 'None (×1.00)', multiplier: 1 },
  { id: 'slayer_i', label: 'Slayer helm (i) / Black mask (i) on task (×1.15)', multiplier: 1.15 },
  { id: 'salve_i', label: 'Salve amulet (i) vs undead (×7/6 ≈ 1.167)', multiplier: 7 / 6 },
  { id: 'salve_ei', label: 'Salve amulet (ei) vs undead (×1.20)', multiplier: 1.2 }
];

export type OsrsRangedSpecialGearId = 'none' | 'dhcb' | 'crystal' | 'tbow';

export interface OsrsRangedMaxHitInput {
  rangedLevel: number;
  potion: OsrsRangedPotionId;
  prayer: OsrsRangedPrayerId;
  stance: OsrsRangedStanceId;
  voidType: OsrsRangedVoidId;
  equipRangedStrength: number;
  rangedAttackBonus: number;
  taskNeck: OsrsRangedTaskNeckId;
  specialGear: OsrsRangedSpecialGearId;
  crystalHelm: boolean;
  crystalBody: boolean;
  crystalLegs: boolean;
  tbowTargetMagicLevel: number;
  tbowTargetMagicAttack: number;
  tbowInCox: boolean;
}

export interface OsrsRangedCombatResult {
  baseRangedLevel: number;
  potionBoost: number;
  boostedLevel: number;
  prayerStrPercent: number;
  prayerAttPercent: number;
  stanceBonus: number;
  voidMultiplier: number;
  effectiveStrength: number;
  effectiveAttack: number;
  equipRangedStrength: number;
  rangedAttackBonus: number;
  baseMaxHit: number;
  gearDamageMultiplier: number;
  gearAccuracyMultiplier: number;
  tbowM: number | null;
  tbowAccuracyPct: number | null;
  tbowDamagePct: number | null;
  finalMaxHit: number;
  attackRoll: number;
}

export function calculateTwistedBowScaling(
  targetMagicLevel: number,
  targetMagicAttack: number,
  inCox: boolean
): { m: number; accuracyPct: number; damagePct: number } {
  const cap = inCox ? 350 : 250;
  const rawMax = Math.max(
    Math.max(0, targetMagicLevel),
    Math.max(0, targetMagicAttack)
  );
  const m = Math.min(cap, rawMax);

  const rawAcc =
    140 + (3 * m - 10) / 100 - Math.pow((3 * m) / 10 - 100, 2) / 100;
  const accuracyPct = Math.max(0, Math.min(140, rawAcc));

  const rawDmg =
    250 + (3 * m - 14) / 100 - Math.pow((3 * m) / 10 - 140, 2) / 100;
  const damagePct = Math.max(0, Math.min(250, rawDmg));

  return { m, accuracyPct, damagePct };
}

export function calculateOsrsRangedCombat(
  input: OsrsRangedMaxHitInput
): OsrsRangedCombatResult {
  const baseRangedLevel = Math.max(
    OSRS_MIN_LEVEL,
    Math.min(OSRS_MAX_LEVEL, clampOsrsLevel(input.rangedLevel))
  );
  const potionOpt =
    OSRS_RANGED_POTIONS.find((p) => p.id === input.potion) ??
    OSRS_RANGED_POTIONS[0];
  const prayerOpt =
    OSRS_RANGED_PRAYERS.find((p) => p.id === input.prayer) ??
    OSRS_RANGED_PRAYERS[0];
  const stanceOpt =
    OSRS_RANGED_STANCES.find((s) => s.id === input.stance) ??
    OSRS_RANGED_STANCES[0];
  const voidOpt =
    OSRS_RANGED_VOID.find((v) => v.id === input.voidType) ??
    OSRS_RANGED_VOID[0];
  const taskNeckOpt =
    OSRS_RANGED_TASK_NECK.find((t) => t.id === input.taskNeck) ??
    OSRS_RANGED_TASK_NECK[0];

  const potionBoost = potionOpt.computeBoost(baseRangedLevel);
  const boostedLevel = baseRangedLevel + potionBoost;

  const afterPrayerStr = Math.floor((boostedLevel * prayerOpt.strPercent) / 100);
  const preVoidStr = afterPrayerStr + stanceOpt.levelBonus + 8;
  const effectiveStrength = Math.floor((preVoidStr * voidOpt.num) / voidOpt.den);

  const afterPrayerAtt = Math.floor((boostedLevel * prayerOpt.attPercent) / 100);
  const preVoidAtt = afterPrayerAtt + stanceOpt.levelBonus + 8;
  const effectiveAttack = Math.floor((preVoidAtt * voidOpt.num) / voidOpt.den);

  const equipRangedStrength = Number.isFinite(input.equipRangedStrength)
    ? Math.max(-64, Math.min(500, Math.floor(input.equipRangedStrength)))
    : 0;
  const rangedAttackBonus = Number.isFinite(input.rangedAttackBonus)
    ? Math.max(-64, Math.min(500, Math.floor(input.rangedAttackBonus)))
    : 0;

  const baseMaxHit = Math.floor(
    0.5 + (effectiveStrength * (equipRangedStrength + 64)) / 640
  );

  let weaponGearDmgMult = 1;
  let weaponGearAccMult = 1;
  let tbowM: number | null = null;
  let tbowAccuracyPct: number | null = null;
  let tbowDamagePct: number | null = null;

  if (input.specialGear === 'dhcb') {
    weaponGearAccMult = 1.3;
    weaponGearDmgMult = 1.25;
  } else if (input.specialGear === 'crystal') {
    let dmgPct = 0;
    let accPct = 0;
    if (input.crystalHelm) {
      dmgPct += 2.5;
      accPct += 5;
    }
    if (input.crystalLegs) {
      dmgPct += 5;
      accPct += 10;
    }
    if (input.crystalBody) {
      dmgPct += 7.5;
      accPct += 15;
    }
    weaponGearDmgMult = 1 + dmgPct / 100;
    weaponGearAccMult = 1 + accPct / 100;
  } else if (input.specialGear === 'tbow') {
    const tbow = calculateTwistedBowScaling(
      input.tbowTargetMagicLevel,
      input.tbowTargetMagicAttack,
      input.tbowInCox
    );
    tbowM = tbow.m;
    tbowAccuracyPct = tbow.accuracyPct;
    tbowDamagePct = tbow.damagePct;
    weaponGearAccMult = tbow.accuracyPct / 100;
    weaponGearDmgMult = tbow.damagePct / 100;
  }

  const gearDamageMultiplier = taskNeckOpt.multiplier * weaponGearDmgMult;
  const gearAccuracyMultiplier = taskNeckOpt.multiplier * weaponGearAccMult;

  const finalMaxHit = Math.floor(baseMaxHit * gearDamageMultiplier);
  const attackRoll = Math.floor(
    effectiveAttack * (rangedAttackBonus + 64) * gearAccuracyMultiplier
  );

  return {
    baseRangedLevel,
    potionBoost,
    boostedLevel,
    prayerStrPercent: prayerOpt.strPercent,
    prayerAttPercent: prayerOpt.attPercent,
    stanceBonus: stanceOpt.levelBonus,
    voidMultiplier: voidOpt.multiplier,
    effectiveStrength,
    effectiveAttack,
    equipRangedStrength,
    rangedAttackBonus,
    baseMaxHit,
    gearDamageMultiplier,
    gearAccuracyMultiplier,
    tbowM,
    tbowAccuracyPct,
    tbowDamagePct,
    finalMaxHit,
    attackRoll
  };
}

// ============================================================================
// 9. MAGIC MAX HIT, SPELL TIERS, POWERED STAVES & PVM ROLLS
// ============================================================================

export type OsrsMagicPotionId =
  | 'none'
  | 'magic_potion'
  | 'imbued_heart'
  | 'saturated_heart'
  | 'forgotten_brew';

export const OSRS_MAGIC_POTIONS: ReadonlyArray<{
  id: OsrsMagicPotionId;
  label: string;
  formulaLabel: string;
  computeBoost: (level: number) => number;
}> = [
  { id: 'none', label: 'None (+0)', formulaLabel: '+0', computeBoost: () => 0 },
  {
    id: 'magic_potion',
    label: 'Magic / Battlemage potion',
    formulaLabel: '+4 flat',
    computeBoost: () => 4
  },
  {
    id: 'imbued_heart',
    label: 'Imbued heart (7-min cooldown)',
    formulaLabel: '+1 + floor(L × 0.10)',
    computeBoost: (level) => 1 + Math.floor((level * 10) / 100)
  },
  {
    id: 'saturated_heart',
    label: 'Saturated heart',
    formulaLabel: '+4 + floor(L × 0.10)',
    computeBoost: (level) => 4 + Math.floor((level * 10) / 100)
  },
  {
    id: 'forgotten_brew',
    label: 'Forgotten brew',
    formulaLabel: '+3 + floor(L × 0.08)',
    computeBoost: (level) => 3 + Math.floor((level * 8) / 100)
  }
];

export type OsrsMagicPrayerId =
  | 'none'
  | 'mystic_will'
  | 'mystic_lore'
  | 'mystic_might'
  | 'mystic_vigour'
  | 'augury';

export const OSRS_MAGIC_PRAYERS: ReadonlyArray<{
  id: OsrsMagicPrayerId;
  label: string;
  attPercent: number;
  damagePctBonus: number;
}> = [
  { id: 'none', label: 'None (×1.00)', attPercent: 100, damagePctBonus: 0 },
  { id: 'mystic_will', label: 'Mystic Will (×1.05 Atk)', attPercent: 105, damagePctBonus: 0 },
  { id: 'mystic_lore', label: 'Mystic Lore (×1.10 Atk)', attPercent: 110, damagePctBonus: 0 },
  { id: 'mystic_might', label: 'Mystic Might (×1.15 Atk)', attPercent: 115, damagePctBonus: 0 },
  {
    id: 'mystic_vigour',
    label: 'Mystic Vigour (×1.18 Atk, +3% Dmg)',
    attPercent: 118,
    damagePctBonus: 3
  },
  {
    id: 'augury',
    label: 'Augury (×1.25 Atk, +4% Dmg)',
    attPercent: 125,
    damagePctBonus: 4
  }
];

export interface OsrsMagicSpellOption {
  id: string;
  name: string;
  tier: 'Strike' | 'Bolt' | 'Blast' | 'Wave' | 'Surge' | 'Special';
  requiredLevel: number;
  baseMaxHit: number;
  tierCapMaxHit: number;
  isStandardSpellbook: boolean;
  isFireSpell: boolean;
}

export const OSRS_MAGIC_SPELLS: ReadonlyArray<OsrsMagicSpellOption> = [
  // Strike (tier cap 8)
  { id: 'wind_strike', name: 'Wind Strike', tier: 'Strike', requiredLevel: 1, baseMaxHit: 2, tierCapMaxHit: 8, isStandardSpellbook: true, isFireSpell: false },
  { id: 'water_strike', name: 'Water Strike', tier: 'Strike', requiredLevel: 5, baseMaxHit: 4, tierCapMaxHit: 8, isStandardSpellbook: true, isFireSpell: false },
  { id: 'earth_strike', name: 'Earth Strike', tier: 'Strike', requiredLevel: 9, baseMaxHit: 6, tierCapMaxHit: 8, isStandardSpellbook: true, isFireSpell: false },
  { id: 'fire_strike', name: 'Fire Strike', tier: 'Strike', requiredLevel: 13, baseMaxHit: 8, tierCapMaxHit: 8, isStandardSpellbook: true, isFireSpell: true },
  // Bolt (tier cap 12)
  { id: 'wind_bolt', name: 'Wind Bolt', tier: 'Bolt', requiredLevel: 17, baseMaxHit: 9, tierCapMaxHit: 12, isStandardSpellbook: true, isFireSpell: false },
  { id: 'water_bolt', name: 'Water Bolt', tier: 'Bolt', requiredLevel: 23, baseMaxHit: 10, tierCapMaxHit: 12, isStandardSpellbook: true, isFireSpell: false },
  { id: 'earth_bolt', name: 'Earth Bolt', tier: 'Bolt', requiredLevel: 29, baseMaxHit: 11, tierCapMaxHit: 12, isStandardSpellbook: true, isFireSpell: false },
  { id: 'fire_bolt', name: 'Fire Bolt', tier: 'Bolt', requiredLevel: 35, baseMaxHit: 12, tierCapMaxHit: 12, isStandardSpellbook: true, isFireSpell: true },
  // Blast (tier cap 16)
  { id: 'wind_blast', name: 'Wind Blast', tier: 'Blast', requiredLevel: 41, baseMaxHit: 13, tierCapMaxHit: 16, isStandardSpellbook: true, isFireSpell: false },
  { id: 'water_blast', name: 'Water Blast', tier: 'Blast', requiredLevel: 47, baseMaxHit: 14, tierCapMaxHit: 16, isStandardSpellbook: true, isFireSpell: false },
  { id: 'earth_blast', name: 'Earth Blast', tier: 'Blast', requiredLevel: 53, baseMaxHit: 15, tierCapMaxHit: 16, isStandardSpellbook: true, isFireSpell: false },
  { id: 'fire_blast', name: 'Fire Blast', tier: 'Blast', requiredLevel: 59, baseMaxHit: 16, tierCapMaxHit: 16, isStandardSpellbook: true, isFireSpell: true },
  // Wave (tier cap 20)
  { id: 'wind_wave', name: 'Wind Wave', tier: 'Wave', requiredLevel: 62, baseMaxHit: 17, tierCapMaxHit: 20, isStandardSpellbook: true, isFireSpell: false },
  { id: 'water_wave', name: 'Water Wave', tier: 'Wave', requiredLevel: 65, baseMaxHit: 18, tierCapMaxHit: 20, isStandardSpellbook: true, isFireSpell: false },
  { id: 'earth_wave', name: 'Earth Wave', tier: 'Wave', requiredLevel: 70, baseMaxHit: 19, tierCapMaxHit: 20, isStandardSpellbook: true, isFireSpell: false },
  { id: 'fire_wave', name: 'Fire Wave', tier: 'Wave', requiredLevel: 75, baseMaxHit: 20, tierCapMaxHit: 20, isStandardSpellbook: true, isFireSpell: true },
  // Surge (tier cap 24)
  { id: 'wind_surge', name: 'Wind Surge', tier: 'Surge', requiredLevel: 81, baseMaxHit: 21, tierCapMaxHit: 24, isStandardSpellbook: true, isFireSpell: false },
  { id: 'water_surge', name: 'Water Surge', tier: 'Surge', requiredLevel: 85, baseMaxHit: 22, tierCapMaxHit: 24, isStandardSpellbook: true, isFireSpell: false },
  { id: 'earth_surge', name: 'Earth Surge', tier: 'Surge', requiredLevel: 90, baseMaxHit: 23, tierCapMaxHit: 24, isStandardSpellbook: true, isFireSpell: false },
  { id: 'fire_surge', name: 'Fire Surge', tier: 'Surge', requiredLevel: 95, baseMaxHit: 24, tierCapMaxHit: 24, isStandardSpellbook: true, isFireSpell: true },
  // Special & Ancients
  { id: 'iban_blast', name: 'Iban Blast', tier: 'Special', requiredLevel: 50, baseMaxHit: 25, tierCapMaxHit: 25, isStandardSpellbook: true, isFireSpell: false },
  { id: 'god_spell_base', name: 'God spell (no Charge)', tier: 'Special', requiredLevel: 60, baseMaxHit: 20, tierCapMaxHit: 20, isStandardSpellbook: true, isFireSpell: false },
  { id: 'god_spell_charge', name: 'God spell (with Charge + God cape)', tier: 'Special', requiredLevel: 80, baseMaxHit: 30, tierCapMaxHit: 30, isStandardSpellbook: true, isFireSpell: false },
  { id: 'ice_barrage', name: 'Ice Barrage (Ancient Magicks)', tier: 'Special', requiredLevel: 94, baseMaxHit: 30, tierCapMaxHit: 30, isStandardSpellbook: false, isFireSpell: false }
];

export type OsrsPoweredStaffId =
  | 'none_spell'
  | 'trident_seas'
  | 'trident_swamp'
  | 'sanguinesti'
  | 'tumekens_shadow';

export const OSRS_POWERED_STAVES: ReadonlyArray<{
  id: OsrsPoweredStaffId;
  label: string;
  speedTicks: number;
  computeBaseMaxHit: (visibleMagicLevel: number) => number;
  formulaLabel: string;
}> = [
  {
    id: 'none_spell',
    label: 'Spellbook Spell (Standard / Ancients)',
    speedTicks: 5,
    computeBaseMaxHit: () => 0,
    formulaLabel: 'Uses spell base max hit'
  },
  {
    id: 'trident_seas',
    label: 'Trident of the seas',
    speedTicks: 4,
    computeBaseMaxHit: (L) => Math.max(0, Math.floor(L / 3) - 5),
    formulaLabel: 'floor(L/3) − 5 (28 @ 99)'
  },
  {
    id: 'trident_swamp',
    label: 'Trident of the swamp',
    speedTicks: 4,
    computeBaseMaxHit: (L) => Math.max(0, Math.floor(L / 3) - 2),
    formulaLabel: 'floor(L/3) − 2 (31 @ 99)'
  },
  {
    id: 'sanguinesti',
    label: 'Sanguinesti staff',
    speedTicks: 4,
    computeBaseMaxHit: (L) => Math.floor(L / 3),
    formulaLabel: 'floor(L/3) (33 @ 99)'
  },
  {
    id: 'tumekens_shadow',
    label: "Tumeken's shadow (×3 equip / ×4 in ToA, 100% cap)",
    speedTicks: 5,
    computeBaseMaxHit: (L) => Math.floor(L / 3) + 1,
    formulaLabel: 'floor(L/3) + 1 (34 @ 99)'
  }
];

export interface OsrsMagicCombatInput {
  magicLevel: number;
  potion: OsrsMagicPotionId;
  prayer: OsrsMagicPrayerId;
  poweredStaff: OsrsPoweredStaffId;
  poweredStance: 'accurate' | 'longrange';
  spellId: string;
  applySpellTierCap: boolean;
  tomeOfFire: boolean;
  harmonisedStaff: boolean;
  smokeBattlestaff: boolean;
  tormentedBracelet: boolean;
  imbuedGodCape: boolean;
  ancestralPieces: 0 | 1 | 2 | 3;
  nightmareOrSotdOrKodai: boolean;
  customEquipMagicDamagePct: number;
  equipMagicAttackBonus: number;
  voidMage: boolean;
  slayerHelmOnTask: boolean;
  shadowInToa: boolean;
}

export interface OsrsMagicCombatResult {
  baseMagicLevel: number;
  potionBoost: number;
  visibleMagicLevel: number;
  prayerAttPercent: number;
  prayerDamagePctBonus: number;
  stanceBonus: number;
  effectiveMagicAttack: number;
  baseMaxHitBeforeTome: number;
  baseMaxHitAfterTome: number;
  equipmentMagicDamagePctRaw: number;
  equipmentMagicDamagePctAfterShadow: number;
  totalMagicDamagePct: number;
  finalMaxHit: number;
  effectiveMagicAttackBonus: number;
  attackRoll: number;
  smokeAccApplied: boolean;
  defaultSpeedTicks: number;
}

export function calculateOsrsMagicCombat(
  input: OsrsMagicCombatInput
): OsrsMagicCombatResult {
  const baseMagicLevel = Math.max(
    OSRS_MIN_LEVEL,
    Math.min(OSRS_MAX_LEVEL, clampOsrsLevel(input.magicLevel))
  );
  const potionOpt =
    OSRS_MAGIC_POTIONS.find((p) => p.id === input.potion) ??
    OSRS_MAGIC_POTIONS[0];
  const prayerOpt =
    OSRS_MAGIC_PRAYERS.find((p) => p.id === input.prayer) ??
    OSRS_MAGIC_PRAYERS[0];
  const staffOpt =
    OSRS_POWERED_STAVES.find((s) => s.id === input.poweredStaff) ??
    OSRS_POWERED_STAVES[0];
  const spellOpt =
    OSRS_MAGIC_SPELLS.find((s) => s.id === input.spellId) ??
    OSRS_MAGIC_SPELLS.find((s) => s.id === 'fire_surge')!;

  const potionBoost = potionOpt.computeBoost(baseMagicLevel);
  const visibleMagicLevel = baseMagicLevel + potionBoost;

  const isPowered = input.poweredStaff !== 'none_spell';
  const stanceBonus = isPowered
    ? input.poweredStance === 'accurate'
      ? 3
      : 1
    : 0;

  // Base hit
  let baseMaxHitBeforeTome = 0;
  if (isPowered) {
    baseMaxHitBeforeTome = staffOpt.computeBaseMaxHit(visibleMagicLevel);
  } else {
    baseMaxHitBeforeTome = input.applySpellTierCap
      ? spellOpt.tierCapMaxHit
      : spellOpt.baseMaxHit;
  }

  // Tome of fire (+50% on fire spells) as its own pre-multiplier step
  const tomeApplies = !isPowered && spellOpt.isFireSpell && input.tomeOfFire;
  const baseMaxHitAfterTome = tomeApplies
    ? Math.floor((baseMaxHitBeforeTome * 150) / 100)
    : baseMaxHitBeforeTome;

  // Worn equipment magic damage %
  let equipDmgPct = 0;
  if (input.tormentedBracelet) equipDmgPct += 5;
  if (input.imbuedGodCape) equipDmgPct += 2;
  equipDmgPct += input.ancestralPieces * 2;
  if (!isPowered && (input.nightmareOrSotdOrKodai || input.harmonisedStaff)) {
    equipDmgPct += 15;
  }
  const customPct = Number.isFinite(input.customEquipMagicDamagePct)
    ? Math.max(0, input.customEquipMagicDamagePct)
    : 0;
  equipDmgPct += customPct;

  const smokeApplies =
    !isPowered && spellOpt.isStandardSpellbook && input.smokeBattlestaff;

  const shadowMult =
    input.poweredStaff === 'tumekens_shadow' ? (input.shadowInToa ? 4 : 3) : 1;

  // Tumeken's Shadow multiplies worn equipment's magic attack bonus & damage %, capped at 100%;
  // does not triple Void, Salve (ei), Slayer helm (i), or prayer damage.
  const equipDmgAfterShadow =
    input.poweredStaff === 'tumekens_shadow'
      ? Math.min(100, equipDmgPct * shadowMult)
      : equipDmgPct;

  const totalMagicDamagePct =
    equipDmgAfterShadow +
    prayerOpt.damagePctBonus +
    (smokeApplies ? 10 : 0);

  const finalMaxHitBeforeSlayer = Math.floor(
    (baseMaxHitAfterTome * (100 + totalMagicDamagePct)) / 100
  );
  const finalMaxHit = input.slayerHelmOnTask
    ? Math.floor((finalMaxHitBeforeSlayer * 115) / 100)
    : finalMaxHitBeforeSlayer;

  // Accuracy roll (§9f):
  // Effective Magic = floor( (Magic Lvl + Boost) × Prayer ) [×1.45 if Void Mage] + Stance + 8
  const afterPrayerAtt = Math.floor((visibleMagicLevel * prayerOpt.attPercent) / 100);
  const afterVoidAtt = input.voidMage
    ? Math.floor((afterPrayerAtt * 145) / 100)
    : afterPrayerAtt;
  const effectiveMagicAttack = afterVoidAtt + stanceBonus + 8;

  const rawEquipMagicAtk = Number.isFinite(input.equipMagicAttackBonus)
    ? Math.max(-64, Math.min(1000, Math.floor(input.equipMagicAttackBonus)))
    : 0;
  const effectiveMagicAttackBonus = rawEquipMagicAtk * shadowMult;

  let attackRoll = effectiveMagicAttack * (effectiveMagicAttackBonus + 64);
  if (smokeApplies) {
    attackRoll = Math.floor((attackRoll * 110) / 100);
  }
  if (input.slayerHelmOnTask) {
    attackRoll = Math.floor((attackRoll * 115) / 100);
  }

  const defaultSpeedTicks = isPowered
    ? staffOpt.speedTicks
    : input.harmonisedStaff && spellOpt.isStandardSpellbook
    ? 4
    : 5;

  return {
    baseMagicLevel,
    potionBoost,
    visibleMagicLevel,
    prayerAttPercent: prayerOpt.attPercent,
    prayerDamagePctBonus: prayerOpt.damagePctBonus,
    stanceBonus,
    effectiveMagicAttack,
    baseMaxHitBeforeTome,
    baseMaxHitAfterTome,
    equipmentMagicDamagePctRaw: equipDmgPct,
    equipmentMagicDamagePctAfterShadow: equipDmgAfterShadow,
    totalMagicDamagePct,
    finalMaxHit,
    effectiveMagicAttackBonus,
    attackRoll,
    smokeAccApplied: smokeApplies,
    defaultSpeedTicks
  };
}
