/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type HsrBannerType = 'character' | 'light-cone';

export type WarpRarity = 3 | 4 | 5;

export interface HsrBannerConfig {
  id: HsrBannerType;
  name: string;
  shortName: string;
  baseRate5Star: number;
  softPityStart: number;
  softPityStep: number;
  hardPity: number;
  featuredChance: number;
  rateSplitLabel: string;
  worstCaseFeatured: number;
  baseRate4Star: number;
  hardPity4Star: number;
}

export const STELLAR_JADE_PER_WARP = 160;

export const HSR_BANNERS: Record<HsrBannerType, HsrBannerConfig> = {
  character: {
    id: 'character',
    name: 'Character Event Warp',
    shortName: 'Character Event',
    baseRate5Star: 0.006,
    softPityStart: 74,
    softPityStep: 0.06,
    hardPity: 90,
    featuredChance: 0.5,
    rateSplitLabel: '50/50',
    worstCaseFeatured: 180,
    baseRate4Star: 0.051,
    hardPity4Star: 10
  },
  'light-cone': {
    id: 'light-cone',
    name: 'Light Cone Event Warp',
    shortName: 'Light Cone Event',
    baseRate5Star: 0.008,
    softPityStart: 66,
    softPityStep: 0.07,
    hardPity: 80,
    featuredChance: 0.75,
    rateSplitLabel: '75/25',
    worstCaseFeatured: 160,
    baseRate4Star: 0.066,
    hardPity4Star: 10
  }
};

export interface WarpPullResult {
  id: number;
  banner: HsrBannerType;
  rarity: WarpRarity;
  isFeatured: boolean | null;
  label: string;
  categoryTag: string;
  pityAtDrop: number;
}

export interface BannerPityState {
  pity5: number;
  pity4: number;
  guaranteedFeatured: boolean;
  warpsUsed: number;
  featured5Count: number;
  standard5Count: number;
  fourStarCount: number;
  threeStarCount: number;
}

export interface HsrWarpSimulatorState {
  banners: Record<HsrBannerType, BannerPityState>;
  latestBatch: WarpPullResult[];
  fiveStarLog: WarpPullResult[];
  totalPullCounter: number;
}

export function createInitialBannerState(): BannerPityState {
  return {
    pity5: 0,
    pity4: 0,
    guaranteedFeatured: false,
    warpsUsed: 0,
    featured5Count: 0,
    standard5Count: 0,
    fourStarCount: 0,
    threeStarCount: 0
  };
}

export function createInitialSimulatorState(): HsrWarpSimulatorState {
  return {
    banners: {
      character: createInitialBannerState(),
      'light-cone': createInitialBannerState()
    },
    latestBatch: [],
    fiveStarLog: [],
    totalPullCounter: 0
  };
}

/**
 * Computes exact single-warp 5-star probability for warp number `warpIndex` (1-indexed since last 5-star).
 */
export function get5StarProbability(banner: HsrBannerType, warpIndex: number): number {
  const cfg = HSR_BANNERS[banner];
  if (warpIndex >= cfg.hardPity) return 1;
  if (warpIndex >= cfg.softPityStart) {
    return Math.min(1, cfg.baseRate5Star + cfg.softPityStep * (warpIndex - cfg.softPityStart + 1));
  }
  return cfg.baseRate5Star;
}

/**
 * Executes a single warp on the chosen banner using exact HSR pity and featured rate rules.
 */
export function simulateSingleWarp(
  state: HsrWarpSimulatorState,
  banner: HsrBannerType,
  rng: () => number = Math.random
): HsrWarpSimulatorState {
  const cfg = HSR_BANNERS[banner];
  const prevBanner = state.banners[banner];

  const nextPity5 = prevBanner.pity5 + 1;
  const nextPity4 = prevBanner.pity4 + 1;
  const rate5 = get5StarProbability(banner, nextPity5);
  const rate4 = nextPity4 >= cfg.hardPity4Star ? 1 - rate5 : cfg.baseRate4Star;

  const roll = rng();
  const nextCounter = state.totalPullCounter + 1;

  let pullResult: WarpPullResult;
  let updatedBanner: BannerPityState;

  if (roll < rate5) {
    const isFeatured = prevBanner.guaranteedFeatured ? true : rng() < cfg.featuredChance;
    const itemNoun = banner === 'character' ? 'Character' : 'Light Cone';
    pullResult = {
      id: nextCounter,
      banner,
      rarity: 5,
      isFeatured,
      label: isFeatured ? `5★ Featured ${itemNoun}` : `5★ Standard ${itemNoun}`,
      categoryTag: isFeatured ? 'Featured' : 'Standard',
      pityAtDrop: nextPity5
    };
    updatedBanner = {
      ...prevBanner,
      pity5: 0,
      pity4: Math.min(cfg.hardPity4Star - 1, nextPity4),
      guaranteedFeatured: !isFeatured,
      warpsUsed: prevBanner.warpsUsed + 1,
      featured5Count: prevBanner.featured5Count + (isFeatured ? 1 : 0),
      standard5Count: prevBanner.standard5Count + (isFeatured ? 0 : 1)
    };
  } else if (roll < rate5 + rate4) {
    pullResult = {
      id: nextCounter,
      banner,
      rarity: 4,
      isFeatured: null,
      label: '4★ Character / Light Cone',
      categoryTag: '4-Star',
      pityAtDrop: nextPity4
    };
    updatedBanner = {
      ...prevBanner,
      pity5: nextPity5,
      pity4: 0,
      warpsUsed: prevBanner.warpsUsed + 1,
      fourStarCount: prevBanner.fourStarCount + 1
    };
  } else {
    pullResult = {
      id: nextCounter,
      banner,
      rarity: 3,
      isFeatured: null,
      label: '3★ Light Cone',
      categoryTag: '3-Star',
      pityAtDrop: nextPity5
    };
    updatedBanner = {
      ...prevBanner,
      pity5: nextPity5,
      pity4: nextPity4,
      warpsUsed: prevBanner.warpsUsed + 1,
      threeStarCount: prevBanner.threeStarCount + 1
    };
  }

  return {
    banners: {
      ...state.banners,
      [banner]: updatedBanner
    },
    latestBatch: [...state.latestBatch, pullResult],
    fiveStarLog: pullResult.rarity === 5 ? [pullResult, ...state.fiveStarLog] : state.fiveStarLog,
    totalPullCounter: nextCounter
  };
}

/**
 * Runs a batch of `count` warps (1 or 10), updating latestBatch to hold only this batch's pulls.
 */
export function simulateWarpBatch(
  state: HsrWarpSimulatorState,
  banner: HsrBannerType,
  count: 1 | 10,
  rng: () => number = Math.random
): HsrWarpSimulatorState {
  let current: HsrWarpSimulatorState = {
    ...state,
    latestBatch: []
  };
  for (let i = 0; i < count; i++) {
    current = simulateSingleWarp(current, banner, rng);
  }
  return current;
}

// ============================================================================
// Tool 2: Honkai: Star Rail Pity & Warp Calculator (10,000-run Monte Carlo)
// ============================================================================

export const MONTE_CARLO_RUNS = 10000;

export interface HsrPityCalcInput {
  banner: HsrBannerType;
  currentPity: number;
  guaranteedFeatured: boolean;
  targetCopies: number;
  stellarJade: number;
  passes: number;
  seed?: number;
}

export interface HsrPityPercentile {
  label: string;
  warps: number;
  jade: number;
}

export interface HsrPityCalcResult {
  availableWarps: number;
  leftoverJade: number;
  worstCaseWarps: number;
  worstCaseJade: number;
  warpsDeltaVsWorstCase: number; // positive = surplus, negative = shortfall
  successChancePct: number;
  successCount: number;
  runs: number;
  averageWarps: number;
  medianWarps: number;
  p90Warps: number;
  percentiles: HsrPityPercentile[];
}

/**
 * Fast deterministic 32-bit PRNG (Mulberry32) so identical inputs stay stable
 * across re-renders while still allowing user-triggered re-simulations.
 */
function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Calculates exact deterministic worst-case warps needed to guarantee `targetCopies`
 * featured 5-stars on the chosen banner given current pity and guarantee status.
 */
export function calculateWorstCaseWarps(
  banner: HsrBannerType,
  currentPity: number,
  guaranteedFeatured: boolean,
  targetCopies: number
): number {
  const cfg = HSR_BANNERS[banner];
  const clampedPity = Math.max(0, Math.min(cfg.hardPity - 1, Math.floor(currentPity)));
  const copies = Math.max(1, Math.floor(targetCopies));

  const firstCopyWorst = guaranteedFeatured
    ? cfg.hardPity - clampedPity
    : cfg.hardPity - clampedPity + cfg.hardPity;

  const extraCopiesWorst = (copies - 1) * (cfg.hardPity * 2);
  return firstCopyWorst + extraCopiesWorst;
}

/**
 * Runs a single Monte Carlo trial counting warps required to obtain `targetCopies`
 * featured 5-stars from the given starting pity and guarantee state.
 */
export function simulateWarpsForTargetCopies(
  banner: HsrBannerType,
  startPity: number,
  startGuaranteed: boolean,
  targetCopies: number,
  rng: () => number,
  probTable?: number[]
): number {
  const cfg = HSR_BANNERS[banner];
  const table =
    probTable ??
    Array.from({ length: cfg.hardPity + 1 }, (_, i) => (i === 0 ? 0 : get5StarProbability(banner, i)));

  let pity = Math.max(0, Math.min(cfg.hardPity - 1, Math.floor(startPity)));
  let guaranteed = startGuaranteed;
  let featuredObtained = 0;
  let warps = 0;

  while (featuredObtained < targetCopies) {
    pity += 1;
    warps += 1;

    if (rng() < table[pity]) {
      pity = 0;
      if (guaranteed || rng() < cfg.featuredChance) {
        featuredObtained += 1;
        guaranteed = false;
      } else {
        guaranteed = true;
      }
    }
  }

  return warps;
}

/**
 * Runs `runs` (default 10,000) Monte Carlo simulations using exact HSR pity & 50/50 or 75/25 rules.
 */
export function runHsrPityMonteCarlo(
  input: HsrPityCalcInput,
  runs: number = MONTE_CARLO_RUNS
): HsrPityCalcResult {
  const cfg = HSR_BANNERS[input.banner];
  const maxCopies = input.banner === 'character' ? 7 : 5;
  const targetCopies = Math.max(1, Math.min(maxCopies, Math.floor(input.targetCopies)));
  const currentPity = Math.max(0, Math.min(cfg.hardPity - 1, Math.floor(input.currentPity)));
  const stellarJade = Math.max(0, Math.floor(input.stellarJade));
  const passes = Math.max(0, Math.floor(input.passes));

  const availableWarps = passes + Math.floor(stellarJade / STELLAR_JADE_PER_WARP);
  const leftoverJade = stellarJade % STELLAR_JADE_PER_WARP;

  const worstCaseWarps = calculateWorstCaseWarps(
    input.banner,
    currentPity,
    input.guaranteedFeatured,
    targetCopies
  );
  const worstCaseJade = worstCaseWarps * STELLAR_JADE_PER_WARP;

  const probTable = Array.from({ length: cfg.hardPity + 1 }, (_, i) =>
    i === 0 ? 0 : get5StarProbability(input.banner, i)
  );

  const seed = input.seed ?? 20261129;
  const rng = createMulberry32(seed);
  const results = new Int32Array(runs);
  let successCount = 0;
  let totalWarpsSum = 0;

  for (let i = 0; i < runs; i++) {
    const needed = simulateWarpsForTargetCopies(
      input.banner,
      currentPity,
      input.guaranteedFeatured,
      targetCopies,
      rng,
      probTable
    );
    results[i] = needed;
    totalWarpsSum += needed;
    if (needed <= availableWarps) {
      successCount += 1;
    }
  }

  results.sort();
  const atPct = (p: number) => results[Math.min(runs - 1, Math.max(0, Math.floor(runs * p)))];

  const medianWarps = atPct(0.5);
  const p90Warps = atPct(0.9);

  return {
    availableWarps,
    leftoverJade,
    worstCaseWarps,
    worstCaseJade,
    warpsDeltaVsWorstCase: availableWarps - worstCaseWarps,
    successChancePct: (successCount / runs) * 100,
    successCount,
    runs,
    averageWarps: totalWarpsSum / runs,
    medianWarps,
    p90Warps,
    percentiles: [
      { label: '25th Percentile (Lucky)', warps: atPct(0.25), jade: atPct(0.25) * STELLAR_JADE_PER_WARP },
      { label: '50th Percentile (Median)', warps: medianWarps, jade: medianWarps * STELLAR_JADE_PER_WARP },
      { label: '75th Percentile', warps: atPct(0.75), jade: atPct(0.75) * STELLAR_JADE_PER_WARP },
      { label: '90th Percentile (Safe)', warps: p90Warps, jade: p90Warps * STELLAR_JADE_PER_WARP },
      { label: '99th Percentile', warps: atPct(0.99), jade: atPct(0.99) * STELLAR_JADE_PER_WARP }
    ]
  };
}

// ============================================================================
// Tool 3: Honkai: Star Rail Stellar Jade Planner
// ============================================================================

export const DEFAULT_DAILY_JADE_INCOME = 60;
export const EXPRESS_SUPPLY_PASS_DAILY_JADE = 90;
export const CHARACTER_GUARANTEE_JADE = 28800; // 180 warps × 160 Jade
export const LIGHT_CONE_GUARANTEE_JADE = 25600; // 160 warps × 160 Jade

export interface StellarJadePlannerInput {
  currentJade: number;
  days: number;
  dailyJadeIncome: number;
  monthlyCardOn: boolean;
  otherDailyIncome: number;
}

export interface JadeGoalCoverage {
  targetJade: number;
  targetWarps: number;
  covered: boolean;
  deltaJade: number; // >= 0 surplus, < 0 shortfall
  extraDaysNeeded: number | null;
}

export interface StellarJadePlannerResult {
  currentJade: number;
  days: number;
  dailyBase: number;
  monthlyCardDaily: number;
  otherDaily: number;
  totalDailyRate: number;
  projectedEarnedJade: number;
  totalJade: number;
  totalWarpsExact: number;
  totalWarpsWhole: number;
  leftoverJade: number;
  characterGuarantee: JadeGoalCoverage;
  lightConeGuarantee: JadeGoalCoverage;
}

function evaluateJadeGoal(
  totalJade: number,
  targetJade: number,
  totalDailyRate: number
): JadeGoalCoverage {
  const deltaJade = totalJade - targetJade;
  const covered = deltaJade >= 0;
  const extraDaysNeeded =
    covered ? 0 : totalDailyRate > 0 ? Math.ceil(Math.abs(deltaJade) / totalDailyRate) : null;

  return {
    targetJade,
    targetWarps: targetJade / STELLAR_JADE_PER_WARP,
    covered,
    deltaJade,
    extraDaysNeeded
  };
}

export function calculateStellarJadePlan(input: StellarJadePlannerInput): StellarJadePlannerResult {
  const currentJade = Math.max(0, Math.floor(input.currentJade));
  const days = Math.max(0, Math.floor(input.days));
  const dailyBase = Math.max(0, input.dailyJadeIncome);
  const monthlyCardDaily = input.monthlyCardOn ? EXPRESS_SUPPLY_PASS_DAILY_JADE : 0;
  const otherDaily = Math.max(0, input.otherDailyIncome);

  const totalDailyRate = dailyBase + monthlyCardDaily + otherDaily;
  const projectedEarnedJade = Math.round(days * totalDailyRate);
  const totalJade = currentJade + projectedEarnedJade;
  const totalWarpsExact = totalJade / STELLAR_JADE_PER_WARP;
  const totalWarpsWhole = Math.floor(totalWarpsExact);
  const leftoverJade = totalJade % STELLAR_JADE_PER_WARP;

  return {
    currentJade,
    days,
    dailyBase,
    monthlyCardDaily,
    otherDaily,
    totalDailyRate,
    projectedEarnedJade,
    totalJade,
    totalWarpsExact,
    totalWarpsWhole,
    leftoverJade,
    characterGuarantee: evaluateJadeGoal(totalJade, CHARACTER_GUARANTEE_JADE, totalDailyRate),
    lightConeGuarantee: evaluateJadeGoal(totalJade, LIGHT_CONE_GUARANTEE_JADE, totalDailyRate)
  };
}

