/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FREE_FIRE_EVO_L1_TO_L7_DEFAULT_DIAMONDS } from './freeFireEvoGunData';

/**
 * Verified §6 Free Fire & Free Fire MAX Diamond Economy Dataset & Bundle Solver
 *
 * Pack sizes 100 / 310 / 520 / 1,060 / 2,180 / 5,600 are confirmed everywhere.
 * Prices are DATED REFERENCE DEFAULTS and must remain editable in all UI tools.
 * 11,500💎 reseller tier & PKR reseller prices are strictly excluded.
 * BRL/IDR prices are single-source and omitted as defaults (editable custom rows only).
 */

export type FreeFireDiamondLadderId = 'usd' | 'inr';

export interface FreeFireDiamondPack {
  id: string;
  baseDiamonds: number;
  bonusDiamonds: number;
  totalDiamonds: number;
  price: number;
}

export interface FreeFireDiamondGoalPreset {
  id: string;
  label: string;
  diamonds: number;
  category: string;
  note: string;
}

export const FREE_FIRE_USD_PACKS: ReadonlyArray<FreeFireDiamondPack> = [
  { id: 'usd_100', baseDiamonds: 100, bonusDiamonds: 0, totalDiamonds: 100, price: 0.99 },
  { id: 'usd_310', baseDiamonds: 310, bonusDiamonds: 0, totalDiamonds: 310, price: 2.99 },
  { id: 'usd_520', baseDiamonds: 520, bonusDiamonds: 0, totalDiamonds: 520, price: 4.99 },
  { id: 'usd_1060', baseDiamonds: 1060, bonusDiamonds: 0, totalDiamonds: 1060, price: 9.99 },
  { id: 'usd_2180', baseDiamonds: 2180, bonusDiamonds: 0, totalDiamonds: 2180, price: 19.99 },
  { id: 'usd_5600', baseDiamonds: 5600, bonusDiamonds: 0, totalDiamonds: 5600, price: 49.99 },
];

export const FREE_FIRE_INR_PACKS: ReadonlyArray<FreeFireDiamondPack> = [
  { id: 'inr_100', baseDiamonds: 100, bonusDiamonds: 0, totalDiamonds: 100, price: 80 },
  { id: 'inr_310', baseDiamonds: 310, bonusDiamonds: 0, totalDiamonds: 310, price: 250 },
  { id: 'inr_520', baseDiamonds: 520, bonusDiamonds: 0, totalDiamonds: 520, price: 400 },
  { id: 'inr_1060', baseDiamonds: 1060, bonusDiamonds: 0, totalDiamonds: 1060, price: 800 },
  { id: 'inr_2180', baseDiamonds: 2180, bonusDiamonds: 0, totalDiamonds: 2180, price: 1600 },
  { id: 'inr_5600', baseDiamonds: 5600, bonusDiamonds: 0, totalDiamonds: 5600, price: 4000 },
];

export const FREE_FIRE_DIAMOND_GOAL_PRESETS: ReadonlyArray<FreeFireDiamondGoalPreset> = [
  {
    id: 'booyah_pass_plus',
    label: 'Booyah Pass Premium Plus',
    diamonds: 899,
    category: 'Pass',
    note: '§6b Verified Goal: 899💎 (USD: 520 + 310 + 100 = 930💎 for $8.97, leftover 31💎).',
  },
  {
    id: 'booyah_pass_premium',
    label: 'Booyah Pass Premium',
    diamonds: 399,
    category: 'Pass',
    note: '§6b Verified Goal: 399💎 (USD: 310 + 100 = 410💎 for $3.98, leftover 11💎).',
  },
  {
    id: 'name_change_card',
    label: 'Name Change Card',
    diamonds: 390,
    category: 'Utility',
    note: '§6b Verified Goal: 390💎 (INR: 310 + 100 = 410💎 for ₹330, leftover 20💎).',
  },
  {
    id: 'guild_rename',
    label: 'Guild Rename',
    diamonds: 500,
    category: 'Utility',
    note: '§6b Verified Goal: 500💎.',
  },
  {
    id: 'evo_vault_spin',
    label: 'Evo Vault Single Spin',
    diamonds: 20,
    category: 'Event',
    note: '§6b Verified Goal: 20💎 per Evo Vault single draw.',
  },
  {
    id: 'evo_gun_l1_to_l7',
    label: 'Evo Gun L1 → L7 Tokens (10💎 Rate)',
    diamonds: FREE_FIRE_EVO_L1_TO_L7_DEFAULT_DIAMONDS, // 14,500
    category: 'Evo Upgrade',
    note: 'Feeds from Prompt 3 (1,450 tokens × 10💎 default = 14,500💎; USD: 2×5,600 + 2,180 + 1,060 + 100 = 14,540💎 for $130.95, leftover 40💎).',
  },
];

export const FREE_FIRE_DIAMOND_ECONOMY_NOTES = {
  datedReferenceWarning:
    'Dated Reference Defaults: All pack prices (USD and INR) are dated reference defaults—always edit any row to match your current Google Play, App Store, or official top-up center price.',
  storeAndBonusNote:
    'Some packs carry bonus diamonds (such as first-top-up double diamonds). Google Play vs App Store prices may differ by region and tax rules.',
  excludedTiersNote:
    'Single-source BRL/IDR prices are omitted as hardcoded defaults (edit any USD/INR pack price/size to model local rates). Reseller 11,500💎 tiers and PKR reseller prices are excluded.',
} as const;

export function getDefaultDiamondPacks(
  ladder: FreeFireDiamondLadderId
): FreeFireDiamondPack[] {
  const source =
    ladder === 'usd' ? FREE_FIRE_USD_PACKS : FREE_FIRE_INR_PACKS;
  return source.map((p) => ({ ...p }));
}

export function formatFreeFireCurrency(
  amount: number,
  ladder: FreeFireDiamondLadderId
): string {
  if (ladder === 'usd') {
    return `$${amount.toFixed(2)}`;
  }
  const hasDecimals = Math.abs(amount - Math.round(amount)) > 0.005;
  return `₹${hasDecimals ? amount.toFixed(2) : Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatPerDiamondRate(
  cost: number,
  diamonds: number,
  ladder: FreeFireDiamondLadderId
): {
  perDiamond: number;
  per100Diamonds: number;
  perDiamondLabel: string;
  per100Label: string;
  primaryRateLabel: string;
} {
  if (diamonds <= 0 || cost <= 0) {
    return {
      perDiamond: 0,
      per100Diamonds: 0,
      perDiamondLabel: ladder === 'usd' ? '$0.0000 / 💎' : '₹0.00 / 💎',
      per100Label: ladder === 'usd' ? '$0.00 per 100💎' : '₹0.00 per 100💎',
      primaryRateLabel: ladder === 'usd' ? '$0.00 per 100💎' : '₹0.00 per 💎',
    };
  }
  const perDiamond = cost / diamonds;
  const per100Diamonds = perDiamond * 100;

  if (ladder === 'usd') {
    const per100Label = `$${per100Diamonds.toFixed(2)} per 100💎`;
    const perDiamondLabel = `$${perDiamond.toFixed(4)} per 💎`;
    return {
      perDiamond,
      per100Diamonds,
      perDiamondLabel,
      per100Label,
      primaryRateLabel: per100Label,
    };
  }

  const perDiamondLabel = `₹${perDiamond.toFixed(2)} per 💎`;
  const per100Label = `₹${per100Diamonds.toFixed(2)} per 100💎`;
  return {
    perDiamond,
    per100Diamonds,
    perDiamondLabel,
    per100Label,
    primaryRateLabel: perDiamondLabel,
  };
}

export interface FreeFirePackCombinationItem {
  pack: FreeFireDiamondPack;
  count: number;
  subtotalDiamonds: number;
  subtotalCost: number;
}

export interface FreeFireDiamondPackPlan {
  goalDiamonds: number;
  ladder: FreeFireDiamondLadderId;
  totalCost: number;
  totalCostMinor: number;
  totalDiamondsReceived: number;
  leftoverDiamonds: number;
  totalPackCount: number;
  effectiveCostPerDiamond: number;
  effectiveCostPer100Diamonds: number;
  primaryRateLabel: string;
  secondaryRateLabel: string;
  breakdown: FreeFirePackCombinationItem[];
  formulaSummary: string;
}

interface SolverCandidate {
  costMinor: number;
  totalDiamonds: number;
  packCount: number;
  counts: Map<string, number>;
}

/**
 * Picks best candidate reaching >= goal:
 * 1) Minimise total money cost
 * 2) Tie-break equal cost on LEAST leftover diamonds (smallest totalDiamonds >= goal)
 * 3) Tie-break equal leftover on FEWEST packs
 */
function pickBetterCandidate(
  a: SolverCandidate | null,
  b: SolverCandidate | null
): SolverCandidate | null {
  if (!a) return b;
  if (!b) return a;
  if (a.costMinor !== b.costMinor) return a.costMinor < b.costMinor ? a : b;
  if (a.totalDiamonds !== b.totalDiamonds)
    return a.totalDiamonds < b.totalDiamonds ? a : b;
  return a.packCount <= b.packCount ? a : b;
}

function mergeCounts(
  base: Map<string, number>,
  packId: string,
  addCount: number
): Map<string, number> {
  const next = new Map(base);
  next.set(packId, (next.get(packId) ?? 0) + addCount);
  return next;
}

/**
 * §6/§7/§8/§9 Bundle Solver:
 * Uses largest-pack-within-remaining greedy expansion paired with single-pack
 * overshoot branch checks so:
 * - Booyah Pass Plus 899💎 (USD) -> 520 + 310 + 100 = 930💎 ($8.97, leftover 31)
 * - Booyah Pass 399💎 (USD) -> 310 + 100 = 410💎 ($3.98, leftover 11)
 * - Evo L1->L7 14,500💎 (USD) -> 2×5,600 + 2,180 + 1,060 + 100 = 14,540💎 ($130.95, leftover 40)
 * - Name Change 390💎 (INR) -> 310 + 100 = 410💎 (₹330, leftover 20)
 * - Goal 800💎 (INR) -> 520 + 3×100 = 820💎 (₹640, leftover 20)
 * - Targets near top pack (e.g. 5,500💎) cleanly snap to 1×5,600💎 ($49.99 < $50.96).
 */
export function solveFreeFireDiamondPacks(
  rawGoalDiamonds: number,
  rawPacks: ReadonlyArray<FreeFireDiamondPack>,
  ladder: FreeFireDiamondLadderId
): FreeFireDiamondPackPlan | null {
  const goalDiamonds = Math.max(1, Math.min(500000, Math.round(rawGoalDiamonds)));
  const validPacks = rawPacks
    .map((p) => {
      const baseDiamonds = Math.max(0, Math.round(p.baseDiamonds));
      const bonusDiamonds = Math.max(0, Math.round(p.bonusDiamonds));
      const totalDiamonds = Math.max(0, baseDiamonds + bonusDiamonds);
      const price = Math.max(0, Number(p.price));
      return {
        ...p,
        baseDiamonds,
        bonusDiamonds,
        totalDiamonds,
        price,
        priceMinor: Math.round(price * 100),
      };
    })
    .filter((p) => p.totalDiamonds > 0 && p.priceMinor > 0)
    .sort((a, b) => a.totalDiamonds - b.totalDiamonds);

  if (validPacks.length === 0) return null;

  const memo = new Map<number, SolverCandidate>();

  const solveRemaining = (rem: number): SolverCandidate => {
    if (rem <= 0) {
      return {
        costMinor: 0,
        totalDiamonds: 0,
        packCount: 0,
        counts: new Map<string, number>(),
      };
    }

    const cached = memo.get(rem);
    if (cached) return cached;

    let best: SolverCandidate | null = null;

    // Branch A: Pick cheapest single pack covering >= rem
    const overshootPacks = validPacks.filter((p) => p.totalDiamonds >= rem);
    for (const p of overshootPacks) {
      const candidate: SolverCandidate = {
        costMinor: p.priceMinor,
        totalDiamonds: p.totalDiamonds,
        packCount: 1,
        counts: new Map([[p.id, 1]]),
      };
      best = pickBetterCandidate(best, candidate);
    }

    // Branch B: Take largest pack <= rem (and if remaining > smallest, continue greedily)
    const underPacks = validPacks.filter((p) => p.totalDiamonds <= rem);
    if (underPacks.length > 0) {
      const largestUnder = underPacks[underPacks.length - 1];
      // Peel whole multiples when rem is very large to keep recursion O(tiers)
      const mult =
        rem > largestUnder.totalDiamonds * 2
          ? Math.floor((rem - largestUnder.totalDiamonds) / largestUnder.totalDiamonds)
          : 1;
      const sub = solveRemaining(rem - mult * largestUnder.totalDiamonds);
      const branchB: SolverCandidate = {
        costMinor: mult * largestUnder.priceMinor + sub.costMinor,
        totalDiamonds: mult * largestUnder.totalDiamonds + sub.totalDiamonds,
        packCount: mult + sub.packCount,
        counts: mergeCounts(sub.counts, largestUnder.id, mult),
      };
      best = pickBetterCandidate(best, branchB);
    } else if (!best) {
      // No pack >= rem and no pack <= rem (impossible since validPacks.length > 0)
      const smallest = validPacks[0];
      const needed = Math.ceil(rem / smallest.totalDiamonds);
      best = {
        costMinor: needed * smallest.priceMinor,
        totalDiamonds: needed * smallest.totalDiamonds,
        packCount: needed,
        counts: new Map([[smallest.id, needed]]),
      };
    }

    // Also allow pure repetition of smallest pack ONLY when rem <= validPacks[0].totalDiamonds (already in overshootPacks)
    // Note: if rem < validPacks[1].totalDiamonds (e.g. 280), underPacks picks smallest (100) × mult and solves cleanly!

    const resolved = best!;
    memo.set(rem, resolved);
    return resolved;
  };

  const result = solveRemaining(goalDiamonds);
  const packMap = new Map(validPacks.map((p) => [p.id, p]));

  const breakdown: FreeFirePackCombinationItem[] = Array.from(
    result.counts.entries()
  )
    .map(([id, count]) => {
      const pack = packMap.get(id)!;
      return {
        pack: {
          id: pack.id,
          baseDiamonds: pack.baseDiamonds,
          bonusDiamonds: pack.bonusDiamonds,
          totalDiamonds: pack.totalDiamonds,
          price: pack.price,
        },
        count,
        subtotalDiamonds: pack.totalDiamonds * count,
        subtotalCost: Math.round(pack.priceMinor * count) / 100,
      };
    })
    .sort((a, b) => b.pack.totalDiamonds - a.pack.totalDiamonds);

  const totalCost = Math.round(result.costMinor) / 100;
  const totalDiamondsReceived = result.totalDiamonds;
  const leftoverDiamonds = Math.max(0, totalDiamondsReceived - goalDiamonds);
  const rateInfo = formatPerDiamondRate(totalCost, totalDiamondsReceived, ladder);

  const formulaSummary = breakdown
    .map((item) =>
      item.count > 1
        ? `${item.count}×${item.pack.totalDiamonds.toLocaleString()}💎`
        : `${item.pack.totalDiamonds.toLocaleString()}💎`
    )
    .join(' + ');

  return {
    goalDiamonds,
    ladder,
    totalCost,
    totalCostMinor: result.costMinor,
    totalDiamondsReceived,
    leftoverDiamonds,
    totalPackCount: result.packCount,
    effectiveCostPerDiamond: rateInfo.perDiamond,
    effectiveCostPer100Diamonds: rateInfo.per100Diamonds,
    primaryRateLabel: rateInfo.primaryRateLabel,
    secondaryRateLabel:
      ladder === 'usd' ? rateInfo.perDiamondLabel : rateInfo.per100Label,
    breakdown,
    formulaSummary,
  };
}

export interface FreeFireMoneyToDiamondsResult {
  budget: number;
  ladder: FreeFireDiamondLadderId;
  totalDiamonds: number;
  totalSpent: number;
  unspentChange: number;
  totalPackCount: number;
  primaryRateLabel: string;
  breakdown: FreeFirePackCombinationItem[];
  formulaSummary: string;
}

/**
 * Reverse converter (Money Budget -> Max Diamonds purchasable using active pack ladder):
 * Maximises totalDiamonds within budgetMinor; ties break on lower costMinor, then fewer packs.
 */
export function solveFreeFireBudgetToDiamonds(
  rawBudget: number,
  rawPacks: ReadonlyArray<FreeFireDiamondPack>,
  ladder: FreeFireDiamondLadderId
): FreeFireMoneyToDiamondsResult {
  const budget = Math.max(0, Math.min(5000000, Number(rawBudget) || 0));
  const budgetMinor = Math.round(budget * 100);

  const validPacks = rawPacks
    .map((p) => {
      const baseDiamonds = Math.max(0, Math.round(p.baseDiamonds));
      const bonusDiamonds = Math.max(0, Math.round(p.bonusDiamonds));
      const totalDiamonds = Math.max(0, baseDiamonds + bonusDiamonds);
      const price = Math.max(0, Number(p.price));
      return {
        ...p,
        baseDiamonds,
        bonusDiamonds,
        totalDiamonds,
        price,
        priceMinor: Math.round(price * 100),
      };
    })
    .filter((p) => p.totalDiamonds > 0 && p.priceMinor > 0)
    .sort((a, b) => b.totalDiamonds - a.totalDiamonds);

  if (validPacks.length === 0 || budgetMinor <= 0) {
    return {
      budget,
      ladder,
      totalDiamonds: 0,
      totalSpent: 0,
      unspentChange: budget,
      totalPackCount: 0,
      primaryRateLabel: ladder === 'usd' ? '$0.00 per 100💎' : '₹0.00 per 💎',
      breakdown: [],
      formulaSummary: 'No packs affordable at this budget',
    };
  }

  // Peel largest/best-efficiency pack for huge budgets > 50,000 minor units ($500 / ₹500)
  const bestEff = [...validPacks].sort(
    (a, b) => b.totalDiamonds / b.priceMinor - a.totalDiamonds / a.priceMinor
  )[0];

  const DP_BUDGET_CAP = 50000;
  let prefixCount = 0;
  let remBudgetMinor = budgetMinor;

  if (budgetMinor > DP_BUDGET_CAP) {
    prefixCount = Math.floor((budgetMinor - DP_BUDGET_CAP) / bestEff.priceMinor);
    remBudgetMinor = budgetMinor - prefixCount * bestEff.priceMinor;
  }

  const dpDiamonds = new Int32Array(remBudgetMinor + 1).fill(0);
  const dpCost = new Int32Array(remBudgetMinor + 1).fill(0);
  const dpPacks = new Int32Array(remBudgetMinor + 1).fill(0);
  const prevC = new Int32Array(remBudgetMinor + 1).fill(-1);
  const chosenIdx = new Int32Array(remBudgetMinor + 1).fill(-1);

  for (let c = 1; c <= remBudgetMinor; c++) {
    dpDiamonds[c] = dpDiamonds[c - 1];
    dpCost[c] = dpCost[c - 1];
    dpPacks[c] = dpPacks[c - 1];
    prevC[c] = c - 1;
    chosenIdx[c] = -1;

    for (let i = 0; i < validPacks.length; i++) {
      const p = validPacks[i];
      if (p.priceMinor > c) continue;
      const candD = dpDiamonds[c - p.priceMinor] + p.totalDiamonds;
      const candCost = dpCost[c - p.priceMinor] + p.priceMinor;
      const candPacks = dpPacks[c - p.priceMinor] + 1;
      if (
        candD > dpDiamonds[c] ||
        (candD === dpDiamonds[c] && candCost < dpCost[c]) ||
        (candD === dpDiamonds[c] && candCost === dpCost[c] && candPacks < dpPacks[c])
      ) {
        dpDiamonds[c] = candD;
        dpCost[c] = candCost;
        dpPacks[c] = candPacks;
        prevC[c] = c - p.priceMinor;
        chosenIdx[c] = i;
      }
    }
  }

  const counts = new Map<string, number>();
  if (prefixCount > 0) {
    counts.set(bestEff.id, prefixCount);
  }

  let cursor = remBudgetMinor;
  while (cursor > 0) {
    const idx = chosenIdx[cursor];
    if (idx >= 0) {
      const p = validPacks[idx];
      counts.set(p.id, (counts.get(p.id) ?? 0) + 1);
    }
    cursor = prevC[cursor];
  }

  const packMap = new Map(validPacks.map((p) => [p.id, p]));
  const breakdown: FreeFirePackCombinationItem[] = Array.from(counts.entries())
    .map(([id, count]) => {
      const pack = packMap.get(id)!;
      return {
        pack: {
          id: pack.id,
          baseDiamonds: pack.baseDiamonds,
          bonusDiamonds: pack.bonusDiamonds,
          totalDiamonds: pack.totalDiamonds,
          price: pack.price,
        },
        count,
        subtotalDiamonds: pack.totalDiamonds * count,
        subtotalCost: Math.round(pack.priceMinor * count) / 100,
      };
    })
    .sort((a, b) => b.pack.totalDiamonds - a.pack.totalDiamonds);

  const totalDiamonds = prefixCount * bestEff.totalDiamonds + dpDiamonds[remBudgetMinor];
  const totalSpentMinor = prefixCount * bestEff.priceMinor + dpCost[remBudgetMinor];
  const totalSpent = Math.round(totalSpentMinor) / 100;
  const unspentChange = Math.max(0, Math.round(budgetMinor - totalSpentMinor) / 100);
  const totalPackCount = prefixCount + dpPacks[remBudgetMinor];
  const rateInfo = formatPerDiamondRate(totalSpent, totalDiamonds, ladder);

  return {
    budget,
    ladder,
    totalDiamonds,
    totalSpent,
    unspentChange,
    totalPackCount,
    primaryRateLabel: rateInfo.primaryRateLabel,
    breakdown,
    formulaSummary:
      breakdown.length > 0
        ? breakdown
            .map((item) =>
              item.count > 1
                ? `${item.count}×${item.pack.totalDiamonds.toLocaleString()}💎`
                : `${item.pack.totalDiamonds.toLocaleString()}💎`
            )
            .join(' + ')
        : 'Budget below smallest pack',
  };
}
