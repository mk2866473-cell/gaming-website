/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// TOOL A — RANDOM SQUAD BUILDER (§8 FORMATIONS & SPINE THRESHOLDS)
// Verified formations (10), each with exact 11 positions.
// Zero real player names/ratings. No formation called "best" or "meta".
// Calculates no chemistry directly; links users to Chemistry Calculator.
// ============================================================================

export interface EafcFormationDefinition {
  id: string;
  name: string;
  positions: string[]; // Always 11 positions
}

export const EAFC_FORMATIONS: EafcFormationDefinition[] = [
  {
    id: '4-2-1-3',
    name: '4-2-1-3',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'LCDM', 'RCDM', 'CAM', 'LW', 'ST', 'RW'],
  },
  {
    id: '4-3-1-2',
    name: '4-3-1-2',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'LCM', 'CM', 'RCM', 'CAM', 'Left ST', 'Right ST'],
  },
  {
    id: '4-4-1-1',
    name: '4-4-1-1',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'LM', 'LCM', 'RCM', 'RM', 'CF', 'ST'],
  },
  {
    id: '4-1-2-1-2-narrow',
    name: '4-1-2-1-2 Narrow',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'CDM', 'LCM', 'RCM', 'CAM', 'Left ST', 'Right ST'],
  },
  {
    id: '4-2-3-1-wide',
    name: '4-2-3-1 Wide',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'LCDM', 'RCDM', 'LM', 'CAM', 'RM', 'ST'],
  },
  {
    id: '4-3-3-holding',
    name: '4-3-3 Holding',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'CDM', 'LCM', 'RCM', 'LW', 'ST', 'RW'],
  },
  {
    id: '4-4-2-flat',
    name: '4-4-2 Flat',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'LM', 'LCM', 'RCM', 'RM', 'Left ST', 'Right ST'],
  },
  {
    id: '4-3-2-1',
    name: '4-3-2-1',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'LCM', 'CM', 'RCM', 'Left CAM', 'Right CAM', 'ST'],
  },
  {
    id: '4-2-2-2',
    name: '4-2-2-2',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'LCDM', 'RCDM', 'Left CAM', 'Right CAM', 'Left ST', 'Right ST'],
  },
  {
    id: '4-3-3-4',
    name: '4-3-3 (4)',
    positions: ['GK', 'LB', 'LCB', 'RCB', 'RB', 'LCM', 'RCM', 'CAM', 'LW', 'ST', 'RW'],
  },
];

export type SpineTierPoints = 1 | 2 | 3;

export const LEAGUE_SPINE_THRESHOLDS: Record<SpineTierPoints, number> = {
  1: 3,
  2: 5,
  3: 8,
};

export const NATION_SPINE_THRESHOLDS: Record<SpineTierPoints, number> = {
  1: 2,
  2: 5,
  3: 8,
};

export function formatSpineBriefLabel(
  kind: 'league' | 'nation',
  points: SpineTierPoints
): string {
  if (kind === 'league') {
    const players = LEAGUE_SPINE_THRESHOLDS[points];
    return `League spine +${points} (${players} players)`;
  }
  const players = NATION_SPINE_THRESHOLDS[points];
  return `Nation spine +${points} (${players} players)`;
}

export type LinkBriefType =
  | 'spine-league'
  | 'spine-nation'
  | 'same-club-pair'
  | 'free-pick'
  | 'icon-hero-wildcard';

export type SquadRollMode = 'mixed' | 'spine-league' | 'spine-nation';

export interface SquadSlotAssignment {
  slotIndex: number;
  position: string;
  briefType: LinkBriefType;
  briefTitle: string;
  briefDetail: string;
  pairedPosition?: string;
}

export interface SquadRollConfig {
  rollMode: SquadRollMode;
  leagueSpinePoints: SpineTierPoints;
  nationSpinePoints: SpineTierPoints;
}

const MIXED_BRIEF_TYPES: LinkBriefType[] = [
  'spine-league',
  'spine-nation',
  'same-club-pair',
  'free-pick',
  'icon-hero-wildcard',
];

function pickRandom<T>(arr: T[], rng: () => number = Math.random): T {
  const idx = Math.floor(rng() * arr.length) % arr.length;
  return arr[idx];
}

export function pickOtherSlotPosition(
  positions: string[],
  currentIndex: number,
  rng: () => number = Math.random
): string {
  const candidates = positions.filter((_, idx) => idx !== currentIndex);
  return pickRandom(candidates, rng);
}

export function buildBriefForType(
  briefType: LinkBriefType,
  positions: string[],
  slotIndex: number,
  config: SquadRollConfig,
  rng: () => number = Math.random
): SquadSlotAssignment {
  const position = positions[slotIndex];

  if (briefType === 'spine-league') {
    const label = formatSpineBriefLabel('league', config.leagueSpinePoints);
    const needed = LEAGUE_SPINE_THRESHOLDS[config.leagueSpinePoints];
    return {
      slotIndex,
      position,
      briefType,
      briefTitle: `Spine League (+${config.leagueSpinePoints})`,
      briefDetail: `${label} — counts toward the ${needed}-player league spine target.`,
    };
  }

  if (briefType === 'spine-nation') {
    const label = formatSpineBriefLabel('nation', config.nationSpinePoints);
    const needed = NATION_SPINE_THRESHOLDS[config.nationSpinePoints];
    return {
      slotIndex,
      position,
      briefType,
      briefTitle: `Spine Nation (+${config.nationSpinePoints})`,
      briefDetail: `${label} — counts toward the ${needed}-player nation spine target.`,
    };
  }

  if (briefType === 'same-club-pair') {
    const partner = pickOtherSlotPosition(positions, slotIndex, rng);
    return {
      slotIndex,
      position,
      briefType,
      briefTitle: 'Same Club Pair',
      briefDetail: `Must share a club with the ${partner} slot.`,
      pairedPosition: partner,
    };
  }

  if (briefType === 'icon-hero-wildcard') {
    return {
      slotIndex,
      position,
      briefType,
      briefTitle: 'ICON-or-Hero Wildcard',
      briefDetail: 'Use an ICON or Hero card in position (full 3 chem + extra links).',
    };
  }

  return {
    slotIndex,
    position,
    briefType: 'free-pick',
    briefTitle: 'Free Pick',
    briefDetail: 'Any league, nation, or club to fill this slot.',
  };
}

export function rollSquadBriefs(
  formation: EafcFormationDefinition,
  config: SquadRollConfig,
  rng: () => number = Math.random
): SquadSlotAssignment[] {
  const positions = formation.positions;

  if (config.rollMode === 'spine-league' || config.rollMode === 'spine-nation') {
    const isLeague = config.rollMode === 'spine-league';
    const targetCount = isLeague
      ? LEAGUE_SPINE_THRESHOLDS[config.leagueSpinePoints]
      : NATION_SPINE_THRESHOLDS[config.nationSpinePoints];

    // Pick `targetCount` random slot indices to carry the spine brief; remaining slots get secondary briefs
    const indices = positions.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const spineSet = new Set(indices.slice(0, Math.min(positions.length, targetCount)));
    const secondaryPool: LinkBriefType[] = [
      'same-club-pair',
      'free-pick',
      'icon-hero-wildcard',
    ];

    return positions.map((_, idx) => {
      const type: LinkBriefType = spineSet.has(idx)
        ? isLeague
          ? 'spine-league'
          : 'spine-nation'
        : pickRandom(secondaryPool, rng);
      return buildBriefForType(type, positions, idx, config, rng);
    });
  }

  return positions.map((_, idx) => {
    const type = pickRandom(MIXED_BRIEF_TYPES, rng);
    return buildBriefForType(type, positions, idx, config, rng);
  });
}

export function rerollSingleSlotBrief(
  formation: EafcFormationDefinition,
  slotIndex: number,
  config: SquadRollConfig,
  rng: () => number = Math.random
): SquadSlotAssignment {
  const pool: LinkBriefType[] =
    config.rollMode === 'spine-league'
      ? ['spine-league', 'same-club-pair', 'free-pick', 'icon-hero-wildcard']
      : config.rollMode === 'spine-nation'
      ? ['spine-nation', 'same-club-pair', 'free-pick', 'icon-hero-wildcard']
      : MIXED_BRIEF_TYPES;
  const type = pickRandom(pool, rng);
  return buildBriefForType(type, formation.positions, slotIndex, config, rng);
}

// ============================================================================
// TOOL B — EVOLUTION TRACKER (USER-ENTERED EVOLUTIONS & OBJECTIVES ONLY)
// Zero real Evolution names, requirements, or stat caps.
// ============================================================================

export interface EvolutionObjectiveItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface TrackedEvolution {
  id: string;
  name: string;
  objectives: EvolutionObjectiveItem[];
}

export interface EvolutionProgress {
  completedCount: number;
  totalCount: number;
  percentComplete: number; // Integer 0..100
  isComplete: boolean;
}

export interface AllEvolutionsSummary {
  totalEvolutions: number;
  completedEvolutions: number;
  completedObjectives: number;
  totalObjectives: number;
  overallPercent: number; // Integer 0..100
}

export function computeEvolutionProgress(evo: TrackedEvolution): EvolutionProgress {
  const totalCount = evo.objectives.length;
  const completedCount = evo.objectives.filter((o) => o.completed).length;
  const percentComplete =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  return {
    completedCount,
    totalCount,
    percentComplete,
    isComplete: totalCount > 0 && completedCount === totalCount,
  };
}

export function computeOverallEvolutionSummary(
  evolutions: TrackedEvolution[]
): AllEvolutionsSummary {
  let completedObjectives = 0;
  let totalObjectives = 0;
  let completedEvolutions = 0;

  for (const evo of evolutions) {
    const p = computeEvolutionProgress(evo);
    completedObjectives += p.completedCount;
    totalObjectives += p.totalCount;
    if (p.isComplete) completedEvolutions += 1;
  }

  const overallPercent =
    totalObjectives > 0
      ? Math.round((completedObjectives / totalObjectives) * 100)
      : 0;

  return {
    totalEvolutions: evolutions.length,
    completedEvolutions,
    completedObjectives,
    totalObjectives,
    overallPercent,
  };
}
