/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §12 - DAMAGE & ARMOR MODEL ===
// Per-shot damage = floor( base damage * hitbox multiplier * armor factor ), floored once at the end.
// Armor factor: when the target is armored AND the hitbox is armor-covered, multiply by armor penetration PERCENTAGE as given
// (e.g. 77.5% -> * 0.775). NEVER halve again.
// Hitbox multipliers: Head = weapon-specific USER-ENTERED (default 4) · Chest & arms *1 · Stomach *1.25 · Legs *0.75.
// Armor coverage: Kevlar covers chest, arms, stomach. Helmet adds head. Legs are NEVER covered.
// Shots to kill = ceil(100 / per-shot damage).
// Range falloff is excluded; armor reduction stays at full value while any armor remains.

export type Cs2Hitbox = 'head' | 'chest' | 'stomach' | 'legs';
export type Cs2ArmorState = 'none' | 'kevlar' | 'kevlar_helmet';

export const CS2_HITBOX_OPTIONS: ReadonlyArray<{
  id: Cs2Hitbox;
  label: string;
  multiplierText: string;
}> = [
  { id: 'head', label: 'Head', multiplierText: 'User-entered (default ×4)' },
  { id: 'chest', label: 'Chest & Arms', multiplierText: '×1.00' },
  { id: 'stomach', label: 'Stomach', multiplierText: '×1.25' },
  { id: 'legs', label: 'Legs', multiplierText: '×0.75' },
];

export const CS2_ARMOR_OPTIONS: ReadonlyArray<{
  id: Cs2ArmorState;
  label: string;
  coverageNote: string;
}> = [
  { id: 'none', label: 'No Armor', coverageNote: 'Full unarmored damage on all hitboxes' },
  { id: 'kevlar', label: 'Kevlar', coverageNote: 'Covers chest, arms & stomach (NOT head or legs)' },
  { id: 'kevlar_helmet', label: 'Kevlar + Helmet', coverageNote: 'Covers head, chest, arms & stomach (NOT legs)' },
];

export interface Cs2DamageInput {
  baseDamage: number; // user-entered at-range base damage
  armorPenPct: number; // user-entered % (e.g. 77.5)
  headMultiplier: number; // user-entered (default 4)
  hitbox: Cs2Hitbox;
  armorState: Cs2ArmorState;
}

export interface Cs2ShotLogRow {
  shotNumber: number;
  hpBefore: number;
  damageDealt: number;
  hpAfter: number;
}

export interface Cs2DamageResult {
  hitboxMultiplier: number;
  isArmorCovered: boolean;
  armorFactor: number;
  rawDamage: number;
  perShotDamage: number;
  shotsToKill: number | null;
  shotLog: Cs2ShotLogRow[];
  hpSequence: number[];
}

export function getCs2HitboxMultiplier(hitbox: Cs2Hitbox, headMultiplier: number): number {
  switch (hitbox) {
    case 'head':
      return Math.max(0, headMultiplier);
    case 'stomach':
      return 1.25;
    case 'legs':
      return 0.75;
    case 'chest':
    default:
      return 1.0;
  }
}

export function isHitboxArmorCovered(hitbox: Cs2Hitbox, armorState: Cs2ArmorState): boolean {
  if (armorState === 'none') return false;
  if (hitbox === 'legs') return false; // Legs are NEVER covered
  if (hitbox === 'head') return armorState === 'kevlar_helmet';
  return true; // chest & stomach are covered by both kevlar and kevlar_helmet
}

export function calculateCs2Damage(input: Cs2DamageInput): Cs2DamageResult {
  const safeBase = Math.max(0, input.baseDamage);
  const safePenPct = Math.max(0, Math.min(200, input.armorPenPct));
  const hitboxMultiplier = getCs2HitboxMultiplier(input.hitbox, input.headMultiplier);
  const isArmorCovered = isHitboxArmorCovered(input.hitbox, input.armorState);

  // Armor factor applies the penetration percentage directly as given (never halved again)
  const armorFactor = isArmorCovered ? safePenPct / 100 : 1;

  // Clean pure IEEE-754 rounding noise before flooring once at the end
  const rawDamage = Number((safeBase * hitboxMultiplier * armorFactor).toPrecision(12));
  const perShotDamage = Math.floor(rawDamage);

  if (perShotDamage <= 0) {
    return {
      hitboxMultiplier,
      isArmorCovered,
      armorFactor,
      rawDamage,
      perShotDamage: 0,
      shotsToKill: null,
      shotLog: [],
      hpSequence: [],
    };
  }

  const shotsToKill = Math.ceil(100 / perShotDamage);
  const maxLogRows = Math.min(shotsToKill, 25);
  const shotLog: Cs2ShotLogRow[] = [];
  const hpSequence: number[] = [];

  for (let shot = 1; shot <= maxLogRows; shot++) {
    const hpBefore = Math.max(0, 100 - (shot - 1) * perShotDamage);
    const hpAfter = Math.max(0, 100 - shot * perShotDamage);
    shotLog.push({
      shotNumber: shot,
      hpBefore,
      damageDealt: hpBefore - hpAfter,
      hpAfter,
    });
    hpSequence.push(hpAfter);
  }

  return {
    hitboxMultiplier,
    isArmorCovered,
    armorFactor,
    rawDamage,
    perShotDamage,
    shotsToKill,
    shotLog,
    hpSequence,
  };
}

// === VERIFIED DATA §13 - TRADE-UP FLOAT & ODDS ===
// Standard contract: 10 items of the same rarity -> 1 item one rarity higher.
// Covert mode (since 22 Oct 2025): 5 Covert items -> knife/gloves.
// Float formula (NORMALISED — current rule):
//   n_i = (float_i - min_i) / (max_i - min_i)
//   output float = outMin + avg(n_i) * (outMax - outMin)
// Wear bands:
//   Factory New < 0.07
//   Minimal Wear 0.07 - < 0.15
//   Field-Tested 0.15 - < 0.38
//   Well-Worn 0.38 - < 0.45
//   Battle-Scarred >= 0.45
// Odds:
//   P(specific output skin) = (inputs from its collection / total inputs) / (next-rarity skins in that collection)

export type Cs2TradeUpMode = 'standard' | 'covert';

export type Cs2WearBandName =
  | 'Factory New'
  | 'Minimal Wear'
  | 'Field-Tested'
  | 'Well-Worn'
  | 'Battle-Scarred';

export interface Cs2WearBand {
  name: Cs2WearBandName;
  shortCode: string;
  min: number;
  max: number;
  upperInclusive: boolean;
  rangeLabel: string;
}

export const CS2_WEAR_BANDS: ReadonlyArray<Cs2WearBand> = [
  { name: 'Factory New', shortCode: 'FN', min: 0.0, max: 0.07, upperInclusive: false, rangeLabel: '0.00 – <0.07' },
  { name: 'Minimal Wear', shortCode: 'MW', min: 0.07, max: 0.15, upperInclusive: false, rangeLabel: '0.07 – <0.15' },
  { name: 'Field-Tested', shortCode: 'FT', min: 0.15, max: 0.38, upperInclusive: false, rangeLabel: '0.15 – <0.38' },
  { name: 'Well-Worn', shortCode: 'WW', min: 0.38, max: 0.45, upperInclusive: false, rangeLabel: '0.38 – <0.45' },
  { name: 'Battle-Scarred', shortCode: 'BS', min: 0.45, max: 1.0, upperInclusive: true, rangeLabel: '0.45 – 1.00' },
];

export const CS2_RARITY_LADDER: ReadonlyArray<string> = [
  'Consumer Grade',
  'Industrial Grade',
  'Mil-Spec',
  'Restricted',
  'Classified',
  'Covert',
];

export interface Cs2TradeUpInputRow {
  id: number;
  floatValue: number;
  minFloat: number;
  maxFloat: number;
}

export interface Cs2CandidateCollection {
  id: string;
  collectionName: string;
  outMin: number;
  outMax: number;
  inputsFromCollection: number;
  nextRaritySkinsCount: number;
  optionalOutputPrice?: number;
}

export interface Cs2CandidateResult {
  id: string;
  collectionName: string;
  outMin: number;
  outMax: number;
  inputsFromCollection: number;
  nextRaritySkinsCount: number;
  outputFloat: number;
  wearBand: Cs2WearBand;
  perSkinProbabilityPct: number;
  collectionProbabilityPct: number;
  optionalOutputPrice: number;
  weightedPriceContribution: number;
}

export interface Cs2TradeUpEvaluation {
  requiredInputsCount: number;
  normalizedInputs: number[];
  averageNormalizedFloat: number;
  totalCollectionInputs: number;
  collectionCountMatchesRequired: boolean;
  candidates: Cs2CandidateResult[];
  totalProbabilityPct: number;
  expectedOutputPrice: number;
}

export interface Cs2TargetWearAnalysis {
  targetBand: Cs2WearBand;
  isReachable: boolean;
  reason: string;
  neededAvgNormalizedMin: number | null;
  neededAvgNormalizedMax: number | null;
  upperStrictExclusive: boolean;
}

export function getCs2WearBand(floatValue: number): Cs2WearBand {
  const f = Math.max(0, Math.min(1, floatValue));
  if (f < 0.07) return CS2_WEAR_BANDS[0];
  if (f < 0.15) return CS2_WEAR_BANDS[1];
  if (f < 0.38) return CS2_WEAR_BANDS[2];
  if (f < 0.45) return CS2_WEAR_BANDS[3];
  return CS2_WEAR_BANDS[4];
}

export function computeNormalizedInputFloat(row: Pick<Cs2TradeUpInputRow, 'floatValue' | 'minFloat' | 'maxFloat'>): number {
  const span = row.maxFloat - row.minFloat;
  if (span <= 0) return 0;
  const n = (row.floatValue - row.minFloat) / span;
  return Math.max(0, Math.min(1, n));
}

export function evaluateCs2TradeUp(
  mode: Cs2TradeUpMode,
  inputs: ReadonlyArray<Cs2TradeUpInputRow>,
  candidates: ReadonlyArray<Cs2CandidateCollection>
): Cs2TradeUpEvaluation {
  const requiredInputsCount = mode === 'covert' ? 5 : 10;
  const activeInputs = inputs.slice(0, requiredInputsCount);
  const normalizedInputs = activeInputs.map((row) => computeNormalizedInputFloat(row));
  const averageNormalizedFloat =
    normalizedInputs.length > 0
      ? normalizedInputs.reduce((acc, val) => acc + val, 0) / normalizedInputs.length
      : 0;

  const totalCollectionInputs = candidates.reduce(
    (sum, c) => sum + Math.max(0, c.inputsFromCollection),
    0
  );

  const denominatorInputs = requiredInputsCount;

  const evaluatedCandidates: Cs2CandidateResult[] = candidates.map((c) => {
    const safeMin = Math.max(0, Math.min(1, c.outMin));
    const safeMax = Math.max(safeMin, Math.min(1, c.outMax));
    const safeInputs = Math.max(0, c.inputsFromCollection);
    const safeSkins = Math.max(1, Math.floor(c.nextRaritySkinsCount));

    const rawOut = safeMin + averageNormalizedFloat * (safeMax - safeMin);
    const outputFloat = Number(rawOut.toFixed(10));
    const wearBand = getCs2WearBand(outputFloat);

    const collectionProb = denominatorInputs > 0 ? safeInputs / denominatorInputs : 0;
    const perSkinProb = collectionProb / safeSkins;

    const perSkinProbabilityPct = Number((perSkinProb * 100).toPrecision(12));
    const collectionProbabilityPct = Number((collectionProb * 100).toPrecision(12));
    const optionalOutputPrice = Math.max(0, c.optionalOutputPrice ?? 0);

    return {
      id: c.id,
      collectionName: c.collectionName.trim() || 'Candidate Collection',
      outMin: safeMin,
      outMax: safeMax,
      inputsFromCollection: safeInputs,
      nextRaritySkinsCount: safeSkins,
      outputFloat,
      wearBand,
      perSkinProbabilityPct,
      collectionProbabilityPct,
      optionalOutputPrice,
      weightedPriceContribution: collectionProb * optionalOutputPrice,
    };
  });

  const totalProbabilityPct = Number(
    evaluatedCandidates
      .reduce((sum, c) => sum + c.perSkinProbabilityPct * c.nextRaritySkinsCount, 0)
      .toPrecision(12)
  );

  const expectedOutputPrice = evaluatedCandidates.reduce(
    (sum, c) => sum + c.weightedPriceContribution,
    0
  );

  return {
    requiredInputsCount,
    normalizedInputs,
    averageNormalizedFloat,
    totalCollectionInputs,
    collectionCountMatchesRequired: totalCollectionInputs === requiredInputsCount,
    candidates: evaluatedCandidates,
    totalProbabilityPct,
    expectedOutputPrice,
  };
}

export function analyzeTargetWearReachability(
  outMin: number,
  outMax: number,
  targetBandName: Cs2WearBandName
): Cs2TargetWearAnalysis {
  const band = CS2_WEAR_BANDS.find((b) => b.name === targetBandName) ?? CS2_WEAR_BANDS[0];
  const safeMin = Math.max(0, Math.min(1, outMin));
  const safeMax = Math.max(safeMin, Math.min(1, outMax));
  const span = safeMax - safeMin;

  // Check interval overlap with wear band:
  // If band is exclusive upper (FN < 0.07, MW < 0.15, FT < 0.38, WW < 0.45):
  //   Output [safeMin, safeMax] overlaps [band.min, band.max) iff safeMin < band.max AND safeMax >= band.min
  // If band is Battle-Scarred [0.45, 1.00]:
  //   Overlaps iff safeMax >= 0.45 AND safeMin <= 1.00
  const overlaps = band.upperInclusive
    ? safeMax >= band.min && safeMin <= band.max
    : safeMin < band.max && safeMax >= band.min;

  if (!overlaps) {
    const reason =
      safeMin >= band.max && !band.upperInclusive
        ? `Impossible — output range minimum (${safeMin.toFixed(2)}) is at or above the ${band.name} upper limit (< ${band.max.toFixed(2)}).`
        : safeMin > band.max
          ? `Impossible — output range minimum (${safeMin.toFixed(2)}) exceeds ${band.name} (${band.rangeLabel}).`
          : `Impossible — output range maximum (${safeMax.toFixed(2)}) is below ${band.name} (${band.rangeLabel}).`;
    return {
      targetBand: band,
      isReachable: false,
      reason,
      neededAvgNormalizedMin: null,
      neededAvgNormalizedMax: null,
      upperStrictExclusive: !band.upperInclusive,
    };
  }

  if (span === 0) {
    return {
      targetBand: band,
      isReachable: true,
      reason: `Always lands at ${safeMin.toFixed(4)} (${band.name}) regardless of input floats.`,
      neededAvgNormalizedMin: 0,
      neededAvgNormalizedMax: 1,
      upperStrictExclusive: false,
    };
  }

  const clampedTargetMin = Math.max(safeMin, band.min);
  const clampedTargetMax = Math.min(safeMax, band.max);
  const upperStrictExclusive = !band.upperInclusive && safeMax >= band.max;

  const neededAvgNormalizedMin = Math.max(0, Math.min(1, (clampedTargetMin - safeMin) / span));
  const neededAvgNormalizedMax = Math.max(0, Math.min(1, (clampedTargetMax - safeMin) / span));

  const boundText = upperStrictExclusive
    ? `strictly < ${neededAvgNormalizedMax.toFixed(4)}`
    : `≤ ${neededAvgNormalizedMax.toFixed(4)}`;

  return {
    targetBand: band,
    isReachable: true,
    reason: `Reachable (${band.name}): keep average normalised input float between ${neededAvgNormalizedMin.toFixed(4)} and ${boundText}.`,
    neededAvgNormalizedMin,
    neededAvgNormalizedMax,
    upperStrictExclusive,
  };
}
