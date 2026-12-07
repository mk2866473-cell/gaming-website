/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// TOOL A — PLAYER COMPARISON (USER-ENTERED STATS ONLY)
// Zero real player names, zero invented ratings, zero verdict beyond numbers.
// ============================================================================

export type ComparisonFieldKey =
  | 'ovr'
  | 'pac'
  | 'sho'
  | 'pas'
  | 'dri'
  | 'def'
  | 'phy'
  | 'skillMoves'
  | 'weakFoot';

export type FaceStatKey = 'pac' | 'sho' | 'pas' | 'dri' | 'def' | 'phy';

export interface PlayerCardStats {
  label: string;
  ovr: number;
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
  skillMoves: number; // 1..5
  weakFoot: number; // 1..5
}

export const COMPARISON_FIELDS: {
  key: ComparisonFieldKey;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  isStar: boolean;
}[] = [
  { key: 'ovr', label: 'Overall Rating', shortLabel: 'OVR', min: 1, max: 99, isStar: false },
  { key: 'pac', label: 'Pace', shortLabel: 'PAC', min: 1, max: 99, isStar: false },
  { key: 'sho', label: 'Shooting', shortLabel: 'SHO', min: 1, max: 99, isStar: false },
  { key: 'pas', label: 'Passing', shortLabel: 'PAS', min: 1, max: 99, isStar: false },
  { key: 'dri', label: 'Dribbling', shortLabel: 'DRI', min: 1, max: 99, isStar: false },
  { key: 'def', label: 'Defending', shortLabel: 'DEF', min: 1, max: 99, isStar: false },
  { key: 'phy', label: 'Physical', shortLabel: 'PHY', min: 1, max: 99, isStar: false },
  { key: 'skillMoves', label: 'Skill Moves', shortLabel: 'SM ★', min: 1, max: 5, isStar: true },
  { key: 'weakFoot', label: 'Weak Foot', shortLabel: 'WF ★', min: 1, max: 5, isStar: true },
];

export const FACE_STAT_KEYS: FaceStatKey[] = ['pac', 'sho', 'pas', 'dri', 'def', 'phy'];

export interface FieldComparisonRow {
  key: ComparisonFieldKey;
  label: string;
  shortLabel: string;
  isStar: boolean;
  valueA: number;
  valueB: number;
  winner: 'A' | 'B' | 'tie';
  absDelta: number;
  deltaTag: string;
}

export interface PlayerComparisonResult {
  labelA: string;
  labelB: string;
  fields: FieldComparisonRow[];
  tally: {
    aWins: number;
    bWins: number;
    ties: number;
    totalFields: number;
  };
  faceStats: {
    sumA: number;
    sumB: number;
    avgA: number;
    avgB: number;
    winner: 'A' | 'B' | 'tie';
    sumDeltaTag: string;
    avgDeltaTag: string;
  };
}

function clampStat(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function comparePlayerCards(
  rawA: PlayerCardStats,
  rawB: PlayerCardStats
): PlayerComparisonResult {
  const labelA = rawA.label.trim() || 'Player A';
  const labelB = rawB.label.trim() || 'Player B';

  let aWins = 0;
  let bWins = 0;
  let ties = 0;

  const fields: FieldComparisonRow[] = COMPARISON_FIELDS.map((field) => {
    const valueA = clampStat(rawA[field.key], field.min, field.max);
    const valueB = clampStat(rawB[field.key], field.min, field.max);
    const diff = valueA - valueB;

    let winner: 'A' | 'B' | 'tie' = 'tie';
    let deltaTag = 'Even';
    if (diff > 0) {
      winner = 'A';
      deltaTag = `A +${diff}`;
      aWins += 1;
    } else if (diff < 0) {
      winner = 'B';
      deltaTag = `B +${Math.abs(diff)}`;
      bWins += 1;
    } else {
      ties += 1;
    }

    return {
      key: field.key,
      label: field.label,
      shortLabel: field.shortLabel,
      isStar: field.isStar,
      valueA,
      valueB,
      winner,
      absDelta: Math.abs(diff),
      deltaTag,
    };
  });

  const sumA = FACE_STAT_KEYS.reduce(
    (acc, k) => acc + clampStat(rawA[k], 1, 99),
    0
  );
  const sumB = FACE_STAT_KEYS.reduce(
    (acc, k) => acc + clampStat(rawB[k], 1, 99),
    0
  );
  const avgA = sumA / 6;
  const avgB = sumB / 6;
  const sumDiff = sumA - sumB;

  const faceWinner: 'A' | 'B' | 'tie' =
    sumDiff > 0 ? 'A' : sumDiff < 0 ? 'B' : 'tie';

  return {
    labelA,
    labelB,
    fields,
    tally: {
      aWins,
      bWins,
      ties,
      totalFields: COMPARISON_FIELDS.length,
    },
    faceStats: {
      sumA,
      sumB,
      avgA,
      avgB,
      winner: faceWinner,
      sumDeltaTag:
        sumDiff > 0
          ? `A +${sumDiff}`
          : sumDiff < 0
          ? `B +${Math.abs(sumDiff)}`
          : 'Even',
      avgDeltaTag:
        sumDiff > 0
          ? `A +${(sumDiff / 6).toFixed(1)}`
          : sumDiff < 0
          ? `B +${(Math.abs(sumDiff) / 6).toFixed(1)}`
          : 'Even',
    },
  };
}

// ============================================================================
// TOOL B — WIN RATE & FORM MATH (§9 VERIFIED DATA)
// Win rate = wins ÷ games × 100
// Points per game = (3 × wins + draws) ÷ games
// Wins in a row to reach target = ceil((target * totalGames - wins) / (1 - target))
// Form points = 3 per W + 1 per D over entered results
// ============================================================================

export type MatchResultCode = 'W' | 'D' | 'L';

export interface WinRateInput {
  wins: number;
  draws: number;
  losses: number;
  targetWinRatePct: number; // e.g. 65
  formResults: MatchResultCode[]; // last 5 results
  gamesRemaining: number;
}

export interface WinRateResult {
  wins: number;
  draws: number;
  losses: number;
  totalGames: number;
  totalPoints: number;
  winRatePct: number;
  drawRatePct: number;
  lossRatePct: number;
  pointsPerGame: number;
  targetWinRatePct: number;
  winsInARowNeeded: number | null; // null if 100% target is unreachable due to existing D/L
  alreadyAtTarget: boolean;
  form: {
    results: MatchResultCode[];
    formString: string;
    formWins: number;
    formDraws: number;
    formLosses: number;
    formPoints: number;
    maxFormPoints: number;
  };
  projection: {
    gamesRemaining: number;
    projectedAddedPoints: number;
    projectedTotalPoints: number;
    projectedTotalGames: number;
  };
}

function nonNegInt(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.floor(n));
}

export function calculateWinRateStats(input: WinRateInput): WinRateResult {
  const wins = nonNegInt(input.wins);
  const draws = nonNegInt(input.draws);
  const losses = nonNegInt(input.losses);
  const totalGames = wins + draws + losses;

  const totalPoints = 3 * wins + draws;
  const winRatePct = totalGames > 0 ? (wins / totalGames) * 100 : 0;
  const drawRatePct = totalGames > 0 ? (draws / totalGames) * 100 : 0;
  const lossRatePct = totalGames > 0 ? (losses / totalGames) * 100 : 0;
  const pointsPerGame = totalGames > 0 ? totalPoints / totalGames : 0;

  const targetWinRatePct = Number.isFinite(input.targetWinRatePct)
    ? Math.max(0, Math.min(100, input.targetWinRatePct))
    : 0;
  const targetFraction = targetWinRatePct / 100;

  let winsInARowNeeded: number | null = 0;
  let alreadyAtTarget = false;

  if (totalGames === 0) {
    alreadyAtTarget = targetFraction === 0;
    winsInARowNeeded = targetFraction === 0 ? 0 : 1;
  } else if (wins / totalGames >= targetFraction - 1e-12) {
    alreadyAtTarget = true;
    winsInARowNeeded = 0;
  } else if (targetFraction >= 1) {
    // Draws or losses exist, so 100% win rate cannot be reached
    winsInARowNeeded = null;
  } else {
    const numerator = targetFraction * totalGames - wins;
    const denominator = 1 - targetFraction;
    winsInARowNeeded = Math.ceil(numerator / denominator - 1e-9);
  }

  const formResults = input.formResults.slice(0, 5);
  let formWins = 0;
  let formDraws = 0;
  let formLosses = 0;
  for (const r of formResults) {
    if (r === 'W') formWins += 1;
    else if (r === 'D') formDraws += 1;
    else formLosses += 1;
  }
  const formPoints = 3 * formWins + formDraws;
  const maxFormPoints = formResults.length * 3;
  const formString = formResults.join('-');

  const gamesRemaining = nonNegInt(input.gamesRemaining);
  const projectedAddedPoints = pointsPerGame * gamesRemaining;
  const projectedTotalPoints = totalPoints + projectedAddedPoints;
  const projectedTotalGames = totalGames + gamesRemaining;

  return {
    wins,
    draws,
    losses,
    totalGames,
    totalPoints,
    winRatePct,
    drawRatePct,
    lossRatePct,
    pointsPerGame,
    targetWinRatePct,
    winsInARowNeeded,
    alreadyAtTarget,
    form: {
      results: formResults,
      formString,
      formWins,
      formDraws,
      formLosses,
      formPoints,
      maxFormPoints,
    },
    projection: {
      gamesRemaining,
      projectedAddedPoints,
      projectedTotalPoints,
      projectedTotalGames,
    },
  };
}
