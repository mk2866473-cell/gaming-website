/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type OsrsSlayerMasterId =
  | 'turael_spria'
  | 'mazchna'
  | 'vannaka'
  | 'chaeldar'
  | 'konar'
  | 'nieve_steve'
  | 'duradel'
  | 'krystilia';

export interface OsrsSlayerMaster {
  id: OsrsSlayerMasterId;
  name: string;
  basePoints: number;
  diaryNote?: string;
}

export const OSRS_SLAYER_MASTERS: ReadonlyArray<OsrsSlayerMaster> = [
  { id: 'turael_spria', name: 'Turael / Spria', basePoints: 0 },
  { id: 'mazchna', name: 'Mazchna', basePoints: 6 },
  { id: 'vannaka', name: 'Vannaka', basePoints: 8 },
  { id: 'chaeldar', name: 'Chaeldar', basePoints: 10 },
  {
    id: 'konar',
    name: 'Konar quo Maten',
    basePoints: 18,
    diaryNote: '20 with Elite Kourend & Kebos diary'
  },
  {
    id: 'nieve_steve',
    name: 'Nieve / Steve',
    basePoints: 12,
    diaryNote: '15 with Elite Western Provinces diary'
  },
  { id: 'duradel', name: 'Duradel', basePoints: 15 },
  { id: 'krystilia', name: 'Krystilia', basePoints: 25 }
];

export interface OsrsSlayerInput {
  masterId: OsrsSlayerMasterId;
  eliteKourendDiary: boolean;
  eliteWesternDiary: boolean;
  currentStreak: number;
  upcomingTasks: number;
  targetPoints: number;
}

export interface OsrsSlayerTaskRow {
  projectionIndex: number;
  streakTaskNumber: number;
  basePoints: number;
  multiplier: number;
  milestoneLabel: string | null;
  pointsEarned: number;
  cumulativePoints: number;
}

export interface OsrsSlayerResult {
  master: OsrsSlayerMaster;
  effectiveBasePoints: number;
  currentStreak: number;
  upcomingTasks: number;
  targetPoints: number;
  rows: OsrsSlayerTaskRow[];
  totalPointsProjected: number;
  tasksToTarget: number | null;
  targetReachable: boolean;
  targetEndStreakTask: number | null;
  targetPointsAchieved: number | null;
}

export function getOsrsSlayerBasePoints(
  masterId: OsrsSlayerMasterId,
  eliteKourendDiary: boolean,
  eliteWesternDiary: boolean
): number {
  const master =
    OSRS_SLAYER_MASTERS.find((m) => m.id === masterId) ??
    OSRS_SLAYER_MASTERS[0];
  if (master.id === 'konar') {
    return eliteKourendDiary ? 20 : 18;
  }
  if (master.id === 'nieve_steve') {
    return eliteWesternDiary ? 15 : 12;
  }
  return master.basePoints;
}

/**
 * Largest applicable milestone multiplier on streakTaskNumber:
 * - Tasks 1–4 of a streak pay 0 points.
 * - From task 5+: 1000th ×50, 250th ×35, 100th ×25, 50th ×15, 10th ×5, else ×1.
 */
export function getOsrsSlayerStreakMultiplier(streakTaskNumber: number): {
  multiplier: number;
  milestoneLabel: string | null;
} {
  if (streakTaskNumber <= 4) {
    return { multiplier: 0, milestoneLabel: 'Tasks 1–4 (0 pts)' };
  }
  if (streakTaskNumber % 1000 === 0) {
    return { multiplier: 50, milestoneLabel: '1000th Task (×50)' };
  }
  if (streakTaskNumber % 250 === 0) {
    return { multiplier: 35, milestoneLabel: '250th Task (×35)' };
  }
  if (streakTaskNumber % 100 === 0) {
    return { multiplier: 25, milestoneLabel: '100th Task (×25)' };
  }
  if (streakTaskNumber % 50 === 0) {
    return { multiplier: 15, milestoneLabel: '50th Task (×15)' };
  }
  if (streakTaskNumber % 10 === 0) {
    return { multiplier: 5, milestoneLabel: '10th Task (×5)' };
  }
  return { multiplier: 1, milestoneLabel: null };
}

export function calculateOsrsSlayerPoints(
  input: OsrsSlayerInput
): OsrsSlayerResult {
  const master =
    OSRS_SLAYER_MASTERS.find((m) => m.id === input.masterId) ??
    OSRS_SLAYER_MASTERS[0];

  const effectiveBasePoints = getOsrsSlayerBasePoints(
    master.id,
    input.eliteKourendDiary,
    input.eliteWesternDiary
  );

  const currentStreak = Number.isFinite(input.currentStreak)
    ? Math.max(0, Math.min(1000000, Math.floor(input.currentStreak)))
    : 0;

  const upcomingTasks = Number.isFinite(input.upcomingTasks)
    ? Math.max(0, Math.min(1000, Math.floor(input.upcomingTasks)))
    : 0;

  const targetPoints = Number.isFinite(input.targetPoints)
    ? Math.max(0, Math.min(10000000, Math.floor(input.targetPoints)))
    : 0;

  const rows: OsrsSlayerTaskRow[] = [];
  let totalPointsProjected = 0;

  for (let i = 1; i <= upcomingTasks; i++) {
    const streakTaskNumber = currentStreak + i;
    const { multiplier, milestoneLabel } =
      getOsrsSlayerStreakMultiplier(streakTaskNumber);
    const pointsEarned =
      effectiveBasePoints === 0 ? 0 : effectiveBasePoints * multiplier;
    totalPointsProjected += pointsEarned;

    rows.push({
      projectionIndex: i,
      streakTaskNumber,
      basePoints: effectiveBasePoints,
      multiplier: effectiveBasePoints === 0 ? 0 : multiplier,
      milestoneLabel:
        effectiveBasePoints === 0 ? 'Master pays 0 pts' : milestoneLabel,
      pointsEarned,
      cumulativePoints: totalPointsProjected
    });
  }

  let tasksToTarget: number | null = null;
  let targetReachable = true;
  let targetEndStreakTask: number | null = null;
  let targetPointsAchieved: number | null = null;

  if (targetPoints === 0) {
    tasksToTarget = 0;
    targetReachable = true;
    targetEndStreakTask = currentStreak;
    targetPointsAchieved = 0;
  } else if (effectiveBasePoints <= 0) {
    tasksToTarget = null;
    targetReachable = false;
  } else {
    // 1000-task cycle point sum (for tasks >= 5, every aligned 1000-task block earns identical points)
    // First clear tasks 1..4 if currentStreak < 4, then advance by 1000-task blocks if target is very large
    let accPoints = 0;
    let tasksDone = 0;
    let streak = currentStreak;

    while (streak < 4 && accPoints < targetPoints) {
      tasksDone += 1;
      streak += 1;
      // Tasks 1..4 pay 0 points
    }

    // 1000-task block constant multiplier sum for tasks >= 5:
    // 1×1000 + (5-1)*90 + (15-1)*10 + (25-1)*6 + (35-1)*3 + (50-1)*1? Actually direct check:
    // Multipliers per 1000 tasks: 1x50 (50), 3x35 (105), 6x25 (150), 10x15 (150), 80x5 (400), 900x1 (900) => sum = 1755 * basePoints!
    const cyclePoints = 1755 * effectiveBasePoints;
    if (cyclePoints > 0 && targetPoints - accPoints > cyclePoints * 2) {
      const fullCycles = Math.floor((targetPoints - accPoints - cyclePoints) / cyclePoints);
      if (fullCycles > 0) {
        accPoints += fullCycles * cyclePoints;
        tasksDone += fullCycles * 1000;
        streak += fullCycles * 1000;
      }
    }

    // Step task-by-task until targetPoints reached
    const maxLoopSteps = 5000;
    for (let step = 0; step < maxLoopSteps && accPoints < targetPoints; step++) {
      tasksDone += 1;
      streak += 1;
      const { multiplier } = getOsrsSlayerStreakMultiplier(streak);
      accPoints += effectiveBasePoints * multiplier;
    }

    if (accPoints >= targetPoints) {
      tasksToTarget = tasksDone;
      targetEndStreakTask = streak;
      targetPointsAchieved = accPoints;
      targetReachable = true;
    } else {
      targetReachable = false;
    }
  }

  return {
    master,
    effectiveBasePoints,
    currentStreak,
    upcomingTasks,
    targetPoints,
    rows,
    totalPointsProjected,
    tasksToTarget,
    targetReachable,
    targetEndStreakTask,
    targetPointsAchieved
  };
}
