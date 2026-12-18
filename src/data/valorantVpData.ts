/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §1 Valorant VP Packs, Skin/Bundle/Battle Pass Presets, and §16 Night Market Math
 *
 * US bundles (USD; checked 1 Dec 2026) and EUR mirror (round € prices for the same VP tiers).
 * Other regions (such as Japan 9 Dec 2026 volatility) and unverified pricing sources are excluded.
 * Night Market rules exclude any speculative Act dates or countdown timers.
 */

export type ValorantCurrency = 'usd' | 'eur';

export interface ValorantVpPack {
  id: string;
  priceUsd: number;
  priceUsdCents: number;
  priceEur: number;
  priceEurCents: number;
  baseVp: number;
  bonusVp: number;
  totalVp: number;
  vpPerDollarLabel: string;
  vpPerEurLabel: string;
}

export const VALORANT_VP_PACKS: ReadonlyArray<ValorantVpPack> = [
  {
    id: 'vp_475',
    priceUsd: 4.99,
    priceUsdCents: 499,
    priceEur: 5,
    priceEurCents: 500,
    baseVp: 475,
    bonusVp: 0,
    totalVp: 475,
    vpPerDollarLabel: '95.2 VP/$',
    vpPerEurLabel: '95.0 VP/€',
  },
  {
    id: 'vp_1000',
    priceUsd: 9.99,
    priceUsdCents: 999,
    priceEur: 10,
    priceEurCents: 1000,
    baseVp: 950,
    bonusVp: 50,
    totalVp: 1000,
    vpPerDollarLabel: '100.1 VP/$',
    vpPerEurLabel: '100.0 VP/€',
  },
  {
    id: 'vp_2050',
    priceUsd: 19.99,
    priceUsdCents: 1999,
    priceEur: 20,
    priceEurCents: 2000,
    baseVp: 1900,
    bonusVp: 150,
    totalVp: 2050,
    vpPerDollarLabel: '102.6 VP/$',
    vpPerEurLabel: '102.5 VP/€',
  },
  {
    id: 'vp_3650',
    priceUsd: 34.99,
    priceUsdCents: 3499,
    priceEur: 35,
    priceEurCents: 3500,
    baseVp: 3325,
    bonusVp: 325,
    totalVp: 3650,
    vpPerDollarLabel: '104.3 VP/$',
    vpPerEurLabel: '104.3 VP/€',
  },
  {
    id: 'vp_5350',
    priceUsd: 49.99,
    priceUsdCents: 4999,
    priceEur: 50,
    priceEurCents: 5000,
    baseVp: 4750,
    bonusVp: 600,
    totalVp: 5350,
    vpPerDollarLabel: '107.0 VP/$',
    vpPerEurLabel: '107.0 VP/€',
  },
  {
    id: 'vp_11000',
    priceUsd: 99.99,
    priceUsdCents: 9999,
    priceEur: 100,
    priceEurCents: 10000,
    baseVp: 9500,
    bonusVp: 1500,
    totalVp: 11000,
    vpPerDollarLabel: '110.0 VP/$',
    vpPerEurLabel: '110.0 VP/€',
  },
];

export interface ValorantPresetTier {
  id: string;
  label: string;
  group: 'pass' | 'skin' | 'bundle';
  vp: number;
}

export const VALORANT_VP_PRESETS: ReadonlyArray<ValorantPresetTier> = [
  { id: 'battle-pass', label: 'Premium Battle Pass', group: 'pass', vp: 1000 },
  { id: 'select-skin', label: 'Select Skin', group: 'skin', vp: 875 },
  { id: 'deluxe-skin', label: 'Deluxe Skin', group: 'skin', vp: 1275 },
  { id: 'premium-skin', label: 'Premium Skin', group: 'skin', vp: 1775 },
  { id: 'exclusive-skin', label: 'Exclusive Skin', group: 'skin', vp: 2175 },
  { id: 'ultra-skin', label: 'Ultra Skin', group: 'skin', vp: 2475 },
  { id: 'select-bundle', label: 'Select Bundle', group: 'bundle', vp: 3500 },
  { id: 'deluxe-bundle', label: 'Deluxe Bundle', group: 'bundle', vp: 5100 },
  { id: 'premium-bundle', label: 'Premium Bundle', group: 'bundle', vp: 7100 },
  { id: 'exclusive-bundle', label: 'Exclusive Bundle', group: 'bundle', vp: 8700 },
  { id: 'ultra-bundle', label: 'Ultra Bundle', group: 'bundle', vp: 9900 },
];

export const VALORANT_VP_REFERENCE_NOTES = {
  referencePriceNotice:
    'Reference prices, checked 1 Dec 2026 (US USD packs and round € EUR mirror for the same VP amounts; excludes other regions due to regional price shifts such as Japan’s 9 Dec 2026 update).',
  bundleNotice:
    'Skin editions: Select (875 VP), Deluxe (1,275 VP), Premium (1,775 VP), Exclusive (2,175 VP), Ultra (2,475 VP). Bundles: Select (3,500 VP), Deluxe (5,100 VP), Premium (7,100 VP), Exclusive (8,700 VP), Ultra (9,900 VP). Premium Battle Pass: 1,000 VP.',
} as const;

export const VALORANT_NIGHT_MARKET_RULES: ReadonlyArray<string> = [
  'Runs once per Act (~every 2 months) for ~2 weeks with 6 personal weapon skin offers.',
  'Each slot rolls a random discount between 10% and 49% off; offers are personal and cannot be rerolled.',
  'At least 2 offers are guaranteed to be Premium Edition gun skins or melee skins (in place since patch 2.02).',
  'Eligible pool covers Select, Deluxe, and Premium gun skins plus melee skins priced ≤ 3,550 VP from collections at least 2 Acts old, with at most 2 skins per weapon type.',
];

export interface ValorantPackBreakdownItem {
  pack: ValorantVpPack;
  count: number;
  subtotalVp: number;
  subtotalCurrency: number;
  subtotalCents: number;
}

export interface ValorantVpToCurrencyResult {
  currency: ValorantCurrency;
  targetVp: number;
  totalCurrency: number;
  totalCents: number;
  totalVpReceived: number;
  leftoverVp: number;
  totalPacks: number;
  effectiveVpPerUnit: number;
  breakdown: ValorantPackBreakdownItem[];
  formulaSummary: string;
}

export interface ValorantCurrencyToVpResult {
  currency: ValorantCurrency;
  budgetAmount: number;
  totalVpReceived: number;
  totalSpentCurrency: number;
  totalSpentCents: number;
  unspentBudgetCurrency: number;
  totalPacks: number;
  effectiveVpPerUnit: number;
  breakdown: ValorantPackBreakdownItem[];
  formulaSummary: string;
}

export interface NightMarketOfferInput {
  id: string;
  label: string;
  storeVp: number;
  discountPct: number;
  selected: boolean;
}

export interface NightMarketOfferCalculated extends NightMarketOfferInput {
  clampedStoreVp: number;
  clampedDiscountPct: number;
  discountedVp: number;
  savedVp: number;
}

export interface NightMarketSummaryResult {
  offers: NightMarketOfferCalculated[];
  selectedCount: number;
  totalStoreVp: number;
  totalPayVp: number;
  totalSavedVp: number;
  effectiveDiscountPct: number;
}

const LARGEST_PACK = VALORANT_VP_PACKS[VALORANT_VP_PACKS.length - 1]; // 11,000 VP ($99.99 / €100)

function getPackPriceCents(pack: ValorantVpPack, currency: ValorantCurrency): number {
  return currency === 'usd' ? pack.priceUsdCents : pack.priceEurCents;
}

export function formatValorantMoney(amount: number, currency: ValorantCurrency): string {
  const symbol = currency === 'usd' ? '$' : '€';
  if (currency === 'eur' && Math.abs(amount - Math.round(amount)) < 0.001) {
    return `${symbol}${Math.round(amount).toLocaleString()}`;
  }
  return `${symbol}${amount.toFixed(2)}`;
}

/**
 * Finds the exact combination of the 6 §1 Valorant VP packs reaching >= targetVp
 * at minimum total cost in the chosen currency ('usd' | 'eur').
 * Tie-breaks strictly on: lowest cost -> least leftover VP -> fewest packs.
 */
export function solveValorantVpToCurrency(
  rawTargetVp: number,
  currency: ValorantCurrency = 'usd'
): ValorantVpToCurrencyResult {
  const targetVp = Math.max(1, Math.min(500000, Math.round(Number(rawTargetVp) || 0)));

  // Peel 11,000 VP packs (highest efficiency 110.0 VP/unit in both USD & EUR) when goal exceeds 33,000 VP
  let prefixCount = 0;
  let remGoal = targetVp;
  if (remGoal > 33000) {
    prefixCount = Math.floor((remGoal - 22000) / LARGEST_PACK.totalVp);
    remGoal -= prefixCount * LARGEST_PACK.totalVp;
  }

  const maxPackVp = LARGEST_PACK.totalVp;
  const dpLimit = remGoal + maxPackVp;
  const INF = 1_000_000_000;

  const minCents = new Int32Array(dpLimit + 1).fill(INF);
  const minPacks = new Int32Array(dpLimit + 1).fill(INF);
  const chosenIdx = new Int8Array(dpLimit + 1).fill(-1);

  minCents[0] = 0;
  minPacks[0] = 0;

  for (let v = 1; v <= dpLimit; v++) {
    for (let i = 0; i < VALORANT_VP_PACKS.length; i++) {
      const p = VALORANT_VP_PACKS[i];
      if (p.totalVp > v) continue;
      const prev = v - p.totalVp;
      if (minCents[prev] === INF) continue;
      const candCents = minCents[prev] + getPackPriceCents(p, currency);
      const candPacks = minPacks[prev] + 1;
      if (
        candCents < minCents[v] ||
        (candCents === minCents[v] && candPacks < minPacks[v])
      ) {
        minCents[v] = candCents;
        minPacks[v] = candPacks;
        chosenIdx[v] = i;
      }
    }
  }

  let bestVp = -1;
  let bestCents = INF;
  let bestPacks = INF;

  for (let v = remGoal; v <= dpLimit; v++) {
    if (minCents[v] === INF) continue;
    if (
      minCents[v] < bestCents ||
      (minCents[v] === bestCents && v < bestVp) ||
      (minCents[v] === bestCents && v === bestVp && minPacks[v] < bestPacks)
    ) {
      bestVp = v;
      bestCents = minCents[v];
      bestPacks = minPacks[v];
    }
  }

  const counts = new Map<string, number>();
  if (prefixCount > 0) {
    counts.set(LARGEST_PACK.id, prefixCount);
  }

  let cursor = bestVp;
  while (cursor > 0) {
    const idx = chosenIdx[cursor];
    if (idx < 0) break;
    const p = VALORANT_VP_PACKS[idx];
    counts.set(p.id, (counts.get(p.id) ?? 0) + 1);
    cursor -= p.totalVp;
  }

  const packMap = new Map(VALORANT_VP_PACKS.map((p) => [p.id, p]));
  const breakdown: ValorantPackBreakdownItem[] = Array.from(counts.entries())
    .map(([id, count]) => {
      const pack = packMap.get(id)!;
      const subtotalCents = getPackPriceCents(pack, currency) * count;
      return {
        pack,
        count,
        subtotalVp: pack.totalVp * count,
        subtotalCents,
        subtotalCurrency: Math.round(subtotalCents) / 100,
      };
    })
    .sort((a, b) => a.pack.totalVp - b.pack.totalVp);

  const largestPackCents = getPackPriceCents(LARGEST_PACK, currency);
  const totalCents = prefixCount * largestPackCents + bestCents;
  const totalCurrency = Math.round(totalCents) / 100;
  const totalVpReceived = prefixCount * LARGEST_PACK.totalVp + bestVp;
  const leftoverVp = Math.max(0, totalVpReceived - targetVp);
  const totalPacks = prefixCount + bestPacks;
  const effectiveVpPerUnit =
    totalCurrency > 0 ? Number((totalVpReceived / totalCurrency).toFixed(2)) : 0;

  const formulaSummary = breakdown
    .map((item) =>
      item.count > 1
        ? `${item.count} × ${item.pack.totalVp.toLocaleString()} VP`
        : `${item.pack.totalVp.toLocaleString()} VP`
    )
    .join(' + ');

  return {
    currency,
    targetVp,
    totalCurrency,
    totalCents,
    totalVpReceived,
    leftoverVp,
    totalPacks,
    effectiveVpPerUnit,
    breakdown,
    formulaSummary,
  };
}

/**
 * Reverse converter (USD or EUR budget -> Max VP purchasable across §1 packs):
 * Maximizes totalVpReceived within budgetAmount; tie-breaks equal VP on lowest spent cost -> fewest packs.
 */
export function solveValorantCurrencyToVp(
  rawBudget: number,
  currency: ValorantCurrency = 'usd'
): ValorantCurrencyToVpResult {
  const budgetAmount = Math.max(0, Math.min(50000, Number(rawBudget) || 0));
  const budgetCents = Math.round(budgetAmount * 100);
  const minPackCents = getPackPriceCents(VALORANT_VP_PACKS[0], currency);

  if (budgetCents < minPackCents) {
    const minStr = formatValorantMoney(minPackCents / 100, currency);
    return {
      currency,
      budgetAmount,
      totalVpReceived: 0,
      totalSpentCurrency: 0,
      totalSpentCents: 0,
      unspentBudgetCurrency: Number(budgetAmount.toFixed(2)),
      totalPacks: 0,
      effectiveVpPerUnit: 0,
      breakdown: [],
      formulaSummary: `Budget below ${minStr} minimum pack`,
    };
  }

  let prefixCount = 0;
  let remCents = budgetCents;
  const largestPackCents = getPackPriceCents(LARGEST_PACK, currency);
  const DP_CAP_CENTS = 25000;
  if (remCents > DP_CAP_CENTS) {
    prefixCount = Math.floor((remCents - DP_CAP_CENTS) / largestPackCents);
    remCents -= prefixCount * largestPackCents;
  }

  const dpVp = new Int32Array(remCents + 1).fill(0);
  const dpCost = new Int32Array(remCents + 1).fill(0);
  const dpPacks = new Int32Array(remCents + 1).fill(0);
  const prevC = new Int32Array(remCents + 1).fill(-1);
  const chosenIdx = new Int8Array(remCents + 1).fill(-1);

  for (let c = 1; c <= remCents; c++) {
    dpVp[c] = dpVp[c - 1];
    dpCost[c] = dpCost[c - 1];
    dpPacks[c] = dpPacks[c - 1];
    prevC[c] = c - 1;
    chosenIdx[c] = -1;

    for (let i = 0; i < VALORANT_VP_PACKS.length; i++) {
      const p = VALORANT_VP_PACKS[i];
      const pCents = getPackPriceCents(p, currency);
      if (pCents > c) continue;
      const candVp = dpVp[c - pCents] + p.totalVp;
      const candCost = dpCost[c - pCents] + pCents;
      const candPacks = dpPacks[c - pCents] + 1;
      if (
        candVp > dpVp[c] ||
        (candVp === dpVp[c] && candCost < dpCost[c]) ||
        (candVp === dpVp[c] && candCost === dpCost[c] && candPacks < dpPacks[c])
      ) {
        dpVp[c] = candVp;
        dpCost[c] = candCost;
        dpPacks[c] = candPacks;
        prevC[c] = c - pCents;
        chosenIdx[c] = i;
      }
    }
  }

  const counts = new Map<string, number>();
  if (prefixCount > 0) {
    counts.set(LARGEST_PACK.id, prefixCount);
  }

  let cursor = remCents;
  while (cursor > 0) {
    const idx = chosenIdx[cursor];
    if (idx >= 0) {
      const p = VALORANT_VP_PACKS[idx];
      counts.set(p.id, (counts.get(p.id) ?? 0) + 1);
    }
    cursor = prevC[cursor];
  }

  const packMap = new Map(VALORANT_VP_PACKS.map((p) => [p.id, p]));
  const breakdown: ValorantPackBreakdownItem[] = Array.from(counts.entries())
    .map(([id, count]) => {
      const pack = packMap.get(id)!;
      const subtotalCents = getPackPriceCents(pack, currency) * count;
      return {
        pack,
        count,
        subtotalVp: pack.totalVp * count,
        subtotalCents,
        subtotalCurrency: Math.round(subtotalCents) / 100,
      };
    })
    .sort((a, b) => a.pack.totalVp - b.pack.totalVp);

  const totalVpReceived = prefixCount * LARGEST_PACK.totalVp + dpVp[remCents];
  const totalSpentCents = prefixCount * largestPackCents + dpCost[remCents];
  const totalSpentCurrency = Math.round(totalSpentCents) / 100;
  const unspentBudgetCurrency = Math.max(
    0,
    Math.round(budgetCents - totalSpentCents) / 100
  );
  const totalPacks = prefixCount + dpPacks[remCents];
  const effectiveVpPerUnit =
    totalSpentCurrency > 0
      ? Number((totalVpReceived / totalSpentCurrency).toFixed(2))
      : 0;

  const formulaSummary =
    breakdown.length > 0
      ? breakdown
          .map((item) =>
            item.count > 1
              ? `${item.count} × ${item.pack.totalVp.toLocaleString()} VP`
              : `${item.pack.totalVp.toLocaleString()} VP`
          )
          .join(' + ')
      : `Budget below ${formatValorantMoney(minPackCents / 100, currency)} minimum pack`;

  return {
    currency,
    budgetAmount,
    totalVpReceived,
    totalSpentCurrency,
    totalSpentCents,
    unspentBudgetCurrency,
    totalPacks,
    effectiveVpPerUnit,
    breakdown,
    formulaSummary,
  };
}

/**
 * §16 Night Market Offer Calculator (up to 6 user-entered offers).
 * Rounds discounted VP to nearest integer VP via Math.round(storeVp * (1 - discount / 100)).
 */
export function calculateNightMarketOffers(
  offers: ReadonlyArray<NightMarketOfferInput>
): NightMarketSummaryResult {
  const capped = offers.slice(0, 6);
  const calculated: NightMarketOfferCalculated[] = capped.map((offer) => {
    const clampedStoreVp = Math.max(0, Math.min(10000, Math.round(Number(offer.storeVp) || 0)));
    const rawPct = Number(offer.discountPct);
    const clampedDiscountPct = Number.isFinite(rawPct)
      ? Math.max(10, Math.min(49, Math.round(rawPct)))
      : 10;
    const discountedVp =
      clampedStoreVp > 0
        ? Math.round(clampedStoreVp * (1 - clampedDiscountPct / 100))
        : 0;
    const savedVp = Math.max(0, clampedStoreVp - discountedVp);

    return {
      ...offer,
      clampedStoreVp,
      clampedDiscountPct,
      discountedVp,
      savedVp,
    };
  });

  const selectedOffers = calculated.filter((o) => o.selected && o.clampedStoreVp > 0);
  const totalStoreVp = selectedOffers.reduce((sum, o) => sum + o.clampedStoreVp, 0);
  const totalPayVp = selectedOffers.reduce((sum, o) => sum + o.discountedVp, 0);
  const totalSavedVp = Math.max(0, totalStoreVp - totalPayVp);
  const effectiveDiscountPct =
    totalStoreVp > 0 ? Number(((totalSavedVp / totalStoreVp) * 100).toFixed(1)) : 0;

  return {
    offers: calculated,
    selectedCount: selectedOffers.length,
    totalStoreVp,
    totalPayVp,
    totalSavedVp,
    effectiveDiscountPct,
  };
}
