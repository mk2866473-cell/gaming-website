/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// §5 — SEASON PASS STRUCTURE (EA FC 27)
// ============================================================================

export const SEASON_PASS_MAX_LEVEL = 30;
export const SEASON_PASS_SP_PER_LEVEL = 1000;
export const SEASON_PASS_TOTAL_SP = 30000;
export const SEASON_PASS_PREMIUM_FP = 1000;
export const SEASON_PASS_PREMIUM_COINS = 500000;
export const SEASON_PASS_BOOST_LVL_11 = { level: 11, sp: 2500 } as const;
export const SEASON_PASS_BOOST_LVL_25 = { level: 25, sp: 2500 } as const;

export interface SeasonPassInput {
  currentLevel: number; // 0..30 completed
  currentProgress: number; // 0..999 into current level
  targetLevel: number; // 1..30 (default 30)
  premiumOwned: boolean;
  boost11Unclaimed: boolean;
  boost25Unclaimed: boolean;
  spPerDay: number | null; // user-entered rate
  daysLeft: number | null; // optional user input
}

export interface SeasonPassResult {
  currentLevel: number;
  currentProgress: number;
  targetLevel: number;
  currentTotalSp: number;
  targetTotalSp: number;
  rawRemainingSp: number;
  boost11AppliedSp: number;
  boost25AppliedSp: number;
  boost11Eligible: boolean;
  boost25Eligible: boolean;
  totalBoostSubtractedSp: number;
  spToEarn: number;
  isComplete: boolean;
  daysNeeded: number | null;
  verdict: 'complete' | 'on-pace' | 'behind-pace' | 'no-pace';
  daysMargin: number | null;
  requiredSpPerDay: number | null;
}

export function calculateSeasonPassPlan(input: SeasonPassInput): SeasonPassResult {
  const currentLevel = Math.max(
    0,
    Math.min(SEASON_PASS_MAX_LEVEL, Math.floor(Number.isFinite(input.currentLevel) ? input.currentLevel : 0))
  );
  const currentProgress =
    currentLevel >= SEASON_PASS_MAX_LEVEL
      ? 0
      : Math.max(0, Math.min(999, Math.floor(Number.isFinite(input.currentProgress) ? input.currentProgress : 0)));
  const targetLevel = Math.max(
    0,
    Math.min(SEASON_PASS_MAX_LEVEL, Math.floor(Number.isFinite(input.targetLevel) ? input.targetLevel : SEASON_PASS_MAX_LEVEL))
  );

  const currentTotalSp = currentLevel * SEASON_PASS_SP_PER_LEVEL + currentProgress;
  const targetTotalSp = targetLevel * SEASON_PASS_SP_PER_LEVEL;
  const rawRemainingSp = Math.max(0, targetTotalSp - currentTotalSp);

  // Premium boosts at Level 11 and Level 25 only apply if the player has not passed them yet
  // (currentLevel <= boostLevel) and the target goes strictly beyond that level (targetLevel > boostLevel).
  const boost11Eligible =
    currentLevel <= SEASON_PASS_BOOST_LVL_11.level && targetLevel > SEASON_PASS_BOOST_LVL_11.level;
  const boost25Eligible =
    currentLevel <= SEASON_PASS_BOOST_LVL_25.level && targetLevel > SEASON_PASS_BOOST_LVL_25.level;

  // Chronological SP walk: you must first earn all SP up to each eligible unclaimed boost level
  // before that +2,500 SP payout activates and advances your total toward targetTotalSp.
  let positionSp = currentTotalSp;
  let spToEarn = 0;
  let boost11AppliedSp = 0;
  let boost25AppliedSp = 0;

  if (positionSp < targetTotalSp) {
    if (input.premiumOwned && input.boost11Unclaimed && boost11Eligible) {
      const trigger11Sp = SEASON_PASS_BOOST_LVL_11.level * SEASON_PASS_SP_PER_LEVEL;
      if (positionSp < trigger11Sp) {
        spToEarn += trigger11Sp - positionSp;
        positionSp = trigger11Sp;
      }
      boost11AppliedSp = Math.min(
        SEASON_PASS_BOOST_LVL_11.sp,
        Math.max(0, targetTotalSp - positionSp)
      );
      positionSp += SEASON_PASS_BOOST_LVL_11.sp;
    }

    if (
      positionSp < targetTotalSp &&
      input.premiumOwned &&
      input.boost25Unclaimed &&
      boost25Eligible
    ) {
      const trigger25Sp = SEASON_PASS_BOOST_LVL_25.level * SEASON_PASS_SP_PER_LEVEL;
      if (positionSp < trigger25Sp) {
        spToEarn += trigger25Sp - positionSp;
        positionSp = trigger25Sp;
      }
      boost25AppliedSp = Math.min(
        SEASON_PASS_BOOST_LVL_25.sp,
        Math.max(0, targetTotalSp - positionSp)
      );
      positionSp += SEASON_PASS_BOOST_LVL_25.sp;
    }

    if (positionSp < targetTotalSp) {
      spToEarn += targetTotalSp - positionSp;
    }
  }

  const totalBoostSubtractedSp = boost11AppliedSp + boost25AppliedSp;
  const isComplete = spToEarn === 0;

  const hasRate =
    input.spPerDay !== null && Number.isFinite(input.spPerDay) && input.spPerDay > 0;
  const hasDaysLeft =
    input.daysLeft !== null && Number.isFinite(input.daysLeft) && input.daysLeft > 0;

  const daysNeeded = isComplete
    ? 0
    : hasRate
    ? Math.ceil(spToEarn / input.spPerDay!)
    : null;

  const requiredSpPerDay = isComplete
    ? 0
    : hasDaysLeft
    ? Math.ceil(spToEarn / input.daysLeft!)
    : null;

  let verdict: SeasonPassResult['verdict'] = 'no-pace';
  let daysMargin: number | null = null;

  if (isComplete) {
    verdict = 'complete';
    if (hasDaysLeft) {
      daysMargin = Math.floor(input.daysLeft!);
    }
  } else if (daysNeeded !== null && hasDaysLeft) {
    const safeDaysLeft = Math.floor(input.daysLeft!);
    daysMargin = safeDaysLeft - daysNeeded;
    verdict = daysNeeded <= safeDaysLeft ? 'on-pace' : 'behind-pace';
  }

  return {
    currentLevel,
    currentProgress,
    targetLevel,
    currentTotalSp,
    targetTotalSp,
    rawRemainingSp,
    boost11AppliedSp,
    boost25AppliedSp,
    boost11Eligible,
    boost25Eligible,
    totalBoostSubtractedSp,
    spToEarn,
    isComplete,
    daysNeeded,
    verdict,
    daysMargin,
    requiredSpPerDay,
  };
}

// ============================================================================
// §6 — FUT CHAMPIONS (EA FC 27)
// ============================================================================

export const CHAMPIONS_TOTAL_MATCHES = 15;
export const CHAMPIONS_QUALIFICATION_CQP = 1000;
export const CHAMPIONS_TOKENS_LABEL = 'Champions Tokens (Seasons 1–2)';

export type ChampionsTier = 'Elite' | 'Champions' | 'Contender' | 'None';

export interface ChampionsRankRow {
  wins: number;
  rank: string;
  tier: ChampionsTier;
  coins: number;
  tokens: number; // Seasons 1-2
  cqpBack: number;
}

/**
 * VERIFIED DATA §6 — FUT CHAMPIONS (EA FC 27)
 * Finals = 15 matches; ordered 15 down to 0 wins.
 */
export const CHAMPIONS_REWARDS_TABLE: ChampionsRankRow[] = [
  { wins: 15, rank: 'Elite I', tier: 'Elite', coins: 250000, tokens: 450, cqpBack: 1000 },
  { wins: 14, rank: 'Elite II', tier: 'Elite', coins: 145000, tokens: 350, cqpBack: 900 },
  { wins: 13, rank: 'Elite III', tier: 'Elite', coins: 105000, tokens: 275, cqpBack: 800 },
  { wins: 12, rank: 'Elite IV', tier: 'Elite', coins: 75000, tokens: 215, cqpBack: 700 },
  { wins: 11, rank: 'Elite V', tier: 'Elite', coins: 50000, tokens: 165, cqpBack: 600 },
  { wins: 10, rank: 'Champions I', tier: 'Champions', coins: 35000, tokens: 135, cqpBack: 500 },
  { wins: 9, rank: 'Champions II', tier: 'Champions', coins: 25000, tokens: 110, cqpBack: 450 },
  { wins: 8, rank: 'Champions III', tier: 'Champions', coins: 15000, tokens: 90, cqpBack: 400 },
  { wins: 7, rank: 'Champions IV', tier: 'Champions', coins: 10000, tokens: 75, cqpBack: 350 },
  { wins: 6, rank: 'Champions V', tier: 'Champions', coins: 5000, tokens: 60, cqpBack: 300 },
  { wins: 5, rank: 'Contender I', tier: 'Contender', coins: 2500, tokens: 50, cqpBack: 200 },
  { wins: 4, rank: 'Contender II', tier: 'Contender', coins: 0, tokens: 40, cqpBack: 150 },
  { wins: 3, rank: 'Contender III', tier: 'Contender', coins: 0, tokens: 30, cqpBack: 100 },
  { wins: 2, rank: 'Contender IV', tier: 'Contender', coins: 0, tokens: 20, cqpBack: 50 },
  { wins: 1, rank: 'Contender V', tier: 'Contender', coins: 0, tokens: 15, cqpBack: 0 },
  { wins: 0, rank: 'No Rank', tier: 'None', coins: 0, tokens: 0, cqpBack: 0 },
];

export function getChampionsRankByWins(wins: number): ChampionsRankRow {
  const safeWins = Math.max(
    0,
    Math.min(CHAMPIONS_TOTAL_MATCHES, Math.round(Number.isFinite(wins) ? wins : 0))
  );
  return (
    CHAMPIONS_REWARDS_TABLE.find((row) => row.wins === safeWins) ||
    CHAMPIONS_REWARDS_TABLE[CHAMPIONS_REWARDS_TABLE.length - 1]
  );
}

export interface ChampionsLiveRunResult {
  winsSoFar: number;
  matchesPlayed: number;
  lossesSoFar: number;
  matchesRemaining: number;
  currentRow: ChampionsRankRow;
  bestRow: ChampionsRankRow;
  worstRow: ChampionsRankRow;
  nextRankRow: ChampionsRankRow | null;
  winsNeededForNextRank: number | null;
  nextRankReachable: boolean;
  nextTierName: ChampionsTier | null;
  nextTierStartRow: ChampionsRankRow | null;
  winsNeededForNextTier: number | null;
  nextTierReachable: boolean;
}

export function calculateChampionsLiveRun(
  rawWinsSoFar: number,
  rawMatchesPlayed: number
): ChampionsLiveRunResult {
  const matchesPlayed = Math.max(
    0,
    Math.min(CHAMPIONS_TOTAL_MATCHES, Math.floor(Number.isFinite(rawMatchesPlayed) ? rawMatchesPlayed : 0))
  );
  const winsSoFar = Math.max(
    0,
    Math.min(matchesPlayed, Math.floor(Number.isFinite(rawWinsSoFar) ? rawWinsSoFar : 0))
  );
  const lossesSoFar = matchesPlayed - winsSoFar;
  const matchesRemaining = CHAMPIONS_TOTAL_MATCHES - matchesPlayed;

  const currentRow = getChampionsRankByWins(winsSoFar);
  const bestRow = getChampionsRankByWins(winsSoFar + matchesRemaining);
  const worstRow = currentRow;

  const nextRankRow =
    winsSoFar < CHAMPIONS_TOTAL_MATCHES ? getChampionsRankByWins(winsSoFar + 1) : null;
  const winsNeededForNextRank = nextRankRow ? 1 : null;
  const nextRankReachable = nextRankRow !== null && matchesRemaining >= 1;

  let nextTierName: ChampionsTier | null = null;
  let nextTierWinsThreshold: number | null = null;

  if (winsSoFar < 1) {
    nextTierName = 'Contender';
    nextTierWinsThreshold = 1;
  } else if (winsSoFar < 6) {
    nextTierName = 'Champions';
    nextTierWinsThreshold = 6;
  } else if (winsSoFar < 11) {
    nextTierName = 'Elite';
    nextTierWinsThreshold = 11;
  }

  const nextTierStartRow =
    nextTierWinsThreshold !== null ? getChampionsRankByWins(nextTierWinsThreshold) : null;
  const winsNeededForNextTier =
    nextTierWinsThreshold !== null ? nextTierWinsThreshold - winsSoFar : null;
  const nextTierReachable =
    winsNeededForNextTier !== null && matchesRemaining >= winsNeededForNextTier;

  return {
    winsSoFar,
    matchesPlayed,
    lossesSoFar,
    matchesRemaining,
    currentRow,
    bestRow,
    worstRow,
    nextRankRow,
    winsNeededForNextRank,
    nextRankReachable,
    nextTierName,
    nextTierStartRow,
    winsNeededForNextTier,
    nextTierReachable,
  };
}

export interface ChampionsRequalificationResult {
  currentCqp: number;
  projectedWins: number;
  projectedRow: ChampionsRankRow;
  totalCqpAfterFinish: number;
  cqpStillNeeded: number;
  surplusCqp: number;
  qualified: boolean;
}

export function calculateChampionsRequalification(
  rawCurrentCqp: number,
  rawProjectedWins: number
): ChampionsRequalificationResult {
  const currentCqp = Math.max(
    0,
    Math.round(Number.isFinite(rawCurrentCqp) ? rawCurrentCqp : 0)
  );
  const projectedRow = getChampionsRankByWins(rawProjectedWins);
  const totalCqpAfterFinish = currentCqp + projectedRow.cqpBack;
  const cqpStillNeeded = Math.max(0, CHAMPIONS_QUALIFICATION_CQP - totalCqpAfterFinish);
  const surplusCqp = Math.max(0, totalCqpAfterFinish - CHAMPIONS_QUALIFICATION_CQP);

  return {
    currentCqp,
    projectedWins: projectedRow.wins,
    projectedRow,
    totalCqpAfterFinish,
    cqpStillNeeded,
    surplusCqp,
    qualified: cqpStillNeeded === 0,
  };
}
