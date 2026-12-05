/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §1 League of Legends RP Bundles & Skin/Champion RP Prices
 *
 * NA bundles (USD; EUR prices are the same numbers in €).
 * Reference prices, set 19 Aug 2022, unchanged through 2026
 * (Riot's 2024 regional update did not touch NA).
 *
 * Excluded single-source large bundles are omitted strictly per data hygiene rules.
 */

export interface LolRpBundle {
  id: string;
  priceUsd: number;
  priceCents: number;
  totalRp: number;
  rpPerDollarLabel: string;
}

export const LOL_RP_BUNDLES: ReadonlyArray<LolRpBundle> = [
  {
    id: 'rp_575',
    priceUsd: 4.99,
    priceCents: 499,
    totalRp: 575,
    rpPerDollarLabel: '115 RP per $',
  },
  {
    id: 'rp_1380',
    priceUsd: 10.99,
    priceCents: 1099,
    totalRp: 1380,
    rpPerDollarLabel: '126 RP per $',
  },
  {
    id: 'rp_2800',
    priceUsd: 21.99,
    priceCents: 2199,
    totalRp: 2800,
    rpPerDollarLabel: '127 RP per $',
  },
  {
    id: 'rp_4500',
    priceUsd: 34.99,
    priceCents: 3499,
    totalRp: 4500,
    rpPerDollarLabel: '129 RP per $',
  },
  {
    id: 'rp_6500',
    priceUsd: 49.99,
    priceCents: 4999,
    totalRp: 6500,
    rpPerDollarLabel: '130 RP per $',
  },
  {
    id: 'rp_13500',
    priceUsd: 99.99,
    priceCents: 9999,
    totalRp: 13500,
    rpPerDollarLabel: '135 RP per $',
  },
];

export interface LolSkinTierPreset {
  id: string;
  label: string;
  rp: number;
  note?: string;
}

export const LOL_SKIN_TIER_PRESETS: ReadonlyArray<LolSkinTierPreset> = [
  { id: 'chroma', label: 'Chroma', rp: 290 },
  { id: 'timeworn', label: 'Timeworn', rp: 520 },
  { id: 'budget', label: 'Budget', rp: 750 },
  { id: 'standard', label: 'Standard', rp: 975 },
  { id: 'epic', label: 'Epic', rp: 1350 },
  { id: 'legendary', label: 'Legendary', rp: 1820 },
  {
    id: 'gg_mf',
    label: 'GG Miss Fortune (Ultimate Exception)',
    rp: 2775,
    note: 'Gun Goddess Miss Fortune exception at 2,775 RP',
  },
  { id: 'ultimate', label: 'Ultimate', rp: 3250 },
];

export const LOL_CHAMPION_RP_TIERS: ReadonlyArray<{ rp: number; label: string }> = [
  { rp: 260, label: 'Starter BE Tier' },
  { rp: 585, label: 'Low BE Tier' },
  { rp: 790, label: 'Mid BE Tier' },
  { rp: 880, label: 'Standard BE Tier' },
  { rp: 975, label: 'Top BE Tier' },
];

export const LOL_RP_REFERENCE_NOTES = {
  referencePriceNotice:
    'Reference prices, set 19 Aug 2022, unchanged through 2026 (Riot’s 2024 regional update did not touch NA; EUR uses the same numbers in €).',
  skinExceptionNote:
    'Ultimate skins cost 3,250 RP (exception: Gun Goddess Miss Fortune costs 2,775 RP).',
  championTierNote:
    'Champion RP prices by Blue Essence (BE) tier: 260 / 585 / 790 / 880 / 975 RP.',
} as const;

export interface LolBundleBreakdownItem {
  bundle: LolRpBundle;
  count: number;
  subtotalRp: number;
  subtotalUsd: number;
}

export interface LolRpToUsdResult {
  targetRp: number;
  totalUsd: number;
  totalCents: number;
  totalRpReceived: number;
  leftoverRp: number;
  totalBundles: number;
  effectiveRpPerDollar: number;
  breakdown: LolBundleBreakdownItem[];
  formulaSummary: string;
}

export interface LolUsdToRpResult {
  budgetUsd: number;
  totalRpReceived: number;
  totalSpentUsd: number;
  unspentBudgetUsd: number;
  totalBundles: number;
  effectiveRpPerDollar: number;
  breakdown: LolBundleBreakdownItem[];
  formulaSummary: string;
}

const LARGEST_BUNDLE = LOL_RP_BUNDLES[LOL_RP_BUNDLES.length - 1]; // 13,500 RP for $99.99 (135 RP/$)

/**
 * Given a target RP amount, finds the combination of the 6 §1 NA bundles
 * that reaches at least targetRp at the lowest total USD cost.
 * Tie-breaks equal USD cost on LEAST leftover RP (smallest totalRpReceived >= targetRp),
 * then fewest bundles.
 */
export function solveLolRpToUsd(rawTargetRp: number): LolRpToUsdResult {
  const targetRp = Math.max(1, Math.min(500000, Math.round(Number(rawTargetRp) || 0)));

  // Peel 13,500 RP bundles ($99.99, highest 135 RP/$ rate) for huge goals above 27,000 RP
  let prefixCount = 0;
  let remGoal = targetRp;
  if (remGoal > 27000) {
    prefixCount = Math.floor((remGoal - 27000) / LARGEST_BUNDLE.totalRp);
    remGoal -= prefixCount * LARGEST_BUNDLE.totalRp;
  }

  const maxPackRp = LARGEST_BUNDLE.totalRp;
  const dpLimit = remGoal + maxPackRp;
  const INF = 1_000_000_000;

  const minCents = new Int32Array(dpLimit + 1).fill(INF);
  const minPacks = new Int32Array(dpLimit + 1).fill(INF);
  const chosenIdx = new Int8Array(dpLimit + 1).fill(-1);

  minCents[0] = 0;
  minPacks[0] = 0;

  for (let r = 1; r <= dpLimit; r++) {
    for (let i = 0; i < LOL_RP_BUNDLES.length; i++) {
      const b = LOL_RP_BUNDLES[i];
      if (b.totalRp > r) continue;
      const prev = r - b.totalRp;
      if (minCents[prev] === INF) continue;
      const candCents = minCents[prev] + b.priceCents;
      const candPacks = minPacks[prev] + 1;
      if (
        candCents < minCents[r] ||
        (candCents === minCents[r] && candPacks < minPacks[r])
      ) {
        minCents[r] = candCents;
        minPacks[r] = candPacks;
        chosenIdx[r] = i;
      }
    }
  }

  // Pick reachable RP >= remGoal minimizing (cost, leftover RP, pack count)
  let bestRp = -1;
  let bestCents = INF;
  let bestPacks = INF;

  for (let r = remGoal; r <= dpLimit; r++) {
    if (minCents[r] === INF) continue;
    if (
      minCents[r] < bestCents ||
      (minCents[r] === bestCents && r < bestRp) ||
      (minCents[r] === bestCents && r === bestRp && minPacks[r] < bestPacks)
    ) {
      bestRp = r;
      bestCents = minCents[r];
      bestPacks = minPacks[r];
    }
  }

  const counts = new Map<string, number>();
  if (prefixCount > 0) {
    counts.set(LARGEST_BUNDLE.id, prefixCount);
  }

  let cursor = bestRp;
  while (cursor > 0) {
    const idx = chosenIdx[cursor];
    if (idx < 0) break;
    const b = LOL_RP_BUNDLES[idx];
    counts.set(b.id, (counts.get(b.id) ?? 0) + 1);
    cursor -= b.totalRp;
  }

  const bundleMap = new Map(LOL_RP_BUNDLES.map((b) => [b.id, b]));
  const breakdown: LolBundleBreakdownItem[] = Array.from(counts.entries())
    .map(([id, count]) => {
      const bundle = bundleMap.get(id)!;
      return {
        bundle,
        count,
        subtotalRp: bundle.totalRp * count,
        subtotalUsd: Math.round(bundle.priceCents * count) / 100,
      };
    })
    .sort((a, b) => a.bundle.totalRp - b.bundle.totalRp);

  const totalCents = prefixCount * LARGEST_BUNDLE.priceCents + bestCents;
  const totalUsd = Math.round(totalCents) / 100;
  const totalRpReceived = prefixCount * LARGEST_BUNDLE.totalRp + bestRp;
  const leftoverRp = Math.max(0, totalRpReceived - targetRp);
  const totalBundles = prefixCount + bestPacks;
  const effectiveRpPerDollar =
    totalUsd > 0 ? Number((totalRpReceived / totalUsd).toFixed(2)) : 0;

  const formulaSummary = breakdown
    .map((item) =>
      item.count > 1
        ? `${item.count}×${item.bundle.totalRp.toLocaleString()} RP`
        : `${item.bundle.totalRp.toLocaleString()} RP`
    )
    .join(' + ');

  return {
    targetRp,
    totalUsd,
    totalCents,
    totalRpReceived,
    leftoverRp,
    totalBundles,
    effectiveRpPerDollar,
    breakdown,
    formulaSummary,
  };
}

/**
 * Reverse converter (USD Budget -> Max RP purchasable using the 6 §1 NA bundles):
 * Maximizes totalRpReceived within budgetUsd; tie-breaks equal RP on lowest cost, then fewest bundles.
 */
export function solveLolUsdToRp(rawBudgetUsd: number): LolUsdToRpResult {
  const budgetUsd = Math.max(
    0,
    Math.min(50000, Number(rawBudgetUsd) || 0)
  );
  const budgetCents = Math.round(budgetUsd * 100);

  if (budgetCents < LOL_RP_BUNDLES[0].priceCents) {
    return {
      budgetUsd,
      totalRpReceived: 0,
      totalSpentUsd: 0,
      unspentBudgetUsd: Number(budgetUsd.toFixed(2)),
      totalBundles: 0,
      effectiveRpPerDollar: 0,
      breakdown: [],
      formulaSummary: 'Budget below $4.99 minimum bundle',
    };
  }

  let prefixCount = 0;
  let remCents = budgetCents;
  const DP_CAP_CENTS = 25000;
  if (remCents > DP_CAP_CENTS) {
    prefixCount = Math.floor(
      (remCents - DP_CAP_CENTS) / LARGEST_BUNDLE.priceCents
    );
    remCents -= prefixCount * LARGEST_BUNDLE.priceCents;
  }

  const dpRp = new Int32Array(remCents + 1).fill(0);
  const dpCost = new Int32Array(remCents + 1).fill(0);
  const dpPacks = new Int32Array(remCents + 1).fill(0);
  const prevC = new Int32Array(remCents + 1).fill(-1);
  const chosenIdx = new Int8Array(remCents + 1).fill(-1);

  for (let c = 1; c <= remCents; c++) {
    dpRp[c] = dpRp[c - 1];
    dpCost[c] = dpCost[c - 1];
    dpPacks[c] = dpPacks[c - 1];
    prevC[c] = c - 1;
    chosenIdx[c] = -1;

    for (let i = 0; i < LOL_RP_BUNDLES.length; i++) {
      const b = LOL_RP_BUNDLES[i];
      if (b.priceCents > c) continue;
      const candRp = dpRp[c - b.priceCents] + b.totalRp;
      const candCost = dpCost[c - b.priceCents] + b.priceCents;
      const candPacks = dpPacks[c - b.priceCents] + 1;
      if (
        candRp > dpRp[c] ||
        (candRp === dpRp[c] && candCost < dpCost[c]) ||
        (candRp === dpRp[c] && candCost === dpCost[c] && candPacks < dpPacks[c])
      ) {
        dpRp[c] = candRp;
        dpCost[c] = candCost;
        dpPacks[c] = candPacks;
        prevC[c] = c - b.priceCents;
        chosenIdx[c] = i;
      }
    }
  }

  const counts = new Map<string, number>();
  if (prefixCount > 0) {
    counts.set(LARGEST_BUNDLE.id, prefixCount);
  }

  let cursor = remCents;
  while (cursor > 0) {
    const idx = chosenIdx[cursor];
    if (idx >= 0) {
      const b = LOL_RP_BUNDLES[idx];
      counts.set(b.id, (counts.get(b.id) ?? 0) + 1);
    }
    cursor = prevC[cursor];
  }

  const bundleMap = new Map(LOL_RP_BUNDLES.map((b) => [b.id, b]));
  const breakdown: LolBundleBreakdownItem[] = Array.from(counts.entries())
    .map(([id, count]) => {
      const bundle = bundleMap.get(id)!;
      return {
        bundle,
        count,
        subtotalRp: bundle.totalRp * count,
        subtotalUsd: Math.round(bundle.priceCents * count) / 100,
      };
    })
    .sort((a, b) => a.bundle.totalRp - b.bundle.totalRp);

  const totalRpReceived = prefixCount * LARGEST_BUNDLE.totalRp + dpRp[remCents];
  const totalSpentCents =
    prefixCount * LARGEST_BUNDLE.priceCents + dpCost[remCents];
  const totalSpentUsd = Math.round(totalSpentCents) / 100;
  const unspentBudgetUsd = Math.max(
    0,
    Math.round(budgetCents - totalSpentCents) / 100
  );
  const totalBundles = prefixCount + dpPacks[remCents];
  const effectiveRpPerDollar =
    totalSpentUsd > 0 ? Number((totalRpReceived / totalSpentUsd).toFixed(2)) : 0;

  const formulaSummary =
    breakdown.length > 0
      ? breakdown
          .map((item) =>
            item.count > 1
              ? `${item.count}×${item.bundle.totalRp.toLocaleString()} RP`
              : `${item.bundle.totalRp.toLocaleString()} RP`
          )
          .join(' + ')
      : 'Budget below $4.99 minimum bundle';

  return {
    budgetUsd,
    totalRpReceived,
    totalSpentUsd,
    unspentBudgetUsd,
    totalBundles,
    effectiveRpPerDollar,
    breakdown,
    formulaSummary,
  };
}
