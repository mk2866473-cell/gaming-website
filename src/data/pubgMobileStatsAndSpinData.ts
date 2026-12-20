/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// §10 KD & Match Stats Calculator
// ============================================================================

export interface KdStatsInput {
  matches: number;
  wins: number;
  kills: number;
  deaths: number;
  headshots: number;
  totalDamage: number;
  targetKd: number;
}

export interface KdStatsResult {
  matches: number;
  wins: number;
  kills: number;
  deaths: number;
  headshots: number;
  totalDamage: number;
  targetKd: number;
  kdRatio: number;
  kdZeroDeathsNote: boolean;
  winPercent: number | null;
  headshotPercent: number | null;
  avgDamage: number | null;
  targetTotalKillsRequired: number;
  additionalKillsNeeded: number;
  validationErrors: string[];
  validationWarnings: string[];
}

export function calculateKdStats(raw: KdStatsInput): KdStatsResult {
  const hasNegative =
    raw.matches < 0 ||
    raw.wins < 0 ||
    raw.kills < 0 ||
    raw.deaths < 0 ||
    raw.headshots < 0 ||
    raw.totalDamage < 0 ||
    raw.targetKd < 0;

  const matches = Math.max(0, Math.round(raw.matches || 0));
  const wins = Math.max(0, Math.round(raw.wins || 0));
  const kills = Math.max(0, Math.round(raw.kills || 0));
  const deaths = Math.max(0, Math.round(raw.deaths || 0));
  const headshots = Math.max(0, Math.round(raw.headshots || 0));
  const totalDamage = Math.max(0, Number(raw.totalDamage) || 0);
  const targetKd = Math.max(0, Number(raw.targetKd) || 0);

  const validationErrors: string[] = [];
  const validationWarnings: string[] = [];

  if (hasNegative) {
    validationErrors.push('Stat values cannot be negative; clamped to 0.');
  }
  if (wins > matches) {
    validationErrors.push(
      `Wins (${wins.toLocaleString()}) cannot exceed Matches Played (${matches.toLocaleString()}).`
    );
  }
  if (headshots > kills) {
    validationErrors.push(
      `Headshots (${headshots.toLocaleString()}) cannot exceed Total Kills (${kills.toLocaleString()}).`
    );
  }
  if (matches > 0 && wins + deaths > matches) {
    validationWarnings.push(
      `Wins + Deaths (${(wins + deaths).toLocaleString()}) exceed Matches Played (${matches.toLocaleString()}) — check against Matches − Wins.`
    );
  }
  if (matches === 0 && (kills > 0 || deaths > 0 || totalDamage > 0)) {
    validationWarnings.push(
      'Matches Played is 0 while kills, deaths, or damage are greater than 0.'
    );
  }
  if (targetKd <= 0) {
    validationWarnings.push('Enter a Target KD Goal greater than 0.');
  }

  const kdZeroDeathsNote = deaths === 0;
  const kdRatio = kdZeroDeathsNote ? kills : kills / deaths;

  const winPercent =
    matches > 0 && wins <= matches ? (wins / matches) * 100 : null;
  const headshotPercent =
    kills > 0 && headshots <= kills ? (headshots / kills) * 100 : null;
  const avgDamage = matches > 0 ? totalDamage / matches : null;

  const targetTotalKillsRequired =
    deaths > 0 ? Math.ceil(targetKd * deaths) : Math.ceil(targetKd);
  const additionalKillsNeeded =
    deaths > 0
      ? Math.max(0, targetTotalKillsRequired - kills)
      : Math.max(0, Math.ceil(targetKd) - kills);

  return {
    matches,
    wins,
    kills,
    deaths,
    headshots,
    totalDamage,
    targetKd,
    kdRatio,
    kdZeroDeathsNote,
    winPercent,
    headshotPercent,
    avgDamage,
    targetTotalKillsRequired,
    additionalKillsNeeded,
    validationErrors,
    validationWarnings,
  };
}

// ============================================================================
// §11 Rank Points Planner
// ============================================================================

export interface PubgRankTierRow {
  id: string;
  name: string;
  floorRp: number | null;
  structure: string;
  hasConflictNote?: string;
  promotionGate?: string;
  isConqueror?: boolean;
}

export const PUBG_RANK_SEASON_META = {
  seasonLabel: 'Season 28+ / v4.2+ (Jan 2026 — Editable, Re-verify Each Season)',
  reverifyBadgeLabel: 'Re-verify thresholds & gates each season',
  bronzeSilverConflictNote:
    'Bronze/Silver floor thresholds vary across published sources (Bronze: 1,000 vs 1,200 vs 1,500; Silver: 1,700 vs 1,800). Defaults use the most-published 1,000 / 1,700 pair; because this table is editable and calculations start from your actual current RP, this does not affect your push math.',
  noFormulaDisclaimer:
    'Krafton publishes no fixed per-match RP formula. Match and hour projections divide RP needed by your own user-entered average RP per match.',
  conquerorRule:
    'Conqueror has NO fixed RP number — it requires Ace+ tier AND ranking inside the Top 500 on your server and mode (live leaderboard value).',
  promotionMatchesRule:
    'Promotion Matches (v4.2 / Season 28+, Jan 2026 — re-verify each season): reaching the RP floor alone does not promote into Ace tiers; you must also complete a consecutive placement streak: Ace = Top 15 (Erangel) / Top 8 (Livik) × 3 consecutive matches · Ace Master = Top 12 (Erangel) / Top 6 (Livik) × 4 consecutive matches · Ace Dominator = Top 10 (Erangel) / Top 5 (Livik) × 5 consecutive matches.',
} as const;

export const PUBG_DEFAULT_RANK_TIERS: ReadonlyArray<PubgRankTierRow> = [
  {
    id: 'bronze',
    name: 'Bronze',
    floorRp: 1000,
    structure: 'V–I divisions',
    hasConflictNote: '1,000 vs 1,200 vs 1,500 across sources',
  },
  {
    id: 'silver',
    name: 'Silver',
    floorRp: 1700,
    structure: 'V–I divisions',
    hasConflictNote: '1,700 vs 1,800 across sources',
  },
  {
    id: 'gold',
    name: 'Gold',
    floorRp: 2200,
    structure: 'V–I, 100 RP per division',
  },
  {
    id: 'platinum',
    name: 'Platinum',
    floorRp: 2700,
    structure: 'V–I divisions',
  },
  {
    id: 'diamond',
    name: 'Diamond',
    floorRp: 3200,
    structure: 'V–I divisions',
  },
  {
    id: 'crown',
    name: 'Crown',
    floorRp: 3700,
    structure: 'V–I divisions',
  },
  {
    id: 'ace',
    name: 'Ace',
    floorRp: 4200,
    structure: '100-RP stars + Promotion Match gate',
    promotionGate: 'Top 15 (Erangel) / Top 8 (Livik) × 3 consecutive matches',
  },
  {
    id: 'ace-master',
    name: 'Ace Master',
    floorRp: 4700,
    structure: 'Stars + Promotion Match gate',
    promotionGate: 'Top 12 (Erangel) / Top 6 (Livik) × 4 consecutive matches',
  },
  {
    id: 'ace-dominator',
    name: 'Ace Dominator',
    floorRp: 5200,
    structure: 'Stars + Promotion Match gate',
    promotionGate: 'Top 10 (Erangel) / Top 5 (Livik) × 5 consecutive matches',
  },
  {
    id: 'conqueror',
    name: 'Conqueror',
    floorRp: null,
    structure: 'Top 500 per server/mode (live leaderboard — not fixed RP)',
    isConqueror: true,
  },
];

export function getDefaultRankTiers(): PubgRankTierRow[] {
  return PUBG_DEFAULT_RANK_TIERS.map((row) => ({ ...row }));
}

export function inferCurrentTierName(
  currentRp: number,
  tiers: ReadonlyArray<PubgRankTierRow>
): string {
  const numericTiers = tiers
    .filter((t): t is PubgRankTierRow & { floorRp: number } => t.floorRp !== null)
    .sort((a, b) => a.floorRp - b.floorRp);

  let matched = numericTiers[0]?.name ?? 'Unranked';
  if (numericTiers.length > 0 && currentRp < numericTiers[0].floorRp) {
    return `Below ${numericTiers[0].name}`;
  }
  for (const tier of numericTiers) {
    if (currentRp >= tier.floorRp) {
      matched = tier.name;
    }
  }
  return matched;
}

export interface RankPlanInput {
  currentRp: number;
  targetRp: number;
  avgRpPerMatch: number;
  avgMinutesPerMatch: number;
  tiers?: ReadonlyArray<PubgRankTierRow>;
}

export interface RankPlanResult {
  currentRp: number;
  targetRp: number;
  rpNeeded: number;
  avgRpPerMatch: number;
  avgMinutesPerMatch: number;
  matchesNeeded: number | null;
  estimatedMinutes: number | null;
  estimatedHours: number | null;
  currentTierName: string;
  targetTierName: string;
  applicableGates: ReadonlyArray<{ tierName: string; gate: string }>;
}

export function calculateRankPlan(input: RankPlanInput): RankPlanResult {
  const tiers = input.tiers ?? PUBG_DEFAULT_RANK_TIERS;
  const currentRp = Math.max(0, Math.round(input.currentRp || 0));
  const targetRp = Math.max(0, Math.round(input.targetRp || 0));
  const avgRpPerMatch = Math.max(0, Number(input.avgRpPerMatch) || 0);
  const avgMinutesPerMatch = Math.max(0, Number(input.avgMinutesPerMatch) || 0);

  const rpNeeded = Math.max(0, targetRp - currentRp);
  const matchesNeeded =
    rpNeeded === 0
      ? 0
      : avgRpPerMatch > 0
        ? Math.ceil(rpNeeded / avgRpPerMatch)
        : null;

  const estimatedMinutes =
    matchesNeeded !== null && avgMinutesPerMatch > 0
      ? matchesNeeded * avgMinutesPerMatch
      : null;
  const estimatedHours =
    estimatedMinutes !== null ? estimatedMinutes / 60 : null;

  const applicableGates = tiers
    .filter(
      (t) =>
        t.floorRp !== null &&
        t.promotionGate &&
        targetRp >= t.floorRp &&
        currentRp < t.floorRp
    )
    .map((t) => ({ tierName: t.name, gate: t.promotionGate! }));

  return {
    currentRp,
    targetRp,
    rpNeeded,
    avgRpPerMatch,
    avgMinutesPerMatch,
    matchesNeeded,
    estimatedMinutes,
    estimatedHours,
    currentTierName: inferCurrentTierName(currentRp, tiers),
    targetTierName: inferCurrentTierName(targetRp, tiers),
    applicableGates,
  };
}

// ============================================================================
// §14 Lucky Spin / Crate Cost Simulator
// ============================================================================

export type SpinCostMode = 'flat_or_first_draw' | 'escalating_schedule';

export interface LuckySpinInput {
  spinPriceUc: number;
  firstDrawDiscountUc: number | null;
  dropRatePercent: number;
  pityGuaranteeSpins: number | null;
  spinsAlreadyDone: number;
  targetSpins: number;
  costMode: SpinCostMode;
  /** 1-indexed array of per-spin prices for escalating-price events. */
  escalatingScheduleUc?: ReadonlyArray<number>;
}

export interface LuckySpinResult {
  dropRateProb: number;
  dropRatePercent: number;
  spinsAlreadyDone: number;
  targetSpins: number;
  probabilityAtLeastOneInTarget: number;
  targetSpinsCostUc: number;
  expectedSpinsNoPity: number | null;
  expectedCostNoPityUc: number | null;
  medianSpinsNoPity: number | null;
  medianCostNoPityUc: number | null;
  pityGuaranteeSpins: number | null;
  pityGuaranteeReached: boolean;
  worstCaseRemainingSpins: number | null;
  worstCaseRemainingCostUc: number | null;
  worstCaseTotalFromZeroCostUc: number | null;
  tenSpinBundleRefUc: number;
}

export function getPriceForSpinIndex(
  spinNumber1Indexed: number,
  spinPriceUc: number,
  firstDrawDiscountUc: number | null,
  costMode: SpinCostMode,
  escalatingScheduleUc?: ReadonlyArray<number>
): number {
  const safeBase = Math.max(0, Math.round(spinPriceUc));
  if (costMode === 'escalating_schedule' && escalatingScheduleUc && escalatingScheduleUc.length > 0) {
    const idx = Math.min(
      Math.max(0, spinNumber1Indexed - 1),
      escalatingScheduleUc.length - 1
    );
    return Math.max(0, Math.round(escalatingScheduleUc[idx] ?? safeBase));
  }
  if (spinNumber1Indexed === 1 && firstDrawDiscountUc !== null) {
    return Math.max(0, Math.round(firstDrawDiscountUc));
  }
  return safeBase;
}

export function computeSpinRangeCostUc(
  startAfterSpinIndex: number,
  additionalSpins: number,
  spinPriceUc: number,
  firstDrawDiscountUc: number | null,
  costMode: SpinCostMode,
  escalatingScheduleUc?: ReadonlyArray<number>
): number {
  const count = Math.max(0, Math.round(additionalSpins));
  const start = Math.max(0, Math.round(startAfterSpinIndex));
  let total = 0;
  for (let i = 1; i <= count; i++) {
    total += getPriceForSpinIndex(
      start + i,
      spinPriceUc,
      firstDrawDiscountUc,
      costMode,
      escalatingScheduleUc
    );
  }
  return total;
}

export function calculateLuckySpinMetrics(raw: LuckySpinInput): LuckySpinResult {
  const spinPriceUc = Math.max(0, Math.round(raw.spinPriceUc || 0));
  const firstDrawDiscountUc =
    raw.firstDrawDiscountUc !== null &&
    Number.isFinite(raw.firstDrawDiscountUc) &&
    raw.firstDrawDiscountUc >= 0
      ? Math.round(raw.firstDrawDiscountUc)
      : null;

  const dropRatePercent = Math.max(0, Math.min(100, Number(raw.dropRatePercent) || 0));
  const p = dropRatePercent / 100;

  const pityGuaranteeSpins =
    raw.pityGuaranteeSpins !== null &&
    Number.isFinite(raw.pityGuaranteeSpins) &&
    raw.pityGuaranteeSpins >= 1
      ? Math.round(raw.pityGuaranteeSpins)
      : null;

  const spinsAlreadyDone = Math.max(0, Math.round(raw.spinsAlreadyDone || 0));
  const targetSpins = Math.max(1, Math.round(raw.targetSpins || 1));

  const pityGuaranteeReached =
    pityGuaranteeSpins !== null &&
    spinsAlreadyDone + targetSpins >= pityGuaranteeSpins;

  const probabilityAtLeastOneInTarget = pityGuaranteeReached
    ? 1
    : p <= 0
      ? 0
      : p >= 1
        ? 1
        : 1 - Math.pow(1 - p, targetSpins);

  const targetSpinsCostUc = computeSpinRangeCostUc(
    spinsAlreadyDone,
    targetSpins,
    spinPriceUc,
    firstDrawDiscountUc,
    raw.costMode,
    raw.escalatingScheduleUc
  );

  const expectedSpinsNoPity = p > 0 ? 1 / p : null;
  const expectedCostNoPityUc =
    expectedSpinsNoPity !== null
      ? raw.costMode === 'flat_or_first_draw' && firstDrawDiscountUc === null
        ? Math.round(expectedSpinsNoPity * spinPriceUc)
        : computeSpinRangeCostUc(
            spinsAlreadyDone,
            Math.round(expectedSpinsNoPity),
            spinPriceUc,
            firstDrawDiscountUc,
            raw.costMode,
            raw.escalatingScheduleUc
          )
      : null;

  const medianSpinsNoPity =
    p <= 0
      ? null
      : p >= 1
        ? 1
        : Math.ceil(Math.log(0.5) / Math.log(1 - p));

  const medianCostNoPityUc =
    medianSpinsNoPity !== null
      ? computeSpinRangeCostUc(
          spinsAlreadyDone,
          medianSpinsNoPity,
          spinPriceUc,
          firstDrawDiscountUc,
          raw.costMode,
          raw.escalatingScheduleUc
        )
      : null;

  const worstCaseRemainingSpins =
    pityGuaranteeSpins !== null
      ? Math.max(0, pityGuaranteeSpins - spinsAlreadyDone)
      : null;

  const worstCaseRemainingCostUc =
    worstCaseRemainingSpins !== null
      ? computeSpinRangeCostUc(
          spinsAlreadyDone,
          worstCaseRemainingSpins,
          spinPriceUc,
          firstDrawDiscountUc,
          raw.costMode,
          raw.escalatingScheduleUc
        )
      : null;

  const worstCaseTotalFromZeroCostUc =
    pityGuaranteeSpins !== null
      ? computeSpinRangeCostUc(
          0,
          pityGuaranteeSpins,
          spinPriceUc,
          firstDrawDiscountUc,
          raw.costMode,
          raw.escalatingScheduleUc
        )
      : null;

  return {
    dropRateProb: p,
    dropRatePercent,
    spinsAlreadyDone,
    targetSpins,
    probabilityAtLeastOneInTarget,
    targetSpinsCostUc,
    expectedSpinsNoPity,
    expectedCostNoPityUc,
    medianSpinsNoPity,
    medianCostNoPityUc,
    pityGuaranteeSpins,
    pityGuaranteeReached,
    worstCaseRemainingSpins,
    worstCaseRemainingCostUc,
    worstCaseTotalFromZeroCostUc,
    tenSpinBundleRefUc: 600,
  };
}
