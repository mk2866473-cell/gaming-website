/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// Tool 4: Honkai: Star Rail Speed & Action Value Calculator
// ============================================================================

export const AV_NUMERATOR = 10000;

export interface SpeedBreakpointRow {
  spd: number;
  actionValue: number;
  note: string;
}

export const HSR_SPEED_BREAKPOINTS: SpeedBreakpointRow[] = [
  {
    spd: 120,
    actionValue: AV_NUMERATOR / 120,
    note: 'Planar Ornament threshold (Space Sealing Station / Fleet of the Ageless)'
  },
  {
    spd: 134,
    actionValue: AV_NUMERATOR / 134,
    note: '2 actions inside Cycle 0 (150 AV): 2 × 74.63 = 149.25 AV'
  },
  {
    spd: 160,
    actionValue: AV_NUMERATOR / 160,
    note: 'Glamoth full tier & 4 actions across Cycles 0–1 (250 AV): 4 × 62.50 = 250 AV'
  }
];

export interface HsrSpeedCalcInput {
  spd: number;
  actionAdvancePct: number;
  targetActionValue: number;
}

export interface HsrSpeedCalcResult {
  spd: number;
  baseActionValue: number;
  actionAdvancePct: number;
  firstActionValue: number;
  avSavedFirstAction: number;
  targetActionValue: number;
  requiredSpdForTargetAv: number;
  spdDeltaToTarget: number;
}

export function calculateHsrSpeed(input: HsrSpeedCalcInput): HsrSpeedCalcResult {
  const spd = Math.max(1, Number.isFinite(input.spd) ? input.spd : 100);
  const actionAdvancePct = Math.min(
    100,
    Math.max(0, Number.isFinite(input.actionAdvancePct) ? input.actionAdvancePct : 0)
  );
  const targetActionValue = Math.max(
    1,
    Number.isFinite(input.targetActionValue) ? input.targetActionValue : 74.63
  );

  const baseActionValue = AV_NUMERATOR / spd;
  const firstActionValue = baseActionValue * (1 - actionAdvancePct / 100);
  const avSavedFirstAction = baseActionValue - firstActionValue;
  const requiredSpdForTargetAv = AV_NUMERATOR / targetActionValue;
  const spdDeltaToTarget = spd - requiredSpdForTargetAv;

  return {
    spd,
    baseActionValue,
    actionAdvancePct,
    firstActionValue,
    avSavedFirstAction,
    targetActionValue,
    requiredSpdForTargetAv,
    spdDeltaToTarget
  };
}

// ============================================================================
// Tool 5: Honkai: Star Rail Damage Calculator
// ============================================================================

export interface HsrDamageCalcInput {
  atk: number;
  skillPct: number;
  dmgBoostPct: number;
  critRatePct: number;
  critDmgPct: number;
  attackerLevel: number;
  enemyLevel: number;
  enemyResPct: number;
  defReductionPct: number;
  defIgnorePct: number;
  weaknessBroken: boolean;
}

export interface HsrDamageCalcResult {
  baseDmg: number;
  dmgBoostMult: number;
  defMult: number;
  resMult: number;
  toughnessMult: number;
  critRateUsed: number;
  critMult: number;
  avgCritMult: number;
  nonCritDmg: number;
  critDmg: number;
  averageDmg: number;
}

export function calculateHsrDamage(input: HsrDamageCalcInput): HsrDamageCalcResult {
  const atk = Math.max(0, Number.isFinite(input.atk) ? input.atk : 0);
  const skillPct = Math.max(0, Number.isFinite(input.skillPct) ? input.skillPct : 0);
  const dmgBoostPct = Math.max(-100, Number.isFinite(input.dmgBoostPct) ? input.dmgBoostPct : 0);
  const critRateUsed = Math.min(
    100,
    Math.max(0, Number.isFinite(input.critRatePct) ? input.critRatePct : 0)
  );
  const critDmgPct = Math.max(0, Number.isFinite(input.critDmgPct) ? input.critDmgPct : 0);
  const attackerLevel = Math.max(1, Number.isFinite(input.attackerLevel) ? input.attackerLevel : 1);
  const enemyLevel = Math.max(1, Number.isFinite(input.enemyLevel) ? input.enemyLevel : 1);
  const enemyResPct = Number.isFinite(input.enemyResPct) ? input.enemyResPct : 0;
  const defReduction = Math.min(
    1,
    Math.max(0, (Number.isFinite(input.defReductionPct) ? input.defReductionPct : 0) / 100)
  );
  const defIgnore = Math.min(
    1,
    Math.max(0, (Number.isFinite(input.defIgnorePct) ? input.defIgnorePct : 0) / 100)
  );

  const baseDmg = atk * (skillPct / 100);
  const dmgBoostMult = Math.max(0, 1 + dmgBoostPct / 100);
  const totalDefShred = Math.min(1, defReduction + defIgnore);
  const defDenominator =
    (enemyLevel + 20) * (1 - totalDefShred) + attackerLevel + 20;
  const defMult = defDenominator > 0 ? (attackerLevel + 20) / defDenominator : 1;
  const resMult = Math.max(0, 1 - enemyResPct / 100);
  const toughnessMult = input.weaknessBroken ? 1.0 : 0.9;

  const critMult = 1 + critDmgPct / 100;
  const avgCritMult = 1 + (critRateUsed / 100) * (critDmgPct / 100);

  const preCritDmg = baseDmg * dmgBoostMult * defMult * resMult * toughnessMult;

  return {
    baseDmg,
    dmgBoostMult,
    defMult,
    resMult,
    toughnessMult,
    critRateUsed,
    critMult,
    avgCritMult,
    nonCritDmg: preCritDmg,
    critDmg: preCritDmg * critMult,
    averageDmg: preCritDmg * avgCritMult
  };
}

// ============================================================================
// Tool 6: Honkai: Star Rail Relic Scorer
// ============================================================================

export const MAX_RELIC_TOTAL_ROLLS = 9; // 4 base substat rolls + 5 upgrade rolls (+3/+6/+9/+12/+15)
export const MAX_SINGLE_STAT_ROLLS = 6; // 1 base roll + 5 upgrade rolls

export type HsrSubstatId =
  | 'crit_rate'
  | 'crit_dmg'
  | 'atk_pct'
  | 'hp_pct'
  | 'def_pct'
  | 'effect_hit_rate'
  | 'effect_res'
  | 'break_effect'
  | 'spd'
  | 'flat_filler';

export interface HsrSubstatBenchmark {
  id: HsrSubstatId;
  label: string;
  unit: '%' | '';
  maxRoll: number | null; // null for unranked flat filler
  weight: number; // CRIT Rate & CRIT DMG weighted highest (1.0)
}

export const HSR_SUBSTAT_BENCHMARKS: HsrSubstatBenchmark[] = [
  { id: 'crit_rate', label: 'CRIT Rate', unit: '%', maxRoll: 3.24, weight: 1.0 },
  { id: 'crit_dmg', label: 'CRIT DMG', unit: '%', maxRoll: 6.48, weight: 1.0 },
  { id: 'spd', label: 'SPD (Flat)', unit: '', maxRoll: 2.6, weight: 0.8 },
  { id: 'atk_pct', label: 'ATK%', unit: '%', maxRoll: 4.32, weight: 0.65 },
  { id: 'break_effect', label: 'Break Effect', unit: '%', maxRoll: 6.48, weight: 0.65 },
  { id: 'effect_hit_rate', label: 'Effect Hit Rate', unit: '%', maxRoll: 4.32, weight: 0.55 },
  { id: 'hp_pct', label: 'HP%', unit: '%', maxRoll: 4.32, weight: 0.45 },
  { id: 'def_pct', label: 'DEF%', unit: '%', maxRoll: 5.4, weight: 0.45 },
  { id: 'effect_res', label: 'Effect RES', unit: '%', maxRoll: 4.32, weight: 0.45 },
  { id: 'flat_filler', label: 'Flat ATK / HP / DEF (Unweighted)', unit: '', maxRoll: null, weight: 0 }
];

export const HSR_SUBSTAT_MAP: Record<HsrSubstatId, HsrSubstatBenchmark> = HSR_SUBSTAT_BENCHMARKS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<HsrSubstatId, HsrSubstatBenchmark>
);

export interface HsrRelicSubstatInput {
  statId: HsrSubstatId;
  value: number;
}

export interface HsrSubstatEval {
  statId: HsrSubstatId;
  label: string;
  unit: '%' | '';
  value: number;
  maxRollBenchmark: number | null;
  weight: number;
  maxRollEquivalents: number;
  singleStatCapPct: number;
  weightedPoints: number;
  rollTierLabel: string;
}

export type RelicGrade = 'SSS' | 'SS' | 'S' | 'A' | 'B' | 'C';

export interface HsrRelicScoreResult {
  substats: HsrSubstatEval[];
  totalMaxRollEquivalents: number;
  totalScore: number; // Weighted 0–100 scale (100/9 pts per 1.0-weight max roll)
  critValue: number; // 2 * CRIT Rate + CRIT DMG
  grade: RelicGrade;
  exceedsNineRollCap: boolean;
}

export function calculateHsrRelicScore(inputs: HsrRelicSubstatInput[]): HsrRelicScoreResult {
  const pointsPerMaxWeightedRoll = 100 / MAX_RELIC_TOTAL_ROLLS;

  let totalMaxRollEquivalents = 0;
  let totalScore = 0;
  let critValue = 0;

  const substats: HsrSubstatEval[] = inputs.slice(0, 4).map((entry) => {
    const cfg = HSR_SUBSTAT_MAP[entry.statId] ?? HSR_SUBSTAT_MAP.flat_filler;
    const value = Math.max(0, Number.isFinite(entry.value) ? entry.value : 0);

    if (cfg.id === 'crit_rate') critValue += value * 2;
    if (cfg.id === 'crit_dmg') critValue += value;

    const maxRollEquivalents = cfg.maxRoll && cfg.maxRoll > 0 ? value / cfg.maxRoll : 0;
    const singleStatCapPct =
      cfg.maxRoll && cfg.maxRoll > 0
        ? Math.min(100, (maxRollEquivalents / MAX_SINGLE_STAT_ROLLS) * 100)
        : 0;
    const weightedPoints = maxRollEquivalents * cfg.weight * pointsPerMaxWeightedRoll;

    totalMaxRollEquivalents += maxRollEquivalents;
    totalScore += weightedPoints;

    let rollTierLabel = 'Unweighted';
    if (cfg.maxRoll !== null) {
      if (maxRollEquivalents >= 4.0) rollTierLabel = 'High Upgrade Stack';
      else if (maxRollEquivalents >= 2.5) rollTierLabel = 'Strong Multi-Roll';
      else if (maxRollEquivalents >= 1.5) rollTierLabel = 'Solid Dual-Roll';
      else if (maxRollEquivalents >= 0.7) rollTierLabel = 'Single Base Roll';
      else if (maxRollEquivalents > 0) rollTierLabel = 'Low / Partial';
      else rollTierLabel = 'Empty (0)';
    }

    return {
      statId: cfg.id,
      label: cfg.label,
      unit: cfg.unit,
      value,
      maxRollBenchmark: cfg.maxRoll,
      weight: cfg.weight,
      maxRollEquivalents,
      singleStatCapPct,
      weightedPoints,
      rollTierLabel
    };
  });

  let grade: RelicGrade = 'C';
  if (totalScore >= 78) grade = 'SSS';
  else if (totalScore >= 65) grade = 'SS';
  else if (totalScore >= 52) grade = 'S';
  else if (totalScore >= 38) grade = 'A';
  else if (totalScore >= 24) grade = 'B';

  return {
    substats,
    totalMaxRollEquivalents,
    totalScore,
    critValue,
    grade,
    exceedsNineRollCap: totalMaxRollEquivalents > MAX_RELIC_TOTAL_ROLLS + 0.05
  };
}

