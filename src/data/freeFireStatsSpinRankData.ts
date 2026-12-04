/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN,
  FREE_FIRE_EVO_L1_TO_L7_TOKENS,
  FREE_FIRE_EVO_CUMULATIVE_BY_LEVEL,
} from './freeFireEvoGunData';

// ============================================================================
// §12 — FREE FIRE & FREE FIRE MAX KD & STATS CALCULATOR
// Pure arithmetic on user-entered totals — no game data constants.
// ============================================================================

export interface FreeFireKdStatsInput {
  matches: number;
  kills: number;
  deaths: number;
  booyahs: number;
  headshots: number;
  totalDamage: number;
  targetKd: number;
}

export interface FreeFireKdStatsResult {
  matches: number;
  kills: number;
  deaths: number;
  booyahs: number;
  headshots: number;
  totalDamage: number;
  targetKd: number;
  kdRatio: number;
  isZeroDeaths: boolean;
  winRatePct: number;
  headshotRatePct: number;
  averageDamage: number;
  killsPerMatch: number;
  targetTotalKills: number | null;
  killsNeededForTargetKd: number | null;
  alreadyAtTargetKd: boolean;
  warnings: string[];
}

export function calculateFreeFireKdStats(
  raw: FreeFireKdStatsInput
): FreeFireKdStatsResult {
  const matches = Math.max(0, Math.floor(Number(raw.matches) || 0));
  const kills = Math.max(0, Math.floor(Number(raw.kills) || 0));
  const deaths = Math.max(0, Math.floor(Number(raw.deaths) || 0));
  const booyahs = Math.max(0, Math.floor(Number(raw.booyahs) || 0));
  const headshots = Math.max(0, Math.floor(Number(raw.headshots) || 0));
  const totalDamage = Math.max(0, Number(raw.totalDamage) || 0);
  const parsedTargetKd = Number(raw.targetKd);
  const targetKd =
    Number.isFinite(parsedTargetKd) && parsedTargetKd > 0 ? parsedTargetKd : 0;

  const isZeroDeaths = deaths === 0;
  const kdRatio = isZeroDeaths ? kills : kills / deaths;
  const winRatePct = matches > 0 ? (booyahs / matches) * 100 : 0;
  const headshotRatePct = kills > 0 ? (headshots / kills) * 100 : 0;
  const averageDamage = matches > 0 ? totalDamage / matches : 0;
  const killsPerMatch = matches > 0 ? kills / matches : 0;

  let targetTotalKills: number | null = null;
  let killsNeededForTargetKd: number | null = null;
  let alreadyAtTargetKd = false;

  if (targetKd > 0) {
    if (isZeroDeaths) {
      targetTotalKills = kills;
      killsNeededForTargetKd = 0;
      alreadyAtTargetKd = kills >= targetKd;
    } else {
      targetTotalKills = Math.ceil(targetKd * deaths);
      killsNeededForTargetKd = Math.max(0, targetTotalKills - kills);
      alreadyAtTargetKd = kdRatio >= targetKd;
    }
  }

  const warnings: string[] = [];
  if (isZeroDeaths) {
    warnings.push(
      'Deaths = 0: Free Fire displays total kills as KD when zero deaths are recorded. Target KD kill projections require at least 1 death.'
    );
  }
  if (matches === 0) {
    warnings.push(
      'Matches = 0: Win % (Booyah rate) and average damage default to 0 until at least 1 match is entered.'
    );
  }
  if (kills === 0) {
    warnings.push(
      'Kills = 0: Headshot % defaults to 0% until at least 1 kill is entered.'
    );
  }
  if (headshots > kills && kills > 0) {
    warnings.push(
      'Entered headshots exceed total kills (some modes track headshot hits or knocks separately — verify your profile totals).'
    );
  }
  if (booyahs > matches && matches > 0) {
    warnings.push(
      'Entered Booyahs exceed total matches — verify your profile totals so Win % stays at or below 100%.'
    );
  }

  return {
    matches,
    kills,
    deaths,
    booyahs,
    headshots,
    totalDamage,
    targetKd,
    kdRatio,
    isZeroDeaths,
    winRatePct,
    headshotRatePct,
    averageDamage,
    killsPerMatch,
    targetTotalKills,
    killsNeededForTargetKd,
    alreadyAtTargetKd,
    warnings,
  };
}

// ============================================================================
// §13 — LUCK ROYALE / EVO VAULT SPIN SIMULATOR & COST CALCULATOR
// Events rotate monthly; prices, bundles, guarantees, and drop rates are INPUTS.
// ============================================================================

export interface FreeFireSpinEventPreset {
  id: string;
  label: string;
  singleSpinPrice: number;
  bundleSpins: number;
  bundlePrice: number;
  useBundles: boolean;
  hasGuarantee: boolean;
  guaranteeSpins: number;
  note: string;
}

export const FREE_FIRE_SPIN_PRESETS: ReadonlyArray<FreeFireSpinEventPreset> = [
  {
    id: 'evo_vault_bundles',
    label: 'Evo Vault Defaults (20💎 / 200💎 10+1 Bundle · 50 Guarantee)',
    singleSpinPrice: 20,
    bundleSpins: 11,
    bundlePrice: 200,
    useBundles: true,
    hasGuarantee: true,
    guaranteeSpins: 50,
    note: '4× 11-spin bundles (800💎) + 6 singles (120💎) = 50 spins for 920💎 worst case.',
  },
  {
    id: 'evo_vault_singles',
    label: 'Evo Vault Singles Only (20💎/Spin · 50 Guarantee)',
    singleSpinPrice: 20,
    bundleSpins: 11,
    bundlePrice: 200,
    useBundles: false,
    hasGuarantee: true,
    guaranteeSpins: 50,
    note: '50 × 20💎 = 1,000💎 worst-case singles cost.',
  },
  {
    id: 'evo_vault_5spin_server',
    label: 'Regional 5-Spin Bundle Variant (20💎 / 90💎 5-Spin · 50 Guarantee)',
    singleSpinPrice: 20,
    bundleSpins: 5,
    bundlePrice: 90,
    useBundles: true,
    hasGuarantee: true,
    guaranteeSpins: 50,
    note: 'Some servers sell a 5-spin bundle at 90💎 instead → 10 bundles = 900💎 worst case (BitTopup).',
  },
  {
    id: 'custom_no_pity_2pct',
    label: 'User-Entered Rate Check (2% / Spin · No Guarantee · 50 Spins)',
    singleSpinPrice: 20,
    bundleSpins: 11,
    bundlePrice: 200,
    useBundles: false,
    hasGuarantee: false,
    guaranteeSpins: 50,
    note: 'Illustrative math check only (Garena does not publish Evo Vault drop rates): P(≥1 in 50) = 63.58%, expected = 50 spins (1,000💎).',
  },
];

export interface SpinBundleBreakdown {
  requestedSpins: number;
  bundlesBought: number;
  singlesBought: number;
  totalSpinsPurchased: number;
  surplusSpins: number;
  singlesOnlyCost: number;
  optimizedCost: number;
  diamondSavings: number;
}

export function computeSpinBundleCost(
  requestedSpins: number,
  singleSpinPrice: number,
  useBundles: boolean,
  bundleSpins: number,
  bundlePrice: number
): SpinBundleBreakdown {
  const spins = Math.max(0, Math.floor(Number(requestedSpins) || 0));
  const single = Math.max(0, Number(singleSpinPrice) || 0);
  const bSpins = Math.max(1, Math.floor(Number(bundleSpins) || 1));
  const bPrice = Math.max(0, Number(bundlePrice) || 0);
  const singlesOnlyCost = spins * single;

  if (spins === 0) {
    return {
      requestedSpins: 0,
      bundlesBought: 0,
      singlesBought: 0,
      totalSpinsPurchased: 0,
      surplusSpins: 0,
      singlesOnlyCost: 0,
      optimizedCost: 0,
      diamondSavings: 0,
    };
  }

  if (!useBundles || bSpins <= 1 || bPrice >= bSpins * single) {
    return {
      requestedSpins: spins,
      bundlesBought: 0,
      singlesBought: spins,
      totalSpinsPurchased: spins,
      surplusSpins: 0,
      singlesOnlyCost,
      optimizedCost: singlesOnlyCost,
      diamondSavings: 0,
    };
  }

  let bestCost = singlesOnlyCost;
  let bestBundles = 0;
  let bestSingles = spins;
  let bestPurchased = spins;

  const maxBundles = Math.ceil(spins / bSpins);
  for (let b = 0; b <= maxBundles; b++) {
    const coveredByBundles = b * bSpins;
    const remSingles = Math.max(0, spins - coveredByBundles);
    const totalCost = b * bPrice + remSingles * single;
    const totalPurchased = coveredByBundles + remSingles;

    if (
      totalCost < bestCost ||
      (totalCost === bestCost && totalPurchased > bestPurchased)
    ) {
      bestCost = totalCost;
      bestBundles = b;
      bestSingles = remSingles;
      bestPurchased = totalPurchased;
    }
  }

  return {
    requestedSpins: spins,
    bundlesBought: bestBundles,
    singlesBought: bestSingles,
    totalSpinsPurchased: bestPurchased,
    surplusSpins: Math.max(0, bestPurchased - spins),
    singlesOnlyCost,
    optimizedCost: bestCost,
    diamondSavings: Math.max(0, singlesOnlyCost - bestCost),
  };
}

export interface FreeFireSpinInput {
  singleSpinPrice: number;
  bundleSpins: number;
  bundlePrice: number;
  useBundles: boolean;
  dropRatePercent: number;
  hasGuarantee: boolean;
  guaranteeSpins: number;
  spinsAlreadyDone: number;
  targetSpins: number;
  evoTargetLevel: 7 | 8;
  diamondsPerEvoToken: number;
}

export interface FreeFireSpinMilestoneRow {
  spins: number;
  rawOddsPct: number;
  effectiveOddsPct: number;
  hitsGuarantee: boolean;
  costPlan: SpinBundleBreakdown;
}

export interface FreeFireSpinResult {
  singleSpinPrice: number;
  bundleSpins: number;
  bundlePrice: number;
  useBundles: boolean;
  dropRatePercent: number;
  hasGuarantee: boolean;
  guaranteeSpins: number | null;
  spinsAlreadyDone: number;
  targetSpins: number;
  remainingSpinsToGuarantee: number | null;
  targetPlan: SpinBundleBreakdown;
  fullGuaranteePlan: SpinBundleBreakdown | null;
  remainingGuaranteePlan: SpinBundleBreakdown | null;
  pAtLeastOneInTargetPct: number;
  effectiveTargetSuccessPct: number;
  expectedSpinsNoPity: number | null;
  expectedDiamondsSinglesNoPity: number | null;
  expectedCostPlanNoPity: SpinBundleBreakdown | null;
  medianSpinsNoPity: number | null;
  evoTokensRequired: number;
  evoTokenDiamonds: number;
  combinedWorstCaseSinglesDiamonds: number | null;
  combinedWorstCaseOptimizedDiamonds: number | null;
  combinedRemainingOptimizedDiamonds: number | null;
  milestoneRows: FreeFireSpinMilestoneRow[];
}

export function calculateFreeFireSpinMetrics(
  raw: FreeFireSpinInput
): FreeFireSpinResult {
  const singleSpinPrice = Math.max(0, Number(raw.singleSpinPrice) || 0);
  const bundleSpins = Math.max(1, Math.floor(Number(raw.bundleSpins) || 1));
  const bundlePrice = Math.max(0, Number(raw.bundlePrice) || 0);
  const useBundles = Boolean(raw.useBundles);
  const dropRatePercent = Math.max(
    0,
    Math.min(100, Number(raw.dropRatePercent) || 0)
  );
  const hasGuarantee = Boolean(raw.hasGuarantee);
  const guaranteeSpins = hasGuarantee
    ? Math.max(1, Math.floor(Number(raw.guaranteeSpins) || 50))
    : null;
  const spinsAlreadyDone = Math.max(
    0,
    Math.floor(Number(raw.spinsAlreadyDone) || 0)
  );
  const targetSpins = Math.max(1, Math.floor(Number(raw.targetSpins) || 1));

  const remainingSpinsToGuarantee =
    guaranteeSpins !== null
      ? Math.max(0, guaranteeSpins - spinsAlreadyDone)
      : null;

  const targetPlan = computeSpinBundleCost(
    targetSpins,
    singleSpinPrice,
    useBundles,
    bundleSpins,
    bundlePrice
  );

  const fullGuaranteePlan =
    guaranteeSpins !== null
      ? computeSpinBundleCost(
          guaranteeSpins,
          singleSpinPrice,
          useBundles,
          bundleSpins,
          bundlePrice
        )
      : null;

  const remainingGuaranteePlan =
    remainingSpinsToGuarantee !== null
      ? computeSpinBundleCost(
          remainingSpinsToGuarantee,
          singleSpinPrice,
          useBundles,
          bundleSpins,
          bundlePrice
        )
      : null;

  const p = dropRatePercent / 100;
  const pAtLeastOneInTargetPct =
    p >= 1 ? 100 : p <= 0 ? 0 : (1 - Math.pow(1 - p, targetSpins)) * 100;

  const effectiveTargetSuccessPct =
    remainingSpinsToGuarantee !== null &&
    targetSpins >= remainingSpinsToGuarantee
      ? 100
      : pAtLeastOneInTargetPct;

  const expectedSpinsNoPity = p > 0 ? 1 / p : null;
  const expectedDiamondsSinglesNoPity =
    expectedSpinsNoPity !== null ? expectedSpinsNoPity * singleSpinPrice : null;
  const expectedCostPlanNoPity =
    expectedSpinsNoPity !== null
      ? computeSpinBundleCost(
          Math.round(expectedSpinsNoPity),
          singleSpinPrice,
          useBundles,
          bundleSpins,
          bundlePrice
        )
      : null;

  const medianSpinsNoPity =
    p >= 1
      ? 1
      : p > 0
      ? Math.ceil(Math.log(0.5) / Math.log(1 - p))
      : null;

  // Combined §5 Evo Gun L1→L7 (1,450 tokens) or L1→L8 (2,150 tokens) cost
  const evoTargetLevel = raw.evoTargetLevel === 8 ? 8 : 7;
  const evoTokensRequired =
    FREE_FIRE_EVO_CUMULATIVE_BY_LEVEL[evoTargetLevel] ??
    FREE_FIRE_EVO_L1_TO_L7_TOKENS;
  const parsedRate = Number(raw.diamondsPerEvoToken);
  const diamondsPerEvoToken =
    Number.isFinite(parsedRate) && parsedRate >= 0
      ? parsedRate
      : FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN;
  const evoTokenDiamonds = Math.round(evoTokensRequired * diamondsPerEvoToken);

  const combinedWorstCaseSinglesDiamonds = fullGuaranteePlan
    ? fullGuaranteePlan.singlesOnlyCost + evoTokenDiamonds
    : null;
  const combinedWorstCaseOptimizedDiamonds = fullGuaranteePlan
    ? fullGuaranteePlan.optimizedCost + evoTokenDiamonds
    : null;
  const combinedRemainingOptimizedDiamonds = remainingGuaranteePlan
    ? remainingGuaranteePlan.optimizedCost + evoTokenDiamonds
    : null;

  const milestoneCandidates = Array.from(
    new Set(
      [
        1,
        5,
        10,
        11,
        20,
        25,
        35,
        44,
        50,
        guaranteeSpins ?? 50,
        targetSpins,
      ].filter((n) => n > 0 && n <= Math.max(100, targetSpins, guaranteeSpins ?? 50))
    )
  ).sort((a, b) => a - b);

  const milestoneRows: FreeFireSpinMilestoneRow[] = milestoneCandidates.map(
    (spins) => {
      const rawOddsPct =
        p >= 1 ? 100 : p <= 0 ? 0 : (1 - Math.pow(1 - p, spins)) * 100;
      const hitsGuarantee =
        remainingSpinsToGuarantee !== null &&
        spins >= remainingSpinsToGuarantee;
      const effectiveOddsPct = hitsGuarantee ? 100 : rawOddsPct;
      return {
        spins,
        rawOddsPct,
        effectiveOddsPct,
        hitsGuarantee,
        costPlan: computeSpinBundleCost(
          spins,
          singleSpinPrice,
          useBundles,
          bundleSpins,
          bundlePrice
        ),
      };
    }
  );

  return {
    singleSpinPrice,
    bundleSpins,
    bundlePrice,
    useBundles,
    dropRatePercent,
    hasGuarantee,
    guaranteeSpins,
    spinsAlreadyDone,
    targetSpins,
    remainingSpinsToGuarantee,
    targetPlan,
    fullGuaranteePlan,
    remainingGuaranteePlan,
    pAtLeastOneInTargetPct,
    effectiveTargetSuccessPct,
    expectedSpinsNoPity,
    expectedDiamondsSinglesNoPity,
    expectedCostPlanNoPity,
    medianSpinsNoPity,
    evoTokensRequired,
    evoTokenDiamonds,
    combinedWorstCaseSinglesDiamonds,
    combinedWorstCaseOptimizedDiamonds,
    combinedRemainingOptimizedDiamonds,
    milestoneRows,
  };
}

// ============================================================================
// §14 — RANK PUSH PLANNER (BR RANKED)
// Agreed sub-tier floors across Dot Esports + freefirehub + gamesroid.
// No public per-match RP formula exists; planner uses user-entered avg RP/match.
// Grandmaster = Top 300 in region (live leaderboard value — NEVER hardcoded RP).
// ============================================================================

export interface FreeFireBrRankTier {
  id: string;
  tierGroup:
    | 'Bronze'
    | 'Silver'
    | 'Gold'
    | 'Platinum'
    | 'Diamond'
    | 'Heroic'
    | 'Master';
  label: string;
  floorRp: number;
  nextTierFloorRp: number | null;
  spanLabel: string;
  notes: string;
}

export const FREE_FIRE_BR_RANK_TIERS: ReadonlyArray<FreeFireBrRankTier> = [
  {
    id: 'bronze-1',
    tierGroup: 'Bronze',
    label: 'Bronze I',
    floorRp: 1000,
    nextTierFloorRp: 1100,
    spanLabel: '1,000 – 1,099 (Bronze overall 1,000–1,299)',
    notes: 'Starting BR Ranked floor',
  },
  {
    id: 'bronze-2',
    tierGroup: 'Bronze',
    label: 'Bronze II',
    floorRp: 1100,
    nextTierFloorRp: 1200,
    spanLabel: '1,100 – 1,199',
    notes: 'Bronze tier progression',
  },
  {
    id: 'bronze-3',
    tierGroup: 'Bronze',
    label: 'Bronze III',
    floorRp: 1200,
    nextTierFloorRp: 1300,
    spanLabel: '1,200 – 1,299',
    notes: 'Final Bronze division',
  },
  {
    id: 'silver-1',
    tierGroup: 'Silver',
    label: 'Silver I',
    floorRp: 1300,
    nextTierFloorRp: 1400,
    spanLabel: '1,300 – 1,399 (Silver overall 1,300–1,599)',
    notes: 'Silver entry tier',
  },
  {
    id: 'silver-2',
    tierGroup: 'Silver',
    label: 'Silver II',
    floorRp: 1400,
    nextTierFloorRp: 1500,
    spanLabel: '1,400 – 1,499',
    notes: 'Silver tier progression',
  },
  {
    id: 'silver-3',
    tierGroup: 'Silver',
    label: 'Silver III',
    floorRp: 1500,
    nextTierFloorRp: 1600,
    spanLabel: '1,500 – 1,599',
    notes: 'Final Silver division',
  },
  {
    id: 'gold-1',
    tierGroup: 'Gold',
    label: 'Gold I',
    floorRp: 1600,
    nextTierFloorRp: 1725,
    spanLabel: '1,600 – 1,724 (Gold overall 1,600–2,099)',
    notes: '125 RP step between Gold divisions',
  },
  {
    id: 'gold-2',
    tierGroup: 'Gold',
    label: 'Gold II',
    floorRp: 1725,
    nextTierFloorRp: 1850,
    spanLabel: '1,725 – 1,849',
    notes: '125 RP step',
  },
  {
    id: 'gold-3',
    tierGroup: 'Gold',
    label: 'Gold III',
    floorRp: 1850,
    nextTierFloorRp: 1975,
    spanLabel: '1,850 – 1,974',
    notes: '125 RP step',
  },
  {
    id: 'gold-4',
    tierGroup: 'Gold',
    label: 'Gold IV',
    floorRp: 1975,
    nextTierFloorRp: 2100,
    spanLabel: '1,975 – 2,099',
    notes: 'Final Gold division before Platinum',
  },
  {
    id: 'platinum-1',
    tierGroup: 'Platinum',
    label: 'Platinum I',
    floorRp: 2100,
    nextTierFloorRp: 2225,
    spanLabel: '2,100 – 2,224 (Platinum overall 2,100–2,599)',
    notes: '125 RP step between Platinum divisions',
  },
  {
    id: 'platinum-2',
    tierGroup: 'Platinum',
    label: 'Platinum II',
    floorRp: 2225,
    nextTierFloorRp: 2350,
    spanLabel: '2,225 – 2,349',
    notes: '125 RP step',
  },
  {
    id: 'platinum-3',
    tierGroup: 'Platinum',
    label: 'Platinum III',
    floorRp: 2350,
    nextTierFloorRp: 2475,
    spanLabel: '2,350 – 2,474',
    notes: '125 RP step',
  },
  {
    id: 'platinum-4',
    tierGroup: 'Platinum',
    label: 'Platinum IV',
    floorRp: 2475,
    nextTierFloorRp: 2600,
    spanLabel: '2,475 – 2,599',
    notes: 'Final Platinum division before Diamond',
  },
  {
    id: 'diamond-1',
    tierGroup: 'Diamond',
    label: 'Diamond I',
    floorRp: 2600,
    nextTierFloorRp: 2750,
    spanLabel: '2,600 – 2,749 (Diamond overall 2,600–3,199)',
    notes: '150 RP step between Diamond divisions',
  },
  {
    id: 'diamond-2',
    tierGroup: 'Diamond',
    label: 'Diamond II',
    floorRp: 2750,
    nextTierFloorRp: 2900,
    spanLabel: '2,750 – 2,899',
    notes: '150 RP step',
  },
  {
    id: 'diamond-3',
    tierGroup: 'Diamond',
    label: 'Diamond III',
    floorRp: 2900,
    nextTierFloorRp: 3050,
    spanLabel: '2,900 – 3,049',
    notes: '150 RP step',
  },
  {
    id: 'diamond-4',
    tierGroup: 'Diamond',
    label: 'Diamond IV',
    floorRp: 3050,
    nextTierFloorRp: 3200,
    spanLabel: '3,050 – 3,199',
    notes: 'Final division before Heroic (3,200 RP)',
  },
  {
    id: 'heroic',
    tierGroup: 'Heroic',
    label: 'Heroic',
    floorRp: 3200,
    nextTierFloorRp: 6000,
    spanLabel: '3,200 – 5,999 (Single tier; Heroic Stars above 3,200)',
    notes: 'Single tier — no sub-divisions (stars track progression above 3,200)',
  },
  {
    id: 'master',
    tierGroup: 'Master',
    label: 'Master',
    floorRp: 6000,
    nextTierFloorRp: null,
    spanLabel: '6,000+ RP',
    notes: 'Top static RP milestone; Grandmaster requires Top 300 in region (live leaderboard)',
  },
];

export const FREE_FIRE_RANK_NOTES = {
  grandmasterGateNote:
    'Grandmaster Gate: Grandmaster is awarded exclusively to the Top 300 players on your regional live leaderboard — there is NO fixed RP floor for Grandmaster.',
  noPublicFormulaNote:
    'No Public RP Formula: Garena does not publish an official per-match BR Ranked RP equation. Match and time projections strictly use your own average RP per match.',
  floorAgreementNote:
    'Source Verification: Sub-tier floors from Bronze I (1,000) through Master (6,000) agree across Dot Esports, freefirehub sub-tier floors, and gamesroid. Note that freefirehub’s range column conflicts with its floors in places; the verified floors are used here.',
  heroicSingleTierNote:
    'Heroic (3,200+) is a single tier with no sub-divisions; progression above 3,200 earns Heroic Stars until reaching Master at 6,000+ RP.',
} as const;

export interface FreeFireRankLookupResult {
  currentRp: number;
  currentTier: FreeFireBrRankTier | null;
  belowBronze: boolean;
  nextTier: FreeFireBrRankTier | null;
  rpToNextTier: number | null;
  progressWithinTierPct: number;
  statusLabel: string;
}

export function lookupBrRankTier(rawRp: number): FreeFireRankLookupResult {
  const currentRp = Math.max(0, Math.floor(Number(rawRp) || 0));

  if (currentRp < FREE_FIRE_BR_RANK_TIERS[0].floorRp) {
    const bronze1 = FREE_FIRE_BR_RANK_TIERS[0];
    return {
      currentRp,
      currentTier: null,
      belowBronze: true,
      nextTier: bronze1,
      rpToNextTier: bronze1.floorRp - currentRp,
      progressWithinTierPct: Math.max(
        0,
        Math.min(100, (currentRp / bronze1.floorRp) * 100)
      ),
      statusLabel: `Below Bronze I (${bronze1.floorRp - currentRp} RP below 1,000 floor)`,
    };
  }

  let currentIdx = 0;
  for (let i = FREE_FIRE_BR_RANK_TIERS.length - 1; i >= 0; i--) {
    if (currentRp >= FREE_FIRE_BR_RANK_TIERS[i].floorRp) {
      currentIdx = i;
      break;
    }
  }

  const currentTier = FREE_FIRE_BR_RANK_TIERS[currentIdx];
  const nextTier =
    currentIdx + 1 < FREE_FIRE_BR_RANK_TIERS.length
      ? FREE_FIRE_BR_RANK_TIERS[currentIdx + 1]
      : null;

  const rpToNextTier = nextTier ? Math.max(0, nextTier.floorRp - currentRp) : null;
  let progressWithinTierPct = 100;
  if (nextTier) {
    const span = nextTier.floorRp - currentTier.floorRp;
    progressWithinTierPct =
      span > 0
        ? Math.max(0, Math.min(100, ((currentRp - currentTier.floorRp) / span) * 100))
        : 100;
  }

  const statusLabel = nextTier
    ? `${currentTier.label} (${rpToNextTier} ${rpToNextTier === 1 ? 'point' : 'points'} below ${nextTier.label})`
    : `${currentTier.label} (6,000+ RP — eligible for regional Top 300 Grandmaster race)`;

  return {
    currentRp,
    currentTier,
    belowBronze: false,
    nextTier,
    rpToNextTier,
    progressWithinTierPct,
    statusLabel,
  };
}

export interface FreeFireRankPushInput {
  currentRp: number;
  targetRp: number;
  avgRpPerMatch: number;
  avgMinutesPerMatch: number;
  matchesPerDay: number;
}

export interface FreeFireRankMilestoneStep {
  tier: FreeFireBrRankTier;
  rpNeeded: number;
  matchesNeeded: number | null;
  estimatedMinutes: number | null;
  estimatedHours: number | null;
  alreadyReached: boolean;
}

export interface FreeFireRankPushResult {
  lookup: FreeFireRankLookupResult;
  targetLookup: FreeFireRankLookupResult;
  targetRp: number;
  avgRpPerMatch: number;
  avgMinutesPerMatch: number;
  matchesPerDay: number;
  rpNeeded: number;
  alreadyAtTarget: boolean;
  matchesNeeded: number | null;
  estimatedMinutes: number | null;
  estimatedHours: number | null;
  estimatedDays: number | null;
  intermediateSteps: FreeFireRankMilestoneStep[];
}

export function calculateFreeFireRankPush(
  raw: FreeFireRankPushInput
): FreeFireRankPushResult {
  const currentRp = Math.max(0, Math.floor(Number(raw.currentRp) || 0));
  const targetRp = Math.max(0, Math.floor(Number(raw.targetRp) || 0));
  const avgRpPerMatch = Math.max(0, Number(raw.avgRpPerMatch) || 0);
  const avgMinutesPerMatch = Math.max(1, Number(raw.avgMinutesPerMatch) || 12);
  const matchesPerDay = Math.max(1, Math.floor(Number(raw.matchesPerDay) || 5));

  const lookup = lookupBrRankTier(currentRp);
  const targetLookup = lookupBrRankTier(targetRp);

  const rpNeeded = Math.max(0, targetRp - currentRp);
  const alreadyAtTarget = currentRp >= targetRp;

  const matchesNeeded =
    rpNeeded === 0
      ? 0
      : avgRpPerMatch > 0
      ? Math.ceil(rpNeeded / avgRpPerMatch)
      : null;

  const estimatedMinutes =
    matchesNeeded !== null ? matchesNeeded * avgMinutesPerMatch : null;
  const estimatedHours =
    estimatedMinutes !== null ? estimatedMinutes / 60 : null;
  const estimatedDays =
    matchesNeeded !== null ? matchesNeeded / matchesPerDay : null;

  const intermediateSteps: FreeFireRankMilestoneStep[] = FREE_FIRE_BR_RANK_TIERS.filter(
    (t) => t.floorRp > currentRp && t.floorRp <= targetRp
  ).map((tier) => {
    const stepRpNeeded = Math.max(0, tier.floorRp - currentRp);
    const stepMatches =
      avgRpPerMatch > 0 ? Math.ceil(stepRpNeeded / avgRpPerMatch) : null;
    const stepMinutes =
      stepMatches !== null ? stepMatches * avgMinutesPerMatch : null;
    const stepHours = stepMinutes !== null ? stepMinutes / 60 : null;
    return {
      tier,
      rpNeeded: stepRpNeeded,
      matchesNeeded: stepMatches,
      estimatedMinutes: stepMinutes,
      estimatedHours: stepHours,
      alreadyReached: false,
    };
  });

  return {
    lookup,
    targetLookup,
    targetRp,
    avgRpPerMatch,
    avgMinutesPerMatch,
    matchesPerDay,
    rpNeeded,
    alreadyAtTarget,
    matchesNeeded,
    estimatedMinutes,
    estimatedHours,
    estimatedDays,
    intermediateSteps,
  };
}
