/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const OSRS_MIN_LEVEL = 1;
export const OSRS_MAX_LEVEL = 99;
export const OSRS_MAX_XP = 200_000_000;

export const OSRS_SKILLS = [
  'Attack',
  'Strength',
  'Defence',
  'Ranged',
  'Prayer',
  'Magic',
  'Runecrafting',
  'Hitpoints',
  'Crafting',
  'Mining',
  'Smithing',
  'Fishing',
  'Cooking',
  'Firemaking',
  'Woodcutting',
  'Agility',
  'Herblore',
  'Thieving',
  'Fletching',
  'Slayer',
  'Farming',
  'Construction',
  'Hunter',
  'Sailing'
] as const;

export type OsrsSkillName = (typeof OSRS_SKILLS)[number];

/**
 * Verbatim cumulative XP table for Old School RuneScape levels 1–99.
 * Index 1 = Level 1 (0 XP), Index 99 = Level 99 (13,034,431 XP).
 * Formula: XP(L) = floor(1/4 × Σ(n=1 to L−1) floor(n + 300 × 2^(n/7)))
 */
export const OSRS_XP_TABLE: readonly number[] = [
  0, // unused index 0
  0, 83, 174, 276, 388, 512, 650, 801, 969, 1154,
  1358, 1584, 1833, 2107, 2411, 2746, 3115, 3523, 3973, 4470,
  5018, 5624, 6291, 7028, 7842, 8740, 9730, 10824, 12031, 13363,
  14833, 16456, 18247, 20224, 22406, 24815, 27473, 30408, 33648, 37224,
  41171, 45529, 50339, 55649, 61512, 67983, 75127, 83014, 91721, 101333,
  111945, 123660, 136594, 150872, 166636, 184040, 203254, 224466, 247886, 273742,
  302288, 333804, 368599, 407015, 449428, 496254, 547953, 605032, 668051, 737627,
  814445, 899257, 992895, 1096278, 1210421, 1336443, 1475581, 1629200, 1798808, 1986068,
  2192818, 2421087, 2673114, 2951373, 3258594, 3597792, 3972294, 4385776, 4842295, 5346332,
  5902831, 6517253, 7195629, 7944614, 8771558, 9684577, 10692629, 11805606, 13034431
];

export const OSRS_XP_ANCHORS: ReadonlyArray<{ level: number; xp: number; note?: string }> = [
  { level: 2, xp: 83 },
  { level: 10, xp: 1154 },
  { level: 25, xp: 7842 },
  { level: 30, xp: 13363 },
  { level: 50, xp: 101333 },
  { level: 70, xp: 737627 },
  { level: 80, xp: 1986068 },
  { level: 92, xp: 6517253, note: 'Halfway to 99' },
  { level: 99, xp: 13034431, note: 'Skill Mastery' }
];

export function clampOsrsLevel(level: number): number {
  if (!Number.isFinite(level)) return OSRS_MIN_LEVEL;
  return Math.max(OSRS_MIN_LEVEL, Math.min(OSRS_MAX_LEVEL, Math.floor(level)));
}

export function clampOsrsXp(xp: number): number {
  if (!Number.isFinite(xp)) return 0;
  return Math.max(0, Math.min(OSRS_MAX_XP, Math.floor(xp)));
}

export function getOsrsXpForLevel(level: number): number {
  return OSRS_XP_TABLE[clampOsrsLevel(level)];
}

export function getOsrsLevelForXp(xp: number): number {
  const clamped = clampOsrsXp(xp);
  let resolved = 1;
  for (let level = 1; level <= OSRS_MAX_LEVEL; level++) {
    if (clamped >= OSRS_XP_TABLE[level]) {
      resolved = level;
    } else {
      break;
    }
  }
  return resolved;
}

export interface OsrsSkillXpPlanInput {
  currentXp: number;
  targetLevel: number;
  xpPerHour: number | null;
  xpPerAction: number | null;
}

export interface OsrsSkillXpPlanResult {
  currentXp: number;
  currentLevel: number;
  targetLevel: number;
  targetXp: number;
  xpRemainingToTarget: number;
  nextLevel: number;
  xpToNextLevel: number;
  actionsNeededExact: number | null;
  actionsNeededCeil: number | null;
  hoursToTarget: number | null;
  progressToTargetPct: number;
  levelProgressPct: number;
}

export function calculateOsrsSkillPlan(input: OsrsSkillXpPlanInput): OsrsSkillXpPlanResult {
  const currentXp = clampOsrsXp(input.currentXp);
  const currentLevel = getOsrsLevelForXp(currentXp);
  const targetLevel = clampOsrsLevel(input.targetLevel);
  const targetXp = getOsrsXpForLevel(targetLevel);

  const xpRemainingToTarget = Math.max(0, targetXp - currentXp);
  const nextLevel = currentLevel >= OSRS_MAX_LEVEL ? OSRS_MAX_LEVEL : currentLevel + 1;
  const nextLevelXp = getOsrsXpForLevel(nextLevel);
  const xpToNextLevel = currentLevel >= OSRS_MAX_LEVEL ? 0 : Math.max(0, nextLevelXp - currentXp);

  const validXpPerAction =
    input.xpPerAction !== null && Number.isFinite(input.xpPerAction) && input.xpPerAction > 0
      ? input.xpPerAction
      : null;
  const validXpPerHour =
    input.xpPerHour !== null && Number.isFinite(input.xpPerHour) && input.xpPerHour > 0
      ? input.xpPerHour
      : null;

  const actionsNeededExact =
    validXpPerAction !== null ? xpRemainingToTarget / validXpPerAction : null;
  const actionsNeededCeil =
    actionsNeededExact !== null
      ? xpRemainingToTarget === 0
        ? 0
        : Math.ceil(actionsNeededExact)
      : null;
  const hoursToTarget =
    validXpPerHour !== null ? xpRemainingToTarget / validXpPerHour : null;

  const progressToTargetPct =
    targetXp === 0
      ? 100
      : Math.min(100, Math.max(0, (currentXp / targetXp) * 100));

  const currentLevelBaseXp = getOsrsXpForLevel(currentLevel);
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
    xpRemainingToTarget,
    nextLevel,
    xpToNextLevel,
    actionsNeededExact,
    actionsNeededCeil,
    hoursToTarget,
    progressToTargetPct,
    levelProgressPct
  };
}
