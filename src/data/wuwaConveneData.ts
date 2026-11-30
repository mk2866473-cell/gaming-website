/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type WuwaBannerType = 'resonator' | 'weapon';

export type ConveneRarity = 3 | 4 | 5;

export interface WuwaBannerConfig {
  id: WuwaBannerType;
  name: string;
  shortName: string;
  tideName: string;
  baseRate5Star: number;
  softPityEstimateStart: number;
  hardPity: number;
  featuredChance: number;
  rateSplitLabel: string;
  worstCaseFeatured: number;
  baseRate4Star: number;
  hardPity4Star: number;
}

export const ASTRITE_PER_CONVENE = 160;

export const WUWA_BANNERS: Record<WuwaBannerType, WuwaBannerConfig> = {
  resonator: {
    id: 'resonator',
    name: 'Featured Resonator Convene',
    shortName: 'Featured Resonator',
    tideName: 'Radiant Tide',
    baseRate5Star: 0.008,
    softPityEstimateStart: 66,
    hardPity: 80,
    featuredChance: 0.5,
    rateSplitLabel: '50/50',
    worstCaseFeatured: 160,
    baseRate4Star: 0.06,
    hardPity4Star: 10
  },
  weapon: {
    id: 'weapon',
    name: 'Featured Weapon Convene',
    shortName: 'Featured Weapon',
    tideName: 'Forging Tide',
    baseRate5Star: 0.008,
    softPityEstimateStart: 66,
    hardPity: 80,
    featuredChance: 1.0,
    rateSplitLabel: '100% Featured',
    worstCaseFeatured: 80,
    baseRate4Star: 0.06,
    hardPity4Star: 10
  }
};

export interface ConvenePullResult {
  id: number;
  banner: WuwaBannerType;
  rarity: ConveneRarity;
  isFeatured: boolean | null;
  label: string;
  rarityTag: string;
  pityAtDrop: number;
}

export interface WuwaBannerPityState {
  pity5: number;
  pity4: number;
  guaranteedFeatured: boolean;
  convenesUsed: number;
  featured5Count: number;
  standard5Count: number;
  fourStarCount: number;
  threeStarCount: number;
}

export interface WuwaConveneSimulatorState {
  banners: Record<WuwaBannerType, WuwaBannerPityState>;
  latestBatch: ConvenePullResult[];
  fiveStarLog: ConvenePullResult[];
  totalPullCounter: number;
}

export function createInitialWuwaBannerState(): WuwaBannerPityState {
  return {
    pity5: 0,
    pity4: 0,
    guaranteedFeatured: false,
    convenesUsed: 0,
    featured5Count: 0,
    standard5Count: 0,
    fourStarCount: 0,
    threeStarCount: 0
  };
}

export function createInitialWuwaSimulatorState(): WuwaConveneSimulatorState {
  return {
    banners: {
      resonator: createInitialWuwaBannerState(),
      weapon: createInitialWuwaBannerState()
    },
    latestBatch: [],
    fiveStarLog: [],
    totalPullCounter: 0
  };
}

/**
 * Computes single-convene 5-star probability for 1-indexed pull `pullIndex` since last 5-star.
 * Pulls 1-65 use the verified 0.8% base rate; pulls 66-79 use a community-estimated
 * linear ramp reaching 100% at hard pity (pull 80).
 */
export function getWuwa5StarProbability(banner: WuwaBannerType, pullIndex: number): number {
  const cfg = WUWA_BANNERS[banner];
  if (pullIndex >= cfg.hardPity) return 1;
  if (pullIndex >= cfg.softPityEstimateStart) {
    const steps = cfg.hardPity - (cfg.softPityEstimateStart - 1); // 15 steps from pull 65 -> 80
    const stepSize = (1 - cfg.baseRate5Star) / steps;
    return Math.min(1, cfg.baseRate5Star + stepSize * (pullIndex - cfg.softPityEstimateStart + 1));
  }
  return cfg.baseRate5Star;
}

/**
 * Executes one convene on the selected banner mode while maintaining separate per-banner pity.
 */
export function simulateSingleConvene(
  state: WuwaConveneSimulatorState,
  banner: WuwaBannerType,
  rng: () => number = Math.random
): WuwaConveneSimulatorState {
  const cfg = WUWA_BANNERS[banner];
  const prevBanner = state.banners[banner];

  const nextPity5 = prevBanner.pity5 + 1;
  const nextPity4 = prevBanner.pity4 + 1;
  const rate5 = getWuwa5StarProbability(banner, nextPity5);
  const rate4 = nextPity4 >= cfg.hardPity4Star ? 1 - rate5 : cfg.baseRate4Star;

  const roll = rng();
  const nextCounter = state.totalPullCounter + 1;

  let pullResult: ConvenePullResult;
  let updatedBanner: WuwaBannerPityState;

  if (roll < rate5) {
    const isFeatured =
      banner === 'weapon' || prevBanner.guaranteedFeatured ? true : rng() < cfg.featuredChance;

    const label =
      banner === 'weapon'
        ? 'Featured 5-star Weapon'
        : isFeatured
          ? 'Featured 5-star Resonator'
          : 'Standard 5-star Resonator';

    pullResult = {
      id: nextCounter,
      banner,
      rarity: 5,
      isFeatured,
      label,
      rarityTag: isFeatured ? 'Featured 5-star' : 'Standard 5-star',
      pityAtDrop: nextPity5
    };

    updatedBanner = {
      ...prevBanner,
      pity5: 0,
      pity4: Math.min(cfg.hardPity4Star - 1, nextPity4),
      guaranteedFeatured: banner === 'weapon' ? false : !isFeatured,
      convenesUsed: prevBanner.convenesUsed + 1,
      featured5Count: prevBanner.featured5Count + (isFeatured ? 1 : 0),
      standard5Count: prevBanner.standard5Count + (isFeatured ? 0 : 1)
    };
  } else if (roll < rate5 + rate4) {
    pullResult = {
      id: nextCounter,
      banner,
      rarity: 4,
      isFeatured: null,
      label: '4-star Resonator / Weapon',
      rarityTag: '4-star',
      pityAtDrop: nextPity4
    };

    updatedBanner = {
      ...prevBanner,
      pity5: nextPity5,
      pity4: 0,
      convenesUsed: prevBanner.convenesUsed + 1,
      fourStarCount: prevBanner.fourStarCount + 1
    };
  } else {
    pullResult = {
      id: nextCounter,
      banner,
      rarity: 3,
      isFeatured: null,
      label: '3-star Weapon',
      rarityTag: '3-star',
      pityAtDrop: nextPity5
    };

    updatedBanner = {
      ...prevBanner,
      pity5: nextPity5,
      pity4: nextPity4,
      convenesUsed: prevBanner.convenesUsed + 1,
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
 * Executes a batch of 1 or 10 convenes on the selected banner mode.
 */
export function simulateConveneBatch(
  state: WuwaConveneSimulatorState,
  banner: WuwaBannerType,
  count: 1 | 10,
  rng: () => number = Math.random
): WuwaConveneSimulatorState {
  let current: WuwaConveneSimulatorState = {
    ...state,
    latestBatch: []
  };
  for (let i = 0; i < count; i++) {
    current = simulateSingleConvene(current, banner, rng);
  }
  return current;
}
