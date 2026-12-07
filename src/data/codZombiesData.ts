/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §7 - BO7 ZOMBIES ECONOMY (standard mode) ===
// Pack-a-Punch (Essence, per weapon):
// Tier I 5,000 · Tier II 15,000 · Tier III 30,000 (cumulative to Tier III: 50,000).
// Weapon rarity at the Arsenal (Salvage, per step):
// Common → Uncommon 750 → Rare 2,000 → Epic 4,500 → Legendary 9,500
// (cumulative Common → Legendary: 16,750).
// Ammo Mods: 500 Salvage each.
// Perk-a-Colas (Essence): first perk 2,500; each additional perk costs +500 more
// than the previous (2,500 / 3,000 / 3,500 / 4,000 …). BO7 has 13 Perk-a-Colas;
// all 13 in one match = 71,500 Essence.
// Mystery Box: 950 Essence per roll.
// Estimator math (rates are user inputs):
// kills needed = ceil(target ÷ user per-kill rate);
// rounds needed = ceil(target ÷ user per-round rate).
// === END VERIFIED DATA §7 ===

export const PAP_TIER_COSTS = {
  tier1: 5_000,
  tier2: 15_000,
  tier3: 30_000,
  cumulativeTier3: 50_000,
} as const;

export const RARITY_STEP_COSTS = {
  uncommon: 750,
  rare: 2_000,
  epic: 4_500,
  legendary: 9_500,
  cumulativeLegendary: 16_750,
} as const;

export const AMMO_MOD_SALVAGE_COST = 500;
export const MYSTERY_BOX_ESSENCE_COST = 950;
export const TOTAL_BO7_PERKS = 13;
export const ALL_13_PERKS_TOTAL_ESSENCE = 71_500;

export interface WeaponUpgradeConfig {
  hasPap1: boolean;
  hasPap2: boolean;
  hasPap3: boolean;
  hasUncommonRarity: boolean;
  hasRareRarity: boolean;
  hasEpicRarity: boolean;
  hasLegendaryRarity: boolean;
  hasAmmoMod: boolean;
}

export interface ZombiesUpgradeInput {
  weapon1: WeaponUpgradeConfig;
  weapon2: WeaponUpgradeConfig;
  perksCount: number;
  mysteryBoxRolls: number;
}

export interface ItemizedBreakdownItem {
  category: string;
  item: string;
  essence: number;
  salvage: number;
}

export interface ZombiesUpgradeResult {
  totalEssence: number;
  totalSalvage: number;
  weapon1Essence: number;
  weapon1Salvage: number;
  weapon2Essence: number;
  weapon2Salvage: number;
  perksEssence: number;
  mysteryBoxEssence: number;
  items: ItemizedBreakdownItem[];
}

/**
 * Calculates the exact cost of the Nth perk (1-indexed, 1 to 13).
 * Perk 1 = 2,500, Perk 2 = 3,000, Perk 3 = 3,500, etc.
 */
export function getPerkCost(perkNumber: number): number {
  if (perkNumber < 1) return 0;
  return 2_500 + (perkNumber - 1) * 500;
}

/**
 * Calculates the cumulative cost of purchasing N perks on the verified scaling ladder.
 * 1 perk = 2,500; 3 perks = 9,000; 6 perks = 22,500; 13 perks = 71,500.
 */
export function calculatePerksEssence(count: number): number {
  const safeCount = Math.max(0, Math.min(TOTAL_BO7_PERKS, Math.round(count)));
  let sum = 0;
  for (let i = 1; i <= safeCount; i++) {
    sum += getPerkCost(i);
  }
  return sum;
}

export function calculateWeaponCosts(w: WeaponUpgradeConfig, weaponLabel: string) {
  let essence = 0;
  let salvage = 0;
  const items: ItemizedBreakdownItem[] = [];

  if (w.hasPap1) {
    essence += PAP_TIER_COSTS.tier1;
    items.push({ category: weaponLabel, item: 'Pack-a-Punch Tier I', essence: PAP_TIER_COSTS.tier1, salvage: 0 });
  }
  if (w.hasPap2) {
    essence += PAP_TIER_COSTS.tier2;
    items.push({ category: weaponLabel, item: 'Pack-a-Punch Tier II', essence: PAP_TIER_COSTS.tier2, salvage: 0 });
  }
  if (w.hasPap3) {
    essence += PAP_TIER_COSTS.tier3;
    items.push({ category: weaponLabel, item: 'Pack-a-Punch Tier III', essence: PAP_TIER_COSTS.tier3, salvage: 0 });
  }

  if (w.hasUncommonRarity) {
    salvage += RARITY_STEP_COSTS.uncommon;
    items.push({ category: weaponLabel, item: 'Arsenal: Uncommon Rarity', essence: 0, salvage: RARITY_STEP_COSTS.uncommon });
  }
  if (w.hasRareRarity) {
    salvage += RARITY_STEP_COSTS.rare;
    items.push({ category: weaponLabel, item: 'Arsenal: Rare Rarity', essence: 0, salvage: RARITY_STEP_COSTS.rare });
  }
  if (w.hasEpicRarity) {
    salvage += RARITY_STEP_COSTS.epic;
    items.push({ category: weaponLabel, item: 'Arsenal: Epic Rarity', essence: 0, salvage: RARITY_STEP_COSTS.epic });
  }
  if (w.hasLegendaryRarity) {
    salvage += RARITY_STEP_COSTS.legendary;
    items.push({ category: weaponLabel, item: 'Arsenal: Legendary Rarity', essence: 0, salvage: RARITY_STEP_COSTS.legendary });
  }

  if (w.hasAmmoMod) {
    salvage += AMMO_MOD_SALVAGE_COST;
    items.push({ category: weaponLabel, item: 'Ammo Mod', essence: 0, salvage: AMMO_MOD_SALVAGE_COST });
  }

  return { essence, salvage, items };
}

export function calculateZombiesUpgradeTotals(input: ZombiesUpgradeInput): ZombiesUpgradeResult {
  const w1 = calculateWeaponCosts(input.weapon1, 'Primary Weapon');
  const w2 = calculateWeaponCosts(input.weapon2, 'Secondary Weapon');

  const safePerks = Math.max(0, Math.min(TOTAL_BO7_PERKS, Math.round(input.perksCount)));
  const perksEssence = calculatePerksEssence(safePerks);

  const safeBoxRolls = Math.max(0, Math.round(input.mysteryBoxRolls));
  const mysteryBoxEssence = safeBoxRolls * MYSTERY_BOX_ESSENCE_COST;

  const items: ItemizedBreakdownItem[] = [...w1.items, ...w2.items];

  if (safePerks > 0) {
    items.push({
      category: 'Perks',
      item: `${safePerks} Perk-a-Cola${safePerks > 1 ? 's' : ''} (scaling ladder)`,
      essence: perksEssence,
      salvage: 0,
    });
  }

  if (safeBoxRolls > 0) {
    items.push({
      category: 'Mystery Box',
      item: `${safeBoxRolls} Mystery Box Roll${safeBoxRolls > 1 ? 's' : ''}`,
      essence: mysteryBoxEssence,
      salvage: 0,
    });
  }

  const totalEssence = w1.essence + w2.essence + perksEssence + mysteryBoxEssence;
  const totalSalvage = w1.salvage + w2.salvage;

  return {
    totalEssence,
    totalSalvage,
    weapon1Essence: w1.essence,
    weapon1Salvage: w1.salvage,
    weapon2Essence: w2.essence,
    weapon2Salvage: w2.salvage,
    perksEssence,
    mysteryBoxEssence,
    items,
  };
}

export interface ZombiesEstimatorInput {
  targetEssence: number;
  targetSalvage: number;
  essencePerKill: number | null;
  salvagePerKill: number | null;
  essencePerRound?: number | null;
  salvagePerRound?: number | null;
}

export interface ZombiesEstimatorResult {
  targetEssence: number;
  targetSalvage: number;
  essenceKillsNeeded: number | null;
  salvageKillsNeeded: number | null;
  essenceRoundsNeeded: number | null;
  salvageRoundsNeeded: number | null;
}

export function calculateZombiesEstimator(input: ZombiesEstimatorInput): ZombiesEstimatorResult {
  const targetEssence = Math.max(0, Math.round(input.targetEssence));
  const targetSalvage = Math.max(0, Math.round(input.targetSalvage));

  const essenceKillsNeeded =
    input.essencePerKill && input.essencePerKill > 0 ? Math.ceil(targetEssence / input.essencePerKill) : null;

  const salvageKillsNeeded =
    input.salvagePerKill && input.salvagePerKill > 0 ? Math.ceil(targetSalvage / input.salvagePerKill) : null;

  const essenceRoundsNeeded =
    input.essencePerRound && input.essencePerRound > 0 ? Math.ceil(targetEssence / input.essencePerRound) : null;

  const salvageRoundsNeeded =
    input.salvagePerRound && input.salvagePerRound > 0 ? Math.ceil(targetSalvage / input.salvagePerRound) : null;

  return {
    targetEssence,
    targetSalvage,
    essenceKillsNeeded,
    salvageKillsNeeded,
    essenceRoundsNeeded,
    salvageRoundsNeeded,
  };
}
