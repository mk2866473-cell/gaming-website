/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  OsrsAttackBoostId,
  OsrsDpsStanceId,
  OsrsMeleePotionId,
  OsrsMeleePrayerId,
  calculateOsrsMeleeDps
} from './osrsCombatData';
import {
  OsrsMagicPotionId,
  OsrsMagicPrayerId,
  OsrsPoweredStaffId,
  OsrsRangedPotionId,
  OsrsRangedPrayerId,
  OsrsRangedSpecialGearId,
  OsrsRangedStanceId,
  OsrsRangedTaskNeckId,
  OsrsRangedVoidId,
  calculateOsrsMagicCombat,
  calculateOsrsRangedCombat,
  computeOsrsDps,
  computeOsrsHitChance
} from './osrsRangedMagicData';
import { calculateOsrsProbability } from './osrsProbabilityData';

// ============================================================================
// 1. OSRS DPS COMPARISON (MELEE / RANGED / MAGIC AGAINST SHARED TARGET)
// ============================================================================

export type OsrsComparisonStyle = 'melee' | 'ranged' | 'magic';
export type OsrsRangedWeaponClass = 'bow_dart_blowpipe' | 'crossbow';

export interface OsrsComparisonTarget {
  targetDefenceLevel: number;
  targetMeleeDefenceBonus: number;
  targetRangedDefenceBonus: number;
  targetMagicLevel: number;
  targetMagicAttack: number;
  targetMagicDefenceBonus: number;
  monsterHp: number;
  onSlayerTask: boolean;
  isUndead: boolean;
  isDragon: boolean;
  inCox: boolean;
  inToa: boolean;
}

export interface OsrsComparisonLoadoutConfig {
  name: string;
  style: OsrsComparisonStyle;

  // Melee fields
  meleeAttackLevel: number;
  meleeStrengthLevel: number;
  meleeAttackBoost: OsrsAttackBoostId;
  meleeStrengthPotion: OsrsMeleePotionId;
  meleePrayer: OsrsMeleePrayerId;
  meleeStance: OsrsDpsStanceId;
  meleeAttackBonus: number;
  meleeStrengthBonus: number;
  meleeSpecialMultiplier: number | null;
  meleeSpeedTicks: number;
  meleeTaskNeck: OsrsRangedTaskNeckId;

  // Ranged fields
  rangedLevel: number;
  rangedPotion: OsrsRangedPotionId;
  rangedPrayer: OsrsRangedPrayerId;
  rangedStance: OsrsRangedStanceId;
  rangedVoid: OsrsRangedVoidId;
  rangedEquipStrength: number;
  rangedAttackBonus: number;
  rangedTaskNeck: OsrsRangedTaskNeckId;
  rangedSpecialGear: OsrsRangedSpecialGearId;
  crystalHelm: boolean;
  crystalBody: boolean;
  crystalLegs: boolean;
  rangedWeaponClass: OsrsRangedWeaponClass;
  allowCrossbowRapid: boolean;
  rangedBaseSpeedTicks: number;

  // Magic fields
  magicLevel: number;
  magicPotion: OsrsMagicPotionId;
  magicPrayer: OsrsMagicPrayerId;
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
  magicSlayerHelmOnTask: boolean;
}

export interface OsrsComparisonSlotResult {
  style: OsrsComparisonStyle;
  maxHit: number;
  effectivePrimaryStat: number;
  attackRoll: number;
  defenceRoll: number;
  hitChance: number;
  speedTicks: number;
  dps: number;
  avgHit: number;
  ttkSeconds: number | null;
  ttkTicks: number | null;
  slayerSalveNote: string | null;
}

export interface OsrsComparisonDeltaResult {
  slotA: OsrsComparisonSlotResult;
  slotB: OsrsComparisonSlotResult;
  deltaMaxHit: number;
  deltaMaxHitPct: number | null;
  deltaHitChance: number;
  deltaHitChanceRelPct: number | null;
  deltaDps: number;
  deltaDpsPct: number | null;
  ttkSavedByASeconds: number | null;
  winner: 'A' | 'B' | 'tie';
}

function getMeleeTaskNeckMultiplier(
  neck: OsrsRangedTaskNeckId,
  target: OsrsComparisonTarget
): { multiplier: number; note: string | null } {
  if (neck === 'slayer_i') {
    if (!target.onSlayerTask) {
      return { multiplier: 1, note: 'Slayer helm (i) inactive (shared Slayer toggle OFF)' };
    }
    return { multiplier: 1.15, note: 'Slayer helm (i) ×1.15 active' };
  }
  if (neck === 'salve_i') {
    if (!target.isUndead) {
      return { multiplier: 1, note: 'Salve (i) inactive (shared Undead toggle OFF)' };
    }
    return { multiplier: 7 / 6, note: 'Salve amulet (i) ×7/6 active' };
  }
  if (neck === 'salve_ei') {
    if (!target.isUndead) {
      return { multiplier: 1, note: 'Salve (ei) inactive (shared Undead toggle OFF)' };
    }
    return { multiplier: 1.2, note: 'Salve amulet (ei) ×1.20 active' };
  }
  return { multiplier: 1, note: null };
}

export function evaluateOsrsComparisonSlot(
  config: OsrsComparisonLoadoutConfig,
  target: OsrsComparisonTarget
): OsrsComparisonSlotResult {
  const safeHp =
    Number.isFinite(target.monsterHp) && target.monsterHp >= 1
      ? Math.floor(target.monsterHp)
      : 1;

  if (config.style === 'melee') {
    const melee = calculateOsrsMeleeDps({
      attackLevel: config.meleeAttackLevel,
      strengthLevel: config.meleeStrengthLevel,
      attackBoost: config.meleeAttackBoost,
      strengthPotion: config.meleeStrengthPotion,
      prayer: config.meleePrayer,
      stance: config.meleeStance,
      attackBonus: config.meleeAttackBonus,
      strengthBonus: config.meleeStrengthBonus,
      specialMultiplier: config.meleeSpecialMultiplier,
      attackSpeedTicks: config.meleeSpeedTicks,
      targetDefenceLevel: target.targetDefenceLevel,
      targetDefenceBonus: target.targetMeleeDefenceBonus,
      monsterHp: safeHp
    });

    const neckInfo = getMeleeTaskNeckMultiplier(config.meleeTaskNeck, target);
    const adjustedAttackRoll = Math.floor(melee.attackRoll * neckInfo.multiplier);
    const adjustedMaxHit = Math.floor(melee.maxHit * neckInfo.multiplier);
    const hitChance = computeOsrsHitChance(adjustedAttackRoll, melee.defenceRoll);
    const dps = computeOsrsDps(hitChance, adjustedMaxHit, melee.attackSpeedTicks);
    const ttkSeconds = dps > 0 ? safeHp / dps : null;
    const ttkTicks = ttkSeconds !== null ? ttkSeconds / 0.6 : null;

    return {
      style: 'melee',
      maxHit: adjustedMaxHit,
      effectivePrimaryStat: melee.maxHitResult.effectiveStrength,
      attackRoll: adjustedAttackRoll,
      defenceRoll: melee.defenceRoll,
      hitChance,
      speedTicks: melee.attackSpeedTicks,
      dps,
      avgHit: adjustedMaxHit / 2,
      ttkSeconds,
      ttkTicks,
      slayerSalveNote: neckInfo.note
    };
  }

  if (config.style === 'ranged') {
    let effectiveNeck: OsrsRangedTaskNeckId = 'none';
    let note: string | null = null;
    if (config.rangedTaskNeck === 'slayer_i') {
      if (target.onSlayerTask) {
        effectiveNeck = 'slayer_i';
        note = 'Slayer helm (i) ×1.15 active';
      } else {
        note = 'Slayer helm (i) inactive (shared Slayer toggle OFF)';
      }
    } else if (config.rangedTaskNeck === 'salve_i' || config.rangedTaskNeck === 'salve_ei') {
      if (target.isUndead) {
        effectiveNeck = config.rangedTaskNeck;
        note =
          config.rangedTaskNeck === 'salve_ei'
            ? 'Salve (ei) ×1.20 active'
            : 'Salve (i) ×7/6 active';
      } else {
        note = 'Salve amulet inactive (shared Undead toggle OFF)';
      }
    }

    let effectiveSpecialGear = config.rangedSpecialGear;
    if (config.rangedSpecialGear === 'dhcb' && !target.isDragon) {
      effectiveSpecialGear = 'none';
      note = note
        ? `${note} · DHCB inactive (shared Dragon toggle OFF)`
        : 'DHCB inactive (shared Dragon toggle OFF)';
    }

    const ranged = calculateOsrsRangedCombat({
      rangedLevel: config.rangedLevel,
      potion: config.rangedPotion,
      prayer: config.rangedPrayer,
      stance: config.rangedStance,
      voidType: config.rangedVoid,
      equipRangedStrength: config.rangedEquipStrength,
      rangedAttackBonus: config.rangedAttackBonus,
      taskNeck: effectiveNeck,
      specialGear: effectiveSpecialGear,
      crystalHelm: config.crystalHelm,
      crystalBody: config.crystalBody,
      crystalLegs: config.crystalLegs,
      tbowTargetMagicLevel: target.targetMagicLevel,
      tbowTargetMagicAttack: target.targetMagicAttack,
      tbowInCox: target.inCox
    });

    const baseTicks =
      Number.isFinite(config.rangedBaseSpeedTicks) && config.rangedBaseSpeedTicks >= 1
        ? Math.floor(config.rangedBaseSpeedTicks)
        : 4;
    const rapidApplies =
      config.rangedStance === 'rapid' &&
      (config.rangedWeaponClass === 'bow_dart_blowpipe' || config.allowCrossbowRapid);
    const speedTicks = rapidApplies ? Math.max(1, baseTicks - 1) : baseTicks;

    const safeTargetDef =
      Number.isFinite(target.targetDefenceLevel) && target.targetDefenceLevel >= 0
        ? Math.floor(target.targetDefenceLevel)
        : 0;
    const safeRangedDefBonus = Number.isFinite(target.targetRangedDefenceBonus)
      ? Math.max(-64, Math.floor(target.targetRangedDefenceBonus))
      : 0;
    const defenceRoll = (safeTargetDef + 9) * (safeRangedDefBonus + 64);

    const hitChance = computeOsrsHitChance(ranged.attackRoll, defenceRoll);
    const dps = computeOsrsDps(hitChance, ranged.finalMaxHit, speedTicks);
    const ttkSeconds = dps > 0 ? safeHp / dps : null;
    const ttkTicks = ttkSeconds !== null ? ttkSeconds / 0.6 : null;

    return {
      style: 'ranged',
      maxHit: ranged.finalMaxHit,
      effectivePrimaryStat: ranged.effectiveStrength,
      attackRoll: ranged.attackRoll,
      defenceRoll,
      hitChance,
      speedTicks,
      dps,
      avgHit: ranged.finalMaxHit / 2,
      ttkSeconds,
      ttkTicks,
      slayerSalveNote: note
    };
  }

  // Magic style (PvM only)
  const slayerActive = config.magicSlayerHelmOnTask && target.onSlayerTask;
  const magicNote =
    config.magicSlayerHelmOnTask && !target.onSlayerTask
      ? 'Slayer helm (i) inactive (shared Slayer toggle OFF)'
      : slayerActive
        ? 'Slayer helm (i) ×1.15 active'
        : null;

  const magic = calculateOsrsMagicCombat({
    magicLevel: config.magicLevel,
    potion: config.magicPotion,
    prayer: config.magicPrayer,
    poweredStaff: config.poweredStaff,
    poweredStance: config.poweredStance,
    spellId: config.spellId,
    applySpellTierCap: config.applySpellTierCap,
    tomeOfFire: config.tomeOfFire,
    harmonisedStaff: config.harmonisedStaff,
    smokeBattlestaff: config.smokeBattlestaff,
    tormentedBracelet: config.tormentedBracelet,
    imbuedGodCape: config.imbuedGodCape,
    ancestralPieces: config.ancestralPieces,
    nightmareOrSotdOrKodai: config.nightmareOrSotdOrKodai,
    customEquipMagicDamagePct: config.customEquipMagicDamagePct,
    equipMagicAttackBonus: config.equipMagicAttackBonus,
    voidMage: config.voidMage,
    slayerHelmOnTask: slayerActive,
    shadowInToa: target.inToa
  });

  const safeTargetMagic =
    Number.isFinite(target.targetMagicLevel) && target.targetMagicLevel >= 0
      ? Math.floor(target.targetMagicLevel)
      : 0;
  const safeTargetMagicDef = Number.isFinite(target.targetMagicDefenceBonus)
    ? Math.max(-64, Math.floor(target.targetMagicDefenceBonus))
    : 0;
  const defenceRoll = (safeTargetMagic + 9) * (safeTargetMagicDef + 64);

  const hitChance = computeOsrsHitChance(magic.attackRoll, defenceRoll);
  const dps = computeOsrsDps(hitChance, magic.finalMaxHit, magic.defaultSpeedTicks);
  const ttkSeconds = dps > 0 ? safeHp / dps : null;
  const ttkTicks = ttkSeconds !== null ? ttkSeconds / 0.6 : null;

  return {
    style: 'magic',
    maxHit: magic.finalMaxHit,
    effectivePrimaryStat: magic.effectiveMagicAttack,
    attackRoll: magic.attackRoll,
    defenceRoll,
    hitChance,
    speedTicks: magic.defaultSpeedTicks,
    dps,
    avgHit: magic.finalMaxHit / 2,
    ttkSeconds,
    ttkTicks,
    slayerSalveNote: magicNote
  };
}

export function compareOsrsLoadouts(
  loadoutA: OsrsComparisonLoadoutConfig,
  loadoutB: OsrsComparisonLoadoutConfig,
  target: OsrsComparisonTarget
): OsrsComparisonDeltaResult {
  const slotA = evaluateOsrsComparisonSlot(loadoutA, target);
  const slotB = evaluateOsrsComparisonSlot(loadoutB, target);

  const deltaMaxHit = slotA.maxHit - slotB.maxHit;
  const deltaMaxHitPct =
    slotB.maxHit > 0 ? ((slotA.maxHit - slotB.maxHit) / slotB.maxHit) * 100 : null;

  const deltaHitChance = slotA.hitChance - slotB.hitChance;
  const deltaHitChanceRelPct =
    slotB.hitChance > 0
      ? ((slotA.hitChance - slotB.hitChance) / slotB.hitChance) * 100
      : null;

  const deltaDps = slotA.dps - slotB.dps;
  const deltaDpsPct = slotB.dps > 0 ? ((slotA.dps - slotB.dps) / slotB.dps) * 100 : null;

  const ttkSavedByASeconds =
    slotA.ttkSeconds !== null && slotB.ttkSeconds !== null
      ? slotB.ttkSeconds - slotA.ttkSeconds
      : null;

  const winner: 'A' | 'B' | 'tie' =
    Math.abs(deltaDps) < 1e-6 ? 'tie' : deltaDps > 0 ? 'A' : 'B';

  return {
    slotA,
    slotB,
    deltaMaxHit,
    deltaMaxHitPct,
    deltaHitChance,
    deltaHitChanceRelPct,
    deltaDps,
    deltaDpsPct,
    ttkSavedByASeconds,
    winner
  };
}

export function createDefaultComparisonTarget(): OsrsComparisonTarget {
  return {
    targetDefenceLevel: 100,
    targetMeleeDefenceBonus: 50,
    targetRangedDefenceBonus: 50,
    targetMagicLevel: 150,
    targetMagicAttack: 0,
    targetMagicDefenceBonus: 100,
    monsterHp: 1000,
    onSlayerTask: false,
    isUndead: false,
    isDragon: false,
    inCox: false,
    inToa: false
  };
}

export function createDefaultLoadoutConfig(
  name: string,
  style: OsrsComparisonStyle
): OsrsComparisonLoadoutConfig {
  return {
    name,
    style,
    // Melee defaults
    meleeAttackLevel: 99,
    meleeStrengthLevel: 99,
    meleeAttackBoost: 'super',
    meleeStrengthPotion: 'super_combat',
    meleePrayer: 'piety',
    meleeStance: 'aggressive',
    meleeAttackBonus: 120,
    meleeStrengthBonus: 128,
    meleeSpecialMultiplier: null,
    meleeSpeedTicks: 4,
    meleeTaskNeck: 'none',
    // Ranged defaults (D1 worked check)
    rangedLevel: 99,
    rangedPotion: 'ranging',
    rangedPrayer: 'rigour',
    rangedStance: 'accurate',
    rangedVoid: 'none',
    rangedEquipStrength: 49,
    rangedAttackBonus: 100,
    rangedTaskNeck: 'none',
    rangedSpecialGear: 'none',
    crystalHelm: true,
    crystalBody: true,
    crystalLegs: true,
    rangedWeaponClass: 'bow_dart_blowpipe',
    allowCrossbowRapid: false,
    rangedBaseSpeedTicks: 4,
    // Magic defaults (D2 worked check)
    magicLevel: 99,
    magicPotion: 'none',
    magicPrayer: 'augury',
    poweredStaff: 'none_spell',
    poweredStance: 'accurate',
    spellId: 'fire_surge',
    applySpellTierCap: false,
    tomeOfFire: false,
    harmonisedStaff: false,
    smokeBattlestaff: false,
    tormentedBracelet: false,
    imbuedGodCape: false,
    ancestralPieces: 0,
    nightmareOrSotdOrKodai: false,
    customEquipMagicDamagePct: 19,
    equipMagicAttackBonus: 50,
    voidMage: false,
    magicSlayerHelmOnTask: false
  };
}

// ============================================================================
// 2. OSRS GRAND EXCHANGE TAX CALCULATOR (29 MAY 2025 RULES)
// ============================================================================

export const OSRS_GE_TAX_CAP_GP = 5_000_000;
export const OSRS_GE_TAX_CAP_PRICE_GP = 250_000_000;
export const OSRS_GE_STANDARD_RATE_PCT = 2; // 2% since 29 May 2025
export const OSRS_GE_LEGACY_RATE_PCT = 1; // Pre-29 May 2025 legacy offers

export interface OsrsGeExemptCategory {
  category: string;
  items: string[];
}

export const OSRS_GE_EXEMPT_ITEMS: ReadonlyArray<OsrsGeExemptCategory> = [
  {
    category: 'Membership',
    items: ['Old School bond']
  },
  {
    category: 'Low-Level Food (Expanded 29 May 2025)',
    items: [
      'Shrimps',
      'Bread',
      'Cake',
      'Cooked meat',
      'Cooked chicken',
      'Meat pie',
      'Herring',
      'Mackerel',
      'Pike',
      'Salmon',
      'Tuna',
      'Bass',
      'Lobster'
    ]
  },
  {
    category: 'Potions, Runes & Low-Tier Ranged Ammo',
    items: [
      'Energy potions (all doses: 1, 2, 3, 4)',
      'Bronze / Iron / Steel arrows',
      'Bronze / Iron / Steel darts',
      'Mind runes'
    ]
  },
  {
    category: 'Teleport Tablets & Full-Charge Jewellery',
    items: [
      'Varrock teleport',
      'Lumbridge teleport',
      'Falador teleport',
      'Camelot teleport',
      'Ardougne teleport',
      'Kourend Castle teleport',
      'Civitas illa Fortis teleport',
      'Teleport to house',
      'Games necklace(8) (full charges)',
      'Ring of dueling(8) (full charges)'
    ]
  },
  {
    category: 'Basic Skilling Tools',
    items: [
      'Chisel',
      'Hammer',
      'Saw',
      'Needle',
      'Spade',
      'Rake',
      'Seed dibber',
      'Secateurs',
      'Gardening trowel',
      'Watering can (empty)',
      'Shears',
      'Pestle and mortar',
      'Glassblowing pipe'
    ]
  }
];

export interface OsrsGeTaxInput {
  sellPrice: number;
  quantity: number;
  isExempt: boolean;
  legacyOnePercentOffer?: boolean;
  buyPrice?: number | null;
}

export interface OsrsGeTaxResult {
  sellPrice: number;
  quantity: number;
  ratePercent: number;
  isExempt: boolean;
  taxPerItem: number;
  isCapped: boolean;
  isZeroFloorArtefact: boolean;
  netPerItem: number;
  totalGross: number;
  totalTax: number;
  totalNet: number;
  buyPrice: number | null;
  marginPerItem: number | null;
  totalProfit: number | null;
  roiPct: number | null;
}

export function calculateOsrsGeTax(input: OsrsGeTaxInput): OsrsGeTaxResult {
  const sellPrice =
    Number.isFinite(input.sellPrice) && input.sellPrice >= 0
      ? Math.floor(input.sellPrice)
      : 0;
  const quantity =
    Number.isFinite(input.quantity) && input.quantity >= 1
      ? Math.floor(input.quantity)
      : 1;
  const ratePercent = input.legacyOnePercentOffer
    ? OSRS_GE_LEGACY_RATE_PCT
    : OSRS_GE_STANDARD_RATE_PCT;

  // Integer basis points avoid floating-point drift (e.g., 50 * 0.02 = 1.0000000000000002)
  const rawTax = input.isExempt
    ? 0
    : Math.floor((sellPrice * ratePercent) / 100);
  const taxPerItem = Math.min(rawTax, OSRS_GE_TAX_CAP_GP);
  const isCapped = !input.isExempt && rawTax > OSRS_GE_TAX_CAP_GP;
  const isZeroFloorArtefact =
    !input.isExempt && sellPrice > 0 && taxPerItem === 0;

  const netPerItem = sellPrice - taxPerItem;
  const totalGross = sellPrice * quantity;
  const totalTax = taxPerItem * quantity;
  const totalNet = netPerItem * quantity;

  const hasBuy =
    input.buyPrice !== undefined &&
    input.buyPrice !== null &&
    Number.isFinite(input.buyPrice) &&
    input.buyPrice >= 0;
  const buyPrice = hasBuy ? Math.floor(input.buyPrice!) : null;
  const marginPerItem = buyPrice !== null ? sellPrice - taxPerItem - buyPrice : null;
  const totalProfit = marginPerItem !== null ? marginPerItem * quantity : null;
  const roiPct =
    marginPerItem !== null && buyPrice !== null && buyPrice > 0
      ? (marginPerItem / buyPrice) * 100
      : null;

  return {
    sellPrice,
    quantity,
    ratePercent,
    isExempt: input.isExempt,
    taxPerItem,
    isCapped,
    isZeroFloorArtefact,
    netPerItem,
    totalGross,
    totalTax,
    totalNet,
    buyPrice,
    marginPerItem,
    totalProfit,
    roiPct
  };
}

// ============================================================================
// 3. OSRS MONTE CARLO DROP SIMULATOR (REUSES BATCH-1 PROBABILITY MATH)
// ============================================================================

export type OsrsDropSimRunCount = 1000 | 10000 | 100000;

export interface OsrsDropSimBucket {
  label: string;
  minRatioInclusive: number;
  maxRatioInclusive: number | null;
  minKills: number;
  maxKills: number | null;
  simCount: number;
  simPct: number;
  exactPct: number;
}

export interface OsrsDropSimResult {
  denominatorX: number;
  p: number;
  plannedKills: number;
  killsAlreadyDone: number;
  runsCount: OsrsDropSimRunCount;

  // Simulated outputs (ALWAYS labelled as simulated estimate (N runs))
  simMeanKills: number;
  simMedianKills: number;
  simP10: number;
  simP25: number;
  simP75: number;
  simP90: number;
  simP95: number;
  simMinKills: number;
  simMaxKills: number;
  simPctWithinPlannedK: number;
  simPctWithin1xExpected: number;
  simPctStillDryAt2x: number;
  simPctStillDryAt3x: number;
  simPctOver5xExpected: number;
  buckets: OsrsDropSimBucket[];

  // Exact closed-form analytic cross-checks (using Batch-1 calculateOsrsProbability)
  exactExpectedKills: number;
  exactMedianKills: number;
  exactPctWithinPlannedK: number;
  exactPctWithin1xExpected: number;
  exactPctStillDryAt2x: number;
  exactPctStillDryAt3x: number;
  exactPctOver5xExpected: number;
}

export function drawGeometricKillsToDrop(
  denominatorX: number,
  rng: () => number = Math.random
): number {
  const X = Number.isFinite(denominatorX) && denominatorX >= 1 ? denominatorX : 1;
  if (X === 1) return 1;
  const p = 1 / X;
  // Clamp u strictly into [0, 1) so (1 - u) is in (0, 1] and log is finite
  const rawU = rng();
  const u = Math.min(1 - 1e-15, Math.max(0, Number.isFinite(rawU) ? rawU : 0.5));
  return Math.floor(Math.log(1 - u) / Math.log(1 - p)) + 1;
}

export function computeExactGeometricMedian(denominatorX: number): number {
  const X = Number.isFinite(denominatorX) && denominatorX >= 1 ? denominatorX : 1;
  if (X === 1) return 1;
  const p = 1 / X;
  return Math.ceil(Math.log(0.5) / Math.log(1 - p));
}

function getSortedPercentile(sortedAsc: Int32Array | number[], pct: number): number {
  const n = sortedAsc.length;
  if (n === 0) return 0;
  const rank = Math.ceil((pct / 100) * n) - 1;
  const idx = Math.max(0, Math.min(n - 1, rank));
  return sortedAsc[idx];
}

export function runOsrsDropSimulation(params: {
  denominatorX: number;
  plannedKills: number;
  killsAlreadyDone: number;
  runsCount: OsrsDropSimRunCount;
  rng?: () => number;
}): OsrsDropSimResult {
  const denominatorX =
    Number.isFinite(params.denominatorX) && params.denominatorX >= 1
      ? params.denominatorX
      : 1;
  const plannedKills =
    Number.isFinite(params.plannedKills) && params.plannedKills >= 1
      ? Math.floor(params.plannedKills)
      : 1;
  const killsAlreadyDone =
    Number.isFinite(params.killsAlreadyDone) && params.killsAlreadyDone >= 0
      ? Math.floor(params.killsAlreadyDone)
      : 0;
  const runsCount = params.runsCount;
  const rng = params.rng ?? Math.random;

  const expected = denominatorX;
  const twoX = Math.round(expected * 2);
  const threeX = Math.round(expected * 3);
  const fiveX = Math.round(expected * 5);

  const b1Max = Math.floor(0.5 * expected);
  const b2Max = Math.floor(1.0 * expected);
  const b3Max = Math.floor(1.5 * expected);
  const b4Max = Math.floor(2.0 * expected);
  const b5Max = Math.floor(3.0 * expected);
  const b6Max = Math.floor(5.0 * expected);

  const bucketCounts = [0, 0, 0, 0, 0, 0, 0];
  const samples = new Int32Array(runsCount);

  let sumKills = 0;
  let withinPlanned = 0;
  let within1x = 0;
  let stillDry2x = 0;
  let stillDry3x = 0;
  let over5x = 0;

  for (let i = 0; i < runsCount; i++) {
    const k = drawGeometricKillsToDrop(denominatorX, rng);
    samples[i] = k;
    sumKills += k;

    if (k <= plannedKills) withinPlanned++;
    if (k <= b2Max) within1x++;
    if (k > twoX) stillDry2x++;
    if (k > threeX) stillDry3x++;
    if (k > fiveX) over5x++;

    if (k <= b1Max) {
      bucketCounts[0]++;
    } else if (k <= b2Max) {
      bucketCounts[1]++;
    } else if (k <= b3Max) {
      bucketCounts[2]++;
    } else if (k <= b4Max) {
      bucketCounts[3]++;
    } else if (k <= b5Max) {
      bucketCounts[4]++;
    } else if (k <= b6Max) {
      bucketCounts[5]++;
    } else {
      bucketCounts[6]++;
    }
  }

  samples.sort();

  const simMeanKills = sumKills / runsCount;
  const simMedianKills =
    runsCount % 2 === 1
      ? samples[(runsCount - 1) >> 1]
      : (samples[runsCount / 2 - 1] + samples[runsCount / 2]) / 2;

  // Reuse Batch-1 exact geometric formulas
  const plannedProb = calculateOsrsProbability({
    denominatorX,
    completedCount: 0,
    plannedCount: plannedKills
  });
  const expected1xProb = calculateOsrsProbability({
    denominatorX,
    completedCount: Math.round(expected),
    plannedCount: 0
  });
  const dry2xProb = calculateOsrsProbability({
    denominatorX,
    completedCount: twoX,
    plannedCount: 0
  });
  const dry3xProb = calculateOsrsProbability({
    denominatorX,
    completedCount: threeX,
    plannedCount: 0
  });
  const dry5xProb = calculateOsrsProbability({
    denominatorX,
    completedCount: fiveX,
    plannedCount: 0
  });

  // Analytic CDF helper using Batch-1 p = 1/X
  const cdfAt = (maxK: number): number =>
    maxK <= 0
      ? 0
      : calculateOsrsProbability({
          denominatorX,
          completedCount: maxK,
          plannedCount: 0
        }).chanceByNow;

  const exactBucketPcts = [
    cdfAt(b1Max) * 100,
    Math.max(0, cdfAt(b2Max) - cdfAt(b1Max)) * 100,
    Math.max(0, cdfAt(b3Max) - cdfAt(b2Max)) * 100,
    Math.max(0, cdfAt(b4Max) - cdfAt(b3Max)) * 100,
    Math.max(0, cdfAt(b5Max) - cdfAt(b4Max)) * 100,
    Math.max(0, cdfAt(b6Max) - cdfAt(b5Max)) * 100,
    Math.max(0, 1 - cdfAt(b6Max)) * 100
  ];

  const buckets: OsrsDropSimBucket[] = [
    {
      label: '≤ 0.5×',
      minRatioInclusive: 0,
      maxRatioInclusive: 0.5,
      minKills: 1,
      maxKills: Math.max(1, b1Max),
      simCount: bucketCounts[0],
      simPct: (bucketCounts[0] / runsCount) * 100,
      exactPct: exactBucketPcts[0]
    },
    {
      label: '0.5–1×',
      minRatioInclusive: 0.5,
      maxRatioInclusive: 1.0,
      minKills: b1Max + 1,
      maxKills: b2Max,
      simCount: bucketCounts[1],
      simPct: (bucketCounts[1] / runsCount) * 100,
      exactPct: exactBucketPcts[1]
    },
    {
      label: '1–1.5×',
      minRatioInclusive: 1.0,
      maxRatioInclusive: 1.5,
      minKills: b2Max + 1,
      maxKills: b3Max,
      simCount: bucketCounts[2],
      simPct: (bucketCounts[2] / runsCount) * 100,
      exactPct: exactBucketPcts[2]
    },
    {
      label: '1.5–2×',
      minRatioInclusive: 1.5,
      maxRatioInclusive: 2.0,
      minKills: b3Max + 1,
      maxKills: b4Max,
      simCount: bucketCounts[3],
      simPct: (bucketCounts[3] / runsCount) * 100,
      exactPct: exactBucketPcts[3]
    },
    {
      label: '2–3×',
      minRatioInclusive: 2.0,
      maxRatioInclusive: 3.0,
      minKills: b4Max + 1,
      maxKills: b5Max,
      simCount: bucketCounts[4],
      simPct: (bucketCounts[4] / runsCount) * 100,
      exactPct: exactBucketPcts[4]
    },
    {
      label: '3–5×',
      minRatioInclusive: 3.0,
      maxRatioInclusive: 5.0,
      minKills: b5Max + 1,
      maxKills: b6Max,
      simCount: bucketCounts[5],
      simPct: (bucketCounts[5] / runsCount) * 100,
      exactPct: exactBucketPcts[5]
    },
    {
      label: '> 5×',
      minRatioInclusive: 5.0,
      maxRatioInclusive: null,
      minKills: b6Max + 1,
      maxKills: null,
      simCount: bucketCounts[6],
      simPct: (bucketCounts[6] / runsCount) * 100,
      exactPct: exactBucketPcts[6]
    }
  ];

  return {
    denominatorX,
    p: 1 / denominatorX,
    plannedKills,
    killsAlreadyDone,
    runsCount,
    simMeanKills,
    simMedianKills,
    simP10: getSortedPercentile(samples, 10),
    simP25: getSortedPercentile(samples, 25),
    simP75: getSortedPercentile(samples, 75),
    simP90: getSortedPercentile(samples, 90),
    simP95: getSortedPercentile(samples, 95),
    simMinKills: samples[0] ?? 0,
    simMaxKills: samples[samples.length - 1] ?? 0,
    simPctWithinPlannedK: (withinPlanned / runsCount) * 100,
    simPctWithin1xExpected: (within1x / runsCount) * 100,
    simPctStillDryAt2x: (stillDry2x / runsCount) * 100,
    simPctStillDryAt3x: (stillDry3x / runsCount) * 100,
    simPctOver5xExpected: (over5x / runsCount) * 100,
    buckets,
    exactExpectedKills: plannedProb.expectedTrials,
    exactMedianKills: computeExactGeometricMedian(denominatorX),
    exactPctWithinPlannedK: plannedProb.chanceInNextN * 100,
    exactPctWithin1xExpected: expected1xProb.chanceByNow * 100,
    exactPctStillDryAt2x: dry2xProb.dryChanceByNow * 100,
    exactPctStillDryAt3x: dry3xProb.dryChanceByNow * 100,
    exactPctOver5xExpected: dry5xProb.dryChanceByNow * 100
  };
}
