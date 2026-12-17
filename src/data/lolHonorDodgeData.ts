/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §13 Honor System (Patch 25.04 Rebuild) &
 * §14 Queue Dodge Penalties (Patch 26.1+).
 *
 * Strict data rules:
 * - Everyone starts at Honor 3; Honor no longer resets each season (since 25.04).
 * - Two Honor Objectives per Act: 1,200 points each -> 50 BXP + 1 Hextech Chest and Key.
 * - Points per minute: H5 = 10, H4 = 2, H3 = 1, H1-2 = 0 (progress paused + lose all-chat & ranked rewards).
 * - Ranked rewards reference: "Ranked rewards require Honor 3+ and 15 ranked wins in the season." (labelled reference only).
 * - Dodge penalties: Ranked 1st = -5 LP / 6 min, 2nd = -15 LP / 30 min, 3rd+ = -15 LP / 720 min.
 * - Master+ dodge: -20 LP and affects MMR (since 26.1).
 * - Normal: 6 / 30 / 720 min, 0 LP. ARAM: 15 / 30 / 720 min, 0 LP + Blessed Card lost.
 * - Dodge LP losses cannot cause demotion; hard-capped at -100 LP; tier drops 1 per 24h without dodge; tiers shared.
 */

// ============================================================================
// §13 Honor System Constants & Calculation
// ============================================================================

export type LolHonorLevel = 1 | 2 | 3 | 4 | 5;

export const LOL_HONOR_CONSTANTS = {
  patchRebuild: 'Patch 25.04',
  startingLevel: 3,
  objectivesPerAct: 2,
  pointsPerObjective: 1200,
  bpXpPerObjective: 50,
  chestsPerObjective: 1,
  pointsPerMinuteByLevel: {
    1: 0,
    2: 0,
    3: 1,
    4: 2,
    5: 10,
  } as Record<LolHonorLevel, number>,
  rankedRewardsRule:
    'Ranked rewards require Honor 3+ (and 15 ranked wins in the season).',
  systemFacts: [
    'Everyone starts at Honor 3.',
    'Honor no longer resets each season (since Patch 25.04 rebuild).',
    'Ranked rewards require Honor 3+ (and 15 ranked wins in the season).',
  ],
  honor5Perks: [
    'Exclusive Three Honors skin line.',
    'Special Honor recall animation.',
    'Most frequent Battle Pass XP (BXP) drops.',
    'Targeted ally ping callouts.',
  ],
  honor1And2Penalties: [
    '0 points per minute earned toward Honor Objectives (chest progress is paused).',
    'All-chat access is disabled.',
    'Ineligible for end-of-season ranked rewards.',
  ],
} as const;

export interface LolHonorCalcInput {
  honorLevel: LolHonorLevel;
  pointsAlreadyEarned: number; // 0–1200
  avgGameLengthMin: number; // default 30
  targetObjectives: 1 | 2; // 1 = next chest (1,200 pts), 2 = both chests (2,400 pts)
}

export interface LolHonorCalcResult {
  honorLevel: LolHonorLevel;
  ptsPerMin: number;
  pointsAlreadyEarned: number;
  pointsToNextChest: number;
  pointsToBothChests: number;
  isPaused: boolean;
  pausedNotice: string | null;
  avgGameLengthMin: number;
  targetObjectives: 1 | 2;
  targetPointsRemaining: number;
  minutesToNextChest: number | null;
  hoursToNextChest: number | null;
  gamesToNextChest: number | null;
  minutesToBothChests: number | null;
  hoursToBothChests: number | null;
  gamesToBothChests: number | null;
  selectedTargetMinutes: number | null;
  selectedTargetHours: number | null;
  selectedTargetGames: number | null;
  chestProgressPct: number;
}

export function calculateLolHonorProgress(input: LolHonorCalcInput): LolHonorCalcResult {
  const honorLevel = Math.max(1, Math.min(5, Math.round(input.honorLevel || 3))) as LolHonorLevel;
  const ptsPerMin = LOL_HONOR_CONSTANTS.pointsPerMinuteByLevel[honorLevel];
  const isPaused = ptsPerMin === 0;

  const pointsAlreadyEarned = Math.max(
    0,
    Math.min(LOL_HONOR_CONSTANTS.pointsPerObjective, Math.round(Number(input.pointsAlreadyEarned) || 0))
  );

  const pointsToNextChest = Math.max(
    0,
    LOL_HONOR_CONSTANTS.pointsPerObjective - pointsAlreadyEarned
  );
  const pointsToBothChests =
    pointsToNextChest + LOL_HONOR_CONSTANTS.pointsPerObjective;

  const avgGameLengthMin = Math.max(
    10,
    Math.min(90, Math.round(Number(input.avgGameLengthMin) || 30))
  );
  const targetObjectives: 1 | 2 = input.targetObjectives === 2 ? 2 : 1;
  const targetPointsRemaining =
    targetObjectives === 1 ? pointsToNextChest : pointsToBothChests;

  const chestProgressPct = Number(
    ((pointsAlreadyEarned / LOL_HONOR_CONSTANTS.pointsPerObjective) * 100).toFixed(1)
  );

  let minutesToNextChest: number | null = null;
  let hoursToNextChest: number | null = null;
  let gamesToNextChest: number | null = null;

  let minutesToBothChests: number | null = null;
  let hoursToBothChests: number | null = null;
  let gamesToBothChests: number | null = null;

  let selectedTargetMinutes: number | null = null;
  let selectedTargetHours: number | null = null;
  let selectedTargetGames: number | null = null;

  let pausedNotice: string | null = null;

  if (isPaused) {
    pausedNotice =
      '0 points per minute earned at Honor 1 and 2. Progress toward Honor Objectives is paused until your Honor standing recovers to Honor 3 or higher. Players at Honor 1–2 also lose all-chat access and are ineligible for seasonal ranked rewards.';
  } else {
    minutesToNextChest = Math.round(pointsToNextChest / ptsPerMin);
    hoursToNextChest = Number((minutesToNextChest / 60).toFixed(1));
    gamesToNextChest = Math.ceil(minutesToNextChest / avgGameLengthMin);

    minutesToBothChests = Math.round(pointsToBothChests / ptsPerMin);
    hoursToBothChests = Number((minutesToBothChests / 60).toFixed(1));
    gamesToBothChests = Math.ceil(minutesToBothChests / avgGameLengthMin);

    selectedTargetMinutes =
      targetObjectives === 1 ? minutesToNextChest : minutesToBothChests;
    selectedTargetHours =
      targetObjectives === 1 ? hoursToNextChest : hoursToBothChests;
    selectedTargetGames =
      targetObjectives === 1 ? gamesToNextChest : gamesToBothChests;
  }

  return {
    honorLevel,
    ptsPerMin,
    pointsAlreadyEarned,
    pointsToNextChest,
    pointsToBothChests,
    isPaused,
    pausedNotice,
    avgGameLengthMin,
    targetObjectives,
    targetPointsRemaining,
    minutesToNextChest,
    hoursToNextChest,
    gamesToNextChest,
    minutesToBothChests,
    hoursToBothChests,
    gamesToBothChests,
    selectedTargetMinutes,
    selectedTargetHours,
    selectedTargetGames,
    chestProgressPct,
  };
}

// ============================================================================
// §14 Queue Dodge Penalty Constants & Lookup
// ============================================================================

export type LolDodgeQueueType = 'ranked' | 'normal' | 'aram';

export interface LolDodgePenaltyRow {
  tierNumber: 1 | 2 | 3;
  tierLabel: string;
  lockoutMinutes: number;
  lockoutDisplay: string;
  lpPenalty: number; // 0 for normal/aram
  lpPenaltyDisplay: string;
  mmrAffected: boolean;
  blessedCardLost: boolean;
}

export const LOL_DODGE_CONSTANTS = {
  rollingResetHours: 24,
  maxLpLossCap: -100,
  noDemotionNote:
    'Dodge LP losses cannot cause a demotion, even at 0 LP (your LP display enters negative values down to −100).',
  sharedTiersNote:
    'Penalty tiers are shared across all queues (e.g., dodging a Normal or ARAM game advances your tier for Ranked).',
  readyCheckNote:
    'Declining or failing a ready check escalates into the exact same penalty tiers (first offence = warning only).',
  tierDecayRule:
    'Penalty tier drops by 1 tier for every 24 hours elapsed without a dodge.',
  masterPlusRule:
    'In Master, Grandmaster, and Challenger, 1st dodge costs −20 LP and affects MMR (since Patch 26.1); 2nd and 3rd dodge LP penalties are unstated by Riot (−20 LP baseline).',
  aramBlessedCardNote:
    'ARAM dodging also loses the Blessed Card (bonus champion option).',
} as const;

export interface LolDodgeInput {
  queue: LolDodgeQueueType;
  existingDodgesLast24h: number; // 0, 1, 2+
  isMasterPlus: boolean; // only applies if queue === 'ranked'
}

export interface LolDodgeResult {
  queue: LolDodgeQueueType;
  existingDodgesLast24h: number;
  isMasterPlus: boolean;
  nextDodgeNumber: number;
  nextTierNumber: 1 | 2 | 3;
  nextTierLabel: string;
  nextLockoutMinutes: number;
  nextLockoutDisplay: string;
  nextLpPenalty: number;
  nextLpPenaltyDisplay: string;
  mmrAffected: boolean;
  blessedCardLost: boolean;
  resetHoursDisplay: string;
  tierEscalationTable: LolDodgePenaltyRow[];
}

export function getLolDodgePenalty(input: LolDodgeInput): LolDodgeResult {
  const queue = input.queue;
  const existingDodges = Math.max(0, Math.round(Number(input.existingDodgesLast24h) || 0));
  const isMasterPlus = queue === 'ranked' && Boolean(input.isMasterPlus);

  const nextDodgeNumber = existingDodges + 1;
  const nextTierNumber = (
    nextDodgeNumber === 1 ? 1 : nextDodgeNumber === 2 ? 2 : 3
  ) as 1 | 2 | 3;

  // Build full 3-tier matrix for this queue configuration
  const tierEscalationTable: LolDodgePenaltyRow[] = [1, 2, 3].map((tier) => {
    let lockoutMin = 6;
    let lpLoss = 0;
    let mmr = false;
    let blessedCard = false;

    if (queue === 'ranked') {
      lockoutMin = tier === 1 ? 6 : tier === 2 ? 30 : 720;
      if (isMasterPlus) {
        lpLoss = -20;
        mmr = true;
      } else {
        lpLoss = tier === 1 ? -5 : -15;
        mmr = false;
      }
    } else if (queue === 'normal') {
      lockoutMin = tier === 1 ? 6 : tier === 2 ? 30 : 720;
      lpLoss = 0;
      mmr = false;
    } else {
      // ARAM
      lockoutMin = tier === 1 ? 15 : tier === 2 ? 30 : 720;
      lpLoss = 0;
      mmr = false;
      blessedCard = true;
    }

    const lockoutDisplay =
      lockoutMin >= 60 ? `${lockoutMin / 60} hours (720 min)` : `${lockoutMin} minutes`;
    let lpPenaltyDisplay = lpLoss === 0 ? 'No LP loss (0 LP)' : `${lpLoss} LP`;
    if (queue === 'ranked' && isMasterPlus && (tier === 2 || tier === 3)) {
      lpPenaltyDisplay = '−20 LP (Unstated)';
    }

    return {
      tierNumber: tier as 1 | 2 | 3,
      tierLabel: tier === 1 ? '1st Dodge (Tier 1)' : tier === 2 ? '2nd Dodge (Tier 2)' : '3rd+ Dodge (Tier 3)',
      lockoutMinutes: lockoutMin,
      lockoutDisplay,
      lpPenalty: lpLoss,
      lpPenaltyDisplay,
      mmrAffected: mmr,
      blessedCardLost: blessedCard,
    };
  });

  const nextPenalty = tierEscalationTable[nextTierNumber - 1];

  return {
    queue,
    existingDodgesLast24h: existingDodges,
    isMasterPlus,
    nextDodgeNumber,
    nextTierNumber,
    nextTierLabel: nextPenalty.tierLabel,
    nextLockoutMinutes: nextPenalty.lockoutMinutes,
    nextLockoutDisplay: nextPenalty.lockoutDisplay,
    nextLpPenalty: nextPenalty.lpPenalty,
    nextLpPenaltyDisplay: nextPenalty.lpPenaltyDisplay,
    mmrAffected: nextPenalty.mmrAffected,
    blessedCardLost: nextPenalty.blessedCardLost,
    resetHoursDisplay: '24 hours without a dodge drops your penalty tier by 1',
    tierEscalationTable,
  };
}
