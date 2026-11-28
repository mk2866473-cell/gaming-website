/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { RotateCcw, Info } from 'lucide-react';

export const ZZZ_LEVEL_FACTORS: Readonly<Record<number, number>> = {
  1: 50,
  2: 54,
  3: 58,
  4: 62,
  5: 66,
  6: 71,
  7: 76,
  8: 82,
  9: 88,
  10: 94,
  11: 100,
  12: 107,
  13: 114,
  14: 121,
  15: 129,
  16: 137,
  17: 145,
  18: 153,
  19: 162,
  20: 172,
  21: 181,
  22: 191,
  23: 201,
  24: 211,
  25: 222,
  26: 233,
  27: 245,
  28: 256,
  29: 268,
  30: 281,
  31: 293,
  32: 306,
  33: 319,
  34: 333,
  35: 347,
  36: 361,
  37: 375,
  38: 390,
  39: 405,
  40: 421,
  41: 436,
  42: 452,
  43: 469,
  44: 485,
  45: 502,
  46: 519,
  47: 537,
  48: 555,
  49: 573,
  50: 592,
  51: 610,
  52: 629,
  53: 649,
  54: 669,
  55: 689,
  56: 709,
  57: 730,
  58: 751,
  59: 772,
  60: 794
};

export function getZzzLevelFactor(level: number): number {
  const clamped = Math.max(1, Math.min(60, Math.round(Number.isFinite(level) ? level : 60)));
  return ZZZ_LEVEL_FACTORS[clamped] ?? 794;
}

export interface ZzzDamageResult {
  levelFactor: number;
  baseDmg: number;
  dmgBonusMult: number;
  critMultNonCrit: number;
  critMultCrit: number;
  critMultAverage: number;
  effectiveEnemyDef: number;
  defMult: number;
  resMult: number;
  dmgTakenMult: number;
  stunnedMult: number;
  nonCritDmg: number;
  critHitDmg: number;
  averageDmg: number;
}

export function calculateZzzAgentDamage(params: {
  atk: number;
  skillPercent: number;
  dmgBonusPercent: number;
  critRatePercent: number;
  critDmgPercent: number;
  attackerLevel: number;
  enemyDef: number;
  penRatioPercent: number;
  flatPen: number;
  enemyResPercent: number;
  resReductionPercent: number;
  resIgnorePercent: number;
  dmgTakenIncreasePercent: number;
  dmgTakenReductionPercent: number;
  stunnedMultPercent: number;
}): ZzzDamageResult {
  const atk = Math.max(0, Number.isFinite(params.atk) ? params.atk : 0);
  const skillFactor = Math.max(0, (Number.isFinite(params.skillPercent) ? params.skillPercent : 0) / 100);
  const baseDmg = atk * skillFactor;

  const dmgBonusMult = 1 + (Number.isFinite(params.dmgBonusPercent) ? params.dmgBonusPercent : 0) / 100;

  const critRate = Math.min(1, Math.max(0, (Number.isFinite(params.critRatePercent) ? params.critRatePercent : 0) / 100));
  const critDmg = Math.max(0, (Number.isFinite(params.critDmgPercent) ? params.critDmgPercent : 0) / 100);
  const critMultNonCrit = 1;
  const critMultCrit = 1 + critDmg;
  const critMultAverage = 1 + critRate * critDmg;

  const levelFactor = getZzzLevelFactor(params.attackerLevel);
  const enemyDef = Math.max(0, Number.isFinite(params.enemyDef) ? params.enemyDef : 0);
  const penRatio = Math.min(1, Math.max(0, (Number.isFinite(params.penRatioPercent) ? params.penRatioPercent : 0) / 100));
  const flatPen = Math.max(0, Number.isFinite(params.flatPen) ? params.flatPen : 0);

  const effectiveEnemyDef = Math.max(enemyDef * (1 - penRatio) - flatPen, 0);
  const defMult = levelFactor / (effectiveEnemyDef + levelFactor);

  const resMult =
    1 -
    (Number.isFinite(params.enemyResPercent) ? params.enemyResPercent : 0) / 100 +
    (Number.isFinite(params.resReductionPercent) ? params.resReductionPercent : 0) / 100 +
    (Number.isFinite(params.resIgnorePercent) ? params.resIgnorePercent : 0) / 100;

  const dmgTakenMult =
    1 +
    (Number.isFinite(params.dmgTakenIncreasePercent) ? params.dmgTakenIncreasePercent : 0) / 100 -
    (Number.isFinite(params.dmgTakenReductionPercent) ? params.dmgTakenReductionPercent : 0) / 100;

  const stunnedMult = Math.max(0, (Number.isFinite(params.stunnedMultPercent) ? params.stunnedMultPercent : 100) / 100);

  const clean = (n: number) => Math.round(n * 1e6) / 1e6;

  const nonCritDmg = clean(baseDmg * dmgBonusMult * critMultNonCrit * defMult * resMult * dmgTakenMult * stunnedMult);
  const critHitDmg = clean(baseDmg * dmgBonusMult * critMultCrit * defMult * resMult * dmgTakenMult * stunnedMult);
  const averageDmg = clean(baseDmg * dmgBonusMult * critMultAverage * defMult * resMult * dmgTakenMult * stunnedMult);

  return {
    levelFactor,
    baseDmg: clean(baseDmg),
    dmgBonusMult: clean(dmgBonusMult),
    critMultNonCrit: clean(critMultNonCrit),
    critMultCrit: clean(critMultCrit),
    critMultAverage: clean(critMultAverage),
    effectiveEnemyDef: clean(effectiveEnemyDef),
    defMult: clean(defMult),
    resMult: clean(resMult),
    dmgTakenMult: clean(dmgTakenMult),
    stunnedMult: clean(stunnedMult),
    nonCritDmg,
    critHitDmg,
    averageDmg
  };
}

function formatZzzDamage(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 100) / 100;
  return rounded.toLocaleString(undefined, {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2
  });
}

const LEVELS_1_TO_60 = Array.from({ length: 60 }, (_, idx) => idx + 1);

export default function ZzzAgentDamageCalculator() {
  const [atk, setAtk] = useState<number>(3000);
  const [skillPercent, setSkillPercent] = useState<number>(200);
  const [dmgBonusPercent, setDmgBonusPercent] = useState<number>(50);
  const [critRatePercent, setCritRatePercent] = useState<number>(60);
  const [critDmgPercent, setCritDmgPercent] = useState<number>(150);
  const [attackerLevel, setAttackerLevel] = useState<number>(60);

  const [enemyDef, setEnemyDef] = useState<number>(794);
  const [penRatioPercent, setPenRatioPercent] = useState<number>(0);
  const [flatPen, setFlatPen] = useState<number>(0);

  const [enemyResPercent, setEnemyResPercent] = useState<number>(20);
  const [resReductionPercent, setResReductionPercent] = useState<number>(0);
  const [resIgnorePercent, setResIgnorePercent] = useState<number>(0);

  const [dmgTakenIncreasePercent, setDmgTakenIncreasePercent] = useState<number>(10);
  const [dmgTakenReductionPercent, setDmgTakenReductionPercent] = useState<number>(0);
  const [stunnedMultPercent, setStunnedMultPercent] = useState<number>(100);

  const result = useMemo(
    () =>
      calculateZzzAgentDamage({
        atk,
        skillPercent,
        dmgBonusPercent,
        critRatePercent,
        critDmgPercent,
        attackerLevel,
        enemyDef,
        penRatioPercent,
        flatPen,
        enemyResPercent,
        resReductionPercent,
        resIgnorePercent,
        dmgTakenIncreasePercent,
        dmgTakenReductionPercent,
        stunnedMultPercent
      }),
    [
      atk,
      skillPercent,
      dmgBonusPercent,
      critRatePercent,
      critDmgPercent,
      attackerLevel,
      enemyDef,
      penRatioPercent,
      flatPen,
      enemyResPercent,
      resReductionPercent,
      resIgnorePercent,
      dmgTakenIncreasePercent,
      dmgTakenReductionPercent,
      stunnedMultPercent
    ]
  );

  const handleReset = () => {
    setAtk(3000);
    setSkillPercent(200);
    setDmgBonusPercent(50);
    setCritRatePercent(60);
    setCritDmgPercent(150);
    setAttackerLevel(60);
    setEnemyDef(794);
    setPenRatioPercent(0);
    setFlatPen(0);
    setEnemyResPercent(20);
    setResReductionPercent(0);
    setResIgnorePercent(0);
    setDmgTakenIncreasePercent(10);
    setDmgTakenReductionPercent(0);
    setStunnedMultPercent(100);
  };

  return (
    <div className="space-y-6">
      {/* Scope & Reset Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-xs">
        <div className="flex items-start gap-2 text-[var(--text-soft)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            Direct / Standard DMG only (manual stats). Enemy DEF at level 1 is usually 36–60 and scales with the same pattern as the Agent Level Factor.
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Offense & CRIT Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-atk" className="text-xs font-semibold text-[var(--text-soft)] block">
            Agent ATK
          </label>
          <input
            id="zzz-atk"
            aria-label="Agent ATK"
            type="number"
            min="0"
            step="1"
            value={atk}
            onChange={(e) => setAtk(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-skill-pct" className="text-xs font-semibold text-[var(--text-soft)] block">
            Skill Multiplier (%)
          </label>
          <input
            id="zzz-skill-pct"
            aria-label="Skill multiplier percentage"
            type="number"
            min="0"
            step="0.1"
            value={skillPercent}
            onChange={(e) => setSkillPercent(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-dmg-bonus" className="text-xs font-semibold text-[var(--text-soft)] block">
            Total DMG Bonus (%)
          </label>
          <input
            id="zzz-dmg-bonus"
            aria-label="Total DMG Bonus percentage"
            type="number"
            step="0.1"
            value={dmgBonusPercent}
            onChange={(e) => setDmgBonusPercent(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-crit-rate" className="text-xs font-semibold text-[var(--text-soft)] block">
            CRIT Rate (%)
          </label>
          <input
            id="zzz-crit-rate"
            aria-label="CRIT Rate percentage"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={critRatePercent}
            onChange={(e) => setCritRatePercent(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-crit-dmg" className="text-xs font-semibold text-[var(--text-soft)] block">
            CRIT DMG (%)
          </label>
          <input
            id="zzz-crit-dmg"
            aria-label="CRIT DMG percentage"
            type="number"
            min="0"
            step="0.1"
            value={critDmgPercent}
            onChange={(e) => setCritDmgPercent(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Crit adds +CRIT DMG% (e.g. 150% = 2.5× crit)
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-attacker-level" className="text-xs font-semibold text-[var(--text-soft)] block">
            Attacker Level (1–60)
          </label>
          <select
            id="zzz-attacker-level"
            aria-label="Attacker level"
            value={attackerLevel}
            onChange={(e) => setAttackerLevel(parseInt(e.target.value, 10) || 60)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          >
            {LEVELS_1_TO_60.map((lvl) => (
              <option key={lvl} value={lvl}>
                Level {lvl} (Factor: {ZZZ_LEVEL_FACTORS[lvl]})
              </option>
            ))}
          </select>
        </div>

        {/* Enemy DEF & PEN */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-enemy-def" className="text-xs font-semibold text-[var(--text-soft)] block">
            Enemy DEF
          </label>
          <input
            id="zzz-enemy-def"
            aria-label="Enemy DEF"
            type="number"
            min="0"
            step="1"
            value={enemyDef}
            onChange={(e) => setEnemyDef(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-pen-ratio" className="text-xs font-semibold text-[var(--text-soft)] block">
            PEN Ratio (%)
          </label>
          <input
            id="zzz-pen-ratio"
            aria-label="PEN Ratio percentage"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={penRatioPercent}
            onChange={(e) => setPenRatioPercent(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-flat-pen" className="text-xs font-semibold text-[var(--text-soft)] block">
            Flat PEN
          </label>
          <input
            id="zzz-flat-pen"
            aria-label="Flat PEN"
            type="number"
            min="0"
            step="1"
            value={flatPen}
            onChange={(e) => setFlatPen(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        {/* Enemy RES */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-enemy-res" className="text-xs font-semibold text-[var(--text-soft)] block">
            Enemy RES (%)
          </label>
          <input
            id="zzz-enemy-res"
            aria-label="Enemy resistance percentage"
            type="number"
            step="0.1"
            value={enemyResPercent}
            onChange={(e) => setEnemyResPercent(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-res-reduction" className="text-xs font-semibold text-[var(--text-soft)] block">
            RES Reduction (%)
          </label>
          <input
            id="zzz-res-reduction"
            aria-label="RES Reduction percentage"
            type="number"
            step="0.1"
            value={resReductionPercent}
            onChange={(e) => setResReductionPercent(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-res-ignore" className="text-xs font-semibold text-[var(--text-soft)] block">
            RES Ignore (%)
          </label>
          <input
            id="zzz-res-ignore"
            aria-label="RES Ignore percentage"
            type="number"
            step="0.1"
            value={resIgnorePercent}
            onChange={(e) => setResIgnorePercent(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        {/* DMG Taken & Stunned Multiplier */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-dmg-taken-inc" className="text-xs font-semibold text-[var(--text-soft)] block">
            DMG Taken Increase (%)
          </label>
          <input
            id="zzz-dmg-taken-inc"
            aria-label="DMG Taken Increase percentage"
            type="number"
            step="0.1"
            value={dmgTakenIncreasePercent}
            onChange={(e) => setDmgTakenIncreasePercent(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-dmg-taken-red" className="text-xs font-semibold text-[var(--text-soft)] block">
            DMG Taken Reduction (%)
          </label>
          <input
            id="zzz-dmg-taken-red"
            aria-label="DMG Taken Reduction percentage"
            type="number"
            step="0.1"
            value={dmgTakenReductionPercent}
            onChange={(e) => setDmgTakenReductionPercent(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="zzz-stunned-mult" className="text-xs font-semibold text-[var(--text-soft)] block">
            Stunned Multiplier (%)
          </label>
          <input
            id="zzz-stunned-mult"
            aria-label="Stunned multiplier percentage"
            type="number"
            min="0"
            step="1"
            value={stunnedMultPercent}
            onChange={(e) => setStunnedMultPercent(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Default 100% (un-stunned); e.g. 150% when stunned
          </span>
        </div>
      </div>

      {/* Primary Results: Non-Crit, Crit Hit, Average */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--muted)] block">Non-Crit Damage</span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {formatZzzDamage(result.nonCritDmg)}
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            CRIT Mult: {result.critMultNonCrit.toFixed(2)}×
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-cyan-500/40 rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-cyan-400 block">Crit Hit Damage</span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-400 tabular-nums">
            {formatZzzDamage(result.critHitDmg)}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
            CRIT Mult: {result.critMultCrit.toFixed(2)}×
          </span>
        </div>

        <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--primary-light)] block">Average Damage</span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {formatZzzDamage(result.averageDmg)}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
            Avg CRIT Mult: {result.critMultAverage.toFixed(2)}×
          </span>
        </div>
      </div>

      {/* Intermediate Multiplier Breakdown */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
        <div>
          <span className="text-[var(--muted)] block">Base DMG</span>
          <span className="font-mono font-bold text-[var(--text)] text-sm tabular-nums">
            {formatZzzDamage(result.baseDmg)}
          </span>
        </div>
        <div>
          <span className="text-[var(--muted)] block">DMG Bonus Mult</span>
          <span className="font-mono font-bold text-[var(--text)] text-sm tabular-nums">
            {result.dmgBonusMult.toFixed(2)}×
          </span>
        </div>
        <div>
          <span className="text-[var(--muted)] block">DEF Mult</span>
          <span className="font-mono font-bold text-[var(--primary-light)] text-sm tabular-nums">
            {result.defMult.toFixed(4)}
          </span>
        </div>
        <div>
          <span className="text-[var(--muted)] block">RES Mult</span>
          <span className="font-mono font-bold text-cyan-400 text-sm tabular-nums">
            {result.resMult.toFixed(2)}×
          </span>
        </div>
        <div>
          <span className="text-[var(--muted)] block">DMG Taken Mult</span>
          <span className="font-mono font-bold text-[var(--text)] text-sm tabular-nums">
            {result.dmgTakenMult.toFixed(2)}×
          </span>
        </div>
        <div>
          <span className="text-[var(--muted)] block">Stunned Mult</span>
          <span className="font-mono font-bold text-[var(--text)] text-sm tabular-nums">
            {result.stunnedMult.toFixed(2)}×
          </span>
        </div>
      </div>
    </div>
  );
}
