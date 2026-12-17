/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §4 Champion Mastery (Post-2024 Patch 14.10 System, through 2026)
 * & §9 Account Level XP / Road to Ranked Rules
 *
 * Strictly zero invented numbers:
 * - No per-game Mastery Points predictor (formula unverified).
 * - No Hextech Chest reward claims on Mastery milestones.
 * - Account XP uses exact §9 39,936 total to Level 30 & 2,688 for Level 30 alone.
 */

export interface LolMasteryLevelRow {
  level: number;
  mpForLevel: number;
  cumulativeMp: number;
  marksRequiredAtLevel: number;
  cumulativeMarks: number;
  unlockNote?: string;
}

export const LOL_MASTERY_BASE_LEVELS: ReadonlyArray<LolMasteryLevelRow> = [
  { level: 1, mpForLevel: 0, cumulativeMp: 0, marksRequiredAtLevel: 0, cumulativeMarks: 0 },
  { level: 2, mpForLevel: 1800, cumulativeMp: 1800, marksRequiredAtLevel: 0, cumulativeMarks: 0 },
  { level: 3, mpForLevel: 4200, cumulativeMp: 6000, marksRequiredAtLevel: 0, cumulativeMarks: 0 },
  { level: 4, mpForLevel: 6600, cumulativeMp: 12600, marksRequiredAtLevel: 0, cumulativeMarks: 0 },
  { level: 5, mpForLevel: 9000, cumulativeMp: 21600, marksRequiredAtLevel: 1, cumulativeMarks: 1 },
  { level: 6, mpForLevel: 10000, cumulativeMp: 31600, marksRequiredAtLevel: 1, cumulativeMarks: 2 },
  { level: 7, mpForLevel: 11000, cumulativeMp: 42600, marksRequiredAtLevel: 1, cumulativeMarks: 3 },
  { level: 8, mpForLevel: 11000, cumulativeMp: 53600, marksRequiredAtLevel: 1, cumulativeMarks: 4 },
  { level: 9, mpForLevel: 11000, cumulativeMp: 64600, marksRequiredAtLevel: 1, cumulativeMarks: 5 },
  {
    level: 10,
    mpForLevel: 11000,
    cumulativeMp: 75600,
    marksRequiredAtLevel: 2,
    cumulativeMarks: 7,
    unlockNote: 'Unlocks champion title',
  },
];

export function getMasteryRowForLevel(level: number): LolMasteryLevelRow {
  const safeLevel = Math.max(1, Math.min(500, Math.round(Number(level) || 1)));
  if (safeLevel <= 10) {
    return LOL_MASTERY_BASE_LEVELS[safeLevel - 1];
  }
  const extraLevels = safeLevel - 10;
  return {
    level: safeLevel,
    mpForLevel: 11000,
    cumulativeMp: 75600 + extraLevels * 11000,
    marksRequiredAtLevel: 2,
    cumulativeMarks: 7 + extraLevels * 2,
  };
}

export function getMasteryTableUpTo(targetLevel: number): LolMasteryLevelRow[] {
  const maxRow = Math.max(10, Math.min(25, Math.round(targetLevel)));
  const rows: LolMasteryLevelRow[] = [];
  for (let lvl = 1; lvl <= maxRow; lvl++) {
    rows.push(getMasteryRowForLevel(lvl));
  }
  return rows;
}

export interface LolSeasonMilestoneRule {
  milestone: string;
  requirement: string;
  marksGranted: number;
  note?: string;
}

export const LOL_SEASON_MILESTONES: ReadonlyArray<LolSeasonMilestoneRule> = [
  { milestone: 'Milestone I', requirement: '1 game graded A− or better', marksGranted: 1 },
  { milestone: 'Milestone II', requirement: '1 game graded A− or better', marksGranted: 1 },
  { milestone: 'Milestone III', requirement: '1 game graded S− or better', marksGranted: 2 },
  {
    milestone: 'Milestone IV',
    requirement: '1 game graded S− or better',
    marksGranted: 2,
    note: 'Includes crest highlight',
  },
  {
    milestone: 'Milestone V & Repeats',
    requirement: '2 games graded S− or better per repeat',
    marksGranted: 1,
    note: 'Repeatable for extra Marks each season',
  },
];

export const LOL_MASTERY_SYSTEM_NOTES = {
  patchNote:
    'Post-2024 Mastery system live since patch 14.10 (May 2024), unchanged in structure through 2026. Levels are uncapped and Mastery Points (MP) never decay or reset.',
  bankingRule:
    'Points keep banking even when a Mark is missing; the level-up simply waits until you earn the required Mark(s).',
  titleUnlock: 'Level 10 unlocks the champion’s title (75,600 cumulative MP + 7 total Marks).',
  milestoneSource:
    'Milestones I–IV grant 6 Marks total (1 + 1 + 2 + 2); any further Marks needed come from Milestone V repeats (two S− games per Mark). Season milestones reset each season.',
  queueRules:
    'Grades are percentile-based vs the same champion + position in your region. Grades and milestones count only in Summoner’s Rift Normal/Ranked and ARAM; MP itself is earned in all matchmade queues.',
  noPredictionDisclaimer:
    'Because the exact per-game MP formula (performance/team/premade weights) is unverified, this calculator computes exact remaining MP and Marks strictly from your current totals.',
} as const;

export interface LolMasteryInput {
  currentLevel: number;
  currentMp: number;
  marksEarned: number;
  targetLevel: number;
}

export interface LolMasteryResult {
  currentLevel: number;
  targetLevel: number;
  currentMp: number;
  marksEarned: number;
  targetCumulativeMp: number;
  targetCumulativeMarks: number;
  mpNeeded: number;
  marksNeeded: number;
  milestoneOneToFourMax: number;
  milestoneFiveRepeatsFromFresh: number;
  minSMinusGamesForTargetFromFresh: number;
  titleUnlockedAtTarget: boolean;
  progressPctMp: number;
}

export function calculateLolMastery(input: LolMasteryInput): LolMasteryResult {
  const currentLevel = Math.max(1, Math.min(500, Math.round(Number(input.currentLevel) || 1)));
  const targetLevel = Math.max(2, Math.min(500, Math.round(Number(input.targetLevel) || 10)));
  const currentMp = Math.max(0, Math.min(20_000_000, Math.round(Number(input.currentMp) || 0)));
  const marksEarned = Math.max(0, Math.min(2000, Math.round(Number(input.marksEarned) || 0)));

  const targetRow = getMasteryRowForLevel(targetLevel);
  const mpNeeded = Math.max(0, targetRow.cumulativeMp - currentMp);
  const marksNeeded = Math.max(0, targetRow.cumulativeMarks - marksEarned);

  const milestoneOneToFourMax = 6; // 1 + 1 + 2 + 2
  const extraMarksBeyondItoIV = Math.max(0, marksNeeded - milestoneOneToFourMax);
  const milestoneFiveRepeatsFromFresh = extraMarksBeyondItoIV;

  // Minimum S- / A- game breakdown if earning missing Marks starting from Milestone I
  const minSMinusGamesForTargetFromFresh =
    marksNeeded <= 2
      ? 0
      : marksNeeded <= 4
      ? 1
      : marksNeeded <= 6
      ? 2
      : 2 + (marksNeeded - 6) * 2;

  const progressPctMp =
    targetRow.cumulativeMp > 0
      ? Number(Math.min(100, (currentMp / targetRow.cumulativeMp) * 100).toFixed(1))
      : 100;

  return {
    currentLevel,
    targetLevel,
    currentMp,
    marksEarned,
    targetCumulativeMp: targetRow.cumulativeMp,
    targetCumulativeMarks: targetRow.cumulativeMarks,
    mpNeeded,
    marksNeeded,
    milestoneOneToFourMax,
    milestoneFiveRepeatsFromFresh,
    minSMinusGamesForTargetFromFresh,
    titleUnlockedAtTarget: targetLevel >= 10,
    progressPctMp,
  };
}

// ============================================================================
// §9 Account XP & Ranked Unlock
// ============================================================================

export const LOL_ACCOUNT_XP_TOTAL_TO_30 = 39936;
export const LOL_ACCOUNT_XP_LEVEL_30_STEP = 2688; // Level 29 -> 30 alone
export const LOL_ACCOUNT_XP_AT_LEVEL_29 = LOL_ACCOUNT_XP_TOTAL_TO_30 - LOL_ACCOUNT_XP_LEVEL_30_STEP; // 37,248

export interface LolXpEarnRateBand {
  levels: string;
  earnRatePct: number;
  note: string;
}

export const LOL_XP_EARN_RATE_BANDS: ReadonlyArray<LolXpEarnRateBand> = [
  { levels: 'Levels 1–9', earnRatePct: 100, note: 'Co-op vs AI only: 100% earn rate (PvP is 100% across all levels)' },
  { levels: 'Levels 10–19', earnRatePct: 90, note: 'Co-op vs AI only: 90% earn rate (PvP is 100% across all levels)' },
  { levels: 'Levels 20–29', earnRatePct: 80, note: 'Co-op vs AI only: 80% earn rate (PvP is 100% across all levels; roughly half total XP comes after Lv 22)' },
];

export interface LolAccountXpPreset {
  id: string;
  label: string;
  xpPerGame: number;
  gameLengthMin: number;
  note: string;
}

export const LOL_ACCOUNT_XP_PRESETS: ReadonlyArray<LolAccountXpPreset> = [
  {
    id: 'riot_50wr',
    label: 'Riot Avg 50% WR (~185.5 XP)',
    xpPerGame: 185.5,
    gameLengthMin: 30,
    note: 'Mean of Riot’s ~204 win / ~167 loss 30-min averages (~216 games / ~108 hours)',
  },
  {
    id: 'riot_win',
    label: 'Riot Avg 30m Win (~204 XP)',
    xpPerGame: 204,
    gameLengthMin: 30,
    note: 'Riot average XP for a 30-minute win',
  },
  {
    id: 'riot_loss',
    label: 'Riot Avg 30m Loss (~167 XP)',
    xpPerGame: 167,
    gameLengthMin: 30,
    note: 'Riot average XP for a 30-minute loss',
  },
  {
    id: 'bench_200',
    label: '200 XP/Game Benchmark',
    xpPerGame: 200,
    gameLengthMin: 30,
    note: 'Clean benchmark (ceil(39,936 / 200) = 200 games from 0 XP)',
  },
];

export const LOL_ACCOUNT_UNLOCK_RULES = {
  rankedRequirements: [
    'Account Level 30 (39,936 total XP)',
    '20 owned champions (free rotation champions do NOT count)',
    '10 Swiftplay or Normal Draft games on Summoner’s Rift',
  ],
  draftPickNote:
    'Draft Pick unlock: Account Level 10 + 20 champions (free rotation DOES count for Draft, NOT for Ranked).',
  minimumMatchRule:
    'Games must last at least 7 minutes to grant XP; custom games grant zero XP.',
  halfwayAnchorNote:
    'Level 30 alone requires 2,688 XP, and roughly half of the 39,936 total XP comes after Level 22.',
} as const;

export interface LolAccountXpInput {
  currentLevel: number;
  xpAlreadyEarned: number;
  avgXpPerGame: number;
  avgGameLengthMin: number;
}

export interface LolAccountXpResult {
  currentLevel: number;
  xpAlreadyEarned: number;
  xpRemaining: number;
  progressPct: number;
  avgXpPerGame: number;
  avgGameLengthMin: number;
  gamesNeeded: number;
  estimatedMinutes: number;
  estimatedHours: number;
  earnRateBand: LolXpEarnRateBand;
  shortMatchWarning: boolean;
}

export function getXpEarnRateBandForLevel(level: number): LolXpEarnRateBand {
  if (level <= 9) return LOL_XP_EARN_RATE_BANDS[0];
  if (level <= 19) return LOL_XP_EARN_RATE_BANDS[1];
  return LOL_XP_EARN_RATE_BANDS[2];
}

export function calculateLolAccountXp(input: LolAccountXpInput): LolAccountXpResult {
  const currentLevel = Math.max(1, Math.min(30, Math.round(Number(input.currentLevel) || 1)));
  const xpAlreadyEarned =
    currentLevel >= 30
      ? LOL_ACCOUNT_XP_TOTAL_TO_30
      : Math.max(0, Math.min(LOL_ACCOUNT_XP_TOTAL_TO_30, Math.round(Number(input.xpAlreadyEarned) || 0)));

  const xpRemaining = Math.max(0, LOL_ACCOUNT_XP_TOTAL_TO_30 - xpAlreadyEarned);
  const progressPct = Number(((xpAlreadyEarned / LOL_ACCOUNT_XP_TOTAL_TO_30) * 100).toFixed(1));

  const avgXpPerGame = Math.max(1, Math.min(5000, Number(input.avgXpPerGame) || 185.5));
  const avgGameLengthMin = Math.max(1, Math.min(120, Number(input.avgGameLengthMin) || 30));

  const shortMatchWarning = avgGameLengthMin < 7;
  const rawGames = Math.round((xpRemaining / avgXpPerGame) * 1e9) / 1e9;
  const gamesNeeded = xpRemaining === 0 ? 0 : Math.ceil(rawGames);
  const estimatedMinutes = Math.round(gamesNeeded * avgGameLengthMin);
  const estimatedHours = Number((estimatedMinutes / 60).toFixed(1));

  return {
    currentLevel,
    xpAlreadyEarned,
    xpRemaining,
    progressPct,
    avgXpPerGame,
    avgGameLengthMin,
    gamesNeeded,
    estimatedMinutes,
    estimatedHours,
    earnRateBand: getXpEarnRateBandForLevel(currentLevel),
    shortMatchWarning,
  };
}
