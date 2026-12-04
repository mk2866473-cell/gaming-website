/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §5 Free Fire & Free Fire MAX Evo Gun Token & Upgrade Cost Data
 *
 * Ladder verified across 6+ independent sources:
 * - L1→2: 30 tokens (cum. 30)
 * - L2→3: 60 tokens (cum. 90)
 * - L3→4: 120 tokens (cum. 210)
 * - L4→5: 240 tokens (cum. 450)
 * - L5→6: 400 tokens (cum. 850)
 * - L6→7: 600 tokens (cum. 1,450)
 * - L7→8 (newer guns only): 700 tokens (cum. 2,150)
 *
 * Universal Evo tokens ≈10💎 each (BitTopup price list — editable default, NOT fixed).
 */

export interface FreeFireEvoStep {
  fromLevel: number;
  toLevel: number;
  label: string;
  tokensRequired: number;
  cumulativeFromL1: number;
  note: string;
}

export const FREE_FIRE_EVO_TOKEN_LADDER: ReadonlyArray<FreeFireEvoStep> = [
  {
    fromLevel: 1,
    toLevel: 2,
    label: 'L1 → L2',
    tokensRequired: 30,
    cumulativeFromL1: 30,
    note: 'Standard Evo track',
  },
  {
    fromLevel: 2,
    toLevel: 3,
    label: 'L2 → L3',
    tokensRequired: 60,
    cumulativeFromL1: 90,
    note: 'Standard Evo track',
  },
  {
    fromLevel: 3,
    toLevel: 4,
    label: 'L3 → L4',
    tokensRequired: 120,
    cumulativeFromL1: 210,
    note: 'Standard Evo track',
  },
  {
    fromLevel: 4,
    toLevel: 5,
    label: 'L4 → L5',
    tokensRequired: 240,
    cumulativeFromL1: 450,
    note: 'Standard Evo track',
  },
  {
    fromLevel: 5,
    toLevel: 6,
    label: 'L5 → L6',
    tokensRequired: 400,
    cumulativeFromL1: 850,
    note: 'Standard Evo track',
  },
  {
    fromLevel: 6,
    toLevel: 7,
    label: 'L6 → L7',
    tokensRequired: 600,
    cumulativeFromL1: 1450,
    note: 'Classic L7 Max Cap',
  },
  {
    fromLevel: 7,
    toLevel: 8,
    label: 'L7 → L8',
    tokensRequired: 700,
    cumulativeFromL1: 2150,
    note: 'Newer Evo guns only',
  },
];

export const FREE_FIRE_EVO_CUMULATIVE_BY_LEVEL: Record<number, number> = {
  1: 0,
  2: 30,
  3: 90,
  4: 210,
  5: 450,
  6: 850,
  7: 1450,
  8: 2150,
};

export const FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN = 10;

/**
 * Baseline L1 → L7 token diamond cost at the editable 10💎/token default (1,450 × 10 = 14,500💎).
 * Feeds the Diamond Economy calculators in Prompt 4.
 */
export const FREE_FIRE_EVO_L1_TO_L7_TOKENS = 1450;
export const FREE_FIRE_EVO_L1_TO_L7_DEFAULT_DIAMONDS =
  FREE_FIRE_EVO_L1_TO_L7_TOKENS * FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN;

export const FREE_FIRE_EVO_VERIFIED_NOTES = {
  ladderSourceNote:
    '§5 Token Ladder verified across 6+ independent Free Fire sources (L1→L7 = 1,450 tokens; L7→L8 newer guns only = +700 tokens → 2,150 total).',
  tokenTypeNote:
    'Per-gun token type: each Evo gun has its own token; for guns without a special token track (most Evo guns), use Universal Evo tokens.',
  editableRateNote:
    'Universal Evo tokens ≈ 10💎 each (BitTopup price list — editable default, not a fixed in-game price).',
  sanityAnchorNote:
    'Sanity anchor: ~16,000💎 for a full MP40 "Predatory Cobra" max (L7) from L1 (token cost only, excluding Evo Vault spin unlock cost).',
} as const;

export interface FreeFireEvoUpgradeInput {
  currentLevel: number;
  targetLevel: number;
  ownedTokens: number;
  diamondsPerToken?: number;
}

export interface FreeFireEvoLevelRow extends FreeFireEvoStep {
  status: 'already_unlocked' | 'selected_path' | 'beyond_target';
  grossPathTokens: number;
  coveredByOwnedTokens: number;
  netTokensNeeded: number;
  cumulativePathTokens: number;
  cumulativeNetTokensNeeded: number;
  grossStepDiamonds: number;
  netStepDiamonds: number;
  cumulativeNetDiamonds: number;
}

export interface FreeFireEvoUpgradeResult {
  currentLevel: number;
  targetLevel: number;
  ownedTokens: number;
  diamondsPerToken: number;
  cumulativeTokensAlreadySpent: number;
  cumulativeTokensAtTarget: number;
  grossPathTokensNeeded: number;
  netTokensStillNeeded: number;
  surplusOwnedTokens: number;
  grossPathDiamondCost: number;
  netDiamondCost: number;
  cumulativeTotalDiamondCostFromL1: number;
  includesLevel8: boolean;
  rows: FreeFireEvoLevelRow[];
}

export function calculateFreeFireEvoUpgrade(
  rawInput: FreeFireEvoUpgradeInput
): FreeFireEvoUpgradeResult {
  const currentLevel = Math.max(
    1,
    Math.min(8, Math.floor(Number(rawInput.currentLevel) || 1))
  );
  const targetLevel = Math.max(
    currentLevel,
    Math.min(8, Math.floor(Number(rawInput.targetLevel) || currentLevel))
  );
  const ownedTokens = Math.max(
    0,
    Math.floor(Number(rawInput.ownedTokens) || 0)
  );
  const parsedRate =
    rawInput.diamondsPerToken === undefined
      ? FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN
      : Number(rawInput.diamondsPerToken);
  const diamondsPerToken =
    Number.isFinite(parsedRate) && parsedRate >= 0
      ? Math.min(1000, Math.round(parsedRate * 100) / 100)
      : FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN;

  const cumulativeTokensAlreadySpent =
    FREE_FIRE_EVO_CUMULATIVE_BY_LEVEL[currentLevel] ?? 0;
  const cumulativeTokensAtTarget =
    FREE_FIRE_EVO_CUMULATIVE_BY_LEVEL[targetLevel] ?? 0;

  let remainingOwnedPool = ownedTokens;
  let runningPathTokens = 0;
  let runningNetTokens = 0;

  const rows: FreeFireEvoLevelRow[] = FREE_FIRE_EVO_TOKEN_LADDER.map((step) => {
    const isUnlocked = step.toLevel <= currentLevel;
    const isInPath = step.fromLevel >= currentLevel && step.toLevel <= targetLevel;
    const status: FreeFireEvoLevelRow['status'] = isUnlocked
      ? 'already_unlocked'
      : isInPath
      ? 'selected_path'
      : 'beyond_target';

    const grossPathTokens = isInPath ? step.tokensRequired : 0;
    const coveredByOwnedTokens = isInPath
      ? Math.min(grossPathTokens, remainingOwnedPool)
      : 0;
    if (isInPath) {
      remainingOwnedPool = Math.max(0, remainingOwnedPool - coveredByOwnedTokens);
    }

    const netTokensNeeded = Math.max(0, grossPathTokens - coveredByOwnedTokens);
    if (isInPath) {
      runningPathTokens += grossPathTokens;
      runningNetTokens += netTokensNeeded;
    }

    const grossStepDiamonds = Math.round(grossPathTokens * diamondsPerToken * 100) / 100;
    const netStepDiamonds = Math.round(netTokensNeeded * diamondsPerToken * 100) / 100;
    const cumulativeNetDiamonds =
      Math.round(runningNetTokens * diamondsPerToken * 100) / 100;

    return {
      ...step,
      status,
      grossPathTokens,
      coveredByOwnedTokens,
      netTokensNeeded,
      cumulativePathTokens: isInPath ? runningPathTokens : 0,
      cumulativeNetTokensNeeded: isInPath ? runningNetTokens : 0,
      grossStepDiamonds,
      netStepDiamonds,
      cumulativeNetDiamonds,
    };
  });

  const grossPathTokensNeeded = Math.max(
    0,
    cumulativeTokensAtTarget - cumulativeTokensAlreadySpent
  );
  const netTokensStillNeeded = Math.max(0, grossPathTokensNeeded - ownedTokens);
  const surplusOwnedTokens = Math.max(0, ownedTokens - grossPathTokensNeeded);

  const grossPathDiamondCost =
    Math.round(grossPathTokensNeeded * diamondsPerToken * 100) / 100;
  const netDiamondCost =
    Math.round(netTokensStillNeeded * diamondsPerToken * 100) / 100;
  const cumulativeTotalDiamondCostFromL1 =
    Math.round(cumulativeTokensAtTarget * diamondsPerToken * 100) / 100;

  return {
    currentLevel,
    targetLevel,
    ownedTokens,
    diamondsPerToken,
    cumulativeTokensAlreadySpent,
    cumulativeTokensAtTarget,
    grossPathTokensNeeded,
    netTokensStillNeeded,
    surplusOwnedTokens,
    grossPathDiamondCost,
    netDiamondCost,
    cumulativeTotalDiamondCostFromL1,
    includesLevel8: targetLevel === 8,
    rows,
  };
}
