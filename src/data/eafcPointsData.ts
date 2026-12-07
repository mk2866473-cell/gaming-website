/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FcPointsPriceMode = 'list' | 'ea-play';

export interface FcPointsPackDefinition {
  id: string;
  fp: number;
  listPriceUsd: number;
  listPriceCents: number;
  eaPlayPriceUsd: number | null;
  eaPlayPriceCents: number | null;
  label: string;
}

export const FC_POINTS_DATASET_LABEL = 'FC Points packs — US stores, verified Dec 2026';
export const PREMIUM_SEASON_PASS_FP = 1000;

/**
 * VERIFIED DATA §4 — FC POINTS PACKS (US stores, verified Dec 2026)
 * No regional prices, no third-party seller prices, and no Draft entry costs.
 */
export const FC_POINTS_PACKS_VERIFIED: FcPointsPackDefinition[] = [
  {
    id: 'fp-100',
    fp: 100,
    listPriceUsd: 0.99,
    listPriceCents: 99,
    eaPlayPriceUsd: 0.89,
    eaPlayPriceCents: 89,
    label: '100 FP',
  },
  {
    id: 'fp-500',
    fp: 500,
    listPriceUsd: 4.99,
    listPriceCents: 499,
    eaPlayPriceUsd: 4.49,
    eaPlayPriceCents: 449,
    label: '500 FP',
  },
  {
    id: 'fp-1050',
    fp: 1050,
    listPriceUsd: 9.99,
    listPriceCents: 999,
    eaPlayPriceUsd: 8.99,
    eaPlayPriceCents: 899,
    label: '1,050 FP',
  },
  {
    id: 'fp-1600',
    fp: 1600,
    listPriceUsd: 14.99,
    listPriceCents: 1499,
    eaPlayPriceUsd: 13.49,
    eaPlayPriceCents: 1349,
    label: '1,600 FP',
  },
  {
    id: 'fp-2800',
    fp: 2800,
    listPriceUsd: 24.99,
    listPriceCents: 2499,
    eaPlayPriceUsd: 22.49,
    eaPlayPriceCents: 2249,
    label: '2,800 FP',
  },
  {
    id: 'fp-5900',
    fp: 5900,
    listPriceUsd: 49.99,
    listPriceCents: 4999,
    eaPlayPriceUsd: 44.99,
    eaPlayPriceCents: 4499,
    label: '5,900 FP',
  },
  {
    id: 'fp-12000',
    fp: 12000,
    listPriceUsd: 99.99,
    listPriceCents: 9999,
    eaPlayPriceUsd: 89.99,
    eaPlayPriceCents: 8999,
    label: '12,000 FP',
  },
  {
    id: 'fp-18500',
    fp: 18500,
    listPriceUsd: 149.99,
    listPriceCents: 14999,
    eaPlayPriceUsd: null,
    eaPlayPriceCents: null,
    label: '18,500 FP',
  },
];

export interface ActiveFcPack {
  pack: FcPointsPackDefinition;
  fp: number;
  priceCents: number;
  priceUsd: number;
}

export function getActiveFcPacks(priceMode: FcPointsPriceMode): ActiveFcPack[] {
  if (priceMode === 'ea-play') {
    return FC_POINTS_PACKS_VERIFIED.filter(
      (p) => p.eaPlayPriceCents !== null && p.eaPlayPriceUsd !== null
    ).map((p) => ({
      pack: p,
      fp: p.fp,
      priceCents: p.eaPlayPriceCents!,
      priceUsd: p.eaPlayPriceUsd!,
    }));
  }

  return FC_POINTS_PACKS_VERIFIED.map((p) => ({
    pack: p,
    fp: p.fp,
    priceCents: p.listPriceCents,
    priceUsd: p.listPriceUsd,
  }));
}

export interface FcPackLineItem {
  pack: FcPointsPackDefinition;
  count: number;
  unitPriceUsd: number;
  subtotalCents: number;
  subtotalUsd: number;
  subtotalFp: number;
}

export interface SingleNearestPackOption {
  pack: FcPointsPackDefinition;
  priceCents: number;
  priceUsd: number;
  fpReceived: number;
  leftoverFp: number;
}

export interface CheapestFcPacksResult {
  targetFp: number;
  priceMode: FcPointsPriceMode;
  totalCents: number;
  totalUsd: number;
  fpReceived: number;
  leftoverFp: number;
  totalPackCount: number;
  packs: FcPackLineItem[];
  singleNearestPack: SingleNearestPackOption | null;
}

export interface MaxFcPointsForUsdResult {
  budgetUsd: number;
  budgetCents: number;
  priceMode: FcPointsPriceMode;
  maxFp: number;
  spentCents: number;
  spentUsd: number;
  remainingCents: number;
  remainingUsd: number;
  totalPackCount: number;
  packs: FcPackLineItem[];
}

/**
 * Exact unbounded knapsack DP over integer 50-FP units.
 * Minimizes total cents to reach AT LEAST targetFp, breaking ties by fewer total packs,
 * then higher total FP received.
 */
export function solveCheapestFcPacks(
  rawTargetFp: number,
  priceMode: FcPointsPriceMode = 'list'
): CheapestFcPacksResult {
  const targetFp = Math.max(0, Math.round(Number.isFinite(rawTargetFp) ? rawTargetFp : 0));
  const activePacks = getActiveFcPacks(priceMode);

  if (targetFp === 0) {
    return {
      targetFp: 0,
      priceMode,
      totalCents: 0,
      totalUsd: 0,
      fpReceived: 0,
      leftoverFp: 0,
      totalPackCount: 0,
      packs: [],
      singleNearestPack: null,
    };
  }

  // Single nearest pack covering >= targetFp in one click
  const nearest = activePacks.find((p) => p.fp >= targetFp) || null;
  const singleNearestPack: SingleNearestPackOption | null = nearest
    ? {
        pack: nearest.pack,
        priceCents: nearest.priceCents,
        priceUsd: nearest.priceUsd,
        fpReceived: nearest.fp,
        leftoverFp: nearest.fp - targetFp,
      }
    : null;

  // Bulk-reduce very large targets (> 3x max single pack) using the lowest $/FP pack
  const maxPack = activePacks[activePacks.length - 1];
  const bestRatioPack = [...activePacks].sort(
    (a, b) => a.priceCents / a.fp - b.priceCents / b.fp
  )[0];

  let bulkBestRatioCount = 0;
  let remainingTargetFp = targetFp;
  const threshold = maxPack.fp * 3;
  if (targetFp > threshold) {
    bulkBestRatioCount = Math.floor((targetFp - threshold) / bestRatioPack.fp);
    remainingTargetFp = targetFp - bulkBestRatioCount * bestRatioPack.fp;
  }

  const STEP = 50; // Every verified FC Points pack is an exact multiple of 50 FP
  const minUnits = Math.ceil(remainingTargetFp / STEP);
  const maxPackUnits = Math.round(maxPack.fp / STEP);
  const limitUnits = minUnits + maxPackUnits;

  const dpCents = new Int32Array(limitUnits + 1).fill(1_000_000_000);
  const dpCount = new Int32Array(limitUnits + 1).fill(1_000_000_000);
  const dpChoice = new Int16Array(limitUnits + 1).fill(-1);

  dpCents[0] = 0;
  dpCount[0] = 0;

  for (let u = 0; u <= limitUnits; u++) {
    if (dpCents[u] >= 1_000_000_000) continue;
    for (let pIdx = 0; pIdx < activePacks.length; pIdx++) {
      const p = activePacks[pIdx];
      const nextU = u + Math.round(p.fp / STEP);
      if (nextU > limitUnits) continue;
      const candCents = dpCents[u] + p.priceCents;
      const candCount = dpCount[u] + 1;

      if (
        candCents < dpCents[nextU] ||
        (candCents === dpCents[nextU] && candCount < dpCount[nextU])
      ) {
        dpCents[nextU] = candCents;
        dpCount[nextU] = candCount;
        dpChoice[nextU] = pIdx;
      }
    }
  }

  // Pick optimal state with u >= minUnits: lowest cents, then fewest packs, then most FP
  let bestU = -1;
  let bestCents = Infinity;
  let bestCount = Infinity;

  for (let u = minUnits; u <= limitUnits; u++) {
    const c = dpCents[u];
    const cnt = dpCount[u];
    if (
      c < bestCents ||
      (c === bestCents && cnt < bestCount) ||
      (c === bestCents && cnt === bestCount && u > bestU)
    ) {
      bestCents = c;
      bestCount = cnt;
      bestU = u;
    }
  }

  const countsByPackIdx = new Array(activePacks.length).fill(0);
  let cursor = bestU;
  while (cursor > 0) {
    const pIdx = dpChoice[cursor];
    if (pIdx < 0) break;
    countsByPackIdx[pIdx] += 1;
    cursor -= Math.round(activePacks[pIdx].fp / STEP);
  }

  if (bulkBestRatioCount > 0) {
    const bulkIdx = activePacks.findIndex((p) => p.pack.id === bestRatioPack.pack.id);
    if (bulkIdx >= 0) {
      countsByPackIdx[bulkIdx] += bulkBestRatioCount;
    }
  }

  const packs: FcPackLineItem[] = [];
  for (let i = activePacks.length - 1; i >= 0; i--) {
    const count = countsByPackIdx[i];
    if (count > 0) {
      const ap = activePacks[i];
      packs.push({
        pack: ap.pack,
        count,
        unitPriceUsd: ap.priceUsd,
        subtotalCents: count * ap.priceCents,
        subtotalUsd: Number(((count * ap.priceCents) / 100).toFixed(2)),
        subtotalFp: count * ap.fp,
      });
    }
  }

  const totalCents = packs.reduce((s, item) => s + item.subtotalCents, 0);
  const fpReceived = packs.reduce((s, item) => s + item.subtotalFp, 0);
  const totalPackCount = packs.reduce((s, item) => s + item.count, 0);

  return {
    targetFp,
    priceMode,
    totalCents,
    totalUsd: Number((totalCents / 100).toFixed(2)),
    fpReceived,
    leftoverFp: fpReceived - targetFp,
    totalPackCount,
    packs,
    singleNearestPack,
  };
}

/**
 * Exact unbounded knapsack DP maximizing FC Points within a USD budget.
 * Breaks ties by lowest spend (most change remaining), then fewer packs.
 */
export function solveMaxFcPointsForUsd(
  rawBudgetUsd: number,
  priceMode: FcPointsPriceMode = 'list'
): MaxFcPointsForUsdResult {
  const safeUsd = Math.max(0, Number.isFinite(rawBudgetUsd) ? rawBudgetUsd : 0);
  const budgetCents = Math.floor(safeUsd * 100 + 1e-6);
  const activePacks = getActiveFcPacks(priceMode);

  if (budgetCents < activePacks[0].priceCents) {
    return {
      budgetUsd: Number((budgetCents / 100).toFixed(2)),
      budgetCents,
      priceMode,
      maxFp: 0,
      spentCents: 0,
      spentUsd: 0,
      remainingCents: budgetCents,
      remainingUsd: Number((budgetCents / 100).toFixed(2)),
      totalPackCount: 0,
      packs: [],
    };
  }

  const bestRatioPack = [...activePacks].sort(
    (a, b) => b.fp / b.priceCents - a.fp / a.priceCents
  )[0];
  let bulkBestCount = 0;
  let remainingBudgetCents = budgetCents;
  const dpCapCents = 45000; // $450 DP window (3x max pack)

  if (budgetCents > dpCapCents) {
    bulkBestCount = Math.floor((budgetCents - dpCapCents) / bestRatioPack.priceCents);
    remainingBudgetCents = budgetCents - bulkBestCount * bestRatioPack.priceCents;
  }

  const dpFp = new Int32Array(remainingBudgetCents + 1).fill(0);
  const dpCount = new Int32Array(remainingBudgetCents + 1).fill(0);
  const dpChoice = new Int16Array(remainingBudgetCents + 1).fill(-1);

  for (let c = 0; c <= remainingBudgetCents; c++) {
    if (c > 0 && dpFp[c] === 0) continue;
    for (let pIdx = 0; pIdx < activePacks.length; pIdx++) {
      const p = activePacks[pIdx];
      const nextC = c + p.priceCents;
      if (nextC > remainingBudgetCents) continue;

      const candFp = dpFp[c] + p.fp;
      const candCount = dpCount[c] + 1;
      if (
        candFp > dpFp[nextC] ||
        (candFp === dpFp[nextC] && candCount < dpCount[nextC])
      ) {
        dpFp[nextC] = candFp;
        dpCount[nextC] = candCount;
        dpChoice[nextC] = pIdx;
      }
    }
  }

  let bestC = 0;
  let bestFp = 0;
  let bestCount = 0;
  for (let c = 0; c <= remainingBudgetCents; c++) {
    if (
      dpFp[c] > bestFp ||
      (dpFp[c] === bestFp && c < bestC) ||
      (dpFp[c] === bestFp && c === bestC && dpCount[c] < bestCount)
    ) {
      bestFp = dpFp[c];
      bestC = c;
      bestCount = dpCount[c];
    }
  }

  const countsByPackIdx = new Array(activePacks.length).fill(0);
  let cursor = bestC;
  while (cursor > 0 && dpChoice[cursor] >= 0) {
    const pIdx = dpChoice[cursor];
    countsByPackIdx[pIdx] += 1;
    cursor -= activePacks[pIdx].priceCents;
  }

  if (bulkBestCount > 0) {
    const bulkIdx = activePacks.findIndex((p) => p.pack.id === bestRatioPack.pack.id);
    if (bulkIdx >= 0) {
      countsByPackIdx[bulkIdx] += bulkBestCount;
    }
  }

  const packs: FcPackLineItem[] = [];
  for (let i = activePacks.length - 1; i >= 0; i--) {
    const count = countsByPackIdx[i];
    if (count > 0) {
      const ap = activePacks[i];
      packs.push({
        pack: ap.pack,
        count,
        unitPriceUsd: ap.priceUsd,
        subtotalCents: count * ap.priceCents,
        subtotalUsd: Number(((count * ap.priceCents) / 100).toFixed(2)),
        subtotalFp: count * ap.fp,
      });
    }
  }

  const spentCents = packs.reduce((s, item) => s + item.subtotalCents, 0);
  const maxFp = packs.reduce((s, item) => s + item.subtotalFp, 0);
  const totalPackCount = packs.reduce((s, item) => s + item.count, 0);
  const remainingCents = budgetCents - spentCents;

  return {
    budgetUsd: Number((budgetCents / 100).toFixed(2)),
    budgetCents,
    priceMode,
    maxFp,
    spentCents,
    spentUsd: Number((spentCents / 100).toFixed(2)),
    remainingCents,
    remainingUsd: Number((remainingCents / 100).toFixed(2)),
    totalPackCount,
    packs,
  };
}
