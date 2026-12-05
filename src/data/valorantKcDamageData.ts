/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ---------------------------------------------------------------------------
// §13 Kingdom Credits & Agent Unlock Rules (Riot Support KC FAQ)
// ---------------------------------------------------------------------------

export const VALORANT_KC_CONSTANTS = {
  maxCap: 10000,
  kcPerCheckpoint: 150,
  maxDailyCheckpoints: 4, // 600 KC/day max
  stepsPerCheckpoint: 4, // 16 steps/day max
  maxDailyCheckpointSteps: 16,
  stepsPerRoundWon: 1,
  stepsPerFlatMatch: 2, // Spike Rush / TDM / Escalation (Deathmatch earns 0 steps)
  roundWonKc: 4,
  roundPlayedKc: 2,
  flatModeKc: {
    spike_rush: 20,
    tdm: 20,
    deathmatch: 15,
    escalation: 15,
  },
  agentUnlockCostKc: 8000,
  agentUnlockCostVp: 1000,
  basicTrainingFreeAgentTokens: 2,
  agentGearTier5CostKc: 2000,
  newAgentLaunchWindowDays: 28,
  newAgentRecruitmentXp: 200000,
} as const;

export type KcMatchMode =
  | 'round_based'
  | 'spike_rush'
  | 'tdm'
  | 'deathmatch'
  | 'escalation';

export type KcTargetPreset = 'agent' | 'gear_tier_5' | 'custom';

export interface KcMatchModeMeta {
  id: KcMatchMode;
  label: string;
  kcNote: string;
  checkpointProgressNote: string;
}

export const VALORANT_KC_MATCH_MODES: ReadonlyArray<KcMatchModeMeta> = [
  {
    id: 'round_based',
    label: 'Round-Based (Unrated / Comp / Swiftplay)',
    kcNote: '4 KC per round won + 2 KC per round played',
    checkpointProgressNote: '1 step per round won',
  },
  {
    id: 'spike_rush',
    label: 'Spike Rush',
    kcNote: '20 KC flat per match',
    checkpointProgressNote: '2 steps per match',
  },
  {
    id: 'tdm',
    label: 'Team Deathmatch (TDM)',
    kcNote: '20 KC flat per match',
    checkpointProgressNote: '2 steps per match',
  },
  {
    id: 'deathmatch',
    label: 'Deathmatch',
    kcNote: '15 KC flat per match',
    checkpointProgressNote: '0 steps (no checkpoint progress)',
  },
  {
    id: 'escalation',
    label: 'Escalation',
    kcNote: '15 KC flat per match',
    checkpointProgressNote: '2 steps per match',
  },
];

export interface KcPlanInput {
  currentKcBalance: number; // 0..10000
  targetPreset: KcTargetPreset;
  customTargetKc: number;
  dailyCheckpoints: number; // 0..4
  matchesPerDay: number;
  matchMode: KcMatchMode;
  roundsPlayedPerMatch: number;
  roundsWonPerMatch: number;
}

export interface KcPlanResult {
  currentKcBalance: number;
  targetKc: number;
  kcRemaining: number;
  checkpointDailyKc: number;
  kcPerMatch: number;
  matchDailyKc: number;
  dailyKcTotal: number;
  daysNeeded: number | null;
  checkpointStepsPerMatch: number;
  dailyStepsEarned: number;
  // Cap warning checks
  hitsCapBeforeOrAtTarget: boolean;
  dayHittingCap: number | null;
  projectedBalanceAtTargetDay: number;
  wastedKcAtTargetOrDay1: number;
}

export function calculateMatchKc(
  mode: KcMatchMode,
  roundsPlayed: number,
  roundsWon: number
): number {
  if (mode === 'round_based') {
    const won = Math.max(0, Math.min(25, Math.floor(roundsWon || 0)));
    const played = Math.max(won, Math.min(50, Math.floor(roundsPlayed || 0)));
    return (
      won * VALORANT_KC_CONSTANTS.roundWonKc +
      played * VALORANT_KC_CONSTANTS.roundPlayedKc
    );
  }
  return VALORANT_KC_CONSTANTS.flatModeKc[mode];
}

export function calculateKingdomCreditsPlan(input: KcPlanInput): KcPlanResult {
  const currentKc = Math.max(
    0,
    Math.min(VALORANT_KC_CONSTANTS.maxCap, Math.floor(input.currentKcBalance || 0))
  );
  const targetKc =
    input.targetPreset === 'agent'
      ? VALORANT_KC_CONSTANTS.agentUnlockCostKc
      : input.targetPreset === 'gear_tier_5'
        ? VALORANT_KC_CONSTANTS.agentGearTier5CostKc
        : Math.max(1, Math.min(VALORANT_KC_CONSTANTS.maxCap, Math.floor(input.customTargetKc || 1)));

  const kcRemaining = Math.max(0, targetKc - currentKc);
  const checkpoints = Math.max(
    0,
    Math.min(VALORANT_KC_CONSTANTS.maxDailyCheckpoints, Math.floor(input.dailyCheckpoints || 0))
  );
  const checkpointDailyKc = checkpoints * VALORANT_KC_CONSTANTS.kcPerCheckpoint;

  const matchesPerDay = Math.max(0, Number(input.matchesPerDay) || 0);
  const kcPerMatch = calculateMatchKc(
    input.matchMode,
    input.roundsPlayedPerMatch,
    input.roundsWonPerMatch
  );
  const matchDailyKc = matchesPerDay * kcPerMatch;
  const dailyKcTotal = checkpointDailyKc + matchDailyKc;

  const daysNeeded =
    kcRemaining === 0
      ? 0
      : dailyKcTotal > 0
        ? Math.ceil(kcRemaining / dailyKcTotal)
        : null;

  const checkpointStepsPerMatch =
    input.matchMode === 'round_based'
      ? Math.max(0, Math.floor(input.roundsWonPerMatch || 0))
      : input.matchMode === 'deathmatch'
        ? 0
        : VALORANT_KC_CONSTANTS.stepsPerFlatMatch;

  const dailyStepsEarned = Math.round(matchesPerDay * checkpointStepsPerMatch);

  // Cap check:
  // If balance + projected earnings passes 10,000 before/on target date (or on day 1 if earning while already near cap)
  const checkHorizonDays = Math.max(1, daysNeeded ?? 1);
  const projectedUncapped = currentKc + checkHorizonDays * dailyKcTotal;
  const hitsCapBeforeOrAtTarget =
    dailyKcTotal > 0 && projectedUncapped > VALORANT_KC_CONSTANTS.maxCap;

  const dayHittingCap =
    dailyKcTotal > 0 && currentKc < VALORANT_KC_CONSTANTS.maxCap
      ? Math.ceil((VALORANT_KC_CONSTANTS.maxCap - currentKc) / dailyKcTotal)
      : dailyKcTotal > 0 && currentKc >= VALORANT_KC_CONSTANTS.maxCap
        ? 1
        : null;

  const wastedKcAtTargetOrDay1 = hitsCapBeforeOrAtTarget
    ? projectedUncapped - VALORANT_KC_CONSTANTS.maxCap
    : 0;

  return {
    currentKcBalance: currentKc,
    targetKc,
    kcRemaining,
    checkpointDailyKc,
    kcPerMatch,
    matchDailyKc,
    dailyKcTotal,
    daysNeeded,
    checkpointStepsPerMatch,
    dailyStepsEarned,
    hitsCapBeforeOrAtTarget,
    dayHittingCap,
    projectedBalanceAtTargetDay: Math.min(VALORANT_KC_CONSTANTS.maxCap, projectedUncapped),
    wastedKcAtTargetOrDay1,
  };
}

// ---------------------------------------------------------------------------
// §14 Shield / Absorb Math (Formula-only, strictly user-entered damage)
// ---------------------------------------------------------------------------

export type ValorantShieldTypeId = 'none' | 'light' | 'regen' | 'heavy';

export interface ValorantShieldSpec {
  id: ValorantShieldTypeId;
  name: string;
  pool: number;
  absorbRatio: number;
  absorbLabel: string;
  note: string;
}

export const VALORANT_SHIELD_SPECS: ReadonlyArray<ValorantShieldSpec> = [
  {
    id: 'none',
    name: 'No Armor',
    pool: 0,
    absorbRatio: 0,
    absorbLabel: '0% absorb',
    note: '100% of every shot hits HP directly.',
  },
  {
    id: 'light',
    name: 'Light Armor',
    pool: 25,
    absorbRatio: 0.66,
    absorbLabel: '66% absorb',
    note: '25 shield pool; absorbs 66% per shot until empty.',
  },
  {
    id: 'regen',
    name: 'Regen Shield',
    pool: 50,
    absorbRatio: 1.0,
    absorbLabel: '100% absorb',
    note: '50 shield pool; absorbs 100% until empty (regeneration rate NOT modelled).',
  },
  {
    id: 'heavy',
    name: 'Heavy Armor',
    pool: 50,
    absorbRatio: 0.66,
    absorbLabel: '66% absorb',
    note: '50 shield pool; absorbs 66% per shot until empty.',
  },
];

export interface DamageShotRow {
  shotNumber: number;
  shieldBefore: number;
  hpBefore: number;
  shieldDamage: number;
  hpDamage: number;
  shieldAfter: number;
  hpAfter: number;
  shieldBrokeThisShot: boolean;
  isKillShot: boolean;
}

export interface DamageSimulationResult {
  shield: ValorantShieldSpec;
  damagePerShot: number;
  baseHp: number;
  effectiveHp: number;
  shotsToKill: number;
  totalDamageApplied: number;
  overkillWasted: number;
  rows: DamageShotRow[];
}

function roundClean(n: number): number {
  return Number(n.toFixed(4));
}

export function simulateValorantDamage(
  rawDamagePerShot: number,
  rawBaseHp: number,
  shieldId: ValorantShieldTypeId
): DamageSimulationResult {
  const shield =
    VALORANT_SHIELD_SPECS.find((s) => s.id === shieldId) ?? VALORANT_SHIELD_SPECS[0];
  const damagePerShot = Math.max(0.1, Math.min(1000, Number(rawDamagePerShot) || 40));
  const baseHp = Math.max(1, Math.min(500, Math.round(Number(rawBaseHp) || 100)));

  let currentShield = shield.pool;
  let currentHp = baseHp;
  const rows: DamageShotRow[] = [];
  let shot = 0;

  // Safety bound at 500 shots
  while (currentHp > 0.0001 && shot < 500) {
    shot += 1;
    const shieldBefore = roundClean(currentShield);
    const hpBefore = roundClean(currentHp);

    let shieldDamage = 0;
    let hpDamageRaw = damagePerShot;

    if (currentShield > 0 && shield.absorbRatio > 0) {
      shieldDamage = Math.min(currentShield, damagePerShot * shield.absorbRatio);
      hpDamageRaw = damagePerShot - shieldDamage;
    }

    const nextShield = Math.max(0, roundClean(currentShield - shieldDamage));
    const nextHp = Math.max(0, roundClean(currentHp - hpDamageRaw));
    const actualHpLoss = roundClean(currentHp - nextHp);
    const shieldBrokeThisShot = shieldBefore > 0 && nextShield === 0;
    const isKillShot = nextHp <= 0.0001;

    rows.push({
      shotNumber: shot,
      shieldBefore,
      hpBefore,
      shieldDamage: roundClean(shieldDamage),
      hpDamage: actualHpLoss,
      shieldAfter: nextShield,
      hpAfter: nextHp,
      shieldBrokeThisShot,
      isKillShot,
    });

    currentShield = nextShield;
    currentHp = nextHp;
  }

  const effectiveHp = baseHp + shield.pool;
  const totalDamageApplied = roundClean(shot * damagePerShot);
  const overkillWasted = roundClean(Math.max(0, totalDamageApplied - effectiveHp));

  return {
    shield,
    damagePerShot: roundClean(damagePerShot),
    baseHp,
    effectiveHp,
    shotsToKill: shot,
    totalDamageApplied,
    overkillWasted,
    rows,
  };
}
