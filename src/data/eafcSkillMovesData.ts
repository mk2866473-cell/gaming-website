/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// §7 — SKILL MOVES CORE LIST (EA FC 27)
// Verified list: 34 core moves — verified Dec 2026
// Inputs stored once in neutral form:
// RS = right stick, LS = left stick, L1/L2/R1/R3 (L1=LB, L2=LT, R1=RB, R3=right-stick click)
// ============================================================================

export type SkillMoveStarRating = 1 | 2 | 3 | 4 | 5;
export type SkillMovePlatform = 'playstation' | 'xbox';

export interface SkillMoveEntry {
  id: string;
  name: string;
  stars: SkillMoveStarRating;
  neutralInput: string;
}

export const SKILL_MOVES_LABEL = '34 core moves — verified Dec 2026';

export const SKILL_MOVES_PLATFORM_MAP = [
  { neutral: 'L1', playstation: 'L1', xbox: 'LB', meaning: 'Left bumper modifier' },
  { neutral: 'L2', playstation: 'L2', xbox: 'LT', meaning: 'Left trigger modifier' },
  { neutral: 'R1', playstation: 'R1', xbox: 'RB', meaning: 'Right bumper modifier' },
  { neutral: 'R3', playstation: 'R3', xbox: 'right-stick click', meaning: 'Press right stick in' },
  { neutral: 'RS', playstation: 'RS', xbox: 'RS', meaning: 'Right stick' },
  { neutral: 'LS', playstation: 'LS', xbox: 'LS', meaning: 'Left stick' },
] as const;

export const FAKE_SHOT_DEFINITION =
  'Fake Shot: shoot or cross, then cancel with the pass button.';

export const EAFC_SKILL_MOVES: SkillMoveEntry[] = [
  // 1 star (6)
  {
    id: 'directional-nutmeg',
    name: 'Directional Nutmeg',
    stars: 1,
    neutralInput: 'Hold L1+R1, move RS any direction',
  },
  {
    id: 'ball-juggle-standing',
    name: 'Ball Juggle (standing)',
    stars: 1,
    neutralInput: 'Hold L2 + tap R1',
  },
  {
    id: 'open-up-fake-shot',
    name: 'Open Up Fake Shot',
    stars: 1,
    neutralInput: 'Hold L1 + Fake Shot, LS diagonally forward',
  },
  {
    id: 'flick-up-for-volley',
    name: 'Flick Up for Volley',
    stars: 1,
    neutralInput: 'Press R3',
  },
  {
    id: 'first-time-feint-turn',
    name: 'First Time Feint Turn',
    stars: 1,
    neutralInput: 'Hold L1+R1, flick LS back as the ball arrives',
  },
  {
    id: 'giant-fake-shot',
    name: 'Giant Fake Shot',
    stars: 1,
    neutralInput: 'Hold L2 + Fake Shot, standing',
  },

  // 2 star (10)
  {
    id: 'body-feint',
    name: 'Body Feint',
    stars: 2,
    neutralInput: 'Flick RS left or right',
  },
  {
    id: 'stepover',
    name: 'Stepover',
    stars: 2,
    neutralInput: 'Rotate RS from forward to the side',
  },
  {
    id: 'reverse-stepover',
    name: 'Reverse Stepover',
    stars: 2,
    neutralInput: 'Rotate RS from the side to forward',
  },
  {
    id: 'ball-roll',
    name: 'Ball Roll',
    stars: 2,
    neutralInput: 'Hold RS left or right',
  },
  {
    id: 'quick-ball-rolls',
    name: 'Quick Ball Rolls',
    stars: 2,
    neutralInput: 'Hold RS back',
  },
  {
    id: 'feint-forward-and-turn',
    name: 'Feint Forward and Turn',
    stars: 2,
    neutralInput: 'Flick RS back twice',
  },
  {
    id: 'drag-back',
    name: 'Drag Back',
    stars: 2,
    neutralInput: 'Hold L1+R1, flick LS back',
  },
  {
    id: 'big-feint',
    name: 'Big Feint',
    stars: 2,
    neutralInput: 'Hold L2, flick RS left or right',
  },
  {
    id: 'stop-and-go',
    name: 'Stop and Go',
    stars: 2,
    neutralInput: 'Hold L2, flick RS back then forward',
  },
  {
    id: 'drag-to-drag',
    name: 'Drag to Drag',
    stars: 2,
    neutralInput: 'Hold L2 + Fake Shot, then flick RS back',
  },

  // 3 star (6)
  {
    id: 'heel-flick',
    name: 'Heel Flick',
    stars: 3,
    neutralInput: 'Flick RS forward, then back',
  },
  {
    id: 'roulette',
    name: 'Roulette',
    stars: 3,
    neutralInput: 'Rotate RS from back around to the side',
  },
  {
    id: 'fake-and-go',
    name: 'Fake and Go',
    stars: 3,
    neutralInput: 'Rotate RS 180° from one side to the other',
  },
  {
    id: 'heel-chop',
    name: 'Heel Chop',
    stars: 3,
    neutralInput: 'Hold L2 + Fake Shot, LS left or right, while running',
  },
  {
    id: 'foot-to-foot',
    name: 'Foot to Foot',
    stars: 3,
    neutralInput: 'Hold L2 + Fake Shot, LS forward',
  },
  {
    id: 'explosive-stepover',
    name: 'Explosive Stepover',
    stars: 3,
    neutralInput: 'Hold L1, rotate RS from forward to the side',
  },

  // 4 star (5)
  {
    id: 'ball-hop-standing',
    name: 'Ball Hop (standing)',
    stars: 4,
    neutralInput: 'Hold L1, press R3',
  },
  {
    id: 'ball-roll-drag',
    name: 'Ball Roll Drag',
    stars: 4,
    neutralInput: 'Hold L1, flick RS forward then to the side',
  },
  {
    id: 'drag-back-turn',
    name: 'Drag Back Turn',
    stars: 4,
    neutralInput: 'Hold L2, hold RS back',
  },
  {
    id: 'flair-nutmeg',
    name: 'Flair Nutmeg',
    stars: 4,
    neutralInput: 'Hold L1+R1, flick RS in any direction',
  },
  {
    id: 'turn-and-spin',
    name: 'Turn and Spin',
    stars: 4,
    neutralInput: 'Flick RS forward, then left or right',
  },

  // 5 star (7)
  {
    id: 'elastico',
    name: 'Elastico',
    stars: 5,
    neutralInput: 'Rotate RS half-circle from right through back to left',
  },
  {
    id: 'reverse-elastico',
    name: 'Reverse Elastico',
    stars: 5,
    neutralInput: 'Rotate RS half-circle from left through back to right',
  },
  {
    id: 'in-air-elastico',
    name: 'In-Air Elastico',
    stars: 5,
    neutralInput: 'Hold L2, flick RS right then left',
  },
  {
    id: 'reverse-in-air-elastico',
    name: 'Reverse In-Air Elastico',
    stars: 5,
    neutralInput: 'Hold L2, flick RS left then right',
  },
  {
    id: 'chest-flick',
    name: 'Chest Flick',
    stars: 5,
    neutralInput: 'Hold L2, press R3 twice',
  },
  {
    id: 'elastico-variation',
    name: 'Elastico Variation',
    stars: 5,
    neutralInput: 'Hold L2, rotate RS from right through back to left',
  },
  {
    id: 'first-time-spin',
    name: 'First Time Spin',
    stars: 5,
    neutralInput: 'Hold L1+R1 as the ball arrives',
  },
];

/**
 * Render a neutral control input for PlayStation or Xbox using verified mapping:
 * L1 = LB, L2 = LT, R1 = RB, R3 = right-stick click.
 */
export function renderSkillMoveInput(
  neutralInput: string,
  platform: SkillMovePlatform
): string {
  if (platform === 'playstation') {
    return neutralInput;
  }

  return neutralInput
    .replace(/\bL1\b/g, 'LB')
    .replace(/\bL2\b/g, 'LT')
    .replace(/\bR1\b/g, 'RB')
    .replace(/\bR3\b/g, 'right-stick click');
}

/**
 * Filter moves unlocked at the given player skill star rating (<= maxStars)
 * and optionally matching a move-name search query.
 */
export function getUnlockedSkillMoves(
  maxStars: SkillMoveStarRating,
  searchQuery = ''
): SkillMoveEntry[] {
  const q = searchQuery.trim().toLowerCase();
  return EAFC_SKILL_MOVES.filter((move) => {
    if (move.stars > maxStars) return false;
    if (q && !move.name.toLowerCase().includes(q)) return false;
    return true;
  });
}

export function getSkillMoveTierCounts(): Record<SkillMoveStarRating, number> {
  const counts: Record<SkillMoveStarRating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const move of EAFC_SKILL_MOVES) {
    counts[move.stars] += 1;
  }
  return counts;
}
