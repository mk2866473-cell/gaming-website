/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Flame, Layers, RotateCcw, Shield, Sparkles, Zap } from 'lucide-react';

export type ReactionFamily = 'amplifying' | 'transformative' | 'additive';

export type GenshinReactionId =
  | 'vaporize_1_5'
  | 'vaporize_2_0'
  | 'melt_1_5'
  | 'melt_2_0'
  | 'aggravate'
  | 'spread'
  | 'overloaded'
  | 'superconduct'
  | 'electro_charged'
  | 'swirl'
  | 'shatter'
  | 'bloom'
  | 'hyperbloom'
  | 'burgeon'
  | 'burning';

export interface GenshinReactionMeta {
  id: GenshinReactionId;
  name: string;
  shortLabel: string;
  family: ReactionFamily;
  multiplier: number;
  triggerNote: string;
  dmgElement: string;
}

export const GENSHIN_REACTIONS: GenshinReactionMeta[] = [
  {
    id: 'hyperbloom',
    name: 'Hyperbloom',
    shortLabel: 'Hyperbloom (3.0×)',
    family: 'transformative',
    multiplier: 3.0,
    triggerNote: 'Electro on Dendro Core',
    dmgElement: 'Dendro',
  },
  {
    id: 'burgeon',
    name: 'Burgeon',
    shortLabel: 'Burgeon (3.0×)',
    family: 'transformative',
    multiplier: 3.0,
    triggerNote: 'Pyro on Dendro Core',
    dmgElement: 'Dendro',
  },
  {
    id: 'bloom',
    name: 'Bloom',
    shortLabel: 'Bloom (2.0×)',
    family: 'transformative',
    multiplier: 2.0,
    triggerNote: 'Dendro + Hydro core rupture',
    dmgElement: 'Dendro',
  },
  {
    id: 'overloaded',
    name: 'Overloaded',
    shortLabel: 'Overloaded (2.0×)',
    family: 'transformative',
    multiplier: 2.0,
    triggerNote: 'Pyro + Electro',
    dmgElement: 'Pyro',
  },
  {
    id: 'shatter',
    name: 'Shatter',
    shortLabel: 'Shatter (1.5×)',
    family: 'transformative',
    multiplier: 1.5,
    triggerNote: 'Blunt hit on Frozen target',
    dmgElement: 'Physical',
  },
  {
    id: 'electro_charged',
    name: 'Electro-Charged',
    shortLabel: 'Electro-Charged (1.2×)',
    family: 'transformative',
    multiplier: 1.2,
    triggerNote: 'Electro + Hydro (per tick)',
    dmgElement: 'Electro',
  },
  {
    id: 'swirl',
    name: 'Swirl',
    shortLabel: 'Swirl (0.6×)',
    family: 'transformative',
    multiplier: 0.6,
    triggerNote: 'Anemo + Pyro / Hydro / Electro / Cryo',
    dmgElement: 'Swirled Element',
  },
  {
    id: 'superconduct',
    name: 'Superconduct',
    shortLabel: 'Superconduct (0.5×)',
    family: 'transformative',
    multiplier: 0.5,
    triggerNote: 'Cryo + Electro',
    dmgElement: 'Cryo',
  },
  {
    id: 'burning',
    name: 'Burning (per tick)',
    shortLabel: 'Burning (0.25× / tick)',
    family: 'transformative',
    multiplier: 0.25,
    triggerNote: 'Pyro + Dendro (per tick)',
    dmgElement: 'Pyro',
  },
  {
    id: 'vaporize_1_5',
    name: 'Vaporize — Reverse (Pyro on Hydro)',
    shortLabel: 'Vaporize 1.5× (Pyro → Hydro)',
    family: 'amplifying',
    multiplier: 1.5,
    triggerNote: 'Pyro triggers on Hydro aura',
    dmgElement: 'Pyro',
  },
  {
    id: 'vaporize_2_0',
    name: 'Vaporize — Forward (Hydro on Pyro)',
    shortLabel: 'Vaporize 2.0× (Hydro → Pyro)',
    family: 'amplifying',
    multiplier: 2.0,
    triggerNote: 'Hydro triggers on Pyro aura',
    dmgElement: 'Hydro',
  },
  {
    id: 'melt_1_5',
    name: 'Melt — Reverse (Cryo on Pyro)',
    shortLabel: 'Melt 1.5× (Cryo → Pyro)',
    family: 'amplifying',
    multiplier: 1.5,
    triggerNote: 'Cryo triggers on Pyro aura',
    dmgElement: 'Cryo',
  },
  {
    id: 'melt_2_0',
    name: 'Melt — Forward (Pyro on Cryo)',
    shortLabel: 'Melt 2.0× (Pyro → Cryo)',
    family: 'amplifying',
    multiplier: 2.0,
    triggerNote: 'Pyro triggers on Cryo aura',
    dmgElement: 'Pyro',
  },
  {
    id: 'spread',
    name: 'Spread (Dendro on Quicken)',
    shortLabel: 'Spread (1.25×)',
    family: 'additive',
    multiplier: 1.25,
    triggerNote: 'Dendro triggers on Quickened aura',
    dmgElement: 'Dendro',
  },
  {
    id: 'aggravate',
    name: 'Aggravate (Electro on Quicken)',
    shortLabel: 'Aggravate (1.15×)',
    family: 'additive',
    multiplier: 1.15,
    triggerNote: 'Electro triggers on Quickened aura',
    dmgElement: 'Electro',
  },
];

export interface LevelBaseDamageAnchor {
  level: number;
  baseDamage: number;
}

/**
 * Exact Genshin Impact Character Level Multiplier table for Levels 1–90
 * used by Transformative and Catalyze (Aggravate / Spread) reactions.
 * Index 0 is NaN (unused); indices 1..90 map 1-to-1 to Character Level 1..90.
 */
export const LEVEL_BASE_DAMAGE_BY_LEVEL: number[] = [
  Number.NaN, // Level 0 (unused)
  17.165606, 18.535048, 19.904854, 21.274902, 22.6454,
  24.649612, 26.640642, 28.868587, 31.36768, 34.143345,
  37.201, 40.66, 44.446667, 48.56352, 53.74848,
  59.081898, 64.420044, 69.72446, 75.12314, 80.58478,
  86.11203, 91.70374, 97.24463, 102.812645, 108.40956,
  113.20169, 118.102905, 122.97932, 129.72733, 136.29291,
  142.67085, 149.02902, 155.41699, 161.8255, 169.10631,
  176.51808, 184.07274, 191.70952, 199.55692, 207.38205,
  215.3989, 224.16566, 233.50217, 243.35057, 256.06308,
  268.5435, 281.52606, 295.01364, 309.0672, 323.6016,
  336.75754, 350.5303, 364.4827, 378.61917, 398.6004,
  416.39825, 434.387, 452.95105, 472.60623, 492.8849,
  513.56854, 539.1032, 565.51056, 592.53876, 624.4434,
  651.47015, 679.4968, 707.79407, 736.67145, 765.64026,
  794.7734, 824.67737, 851.1578, 877.74207, 914.2291,
  946.74677, 979.4114, 1011.223, 1044.7917, 1077.4437,
  1109.9976, 1142.9766, 1176.3695, 1210.1844, 1253.8357,
  1288.9528, 1325.4841, 1363.4569, 1405.0974, 1446.8535,
];

export const LEVEL_BASE_DAMAGE_TABLE: LevelBaseDamageAnchor[] = [
  1, 10, 20, 30, 40, 50, 60, 70, 80, 90,
].map((level) => ({
  level,
  baseDamage: LEVEL_BASE_DAMAGE_BY_LEVEL[level],
}));

export function getLevelBaseDamage(level: number): number {
  const clamped = Math.min(90, Math.max(1, Math.round(Number.isFinite(level) ? level : 90)));
  return LEVEL_BASE_DAMAGE_BY_LEVEL[clamped] ?? LEVEL_BASE_DAMAGE_BY_LEVEL[90];
}

export function calculatePiecewiseResMultiplier(enemyResPct: number): {
  resMult: number;
  branchLabel: string;
} {
  const res = enemyResPct / 100;
  if (res < 0) {
    return {
      resMult: 1 - res / 2,
      branchLabel: 'RES < 0%: 1 − RES / 2',
    };
  }
  if (res < 0.75) {
    return {
      resMult: 1 - res,
      branchLabel: '0% ≤ RES < 75%: 1 − RES',
    };
  }
  return {
    resMult: 1 / (1 + 4 * res),
    branchLabel: 'RES ≥ 75%: 1 / (1 + 4 × RES)',
  };
}

export interface EmMilestoneRow {
  em: number;
  bonusPct: number;
  factor: number;
}

export function getEmDiminishingReturnsTable(family: ReactionFamily): EmMilestoneRow[] {
  const milestones = [0, 200, 500, 1000];
  return milestones.map((em) => {
    const bonusFraction =
      family === 'amplifying'
        ? (2.78 * em) / (em + 1400)
        : family === 'additive'
        ? (5 * em) / (em + 1200)
        : (16 * em) / (em + 2000);
    return {
      em,
      bonusPct: bonusFraction * 100,
      factor: 1 + bonusFraction,
    };
  });
}

export interface GenshinReactionInput {
  reactionId: GenshinReactionId;
  characterLevel: number;
  elementalMastery: number;
  reactionBonusPct: number;
  enemyResPct: number;
  preReactionHitDmg?: number;
}

export interface GenshinReactionResult {
  valid: boolean;
  error?: string;
  errorField?: 'characterLevel' | 'elementalMastery' | 'reactionBonusPct' | 'enemyResPct' | 'preReactionHitDmg';
  reaction: GenshinReactionMeta;
  characterLevelUsed: number;
  emUsed: number;
  reactionBonusPctUsed: number;
  enemyResPctUsed: number;
  preReactionHitDmgUsed: number;
  levelBaseDamage: number;
  emBonusFraction: number;
  emBonusPct: number;
  emFactor: number;
  reactionBonusFraction: number;
  totalScaleFactor: number;
  totalAmplifyingMultiplier: number;
  resMult: number;
  resBranchLabel: string;
  damageAtZeroEm: number;
  finalDamage: number;
  emDamageGain: number;
  emShareOfTotalPct: number;
  diminishingReturns: EmMilestoneRow[];
}

export function calculateGenshinReaction(input: GenshinReactionInput): GenshinReactionResult {
  const reaction =
    GENSHIN_REACTIONS.find((r) => r.id === input.reactionId) ?? GENSHIN_REACTIONS[0];
  const diminishingReturns = getEmDiminishingReturnsTable(reaction.family);

  const makeInvalid = (
    error: string,
    errorField: GenshinReactionResult['errorField']
  ): GenshinReactionResult => ({
    valid: false,
    error,
    errorField,
    reaction,
    characterLevelUsed: 90,
    emUsed: 0,
    reactionBonusPctUsed: 0,
    enemyResPctUsed: 10,
    preReactionHitDmgUsed: 10000,
    levelBaseDamage: getLevelBaseDamage(90),
    emBonusFraction: 0,
    emBonusPct: 0,
    emFactor: 1,
    reactionBonusFraction: 0,
    totalScaleFactor: 1,
    totalAmplifyingMultiplier: reaction.multiplier,
    resMult: 0.9,
    resBranchLabel: '0% ≤ RES < 75%: 1 − RES',
    damageAtZeroEm: 0,
    finalDamage: 0,
    emDamageGain: 0,
    emShareOfTotalPct: 0,
    diminishingReturns,
  });

  if (
    !Number.isFinite(input.characterLevel) ||
    !Number.isInteger(input.characterLevel) ||
    input.characterLevel < 1 ||
    input.characterLevel > 90
  ) {
    return makeInvalid('Character level must be a whole number between 1 and 90.', 'characterLevel');
  }

  if (!Number.isFinite(input.elementalMastery) || input.elementalMastery < 0 || input.elementalMastery > 10000) {
    return makeInvalid('Elemental Mastery (EM) must be between 0 and 10,000.', 'elementalMastery');
  }

  if (!Number.isFinite(input.reactionBonusPct) || input.reactionBonusPct < 0 || input.reactionBonusPct > 500) {
    return makeInvalid('Reaction DMG Bonus (%) must be between 0% and 500%.', 'reactionBonusPct');
  }

  if (!Number.isFinite(input.enemyResPct) || input.enemyResPct < -100 || input.enemyResPct > 200) {
    return makeInvalid('Enemy RES (%) must be between -100% and 200%.', 'enemyResPct');
  }

  const rawPreHit = input.preReactionHitDmg ?? 10000;
  if (reaction.family === 'amplifying' && (!Number.isFinite(rawPreHit) || rawPreHit < 0)) {
    return makeInvalid('Pre-reaction triggering hit DMG must be 0 or greater.', 'preReactionHitDmg');
  }

  const characterLevelUsed = input.characterLevel;
  const emUsed = input.elementalMastery;
  const reactionBonusPctUsed = input.reactionBonusPct;
  const enemyResPctUsed = input.enemyResPct;
  const preReactionHitDmgUsed = Math.max(0, rawPreHit);

  const levelBaseDamage = getLevelBaseDamage(characterLevelUsed);
  const reactionBonusFraction = reactionBonusPctUsed / 100;
  const { resMult, branchLabel: resBranchLabel } = calculatePiecewiseResMultiplier(enemyResPctUsed);

  if (reaction.family === 'amplifying') {
    const emBonusFraction = (2.78 * emUsed) / (emUsed + 1400);
    const emBonusPct = emBonusFraction * 100;
    const emFactor = 1 + emBonusFraction;
    const totalScaleFactor = 1 + emBonusFraction + reactionBonusFraction;
    const totalAmplifyingMultiplier = reaction.multiplier * totalScaleFactor;
    const baseScaleNoEm = 1 + reactionBonusFraction;
    const damageAtZeroEm = preReactionHitDmgUsed * reaction.multiplier * baseScaleNoEm;
    const finalDamage = preReactionHitDmgUsed * totalAmplifyingMultiplier;
    const emDamageGain = finalDamage - damageAtZeroEm;
    const emShareOfTotalPct = finalDamage > 0 ? (emDamageGain / finalDamage) * 100 : 0;

    return {
      valid: true,
      reaction,
      characterLevelUsed,
      emUsed,
      reactionBonusPctUsed,
      enemyResPctUsed,
      preReactionHitDmgUsed,
      levelBaseDamage,
      emBonusFraction,
      emBonusPct,
      emFactor,
      reactionBonusFraction,
      totalScaleFactor,
      totalAmplifyingMultiplier,
      resMult,
      resBranchLabel,
      damageAtZeroEm,
      finalDamage,
      emDamageGain,
      emShareOfTotalPct,
      diminishingReturns,
    };
  }

  if (reaction.family === 'additive') {
    // Catalyze additive reaction (Aggravate 1.15× / Spread 1.25×):
    // Flat Base DMG Bonus = ReactionMult × LevelMultiplier × (1 + (5 × EM) / (EM + 1200) + Bonus%)
    const emBonusFraction = (5 * emUsed) / (emUsed + 1200);
    const emBonusPct = emBonusFraction * 100;
    const emFactor = 1 + emBonusFraction;
    const totalScaleFactor = 1 + emBonusFraction + reactionBonusFraction;
    const baseScaleNoEm = 1 + reactionBonusFraction;

    const damageAtZeroEm = reaction.multiplier * levelBaseDamage * baseScaleNoEm;
    const finalDamage = reaction.multiplier * levelBaseDamage * totalScaleFactor;
    const emDamageGain = finalDamage - damageAtZeroEm;
    const emShareOfTotalPct = finalDamage > 0 ? (emDamageGain / finalDamage) * 100 : 0;

    return {
      valid: true,
      reaction,
      characterLevelUsed,
      emUsed,
      reactionBonusPctUsed,
      enemyResPctUsed,
      preReactionHitDmgUsed,
      levelBaseDamage,
      emBonusFraction,
      emBonusPct,
      emFactor,
      reactionBonusFraction,
      totalScaleFactor,
      totalAmplifyingMultiplier: reaction.multiplier,
      resMult,
      resBranchLabel,
      damageAtZeroEm,
      finalDamage,
      emDamageGain,
      emShareOfTotalPct,
      diminishingReturns,
    };
  }

  // Transformative reaction
  const emBonusFraction = (16 * emUsed) / (emUsed + 2000);
  const emBonusPct = emBonusFraction * 100;
  const emFactor = 1 + emBonusFraction;
  const totalScaleFactor = 1 + emBonusFraction + reactionBonusFraction;
  const baseScaleNoEm = 1 + reactionBonusFraction;

  const damageAtZeroEm = reaction.multiplier * levelBaseDamage * baseScaleNoEm * resMult;
  const finalDamage = reaction.multiplier * levelBaseDamage * totalScaleFactor * resMult;
  const emDamageGain = finalDamage - damageAtZeroEm;
  const emShareOfTotalPct = finalDamage > 0 ? (emDamageGain / finalDamage) * 100 : 0;

  return {
    valid: true,
    reaction,
    characterLevelUsed,
    emUsed,
    reactionBonusPctUsed,
    enemyResPctUsed,
    preReactionHitDmgUsed,
    levelBaseDamage,
    emBonusFraction,
    emBonusPct,
    emFactor,
    reactionBonusFraction,
    totalScaleFactor,
    totalAmplifyingMultiplier: reaction.multiplier,
    resMult,
    resBranchLabel,
    damageAtZeroEm,
    finalDamage,
    emDamageGain,
    emShareOfTotalPct,
    diminishingReturns,
  };
}

function parseNumberInput(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function formatNumber(val: number, decimals = 1): string {
  const safe = Number.isFinite(val) ? val : 0;
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export default function GenshinReactionCalculator() {
  const [reactionId, setReactionId] = useState<GenshinReactionId>('hyperbloom');
  const [levelText, setLevelText] = useState<string>('90');
  const [emText, setEmText] = useState<string>('800');
  const [bonusText, setBonusText] = useState<string>('0');
  const [resText, setResText] = useState<string>('10');
  const [hitDmgText, setHitDmgText] = useState<string>('10000');

  const characterLevel = parseNumberInput(levelText);
  const elementalMastery = parseNumberInput(emText);
  const reactionBonusPct = parseNumberInput(bonusText);
  const enemyResPct = parseNumberInput(resText);
  const preReactionHitDmg = parseNumberInput(hitDmgText);

  const result = useMemo(
    () =>
      calculateGenshinReaction({
        reactionId,
        characterLevel,
        elementalMastery,
        reactionBonusPct,
        enemyResPct,
        preReactionHitDmg,
      }),
    [reactionId, characterLevel, elementalMastery, reactionBonusPct, enemyResPct, preReactionHitDmg]
  );

  const handleReset = () => {
    setReactionId('hyperbloom');
    setLevelText('90');
    setEmText('800');
    setBonusText('0');
    setResText('10');
    setHitDmgText('10000');
  };

  const amplifyingReactions = GENSHIN_REACTIONS.filter((r) => r.family === 'amplifying');
  const transformativeReactions = GENSHIN_REACTIONS.filter((r) => r.family === 'transformative');
  const additiveReactions = GENSHIN_REACTIONS.filter((r) => r.family === 'additive');
  const isAmplifying = result.reaction.family === 'amplifying';
  const isAdditive = result.reaction.family === 'additive';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Flame className="w-5 h-5 text-[var(--accent)]" />
                Reaction Parameters
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Pick a reaction family, character level, EM, bonus %, and enemy RES.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Family Selector & Plain Explanations */}
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-[var(--text-soft)]">
              1. Reaction Family
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isAmplifying || isAdditive) setReactionId('hyperbloom');
                }}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  !isAmplifying && !isAdditive
                    ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]/40'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--text)]">
                  Transformative (9)
                </div>
                <p className="text-[11px] text-[var(--muted)] mt-1 leading-snug">
                  Flat hit from Level, EM, and Enemy RES. Cannot Crit; ignores ATK &amp; DEF.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isAdditive) setReactionId('aggravate');
                }}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  isAdditive
                    ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]/40'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--text)]">
                  Catalyze (2)
                </div>
                <p className="text-[11px] text-[var(--muted)] mt-1 leading-snug">
                  Aggravate &amp; Spread add flat Base DMG from Level + EM before DMG% &amp; Crit.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isAmplifying) setReactionId('vaporize_2_0');
                }}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  isAmplifying
                    ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]/40'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--text)]">
                  Amplifying (4)
                </div>
                <p className="text-[11px] text-[var(--muted)] mt-1 leading-snug">
                  Multiplies triggering hit (1.5× or 2.0×) scaled by EM; keeps ATK &amp; Crit.
                </p>
              </button>
            </div>
          </div>

          {/* Reaction Selector */}
          <div>
            <label
              htmlFor="gi-rxn-select"
              className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5"
            >
              2. Specific Reaction
            </label>
            <select
              id="gi-rxn-select"
              value={reactionId}
              onChange={(e) => setReactionId(e.target.value as GenshinReactionId)}
              className="field w-full min-h-[44px] font-semibold cursor-pointer"
            >
              <optgroup label="Transformative (Scales with Level + EM + Enemy RES)">
                {transformativeReactions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.shortLabel}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Catalyze / Additive (Aggravate & Spread Base DMG Bonus)">
                {additiveReactions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.shortLabel}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Amplifying (Multiplies Triggering Hit by 1.5× / 2.0× + EM)">
                {amplifyingReactions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.shortLabel}
                  </option>
                ))}
              </optgroup>
            </select>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--muted)]">
              <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-medium text-[var(--text-soft)]">
                {isAmplifying ? 'Amplifying' : isAdditive ? 'Catalyze / Additive' : 'Transformative'}
              </span>
              <span>
                {result.reaction.triggerNote} • Deals {result.reaction.dmgElement} DMG
              </span>
            </div>
          </div>

          {/* Character Level + Quick Presets */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="gi-rxn-level"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Trigger Character Level (1–90)
              </label>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                Base: {formatNumber(result.levelBaseDamage, 2)}
              </span>
            </div>
            <input
              id="gi-rxn-level"
              type="number"
              inputMode="numeric"
              min={1}
              max={90}
              step={1}
              value={levelText}
              onChange={(e) => setLevelText(e.target.value)}
              aria-invalid={!result.valid && result.errorField === 'characterLevel'}
              className={`field w-full min-h-[44px] font-mono tabular-nums ${
                !result.valid && result.errorField === 'characterLevel'
                  ? 'border-rose-500/70'
                  : ''
              }`}
            />
            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {[60, 70, 80, 90].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevelText(String(lv))}
                  className={`rounded-lg border py-2 text-xs font-medium transition-colors min-h-[36px] ${
                    characterLevel === lv
                      ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  Lv {lv}
                </button>
              ))}
            </div>
          </div>

          {/* EM + Reaction Bonus % */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="gi-rxn-em"
                className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
              >
                Elemental Mastery (EM)
              </label>
              <input
                id="gi-rxn-em"
                type="number"
                inputMode="numeric"
                min={0}
                max={10000}
                step={20}
                value={emText}
                onChange={(e) => setEmText(e.target.value)}
                aria-invalid={!result.valid && result.errorField === 'elementalMastery'}
                className={`field w-full min-h-[44px] font-mono tabular-nums ${
                  !result.valid && result.errorField === 'elementalMastery'
                    ? 'border-rose-500/70'
                    : ''
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="gi-rxn-bonus"
                className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
              >
                Reaction DMG Bonus (%)
              </label>
              <input
                id="gi-rxn-bonus"
                type="number"
                inputMode="decimal"
                min={0}
                max={500}
                step={5}
                value={bonusText}
                onChange={(e) => setBonusText(e.target.value)}
                aria-invalid={!result.valid && result.errorField === 'reactionBonusPct'}
                className={`field w-full min-h-[44px] font-mono tabular-nums ${
                  !result.valid && result.errorField === 'reactionBonusPct'
                    ? 'border-rose-500/70'
                    : ''
                }`}
              />
            </div>
          </div>

          {/* Enemy RES % */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="gi-rxn-res"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Enemy RES (%)
              </label>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                Mult: {result.resMult.toFixed(3)}×
              </span>
            </div>
            <input
              id="gi-rxn-res"
              type="number"
              inputMode="decimal"
              min={-100}
              max={200}
              step={5}
              value={resText}
              onChange={(e) => setResText(e.target.value)}
              aria-invalid={!result.valid && result.errorField === 'enemyResPct'}
              className={`field w-full min-h-[44px] font-mono tabular-nums ${
                !result.valid && result.errorField === 'enemyResPct'
                  ? 'border-rose-500/70'
                  : ''
              }`}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mt-2">
              {[
                { label: '-20%', val: -20 },
                { label: '10%', val: 10 },
                { label: '30%', val: 30 },
                { label: '75%', val: 75 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => setResText(String(preset.val))}
                  className={`rounded-lg border py-2 text-xs font-medium transition-colors min-h-[36px] ${
                    enemyResPct === preset.val
                      ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {preset.label} RES
                </button>
              ))}
            </div>
          </div>

          {/* Amplifying Pre-Reaction Hit DMG Input */}
          {isAmplifying && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2">
              <label
                htmlFor="gi-rxn-hit-dmg"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Pre-Reaction Triggering Hit DMG (post-ATK, Crit, DEF &amp; RES)
              </label>
              <input
                id="gi-rxn-hit-dmg"
                type="number"
                inputMode="numeric"
                min={0}
                max={10000000}
                step={500}
                value={hitDmgText}
                onChange={(e) => setHitDmgText(e.target.value)}
                aria-invalid={!result.valid && result.errorField === 'preReactionHitDmg'}
                className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                  !result.valid && result.errorField === 'preReactionHitDmg'
                    ? 'border-rose-500/70'
                    : ''
                }`}
              />
              <p className="text-[11px] text-[var(--muted)]">
                Vaporize &amp; Melt multiply your triggering elemental hit&apos;s damage (Enemy RES is already baked into the triggering hit).
              </p>
            </div>
          )}

          {!result.valid && result.error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              {result.error}
            </div>
          )}
        </section>

        {/* Right: Outputs & Table */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Zap className="w-5 h-5 text-[var(--primary-light)]" />
              Reaction Output
            </h2>
            <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-soft)]">
              {isAmplifying ? 'Amplifying Formula' : isAdditive ? 'Catalyze Formula' : 'Transformative Formula'}
            </span>
          </div>

          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
            >
              <div className="font-semibold">Check your input values</div>
              <p className="text-xs text-rose-200/90 mt-1">{result.error}</p>
            </div>
          ) : (
            <>
              {/* Primary Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4">
                  <div className="text-xs text-[var(--text-soft)]">
                    {isAmplifying
                      ? 'Final Amplified Hit DMG'
                      : isAdditive
                      ? 'Flat Additive Base DMG Bonus'
                      : 'Final Reaction Damage'}
                  </div>
                  <div
                    data-testid="gi-rxn-final-dmg"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {formatNumber(result.finalDamage, isAmplifying ? 0 : 1)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {isAmplifying
                      ? `${result.totalAmplifyingMultiplier.toFixed(3)}× total reaction mult`
                      : isAdditive
                      ? `Added to ${result.reaction.dmgElement} Base DMG (${result.reaction.multiplier.toFixed(2)}×)`
                      : `${result.reaction.dmgElement} DMG • ${result.reaction.multiplier.toFixed(2)}× base`}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)]">EM Bonus Contribution</div>
                  <div
                    data-testid="gi-rxn-em-bonus"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--accent)] tabular-nums"
                  >
                    +{result.emBonusPct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    EM Factor: {result.emFactor.toFixed(3)}× (+{formatNumber(result.emDamageGain, 1)} DMG)
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)]">
                    {isAmplifying
                      ? 'Total Reaction Multiplier'
                      : isAdditive
                      ? 'Level Base × Reaction Mult'
                      : 'Enemy RES Multiplier'}
                  </div>
                  <div className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums">
                    {isAmplifying
                      ? `${result.totalAmplifyingMultiplier.toFixed(3)}×`
                      : isAdditive
                      ? formatNumber(result.levelBaseDamage * result.reaction.multiplier, 1)
                      : `${result.resMult.toFixed(3)}×`}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {isAmplifying
                      ? `${result.reaction.multiplier}× base × ${result.totalScaleFactor.toFixed(4)}`
                      : isAdditive
                      ? `Pre-DMG%, Crit, DEF & RES`
                      : result.resBranchLabel}
                  </div>
                </div>
              </div>

              {/* Formula Step Breakdown */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                  <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                  Step-by-Step Equation
                </div>

                {isAmplifying ? (
                  <div className="space-y-1.5 text-xs text-[var(--text-soft)] font-mono tabular-nums">
                    <p className="break-words">
                      EM Factor = 1 + 2.78 × {result.emUsed} / ({result.emUsed} + 1400) ={' '}
                      <strong className="text-[var(--text)]">
                        {result.emFactor.toFixed(4)}× (+{result.emBonusPct.toFixed(2)}%)
                      </strong>
                    </p>
                    <p className="break-words">
                      Reaction Mult = {result.reaction.multiplier} × ({result.emFactor.toFixed(4)} +{' '}
                      {result.reactionBonusFraction.toFixed(2)}) ={' '}
                      <strong className="text-[var(--primary-light)]">
                        {result.totalAmplifyingMultiplier.toFixed(4)}×
                      </strong>
                    </p>
                    <p className="break-words text-[var(--muted)]">
                      Final Hit DMG = {formatNumber(result.preReactionHitDmgUsed, 0)} ×{' '}
                      {result.totalAmplifyingMultiplier.toFixed(4)} ={' '}
                      <strong className="text-[var(--text)]">
                        {formatNumber(result.finalDamage, 1)}
                      </strong>
                    </p>
                  </div>
                ) : isAdditive ? (
                  <div className="space-y-1.5 text-xs text-[var(--text-soft)] font-mono tabular-nums">
                    <p className="break-words">
                      EM Factor = 1 + 5 × {result.emUsed} / ({result.emUsed} + 1200) ={' '}
                      <strong className="text-[var(--text)]">
                        {result.emFactor.toFixed(4)}× (+{result.emBonusPct.toFixed(2)}%)
                      </strong>
                    </p>
                    <p className="break-words">
                      Flat Base Bonus = {result.reaction.multiplier}× × {result.levelBaseDamage.toFixed(2)} (Lv{' '}
                      {result.characterLevelUsed}) × ({result.emFactor.toFixed(4)} +{' '}
                      {result.reactionBonusFraction.toFixed(2)}) ={' '}
                      <strong className="text-[var(--primary-light)]">
                        +{formatNumber(result.finalDamage, 1)} Base DMG
                      </strong>
                    </p>
                    <p className="text-[11px] text-[var(--muted)] font-sans flex items-center gap-1.5 pt-0.5">
                      <Shield className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Added to your hit&apos;s Base DMG before Elemental DMG%, Crit, DEF, and Enemy RES ({result.resMult.toFixed(3)}×). EM adds {result.emShareOfTotalPct.toFixed(1)}% of this flat bonus.
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 text-xs text-[var(--text-soft)] font-mono tabular-nums">
                    <p className="break-words">
                      EM Factor = 1 + 16 × {result.emUsed} / ({result.emUsed} + 2000) ={' '}
                      <strong className="text-[var(--text)]">
                        {result.emFactor.toFixed(4)}× (+{result.emBonusPct.toFixed(2)}%)
                      </strong>
                    </p>
                    <p className="break-words">
                      Damage = {result.reaction.multiplier}× × {result.levelBaseDamage.toFixed(2)} (Lv{' '}
                      {result.characterLevelUsed}) × ({result.emFactor.toFixed(4)} +{' '}
                      {result.reactionBonusFraction.toFixed(2)}) × {result.resMult.toFixed(4)} ={' '}
                      <strong className="text-[var(--primary-light)]">
                        {formatNumber(result.finalDamage, 1)}
                      </strong>
                    </p>
                    <p className="text-[11px] text-[var(--muted)] font-sans flex items-center gap-1.5 pt-0.5">
                      <Shield className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        EM accounts for {result.emShareOfTotalPct.toFixed(1)}% of total output (0 EM baseline:{' '}
                        {formatNumber(result.damageAtZeroEm, 1)} DMG).
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* EM Diminishing Returns Reference */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    EM Diminishing Returns ({isAmplifying ? 'Amplifying' : isAdditive ? 'Catalyze / Additive' : 'Transformative'} Curve)
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    Click an EM benchmark to test
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {result.diminishingReturns.map((row) => (
                    <button
                      key={row.em}
                      type="button"
                      onClick={() => setEmText(String(row.em))}
                      className={`rounded-lg border p-2.5 text-left transition-colors ${
                        result.emUsed === row.em
                          ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)]/40'
                      }`}
                    >
                      <div className="text-[11px] font-medium text-[var(--muted)] tabular-nums">
                        {row.em} EM
                      </div>
                      <div className="text-sm font-bold font-mono text-[var(--text)] tabular-nums">
                        +{row.bonusPct.toFixed(1)}%
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-soft)] tabular-nums">
                        {row.factor.toFixed(3)}× factor
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                  EM has diminishing returns — there is no hard cap, but each extra point adds less bonus % at high EM (e.g., 0→200 EM gives a larger marginal jump than 500→1000 EM).
                </p>
              </div>

              {/* Level Base Damage Reference Table (Lv 1–90) */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                    <Layers className="w-4 h-4 text-[var(--primary-light)]" />
                    Character Level Base Damage Table (Lv 1–90)
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    Exact per-level game table (Lv {result.characterLevelUsed}: {result.levelBaseDamage.toFixed(2)})
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {LEVEL_BASE_DAMAGE_TABLE.map((row) => {
                    const isActive =
                      result.characterLevelUsed === row.level ||
                      (row.level < 90 &&
                        result.characterLevelUsed > row.level &&
                        result.characterLevelUsed < row.level + 10);
                    return (
                      <button
                        key={row.level}
                        type="button"
                        onClick={() => setLevelText(String(row.level))}
                        className={`rounded-lg border p-2.5 text-left transition-colors min-h-[44px] ${
                          result.characterLevelUsed === row.level
                            ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                            : isActive
                            ? 'border-[var(--primary)]/40 bg-[var(--bg)]'
                            : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]/40'
                        }`}
                      >
                        <div className="text-[11px] font-medium text-[var(--muted)]">
                          Lv {row.level}
                        </div>
                        <div className="text-sm font-bold font-mono tabular-nums text-[var(--text)]">
                          {row.baseDamage.toFixed(2)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
