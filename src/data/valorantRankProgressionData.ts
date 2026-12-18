/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ValorantRankId =
  | 'iron'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'diamond'
  | 'ascendant'
  | 'immortal'
  | 'radiant';

export type ValorantDivisionNumber = 1 | 2 | 3;

export type ValorantRegionId = 'NA' | 'EU' | 'AP' | 'BR' | 'LATAM+KR';

export interface ValorantRankInfo {
  id: ValorantRankId;
  name: string;
  hasDivisions: boolean; // true for Iron..Immortal (Tiers 1, 2, 3); false for Radiant
  isUncappedRr: boolean; // true for Immortal & Radiant
  accentHex: string;
}

export interface ValorantTierNode {
  key: string; // e.g. 'silver-2', 'immortal-1', 'radiant'
  rankId: ValorantRankId;
  rankName: string;
  division: ValorantDivisionNumber | null;
  label: string; // e.g. 'Silver 2', 'Immortal 1', 'Radiant'
  flatIndex: number; // 0..20 for Iron 1..Ascendant 3, 21 for Immortal+, 21+ for Radiant
  isUncapped: boolean;
}

export interface ValorantRegionThresholds {
  region: ValorantRegionId;
  label: string;
  immortal1MinRr: number; // always 0 upon entering Immortal 1
  immortal2MinRr: number;
  immortal3MinRr: number;
  radiantMinRr: number;
  notes: string;
}

export const VALORANT_RANKS: ValorantRankInfo[] = [
  { id: 'iron', name: 'Iron', hasDivisions: true, isUncappedRr: false, accentHex: '#71717a' },
  { id: 'bronze', name: 'Bronze', hasDivisions: true, isUncappedRr: false, accentHex: '#b45309' },
  { id: 'silver', name: 'Silver', hasDivisions: true, isUncappedRr: false, accentHex: '#94a3b8' },
  { id: 'gold', name: 'Gold', hasDivisions: true, isUncappedRr: false, accentHex: '#eab308' },
  { id: 'platinum', name: 'Platinum', hasDivisions: true, isUncappedRr: false, accentHex: '#06b6d4' },
  { id: 'diamond', name: 'Diamond', hasDivisions: true, isUncappedRr: false, accentHex: '#c084fc' },
  { id: 'ascendant', name: 'Ascendant', hasDivisions: true, isUncappedRr: false, accentHex: '#10b981' },
  { id: 'immortal', name: 'Immortal', hasDivisions: true, isUncappedRr: true, accentHex: '#f43f5e' },
  { id: 'radiant', name: 'Radiant', hasDivisions: false, isUncappedRr: true, accentHex: '#fde047' },
];

// Verified §2: 25 total tiers; Tier 1 is LOWEST and Tier 3 is HIGHEST within each rank.
export const VALORANT_ALL_TIERS: ValorantTierNode[] = (() => {
  const nodes: ValorantTierNode[] = [];
  let idx = 0;
  for (const rank of VALORANT_RANKS) {
    if (rank.hasDivisions) {
      for (const div of [1, 2, 3] as ValorantDivisionNumber[]) {
        nodes.push({
          key: `${rank.id}-${div}`,
          rankId: rank.id,
          rankName: rank.name,
          division: div,
          label: `${rank.name} ${div}`,
          flatIndex: idx,
          isUncapped: rank.isUncappedRr,
        });
        idx += 1;
      }
    } else {
      nodes.push({
        key: rank.id,
        rankId: rank.id,
        rankName: rank.name,
        division: null,
        label: rank.name,
        flatIndex: idx,
        isUncapped: rank.isUncappedRr,
      });
      idx += 1;
    }
  }
  return nodes;
})();

export const VALORANT_STANDARD_TIER_COUNT = 21; // Iron 1 (0) through Ascendant 3 (20) = 21 tiers -> Immortal 1 starts at 2100 base units

// Verified §2 Regional Immortal / Radiant RR thresholds (RR inside Immortal):
export const VALORANT_REGION_THRESHOLDS: Record<ValorantRegionId, ValorantRegionThresholds> = {
  NA: {
    region: 'NA',
    label: 'North America (NA)',
    immortal1MinRr: 0,
    immortal2MinRr: 90,
    immortal3MinRr: 200,
    radiantMinRr: 450,
    notes: 'Radiant also requires Top 500 leaderboard standing in NA.',
  },
  EU: {
    region: 'EU',
    label: 'Europe (EU)',
    immortal1MinRr: 0,
    immortal2MinRr: 100,
    immortal3MinRr: 200,
    radiantMinRr: 500,
    notes: 'Radiant also requires Top 500 leaderboard standing in EU.',
  },
  AP: {
    region: 'AP',
    label: 'Asia-Pacific (AP)',
    immortal1MinRr: 0,
    immortal2MinRr: 80,
    immortal3MinRr: 200,
    radiantMinRr: 400,
    notes: 'Radiant also requires Top 500 leaderboard standing in AP.',
  },
  BR: {
    region: 'BR',
    label: 'Brazil (BR)',
    immortal1MinRr: 0,
    immortal2MinRr: 100,
    immortal3MinRr: 230,
    radiantMinRr: 340,
    notes: 'Radiant also requires Top 500 leaderboard standing in BR.',
  },
  'LATAM+KR': {
    region: 'LATAM+KR',
    label: 'LATAM & Korea (LATAM+KR)',
    immortal1MinRr: 0,
    immortal2MinRr: 90,
    immortal3MinRr: 150,
    radiantMinRr: 200,
    notes: 'Radiant also requires Top 500 leaderboard standing in LATAM or KR.',
  },
};

export const VALORANT_REGION_LIST: ValorantRegionThresholds[] = [
  VALORANT_REGION_THRESHOLDS.NA,
  VALORANT_REGION_THRESHOLDS.EU,
  VALORANT_REGION_THRESHOLDS.AP,
  VALORANT_REGION_THRESHOLDS.BR,
  VALORANT_REGION_THRESHOLDS['LATAM+KR'],
];

export const VALORANT_RANKED_REFERENCE_FACTS = {
  totalRanks: 9,
  totalTiers: 25,
  rrPerStandardTier: 100,
  promotionStartFloorRr: 10,
  demotionCapRr: 70,
  rankShieldsOnTier1Entry: 2,
  placementStartRr: 50,
  placementsFullResetCount: 5,
  placementsMidSeasonActResetCount: 1,
  maxPlacementRank: 'Ascendant 3',
  seasonActsPerYear: 6,
  actRankWinsRequired: 9,
  summaryBullets: [
    '9 ranks across 25 tiers (Tier 1 is lowest and Tier 3 is highest inside each rank).',
    'Iron 1 through Ascendant 3 advance in 100-RR divisions; promoting starts the next tier at ≥10 RR (requiring up to 90 RR across each subsequent tier).',
    'You receive 2 Rank Shields upon entering Tier 1 of a rank, and demote only by losing at 0 RR (dropping to the prior tier capped at 70 RR, i.e. ≤70 RR).',
    'Placements start at 50 RR in your placed tier: 5 matches (first-ever, Act 1 season start, Act 4 mid-season) vs 1 match (Acts 2, 3, 5, 6), capped at Ascendant 3.',
    'Season 2026 spans 6 Acts, and earning an Act Rank badge requires 9 competitive wins in that Act.',
    'Resets occur only at Act boundaries / placements — competitive rank does not expire between matches.',
  ],
  mmrDisclaimer:
    'RR gains and losses depend on hidden MMR and match performance, so this calculator never predicts or hardcodes RR gains — all gain, loss, and win-rate values are strictly user-entered.',
};

export function getValorantTierNode(
  rankId: ValorantRankId,
  division: ValorantDivisionNumber | null
): ValorantTierNode {
  const rank = VALORANT_RANKS.find((r) => r.id === rankId) ?? VALORANT_RANKS[2];
  if (!rank.hasDivisions) {
    return VALORANT_ALL_TIERS.find((t) => t.rankId === 'radiant')!;
  }
  const safeDiv = division ?? 1;
  return (
    VALORANT_ALL_TIERS.find((t) => t.rankId === rank.id && t.division === safeDiv) ??
    VALORANT_ALL_TIERS[0]
  );
}

export function getRegionalThresholdRrForTier(
  rankId: ValorantRankId,
  division: ValorantDivisionNumber | null,
  region: ValorantRegionId
): number {
  const thresholds = VALORANT_REGION_THRESHOLDS[region];
  if (rankId === 'radiant') return thresholds.radiantMinRr;
  if (rankId === 'immortal') {
    if (division === 3) return thresholds.immortal3MinRr;
    if (division === 2) return thresholds.immortal2MinRr;
    return thresholds.immortal1MinRr;
  }
  return 0;
}

export function toLinearRrPosition(
  rankId: ValorantRankId,
  division: ValorantDivisionNumber | null,
  rrInTier: number
): number {
  const node = getValorantTierNode(rankId, division);
  if (node.isUncapped) {
    // Immortal 1 (0 RR) starts immediately above Ascendant 3 (21 * 100 = 2,100)
    return VALORANT_STANDARD_TIER_COUNT * 100 + Math.max(0, rrInTier);
  }
  const clampedRr = Math.max(0, Math.min(100, rrInTier));
  return node.flatIndex * 100 + clampedRr;
}

export interface ValorantRrStep {
  label: string;
  rrNeededInSegment: number;
  cumulativeRr: number;
  projectedGames: number | null;
  note: string;
}

export interface ValorantRrCalculationInput {
  currentRankId: ValorantRankId;
  currentDivision: ValorantDivisionNumber | null;
  currentRr: number;
  targetRankId: ValorantRankId;
  targetDivision: ValorantDivisionNumber | null;
  targetRr: number;
  region: ValorantRegionId;
  avgGainPerWin: number;
  avgLossPerDefeat: number;
  winRatePct: number;
  avgGameLengthMin: number;
}

export interface ValorantRrCalculationResult {
  currentLabel: string;
  targetLabel: string;
  currentLinearRr: number;
  targetLinearRr: number;
  netRrNeeded: number;
  alreadyReached: boolean;
  netRrPerGame: number;
  breakEvenWinRatePct: number;
  isReachable: boolean;
  gamesNeeded: number | null;
  estimatedWins: number | null;
  estimatedLosses: number | null;
  estimatedMinutes: number | null;
  estimatedHours: number | null;
  targetsTop500Radiant: boolean;
  crossesImmortalBoundary: boolean;
  steps: ValorantRrStep[];
}

export function calculateValorantRrClimb(
  input: ValorantRrCalculationInput
): ValorantRrCalculationResult {
  const currentNode = getValorantTierNode(input.currentRankId, input.currentDivision);
  const targetNode = getValorantTierNode(input.targetRankId, input.targetDivision);

  const safeGain = Math.max(1, input.avgGainPerWin);
  const safeLoss = Math.max(1, input.avgLossPerDefeat);
  const safeWr = Math.max(0, Math.min(100, input.winRatePct));
  const safeGameMin = Math.max(5, input.avgGameLengthMin);

  const safeCurrentRr = currentNode.isUncapped
    ? Math.max(0, Math.round(input.currentRr))
    : Math.max(0, Math.min(99, Math.round(input.currentRr)));
  const safeTargetRr = targetNode.isUncapped
    ? Math.max(0, Math.round(input.targetRr))
    : Math.max(0, Math.min(99, Math.round(input.targetRr)));

  const currentLinearRr = toLinearRrPosition(
    currentNode.rankId,
    currentNode.division,
    safeCurrentRr
  );
  const targetLinearRr = toLinearRrPosition(
    targetNode.rankId,
    targetNode.division,
    safeTargetRr
  );

  const wrDecimal = safeWr / 100;
  const netRrPerGame = wrDecimal * safeGain - (1 - wrDecimal) * safeLoss;
  const breakEvenWinRatePct = (safeLoss / (safeGain + safeLoss)) * 100;
  const roundedBreakEven1Dec = Number(breakEvenWinRatePct.toFixed(1));

  // Build step-by-step breakdown accounting for the ≥10 RR promotion floor
  const promotionFloor = VALORANT_RANKED_REFERENCE_FACTS.promotionStartFloorRr;
  const steps: ValorantRrStep[] = [];
  let cumulative = 0;

  if (currentNode.isUncapped && targetNode.isUncapped) {
    // Uncapped Immortal+ climb: no standard 100-RR tier promotions crossed
    const immDelta = Math.max(0, safeTargetRr - safeCurrentRr);
    if (immDelta > 0) {
      cumulative += immDelta;
      steps.push({
        label:
          targetNode.rankId === 'radiant'
            ? `Immortal Climb (${safeCurrentRr} → ${safeTargetRr} RR) · ${input.region} Radiant Floor`
            : `Immortal Climb (${safeCurrentRr} → ${safeTargetRr} RR)`,
        rrNeededInSegment: immDelta,
        cumulativeRr: cumulative,
        projectedGames:
          netRrPerGame > 0 && safeWr > roundedBreakEven1Dec
            ? Math.ceil(cumulative / netRrPerGame)
            : null,
        note:
          targetNode.rankId === 'radiant'
            ? `Meets ${input.region} Radiant floor (${VALORANT_REGION_THRESHOLDS[input.region].radiantMinRr} RR); Radiant also requires Top 500 in region.`
            : 'Uncapped Immortal RR climb (RR stacks continuously above 0 RR).',
      });
    }
  } else if (!currentNode.isUncapped && targetNode.isUncapped) {
    // Standard tier climbing into Immortal+ (each promotion lands at ≥10 RR, including Asc 3 → Imm 1)
    for (
      let tierIdx = currentNode.flatIndex;
      tierIdx < VALORANT_STANDARD_TIER_COUNT;
      tierIdx += 1
    ) {
      const startInTier =
        tierIdx === currentNode.flatIndex ? safeCurrentRr : promotionFloor;
      const segRr = Math.max(0, 100 - startInTier);
      if (segRr > 0) {
        cumulative += segRr;
        const node = VALORANT_ALL_TIERS[tierIdx];
        const nextNode = VALORANT_ALL_TIERS[tierIdx + 1];
        steps.push({
          label: `${node.label} → ${nextNode.label}`,
          rrNeededInSegment: segRr,
          cumulativeRr: cumulative,
          projectedGames:
            netRrPerGame > 0 && safeWr > roundedBreakEven1Dec
              ? Math.ceil(cumulative / netRrPerGame)
              : null,
          note:
            nextNode.rankId === 'immortal'
              ? `Crosses 100 RR Ascendant 3 threshold into Immortal 1 (starts at ≥${promotionFloor} RR)`
              : `100-RR promotion (next tier starts at ≥${promotionFloor} RR floor)`,
        });
      }
    }

    if (safeTargetRr > promotionFloor) {
      const immDelta = safeTargetRr - promotionFloor;
      cumulative += immDelta;
      steps.push({
        label:
          targetNode.rankId === 'radiant'
            ? `Immortal Climb (${promotionFloor} → ${safeTargetRr} RR) · ${input.region} Radiant Floor`
            : `Immortal Climb (${promotionFloor} → ${safeTargetRr} RR)`,
        rrNeededInSegment: immDelta,
        cumulativeRr: cumulative,
        projectedGames:
          netRrPerGame > 0 && safeWr > roundedBreakEven1Dec
            ? Math.ceil(cumulative / netRrPerGame)
            : null,
        note:
          targetNode.rankId === 'radiant'
            ? `From Immortal 1 ≥${promotionFloor} RR promotion floor to ${input.region} Radiant floor (${VALORANT_REGION_THRESHOLDS[input.region].radiantMinRr} RR); Radiant also requires Top 500.`
            : `Uncapped Immortal RR climb from ≥${promotionFloor} RR promotion floor.`,
      });
    }
  } else if (!currentNode.isUncapped && !targetNode.isUncapped) {
    if (currentNode.flatIndex === targetNode.flatIndex) {
      const sameTierDelta = Math.max(0, safeTargetRr - safeCurrentRr);
      if (sameTierDelta > 0) {
        cumulative += sameTierDelta;
        steps.push({
          label: `Into ${targetNode.label} (${safeCurrentRr} → ${safeTargetRr} RR)`,
          rrNeededInSegment: sameTierDelta,
          cumulativeRr: cumulative,
          projectedGames:
            netRrPerGame > 0 && safeWr > roundedBreakEven1Dec
              ? Math.ceil(cumulative / netRrPerGame)
              : null,
          note: 'Target RR inside current tier',
        });
      }
    } else if (currentNode.flatIndex < targetNode.flatIndex) {
      for (
        let tierIdx = currentNode.flatIndex;
        tierIdx < targetNode.flatIndex;
        tierIdx += 1
      ) {
        const startInTier =
          tierIdx === currentNode.flatIndex ? safeCurrentRr : promotionFloor;
        const segRr = Math.max(0, 100 - startInTier);
        if (segRr > 0) {
          cumulative += segRr;
          const node = VALORANT_ALL_TIERS[tierIdx];
          const nextNode = VALORANT_ALL_TIERS[tierIdx + 1];
          steps.push({
            label: `${node.label} → ${nextNode.label}`,
            rrNeededInSegment: segRr,
            cumulativeRr: cumulative,
            projectedGames:
              netRrPerGame > 0 && safeWr > roundedBreakEven1Dec
                ? Math.ceil(cumulative / netRrPerGame)
                : null,
            note: `100-RR promotion (next tier starts at ≥${promotionFloor} RR floor)`,
          });
        }
      }

      if (safeTargetRr > promotionFloor) {
        const segRr = safeTargetRr - promotionFloor;
        cumulative += segRr;
        steps.push({
          label: `Into ${targetNode.label} (${promotionFloor} → ${safeTargetRr} RR)`,
          rrNeededInSegment: segRr,
          cumulativeRr: cumulative,
          projectedGames:
            netRrPerGame > 0 && safeWr > roundedBreakEven1Dec
              ? Math.ceil(cumulative / netRrPerGame)
              : null,
          note: `Target RR inside tier above ≥${promotionFloor} RR promotion floor`,
        });
      }
    }
  }

  const netRrNeeded = cumulative;
  const alreadyReached = netRrNeeded === 0;

  // Unreachable at or below break-even win rate (including exact 1-decimal display match like 42.9%)
  const isReachable =
    alreadyReached || (netRrPerGame > 0 && safeWr > roundedBreakEven1Dec);

  const gamesNeeded =
    alreadyReached
      ? 0
      : isReachable
      ? Math.ceil(netRrNeeded / netRrPerGame)
      : null;

  const estimatedWins =
    gamesNeeded !== null ? Math.round(gamesNeeded * wrDecimal) : null;
  const estimatedLosses =
    gamesNeeded !== null && estimatedWins !== null
      ? Math.max(0, gamesNeeded - estimatedWins)
      : null;

  const estimatedMinutes =
    gamesNeeded !== null ? gamesNeeded * safeGameMin : null;
  const estimatedHours =
    estimatedMinutes !== null ? estimatedMinutes / 60 : null;

  return {
    currentLabel: currentNode.isUncapped
      ? `${currentNode.label} (${Math.max(0, Math.round(input.currentRr))} RR)`
      : `${currentNode.label} (${Math.max(0, Math.min(100, Math.round(input.currentRr)))} RR)`,
    targetLabel: targetNode.isUncapped
      ? `${targetNode.label} (${Math.max(0, Math.round(input.targetRr))} RR)`
      : `${targetNode.label}${input.targetRr > 0 ? ` (${Math.round(input.targetRr)} RR)` : ''}`,
    currentLinearRr,
    targetLinearRr,
    netRrNeeded,
    alreadyReached,
    netRrPerGame,
    breakEvenWinRatePct,
    isReachable,
    gamesNeeded,
    estimatedWins,
    estimatedLosses,
    estimatedMinutes,
    estimatedHours,
    targetsTop500Radiant: targetNode.rankId === 'radiant',
    crossesImmortalBoundary:
      !currentNode.isUncapped && targetNode.isUncapped && netRrNeeded > 0,
    steps,
  };
}

// ============================================================================
// §3 Valorant Account Level (AP) & Road to Competitive (Level 20)
// ============================================================================

export const VALORANT_AP_PER_LEVEL = 5000;
export const VALORANT_COMPETITIVE_UNLOCK_LEVEL = 20;
export const VALORANT_TOTAL_AP_LEVEL_1_TO_20 =
  (VALORANT_COMPETITIVE_UNLOCK_LEVEL - 1) * VALORANT_AP_PER_LEVEL; // 95,000 AP

export type ValorantApPaceMode = 'per_day' | 'per_game';

export interface ValorantApBandEstimate {
  id: string;
  levelRangeLabel: string;
  minLevel: number;
  maxLevel: number | null; // null for Level 21+
  apPerMatchMinute: number;
  apPerWin: number;
  firstWinOfDayAp: number;
  sample30MinWinTotalAp: number; // 30 * apPerMatchMinute + apPerWin
  sampleFirstWinSessionAp: number; // firstWinOfDayAp + 30 * apPerMatchMinute + apPerWin
}

// Verified §3 level-band table — STRICTLY labelled community-measured estimates (VALORANT Wiki)
export const VALORANT_AP_BAND_ESTIMATES: ValorantApBandEstimate[] = [
  {
    id: 'band-1-5',
    levelRangeLabel: 'Levels 1–5',
    minLevel: 1,
    maxLevel: 5,
    apPerMatchMinute: 50,
    apPerWin: 250,
    firstWinOfDayAp: 5000,
    sample30MinWinTotalAp: 30 * 50 + 250,
    sampleFirstWinSessionAp: 5000 + 30 * 50 + 250,
  },
  {
    id: 'band-6-10',
    levelRangeLabel: 'Levels 6–10',
    minLevel: 6,
    maxLevel: 10,
    apPerMatchMinute: 40,
    apPerWin: 200,
    firstWinOfDayAp: 4000,
    sample30MinWinTotalAp: 30 * 40 + 200,
    sampleFirstWinSessionAp: 4000 + 30 * 40 + 200,
  },
  {
    id: 'band-11-15',
    levelRangeLabel: 'Levels 11–15',
    minLevel: 11,
    maxLevel: 15,
    apPerMatchMinute: 30,
    apPerWin: 150,
    firstWinOfDayAp: 3000,
    sample30MinWinTotalAp: 30 * 30 + 150,
    sampleFirstWinSessionAp: 3000 + 30 * 30 + 150,
  },
  {
    id: 'band-16-20',
    levelRangeLabel: 'Levels 16–20',
    minLevel: 16,
    maxLevel: 20,
    apPerMatchMinute: 20,
    apPerWin: 100,
    firstWinOfDayAp: 2000,
    sample30MinWinTotalAp: 30 * 20 + 100,
    sampleFirstWinSessionAp: 2000 + 30 * 20 + 100,
  },
  {
    id: 'band-21-plus',
    levelRangeLabel: 'Level 21+',
    minLevel: 21,
    maxLevel: null,
    apPerMatchMinute: 10,
    apPerWin: 50,
    firstWinOfDayAp: 1000,
    sample30MinWinTotalAp: 30 * 10 + 50,
    sampleFirstWinSessionAp: 1000 + 30 * 10 + 50,
  },
];

export const VALORANT_AP_UNLOCK_NOTES = [
  'Competitive requires Account Level 20.',
  'Each account level requires a flat 5,000 AP (Level 1 at 0 AP → Level 20 = 95,000 AP).',
  'Account Points (AP) never reset (except on a regional shard transfer).',
  'Custom games earn 0 AP — play Unrated, Swiftplay, Spike Rush, Escalation, Deathmatch, or Team Deathmatch.',
];

export function getApBandForLevel(level: number): ValorantApBandEstimate {
  const safeLevel = Math.max(1, Math.floor(level));
  return (
    VALORANT_AP_BAND_ESTIMATES.find(
      (b) => safeLevel >= b.minLevel && (b.maxLevel === null || safeLevel <= b.maxLevel)
    ) ?? VALORANT_AP_BAND_ESTIMATES[VALORANT_AP_BAND_ESTIMATES.length - 1]
  );
}

export interface ValorantAccountApInput {
  currentLevel: number;
  currentApProgress: number; // 0..4,999 toward next level
  targetLevel?: number; // default 20 (Competitive unlock)
  paceMode: ValorantApPaceMode;
  apPerPaceUnit: number; // user-entered AP/day or AP/game
}

export interface ValorantAccountApResult {
  currentLevel: number;
  currentApProgress: number;
  targetLevel: number;
  totalCumulativeApEarned: number;
  targetTotalCumulativeAp: number;
  apRemainingToTarget: number;
  apRemainingToLevel20: number;
  competitiveAlreadyUnlocked: boolean;
  progressPctToLevel20: number;
  progressPctToTarget: number;
  levelsRemainingTo20: number;
  currentBand: ValorantApBandEstimate;
  paceUnitsNeededToTarget: number | null; // days or games depending on paceMode
  paceUnitsNeededTo20: number | null;
}

export function calculateValorantAccountAp(
  input: ValorantAccountApInput
): ValorantAccountApResult {
  const currentLevel = Math.max(1, Math.min(1000, Math.floor(input.currentLevel)));
  const currentApProgress = Math.max(
    0,
    Math.min(VALORANT_AP_PER_LEVEL - 1, Math.floor(input.currentApProgress))
  );
  const targetLevel = Math.max(
    VALORANT_COMPETITIVE_UNLOCK_LEVEL,
    Math.min(1000, Math.floor(input.targetLevel ?? VALORANT_COMPETITIVE_UNLOCK_LEVEL))
  );

  const totalCumulativeApEarned =
    (currentLevel - 1) * VALORANT_AP_PER_LEVEL + currentApProgress;
  const targetTotalCumulativeAp = (targetLevel - 1) * VALORANT_AP_PER_LEVEL;

  const apRemainingToLevel20 = Math.max(
    0,
    VALORANT_TOTAL_AP_LEVEL_1_TO_20 - totalCumulativeApEarned
  );
  const apRemainingToTarget = Math.max(
    0,
    targetTotalCumulativeAp - totalCumulativeApEarned
  );

  const competitiveAlreadyUnlocked =
    currentLevel >= VALORANT_COMPETITIVE_UNLOCK_LEVEL;

  const progressPctToLevel20 = competitiveAlreadyUnlocked
    ? 100
    : Math.min(
        100,
        (totalCumulativeApEarned / VALORANT_TOTAL_AP_LEVEL_1_TO_20) * 100
      );

  const progressPctToTarget =
    apRemainingToTarget === 0
      ? 100
      : targetTotalCumulativeAp > 0
      ? Math.min(100, (totalCumulativeApEarned / targetTotalCumulativeAp) * 100)
      : 100;

  const safePace = Math.max(0, input.apPerPaceUnit);
  const paceUnitsNeededToTarget =
    apRemainingToTarget === 0
      ? 0
      : safePace > 0
      ? Math.ceil(apRemainingToTarget / safePace)
      : null;

  const paceUnitsNeededTo20 =
    apRemainingToLevel20 === 0
      ? 0
      : safePace > 0
      ? Math.ceil(apRemainingToLevel20 / safePace)
      : null;

  return {
    currentLevel,
    currentApProgress,
    targetLevel,
    totalCumulativeApEarned,
    targetTotalCumulativeAp,
    apRemainingToTarget,
    apRemainingToLevel20,
    competitiveAlreadyUnlocked,
    progressPctToLevel20,
    progressPctToTarget,
    levelsRemainingTo20: Math.max(
      0,
      VALORANT_COMPETITIVE_UNLOCK_LEVEL - currentLevel
    ),
    currentBand: getApBandForLevel(currentLevel),
    paceUnitsNeededToTarget,
    paceUnitsNeededTo20,
  };
}
