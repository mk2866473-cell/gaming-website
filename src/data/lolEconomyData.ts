/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §8 Champion BE Prices & Shard Economy (Patch 25.05+, 2025–2026),
 * §10 Battle Pass Per-Act Reference, and §15 Hextech Chest Odds & Store Prices.
 *
 * Strict data integrity rules:
 * - Champion tier counts: 23 (225 BE) / 32 (675 BE) / 47 (1,575 BE) / 64 (2,400 BE) + 5 default New Releases (3,150 BE) = 171 total.
 * - Jhin (2,222 BE) and Vel'Koz (1,570 BE) special store prices are factored into the 2,400 BE Majority tier.
 * - Milestone BXP is editable (default 500; varies per Act).
 * - Hextech odds match Riot's published Mar 2026 Hextech Crafting FAQ strictly.
 */

// ============================================================================
// §8 Blue Essence Champion Tiers & Shard Economy
// ============================================================================

export type LolBeTierId = 'beginner' | 'early' | 'mid' | 'majority' | 'new_release';

export interface LolBeTierDef {
  id: LolBeTierId;
  label: string;
  bePrice: number;
  rpPrice: number;
  fixedChampionCount: number | null; // null for dynamic new-release tier (first 2 seasons)
  disenchantBe: number; // 40% of store BE price
  upgradeBe: number; // 60% of store BE price
  note: string;
}

export const LOL_BE_SPECIAL_STORE_PRICES = {
  jhinBe: 2222,
  jhinDiscountFrom2400: 2400 - 2222, // 178 BE
  velKozBe: 1570,
  velKozDiscountFrom2400: 2400 - 1570, // 830 BE
} as const;

export const LOL_BE_DEFAULT_NEW_RELEASE_COUNT = 5;

export const LOL_BE_TIERS: ReadonlyArray<LolBeTierDef> = [
  {
    id: 'beginner',
    label: 'Beginner Tier (225 BE)',
    bePrice: 225,
    rpPrice: 260,
    fixedChampionCount: 23,
    disenchantBe: 90,
    upgradeBe: 135,
    note: '23 champions · Disenchant 90 BE (40%) · Upgrade 135 BE (60%)',
  },
  {
    id: 'early',
    label: 'Early Tier (675 BE)',
    bePrice: 675,
    rpPrice: 585,
    fixedChampionCount: 32,
    disenchantBe: 270,
    upgradeBe: 405,
    note: '32 champions · Disenchant 270 BE (40%) · Upgrade 405 BE (60%)',
  },
  {
    id: 'mid',
    label: 'Mid Tier (1,575 BE)',
    bePrice: 1575,
    rpPrice: 790,
    fixedChampionCount: 47,
    disenchantBe: 630,
    upgradeBe: 945,
    note: '47 champions · Disenchant 630 BE (40%) · Upgrade 945 BE (60%)',
  },
  {
    id: 'majority',
    label: 'Majority Tier (2,400 BE)',
    bePrice: 2400,
    rpPrice: 880,
    fixedChampionCount: 64,
    disenchantBe: 960,
    upgradeBe: 1440,
    note: '64 champions (incl. Jhin 2,222 BE & Vel’Koz 1,570 BE) · Disenchant 960 BE (40%) · Upgrade 1,440 BE (60%)',
  },
  {
    id: 'new_release',
    label: 'New Release Tier (3,150 BE)',
    bePrice: 3150,
    rpPrice: 975,
    fixedChampionCount: null,
    disenchantBe: 1260,
    upgradeBe: 1890,
    note: '5 default champions · New releases stay 3,150 BE for first 2 seasons, then drop into 225–2,400 tiers',
  },
];

// 23*225 (5,175) + 32*675 (21,600) + 47*1575 (74,025) + 62*2400 (148,800) + 2,222 (Jhin) + 1,570 (Vel'Koz) = 253,392 BE
export const LOL_BE_FIXED_ROSTER_COST = 253392;
// 253,392 + 5 * 3,150 (15,750) = 269,142 BE across 171 champions
export const LOL_BE_FULL_ROSTER_COST =
  LOL_BE_FIXED_ROSTER_COST + LOL_BE_DEFAULT_NEW_RELEASE_COUNT * 3150;
// 20 * 225 = 4,500 BE (Beginner tier now has 23 >= 20 champions)
export const LOL_BE_RANKED_20_FROM_ZERO = 4500;

export const LOL_BE_NOTES = {
  rpExceptions:
    '260 RP Exceptions: Ryze, Singed, Kayle, and Twisted Fate cost 2,400 BE but only 260 RP.',
  jokePriceFootnote:
    'Special BE Store Prices: Within the 64-champion Majority tier, Jhin costs 2,222 BE (-178 BE vs 2,400 BE) and Vel’Koz costs 1,570 BE (-830 BE vs 2,400 BE), saving 1,008 BE total (152,592 BE for the full 64-champion tier).',
  sources2026:
    '2026 BE Sources: Battle Pass milestones are the primary BE faucet (per-level Champion Capsules past level 30 were removed in Jan 2025). Hextech Chests drop champion shards only for champions worth ≥ 2,400 BE.',
} as const;

export type LolBePlanMap = Record<LolBeTierId, number>;

export interface LolBeTierBreakdownRow {
  tier: LolBeTierDef;
  targetCount: number;
  ownedCount: number;
  stillNeeded: number;
  shardsOwned: number;
  upgradedWithShards: number;
  boughtFullPrice: number;
  surplusShards: number;
  fullStoreBeCost: number;
  optimizedSpendBe: number;
  surplusDisenchantBe: number;
}

export interface LolBePlanResult {
  rows: LolBeTierBreakdownRow[];
  totalStillNeeded: number;
  totalFullStoreCostBe: number;
  totalOptimizedSpendBe: number;
  totalSurplusDisenchantBe: number;
  netBeRequiredAfterShards: number;
  shardSavingsBe: number;
  currentBeBalance: number;
  remainingBeGap: number;
  surplusBalanceAfterPlan: number;
  ranked20: {
    currentlyOwnedTotal: number;
    championsNeededFor20: number;
    cheapestStoreCostBe: number;
    tierBreakdown: Array<{ label: string; count: number; costBe: number }>;
  };
}

export function calculateLolBePlan(params: {
  targetPerTier: LolBePlanMap;
  ownedPerTier: LolBePlanMap;
  shardsPerTier: LolBePlanMap;
  currentBeBalance: number;
  newReleaseAvailableCount: number;
  includeJhinDiscount?: boolean;
  includeVelKozDiscount?: boolean;
}): LolBePlanResult {
  const newReleaseAvail = Math.max(0, Math.min(50, Math.round(params.newReleaseAvailableCount) || 0));
  const currentBeBalance = Math.max(0, Math.round(Number(params.currentBeBalance) || 0));
  const applyJhin = params.includeJhinDiscount ?? true;
  const applyVelKoz = params.includeVelKozDiscount ?? true;

  const rows: LolBeTierBreakdownRow[] = LOL_BE_TIERS.map((tier) => {
    const maxInTier = tier.fixedChampionCount ?? newReleaseAvail;
    const targetCount = Math.max(0, Math.min(maxInTier, Math.round(params.targetPerTier[tier.id] || 0)));
    const ownedCount = Math.max(0, Math.min(targetCount, Math.round(params.ownedPerTier[tier.id] || 0)));
    const stillNeeded = Math.max(0, targetCount - ownedCount);
    const shardsOwned = Math.max(0, Math.round(params.shardsPerTier[tier.id] || 0));

    const upgradedWithShards = Math.min(stillNeeded, shardsOwned);
    const boughtFullPrice = stillNeeded - upgradedWithShards;
    const surplusShards = Math.max(0, shardsOwned - upgradedWithShards);

    let fullStoreSpecialDiscount = 0;
    let directBuySpecialDiscount = 0;
    if (tier.id === 'majority' && stillNeeded > 0) {
      // Apply Vel'Koz (-830 BE) and Jhin (-178 BE) store price adjustments up to needed / full-buy counts
      const discounts: number[] = [];
      if (applyVelKoz) discounts.push(LOL_BE_SPECIAL_STORE_PRICES.velKozDiscountFrom2400);
      if (applyJhin) discounts.push(LOL_BE_SPECIAL_STORE_PRICES.jhinDiscountFrom2400);
      fullStoreSpecialDiscount = discounts
        .slice(0, stillNeeded)
        .reduce((sum, d) => sum + d, 0);
      directBuySpecialDiscount = discounts
        .slice(0, boughtFullPrice)
        .reduce((sum, d) => sum + d, 0);
    }

    const fullStoreBeCost = Math.max(0, stillNeeded * tier.bePrice - fullStoreSpecialDiscount);
    const optimizedSpendBe = Math.max(
      0,
      upgradedWithShards * tier.upgradeBe + boughtFullPrice * tier.bePrice - directBuySpecialDiscount
    );
    const surplusDisenchantBe = surplusShards * tier.disenchantBe;

    return {
      tier,
      targetCount,
      ownedCount,
      stillNeeded,
      shardsOwned,
      upgradedWithShards,
      boughtFullPrice,
      surplusShards,
      fullStoreBeCost,
      optimizedSpendBe,
      surplusDisenchantBe,
    };
  });

  const totalStillNeeded = rows.reduce((s, r) => s + r.stillNeeded, 0);
  const totalFullStoreCostBe = rows.reduce((s, r) => s + r.fullStoreBeCost, 0);
  const totalOptimizedSpendBe = rows.reduce((s, r) => s + r.optimizedSpendBe, 0);
  const totalSurplusDisenchantBe = rows.reduce((s, r) => s + r.surplusDisenchantBe, 0);

  const netBeRequiredAfterShards = Math.max(
    0,
    totalOptimizedSpendBe - totalSurplusDisenchantBe
  );
  const shardSavingsBe = Math.max(0, totalFullStoreCostBe - netBeRequiredAfterShards);
  const remainingBeGap = Math.max(0, netBeRequiredAfterShards - currentBeBalance);
  const surplusBalanceAfterPlan = Math.max(
    0,
    currentBeBalance + totalSurplusDisenchantBe - totalOptimizedSpendBe
  );

  // Cheapest path to 20-champion ranked minimum (cheapest tiers first from owned)
  const ownedCappedByTier = {} as Record<LolBeTierId, number>;
  for (const tier of LOL_BE_TIERS) {
    const cap = tier.fixedChampionCount ?? newReleaseAvail;
    ownedCappedByTier[tier.id] = Math.max(
      0,
      Math.min(cap, Math.round(params.ownedPerTier[tier.id] || 0))
    );
  }

  const currentlyOwnedTotal = Object.values(ownedCappedByTier).reduce((a, b) => a + b, 0);
  let remainingFor20 = Math.max(0, 20 - currentlyOwnedTotal);
  const championsNeededFor20 = remainingFor20;
  let cheapestStoreCostBe = 0;
  const tierBreakdown: Array<{ label: string; count: number; costBe: number }> = [];

  for (const tier of LOL_BE_TIERS) {
    if (remainingFor20 <= 0) break;
    const cap = tier.fixedChampionCount ?? newReleaseAvail;
    const availableToBuy = Math.max(0, cap - ownedCappedByTier[tier.id]);
    const pick = Math.min(remainingFor20, availableToBuy);
    if (pick > 0) {
      const costBe = pick * tier.bePrice;
      cheapestStoreCostBe += costBe;
      tierBreakdown.push({ label: tier.label, count: pick, costBe });
      remainingFor20 -= pick;
    }
  }

  return {
    rows,
    totalStillNeeded,
    totalFullStoreCostBe,
    totalOptimizedSpendBe,
    totalSurplusDisenchantBe,
    netBeRequiredAfterShards,
    shardSavingsBe,
    currentBeBalance,
    remainingBeGap,
    surplusBalanceAfterPlan,
    ranked20: {
      currentlyOwnedTotal,
      championsNeededFor20,
      cheapestStoreCostBe,
      tierBreakdown,
    },
  };
}

// ============================================================================
// §10 Battle Pass Planner & Worth-It Checker (Per-Act Reference)
// ============================================================================

export type LolBattlePassActType = 'standard' | 'worlds_2026';

export const LOL_BATTLE_PASS_PRICES = {
  basePassRp: 1650,
  bundleRp: 2650,
  premiumBundleRp: 3650,
  premiumBonusLevels: 10,
  premiumBonusMythicEssence: 25,
  singleLevelRp: 95,
  mainMilestones: 48,
  repeatableMilestones: 8,
  freeChestsOnTrack: 8,
  honorChestsPerAct: 2,
} as const;

export const LOL_BATTLE_PASS_ACT_VARIANTS: ReadonlyArray<{
  id: LolBattlePassActType;
  label: string;
  freeTrackBeMain: number;
  bePerRepeatable: number;
  beRepeatableCount: number;
  freeTrackBeWithRepeatables: number;
  paidTrackOePerRepeatable: number;
  scheduleNote: string;
}> = [
  {
    id: 'standard',
    label: 'Standard Act (Per-Act Reference)',
    freeTrackBeMain: 9000, // 3,000 BE at milestones 3, 14, 21
    bePerRepeatable: 750,
    beRepeatableCount: 6,
    freeTrackBeWithRepeatables: 13500, // 9,000 + 6 * 750
    paidTrackOePerRepeatable: 25,
    scheduleNote:
      'Season 3 Acts: 500 BXP/milestone (Pandemonium Act I was 400 BXP); Season 3 Act 1: 29 Jul – 5 Oct 2026. Standard Act free track awards 13,500 BE total (9,000 main + 6 × 750 repeatables).',
  },
  {
    id: 'worlds_2026',
    label: 'Worlds 2026 Act Variant (Season 3 Act 2)',
    freeTrackBeMain: 18000, // 6,000 BE at milestones 3, 14, 21
    bePerRepeatable: 750,
    beRepeatableCount: 6,
    freeTrackBeWithRepeatables: 22500, // 18,000 + 6 * 750
    paidTrackOePerRepeatable: 25,
    scheduleNote:
      'Worlds 2026 Act doubled BE (6,000 at 3/14/21, 22,500 BE free-track total with 6 × 750 repeatables); 7 Oct 2026 – 5 Jan 2027 (deactivates 6 Jan 2027).',
  },
];

export interface LolBattlePassInput {
  actType: LolBattlePassActType;
  milestoneBxp: number;
  currentMilestone: number;
  bxpProgress: number;
  avgBxpPerGame: number;
  gamesPerDay: number;
  daysRemaining: number;
}

export interface LolBattlePassResult {
  actVariant: (typeof LOL_BATTLE_PASS_ACT_VARIANTS)[number];
  milestoneBxp: number;
  currentMilestone: number;
  missingLevels: number;
  totalPassBxp: number;
  bxpToFinish: number;
  gamesNeeded: number;
  daysNeeded: number;
  fitsInAct: boolean;
  projectedDayOffset: number;
  buyMissingLevelsRp: number;
  passComparison: Array<{
    id: string;
    label: string;
    rpCost: number;
    note: string;
  }>;
}

export function calculateLolBattlePass(input: LolBattlePassInput): LolBattlePassResult {
  const actVariant =
    LOL_BATTLE_PASS_ACT_VARIANTS.find((v) => v.id === input.actType) ??
    LOL_BATTLE_PASS_ACT_VARIANTS[0];

  const milestoneBxp = Math.max(100, Math.min(5000, Math.round(Number(input.milestoneBxp) || 500)));
  const currentMilestone = Math.max(0, Math.min(48, Math.round(Number(input.currentMilestone) || 0)));
  const bxpProgress = Math.max(0, Math.min(milestoneBxp - 1, Math.round(Number(input.bxpProgress) || 0)));
  const avgBxpPerGame = Math.max(1, Math.min(10000, Number(input.avgBxpPerGame) || 800));
  const gamesPerDay = Math.max(0.1, Math.min(100, Number(input.gamesPerDay) || 2));
  const daysRemaining = Math.max(0, Math.min(365, Number(input.daysRemaining) || 0));

  const missingLevels = Math.max(0, LOL_BATTLE_PASS_PRICES.mainMilestones - currentMilestone);
  const totalPassBxp = LOL_BATTLE_PASS_PRICES.mainMilestones * milestoneBxp;
  const rawBxpToFinish = missingLevels * milestoneBxp - (missingLevels > 0 ? bxpProgress : 0);
  const bxpToFinish = Math.max(0, rawBxpToFinish);

  const gamesNeeded = bxpToFinish === 0 ? 0 : Math.ceil(bxpToFinish / avgBxpPerGame);
  const daysNeeded = gamesNeeded === 0 ? 0 : Number((gamesNeeded / gamesPerDay).toFixed(1));
  const fitsInAct = daysNeeded <= daysRemaining;
  const projectedDayOffset = Math.ceil(daysNeeded);
  const buyMissingLevelsRp = missingLevels * LOL_BATTLE_PASS_PRICES.singleLevelRp;

  return {
    actVariant,
    milestoneBxp,
    currentMilestone,
    missingLevels,
    totalPassBxp,
    bxpToFinish,
    gamesNeeded,
    daysNeeded,
    fitsInAct,
    projectedDayOffset,
    buyMissingLevelsRp,
    passComparison: [
      {
        id: 'base',
        label: 'Base Battle Pass (1,650 RP)',
        rpCost: LOL_BATTLE_PASS_PRICES.basePassRp,
        note: 'Full paid track unlocked via gameplay (no level skips).',
      },
      {
        id: 'bundle',
        label: 'Pass Bundle (2,650 RP)',
        rpCost: LOL_BATTLE_PASS_PRICES.bundleRp,
        note: 'Per-Act mid-tier bundle reference (+1,000 RP over base pass).',
      },
      {
        id: 'premium',
        label: 'Premium Bundle (3,650 RP)',
        rpCost: LOL_BATTLE_PASS_PRICES.premiumBundleRp,
        note: 'Includes +10 pass levels (950 RP value at 95 RP/lvl) + 25 Mythic Essence.',
      },
      {
        id: 'buy_missing',
        label: `Buy Remaining ${missingLevels} Levels @ 95 RP/lvl`,
        rpCost: buyMissingLevelsRp,
        note:
          buyMissingLevelsRp > LOL_BATTLE_PASS_PRICES.basePassRp
            ? `Costs more than the 1,650 RP pass itself (${buyMissingLevelsRp.toLocaleString()} RP).`
            : 'Lower RP than base pass only when nearly finished.',
      },
    ],
  };
}

// ============================================================================
// §15 Hextech Chest Loot Simulator (Riot Support FAQ, 6 Mar 2026)
// ============================================================================

export type LolHextechDropType =
  | 'skin_shard'
  | 'champion_shard'
  | 'ward_skin_oe'
  | 'emote_perm'
  | 'icon_oe';

export interface LolHextechDropOddsRow {
  id: LolHextechDropType;
  label: string;
  probability: number;
  bonusOe: number;
  note: string;
}

export const LOL_HEXTECH_CONTENT_ODDS: ReadonlyArray<LolHextechDropOddsRow> = [
  {
    id: 'skin_shard',
    label: 'Skin Shard',
    probability: 0.5,
    bonusOe: 0,
    note: '50% drop rate',
  },
  {
    id: 'champion_shard',
    label: 'Champion Shard (≥ 2,400 BE)',
    probability: 0.25,
    bonusOe: 0,
    note: '25% drop rate (only champions worth ≥ 2,400 BE)',
  },
  {
    id: 'ward_skin_oe',
    label: 'Ward Skin Shard + 150 Bonus OE',
    probability: 0.115,
    bonusOe: 150,
    note: '11.5% drop rate (+150 Orange Essence)',
  },
  {
    id: 'emote_perm',
    label: 'Emote (Permanent)',
    probability: 0.1,
    bonusOe: 0,
    note: '10% drop rate',
  },
  {
    id: 'icon_oe',
    label: 'Summoner Icon (Permanent) + 150 Bonus OE',
    probability: 0.035,
    bonusOe: 150,
    note: '3.5% drop rate (+150 Orange Essence)',
  },
];

export const LOL_HEXTECH_BONUS_ODDS = {
  extraChestAndKeyProb: 0.1, // 10% (opened recursively!)
  tenMythicEssenceProb: 0.036, // 3.6%
  hextechExclusiveDenominator: 2500, // 1 in 2,500
} as const;

export const LOL_HEXTECH_PRICING = {
  chestOnlyRp: 125,
  chestPlusKeyRp: 195,
  elevenPackRp: 1950,
  elevenPackQty: 11,
  freeBattlePassChests: 8,
  freeHonorChests: 2,
  freeTotalPerAct: 10,
} as const;

export interface LolHextechSimResult {
  requestedChests: number;
  totalChestsOpened: number; // requested + bonus chests opened
  bonusChestsTriggered: number;
  counts: Record<LolHextechDropType, number>;
  bonusOrangeEssence: number;
  mythicEssence: number;
  hextechExclusiveRolls: number;
  singlePurchaseRpCost: number;
  elevenPackEquivalentNote: string;
}

export function simulateHextechChests(
  requestedChestsInput: number,
  rng: () => number = Math.random
): LolHextechSimResult {
  const requestedChests = Math.max(1, Math.min(1000, Math.round(Number(requestedChestsInput) || 1)));

  const counts: Record<LolHextechDropType, number> = {
    skin_shard: 0,
    champion_shard: 0,
    ward_skin_oe: 0,
    emote_perm: 0,
    icon_oe: 0,
  };

  let queue = requestedChests;
  let totalChestsOpened = 0;
  let bonusChestsTriggered = 0;
  let bonusOrangeEssence = 0;
  let mythicEssence = 0;
  let hextechExclusiveRolls = 0;

  // Bad-luck protection tracking:
  // 1) At least 1 skin shard in 3 chests (if 2 consecutive non-skin-shard chests, 3rd is guaranteed skin shard)
  let consecutiveWithoutSkinShard = 0;
  // 2) Mythic Essence pity max 50 chests (if 49 chests without ME, 50th guarantees 10 ME)
  let chestsSinceMythicEssence = 0;

  while (queue > 0 && totalChestsOpened < 50_000) {
    queue -= 1;
    totalChestsOpened += 1;

    // 1) Main content table with bad-luck protection
    if (consecutiveWithoutSkinShard >= 2) {
      counts.skin_shard += 1;
      consecutiveWithoutSkinShard = 0;
    } else {
      const roll = rng();
      if (roll < 0.5) {
        counts.skin_shard += 1;
        consecutiveWithoutSkinShard = 0;
      } else {
        consecutiveWithoutSkinShard += 1;
        if (roll < 0.75) {
          counts.champion_shard += 1;
        } else if (roll < 0.865) {
          counts.ward_skin_oe += 1;
          bonusOrangeEssence += 150;
        } else if (roll < 0.965) {
          counts.emote_perm += 1;
        } else {
          counts.icon_oe += 1;
          bonusOrangeEssence += 150;
        }
      }
    }

    // 2) Bonus extra chest + key (10%, added & opened recursively!)
    if (rng() < LOL_HEXTECH_BONUS_ODDS.extraChestAndKeyProb) {
      bonusChestsTriggered += 1;
      queue += 1;
    }

    // 3) Bonus 10 Mythic Essence with pity protection (max 50 chests)
    let gotMythic = false;
    if (chestsSinceMythicEssence >= 49) {
      gotMythic = true;
    } else if (rng() < LOL_HEXTECH_BONUS_ODDS.tenMythicEssenceProb) {
      gotMythic = true;
    }

    if (gotMythic) {
      mythicEssence += 10;
      chestsSinceMythicEssence = 0;
    } else {
      chestsSinceMythicEssence += 1;
    }

    // 4) Hextech-exclusive 1 in 2,500 rarity roll
    if (rng() < 1 / LOL_HEXTECH_BONUS_ODDS.hextechExclusiveDenominator) {
      hextechExclusiveRolls += 1;
    }
  }

  const singlePurchaseRpCost = requestedChests * LOL_HEXTECH_PRICING.chestPlusKeyRp;
  const packsNeeded = Math.floor(requestedChests / 11);
  const remainderSingle = requestedChests % 11;
  const mixedPackCost =
    packsNeeded * LOL_HEXTECH_PRICING.elevenPackRp +
    remainderSingle * LOL_HEXTECH_PRICING.chestPlusKeyRp;

  let elevenPackEquivalentNote = `11-pack costs 1,950 RP (same RP as 10 single chest+key purchases at 195 RP each).`;
  if (requestedChests === 10) {
    elevenPackEquivalentNote = `10 chests + keys singly = 1,950 RP — the exact same price as the 11-pack (1,950 RP for 11 chests + keys)!`;
  } else if (requestedChests > 10) {
    elevenPackEquivalentNote = `${requestedChests} singly = ${singlePurchaseRpCost.toLocaleString()} RP vs 11-pack bundle pricing (${Math.ceil(requestedChests / 11) * 1950} RP for ${Math.ceil(requestedChests / 11) * 11} chests, or ${mixedPackCost.toLocaleString()} RP mixed).`;
  }

  return {
    requestedChests,
    totalChestsOpened,
    bonusChestsTriggered,
    counts,
    bonusOrangeEssence,
    mythicEssence,
    hextechExclusiveRolls,
    singlePurchaseRpCost,
    elevenPackEquivalentNote,
  };
}

export function getHextechExpectedValues(requestedChestsInput: number) {
  const n = Math.max(1, Math.min(1000, Math.round(Number(requestedChestsInput) || 1)));
  // Recursive bonus chests: each opened chest has 10% chance to grant extra chest + key, which cascades.
  // Geometric series: 1 / (1 - 0.10) = 10 / 9 ≈ 1.1111 recursion multiplier.
  const recursionMultiplier = 1 / (1 - LOL_HEXTECH_BONUS_ODDS.extraChestAndKeyProb);
  const expectedTotalChests = Number((n * recursionMultiplier).toFixed(2));
  const expectedBonusChests = Number((n * (recursionMultiplier - 1)).toFixed(2));

  return {
    n,
    recursionMultiplier,
    expectedTotalChests,
    expectedBonusChests,
    perContent: LOL_HEXTECH_CONTENT_ODDS.map((row) => ({
      ...row,
      expectedCount: Number((n * recursionMultiplier * row.probability).toFixed(2)),
    })),
    expectedDirectBonusChests: expectedBonusChests,
    probAtLeastOneBonusChestPct: Number(
      ((1 - Math.pow(1 - LOL_HEXTECH_BONUS_ODDS.extraChestAndKeyProb, n)) * 100).toFixed(1)
    ),
    expectedMythicEssenceDirect: Number(
      (n * recursionMultiplier * LOL_HEXTECH_BONUS_ODDS.tenMythicEssenceProb * 10).toFixed(2)
    ),
    expectedBonusOeDirect: Number(
      (n * recursionMultiplier * (0.115 + 0.035) * 150).toFixed(1)
    ),
  };
}
