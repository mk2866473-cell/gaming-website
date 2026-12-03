/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PubgUcLadderId = 'global_usd' | 'bgmi_inr';

export interface PubgUcPack {
  id: string;
  baseUc: number;
  bonusUc: number;
  totalUc: number;
  price: number;
}

export interface PubgUcGoalPreset {
  id: string;
  label: string;
  uc: number;
  note: string;
}

export const PUBG_UC_GLOBAL_USD_PACKS: ReadonlyArray<PubgUcPack> = [
  { id: 'usd_60', baseUc: 60, bonusUc: 0, totalUc: 60, price: 0.99 },
  { id: 'usd_325', baseUc: 300, bonusUc: 25, totalUc: 325, price: 4.99 },
  { id: 'usd_660', baseUc: 600, bonusUc: 60, totalUc: 660, price: 9.99 },
  { id: 'usd_1800', baseUc: 1500, bonusUc: 300, totalUc: 1800, price: 24.99 },
  { id: 'usd_3850', baseUc: 3000, bonusUc: 850, totalUc: 3850, price: 49.99 },
  { id: 'usd_8100', baseUc: 6000, bonusUc: 2100, totalUc: 8100, price: 99.99 },
];

export const PUBG_UC_BGMI_INR_PACKS: ReadonlyArray<PubgUcPack> = [
  { id: 'inr_60', baseUc: 60, bonusUc: 0, totalUc: 60, price: 75 },
  { id: 'inr_325', baseUc: 300, bonusUc: 25, totalUc: 325, price: 380 },
  { id: 'inr_660', baseUc: 600, bonusUc: 60, totalUc: 660, price: 750 },
  { id: 'inr_1800', baseUc: 1500, bonusUc: 300, totalUc: 1800, price: 1900 },
  { id: 'inr_3850', baseUc: 3000, bonusUc: 850, totalUc: 3850, price: 3800 },
  { id: 'inr_8100', baseUc: 6000, bonusUc: 2100, totalUc: 8100, price: 7500 },
];

export const PUBG_UC_GOAL_PRESETS: ReadonlyArray<PubgUcGoalPreset> = [
  {
    id: 'rp_elite_50',
    label: 'Royale Pass — Elite (Lv 1–50)',
    uc: 360,
    note: 'Current A-series Elite pass Lv 1–50 tier (360 UC).',
  },
  {
    id: 'rp_elite_100',
    label: 'Royale Pass — Elite (Lv 1–100)',
    uc: 720,
    note: 'Current A-series Elite pass Lv 1–100 tier (720 UC; returns up to 720 UC by Lv 100).',
  },
  {
    id: 'rp_elite_plus',
    label: 'Royale Pass — Elite Pass Plus',
    uc: 1920,
    note: 'Current A-series Elite Pass Plus tier (1,920 UC).',
  },
  {
    id: 'rename_card',
    label: 'Rename Card',
    uc: 180,
    note: 'Shop → Treasures price (first Rename Card is free at Level 10 Growth / Progress Mission).',
  },
  {
    id: 'single_spin',
    label: 'Lucky Spin / Premium Crate (1 Spin)',
    uc: 60,
    note: 'Standard 60 UC single draw (first daily draw is often ~10 UC where available; event prices vary).',
  },
  {
    id: 'ten_spins',
    label: 'Lucky Spin / Premium Crate (10 Spins)',
    uc: 600,
    note: '10 × 60 UC = 600 UC (no bulk discount on standard crate spins; event-specific prices vary).',
  },
];

export const PUBG_UC_ECONOMY_NOTES = {
  globalRegionalVariant:
    'A 180 UC / $2.99 pack appears in some regional stores as a region variant and is not part of the standard global ladder.',
  globalExcludedTier:
    'The single-source 12,000 + 4,200 = 16,200 UC (~$199.99) tier is excluded from this ladder.',
  bgmiInAppListingNote:
    'Some Play Store / App Store in-app INR listings show higher prices (₹89 / ₹449 / ₹899 / ₹2,400 / ₹4,999 / ₹9,999). The default BGMI ladder above uses the verified official top-up channel prices and can be edited to match any store price.',
  nonTransferableNote:
    'Account separation: BGMI UC does not transfer to or from global PUBG Mobile accounts.',
  supersededRpNote:
    'Current A-series Royale Pass goals use 360 UC (Elite Lv 1–50), 720 UC (Elite Lv 1–100, returning up to 720 UC by Lv 100), and 1,920 UC (Elite Pass Plus). Legacy 600 / 1,800 UC prices are superseded.',
} as const;

export function getDefaultPacksForLadder(ladder: PubgUcLadderId): PubgUcPack[] {
  const source =
    ladder === 'global_usd' ? PUBG_UC_GLOBAL_USD_PACKS : PUBG_UC_BGMI_INR_PACKS;
  return source.map((p) => ({ ...p }));
}

export function getCostPerUc(price: number, totalUc: number): number {
  if (totalUc <= 0 || price <= 0) return 0;
  return price / totalUc;
}

export function formatUcRate(rate: number, ladder: PubgUcLadderId): string {
  if (ladder === 'global_usd') {
    return `$${rate.toFixed(5)}`;
  }
  return `₹${rate.toFixed(3)}`;
}

export function formatCurrencyAmount(amount: number, ladder: PubgUcLadderId): string {
  if (ladder === 'global_usd') {
    return `$${amount.toFixed(2)}`;
  }
  const hasDecimals = Math.abs(amount - Math.round(amount)) > 0.005;
  return `₹${hasDecimals ? amount.toFixed(2) : Math.round(amount).toLocaleString('en-IN')}`;
}

export interface PubgPackCombinationItem {
  pack: PubgUcPack;
  count: number;
  subtotalUc: number;
  subtotalCost: number;
}

export interface PubgUcOptimizationResult {
  targetUc: number;
  ladder: PubgUcLadderId;
  totalCost: number;
  totalUcReceived: number;
  excessUc: number;
  effectiveCostPerUc: number;
  totalPackCount: number;
  breakdown: PubgPackCombinationItem[];
  singlePackOvershoot: {
    pack: PubgUcPack;
    count: number;
    totalUcReceived: number;
    totalCost: number;
    effectiveCostPerUc: number;
  } | null;
}

/**
 * Exact lowest-cost UC bundle solver using integer minor-unit (cents/paise) DP.
 * Guarantees achieving totalUcReceived >= targetUc at minimum totalCost,
 * tie-breaking equal cost by higher totalUcReceived, then fewer packs.
 */
export function optimizeUcPacks(
  rawTargetUc: number,
  rawPacks: ReadonlyArray<PubgUcPack>,
  ladder: PubgUcLadderId
): PubgUcOptimizationResult | null {
  const targetUc = Math.max(1, Math.min(250000, Math.round(rawTargetUc)));
  const validPacks = rawPacks
    .map((p) => ({
      ...p,
      baseUc: Math.max(0, Math.round(p.baseUc)),
      bonusUc: Math.max(0, Math.round(p.bonusUc)),
      totalUc: Math.max(0, Math.round(p.baseUc) + Math.round(p.bonusUc)),
      price: Math.max(0, Number(p.price)),
    }))
    .filter((p) => p.totalUc > 0 && p.price > 0);

  if (validPacks.length === 0) return null;

  const sortedPacks = [...validPacks].sort((a, b) => a.totalUc - b.totalUc);
  const maxPackUc = sortedPacks[sortedPacks.length - 1].totalUc;

  // For large targets above DP threshold, peel multiples of the best-efficiency pack first,
  // leaving a generous DP remainder so edge-case pack combinations remain exact.
  const bestEffPack = [...sortedPacks].sort(
    (a, b) => a.price / a.totalUc - b.price / b.totalUc
  )[0];

  const DP_THRESHOLD = 18000;
  let prefixCount = 0;
  let dpTarget = targetUc;

  if (targetUc > DP_THRESHOLD) {
    const excessTarget = targetUc - DP_THRESHOLD;
    prefixCount = Math.floor(excessTarget / bestEffPack.totalUc);
    dpTarget = targetUc - prefixCount * bestEffPack.totalUc;
  }

  const dpLimit = dpTarget + maxPackUc;
  const INF = Number.MAX_SAFE_INTEGER;
  const minCostMinor = new Float64Array(dpLimit + 1).fill(INF);
  const packUsedCount = new Float64Array(dpLimit + 1).fill(INF);
  const prevState = new Int32Array(dpLimit + 1).fill(-1);
  const chosenPackIdx = new Int32Array(dpLimit + 1).fill(-1);

  minCostMinor[0] = 0;
  packUsedCount[0] = 0;

  const packMinorPrices = sortedPacks.map((p) => Math.round(p.price * 100));

  for (let u = 0; u <= dpLimit; u++) {
    if (minCostMinor[u] === INF) continue;
    for (let i = 0; i < sortedPacks.length; i++) {
      const nextU = u + sortedPacks[i].totalUc;
      if (nextU > dpLimit) continue;
      const nextCost = minCostMinor[u] + packMinorPrices[i];
      const nextCount = packUsedCount[u] + 1;
      if (
        nextCost < minCostMinor[nextU] ||
        (nextCost === minCostMinor[nextU] && nextCount < packUsedCount[nextU])
      ) {
        minCostMinor[nextU] = nextCost;
        packUsedCount[nextU] = nextCount;
        prevState[nextU] = u;
        chosenPackIdx[nextU] = i;
      }
    }
  }

  // Pick optimal state u >= dpTarget minimizing cost (tie-break: higher u, fewer packs)
  let bestU = -1;
  let bestCost = INF;
  let bestCount = INF;

  for (let u = dpTarget; u <= dpLimit; u++) {
    const c = minCostMinor[u];
    if (c === INF) continue;
    const cnt = packUsedCount[u];
    if (
      c < bestCost ||
      (c === bestCost && u > bestU) ||
      (c === bestCost && u === bestU && cnt < bestCount)
    ) {
      bestCost = c;
      bestU = u;
      bestCount = cnt;
    }
  }

  if (bestU < 0) return null;

  const countsById = new Map<string, number>();
  let cursor = bestU;
  while (cursor > 0) {
    const idx = chosenPackIdx[cursor];
    if (idx < 0) break;
    const p = sortedPacks[idx];
    countsById.set(p.id, (countsById.get(p.id) ?? 0) + 1);
    cursor = prevState[cursor];
  }

  if (prefixCount > 0) {
    countsById.set(
      bestEffPack.id,
      (countsById.get(bestEffPack.id) ?? 0) + prefixCount
    );
  }

  const breakdown: PubgPackCombinationItem[] = [];
  let totalCostMinor = 0;
  let totalUcReceived = 0;
  let totalPackCount = 0;

  // Order largest pack first for clear reading
  for (const pack of [...sortedPacks].reverse()) {
    const count = countsById.get(pack.id) ?? 0;
    if (count <= 0) continue;
    const subtotalUc = pack.totalUc * count;
    const subtotalMinor = Math.round(pack.price * 100) * count;
    totalUcReceived += subtotalUc;
    totalCostMinor += subtotalMinor;
    totalPackCount += count;
    breakdown.push({
      pack,
      count,
      subtotalUc,
      subtotalCost: subtotalMinor / 100,
    });
  }

  const totalCost = totalCostMinor / 100;

  // Single-pack overshoot reference: cheapest single pack tier >= targetUc (if any pack can reach in 1)
  // or next single-pack tier larger than the main pack used.
  const singlePackCandidates = sortedPacks
    .map((pack) => {
      const count = Math.ceil(targetUc / pack.totalUc);
      const costMinor = Math.round(pack.price * 100) * count;
      const totalUc = pack.totalUc * count;
      return {
        pack,
        count,
        totalUcReceived: totalUc,
        costMinor,
        totalCost: costMinor / 100,
        effectiveCostPerUc: costMinor / 100 / totalUc,
      };
    })
    .filter((c) => c.count === 1 && c.totalUcReceived > totalUcReceived)
    .sort((a, b) => a.costMinor - b.costMinor);

  const singleOvershoot = singlePackCandidates[0] ?? null;

  return {
    targetUc,
    ladder,
    totalCost,
    totalUcReceived,
    excessUc: Math.max(0, totalUcReceived - targetUc),
    effectiveCostPerUc: totalUcReceived > 0 ? totalCost / totalUcReceived : 0,
    totalPackCount,
    breakdown,
    singlePackOvershoot: singleOvershoot
      ? {
          pack: singleOvershoot.pack,
          count: singleOvershoot.count,
          totalUcReceived: singleOvershoot.totalUcReceived,
          totalCost: singleOvershoot.totalCost,
          effectiveCostPerUc: singleOvershoot.effectiveCostPerUc,
        }
      : null,
  };
}
