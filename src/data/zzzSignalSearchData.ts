/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ZzzChannelType = 'exclusive' | 'w-engine';

export type SignalRarity = 'B' | 'A' | 'S';

export interface ZzzChannelConfig {
  id: ZzzChannelType;
  name: string;
  shortName: string;
  tapeName: string;
  baseRateSRank: number;
  softPityApproxRange: string;
  softPityModelStart: number;
  softPityModelStep: number;
  softPityModelLabel: string;
  hardPity: number;
  featuredChance: number;
  rateSplitLabel: string;
  worstCaseFeatured: number;
  baseRateARank: number;
  hardPityARank: number;
}

export const POLYCHROME_PER_SEARCH = 160;

export const ZZZ_CHANNELS: Record<ZzzChannelType, ZzzChannelConfig> = {
  exclusive: {
    id: 'exclusive',
    name: 'Exclusive Channel',
    shortName: 'Exclusive',
    tapeName: 'Encrypted Master Tape',
    baseRateSRank: 0.006,
    softPityApproxRange: '74–75',
    softPityModelStart: 74,
    softPityModelStep: 0.06,
    softPityModelLabel: '+6 pts/pull from 74',
    hardPity: 90,
    featuredChance: 0.5,
    rateSplitLabel: '50/50',
    worstCaseFeatured: 180,
    baseRateARank: 0.094,
    hardPityARank: 10
  },
  'w-engine': {
    id: 'w-engine',
    name: 'W-Engine Channel',
    shortName: 'W-Engine',
    tapeName: 'Encrypted Master Tape',
    baseRateSRank: 0.01,
    softPityApproxRange: '64–65',
    softPityModelStart: 65,
    softPityModelStep: 0.07,
    softPityModelLabel: '+7 pts/pull from 65',
    hardPity: 80,
    featuredChance: 0.75,
    rateSplitLabel: '75/25',
    worstCaseFeatured: 160,
    baseRateARank: 0.094,
    hardPityARank: 10
  }
};

export interface SignalSearchPullResult {
  id: number;
  channel: ZzzChannelType;
  rarity: SignalRarity;
  isFeatured: boolean | null;
  label: string;
  rarityTag: 'Featured S-Rank' | 'Standard S-Rank' | 'A-Rank' | 'B-Rank';
  pityAtDrop: number;
}

export interface ZzzChannelPityState {
  pityS: number;
  pityA: number;
  guaranteedFeatured: boolean;
  searchesUsed: number;
  featuredSCount: number;
  standardSCount: number;
  aRankCount: number;
  bRankCount: number;
}

export interface ZzzSignalSearchSimulatorState {
  channels: Record<ZzzChannelType, ZzzChannelPityState>;
  latestBatch: SignalSearchPullResult[];
  sRankLog: SignalSearchPullResult[];
  totalSearchCounter: number;
}

export function createInitialZzzChannelState(): ZzzChannelPityState {
  return {
    pityS: 0,
    pityA: 0,
    guaranteedFeatured: false,
    searchesUsed: 0,
    featuredSCount: 0,
    standardSCount: 0,
    aRankCount: 0,
    bRankCount: 0
  };
}

export function createInitialZzzSimulatorState(): ZzzSignalSearchSimulatorState {
  return {
    channels: {
      exclusive: createInitialZzzChannelState(),
      'w-engine': createInitialZzzChannelState()
    },
    latestBatch: [],
    sRankLog: [],
    totalSearchCounter: 0
  };
}

/**
 * Computes single-search S-Rank probability for 1-indexed search `pullIndex` since last S-Rank.
 * Exclusive Channel uses 0.6% base rate and a community model estimate of +6 pts/pull from search 74 (hard pity 90).
 * W-Engine Channel uses 1.0% base rate and a community model estimate of +7 pts/pull from search 65 (hard pity 80).
 */
export function getZzzSRankProbability(channel: ZzzChannelType, pullIndex: number): number {
  const cfg = ZZZ_CHANNELS[channel];
  if (pullIndex >= cfg.hardPity) return 1;
  if (pullIndex >= cfg.softPityModelStart) {
    return Math.min(
      1,
      cfg.baseRateSRank + cfg.softPityModelStep * (pullIndex - cfg.softPityModelStart + 1)
    );
  }
  return cfg.baseRateSRank;
}

/**
 * Executes a single Signal Search on the selected channel family while maintaining separate per-channel-family pity.
 */
export function simulateSingleSignalSearch(
  state: ZzzSignalSearchSimulatorState,
  channel: ZzzChannelType,
  rng: () => number = Math.random
): ZzzSignalSearchSimulatorState {
  const cfg = ZZZ_CHANNELS[channel];
  const prevChannel = state.channels[channel];

  const nextPityS = prevChannel.pityS + 1;
  const nextPityA = prevChannel.pityA + 1;
  const rateS = getZzzSRankProbability(channel, nextPityS);
  const rateA = nextPityA >= cfg.hardPityARank ? 1 - rateS : cfg.baseRateARank;

  const roll = rng();
  const nextCounter = state.totalSearchCounter + 1;

  let pullResult: SignalSearchPullResult;
  let updatedChannel: ZzzChannelPityState;

  if (roll < rateS) {
    const isFeatured = prevChannel.guaranteedFeatured ? true : rng() < cfg.featuredChance;
    const itemNoun = channel === 'exclusive' ? 'Agent' : 'W-Engine';

    pullResult = {
      id: nextCounter,
      channel,
      rarity: 'S',
      isFeatured,
      label: isFeatured ? `Featured S-Rank ${itemNoun}` : `Standard S-Rank ${itemNoun}`,
      rarityTag: isFeatured ? 'Featured S-Rank' : 'Standard S-Rank',
      pityAtDrop: nextPityS
    };

    updatedChannel = {
      ...prevChannel,
      pityS: 0,
      pityA: Math.min(cfg.hardPityARank - 1, nextPityA),
      guaranteedFeatured: !isFeatured,
      searchesUsed: prevChannel.searchesUsed + 1,
      featuredSCount: prevChannel.featuredSCount + (isFeatured ? 1 : 0),
      standardSCount: prevChannel.standardSCount + (isFeatured ? 0 : 1)
    };
  } else if (roll < rateS + rateA) {
    pullResult = {
      id: nextCounter,
      channel,
      rarity: 'A',
      isFeatured: null,
      label: 'A-Rank Signal',
      rarityTag: 'A-Rank',
      pityAtDrop: nextPityA
    };

    updatedChannel = {
      ...prevChannel,
      pityS: nextPityS,
      pityA: 0,
      searchesUsed: prevChannel.searchesUsed + 1,
      aRankCount: prevChannel.aRankCount + 1
    };
  } else {
    pullResult = {
      id: nextCounter,
      channel,
      rarity: 'B',
      isFeatured: null,
      label: 'B-Rank W-Engine',
      rarityTag: 'B-Rank',
      pityAtDrop: nextPityS
    };

    updatedChannel = {
      ...prevChannel,
      pityS: nextPityS,
      pityA: nextPityA,
      searchesUsed: prevChannel.searchesUsed + 1,
      bRankCount: prevChannel.bRankCount + 1
    };
  }

  return {
    channels: {
      ...state.channels,
      [channel]: updatedChannel
    },
    latestBatch: [...state.latestBatch, pullResult],
    sRankLog: pullResult.rarity === 'S' ? [pullResult, ...state.sRankLog] : state.sRankLog,
    totalSearchCounter: nextCounter
  };
}

/**
 * Executes a batch of 1 or 10 Signal Searches on the selected channel family.
 */
export function simulateSignalSearchBatch(
  state: ZzzSignalSearchSimulatorState,
  channel: ZzzChannelType,
  count: 1 | 10,
  rng: () => number = Math.random
): ZzzSignalSearchSimulatorState {
  let current: ZzzSignalSearchSimulatorState = {
    ...state,
    latestBatch: []
  };
  for (let i = 0; i < count; i++) {
    current = simulateSingleSignalSearch(current, channel, rng);
  }
  return current;
}
