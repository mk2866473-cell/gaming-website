/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ValorantCurrency,
  ValorantVpToCurrencyResult,
  solveValorantVpToCurrency,
} from './valorantVpData';

// ---------------------------------------------------------------------------
// §11 Battle Pass XP Rules (audit entry 8)
// ---------------------------------------------------------------------------

export const VALORANT_BP_CONSTANTS = {
  totalTiers: 55, // 10 chapters * 5 tiers + 5 Epilogue tiers
  standardMaxTier: 50,
  tierXpSlope: 750,
  tierXpIntercept: 500,
  cumulativeToTier30: 362500,
  cumulativeToTier50: 980000,
  epilogueTierXp: 36500,
  fullPassTotalXp: 1162500,
  premiumPassCostVp: 1000,
  premiumMatchXpMultiplier: 1.03, // +3% match XP after purchase (not retroactive)
  defaultTierBuyCostVp: 300, // SINGLE-SOURCE — editable input only, labelled "single-source — check the in-game price"
  xpPerRoundPlayed: 100,
  xpPerRoundWon: 200,
  dailyCheckpointsPerDay: 4,
  xpPerDailyCheckpoint: 1000,
  dailyCheckpointTotalXp: 4000,
  // Secondary-source estimates (NOT official Riot formulas; Swiftplay excluded as unverified)
  secondaryEstimateSpikeRushXp: 1000,
  secondaryEstimateDeathmatchXp: 900,
} as const;

export const VALORANT_BP_TIER_REFERENCE_ROWS: ReadonlyArray<{
  tierLabel: string;
  tierXp: number;
  cumulativeXp: number;
  note: string;
}> = [
  { tierLabel: 'Tier 1', tierXp: 0, cumulativeXp: 0, note: 'Auto-complete upon start' },
  { tierLabel: 'Tier 2', tierXp: 2000, cumulativeXp: 2000, note: '750 × 2 + 500' },
  { tierLabel: 'Tier 10', tierXp: 8000, cumulativeXp: 45000, note: '750 × 10 + 500 (Chapter 2 end)' },
  { tierLabel: 'Tier 25', tierXp: 19250, cumulativeXp: 255000, note: '750 × 25 + 500 (Chapter 5 end)' },
  { tierLabel: 'Tier 30', tierXp: 23000, cumulativeXp: 362500, note: 'Chapter 6 end' },
  { tierLabel: 'Tier 50', tierXp: 38000, cumulativeXp: 980000, note: '750 × 50 + 500 (Main Pass complete)' },
  { tierLabel: 'Epilogue (51–55)', tierXp: 36500, cumulativeXp: 1162500, note: '36,500 XP each × 5 tiers' },
];

export const VALORANT_BP_MATCH_XP_EXAMPLES: ReadonlyArray<{
  label: string;
  roundsPlayed: number;
  roundsWon: number;
  baseXp: number;
  premiumXp: number;
}> = [
  { label: '13–0 Win', roundsPlayed: 13, roundsWon: 13, baseXp: 3900, premiumXp: 4017 },
  { label: '13–7 Win', roundsPlayed: 20, roundsWon: 13, baseXp: 4600, premiumXp: 4738 },
  { label: '13–11 Win', roundsPlayed: 24, roundsWon: 13, baseXp: 5000, premiumXp: 5150 },
  { label: '8–13 Loss', roundsPlayed: 21, roundsWon: 8, baseXp: 3700, premiumXp: 3811 },
];

export function getBattlePassTierXp(tier: number): number {
  const t = Math.floor(tier);
  if (t <= 1) return 0;
  if (t <= 50) {
    return VALORANT_BP_CONSTANTS.tierXpSlope * t + VALORANT_BP_CONSTANTS.tierXpIntercept;
  }
  if (t <= 55) {
    return VALORANT_BP_CONSTANTS.epilogueTierXp;
  }
  return 0;
}

export function getBattlePassCumulativeXp(tier: number): number {
  const clamped = Math.max(1, Math.min(55, Math.floor(tier)));
  let total = 0;
  for (let n = 2; n <= clamped; n++) {
    total += getBattlePassTierXp(n);
  }
  return total;
}

export interface BattlePassPlanInput {
  currentTier: number; // 1..55
  xpTowardNextTier: number; // >= 0
  targetTier: number; // 2..55
  matchesPerDay: number;
  roundsPlayed: number;
  roundsWon: number;
  weeklyMissionXp: number; // user input, default 0
  daysRemainingInAct: number;
  premiumOwned: boolean;
  tierBuyCostVp: number; // editable input defaulting to 300
}

export interface BattlePassPlanResult {
  currentTier: number;
  targetTier: number;
  currentCumulativeXp: number;
  targetCumulativeXp: number;
  xpTowardNextClamped: number;
  nextTierTotalXp: number;
  xpRemaining: number;
  baseMatchXp: number;
  effectiveMatchXp: number;
  dailyMatchXp: number;
  dailyCheckpointsXp: number;
  dailyWeeklyXp: number;
  totalDailyXp: number;
  daysNeeded: number | null;
  finishesBeforeActEnd: boolean;
  daysMargin: number | null;
  requiredMatchesPerDay: number | null;
  extraMatchesPerDay: number | null;
  missingBuyableTiers: number; // non-Epilogue tiers (<= 50)
  buyMissingTiersVp: number;
  premiumPassCostVp: number;
}

export function calculateBattlePassPlan(
  input: BattlePassPlanInput
): BattlePassPlanResult {
  const currentTier = Math.max(1, Math.min(55, Math.floor(input.currentTier)));
  const targetTier = Math.max(currentTier, Math.min(55, Math.floor(input.targetTier)));

  const nextTierTotalXp = currentTier < 55 ? getBattlePassTierXp(currentTier + 1) : 0;
  const xpTowardNextClamped =
    currentTier >= 55
      ? 0
      : Math.max(0, Math.min(Math.max(0, nextTierTotalXp - 1), Math.floor(input.xpTowardNextTier)));

  const currentCumulativeXp = getBattlePassCumulativeXp(currentTier);
  const targetCumulativeXp = getBattlePassCumulativeXp(targetTier);

  const xpRemaining = Math.max(
    0,
    targetCumulativeXp - currentCumulativeXp - xpTowardNextClamped
  );

  const roundsWon = Math.max(0, Math.min(25, Math.floor(input.roundsWon)));
  const roundsPlayed = Math.max(roundsWon, Math.min(50, Math.floor(input.roundsPlayed)));
  const baseMatchXp =
    roundsPlayed * VALORANT_BP_CONSTANTS.xpPerRoundPlayed +
    roundsWon * VALORANT_BP_CONSTANTS.xpPerRoundWon;
  const effectiveMatchXp = input.premiumOwned
    ? Math.round(baseMatchXp * VALORANT_BP_CONSTANTS.premiumMatchXpMultiplier)
    : baseMatchXp;

  const matchesPerDay = Math.max(0, Number(input.matchesPerDay) || 0);
  const weeklyMissionXp = Math.max(0, Number(input.weeklyMissionXp) || 0);
  const daysRemainingInAct = Math.max(1, Math.floor(input.daysRemainingInAct || 1));

  const dailyMatchXp = matchesPerDay * effectiveMatchXp;
  const dailyCheckpointsXp = VALORANT_BP_CONSTANTS.dailyCheckpointTotalXp;
  const dailyWeeklyXp = weeklyMissionXp / 7;
  const totalDailyXp = dailyMatchXp + dailyCheckpointsXp + dailyWeeklyXp;

  const daysNeeded =
    xpRemaining === 0
      ? 0
      : totalDailyXp > 0
        ? Math.ceil(xpRemaining / totalDailyXp)
        : null;

  const finishesBeforeActEnd =
    xpRemaining === 0 || (daysNeeded !== null && daysNeeded <= daysRemainingInAct);
  const daysMargin =
    daysNeeded === null ? null : daysRemainingInAct - daysNeeded;

  let requiredMatchesPerDay: number | null = 0;
  let extraMatchesPerDay: number | null = 0;
  if (xpRemaining > 0) {
    const reqDailyXp = xpRemaining / daysRemainingInAct;
    const reqFromMatches = Math.max(0, reqDailyXp - dailyCheckpointsXp - dailyWeeklyXp);
    if (effectiveMatchXp > 0) {
      requiredMatchesPerDay = reqFromMatches / effectiveMatchXp;
      extraMatchesPerDay = Math.max(0, requiredMatchesPerDay - matchesPerDay);
    } else {
      requiredMatchesPerDay = reqFromMatches === 0 ? 0 : null;
      extraMatchesPerDay = reqFromMatches === 0 ? 0 : null;
    }
  }

  // Non-Epilogue tiers only (Tiers 2..50 can be bought; Epilogue 51..55 cannot)
  const cappedCurrentStandard = Math.min(VALORANT_BP_CONSTANTS.standardMaxTier, currentTier);
  const cappedTargetStandard = Math.min(VALORANT_BP_CONSTANTS.standardMaxTier, targetTier);
  const missingBuyableTiers = Math.max(0, cappedTargetStandard - cappedCurrentStandard);
  const safeTierPrice = Math.max(0, Math.round(Number(input.tierBuyCostVp) || 0));
  const buyMissingTiersVp = missingBuyableTiers * safeTierPrice;

  return {
    currentTier,
    targetTier,
    currentCumulativeXp,
    targetCumulativeXp,
    xpTowardNextClamped,
    nextTierTotalXp,
    xpRemaining,
    baseMatchXp,
    effectiveMatchXp,
    dailyMatchXp,
    dailyCheckpointsXp,
    dailyWeeklyXp,
    totalDailyXp,
    daysNeeded,
    finishesBeforeActEnd,
    daysMargin,
    requiredMatchesPerDay,
    extraMatchesPerDay,
    missingBuyableTiers,
    buyMissingTiersVp,
    premiumPassCostVp: VALORANT_BP_CONSTANTS.premiumPassCostVp,
  };
}

// ---------------------------------------------------------------------------
// §12 Radianite Points Rules (audit entry 3)
// ---------------------------------------------------------------------------

export interface RadianitePackDef {
  id: string;
  rpAmount: number;
  vpCost: number;
  vpPerRp: number;
  discountNote: string;
}

export const VALORANT_RADIANITE_PACKS: ReadonlyArray<RadianitePackDef> = [
  { id: 'rp_20', rpAmount: 20, vpCost: 1600, vpPerRp: 80, discountNote: 'Base rate (80 VP/RP)' },
  { id: 'rp_40', rpAmount: 40, vpCost: 2800, vpPerRp: 70, discountNote: '12.5% cheaper per RP' },
  { id: 'rp_80', rpAmount: 80, vpCost: 4800, vpPerRp: 60, discountNote: '25% cheaper per RP' },
];

export const VALORANT_RADIANITE_SPEND_COSTS = {
  upgradeLevelRp: 10,
  variantRp: 15, // Variants unlock only after full upgrade
  freeTrackRpPerAct: 60,
  premiumTrackAddedRpPerAct: 100, // Total 160 RP/Act with Battle Pass
  premiumTrackTotalRpPerAct: 160,
  eventPassRp: 20,
  basicTrainingRp: 40,
} as const;

export interface RadianitePackBreakdownItem {
  pack: RadianitePackDef;
  count: number;
  subtotalRp: number;
  subtotalVp: number;
}

export interface RadianitePackOptimizerResult {
  rpNeededToBuy: number;
  totalVpCost: number;
  totalRpReceived: number;
  leftoverRp: number;
  totalPacks: number;
  breakdown: RadianitePackBreakdownItem[];
  formulaSummary: string;
  usdConversion: ValorantVpToCurrencyResult | null;
}

/**
 * Exact §12 RP Pack Optimiser reaching >= neededRp:
 * Minimizes totalVpCost -> ties broken on least leftover RP -> fewest packs.
 */
export function solveRadianitePacks(
  rawNeededRp: number,
  currency: ValorantCurrency = 'usd'
): RadianitePackOptimizerResult {
  const rpNeeded = Math.max(0, Math.min(20000, Math.ceil(Number(rawNeededRp) || 0)));
  if (rpNeeded === 0) {
    return {
      rpNeededToBuy: 0,
      totalVpCost: 0,
      totalRpReceived: 0,
      leftoverRp: 0,
      totalPacks: 0,
      breakdown: VALORANT_RADIANITE_PACKS.map((pack) => ({
        pack,
        count: 0,
        subtotalRp: 0,
        subtotalVp: 0,
      })),
      formulaSummary: '0 RP packs needed (0 VP)',
      usdConversion: null,
    };
  }

  // Peel 80 RP packs (best rate 60 VP/RP) only above 400 RP to keep DP tiny while exact
  const largest = VALORANT_RADIANITE_PACKS[VALORANT_RADIANITE_PACKS.length - 1]; // 80 RP
  let prefixCount = 0;
  let remRp = rpNeeded;
  if (remRp > 400) {
    prefixCount = Math.floor((remRp - 240) / largest.rpAmount);
    remRp -= prefixCount * largest.rpAmount;
  }

  const dpLimit = remRp + largest.rpAmount;
  const INF = 1_000_000_000;

  const minVp = new Int32Array(dpLimit + 1).fill(INF);
  const minPacks = new Int32Array(dpLimit + 1).fill(INF);
  const chosenIdx = new Int8Array(dpLimit + 1).fill(-1);

  minVp[0] = 0;
  minPacks[0] = 0;

  for (let r = 1; r <= dpLimit; r++) {
    for (let i = 0; i < VALORANT_RADIANITE_PACKS.length; i++) {
      const p = VALORANT_RADIANITE_PACKS[i];
      if (p.rpAmount > r) continue;
      const prev = r - p.rpAmount;
      if (minVp[prev] === INF) continue;
      const candVp = minVp[prev] + p.vpCost;
      const candPacks = minPacks[prev] + 1;
      if (candVp < minVp[r] || (candVp === minVp[r] && candPacks < minPacks[r])) {
        minVp[r] = candVp;
        minPacks[r] = candPacks;
        chosenIdx[r] = i;
      }
    }
  }

  let bestRp = -1;
  let bestVp = INF;
  let bestPacks = INF;

  for (let r = remRp; r <= dpLimit; r++) {
    if (minVp[r] === INF) continue;
    const leftover = r - remRp;
    const bestLeftover = bestRp === -1 ? INF : bestRp - remRp;
    if (
      minVp[r] < bestVp ||
      (minVp[r] === bestVp && leftover < bestLeftover) ||
      (minVp[r] === bestVp && leftover === bestLeftover && minPacks[r] < bestPacks)
    ) {
      bestRp = r;
      bestVp = minVp[r];
      bestPacks = minPacks[r];
    }
  }

  const counts = new Array(VALORANT_RADIANITE_PACKS.length).fill(0);
  counts[VALORANT_RADIANITE_PACKS.length - 1] += prefixCount;
  let cursor = bestRp;
  while (cursor > 0) {
    const idx = chosenIdx[cursor];
    if (idx < 0) break;
    counts[idx] += 1;
    cursor -= VALORANT_RADIANITE_PACKS[idx].rpAmount;
  }

  const breakdown: RadianitePackBreakdownItem[] = VALORANT_RADIANITE_PACKS.map((pack, i) => ({
    pack,
    count: counts[i],
    subtotalRp: counts[i] * pack.rpAmount,
    subtotalVp: counts[i] * pack.vpCost,
  }));

  const totalVpCost = prefixCount * largest.vpCost + bestVp;
  const totalRpReceived = prefixCount * largest.rpAmount + bestRp;
  const totalPacks = prefixCount + bestPacks;
  const leftoverRp = totalRpReceived - rpNeeded;

  const activeParts = breakdown
    .filter((b) => b.count > 0)
    .reverse()
    .map((b) => `${b.count} × ${b.pack.rpAmount} RP`);

  const usdConversion =
    totalVpCost > 0 ? solveValorantVpToCurrency(totalVpCost, currency) : null;

  return {
    rpNeededToBuy: rpNeeded,
    totalVpCost,
    totalRpReceived,
    leftoverRp,
    totalPacks,
    breakdown,
    formulaSummary: activeParts.join(' + '),
    usdConversion,
  };
}

export interface RadianitePlanInput {
  upgradeLevelsWanted: number;
  variantsWanted: number;
  currentRpBalance: number;
  freeTrackActs: number; // 60 RP each
  premiumTrackActs: number; // 160 RP each (60 free + 100 premium)
  eventPasses: number; // 20 RP each
  includeBasicTraining: boolean; // 40 RP
  currency: ValorantCurrency;
}

export interface RadianitePlanResult {
  grossRpRequired: number;
  levelsRp: number;
  variantsRp: number;
  currentRpBalance: number;
  expectedFreeOrPassRp: number;
  remainingBalanceIfSurplus: number;
  optimizer: RadianitePackOptimizerResult;
}

export function calculateRadianitePlan(
  input: RadianitePlanInput
): RadianitePlanResult {
  const levels = Math.max(0, Math.min(200, Math.floor(input.upgradeLevelsWanted || 0)));
  const variants = Math.max(0, Math.min(200, Math.floor(input.variantsWanted || 0)));
  const balance = Math.max(0, Math.min(10000, Math.floor(input.currentRpBalance || 0)));
  const freeActs = Math.max(0, Math.min(20, Math.floor(input.freeTrackActs || 0)));
  const premActs = Math.max(0, Math.min(20, Math.floor(input.premiumTrackActs || 0)));
  const eventPasses = Math.max(0, Math.min(20, Math.floor(input.eventPasses || 0)));

  const levelsRp = levels * VALORANT_RADIANITE_SPEND_COSTS.upgradeLevelRp;
  const variantsRp = variants * VALORANT_RADIANITE_SPEND_COSTS.variantRp;
  const grossRpRequired = levelsRp + variantsRp;

  const expectedFreeOrPassRp =
    freeActs * VALORANT_RADIANITE_SPEND_COSTS.freeTrackRpPerAct +
    premActs * VALORANT_RADIANITE_SPEND_COSTS.premiumTrackTotalRpPerAct +
    eventPasses * VALORANT_RADIANITE_SPEND_COSTS.eventPassRp +
    (input.includeBasicTraining ? VALORANT_RADIANITE_SPEND_COSTS.basicTrainingRp : 0);

  const rawNet = grossRpRequired - balance - expectedFreeOrPassRp;
  const rpToBuy = Math.max(0, rawNet);
  const remainingBalanceIfSurplus = rawNet < 0 ? Math.abs(rawNet) : 0;

  return {
    grossRpRequired,
    levelsRp,
    variantsRp,
    currentRpBalance: balance,
    expectedFreeOrPassRp,
    remainingBalanceIfSurplus,
    optimizer: solveRadianitePacks(rpToBuy, input.currency),
  };
}
