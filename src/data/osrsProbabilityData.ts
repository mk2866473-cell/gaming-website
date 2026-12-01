/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface OsrsProbabilityInput {
  /** Denominator X for a "1 in X" rate (X >= 1) */
  denominatorX: number;
  /** Number of kills or actions already completed (>= 0) */
  completedCount: number;
  /** Number of upcoming / planned kills or actions (>= 0) */
  plannedCount: number;
}

export interface OsrsProbabilityResult {
  denominatorX: number;
  p: number;
  completedCount: number;
  plannedCount: number;
  totalCount: number;
  chanceByNow: number;
  chanceInNextN: number;
  chanceCombined: number;
  expectedTrials: number;
  expectedRemainingMemoryless: number;
  remainingToExpectedMilestone: number;
  dryChanceByNow: number;
  dryChanceNextN: number;
  dryChanceCombined: number;
}

export function calculateOsrsProbability(
  input: OsrsProbabilityInput
): OsrsProbabilityResult {
  const denominatorX =
    Number.isFinite(input.denominatorX) && input.denominatorX >= 1
      ? input.denominatorX
      : 1;

  const p = 1 / denominatorX;

  const completedCount =
    Number.isFinite(input.completedCount) && input.completedCount >= 0
      ? Math.floor(input.completedCount)
      : 0;

  const plannedCount =
    Number.isFinite(input.plannedCount) && input.plannedCount >= 0
      ? Math.floor(input.plannedCount)
      : 0;

  const totalCount = completedCount + plannedCount;

  // P(dry for N) = (1 - p)^N; P(at least one in N) = 1 - (1 - p)^N
  const dryChanceByNow = Math.pow(1 - p, completedCount);
  const chanceByNow = 1 - dryChanceByNow;

  const dryChanceNextN = Math.pow(1 - p, plannedCount);
  const chanceInNextN = 1 - dryChanceNextN;

  const dryChanceCombined = Math.pow(1 - p, totalCount);
  const chanceCombined = 1 - dryChanceCombined;

  const expectedTrials = 1 / p; // equals denominatorX
  const expectedRemainingMemoryless = expectedTrials;
  const remainingToExpectedMilestone = Math.max(0, expectedTrials - completedCount);

  return {
    denominatorX,
    p,
    completedCount,
    plannedCount,
    totalCount,
    chanceByNow,
    chanceInNextN,
    chanceCombined,
    expectedTrials,
    expectedRemainingMemoryless,
    remainingToExpectedMilestone,
    dryChanceByNow,
    dryChanceNextN,
    dryChanceCombined
  };
}
