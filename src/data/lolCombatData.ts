/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §5 Combat Formulas & §11 Summoner Spell Haste Data
 * (League of Legends Wiki + LOLTheory + NerfPlz + Data Dragon 26.23, 2026)
 *
 * Strict data integrity rules:
 * - Zero hardcoded champion base stats, ability values, item stats/costs, or rune numbers.
 * - Summoner presets ship ONLY with §11 base cooldowns and Cosmic Insight (+18) / Ionian Boots of Lucidity (+10).
 * - Teleport is base 300s only; no Unleashed Teleport cooldown value is shown.
 * - Tenacity is intentionally NOT implemented here (scheduled/build-later module).
 */

// ============================================================================
// §5 & §11 Ability Haste & Summoner Spell Haste
// ============================================================================

export const LOL_ABILITY_HASTE_CAP = 500;
export const LOL_MAX_EFFECTIVE_CDR_PCT = Number(
  ((LOL_ABILITY_HASTE_CAP / (100 + LOL_ABILITY_HASTE_CAP)) * 100).toFixed(1)
); // 83.3%

export interface LolHasteReferencePoint {
  ah: number;
  cdrLabel: string;
  exactCdrPct: number;
  note: string;
}

export const LOL_HASTE_REFERENCE_POINTS: ReadonlyArray<LolHasteReferencePoint> = [
  { ah: 25, cdrLabel: '20% CDR', exactCdrPct: 20.0, note: '25 AH = 20% CDR' },
  { ah: 67, cdrLabel: '≈ 40% CDR', exactCdrPct: 40.1, note: '67 AH ≈ old 40% CDR cap (exact 66.7 AH)' },
  { ah: 100, cdrLabel: '50% CDR', exactCdrPct: 50.0, note: '100 AH = 50% CDR' },
  { ah: 500, cdrLabel: '83.3% CDR', exactCdrPct: 83.3, note: 'Cap 500 AH = 83.3% CDR' },
];

export interface LolSummonerSpellPreset {
  id: string;
  name: string;
  baseCooldownSec: number;
  note?: string;
}

export const LOL_SUMMONER_SPELL_PRESETS: ReadonlyArray<LolSummonerSpellPreset> = [
  { id: 'flash', name: 'Flash', baseCooldownSec: 300 },
  {
    id: 'teleport',
    name: 'Teleport (Base)',
    baseCooldownSec: 300,
    note: 'Base Teleport 300s (post-10:00 Unleashed cooldown is tracked separately in the Spell Timer).',
  },
  { id: 'ignite', name: 'Ignite', baseCooldownSec: 180 },
  { id: 'barrier', name: 'Barrier', baseCooldownSec: 180 },
  { id: 'heal', name: 'Heal', baseCooldownSec: 240 },
  { id: 'exhaust', name: 'Exhaust', baseCooldownSec: 240 },
  { id: 'ghost', name: 'Ghost', baseCooldownSec: 240 },
  { id: 'cleanse', name: 'Cleanse', baseCooldownSec: 240 },
];

export interface LolSummonerHastePreset {
  id: 'cosmic_insight' | 'lucidity_boots';
  label: string;
  haste: number;
}

export const LOL_SUMMONER_HASTE_PRESETS: ReadonlyArray<LolSummonerHastePreset> = [
  { id: 'cosmic_insight', label: 'Cosmic Insight (+18)', haste: 18 },
  { id: 'lucidity_boots', label: 'Ionian Boots of Lucidity (+10)', haste: 10 },
];

export interface LolCooldownResult {
  baseCooldownSec: number;
  haste: number;
  newCooldownSec: number;
  cooldownSavedSec: number;
  effectiveCdrPct: number;
  castFrequencyGainPct: number;
}

export function calculateAbilityCooldown(
  baseCooldownSec: number,
  abilityHaste: number,
  capAtMax = true
): LolCooldownResult {
  const safeCd = Math.max(0, Math.min(3600, Number(baseCooldownSec) || 0));
  const rawAh = Math.max(0, Number(abilityHaste) || 0);
  const haste = capAtMax ? Math.min(LOL_ABILITY_HASTE_CAP, rawAh) : rawAh;
  const newCooldownSec = safeCd * (100 / (100 + haste));
  const effectiveCdrPct = (haste / (100 + haste)) * 100;

  return {
    baseCooldownSec: safeCd,
    haste,
    newCooldownSec,
    cooldownSavedSec: Math.max(0, safeCd - newCooldownSec),
    effectiveCdrPct,
    castFrequencyGainPct: haste,
  };
}

export interface LolReverseCdrResult {
  targetCdrPct: number;
  ahNeededExact: number;
  ahNeededRounded: number;
  exceedsCap500: boolean;
}

export function calculateAhNeededForCdr(targetCdrPct: number): LolReverseCdrResult {
  const clampedCdr = Math.max(0, Math.min(99.9, Number(targetCdrPct) || 0));
  const ahNeededExact = clampedCdr >= 100 ? Infinity : (100 * clampedCdr) / (100 - clampedCdr);
  const ahNeededRounded = Math.round(ahNeededExact);
  return {
    targetCdrPct: clampedCdr,
    ahNeededExact,
    ahNeededRounded,
    exceedsCap500: ahNeededExact > LOL_ABILITY_HASTE_CAP,
  };
}

// ============================================================================
// §5 Damage Mitigation & Effective HP
// ============================================================================

export type LolDamageType = 'physical' | 'magic';

export interface LolDamageInput {
  rawDamage: number;
  damageType: LolDamageType;
  targetResistance: number;
  percentPenPct: number;
  flatPen: number;
  targetHp: number;
}

export interface LolDamageResult {
  damageType: LolDamageType;
  rawDamage: number;
  targetResistance: number;
  resistanceAfterPercentPen: number;
  effectiveResistance: number;
  penetrationApplied: boolean;
  isNegativeResistance: boolean;
  damageMultiplier: number;
  postMitigationDamage: number;
  reductionPct: number; // negative when resistance < 0 (bonus damage taken)
  hitsToKill: number | null;
  baseEffectiveHp: number;
  effectiveHpAfterPen: number;
}

export function calculateLolDamageAndEhp(input: LolDamageInput): LolDamageResult {
  const rawDamage = Math.max(0, Math.min(1_000_000, Number(input.rawDamage) || 0));
  const targetResistance = Math.max(-500, Math.min(5000, Number(input.targetResistance) || 0));
  const percentPenPct = Math.max(0, Math.min(100, Number(input.percentPenPct) || 0));
  const flatPen = Math.max(0, Math.min(2000, Number(input.flatPen) || 0));
  const targetHp = Math.max(1, Math.min(1_000_000, Number(input.targetHp) || 1));

  // Standard order: % penetration first, then flat penetration (applies when target resistance > 0; penetration cannot take positive resistance below 0)
  let resistanceAfterPercentPen = targetResistance;
  let effectiveResistance = targetResistance;
  let penetrationApplied = false;

  if (targetResistance > 0 && (percentPenPct > 0 || flatPen > 0)) {
    penetrationApplied = true;
    resistanceAfterPercentPen = targetResistance * (1 - percentPenPct / 100);
    effectiveResistance = Math.max(0, resistanceAfterPercentPen - flatPen);
  }

  const isNegativeResistance = effectiveResistance < 0;
  const damageMultiplier = isNegativeResistance
    ? 2 - 100 / (100 - effectiveResistance)
    : 100 / (100 + effectiveResistance);

  const postMitigationDamage = rawDamage * damageMultiplier;

  const reductionPct = isNegativeResistance
    ? -(damageMultiplier - 1) * 100
    : (effectiveResistance / (100 + effectiveResistance)) * 100;

  const hitsToKill =
    postMitigationDamage > 0 ? Math.ceil(targetHp / postMitigationDamage) : null;

  const computeEhp = (res: number) => {
    if (res >= 0) return targetHp * (1 + res / 100);
    const mult = 2 - 100 / (100 - res);
    return targetHp / mult;
  };

  return {
    damageType: input.damageType,
    rawDamage,
    targetResistance,
    resistanceAfterPercentPen,
    effectiveResistance,
    penetrationApplied,
    isNegativeResistance,
    damageMultiplier,
    postMitigationDamage,
    reductionPct,
    hitsToKill,
    baseEffectiveHp: computeEhp(targetResistance),
    effectiveHpAfterPen: computeEhp(effectiveResistance),
  };
}

// ============================================================================
// §5 Movement Speed & Soft Caps
// ============================================================================

export type LolMovementCapBand =
  | 'Floor Dampening (< 220)'
  | 'Uncapped Band (220–415)'
  | 'Soft Cap I (415–490 · 80%)'
  | 'Soft Cap II (> 490 · 50%)';

export interface LolMovementSpeedInput {
  baseMs: number;
  flatBonus: number;
  additivePctList: number[]; // each in %, e.g., 10 = +10%
  multiplicativePctList: number[]; // each in %, e.g., 7 = +7%
  strongestSlowPct: number; // 0–99
  slowResistPct: number; // 0–100
}

export interface LolMovementSpeedResult {
  baseMs: number;
  flatBonus: number;
  sumAdditivePct: number;
  multiplicativeProduct: number;
  strongestSlowPct: number;
  slowResistPct: number;
  effectiveSlowPct: number;
  rawMs: number;
  finalMs: number;
  capBand: LolMovementCapBand;
  capFormulaLabel: string;
  speedDeltaFromRaw: number;
}

export function applyLolMovementSoftCap(rawMsInput: number): {
  rawMs: number;
  finalMs: number;
  capBand: LolMovementCapBand;
  capFormulaLabel: string;
} {
  const rawMs = Math.max(0, Number(rawMsInput) || 0);

  if (rawMs < 220) {
    return {
      rawMs,
      finalMs: 110 + rawMs * 0.5,
      capBand: 'Floor Dampening (< 220)',
      capFormulaLabel: '110 + Raw MS × 0.5',
    };
  }
  if (rawMs <= 415) {
    return {
      rawMs,
      finalMs: rawMs,
      capBand: 'Uncapped Band (220–415)',
      capFormulaLabel: 'Raw MS (unchanged)',
    };
  }
  if (rawMs <= 490) {
    return {
      rawMs,
      finalMs: rawMs * 0.8 + 83,
      capBand: 'Soft Cap I (415–490 · 80%)',
      capFormulaLabel: 'Raw MS × 0.8 + 83',
    };
  }
  return {
    rawMs,
    finalMs: rawMs * 0.5 + 230,
    capBand: 'Soft Cap II (> 490 · 50%)',
    capFormulaLabel: 'Raw MS × 0.5 + 230',
  };
}

export function calculateLolMovementSpeed(
  input: LolMovementSpeedInput
): LolMovementSpeedResult {
  const baseMs = Math.max(0, Math.min(2000, Number(input.baseMs) || 0));
  const flatBonus = Math.max(-500, Math.min(2000, Number(input.flatBonus) || 0));

  const sumAdditivePct = input.additivePctList.reduce(
    (sum, pct) => sum + (Number.isFinite(pct) ? pct : 0),
    0
  );
  const additiveFactor = Math.max(0, 1 + sumAdditivePct / 100);

  const multiplicativeProduct = input.multiplicativePctList.reduce((prod, pct) => {
    const val = Number.isFinite(pct) ? pct : 0;
    return prod * Math.max(0, 1 + val / 100);
  }, 1);

  const strongestSlowPct = Math.max(0, Math.min(99, Number(input.strongestSlowPct) || 0));
  const slowResistPct = Math.max(0, Math.min(100, Number(input.slowResistPct) || 0));
  const effectiveSlowPct = strongestSlowPct * (1 - slowResistPct / 100);

  const rawMs = Math.max(
    0,
    (baseMs + flatBonus) * additiveFactor * multiplicativeProduct * (1 - effectiveSlowPct / 100)
  );

  const capped = applyLolMovementSoftCap(rawMs);

  return {
    baseMs,
    flatBonus,
    sumAdditivePct,
    multiplicativeProduct,
    strongestSlowPct,
    slowResistPct,
    effectiveSlowPct,
    rawMs: capped.rawMs,
    finalMs: capped.finalMs,
    capBand: capped.capBand,
    capFormulaLabel: capped.capFormulaLabel,
    speedDeltaFromRaw: capped.finalMs - capped.rawMs,
  };
}
