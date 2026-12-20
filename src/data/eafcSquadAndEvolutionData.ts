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
  pairedSlotIndex?: number;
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

export function buildReciprocalClubPairBrief(
  positions: string[],
  slotIndex: number,
  partnerIndex: number
): SquadSlotAssignment {
  const position = positions[slotIndex];
  const partner = positions[partnerIndex];
  return {
    slotIndex,
    position,
    briefType: 'same-club-pair',
    briefTitle: 'Same Club Pair',
    briefDetail: `Must share a club with the ${partner} slot (Slot ${partnerIndex + 1} · reciprocal pair).`,
    pairedPosition: partner,
    pairedSlotIndex: partnerIndex,
  };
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
    const candidates = positions
      .map((_, idx) => idx)
      .filter((idx) => idx !== slotIndex);
    const partnerIndex = pickRandom(candidates, rng);
    return buildReciprocalClubPairBrief(positions, slotIndex, partnerIndex);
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

function shuffleIndices(indices: number[], rng: () => number): number[] {
  const arr = [...indices];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function resolveReciprocalClubPairs(
  slots: SquadSlotAssignment[],
  positions: string[],
  config: SquadRollConfig,
  protectedSpineIndices: Set<number>,
  rng: () => number
): SquadSlotAssignment[] {
  const next = [...slots];
  const pairCandidates = shuffleIndices(
    next
      .filter((s) => s.briefType === 'same-club-pair' && !protectedSpineIndices.has(s.slotIndex))
      .map((s) => s.slotIndex),
    rng
  );

  // Clear all initial tentative same-club-pair flags first so we pair strictly 2-by-2
  for (const idx of pairCandidates) {
    next[idx] = buildBriefForType(
      pickRandom(['free-pick', 'icon-hero-wildcard'], rng),
      positions,
      idx,
      config,
      rng
    );
  }

  for (let i = 0; i + 1 < pairCandidates.length; i += 2) {
    const a = pairCandidates[i];
    const b = pairCandidates[i + 1];
    next[a] = buildReciprocalClubPairBrief(positions, a, b);
    next[b] = buildReciprocalClubPairBrief(positions, b, a);
  }

  return next;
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
    const indices = shuffleIndices(
      positions.map((_, i) => i),
      rng
    );
    const spineSet = new Set(indices.slice(0, Math.min(positions.length, targetCount)));
    const secondaryPool: LinkBriefType[] = [
      'same-club-pair',
      'free-pick',
      'icon-hero-wildcard',
    ];

    const rawSlots = positions.map((_, idx) => {
      const type: LinkBriefType = spineSet.has(idx)
        ? isLeague
          ? 'spine-league'
          : 'spine-nation'
        : pickRandom(secondaryPool, rng);
      return buildBriefForType(type, positions, idx, config, rng);
    });

    return resolveReciprocalClubPairs(rawSlots, positions, config, spineSet, rng);
  }

  const rawSlots = positions.map((_, idx) => {
    const type = pickRandom(MIXED_BRIEF_TYPES, rng);
    return buildBriefForType(type, positions, idx, config, rng);
  });

  return resolveReciprocalClubPairs(rawSlots, positions, config, new Set(), rng);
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

/**
 * Spine-preserving + reciprocal-pair-aware single slot re-roll:
 * - In Spine League/Nation modes, preserves the exact guaranteed spine player count
 *   (swapping spine onto an eligible non-spine slot if a spine slot is re-rolled).
 * - Breaks any existing same-club-pair cleanly (freeing the old partner to Free Pick).
 * - When a slot rolls Same Club Pair, pairs it reciprocally with an eligible partner slot.
 */
export function rerollSquadSlot(
  currentSlots: SquadSlotAssignment[],
  formation: EafcFormationDefinition,
  slotIndex: number,
  config: SquadRollConfig,
  rng: () => number = Math.random
): SquadSlotAssignment[] {
  const positions = formation.positions;
  const next = [...currentSlots];
  const current = next[slotIndex];
  if (!current) return next;

  const activeSpineType: LinkBriefType | null =
    config.rollMode === 'spine-league'
      ? 'spine-league'
      : config.rollMode === 'spine-nation'
      ? 'spine-nation'
      : null;

  const clearOldPartner = (idx: number) => {
    const slot = next[idx];
    if (slot?.briefType === 'same-club-pair' && slot.pairedSlotIndex !== undefined) {
      const partnerIdx = slot.pairedSlotIndex;
      if (partnerIdx !== idx && next[partnerIdx]?.briefType === 'same-club-pair') {
        next[partnerIdx] = buildBriefForType('free-pick', positions, partnerIdx, config, rng);
      }
    }
  };

  // Clear any reciprocal link held by the re-rolled slot before choosing its new brief
  clearOldPartner(slotIndex);

  // If re-rolling a spine slot in spine mode, move the spine assignment to a non-spine slot first
  if (activeSpineType && current.briefType === activeSpineType) {
    const nonSpineIndices = next
      .filter((s) => s.slotIndex !== slotIndex && s.briefType !== activeSpineType)
      .map((s) => s.slotIndex);

    if (nonSpineIndices.length > 0) {
      const newSpineIdx = pickRandom(nonSpineIndices, rng);
      clearOldPartner(newSpineIdx);
      next[newSpineIdx] = buildBriefForType(activeSpineType, positions, newSpineIdx, config, rng);
    }
  }

  // Determine eligible partner slots for Same Club Pair (never overwrite active spine slots in spine mode)
  const isSlotProtectedSpine = (idx: number) =>
    activeSpineType !== null && next[idx]?.briefType === activeSpineType;

  const unpairedPartners = next
    .filter(
      (s) =>
        s.slotIndex !== slotIndex &&
        !isSlotProtectedSpine(s.slotIndex) &&
        s.briefType !== 'same-club-pair'
    )
    .map((s) => s.slotIndex);

  const fallbackPartners = next
    .filter((s) => s.slotIndex !== slotIndex && !isSlotProtectedSpine(s.slotIndex))
    .map((s) => s.slotIndex);

  const eligiblePartners = unpairedPartners.length > 0 ? unpairedPartners : fallbackPartners;

  const candidateTypes: LinkBriefType[] =
    activeSpineType !== null
      ? eligiblePartners.length > 0
        ? ['same-club-pair', 'free-pick', 'icon-hero-wildcard']
        : ['free-pick', 'icon-hero-wildcard']
      : eligiblePartners.length > 0
      ? MIXED_BRIEF_TYPES
      : ['spine-league', 'spine-nation', 'free-pick', 'icon-hero-wildcard'];

  const nonSamePool = candidateTypes.filter((t) => t !== current.briefType);
  const chosenPool = nonSamePool.length > 0 ? nonSamePool : candidateTypes;
  const chosenType = pickRandom(chosenPool, rng);

  if (chosenType === 'same-club-pair' && eligiblePartners.length > 0) {
    const partnerIdx = pickRandom(eligiblePartners, rng);
    clearOldPartner(partnerIdx);
    next[slotIndex] = buildReciprocalClubPairBrief(positions, slotIndex, partnerIdx);
    next[partnerIdx] = buildReciprocalClubPairBrief(positions, partnerIdx, slotIndex);
    return next;
  }

  next[slotIndex] = buildBriefForType(chosenType, positions, slotIndex, config, rng);
  return next;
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

export interface ParsedSavedEvolutionsResult {
  evolutions: TrackedEvolution[];
  wasCorrupted: boolean;
  droppedCount: number;
}

export function validateSavedEvolutions(
  raw: unknown,
  fallback: TrackedEvolution[]
): ParsedSavedEvolutionsResult {
  if (!Array.isArray(raw)) {
    return { evolutions: fallback, wasCorrupted: true, droppedCount: 1 };
  }

  const validEvolutions: TrackedEvolution[] = [];
  const seenEvoIds = new Set<string>();
  let droppedCount = 0;

  for (const item of raw) {
    if (
      typeof item !== 'object' ||
      item === null ||
      Array.isArray(item) ||
      typeof (item as Record<string, unknown>).id !== 'string' ||
      typeof (item as Record<string, unknown>).name !== 'string' ||
      !Array.isArray((item as Record<string, unknown>).objectives)
    ) {
      droppedCount += 1;
      continue;
    }

    const record = item as Record<string, unknown>;
    const rawId = (record.id as string).trim();
    if (!rawId || seenEvoIds.has(rawId)) {
      droppedCount += 1;
      continue;
    }
    seenEvoIds.add(rawId);

    const safeName = (record.name as string).slice(0, 60) || 'Evolution';
    const rawObjectives = record.objectives as unknown[];
    const validObjectives: EvolutionObjectiveItem[] = [];
    const seenObjIds = new Set<string>();

    for (const obj of rawObjectives) {
      if (
        typeof obj !== 'object' ||
        obj === null ||
        Array.isArray(obj) ||
        typeof (obj as Record<string, unknown>).id !== 'string' ||
        typeof (obj as Record<string, unknown>).text !== 'string' ||
        typeof (obj as Record<string, unknown>).completed !== 'boolean'
      ) {
        droppedCount += 1;
        continue;
      }

      const objRec = obj as Record<string, unknown>;
      const objId = (objRec.id as string).trim();
      if (!objId || seenObjIds.has(objId)) {
        droppedCount += 1;
        continue;
      }
      seenObjIds.add(objId);

      validObjectives.push({
        id: objId,
        text: (objRec.text as string).slice(0, 120),
        completed: objRec.completed as boolean,
      });
    }

    validEvolutions.push({
      id: rawId,
      name: safeName,
      objectives: validObjectives,
    });
  }

  if (raw.length > 0 && validEvolutions.length === 0) {
    return { evolutions: fallback, wasCorrupted: true, droppedCount };
  }

  return {
    evolutions: validEvolutions,
    wasCorrupted: droppedCount > 0,
    droppedCount,
  };
}
