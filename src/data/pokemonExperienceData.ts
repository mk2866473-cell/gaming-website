/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ExpGrowthGroup =
  | 'erratic'
  | 'fast'
  | 'medium-fast'
  | 'medium-slow'
  | 'slow'
  | 'fluctuating';

export interface ExpGrowthGroupInfo {
  id: ExpGrowthGroup;
  name: string;
  level100Total: number;
  formulaLabel: string;
  examples: string;
}

export const EXP_GROWTH_GROUPS: ExpGrowthGroupInfo[] = [
  {
    id: 'erratic',
    name: 'Erratic',
    level100Total: 600000,
    formulaLabel: '4-part piecewise (600,000 at Lv 100)',
    examples: 'Slower early levels, fastest finish to Level 100'
  },
  {
    id: 'fast',
    name: 'Fast',
    level100Total: 800000,
    formulaLabel: 'floor(4n³ / 5)',
    examples: 'Consistent low curve (800,000 at Lv 100)'
  },
  {
    id: 'medium-fast',
    name: 'Medium Fast',
    level100Total: 1000000,
    formulaLabel: 'n³',
    examples: 'Pure cubic growth (1,000,000 at Lv 100)'
  },
  {
    id: 'medium-slow',
    name: 'Medium Slow',
    level100Total: 1059860,
    formulaLabel: 'floor(6n³ / 5 − 15n² + 100n − 140)',
    examples: 'Standard starter curve (1,059,860 at Lv 100)'
  },
  {
    id: 'slow',
    name: 'Slow',
    level100Total: 1250000,
    formulaLabel: 'floor(5n³ / 4)',
    examples: 'Pseudo-legendaries & legendaries (1,250,000 at Lv 100)'
  },
  {
    id: 'fluctuating',
    name: 'Fluctuating',
    level100Total: 1640000,
    formulaLabel: '3-part piecewise (1,640,000 at Lv 100)',
    examples: 'Fast early levels, steepest Level 100 climb'
  }
];

export function getTotalExpForLevel(group: ExpGrowthGroup, rawLevel: number): number {
  const n = Math.min(100, Math.max(1, Math.floor(rawLevel)));
  const n2 = n * n;
  const n3 = n2 * n;

  switch (group) {
    case 'fast':
      return Math.floor((4 * n3) / 5);
    case 'medium-fast':
      return n3;
    case 'medium-slow':
      if (n <= 1) return 0;
      return Math.floor((6 * n3) / 5 - 15 * n2 + 100 * n - 140);
    case 'slow':
      return Math.floor((5 * n3) / 4);
    case 'erratic':
      if (n <= 50) {
        return Math.floor((n3 * (100 - n)) / 50);
      }
      if (n <= 68) {
        return Math.floor((n3 * (150 - n)) / 100);
      }
      if (n <= 98) {
        return Math.floor((n3 * Math.floor((1911 - 10 * n) / 3)) / 500);
      }
      return Math.floor((n3 * (160 - n)) / 100);
    case 'fluctuating':
      if (n <= 15) {
        return Math.floor((n3 * (Math.floor((n + 1) / 3) + 24)) / 50);
      }
      if (n <= 35) {
        return Math.floor((n3 * (n + 14)) / 50);
      }
      return Math.floor((n3 * (Math.floor(n / 2) + 32)) / 50);
  }
}

export interface ExperiencePlanComparison {
  group: ExpGrowthGroup;
  name: string;
  expAtCurrent: number;
  expAtTarget: number;
  expNeeded: number;
  level100Total: number;
}

export interface ExperiencePlanResult {
  group: ExpGrowthGroupInfo;
  currentLevel: number;
  targetLevel: number;
  levelsGained: number;
  expAtCurrent: number;
  expAtTarget: number;
  expNeeded: number;
  averagePerLevel: number;
  progressPercentToTarget: number;
  allGroupsComparison: ExperiencePlanComparison[];
}

export function calculateExperiencePlan(
  groupId: ExpGrowthGroup,
  rawCurrentLevel: number,
  rawTargetLevel: number
): ExperiencePlanResult {
  const currentLevel = Math.min(99, Math.max(1, Math.floor(rawCurrentLevel || 1)));
  const targetLevel = Math.min(
    100,
    Math.max(currentLevel + 1, Math.floor(rawTargetLevel || currentLevel + 1))
  );

  const group =
    EXP_GROWTH_GROUPS.find((g) => g.id === groupId) ?? EXP_GROWTH_GROUPS[2];

  const expAtCurrent = getTotalExpForLevel(group.id, currentLevel);
  const expAtTarget = getTotalExpForLevel(group.id, targetLevel);
  const expNeeded = Math.max(0, expAtTarget - expAtCurrent);
  const levelsGained = targetLevel - currentLevel;

  const allGroupsComparison: ExperiencePlanComparison[] = EXP_GROWTH_GROUPS.map((g) => {
    const cur = getTotalExpForLevel(g.id, currentLevel);
    const tgt = getTotalExpForLevel(g.id, targetLevel);
    return {
      group: g.id,
      name: g.name,
      expAtCurrent: cur,
      expAtTarget: tgt,
      expNeeded: Math.max(0, tgt - cur),
      level100Total: g.level100Total
    };
  });

  return {
    group,
    currentLevel,
    targetLevel,
    levelsGained,
    expAtCurrent,
    expAtTarget,
    expNeeded,
    averagePerLevel: expNeeded / levelsGained,
    progressPercentToTarget: expAtTarget > 0 ? (expAtCurrent / expAtTarget) * 100 : 0,
    allGroupsComparison
  };
}
