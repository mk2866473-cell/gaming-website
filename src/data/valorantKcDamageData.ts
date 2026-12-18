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

export type ValorantWeaponDamageCategory =
  | 'Sidearms'
  | 'SMGs'
  | 'Shotguns'
  | 'Rifles'
  | 'Snipers'
  | 'Machine Guns';

export interface ValorantWeaponDamageRange {
  rangeLabel: string;
  head: number;
  body: number;
  legs: number;
}

export interface ValorantWeaponDamageSpec {
  id: string;
  name: string;
  category: ValorantWeaponDamageCategory;
  perPellet?: boolean;
  ranges: ValorantWeaponDamageRange[];
}

export const VALORANT_WEAPON_DAMAGE_TABLE: ReadonlyArray<ValorantWeaponDamageSpec> = [
  // Sidearms
  {
    id: 'classic',
    name: 'Classic',
    category: 'Sidearms',
    ranges: [
      { rangeLabel: '0–30m', head: 78, body: 26, legs: 22 },
      { rangeLabel: '30–50m', head: 66, body: 22, legs: 19 },
    ],
  },
  {
    id: 'shorty',
    name: 'Shorty (Per Pellet)',
    category: 'Sidearms',
    perPellet: true,
    ranges: [
      { rangeLabel: '0–7m', head: 22, body: 11, legs: 9 },
      { rangeLabel: '7–15m', head: 12, body: 6, legs: 5 },
      { rangeLabel: '15–50m', head: 6, body: 3, legs: 3 },
    ],
  },
  {
    id: 'frenzy',
    name: 'Frenzy',
    category: 'Sidearms',
    ranges: [
      { rangeLabel: '0–20m', head: 78, body: 26, legs: 22 },
      { rangeLabel: '20–50m', head: 63, body: 21, legs: 18 },
    ],
  },
  {
    id: 'ghost',
    name: 'Ghost',
    category: 'Sidearms',
    ranges: [
      { rangeLabel: '0–30m', head: 105, body: 30, legs: 26 },
      { rangeLabel: '30–50m', head: 88, body: 25, legs: 21 },
    ],
  },
  {
    id: 'bandit',
    name: 'Bandit',
    category: 'Sidearms',
    ranges: [
      { rangeLabel: '0–10m', head: 152, body: 39, legs: 33 },
      { rangeLabel: '10–30m', head: 128, body: 39, legs: 33 },
      { rangeLabel: '30–50m', head: 112, body: 34, legs: 28 },
    ],
  },
  {
    id: 'sheriff',
    name: 'Sheriff',
    category: 'Sidearms',
    ranges: [
      { rangeLabel: '0–30m', head: 159, body: 55, legs: 47 },
      { rangeLabel: '30–50m', head: 145, body: 50, legs: 43 },
    ],
  },
  // SMGs
  {
    id: 'stinger',
    name: 'Stinger',
    category: 'SMGs',
    ranges: [
      { rangeLabel: '0–15m', head: 68, body: 27, legs: 23 },
      { rangeLabel: '15–50m', head: 57, body: 23, legs: 19 },
    ],
  },
  {
    id: 'spectre',
    name: 'Spectre',
    category: 'SMGs',
    ranges: [
      { rangeLabel: '0–15m', head: 78, body: 26, legs: 22 },
      { rangeLabel: '15–30m', head: 66, body: 22, legs: 19 },
      { rangeLabel: '30–50m', head: 60, body: 20, legs: 17 },
    ],
  },
  // Shotguns
  {
    id: 'bucky',
    name: 'Bucky (Per Pellet)',
    category: 'Shotguns',
    perPellet: true,
    ranges: [
      { rangeLabel: '0–8m', head: 34, body: 17, legs: 14 },
      { rangeLabel: '8–12m', head: 26, body: 13, legs: 11 },
      { rangeLabel: '12–50m', head: 18, body: 9, legs: 8 },
    ],
  },
  {
    id: 'judge',
    name: 'Judge (Per Pellet)',
    category: 'Shotguns',
    perPellet: true,
    ranges: [
      { rangeLabel: '0–10m', head: 34, body: 17, legs: 14 },
      { rangeLabel: '10–15m', head: 20, body: 10, legs: 9 },
      { rangeLabel: '15–50m', head: 14, body: 7, legs: 6 },
    ],
  },
  // Rifles
  {
    id: 'bulldog',
    name: 'Bulldog',
    category: 'Rifles',
    ranges: [{ rangeLabel: '0–50m', head: 115, body: 35, legs: 30 }],
  },
  {
    id: 'guardian',
    name: 'Guardian',
    category: 'Rifles',
    ranges: [{ rangeLabel: '0–50m', head: 195, body: 65, legs: 49 }],
  },
  {
    id: 'phantom',
    name: 'Phantom',
    category: 'Rifles',
    ranges: [
      { rangeLabel: '0–20m', head: 156, body: 39, legs: 33 },
      { rangeLabel: '20–50m', head: 140, body: 35, legs: 30 },
    ],
  },
  {
    id: 'vandal',
    name: 'Vandal',
    category: 'Rifles',
    ranges: [{ rangeLabel: '0–50m', head: 160, body: 40, legs: 34 }],
  },
  {
    id: 'warden',
    name: 'Warden',
    category: 'Rifles',
    ranges: [{ rangeLabel: '0–50m', head: 200, body: 50, legs: 42 }],
  },
  // Snipers
  {
    id: 'marshal',
    name: 'Marshal',
    category: 'Snipers',
    ranges: [{ rangeLabel: '0–50m', head: 202, body: 101, legs: 86 }],
  },
  {
    id: 'outlaw',
    name: 'Outlaw',
    category: 'Snipers',
    ranges: [{ rangeLabel: '0–50m', head: 238, body: 140, legs: 119 }],
  },
  {
    id: 'operator',
    name: 'Operator',
    category: 'Snipers',
    ranges: [{ rangeLabel: '0–50m', head: 255, body: 150, legs: 120 }],
  },
  // Machine Guns
  {
    id: 'ares',
    name: 'Ares',
    category: 'Machine Guns',
    ranges: [
      { rangeLabel: '0–30m', head: 75, body: 30, legs: 26 },
      { rangeLabel: '30–50m', head: 70, body: 28, legs: 24 },
    ],
  },
  {
    id: 'odin',
    name: 'Odin',
    category: 'Machine Guns',
    ranges: [
      { rangeLabel: '0–30m', head: 95, body: 38, legs: 32 },
      { rangeLabel: '30–50m', head: 77, body: 31, legs: 26 },
    ],
  },
];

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
    absorbRatio: 2 / 3,
    absorbLabel: '2/3 (66.7%) absorb',
    note: '25 shield pool; absorbs 2/3 (66.7%) per shot until empty.',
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
    absorbRatio: 2 / 3,
    absorbLabel: '2/3 (66.7%) absorb',
    note: '50 shield pool; absorbs 2/3 (66.7%) per shot until empty.',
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
