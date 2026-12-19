/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §5 - BATTLE PASS STRUCTURE ===
// 100 tiers, 1 Battle Pass Token per tier.
// Base Battle Pass: 1,100 COD Points.
// Battle Pass Bundle: 2,400 COD Points, includes 20 tier skips.
// The completed pass returns up to 1,100 CP across its tiers (reference only).
// Math (rates are user inputs): tokens needed = target tier − current tier − skips owned (min 0).
// Time = tokens × user minutes per token. Days = time ÷ user minutes per day (rounded up).
// === END VERIFIED DATA §5 ===

// === VERIFIED DATA §6 - COD POINTS PACKS (US stores, verified Dec 2026) ===
// Bonus CP is already inside the pack total.
// 200 CP → $1.99 · 500 CP → $4.99 · 1,100 CP (1,000 + 100 bonus) → $9.99 ·
// 2,400 CP (2,000 + 400 bonus) → $19.99 · 5,000 CP (4,000 + 1,000 bonus) → $39.99 ·
// 9,500 CP (7,500 + 2,000 bonus) → $74.99 · 13,000 CP (10,000 + 3,000 bonus) → $99.99.
// Cheapest-pack solver: minimum USD to reach AT LEAST the target CP; show pack mix,
// total paid, CP received, leftover CP; break ties by fewer packs.
// === END VERIFIED DATA §6 ===

export const BATTLE_PASS_TOTAL_TIERS = 100;
export const BATTLE_PASS_BASE_PRICE_CP = 1100;
export const BATTLE_PASS_BUNDLE_PRICE_CP = 2400;
export const BATTLE_PASS_BUNDLE_SKIPS = 20;
export const BATTLE_PASS_RETURNED_CP = 1100;

export interface CodPointsPack {
  id: string;
  cp: number;
  baseCp: number;
  bonusCp: number;
  priceUsd: number;
  priceCents: number;
  label: string;
  popular?: boolean;
  bestValue?: boolean;
}

export const COD_POINTS_PACKS_VERIFIED: ReadonlyArray<CodPointsPack> = [
  {
    id: 'cp-200',
    cp: 200,
    baseCp: 200,
    bonusCp: 0,
    priceUsd: 1.99,
    priceCents: 199,
    label: '200 CP',
  },
  {
    id: 'cp-500',
    cp: 500,
    baseCp: 500,
    bonusCp: 0,
    priceUsd: 4.99,
    priceCents: 499,
    label: '500 CP',
  },
  {
    id: 'cp-1100',
    cp: 1100,
    baseCp: 1000,
    bonusCp: 100,
    priceUsd: 9.99,
    priceCents: 999,
    label: '1,100 CP (1,000 + 100 bonus)',
    popular: true,
  },
  {
    id: 'cp-2400',
    cp: 2400,
    baseCp: 2000,
    bonusCp: 400,
    priceUsd: 19.99,
    priceCents: 1999,
    label: '2,400 CP (2,000 + 400 bonus)',
    popular: true,
  },
  {
    id: 'cp-5000',
    cp: 5000,
    baseCp: 4000,
    bonusCp: 1000,
    priceUsd: 39.99,
    priceCents: 3999,
    label: '5,000 CP (4,000 + 1,000 bonus)',
  },
  {
    id: 'cp-9500',
    cp: 9500,
    baseCp: 7500,
    bonusCp: 2000,
    priceUsd: 74.99,
    priceCents: 7499,
    label: '9,500 CP (7,500 + 2,000 bonus)',
  },
  {
    id: 'cp-13000',
    cp: 13000,
    baseCp: 10000,
    bonusCp: 3000,
    priceUsd: 99.99,
    priceCents: 9999,
    label: '13,000 CP (10,000 + 3,000 bonus)',
    bestValue: true,
  },
];

export interface BattlePassInput {
  currentTier: number;
  targetTier: number;
  skipsOwned: number;
  minutesPerToken: number | null;
  minutesPerDay: number;
  daysLeftInSeason?: number;
}

export interface BattlePassPacingResult {
  currentTier: number;
  targetTier: number;
  skipsOwned: number;
  tokensNeeded: number;
  totalMinutesNeeded: number | null;
  totalHoursNeeded: number | null;
  daysNeeded: number | null;
  isComplete: boolean;
  isOnPace: boolean | null;
  daysDifference: number | null;
  requiredMinutesPerDay: number | null;
}

export function calculateBattlePassPacing(input: BattlePassInput): BattlePassPacingResult {
  const safeCurrent = Math.max(0, Math.min(BATTLE_PASS_TOTAL_TIERS, Math.round(input.currentTier)));
  const safeTarget = Math.max(safeCurrent, Math.min(BATTLE_PASS_TOTAL_TIERS, Math.round(input.targetTier)));
  const safeSkips = Math.max(0, Math.round(input.skipsOwned));
  const rawTokensNeeded = safeTarget - safeCurrent - safeSkips;
  const tokensNeeded = Math.max(0, rawTokensNeeded);
  const isComplete = safeCurrent >= BATTLE_PASS_TOTAL_TIERS;
  const hasZeroTokensNeeded = tokensNeeded === 0;

  const hasRate =
    input.minutesPerToken !== null &&
    Number.isFinite(input.minutesPerToken) &&
    input.minutesPerToken > 0;

  if (!hasRate) {
    return {
      currentTier: safeCurrent,
      targetTier: safeTarget,
      skipsOwned: safeSkips,
      tokensNeeded,
      totalMinutesNeeded: hasZeroTokensNeeded ? 0 : null,
      totalHoursNeeded: hasZeroTokensNeeded ? 0 : null,
      daysNeeded: hasZeroTokensNeeded ? 0 : null,
      isComplete,
      isOnPace: hasZeroTokensNeeded ? true : null,
      daysDifference: null,
      requiredMinutesPerDay: hasZeroTokensNeeded ? 0 : null,
    };
  }

  const safeMinPerToken = Math.max(1, input.minutesPerToken!);
  const safeMinPerDay = Math.max(1, input.minutesPerDay);

  const totalMinutesNeeded = tokensNeeded * safeMinPerToken;
  const totalHoursNeeded = Number((totalMinutesNeeded / 60).toFixed(2));
  const daysNeeded = Math.ceil(totalMinutesNeeded / safeMinPerDay);

  const hasDaysLeft = input.daysLeftInSeason !== undefined && input.daysLeftInSeason > 0;
  const daysLeft = hasDaysLeft ? Math.round(input.daysLeftInSeason!) : 0;
  const isOnPace = hasDaysLeft ? daysNeeded <= daysLeft : null;
  const daysDifference = hasDaysLeft ? daysLeft - daysNeeded : null;
  const requiredMinutesPerDay = hasDaysLeft && daysLeft > 0 ? Math.ceil(totalMinutesNeeded / daysLeft) : null;

  return {
    currentTier: safeCurrent,
    targetTier: safeTarget,
    skipsOwned: safeSkips,
    tokensNeeded,
    totalMinutesNeeded,
    totalHoursNeeded,
    daysNeeded,
    isComplete,
    isOnPace,
    daysDifference,
    requiredMinutesPerDay,
  };
}

export interface PackCountResult {
  pack: CodPointsPack;
  count: number;
  subtotalCents: number;
  subtotalPriceUsd: number;
  subtotalCp: number;
}

export interface CheapestPacksResult {
  targetCp: number;
  totalCents: number;
  totalPriceUsd: number;
  totalCpReceived: number;
  leftoverCp: number;
  totalPacksCount: number;
  packs: PackCountResult[];
}

/**
 * Solves the cheapest pack combination to acquire AT LEAST `targetCp` COD Points.
 * Minimizes total USD cost; breaks ties by fewer total packs, then by higher total CP received.
 */
export function solveCheapestPacksForCp(targetCp: number): CheapestPacksResult {
  const safeTarget = Math.max(0, Math.round(targetCp));
  if (safeTarget === 0) {
    return {
      targetCp: 0,
      totalCents: 0,
      totalPriceUsd: 0,
      totalCpReceived: 0,
      leftoverCp: 0,
      totalPacksCount: 0,
      packs: [],
    };
  }

  // Pre-reduce large amounts by bulk largest pack (13,000 CP for $99.99)
  // leaving at least 26,000 CP for boundary pack combination optimization
  let base13k = 0;
  let remainingTarget = safeTarget;
  if (safeTarget > 26000) {
    base13k = Math.floor((safeTarget - 26000) / 13000);
    remainingTarget = safeTarget - base13k * 13000;
  }

  const sortedPacks = [...COD_POINTS_PACKS_VERIFIED].sort((a, b) => b.cp - a.cp);

  let bestCents = Infinity;
  let bestPackCount = Infinity;
  let bestCp = 0;
  let bestCounts = new Array(sortedPacks.length).fill(0);

  function search(idx: number, currentCp: number, currentCents: number, currentPacks: number, counts: number[]) {
    if (currentCp >= remainingTarget) {
      if (
        currentCents < bestCents ||
        (currentCents === bestCents && currentPacks < bestPackCount) ||
        (currentCents === bestCents && currentPacks === bestPackCount && currentCp > bestCp)
      ) {
        bestCents = currentCents;
        bestPackCount = currentPacks;
        bestCp = currentCp;
        bestCounts = [...counts];
      }
      return;
    }

    if (idx >= sortedPacks.length) return;
    if (currentCents >= bestCents) return;

    const pack = sortedPacks[idx];
    const neededCp = remainingTarget - currentCp;
    const maxNeeded = Math.ceil(neededCp / pack.cp);

    for (let c = maxNeeded; c >= 0; c--) {
      const addedCents = c * pack.priceCents;
      if (currentCents + addedCents > bestCents) continue;

      counts[idx] = c;
      search(idx + 1, currentCp + c * pack.cp, currentCents + addedCents, currentPacks + c, counts);
      counts[idx] = 0;
    }
  }

  search(0, 0, 0, 0, new Array(sortedPacks.length).fill(0));

  // Add back any base 13k packs
  const idx13k = sortedPacks.findIndex((p) => p.cp === 13000);
  if (idx13k !== -1 && base13k > 0) {
    bestCounts[idx13k] += base13k;
    bestCents += base13k * 9999;
    bestCp += base13k * 13000;
    bestPackCount += base13k;
  }

  const resultPacks: PackCountResult[] = [];
  for (let i = 0; i < sortedPacks.length; i++) {
    if (bestCounts[i] > 0) {
      const p = sortedPacks[i];
      resultPacks.push({
        pack: p,
        count: bestCounts[i],
        subtotalCents: bestCounts[i] * p.priceCents,
        subtotalPriceUsd: Number(((bestCounts[i] * p.priceCents) / 100).toFixed(2)),
        subtotalCp: bestCounts[i] * p.cp,
      });
    }
  }

  return {
    targetCp: safeTarget,
    totalCents: bestCents,
    totalPriceUsd: Number((bestCents / 100).toFixed(2)),
    totalCpReceived: bestCp,
    leftoverCp: bestCp - safeTarget,
    totalPacksCount: bestPackCount,
    packs: resultPacks,
  };
}

export interface MaxCpBudgetResult {
  budgetUsd: number;
  totalCp: number;
  totalSpentCents: number;
  totalSpentUsd: number;
  budgetRemainingUsd: number;
  totalPacksCount: number;
  packs: PackCountResult[];
}

/**
 * Solves the maximum COD Points obtainable given a budget in USD.
 * Maximizes total CP; breaks ties by least money spent, then fewer packs.
 */
export function solveMaxCpForBudget(budgetUsd: number): MaxCpBudgetResult {
  const safeBudgetCents = Math.max(0, Math.floor(budgetUsd * 100));
  if (safeBudgetCents < 199) {
    return {
      budgetUsd,
      totalCp: 0,
      totalSpentCents: 0,
      totalSpentUsd: 0,
      budgetRemainingUsd: budgetUsd,
      totalPacksCount: 0,
      packs: [],
    };
  }

  const sortedPacks = [...COD_POINTS_PACKS_VERIFIED].sort((a, b) => b.cp - a.cp);

  let base13k = 0;
  let remainingBudgetCents = safeBudgetCents;
  if (safeBudgetCents > 25000) {
    base13k = Math.floor((safeBudgetCents - 20000) / 9999);
    remainingBudgetCents = safeBudgetCents - base13k * 9999;
  }

  let bestCp = 0;
  let bestCents = 0;
  let bestPacks = 0;
  let bestCounts = new Array(sortedPacks.length).fill(0);

  function search(idx: number, currentCp: number, currentCents: number, currentPacks: number, counts: number[]) {
    if (
      currentCp > bestCp ||
      (currentCp === bestCp && currentCents < bestCents) ||
      (currentCp === bestCp && currentCents === bestCents && currentPacks < bestPacks)
    ) {
      bestCp = currentCp;
      bestCents = currentCents;
      bestPacks = currentPacks;
      bestCounts = [...counts];
    }

    if (idx >= sortedPacks.length) return;

    const pack = sortedPacks[idx];
    const maxCanAfford = Math.floor((remainingBudgetCents - currentCents) / pack.priceCents);

    for (let c = maxCanAfford; c >= 0; c--) {
      counts[idx] = c;
      search(idx + 1, currentCp + c * pack.cp, currentCents + c * pack.priceCents, currentPacks + c, counts);
      counts[idx] = 0;
    }
  }

  search(0, 0, 0, 0, new Array(sortedPacks.length).fill(0));

  const idx13k = sortedPacks.findIndex((p) => p.cp === 13000);
  if (idx13k !== -1 && base13k > 0) {
    bestCounts[idx13k] += base13k;
    bestCp += base13k * 13000;
    bestCents += base13k * 9999;
    bestPacks += base13k;
  }

  const resultPacks: PackCountResult[] = [];
  for (let i = 0; i < sortedPacks.length; i++) {
    if (bestCounts[i] > 0) {
      const p = sortedPacks[i];
      resultPacks.push({
        pack: p,
        count: bestCounts[i],
        subtotalCents: bestCounts[i] * p.priceCents,
        subtotalPriceUsd: Number(((bestCounts[i] * p.priceCents) / 100).toFixed(2)),
        subtotalCp: bestCounts[i] * p.cp,
      });
    }
  }

  return {
    budgetUsd,
    totalCp: bestCp,
    totalSpentCents: bestCents,
    totalSpentUsd: Number((bestCents / 100).toFixed(2)),
    budgetRemainingUsd: Number(((safeBudgetCents - bestCents) / 100).toFixed(2)),
    totalPacksCount: bestPacks,
    packs: resultPacks,
  };
}
