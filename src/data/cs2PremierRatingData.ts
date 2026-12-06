/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §6 - PREMIER RATING (CS RATING) ===
// CS Rating bands (colour changes every 5,000 points; colour names are community names — Valve does not name them):
// 0–4,999 Grey #b0c3d9 · 5,000–9,999 Light Blue #8cc6ff · 10,000–14,999 Blue #6a7dff ·
// 15,000–19,999 Purple #c166ff · 20,000–24,999 Pink #f03cff · 25,000–29,999 Red #eb4b4b · 30,000+ Gold #ffd700.
// Rating is hidden until the player wins 10 Premier matches in the season. Lowest ratings are around 1,000.
// Promotion/relegation matches occur only at colour boundaries.
// The rating formula is NOT published by Valve. The game shows each player their projected win/loss rating change before a match.
// Average gain per win and average loss per defeat are therefore USER INPUTS ONLY.

export interface Cs2PremierBand {
  id: 'grey' | 'light-blue' | 'blue' | 'purple' | 'pink' | 'red' | 'gold';
  name: string;
  hex: string;
  minRating: number;
  maxRating: number | null; // null for 30,000+
  rangeLabel: string;
}

export const CS2_PREMIER_BANDS: ReadonlyArray<Cs2PremierBand> = [
  {
    id: 'grey',
    name: 'Grey',
    hex: '#b0c3d9',
    minRating: 0,
    maxRating: 4999,
    rangeLabel: '0–4,999',
  },
  {
    id: 'light-blue',
    name: 'Light Blue',
    hex: '#8cc6ff',
    minRating: 5000,
    maxRating: 9999,
    rangeLabel: '5,000–9,999',
  },
  {
    id: 'blue',
    name: 'Blue',
    hex: '#6a7dff',
    minRating: 10000,
    maxRating: 14999,
    rangeLabel: '10,000–14,999',
  },
  {
    id: 'purple',
    name: 'Purple',
    hex: '#c166ff',
    minRating: 15000,
    maxRating: 19999,
    rangeLabel: '15,000–19,999',
  },
  {
    id: 'pink',
    name: 'Pink',
    hex: '#f03cff',
    minRating: 20000,
    maxRating: 24999,
    rangeLabel: '20,000–24,999',
  },
  {
    id: 'red',
    name: 'Red',
    hex: '#eb4b4b',
    minRating: 25000,
    maxRating: 29999,
    rangeLabel: '25,000–29,999',
  },
  {
    id: 'gold',
    name: 'Gold',
    hex: '#ffd700',
    minRating: 30000,
    maxRating: null,
    rangeLabel: '30,000+',
  },
];

export const CS2_COMPETITIVE_SKILL_GROUPS: ReadonlyArray<string> = [
  'Silver I',
  'Silver II',
  'Silver III',
  'Silver IV',
  'Silver Elite',
  'Silver Elite Master',
  'Gold Nova I',
  'Gold Nova II',
  'Gold Nova III',
  'Gold Nova Master',
  'Master Guardian I',
  'Master Guardian II',
  'Master Guardian Elite',
  'Distinguished Master Guardian',
  'Legendary Eagle',
  'Legendary Eagle Master',
  'Supreme Master First Class',
  'The Global Elite',
];

export const CS2_PREMIER_FACTS = {
  placementWinsRequired: 10,
  typicalLowestRating: 1000,
  boundaryStep: 5000,
  defaultMatchMinutes: 35,
} as const;

export function getPremierBandForRating(rating: number): Cs2PremierBand {
  const safeRating = Math.max(0, Math.floor(rating));
  for (let i = CS2_PREMIER_BANDS.length - 1; i >= 0; i--) {
    if (safeRating >= CS2_PREMIER_BANDS[i].minRating) {
      return CS2_PREMIER_BANDS[i];
    }
  }
  return CS2_PREMIER_BANDS[0];
}

export function getNextBoundaryTargets(currentRating: number): Array<{
  band: Cs2PremierBand;
  targetRating: number;
}> {
  const safeRating = Math.max(0, Math.floor(currentRating));
  return CS2_PREMIER_BANDS.filter((b) => b.minRating > safeRating).map((band) => ({
    band,
    targetRating: band.minRating,
  }));
}

export interface Cs2PremierClimbInput {
  currentRating: number;
  targetRating: number;
  avgGainPerWin: number; // positive user input
  avgLossPerDefeat: number; // positive user input (magnitude of loss)
  winRatePct: number; // 0..100
  matchMinutes: number; // default 35
}

export interface Cs2PremierClimbResult {
  currentRating: number;
  targetRating: number;
  currentBand: Cs2PremierBand;
  targetBand: Cs2PremierBand;
  pointsNeeded: number;
  alreadyReached: boolean;
  netPerMatch: number;
  isClimbing: boolean;
  estimatedMatches: number | null; // null when alreadyReached or net <= 0
  estimatedHours: number | null; // null when alreadyReached or net <= 0
  winsOnlyMatches: number; // ceil(pointsNeeded / gain)
  breakEvenWinRatePct: number; // loss / (gain + loss) * 100
  crossesColorBoundary: boolean;
  boundariesCrossedCount: number;
}

export function calculateCs2PremierClimb(
  input: Cs2PremierClimbInput
): Cs2PremierClimbResult {
  const currentRating = Math.max(0, Math.round(input.currentRating));
  const targetRating = Math.max(0, Math.round(input.targetRating));
  const gain = Math.max(1, input.avgGainPerWin);
  const loss = Math.max(0, input.avgLossPerDefeat);
  const winRate = Math.max(0, Math.min(100, input.winRatePct)) / 100;
  const matchMinutes = Math.max(5, Math.min(120, input.matchMinutes));

  const currentBand = getPremierBandForRating(currentRating);
  const targetBand = getPremierBandForRating(targetRating);

  const pointsNeeded = Math.max(0, targetRating - currentRating);
  const alreadyReached = pointsNeeded === 0;

  // Math: net per match = winRate * gain - (1 - winRate) * loss
  const netPerMatch = winRate * gain - (1 - winRate) * loss;
  const isClimbing = netPerMatch > 0.0001;

  // Break-even win rate = loss / (gain + loss)
  const breakEvenWinRatePct =
    gain + loss > 0 ? (loss / (gain + loss)) * 100 : 0;

  const winsOnlyMatches =
    pointsNeeded > 0 ? Math.ceil(pointsNeeded / gain) : 0;

  let estimatedMatches: number | null = null;
  let estimatedHours: number | null = null;

  if (!alreadyReached && isClimbing) {
    estimatedMatches = Math.ceil(pointsNeeded / netPerMatch);
    estimatedHours = (estimatedMatches * matchMinutes) / 60;
  }

  const currentBandIdx = CS2_PREMIER_BANDS.findIndex((b) => b.id === currentBand.id);
  const targetBandIdx = CS2_PREMIER_BANDS.findIndex((b) => b.id === targetBand.id);
  const boundariesCrossedCount = Math.max(0, targetBandIdx - currentBandIdx);

  return {
    currentRating,
    targetRating,
    currentBand,
    targetBand,
    pointsNeeded,
    alreadyReached,
    netPerMatch,
    isClimbing,
    estimatedMatches,
    estimatedHours,
    winsOnlyMatches,
    breakEvenWinRatePct,
    crossesColorBoundary: boundariesCrossedCount > 0,
    boundariesCrossedCount,
  };
}
