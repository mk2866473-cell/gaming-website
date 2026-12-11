/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DotaRankBracket {
  tierName: string;
  star: number; // 0 for Immortal
  minMmr: number;
  maxMmr: number;
  badgeColor: string;
  percentileRange: [number, number]; // e.g. [0, 2.5]
}

export const DOTA2_RANK_BRACKETS: DotaRankBracket[] = [
  // Herald (0 - 769 MMR)
  { tierName: 'Herald', star: 1, minMmr: 0, maxMmr: 153, badgeColor: '#94a3b8', percentileRange: [0, 2.1] },
  { tierName: 'Herald', star: 2, minMmr: 154, maxMmr: 307, badgeColor: '#94a3b8', percentileRange: [2.1, 4.3] },
  { tierName: 'Herald', star: 3, minMmr: 308, maxMmr: 461, badgeColor: '#94a3b8', percentileRange: [4.3, 6.4] },
  { tierName: 'Herald', star: 4, minMmr: 462, maxMmr: 615, badgeColor: '#94a3b8', percentileRange: [6.4, 8.6] },
  { tierName: 'Herald', star: 5, minMmr: 616, maxMmr: 769, badgeColor: '#94a3b8', percentileRange: [8.6, 11.2] },

  // Guardian (770 - 1539 MMR)
  { tierName: 'Guardian', star: 1, minMmr: 770, maxMmr: 923, badgeColor: '#38bdf8', percentileRange: [11.2, 14.5] },
  { tierName: 'Guardian', star: 2, minMmr: 924, maxMmr: 1077, badgeColor: '#38bdf8', percentileRange: [14.5, 18.1] },
  { tierName: 'Guardian', star: 3, minMmr: 1078, maxMmr: 1231, badgeColor: '#38bdf8', percentileRange: [18.1, 21.9] },
  { tierName: 'Guardian', star: 4, minMmr: 1232, maxMmr: 1385, badgeColor: '#38bdf8', percentileRange: [21.9, 25.8] },
  { tierName: 'Guardian', star: 5, minMmr: 1386, maxMmr: 1539, badgeColor: '#38bdf8', percentileRange: [25.8, 30.2] },

  // Crusader (1540 - 2309 MMR)
  { tierName: 'Crusader', star: 1, minMmr: 1540, maxMmr: 1693, badgeColor: '#34d399', percentileRange: [30.2, 34.8] },
  { tierName: 'Crusader', star: 2, minMmr: 1694, maxMmr: 1847, badgeColor: '#34d399', percentileRange: [34.8, 39.7] },
  { tierName: 'Crusader', star: 3, minMmr: 1848, maxMmr: 2001, badgeColor: '#34d399', percentileRange: [39.7, 44.9] },
  { tierName: 'Crusader', star: 4, minMmr: 2002, maxMmr: 2155, badgeColor: '#34d399', percentileRange: [44.9, 49.8] },
  { tierName: 'Crusader', star: 5, minMmr: 2156, maxMmr: 2309, badgeColor: '#34d399', percentileRange: [49.8, 54.7] },

  // Archon (2310 - 3079 MMR)
  { tierName: 'Archon', star: 1, minMmr: 2310, maxMmr: 2463, badgeColor: '#facc15', percentileRange: [54.7, 59.5] },
  { tierName: 'Archon', star: 2, minMmr: 2464, maxMmr: 2617, badgeColor: '#facc15', percentileRange: [59.5, 64.2] },
  { tierName: 'Archon', star: 3, minMmr: 2618, maxMmr: 2771, badgeColor: '#facc15', percentileRange: [64.2, 68.8] },
  { tierName: 'Archon', star: 4, minMmr: 2772, maxMmr: 2925, badgeColor: '#facc15', percentileRange: [68.8, 73.0] },
  { tierName: 'Archon', star: 5, minMmr: 2926, maxMmr: 3079, badgeColor: '#facc15', percentileRange: [73.0, 76.8] },

  // Legend (3080 - 3849 MMR)
  { tierName: 'Legend', star: 1, minMmr: 3080, maxMmr: 3233, badgeColor: '#a855f7', percentileRange: [76.8, 80.3] },
  { tierName: 'Legend', star: 2, minMmr: 3234, maxMmr: 3387, badgeColor: '#a855f7', percentileRange: [80.3, 83.5] },
  { tierName: 'Legend', star: 3, minMmr: 3388, maxMmr: 3541, badgeColor: '#a855f7', percentileRange: [83.5, 86.4] },
  { tierName: 'Legend', star: 4, minMmr: 3542, maxMmr: 3695, badgeColor: '#a855f7', percentileRange: [86.4, 88.9] },
  { tierName: 'Legend', star: 5, minMmr: 3696, maxMmr: 3849, badgeColor: '#a855f7', percentileRange: [88.9, 91.1] },

  // Ancient (3850 - 4619 MMR)
  { tierName: 'Ancient', star: 1, minMmr: 3850, maxMmr: 4003, badgeColor: '#f97316', percentileRange: [91.1, 92.9] },
  { tierName: 'Ancient', star: 2, minMmr: 4004, maxMmr: 4157, badgeColor: '#f97316', percentileRange: [92.9, 94.4] },
  { tierName: 'Ancient', star: 3, minMmr: 4158, maxMmr: 4311, badgeColor: '#f97316', percentileRange: [94.4, 95.7] },
  { tierName: 'Ancient', star: 4, minMmr: 4312, maxMmr: 4465, badgeColor: '#f97316', percentileRange: [95.7, 96.8] },
  { tierName: 'Ancient', star: 5, minMmr: 4466, maxMmr: 4619, badgeColor: '#f97316', percentileRange: [96.8, 97.7] },

  // Divine (4620 - 5619 MMR)
  { tierName: 'Divine', star: 1, minMmr: 4620, maxMmr: 4819, badgeColor: '#ec4899', percentileRange: [97.7, 98.3] },
  { tierName: 'Divine', star: 2, minMmr: 4820, maxMmr: 5019, badgeColor: '#ec4899', percentileRange: [98.3, 98.8] },
  { tierName: 'Divine', star: 3, minMmr: 5020, maxMmr: 5219, badgeColor: '#ec4899', percentileRange: [98.8, 99.2] },
  { tierName: 'Divine', star: 4, minMmr: 5220, maxMmr: 5419, badgeColor: '#ec4899', percentileRange: [99.2, 99.5] },
  { tierName: 'Divine', star: 5, minMmr: 5420, maxMmr: 5619, badgeColor: '#ec4899', percentileRange: [99.5, 99.7] },

  // Immortal (5620+ MMR)
  { tierName: 'Immortal', star: 0, minMmr: 5620, maxMmr: 16000, badgeColor: '#e11d48', percentileRange: [99.7, 100.0] },
];

export interface DotaRankDetail {
  bracket: DotaRankBracket;
  fullName: string;
  nextBracket: DotaRankBracket | null;
  mmrToNextRank: number;
  progressPercent: number;
  percentile: number;
}

export function getDota2RankFromMmr(mmr: number): DotaRankDetail {
  const safeMmr = Math.max(0, Math.min(16000, Math.round(mmr)));
  let foundIndex = DOTA2_RANK_BRACKETS.findIndex(
    (b) => safeMmr >= b.minMmr && safeMmr <= b.maxMmr
  );

  if (foundIndex === -1) {
    foundIndex = safeMmr >= 5620 ? DOTA2_RANK_BRACKETS.length - 1 : 0;
  }

  const bracket = DOTA2_RANK_BRACKETS[foundIndex];
  const nextBracket = foundIndex < DOTA2_RANK_BRACKETS.length - 1 ? DOTA2_RANK_BRACKETS[foundIndex + 1] : null;

  const fullName = bracket.star > 0 ? `${bracket.tierName} ${bracket.star}` : bracket.tierName;

  let mmrToNextRank = 0;
  let progressPercent = 100;

  if (nextBracket) {
    const range = nextBracket.minMmr - bracket.minMmr;
    const progress = safeMmr - bracket.minMmr;
    progressPercent = Math.min(99, Math.max(0, Math.floor((progress / range) * 100)));
    mmrToNextRank = Math.max(0, nextBracket.minMmr - safeMmr);
  } else {
    // Immortal tier
    mmrToNextRank = 0;
    progressPercent = 100;
  }

  // Linear interpolation within bracket percentile range
  const span = Math.max(1, bracket.maxMmr - bracket.minMmr);
  const frac = Math.max(0, Math.min(1, (safeMmr - bracket.minMmr) / span));
  const percentile = Number(
    (bracket.percentileRange[0] + frac * (bracket.percentileRange[1] - bracket.percentileRange[0])).toFixed(1)
  );

  return {
    bracket,
    fullName,
    nextBracket,
    mmrToNextRank,
    progressPercent,
    percentile,
  };
}

export interface DotaClimbResult {
  deltaMmr: number;
  netWinsNeeded: number;
  netMmrPerGame: number;
  estimatedGames: number;
  estimatedWins: number;
  estimatedLosses: number;
  estimatedHours: number;
  isClimbing: boolean;
}

export function calculateDotaClimb(
  currentMmr: number,
  targetMmr: number,
  winRatePct: number,
  mmrPerGame: number = 25
): DotaClimbResult {
  const deltaMmr = Math.max(0, targetMmr - currentMmr);
  const pWin = winRatePct / 100;
  const pLoss = 1 - pWin;
  const netMmrPerGame = mmrPerGame * pWin - mmrPerGame * pLoss; // 25 * (2p - 1)
  const isClimbing = netMmrPerGame > 0;

  const netWinsNeeded = Math.ceil(deltaMmr / mmrPerGame);

  let estimatedGames = 0;
  let estimatedWins = 0;
  let estimatedLosses = 0;
  let estimatedHours = 0;

  if (deltaMmr === 0) {
    estimatedGames = 0;
  } else if (isClimbing) {
    estimatedGames = Math.ceil(deltaMmr / netMmrPerGame);
    estimatedWins = Math.round(estimatedGames * pWin);
    estimatedLosses = Math.max(0, estimatedGames - estimatedWins);
    // Average Dota 2 match: ~38 minutes including queue & draft
    estimatedHours = Number(((estimatedGames * 38) / 60).toFixed(1));
  } else {
    estimatedGames = Infinity;
  }

  return {
    deltaMmr,
    netWinsNeeded,
    netMmrPerGame: Number(netMmrPerGame.toFixed(2)),
    estimatedGames,
    estimatedWins,
    estimatedLosses,
    estimatedHours,
    isClimbing,
  };
}
