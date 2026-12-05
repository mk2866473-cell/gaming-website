/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Verified §9 Spike & Round Timings and §10 Ultimate Points Rules
// Single editable §10 configuration object labelled "patch 13.11 (Dec 2026)"

export const VALORANT_ULT_PATCH_LABEL = 'patch 13.11 (Dec 2026)';

// ---------------------------------------------------------------------------
// Shared Countdown Timer Engine (used by both Spike Timer & Ult Tracker)
// ---------------------------------------------------------------------------

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface SharedTimerState {
  durationMs: number;
  remainingMs: number;
  status: TimerStatus;
  lastTickAtMs: number | null;
}

export function createTimerState(durationMs: number): SharedTimerState {
  const safeDuration = Math.max(0, Math.round(durationMs));
  return {
    durationMs: safeDuration,
    remainingMs: safeDuration,
    status: 'idle',
    lastTickAtMs: null,
  };
}

export function startTimerState(
  state: SharedTimerState,
  nowMs: number
): SharedTimerState {
  if (state.status === 'running') return state;
  const startingRemaining =
    state.status === 'completed' || state.remainingMs <= 0
      ? state.durationMs
      : state.remainingMs;
  return {
    ...state,
    remainingMs: startingRemaining,
    status: startingRemaining <= 0 ? 'completed' : 'running',
    lastTickAtMs: nowMs,
  };
}

export function pauseTimerState(
  state: SharedTimerState,
  nowMs: number
): SharedTimerState {
  if (state.status !== 'running') return state;
  const stepped = stepTimerState(state, nowMs);
  if (stepped.status === 'completed') return stepped;
  return {
    ...stepped,
    status: 'paused',
    lastTickAtMs: null,
  };
}

export function resetTimerState(
  state: SharedTimerState,
  newDurationMs?: number
): SharedTimerState {
  const duration =
    typeof newDurationMs === 'number'
      ? Math.max(0, Math.round(newDurationMs))
      : state.durationMs;
  return {
    durationMs: duration,
    remainingMs: duration,
    status: 'idle',
    lastTickAtMs: null,
  };
}

export function stepTimerState(
  state: SharedTimerState,
  nowMs: number
): SharedTimerState {
  if (state.status !== 'running') return state;
  const anchor = state.lastTickAtMs ?? nowMs;
  const deltaMs = Math.max(0, nowMs - anchor);
  const nextRemaining = Math.max(0, state.remainingMs - deltaMs);
  if (nextRemaining <= 0) {
    return {
      ...state,
      remainingMs: 0,
      status: 'completed',
      lastTickAtMs: null,
    };
  }
  return {
    ...state,
    remainingMs: nextRemaining,
    lastTickAtMs: nowMs,
  };
}

export function seekTimerElapsedState(
  state: SharedTimerState,
  elapsedMs: number,
  nowMs: number
): SharedTimerState {
  const clampedElapsed = Math.max(0, Math.min(state.durationMs, elapsedMs));
  const nextRemaining = Math.max(0, state.durationMs - clampedElapsed);
  if (nextRemaining <= 0) {
    return {
      ...state,
      remainingMs: 0,
      status: 'completed',
      lastTickAtMs: null,
    };
  }
  return {
    ...state,
    remainingMs: nextRemaining,
    lastTickAtMs: state.status === 'running' ? nowMs : null,
  };
}

// ---------------------------------------------------------------------------
// §9 Spike & Round Timings
// ---------------------------------------------------------------------------

export const VALORANT_SPIKE_ROUND_TIMINGS = {
  plantTimeSeconds: 4,
  defuseTimeSeconds: 7,
  defuseCheckpointSeconds: 3.5,
  detonationSeconds: 45,
  roundTimerSeconds: 100,
  postRoundSeconds: 7,
  lastFullDefuseStartPostPlant: 38, // 45 - 7
  lastHalfDefuseStartPostPlant: 41.5, // 45 - 3.5
} as const;

export interface SpikeBeepPhase {
  stageIndex: 1 | 2 | 3 | 4;
  ratePerSecond: 1 | 2 | 4 | 7;
  label: '1/s' | '2/s' | '4/s' | '7/s';
  windowLabel: string;
  postPlantWindow: string;
  intervalMs: number;
  description: string;
}

export const SPIKE_BEEP_PHASES: SpikeBeepPhase[] = [
  {
    stageIndex: 1,
    ratePerSecond: 1,
    label: '1/s',
    windowLabel: '45.0s – 20.0s left',
    postPlantWindow: '0.0s – 25.0s post-plant',
    intervalMs: 1000,
    description: 'Early plant window — steady 1 beep per second.',
  },
  {
    stageIndex: 2,
    ratePerSecond: 2,
    label: '2/s',
    windowLabel: '20.0s – 10.0s left',
    postPlantWindow: '25.0s – 35.0s post-plant',
    intervalMs: 500,
    description: 'Mid window — doubles to 2 beeps per second.',
  },
  {
    stageIndex: 3,
    ratePerSecond: 4,
    label: '4/s',
    windowLabel: '10.0s – 5.0s left',
    postPlantWindow: '35.0s – 40.0s post-plant',
    intervalMs: 250,
    description: 'Full-defuse cutoff (7s needed ends at 38.0s post-plant / 7.0s left).',
  },
  {
    stageIndex: 4,
    ratePerSecond: 7,
    label: '7/s',
    windowLabel: '5.0s – 0.0s left',
    postPlantWindow: '40.0s – 45.0s post-plant',
    intervalMs: Math.round(1000 / 7),
    description: 'Final 5 seconds — rapid 7/s; half-defuse cutoff at 41.5s post-plant (3.5s left).',
  },
];

export function getSpikeBeepPhase(remainingSeconds: number): SpikeBeepPhase {
  const clamped = Math.max(0, Math.min(VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds, remainingSeconds));
  if (clamped > 20) return SPIKE_BEEP_PHASES[0];
  if (clamped > 10) return SPIKE_BEEP_PHASES[1];
  if (clamped > 5) return SPIKE_BEEP_PHASES[2];
  return SPIKE_BEEP_PHASES[3];
}

export interface DefuseWindowStatus {
  elapsedPostPlant: number;
  remainingToDetonation: number;
  bankedDefuseSeconds: number;
  remainingDefuseNeeded: number;
  lastSafeStartForRemaining: number;
  canStillDefuseWithCurrentBank: boolean;
  fullDefuseStillViable: boolean;
  halfDefuseStillViable: boolean;
  marginSeconds: number;
}

export function evaluateDefuseWindow(
  remainingToDetonationSeconds: number,
  bankedDefuseSeconds: number
): DefuseWindowStatus {
  const remaining = Math.max(
    0,
    Math.min(VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds, remainingToDetonationSeconds)
  );
  const elapsed = Math.max(
    0,
    VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds - remaining
  );
  const banked = bankedDefuseSeconds >= VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds
    ? VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds
    : 0;
  const remainingDefuseNeeded =
    VALORANT_SPIKE_ROUND_TIMINGS.defuseTimeSeconds - banked;
  const lastSafeStartForRemaining =
    VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds - remainingDefuseNeeded;
  const marginSeconds = remaining - remainingDefuseNeeded;

  return {
    elapsedPostPlant: Number(elapsed.toFixed(2)),
    remainingToDetonation: Number(remaining.toFixed(2)),
    bankedDefuseSeconds: banked,
    remainingDefuseNeeded: Number(remainingDefuseNeeded.toFixed(2)),
    lastSafeStartForRemaining: Number(lastSafeStartForRemaining.toFixed(2)),
    canStillDefuseWithCurrentBank: remaining >= remainingDefuseNeeded - 0.001,
    fullDefuseStillViable: remaining >= VALORANT_SPIKE_ROUND_TIMINGS.defuseTimeSeconds - 0.001,
    halfDefuseStillViable: remaining >= VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds - 0.001,
    marginSeconds: Number(marginSeconds.toFixed(2)),
  };
}

// ---------------------------------------------------------------------------
// §10 Ultimate Points (patch 13.11) — Single Editable Config Object
// ---------------------------------------------------------------------------

export type UltAgentRole = 'Duelist' | 'Initiator' | 'Controller' | 'Sentinel';
export type UltPointCostTier = 7 | 8 | 9;

export interface ValorantUltAgentEntry {
  id: string;
  name: string;
  role: UltAgentRole;
  ultCost: UltPointCostTier;
  ultimateName: string;
  patchNote?: string;
}

export interface ValorantUltPatchConfig {
  patchLabel: string;
  orbNote: string;
  pointSources: {
    id: UltPointSourceId;
    label: string;
    points: number;
    note: string;
  }[];
  agents: ValorantUltAgentEntry[];
}

export type UltPointSourceId =
  | 'kill'
  | 'death'
  | 'orb'
  | 'plant'
  | 'defuse'
  | 'clove_ndy';

export const VALORANT_PATCH_13_11_ULTIMATE_COSTS: ValorantUltPatchConfig = {
  patchLabel: VALORANT_ULT_PATCH_LABEL,
  orbNote: 'Most maps have 2 ult orbs at fixed spots, resetting each round.',
  pointSources: [
    { id: 'kill', label: 'Kill', points: 1, note: '+1 per elimination' },
    { id: 'death', label: 'Death', points: 1, note: '+1 when eliminated' },
    { id: 'orb', label: 'Ult Orb', points: 1, note: '+1 per fixed map orb pickup (usually 2/map, reset per round)' },
    { id: 'plant', label: 'Planted Spike', points: 1, note: '+1 to the planter only' },
    {
      id: 'defuse',
      label: 'Defused Spike',
      points: 1,
      note: '+1 to the defuser only (a completed half-defuse also grants the point)',
    },
    {
      id: 'clove_ndy',
      label: 'Killed Clove (Not Dead Yet)',
      points: 1,
      note: '+1 for killing a Clove who has used Not Dead Yet (patch 13.09)',
    },
  ],
  agents: [
    // 7 points (10 agents)
    {
      id: 'phoenix',
      name: 'Phoenix',
      role: 'Duelist',
      ultCost: 7,
      ultimateName: 'Run It Back',
      patchNote: '6 → 7 in patch 13.02',
    },
    {
      id: 'reyna',
      name: 'Reyna',
      role: 'Duelist',
      ultCost: 7,
      ultimateName: 'Empress',
      patchNote: '6 → 7 in patch 12.02',
    },
    { id: 'iso', name: 'Iso', role: 'Duelist', ultCost: 7, ultimateName: 'Kill Contract' },
    { id: 'omen', name: 'Omen', role: 'Controller', ultCost: 7, ultimateName: 'From the Shadows' },
    { id: 'astra', name: 'Astra', role: 'Controller', ultCost: 7, ultimateName: 'Cosmic Divide' },
    { id: 'harbor', name: 'Harbor', role: 'Controller', ultCost: 7, ultimateName: 'Reckoning' },
    { id: 'cypher', name: 'Cypher', role: 'Sentinel', ultCost: 7, ultimateName: 'Neural Theft' },
    {
      id: 'sage',
      name: 'Sage',
      role: 'Sentinel',
      ultCost: 7,
      ultimateName: 'Resurrection',
      patchNote: '8 → 7 (current patch 13.11)',
    },
    { id: 'deadlock', name: 'Deadlock', role: 'Sentinel', ultCost: 7, ultimateName: 'Annihilation' },
    { id: 'veto', name: 'Veto', role: 'Sentinel', ultCost: 7, ultimateName: 'Veto Ultimate' },

    // 8 points (17 agents)
    { id: 'jett', name: 'Jett', role: 'Duelist', ultCost: 8, ultimateName: 'Blade Storm' },
    { id: 'raze', name: 'Raze', role: 'Duelist', ultCost: 8, ultimateName: 'Showstopper' },
    { id: 'yoru', name: 'Yoru', role: 'Duelist', ultCost: 8, ultimateName: 'Dimensional Drift' },
    { id: 'neon', name: 'Neon', role: 'Duelist', ultCost: 8, ultimateName: 'Overdrive' },
    { id: 'waylay', name: 'Waylay', role: 'Duelist', ultCost: 8, ultimateName: 'Convergent Paths' },
    { id: 'hush', name: 'Hush', role: 'Duelist', ultCost: 8, ultimateName: 'Hush Ultimate' },
    { id: 'sova', name: 'Sova', role: 'Initiator', ultCost: 8, ultimateName: "Hunter's Fury" },
    { id: 'breach', name: 'Breach', role: 'Initiator', ultCost: 8, ultimateName: 'Rolling Thunder' },
    { id: 'skye', name: 'Skye', role: 'Initiator', ultCost: 8, ultimateName: 'Seekers' },
    { id: 'kayo', name: 'KAY/O', role: 'Initiator', ultCost: 8, ultimateName: 'NULL/cmd' },
    { id: 'fade', name: 'Fade', role: 'Initiator', ultCost: 8, ultimateName: 'Nightfall' },
    { id: 'gekko', name: 'Gekko', role: 'Initiator', ultCost: 8, ultimateName: 'Thrash' },
    { id: 'brimstone', name: 'Brimstone', role: 'Controller', ultCost: 8, ultimateName: 'Orbital Strike' },
    { id: 'clove', name: 'Clove', role: 'Controller', ultCost: 8, ultimateName: 'Not Dead Yet' },
    { id: 'miks', name: 'Miks', role: 'Controller', ultCost: 8, ultimateName: 'Miks Ultimate' },
    { id: 'chamber', name: 'Chamber', role: 'Sentinel', ultCost: 8, ultimateName: 'Tour De Force' },
    { id: 'vyse', name: 'Vyse', role: 'Sentinel', ultCost: 8, ultimateName: 'Steel Garden' },

    // 9 points (3 agents)
    { id: 'tejo', name: 'Tejo', role: 'Initiator', ultCost: 9, ultimateName: 'Armageddon' },
    { id: 'viper', name: 'Viper', role: 'Controller', ultCost: 9, ultimateName: "Viper's Pit" },
    { id: 'killjoy', name: 'Killjoy', role: 'Sentinel', ultCost: 9, ultimateName: 'Lockdown' },
  ],
};

export function getUltAgentById(agentId: string): ValorantUltAgentEntry {
  return (
    VALORANT_PATCH_13_11_ULTIMATE_COSTS.agents.find((a) => a.id === agentId) ??
    VALORANT_PATCH_13_11_ULTIMATE_COSTS.agents[0]
  );
}

export interface UltTrackerSummary {
  agent: ValorantUltAgentEntry;
  pointsEarned: number;
  pointsRemaining: number;
  isReady: boolean;
  progressPercent: number;
  estimatedRoundsToUlt: number | null;
}

export function computeUltTrackerSummary(
  agent: ValorantUltAgentEntry,
  rawPointsEarned: number,
  avgPointsPerRound: number
): UltTrackerSummary {
  const clampedPoints = Math.max(0, Math.min(agent.ultCost, Math.floor(rawPointsEarned)));
  const pointsRemaining = Math.max(0, agent.ultCost - clampedPoints);
  const isReady = pointsRemaining === 0;
  const progressPercent = Math.round((clampedPoints / agent.ultCost) * 100);
  const estimatedRoundsToUlt = isReady
    ? 0
    : avgPointsPerRound > 0
      ? Math.ceil(pointsRemaining / avgPointsPerRound)
      : null;

  return {
    agent,
    pointsEarned: clampedPoints,
    pointsRemaining,
    isReady,
    progressPercent,
    estimatedRoundsToUlt,
  };
}
