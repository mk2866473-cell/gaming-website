/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const MIN_CARD_RATING = 45;
export const MAX_CARD_RATING = 99;
export const SBC_SQUAD_SIZE = 11;

export interface SbcSlotContribution {
  slot: number;
  rating: number;
  excessOverAverage: number;
}

export interface SbcSquadRatingResult {
  ratings: number[];
  sum: number;
  average: number;
  correctionFactor: number;
  adjustedSum: number;
  adjustedAverage: number;
  squadRating: number;
  contributions: SbcSlotContribution[];
}

export interface SbcGapSolverResult {
  knownRatings: number[];
  targetRating: number;
  feasible: boolean;
  minimumEleventhRating: number | null;
  ratingAtMin: SbcSquadRatingResult | null;
  ratingOneBelow: SbcSquadRatingResult | null;
  ratingAtMax99: SbcSquadRatingResult;
}

export function clampCardRating(value: number): number {
  if (!Number.isFinite(value)) return MIN_CARD_RATING;
  return Math.min(MAX_CARD_RATING, Math.max(MIN_CARD_RATING, Math.round(value)));
}

/**
 * Verified EA FC SBC Squad Rating formula (unchanged since FIFA 21):
 * - SUM = sum of 11 ratings
 * - Average = SUM / 11 (never rounded)
 * - Correction Factor CF = sum_{i=1..11} max(0, rating_i - Average)
 * - Squad Rating = floor((SUM + CF) / 11)
 *
 * Uses exact integer scaling by 11 (11*SUM + sum(max(0, 11*r_i - SUM))) / 121
 * for the floored rating so integer boundary cases never fail due to float rounding.
 */
export function calculateSbcSquadRating(rawRatings: number[]): SbcSquadRatingResult {
  const ratings = rawRatings.slice(0, SBC_SQUAD_SIZE).map(clampCardRating);
  while (ratings.length < SBC_SQUAD_SIZE) {
    ratings.push(MIN_CARD_RATING);
  }

  const sum = ratings.reduce((acc, r) => acc + r, 0);
  const average = sum / SBC_SQUAD_SIZE;

  const contributions: SbcSlotContribution[] = ratings.map((rating, idx) => ({
    slot: idx + 1,
    rating,
    excessOverAverage: Math.max(0, rating - average),
  }));

  const cfScaledBy11 = ratings.reduce(
    (acc, r) => acc + Math.max(0, r * SBC_SQUAD_SIZE - sum),
    0
  );
  const correctionFactor = cfScaledBy11 / SBC_SQUAD_SIZE;
  const adjustedSum = sum + correctionFactor;
  const adjustedAverage = adjustedSum / SBC_SQUAD_SIZE;

  const exactNumerator = sum * SBC_SQUAD_SIZE + cfScaledBy11;
  const squadRating = Math.floor(exactNumerator / (SBC_SQUAD_SIZE * SBC_SQUAD_SIZE));

  return {
    ratings,
    sum,
    average,
    correctionFactor,
    adjustedSum,
    adjustedAverage,
    squadRating,
    contributions,
  };
}

/**
 * Mode 2 — Gap Solver:
 * Given 10 card ratings (45–99) and a target squad rating (45–99),
 * tests every integer rating 45–99 for the 11th player against the verified formula
 * and returns the minimum 11th rating that reaches >= targetRating.
 */
export function solveEleventhSbcRating(
  rawTenRatings: number[],
  rawTargetRating: number
): SbcGapSolverResult {
  const knownRatings = rawTenRatings.slice(0, 10).map(clampCardRating);
  while (knownRatings.length < 10) {
    knownRatings.push(MIN_CARD_RATING);
  }
  const targetRating = clampCardRating(rawTargetRating);

  let minimumEleventhRating: number | null = null;
  let ratingAtMin: SbcSquadRatingResult | null = null;
  let ratingOneBelow: SbcSquadRatingResult | null = null;

  for (let candidate = MIN_CARD_RATING; candidate <= MAX_CARD_RATING; candidate++) {
    const evalResult = calculateSbcSquadRating([...knownRatings, candidate]);
    if (evalResult.squadRating >= targetRating) {
      minimumEleventhRating = candidate;
      ratingAtMin = evalResult;
      if (candidate > MIN_CARD_RATING) {
        ratingOneBelow = calculateSbcSquadRating([...knownRatings, candidate - 1]);
      }
      break;
    }
  }

  const ratingAtMax99 = calculateSbcSquadRating([...knownRatings, MAX_CARD_RATING]);

  return {
    knownRatings,
    targetRating,
    feasible: minimumEleventhRating !== null,
    minimumEleventhRating,
    ratingAtMin,
    ratingOneBelow,
    ratingAtMax99,
  };
}

export const SBC_WORKED_PRESETS = {
  mixed83: [85, 85, 85, 84, 83, 83, 83, 82, 81, 81, 79],
  flat84: [84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84],
  topHeavy85: [88, 88, 88, 83, 83, 83, 83, 83, 83, 83, 83],
  gapTen84Plus86: [84, 84, 84, 84, 84, 84, 84, 84, 84, 86],
};
