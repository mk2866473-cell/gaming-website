/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §8 Champion BE Prices & Shard Economy (Patch 25.05+, 2025–2026),
 * §10 Battle Pass Per-Act Reference, and §15 Hextech Chest Odds & Store Prices.
 *
 * Strict data integrity rules:
 * - No total champion roster count stated anywhere (Dec 2026 roster total is unverified).
 * - Vel'Koz & Jhin joke BE prices are NEVER hardcoded (priced at 2,400 BE tier default with footnote).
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

export const LOL_BE_TIERS: ReadonlyArray<LolBeTierDef> = [
  {
    id: 'beginner',
    label: 'Beginner Tier (225 BE)',
    bePrice: 225,
    rpPrice: 260,
    fixedChampionCount: 17,
    disenchantBe: 90,
    upgradeBe: 135,
    note: '17 champions · Disenchant 90 BE (40%) · Upgrade 135 BE (60%)',
  },
  {
    id: 'early',
    label: 'Early Tier (675 BE)',
    bePrice: 675,
    rpPrice: 585,
    fixedChampionCount: 62,
    disenchantBe: 270,
    upgradeBe: 405,
    note: '62 champions · Disenchant 270 BE (40%) · Upgrade 405 BE (60%)',
  },
  {
    id: 'mid',
    label: 'Mid Tier (1,575 BE)',
    bePrice: 1575,
    rpPrice: 790,
    fixedChampionCount: 16,
    disenchantBe: 630,
    upgradeBe: 945,
    note: '16 champions · Disenchant 630 BE (40%) · Upgrade 945 BE (60%)',
  },
  {
    id: 'majority',
    label: 'Majority Tier (2,400 BE)',
    bePrice: 2400,
    rpPrice: 880,
    fixedChampionCount: 70,
    disenchantBe: 960,
    upgradeBe: 1440,
    note: '70 champions · Disenchant 960 BE (40%) · Upgrade 1,440 BE (60%)',
  },
  {
    id: 'new_release',
    label: 'New Release Tier (3,150 BE)',
    bePrice: 3150,
    rpPrice: 975,
    fixedChampionCount: null,
    disenchantBe: 1260,
    upgradeBe: 1890,
    note: 'New releases stay 3,150 BE for first 2 seasons, then drop into 225–2,400 tiers',
  },
];

export const LOL_BE_FIXED_ROSTER_COST = 238875; // 17*225 + 62*675 + 16*1575 + 70*2400
export const LOL_BE_RANKED_20_FROM_ZERO = 5850; // 17*225 + 3*675

export const LOL_BE_NOTES = {
  rpExceptions:
    '260 RP Exceptions: Ryze, Singed, Kayle, and Twisted Fate cost 2,400 BE but only 260 RP.',
  jokePriceFootnote:
    'Vel’Koz & Jhin Footnote: Vel’Koz and Jhin are priced here at their 2,400 BE tier default; their special in-game joke BE prices vary by source and are not hardcoded.',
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
}): LolBePlanResult {
  const newReleaseAvail = Math.max(0, Math.min(50, Math.round(params.newReleaseAvailableCount) || 0));
  const currentBeBalance = Math.max(0, Math.round(Number(params.currentBeBalance) || 0));

  const rows: LolBeTierBreakdownRow[] = LOL_BE_TIERS.map((tier) => {
    const maxInTier = tier.fixedChampionCount ?? newReleaseAvail;
    const targetCount = Math.max(0, Math.min(maxInTier, Math.round(params.targetPerTier[tier.id] || 0)));
    const ownedCount = Math.max(0, Math.min(targetCount, Math.round(params.ownedPerTier[tier.id] || 0)));
    const stillNeeded = Math.max(0, targetCount - ownedCount);
    const shardsOwned = Math.max(0, Math.round(params.shardsPerTier[tier.id] || 0));

    const upgradedWithShards = Math.min(stillNeeded, shardsOwned);
    const boughtFullPrice = stillNeeded - upgradedWithShards;
    const surplusShards = Math.max(0, shardsOwned - upgradedWithShards);

    const fullStoreBeCost = stillNeeded * tier.bePrice;
    const optimizedSpendBe =
      upgradedWithShards * tier.upgradeBe + boughtFullPrice * tier.bePrice;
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
  const shardSavingsBe = totalFullStoreCostBe - netBeRequiredAfterShards;
  const remainingBeGap = Math.max(0, netBeRequiredAfterShards - currentBeBalance);
  const surplusBalanceAfterPlan = Math.max(
    0,
    currentBeBalance + totalSurplusDisenchantBe - totalOptimizedSpendBe
  );

  // Cheapest path to 20-champion ranked minimum (cheapest tiers first from owned)
  const ownedCappedByTier: Record<LolBeTierId, number> = {
    beginner: Math.max(0, Math.min(17, Math.round(params.ownedPerTier.beginner || 0))),
    early: Math.max(0, Math.min(62, Math.round(params.ownedPerTier.early || 0))),
    mid: Math.max(0, Math.min(16, Math.round(params.ownedPerTier.mid || 0))),
    majority: Math.max(0, Math.min(70, Math.round(params.ownedPerTier.majority || 0))),
    new_release: Math.max(
      0,
      Math.min(newReleaseAvail, Math.round(params.ownedPerTier.new_release || 0))
    ),
  };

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
  freeTrackBeWithRepeatables: number;
  paidTrackOePerRepeatable: number;
  scheduleNote: string;
}> = [
  {
    id: 'standard',
    label: 'Standard Act (Per-Act Reference)',
    freeTrackBeMain: 9000, // 3,000 BE at milestones 3, 14, 21
    bePerRepeatable: 750,
    freeTrackBeWithRepeatables: 9000 + 8 * 750, // 15,000 BE max
    paidTrackOePerRepeatable: 25,
    scheduleNote: 'Season 3 Acts: 500 BXP/milestone (Pandemonium Act I was 400 BXP); Season 3 Act 1: 29 Jul – 5 Oct 2026.',
  },
  {
    id: 'worlds_2026',
    label: 'Worlds 2026 Act Variant (Season 3 Act 2)',
    freeTrackBeMain: 18000, // 6,000 BE at milestones 3, 14, 21
    bePerRepeatable: 750,
    freeTrackBeWithRepeatables: 20250,
    paidTrackOePerRepeatable: 25,
    scheduleNote: 'Worlds 2026 Act doubled BE (6,000 at 3/14/21, 20,250 BE free-track total); 7 Oct 2026 – 5 Jan 2027 (deactivates 6 Jan 2027).',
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

  while (queue > 0 && totalChestsOpened < 50_000) {
    queue -= 1;
    totalChestsOpened += 1;

    // 1) Main content table (sums to 1.00)
    const roll = rng();
    if (roll < 0.5) {
      counts.skin_shard += 1;
    } else if (roll < 0.75) {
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

    // 2) Bonus extra chest + key (10%, added & opened too)
    if (rng() < LOL_HEXTECH_BONUS_ODDS.extraChestAndKeyProb) {
      bonusChestsTriggered += 1;
      queue += 1;
    }

    // 3) Bonus 10 Mythic Essence (3.6%)
    if (rng() < LOL_HEXTECH_BONUS_ODDS.tenMythicEssenceProb) {
      mythicEssence += 10;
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
  return {
    n,
    perContent: LOL_HEXTECH_CONTENT_ODDS.map((row) => ({
      ...row,
      expectedCount: Number((n * row.probability).toFixed(2)),
    })),
    expectedDirectBonusChests: Number((n * LOL_HEXTECH_BONUS_ODDS.extraChestAndKeyProb).toFixed(2)),
    probAtLeastOneBonusChestPct: Number(
      ((1 - Math.pow(1 - LOL_HEXTECH_BONUS_ODDS.extraChestAndKeyProb, n)) * 100).toFixed(1)
    ),
    expectedMythicEssenceDirect: Number((n * LOL_HEXTECH_BONUS_ODDS.tenMythicEssenceProb * 10).toFixed(2)),
    expectedBonusOeDirect: Number((n * (0.115 + 0.035) * 150).toFixed(1)),
  };
}
