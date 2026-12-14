/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Calculator, Flame, RotateCcw, ShieldCheck, Swords } from 'lucide-react';

export type AmplifyingReaction =
  | 'none'
  | 'vaporize_1_5'
  | 'vaporize_2_0'
  | 'melt_1_5'
  | 'melt_2_0';

export interface GenshinDamageInput {
  totalAtk: number;
  talentPct: number;
  flatDmgBonus: number;
  dmgBonusPct: number;
  critRatePct: number;
  critDmgPct: number;
  charLevel: number;
  enemyLevel: number;
  enemyResPct: number;
  defReductionPct: number;
  defIgnorePct: number;
  reaction: AmplifyingReaction;
  elementalMastery: number;
}

export interface GenshinDamageResult {
  atkUsed: number;
  talentPctUsed: number;
  flatBonusUsed: number;
  dmgBonusPctUsed: number;
  critRateUsed: number;
  critDmgPctUsed: number;
  charLevelUsed: number;
  enemyLevelUsed: number;
  enemyResPctUsed: number;
  defReductionPctUsed: number;
  defIgnorePctUsed: number;
  emUsed: number;
  baseDmg: number;
  dmgBonusMult: number;
  defNumerator: number;
  defDenominator: number;
  defMult: number;
  resBranchLabel: string;
  resMult: number;
  reactionBase: number;
  reactionLabel: string;
  emBonusPct: number;
  reactionMult: number;
  critMult: number;
  avgCritMult: number;
  nonCritDmg: number;
  critDmg: number;
  averageDmg: number;
}

const REACTION_OPTIONS: { id: AmplifyingReaction; label: string; shortLabel: string; base: number }[] = [
  { id: 'none', label: 'No Amplifying Reaction (1.0×)', shortLabel: 'None', base: 1 },
  { id: 'vaporize_1_5', label: 'Vaporize — Pyro on Hydro (1.5×)', shortLabel: 'Vaporize (1.5×)', base: 1.5 },
  { id: 'vaporize_2_0', label: 'Vaporize — Hydro on Pyro (2.0×)', shortLabel: 'Vaporize (2.0×)', base: 2.0 },
  { id: 'melt_1_5', label: 'Melt — Cryo on Pyro (1.5×)', shortLabel: 'Melt (1.5×)', base: 1.5 },
  { id: 'melt_2_0', label: 'Melt — Pyro on Cryo (2.0×)', shortLabel: 'Melt (2.0×)', base: 2.0 },
];

function sanitizeNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function calculateGenshinDamage(input: GenshinDamageInput): GenshinDamageResult {
  const atkUsed = sanitizeNumber(input.totalAtk, 0, 1_000_000, 0);
  const talentPctUsed = sanitizeNumber(input.talentPct, 0, 1000, 0);
  const flatBonusUsed = sanitizeNumber(input.flatDmgBonus, 0, 1_000_000, 0);
  const dmgBonusPctUsed = sanitizeNumber(input.dmgBonusPct, 0, 1000, 0);
  const critRateUsed = sanitizeNumber(input.critRatePct, 0, 100, 0);
  const critDmgPctUsed = sanitizeNumber(input.critDmgPct, 0, 1000, 0);
  const charLevelUsed = Math.round(sanitizeNumber(input.charLevel, 1, 100, 90));
  const enemyLevelUsed = Math.round(sanitizeNumber(input.enemyLevel, 1, 100, 90));
  const enemyResPctUsed = sanitizeNumber(input.enemyResPct, -100, 200, 10);
  const defReductionPctUsed = sanitizeNumber(input.defReductionPct, 0, 100, 0);
  const defIgnorePctUsed = sanitizeNumber(input.defIgnorePct, 0, 100, 0);
  const emUsed = sanitizeNumber(input.elementalMastery, 0, 10_000, 0);

  const baseDmg = atkUsed * (talentPctUsed / 100) + flatBonusUsed;
  const dmgBonusMult = 1 + dmgBonusPctUsed / 100;

  const defRed = defReductionPctUsed / 100;
  const defIgn = defIgnorePctUsed / 100;
  const defNumerator = charLevelUsed + 100;
  const defDenominator = defNumerator + (enemyLevelUsed + 100) * (1 - defRed) * (1 - defIgn);
  const defMult = defDenominator > 0 ? defNumerator / defDenominator : 1;

  const res = enemyResPctUsed / 100;
  let resMult: number;
  let resBranchLabel: string;
  if (res < 0) {
    resMult = 1 - res / 2;
    resBranchLabel = 'RES < 0% (Shredded): 1 − RES / 2';
  } else if (res < 0.75) {
    resMult = 1 - res;
    resBranchLabel = '0% ≤ RES < 75%: 1 − RES';
  } else {
    resMult = 1 / (1 + 4 * res);
    resBranchLabel = 'RES ≥ 75%: 1 / (1 + 4 × RES)';
  }

  const reactionInfo =
    REACTION_OPTIONS.find((opt) => opt.id === input.reaction) ?? REACTION_OPTIONS[0];
  const reactionBase = reactionInfo.base;
  const emBonusFraction = (2.78 * emUsed) / (emUsed + 1400);
  const emBonusPct = reactionBase > 1 ? emBonusFraction * 100 : 0;
  const reactionMult = reactionBase > 1 ? reactionBase * (1 + emBonusFraction) : 1;

  const critDmgFraction = critDmgPctUsed / 100;
  const critMult = 1 + critDmgFraction;
  const avgCritMult = 1 + (critRateUsed / 100) * critDmgFraction;

  const preCritDmg = baseDmg * dmgBonusMult * defMult * resMult * reactionMult;
  const nonCritDmg = preCritDmg;
  const critDmg = preCritDmg * critMult;
  const averageDmg = preCritDmg * avgCritMult;

  return {
    atkUsed,
    talentPctUsed,
    flatBonusUsed,
    dmgBonusPctUsed,
    critRateUsed,
    critDmgPctUsed,
    charLevelUsed,
    enemyLevelUsed,
    enemyResPctUsed,
    defReductionPctUsed,
    defIgnorePctUsed,
    emUsed,
    baseDmg,
    dmgBonusMult,
    defNumerator,
    defDenominator,
    defMult,
    resBranchLabel,
    resMult,
    reactionBase,
    reactionLabel: reactionInfo.shortLabel,
    emBonusPct,
    reactionMult,
    critMult,
    avgCritMult,
    nonCritDmg,
    critDmg,
    averageDmg,
  };
}

function formatDamage(val: number): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const hasDecimals = Math.abs(safeVal - Math.round(safeVal)) > 1e-6;
  return safeVal.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 1 : 0,
    maximumFractionDigits: 1,
  });
}

function formatFactor(val: number, decimals = 4): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  return Number(safeVal.toFixed(decimals)).toString();
}

export default function GenshinDamageCalculator() {
  const [totalAtk, setTotalAtk] = useState<number>(2000);
  const [talentPct, setTalentPct] = useState<number>(100);
  const [flatDmgBonus, setFlatDmgBonus] = useState<number>(0);
  const [dmgBonusPct, setDmgBonusPct] = useState<number>(50);
  const [critRatePct, setCritRatePct] = useState<number>(50);
  const [critDmgPct, setCritDmgPct] = useState<number>(150);
  const [charLevel, setCharLevel] = useState<number>(90);
  const [enemyLevel, setEnemyLevel] = useState<number>(90);
  const [enemyResPct, setEnemyResPct] = useState<number>(10);
  const [defReductionPct, setDefReductionPct] = useState<number>(0);
  const [defIgnorePct, setDefIgnorePct] = useState<number>(0);
  const [reaction, setReaction] = useState<AmplifyingReaction>('none');
  const [elementalMastery, setElementalMastery] = useState<number>(0);

  const handleReset = () => {
    setTotalAtk(2000);
    setTalentPct(100);
    setFlatDmgBonus(0);
    setDmgBonusPct(50);
    setCritRatePct(50);
    setCritDmgPct(150);
    setCharLevel(90);
    setEnemyLevel(90);
    setEnemyResPct(10);
    setDefReductionPct(0);
    setDefIgnorePct(0);
    setReaction('none');
    setElementalMastery(0);
  };

  const result = useMemo(
    () =>
      calculateGenshinDamage({
        totalAtk,
        talentPct,
        flatDmgBonus,
        dmgBonusPct,
        critRatePct,
        critDmgPct,
        charLevel,
        enemyLevel,
        enemyResPct,
        defReductionPct,
        defIgnorePct,
        reaction,
        elementalMastery,
      }),
    [
      totalAtk,
      talentPct,
      flatDmgBonus,
      dmgBonusPct,
      critRatePct,
      critDmgPct,
      charLevel,
      enemyLevel,
      enemyResPct,
      defReductionPct,
      defIgnorePct,
      reaction,
      elementalMastery,
    ]
  );

  const parseAndClampFloat = (raw: string, min: number, max: number, fallback: number): number => {
    const parsed = parseFloat(raw);
    return sanitizeNumber(parsed, min, max, fallback);
  };

  const parseAndClampInt = (raw: string, min: number, max: number, fallback: number): number => {
    const parsed = parseInt(raw, 10);
    return Math.round(sanitizeNumber(parsed, min, max, fallback));
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Genshin Impact Outbound Damage Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Calculates Non-Crit, Crit, and Average outgoing DMG using character stats, Talent scaling, Elemental/Physical DMG Bonus, enemy Level &amp; DEF Shred/Ignore, piecewise Elemental RES, and Vaporize/Melt Elemental Mastery scaling.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 w-full sm:w-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Character Attack & Crit Stats */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Swords className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span>Character Attributes &amp; Talent Scaling</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 min-w-0">
              <label htmlFor="gi-dmg-atk" className="text-xs font-semibold text-[var(--text-soft)] block">
                Total ATK
              </label>
              <input
                id="gi-dmg-atk"
                type="number"
                inputMode="decimal"
                min={0}
                max={1000000}
                step={50}
                value={totalAtk}
                onChange={(e) => setTotalAtk(parseAndClampFloat(e.target.value, 0, 1_000_000, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-talent"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Talent Multiplier (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–1000%</span>
              </label>
              <input
                id="gi-dmg-talent"
                type="number"
                inputMode="decimal"
                min={0}
                max={1000}
                step={10}
                value={talentPct}
                onChange={(e) => setTalentPct(parseAndClampFloat(e.target.value, 0, 1000, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label htmlFor="gi-dmg-flat" className="text-xs font-semibold text-[var(--text-soft)] block">
                Flat DMG Bonus
              </label>
              <input
                id="gi-dmg-flat"
                type="number"
                inputMode="decimal"
                min={0}
                max={1000000}
                step={100}
                value={flatDmgBonus}
                onChange={(e) => setFlatDmgBonus(parseAndClampFloat(e.target.value, 0, 1_000_000, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-bonus"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Elemental / DMG Bonus (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–1000%</span>
              </label>
              <input
                id="gi-dmg-bonus"
                type="number"
                inputMode="decimal"
                min={0}
                max={1000}
                step={1}
                value={dmgBonusPct}
                onChange={(e) => setDmgBonusPct(parseAndClampFloat(e.target.value, 0, 1000, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-crit-rate"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>CRIT Rate (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–100%</span>
              </label>
              <input
                id="gi-dmg-crit-rate"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step={1}
                value={critRatePct}
                onChange={(e) => setCritRatePct(parseAndClampFloat(e.target.value, 0, 100, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-crit-dmg"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>CRIT DMG (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–1000%</span>
              </label>
              <input
                id="gi-dmg-crit-dmg"
                type="number"
                inputMode="decimal"
                min={0}
                max={1000}
                step={5}
                value={critDmgPct}
                onChange={(e) => setCritDmgPct(parseAndClampFloat(e.target.value, 0, 1000, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Enemy Defenses & Amplifying Reaction */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Calculator className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>Enemy DEF, RES &amp; Elemental Reaction</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-char-lv"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Character Level</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">1–100</span>
              </label>
              <input
                id="gi-dmg-char-lv"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                step={1}
                value={charLevel}
                onChange={(e) => setCharLevel(parseAndClampInt(e.target.value, 1, 100, 1))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-enemy-lv"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Enemy Level</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">1–100</span>
              </label>
              <input
                id="gi-dmg-enemy-lv"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                step={1}
                value={enemyLevel}
                onChange={(e) => setEnemyLevel(parseAndClampInt(e.target.value, 1, 100, 1))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-def-red"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>DEF Reduction (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–100%</span>
              </label>
              <input
                id="gi-dmg-def-red"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step={5}
                value={defReductionPct}
                onChange={(e) => setDefReductionPct(parseAndClampFloat(e.target.value, 0, 100, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-def-ign"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>DEF Ignore (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–100%</span>
              </label>
              <input
                id="gi-dmg-def-ign"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step={5}
                value={defIgnorePct}
                onChange={(e) => setDefIgnorePct(parseAndClampFloat(e.target.value, 0, 100, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-enemy-res"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Enemy RES (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                  {formatFactor(result.resMult)}×
                </span>
              </label>
              <input
                id="gi-dmg-enemy-res"
                type="number"
                inputMode="decimal"
                min={-100}
                max={200}
                step={5}
                value={enemyResPct}
                onChange={(e) => setEnemyResPct(parseAndClampFloat(e.target.value, -100, 200, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gi-dmg-em"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Elemental Mastery (EM)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                  {reaction === 'none' ? 'Inactive' : `+${result.emBonusPct.toFixed(1)}%`}
                </span>
              </label>
              <input
                id="gi-dmg-em"
                type="number"
                inputMode="numeric"
                min={0}
                max={10000}
                step={20}
                value={elementalMastery}
                onChange={(e) => setElementalMastery(parseAndClampFloat(e.target.value, 0, 10000, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <label
              htmlFor="gi-dmg-reaction"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>Amplifying Reaction</span>
            </label>
            <select
              id="gi-dmg-reaction"
              value={reaction}
              onChange={(e) => setReaction(e.target.value as AmplifyingReaction)}
              className="field w-full px-3.5 py-2.5 text-sm font-semibold text-[var(--text)] focus:outline-none cursor-pointer"
            >
              {REACTION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Primary Damage Outputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Non-Crit Damage
          </span>
          <div
            data-testid="genshin-noncrit-dmg"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)] break-words"
          >
            {formatDamage(result.nonCritDmg)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            CRIT Multiplier: 1×
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--accent)]/60 rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Crit Damage
          </span>
          <div
            data-testid="genshin-crit-dmg"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--accent)] break-words"
          >
            {formatDamage(result.critDmg)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            CRIT Multiplier: {formatFactor(result.critMult, 3)}×
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--primary)]/70 rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Average Damage ({result.critRateUsed}% CRIT Rate)
          </span>
          <div
            data-testid="genshin-avg-dmg"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)] break-words"
          >
            {formatDamage(result.averageDmg)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            Expected CRIT Mult: {formatFactor(result.avgCritMult, 4)}×
          </div>
        </div>
      </div>

      {/* Step-by-Step Multiplier Breakdown */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">
          Step-by-Step Damage Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-soft)]">1. Base Damage</span>
              <span className="font-mono font-bold tabular-nums text-[var(--text)]">
                {formatDamage(result.baseDmg)}
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              ({result.atkUsed} × {result.talentPctUsed}%) + {result.flatBonusUsed} = {formatDamage(result.baseDmg)}
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-soft)]">2. DMG Bonus Multiplier</span>
              <span className="font-mono font-bold tabular-nums text-[var(--primary-light)]">
                {formatFactor(result.dmgBonusMult)}×
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              1 + ({result.dmgBonusPctUsed}% / 100) = {formatFactor(result.dmgBonusMult)}×
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-soft)]">3. Enemy DEF Multiplier</span>
              <span className="font-mono font-bold tabular-nums text-[var(--text)]">
                {formatFactor(result.defMult)}×
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              ({result.charLevelUsed}+100) / (({result.charLevelUsed}+100) + ({result.enemyLevelUsed}+100) × (1−{result.defReductionPctUsed}%) × (1−{result.defIgnorePctUsed}%)) = {result.defNumerator} / {formatFactor(result.defDenominator, 2)} = {formatFactor(result.defMult)}×
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-soft)]">4. Enemy RES Multiplier</span>
              <span className="font-mono font-bold tabular-nums text-[var(--text)]">
                {formatFactor(result.resMult)}×
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              {result.resBranchLabel} → {formatFactor(result.resMult)}×
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-soft)]">5. Reaction Multiplier</span>
              <span className="font-mono font-bold tabular-nums text-[var(--accent)]">
                {formatFactor(result.reactionMult)}×
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              {result.reactionBase > 1
                ? `${result.reactionLabel}: ${result.reactionBase} × (1 + 2.78 × ${result.emUsed} / (${result.emUsed} + 1400)) = ${formatFactor(result.reactionMult)}×`
                : 'No Amplifying Reaction → 1×'}
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-soft)]">6. Final CRIT &amp; Average Equation</span>
              <span className="font-mono font-bold tabular-nums text-[var(--accent)]">
                {formatFactor(result.critMult, 3)}× / {formatFactor(result.avgCritMult, 4)}×
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              Non-Crit: {formatDamage(result.baseDmg)} × {formatFactor(result.dmgBonusMult)} × {formatFactor(result.defMult)} × {formatFactor(result.resMult)} × {formatFactor(result.reactionMult)} = {formatDamage(result.nonCritDmg)} | Crit: {formatDamage(result.critDmg)} | Avg: {formatDamage(result.averageDmg)}
            </p>
          </div>
        </div>
      </div>

      {/* Exact Formula Reference */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed min-w-0">
          <p>
            <strong className="text-[var(--text)]">Genshin Damage Formula:</strong>{' '}
            <span className="font-mono break-words">
              DMG = (Total ATK × Talent% + Flat DMG Bonus) × (1 + DMG Bonus%) × CRIT Multiplier × DEF Multiplier × RES Multiplier × Reaction Multiplier
            </span>
          </p>
          <p className="text-[11px] font-mono text-[var(--muted)] break-words">
            DEF = (Char Lv + 100) / ((Char Lv + 100) + (Enemy Lv + 100) × (1 − DEF Reduction%) × (1 − DEF Ignore%)) • RES: &lt;0% → 1 − RES/2; 0–75% → 1 − RES; ≥75% → 1 / (1 + 4 × RES)
          </p>
        </div>
      </div>
    </div>
  );
}
