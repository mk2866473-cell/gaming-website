/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  OSRS_MAX_LEVEL,
  OSRS_MAX_XP,
  OSRS_MIN_LEVEL,
  clampOsrsLevel,
  clampOsrsXp,
  getOsrsLevelForXp,
  getOsrsXpForLevel
} from './osrsXpData';

export interface OsrsSkillMethodOption {
  id: string;
  name: string;
  category: string;
  requiredLevel: number;
  xpPerAction: number;
  materialsSummary?: string;
  notes?: string;
}

export interface OsrsSkillMethodPlanInput {
  currentXp: number;
  targetLevel: number;
  xpPerAction: number;
  /** Optional user-entered cost or profit per action (null = omitted, no GP shown) */
  userPricePerAction?: number | null;
}

export interface OsrsSkillMethodPlanResult {
  currentXp: number;
  currentLevel: number;
  targetLevel: number;
  targetXp: number;
  xpRemaining: number;
  xpPerAction: number;
  actionsNeededExact: number;
  actionsNeededCeil: number;
  userPricePerAction: number | null;
  totalUserCost: number | null;
  gpPerXp: number | null;
  levelProgressPct: number;
}

export interface OsrsSkillMethodRowResult<
  T extends OsrsSkillMethodOption = OsrsSkillMethodOption
> {
  method: T;
  unlocked: boolean;
  xpToUnlock: number;
  actionsNeededExact: number;
  actionsNeededCeil: number;
  totalUserCost: number | null;
  gpPerXp: number | null;
}

/**
 * Computes exact XP delta between two OSRS skill levels (1–99) using the shared Batch-1 XP table.
 */
export function getOsrsLevelDeltaXp(fromLevel: number, toLevel: number): number {
  const fromXp = getOsrsXpForLevel(clampOsrsLevel(fromLevel));
  const toXp = getOsrsXpForLevel(clampOsrsLevel(toLevel));
  return Math.max(0, toXp - fromXp);
}

/**
 * Reusable per-skill method calculation engine using the Batch-1 1–99 XP curve.
 * Designed for Herblore, Construction, Runecrafting, and other action-based skills.
 */
export function calculateOsrsSkillMethodPlan(
  input: OsrsSkillMethodPlanInput
): OsrsSkillMethodPlanResult {
  const currentXp = clampOsrsXp(input.currentXp);
  const currentLevel = getOsrsLevelForXp(currentXp);
  const targetLevel = clampOsrsLevel(input.targetLevel);
  const targetXp = getOsrsXpForLevel(targetLevel);
  const xpRemaining = Math.max(0, targetXp - currentXp);

  const xpPerAction =
    Number.isFinite(input.xpPerAction) && input.xpPerAction > 0
      ? input.xpPerAction
      : 1;

  const actionsNeededExact = xpRemaining / xpPerAction;
  const actionsNeededCeil =
    xpRemaining === 0 ? 0 : Math.ceil(actionsNeededExact);

  const validUserPrice =
    input.userPricePerAction !== undefined &&
    input.userPricePerAction !== null &&
    Number.isFinite(input.userPricePerAction) &&
    input.userPricePerAction !== 0
      ? input.userPricePerAction
      : null;

  const totalUserCost =
    validUserPrice !== null ? actionsNeededCeil * validUserPrice : null;
  const gpPerXp = validUserPrice !== null ? validUserPrice / xpPerAction : null;

  const currentLevelBaseXp = getOsrsXpForLevel(currentLevel);
  const nextLevelXp =
    currentLevel >= OSRS_MAX_LEVEL
      ? OSRS_MAX_XP
      : getOsrsXpForLevel(Math.min(OSRS_MAX_LEVEL, currentLevel + 1));
  const levelSpan = nextLevelXp - currentLevelBaseXp;
  const levelProgressPct =
    currentLevel >= OSRS_MAX_LEVEL || levelSpan <= 0
      ? 100
      : Math.min(100, Math.max(0, ((currentXp - currentLevelBaseXp) / levelSpan) * 100));

  return {
    currentXp,
    currentLevel,
    targetLevel,
    targetXp,
    xpRemaining,
    xpPerAction,
    actionsNeededExact,
    actionsNeededCeil,
    userPricePerAction: validUserPrice,
    totalUserCost,
    gpPerXp,
    levelProgressPct
  };
}

/**
 * Evaluates an entire array of skill methods against the user's current XP and target level.
 */
export function evaluateOsrsSkillMethods<T extends OsrsSkillMethodOption>(
  methods: ReadonlyArray<T>,
  currentXp: number,
  targetLevel: number,
  userPricePerAction?: number | null
): {
  currentXp: number;
  currentLevel: number;
  targetLevel: number;
  targetXp: number;
  xpRemaining: number;
  rows: OsrsSkillMethodRowResult<T>[];
} {
  const clampedXp = clampOsrsXp(currentXp);
  const currentLevel = getOsrsLevelForXp(clampedXp);
  const clampedTarget = clampOsrsLevel(targetLevel);
  const targetXp = getOsrsXpForLevel(clampedTarget);
  const xpRemaining = Math.max(0, targetXp - clampedXp);

  const validPrice =
    userPricePerAction !== undefined &&
    userPricePerAction !== null &&
    Number.isFinite(userPricePerAction) &&
    userPricePerAction !== 0
      ? userPricePerAction
      : null;

  const rows: OsrsSkillMethodRowResult<T>[] = methods.map((method) => {
    const unlocked = currentLevel >= method.requiredLevel;
    const reqXp = getOsrsXpForLevel(
      Math.max(OSRS_MIN_LEVEL, Math.min(OSRS_MAX_LEVEL, method.requiredLevel))
    );
    const xpToUnlock = unlocked ? 0 : Math.max(0, reqXp - clampedXp);
    const actionsNeededExact =
      method.xpPerAction > 0 ? xpRemaining / method.xpPerAction : 0;
    const actionsNeededCeil =
      xpRemaining === 0 || method.xpPerAction <= 0
        ? 0
        : Math.ceil(actionsNeededExact);

    return {
      method,
      unlocked,
      xpToUnlock,
      actionsNeededExact,
      actionsNeededCeil,
      totalUserCost:
        validPrice !== null ? actionsNeededCeil * validPrice : null,
      gpPerXp:
        validPrice !== null && method.xpPerAction > 0
          ? validPrice / method.xpPerAction
          : null
    };
  });

  return {
    currentXp: clampedXp,
    currentLevel,
    targetLevel: clampedTarget,
    targetXp,
    xpRemaining,
    rows
  };
}
