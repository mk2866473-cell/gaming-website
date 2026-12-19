/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §4 - BO7 XP & PRESTIGE ===
// One full cycle (levels 1–55) = 1,153,000 XP; every one of the 10 Prestiges costs the same.
// Prestige Master: after the 11th cycle (Level 56 entry) the curve is flat — each of the 944 level-ups from Level 57 to 1,000 costs exactly 48,000 XP.
// Milestone totals (total account XP from a brand-new account):
// Prestige 1 1,153,000 · P2 2,306,000 · P3 3,459,000 · P4 4,612,000 · P5 5,765,000 ·
// P6 6,918,000 · P7 8,071,000 · P8 9,224,000 · P9 10,377,000 · P10 11,530,000 ·
// Prestige Master 12,683,000 · Level 100 14,795,000 · Level 250 21,995,000 · Level 500 33,995,000 · Level 1,000 57,995,000.
// Math: XP remaining = target total − current total. Matches = ceil(remaining ÷ user XP per match).
// Hours = matches × user match minutes ÷ 60. Days = hours ÷ user hours per day (rounded up).
// === END VERIFIED DATA ===

export const BO7_CYCLE_XP = 1_153_000;
export const BO7_PM_FLAT_LEVEL_XP = 48_000;
export const BO7_PRESTIGE_MASTER_XP = 12_683_000;
export const BO7_MAX_XP = 57_995_000;
export const BO7_PM_TOTAL_FLAT_LEVELS = 944; // 944 flat level-ups after Level 56 entry (Levels 57–1,000)

export interface Bo7Milestone {
  id: string;
  name: string;
  shortLabel: string;
  badge: string;
  totalXp: number;
  isPrestigeMaster: boolean;
  pmLevel?: number;
  description: string;
}

export const BO7_VERIFIED_MILESTONES: ReadonlyArray<Bo7Milestone> = [
  {
    id: 'p0',
    name: 'Fresh Account (Military Rank 1)',
    shortLabel: 'Fresh (0 XP)',
    badge: 'Rank 1',
    totalXp: 0,
    isPrestigeMaster: false,
    description: 'Brand new account, level 1 military rank.',
  },
  {
    id: 'p1',
    name: 'Prestige 1 Complete',
    shortLabel: 'Prestige 1',
    badge: 'P1',
    totalXp: 1_153_000,
    isPrestigeMaster: false,
    description: 'First cycle completed (Levels 1–55).',
  },
  {
    id: 'p2',
    name: 'Prestige 2 Complete',
    shortLabel: 'Prestige 2',
    badge: 'P2',
    totalXp: 2_306_000,
    isPrestigeMaster: false,
    description: 'Second cycle completed (2 × 1,153,000 XP).',
  },
  {
    id: 'p3',
    name: 'Prestige 3 Complete',
    shortLabel: 'Prestige 3',
    badge: 'P3',
    totalXp: 3_459_000,
    isPrestigeMaster: false,
    description: 'Third cycle completed (3 × 1,153,000 XP).',
  },
  {
    id: 'p4',
    name: 'Prestige 4 Complete',
    shortLabel: 'Prestige 4',
    badge: 'P4',
    totalXp: 4_612_000,
    isPrestigeMaster: false,
    description: 'Fourth cycle completed (4 × 1,153,000 XP).',
  },
  {
    id: 'p5',
    name: 'Prestige 5 Complete',
    shortLabel: 'Prestige 5',
    badge: 'P5',
    totalXp: 5_765_000,
    isPrestigeMaster: false,
    description: 'Fifth cycle completed (Halfway through 10 Prestiges).',
  },
  {
    id: 'p6',
    name: 'Prestige 6 Complete',
    shortLabel: 'Prestige 6',
    badge: 'P6',
    totalXp: 6_918_000,
    isPrestigeMaster: false,
    description: 'Sixth cycle completed (6 × 1,153,000 XP).',
  },
  {
    id: 'p7',
    name: 'Prestige 7 Complete',
    shortLabel: 'Prestige 7',
    badge: 'P7',
    totalXp: 8_071_000,
    isPrestigeMaster: false,
    description: 'Seventh cycle completed (7 × 1,153,000 XP).',
  },
  {
    id: 'p8',
    name: 'Prestige 8 Complete',
    shortLabel: 'Prestige 8',
    badge: 'P8',
    totalXp: 9_224_000,
    isPrestigeMaster: false,
    description: 'Eighth cycle completed (8 × 1,153,000 XP).',
  },
  {
    id: 'p9',
    name: 'Prestige 9 Complete',
    shortLabel: 'Prestige 9',
    badge: 'P9',
    totalXp: 10_377_000,
    isPrestigeMaster: false,
    description: 'Ninth cycle completed (9 × 1,153,000 XP).',
  },
  {
    id: 'p10',
    name: 'Prestige 10 Complete',
    shortLabel: 'Prestige 10',
    badge: 'P10',
    totalXp: 11_530_000,
    isPrestigeMaster: false,
    description: 'Tenth cycle completed (Final pre-Master Prestige).',
  },
  {
    id: 'pm',
    name: 'Prestige Master (Level 56 Entry)',
    shortLabel: 'Prestige Master',
    badge: 'PM Entry',
    totalXp: 12_683_000,
    isPrestigeMaster: true,
    pmLevel: 56,
    description: 'Completed 11th cycle. All subsequent levels cost exactly 48,000 XP.',
  },
  {
    id: 'pm-100',
    name: 'Prestige Master Level 100',
    shortLabel: 'PM Lvl 100',
    badge: 'PM 100',
    totalXp: 14_795_000,
    isPrestigeMaster: true,
    pmLevel: 100,
    description: 'Prestige Master baseline + 44 levels × 48,000 XP.',
  },
  {
    id: 'pm-250',
    name: 'Prestige Master Level 250',
    shortLabel: 'PM Lvl 250',
    badge: 'PM 250',
    totalXp: 21_995_000,
    isPrestigeMaster: true,
    pmLevel: 250,
    description: 'Prestige Master baseline + 194 levels × 48,000 XP.',
  },
  {
    id: 'pm-500',
    name: 'Prestige Master Level 500',
    shortLabel: 'PM Lvl 500',
    badge: 'PM 500',
    totalXp: 33_995_000,
    isPrestigeMaster: true,
    pmLevel: 500,
    description: 'Prestige Master baseline + 444 levels × 48,000 XP.',
  },
  {
    id: 'pm-1000',
    name: 'Prestige Master Level 1,000 (Maximum Cap)',
    shortLabel: 'PM Lvl 1000',
    badge: 'PM 1,000',
    totalXp: 57_995_000,
    isPrestigeMaster: true,
    pmLevel: 1000,
    description: 'Prestige Master baseline + 944 levels × 48,000 XP = 57,995,000 XP.',
  },
];

/**
 * Calculates total account XP for a specific Prestige Master level (56 to 1,000).
 * Identity check:
 * Level 56 = 12,683,000 + 0 = 12,683,000
 * Level 100 = 12,683,000 + 44 × 48,000 = 14,795,000
 * Level 200 = 12,683,000 + 144 × 48,000 = 19,595,000
 * Level 500 = 12,683,000 + 444 × 48,000 = 33,995,000
 * Level 1,000 = 12,683,000 + 944 × 48,000 = 57,995,000
 */
export function getBo7PrestigeMasterLevelTotalXp(level: number): number {
  const safeLevel = Math.max(56, Math.min(1000, Math.round(level)));
  const flatLevelsAbove56 = safeLevel - 56;
  return BO7_PRESTIGE_MASTER_XP + flatLevelsAbove56 * BO7_PM_FLAT_LEVEL_XP;
}

export interface PacingCalculationResult {
  xpRemaining: number;
  matchesNeeded: number | null;
  hoursNeeded: number | null;
  daysNeeded: number | null;
  hoursPerDay: number;
  matchLengthMin: number;
  xpPerMatch: number | null;
}

export function calculatePacingMath(
  xpRemaining: number,
  xpPerMatch: number | null,
  matchLengthMin: number,
  hoursPerDay: number
): PacingCalculationResult {
  const safeRemaining = Math.max(0, xpRemaining);

  if (!xpPerMatch || xpPerMatch <= 0) {
    return {
      xpRemaining: safeRemaining,
      matchesNeeded: null,
      hoursNeeded: null,
      daysNeeded: null,
      hoursPerDay,
      matchLengthMin,
      xpPerMatch: null,
    };
  }

  const matchesNeeded = Math.ceil(safeRemaining / xpPerMatch);
  const hoursNeeded = (matchesNeeded * Math.max(1, matchLengthMin)) / 60;
  const daysNeeded = hoursPerDay > 0 ? Math.ceil(hoursNeeded / hoursPerDay) : 0;

  return {
    xpRemaining: safeRemaining,
    matchesNeeded,
    hoursNeeded: Number(hoursNeeded.toFixed(2)),
    daysNeeded,
    hoursPerDay,
    matchLengthMin,
    xpPerMatch,
  };
}
