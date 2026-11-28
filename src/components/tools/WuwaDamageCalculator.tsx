/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { AlertTriangle, RotateCcw, Info } from 'lucide-react';

export interface WuwaDamageResult {
  enemyDef: number;
  computedDefModifier: number;
  defModifierUsed: number;
  isDefOverrideActive: boolean;
  resTotal: number;
  resModifier: number;
  critFactorNonCrit: number;
  critFactorCrit: number;
  critFactorExpected: number;
  nonCritDamage: number;
  critHitDamage: number;
  expectedAverageDamage: number;
}

export function calculateWuwaDamage(params: {
  totalAtk: number;
  skillMultiplierPercent: number;
  dmgBonusPercent: number;
  deepenPercent: number;
  critRatePercent: number;
  critDmgPercent: number;
  attackerLevel: number;
  enemyLevel: number;
  defIgnorePercent: number;
  enemyResPercent: number;
  resShredPercent: number;
  manualDefModifierOverride?: string | number | null;
}): WuwaDamageResult {
  const atk = Math.max(0, Number.isFinite(params.totalAtk) ? params.totalAtk : 0);
  const skillFactor = Math.max(0, (Number.isFinite(params.skillMultiplierPercent) ? params.skillMultiplierPercent : 0) / 100);
  const dmgBonusFactor = 1 + (Number.isFinite(params.dmgBonusPercent) ? params.dmgBonusPercent : 0) / 100;
  const deepenFactor = 1 + (Number.isFinite(params.deepenPercent) ? params.deepenPercent : 0) / 100;

  const critRateFraction = Math.min(1, Math.max(0, (Number.isFinite(params.critRatePercent) ? params.critRatePercent : 0) / 100));
  const critDmgFactor = Math.max(1, (Number.isFinite(params.critDmgPercent) ? params.critDmgPercent : 100) / 100);

  const attackerLv = Math.max(1, Number.isFinite(params.attackerLevel) ? params.attackerLevel : 1);
  const enemyLv = Math.max(1, Number.isFinite(params.enemyLevel) ? params.enemyLevel : 1);
  const defIgnoreFraction = Math.min(1, Math.max(0, (Number.isFinite(params.defIgnorePercent) ? params.defIgnorePercent : 0) / 100));

  const enemyDef = 8 * enemyLv + 792;
  const attackerTerm = 800 + 8 * attackerLv;
  const computedDefModifier = attackerTerm / (attackerTerm + enemyDef * (1 - defIgnoreFraction));

  let isDefOverrideActive = false;
  let defModifierUsed = computedDefModifier;
  if (params.manualDefModifierOverride !== undefined && params.manualDefModifierOverride !== null) {
    const rawStr = String(params.manualDefModifierOverride).trim();
    if (rawStr !== '') {
      const parsed = Number(rawStr);
      if (Number.isFinite(parsed) && parsed >= 0) {
        isDefOverrideActive = true;
        defModifierUsed = parsed;
      }
    }
  }

  const resTotal = ((Number.isFinite(params.enemyResPercent) ? params.enemyResPercent : 0) - (Number.isFinite(params.resShredPercent) ? params.resShredPercent : 0)) / 100;
  let resModifier = 1;
  if (resTotal < 0) {
    resModifier = 1 - resTotal / 2;
  } else if (resTotal < 0.8) {
    resModifier = 1 - resTotal;
  } else {
    resModifier = 1 / (1 + 5 * resTotal);
  }

  const critFactorNonCrit = 1;
  const critFactorCrit = critDmgFactor;
  const critFactorExpected = 1 + critRateFraction * (critDmgFactor - 1);

  const preCritDamage = atk * skillFactor * dmgBonusFactor * deepenFactor * defModifierUsed * resModifier;

  return {
    enemyDef,
    computedDefModifier,
    defModifierUsed,
    isDefOverrideActive,
    resTotal,
    resModifier,
    critFactorNonCrit,
    critFactorCrit,
    critFactorExpected,
    nonCritDamage: preCritDamage * critFactorNonCrit,
    critHitDamage: preCritDamage * critFactorCrit,
    expectedAverageDamage: preCritDamage * critFactorExpected
  };
}

function formatDamage(value: number): string {
  if (!Number.isFinite(value)) return '0.00';
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export default function WuwaDamageCalculator() {
  const [totalAtk, setTotalAtk] = useState<number>(2000);
  const [skillMultiplier, setSkillMultiplier] = useState<number>(300);
  const [dmgBonus, setDmgBonus] = useState<number>(40);
  const [deepen, setDeepen] = useState<number>(20);
  const [critRate, setCritRate] = useState<number>(70);
  const [critDmg, setCritDmg] = useState<number>(250);
  const [attackerLevel, setAttackerLevel] = useState<number>(90);
  const [enemyLevel, setEnemyLevel] = useState<number>(90);
  const [defIgnore, setDefIgnore] = useState<number>(0);
  const [enemyRes, setEnemyRes] = useState<number>(10);
  const [resShred, setResShred] = useState<number>(0);
  const [manualDefOverride, setManualDefOverride] = useState<string>('');

  const result = useMemo(
    () =>
      calculateWuwaDamage({
        totalAtk,
        skillMultiplierPercent: skillMultiplier,
        dmgBonusPercent: dmgBonus,
        deepenPercent: deepen,
        critRatePercent: critRate,
        critDmgPercent: critDmg,
        attackerLevel,
        enemyLevel,
        defIgnorePercent: defIgnore,
        enemyResPercent: enemyRes,
        resShredPercent: resShred,
        manualDefModifierOverride: manualDefOverride
      }),
    [
      totalAtk,
      skillMultiplier,
      dmgBonus,
      deepen,
      critRate,
      critDmg,
      attackerLevel,
      enemyLevel,
      defIgnore,
      enemyRes,
      resShred,
      manualDefOverride
    ]
  );

  const handleReset = () => {
    setTotalAtk(2000);
    setSkillMultiplier(300);
    setDmgBonus(40);
    setDeepen(20);
    setCritRate(70);
    setCritDmg(250);
    setAttackerLevel(90);
    setEnemyLevel(90);
    setDefIgnore(0);
    setEnemyRes(10);
    setResShred(0);
    setManualDefOverride('');
  };

  return (
    <div className="space-y-6">
      {/* Header Controls & CRIT Convention */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-xs">
        <div className="flex items-start gap-2 text-[var(--text-soft)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[var(--text)]">CRIT DMG convention:</strong> Uses the in-game stat representing total damage of a critical hit (250% means a crit deals 2.5× a non-crit).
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

      {/* Manual Inputs Only */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-total-atk" className="text-xs font-semibold text-[var(--text-soft)] block">
            Total ATK
          </label>
          <input
            id="wuwa-total-atk"
            aria-label="Total ATK"
            type="number"
            min="0"
            step="1"
            value={totalAtk}
            onChange={(e) => setTotalAtk(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-skill-mult" className="text-xs font-semibold text-[var(--text-soft)] block">
            Skill Multiplier (%)
          </label>
          <input
            id="wuwa-skill-mult"
            aria-label="Skill multiplier percentage"
            type="number"
            min="0"
            step="0.1"
            value={skillMultiplier}
            onChange={(e) => setSkillMultiplier(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-dmg-bonus" className="text-xs font-semibold text-[var(--text-soft)] block">
            DMG Bonus (%)
          </label>
          <input
            id="wuwa-dmg-bonus"
            aria-label="DMG Bonus percentage"
            type="number"
            step="0.1"
            value={dmgBonus}
            onChange={(e) => setDmgBonus(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-deepen" className="text-xs font-semibold text-[var(--text-soft)] block">
            Deepen (%)
          </label>
          <input
            id="wuwa-deepen"
            aria-label="Deepen percentage"
            type="number"
            step="0.1"
            value={deepen}
            onChange={(e) => setDeepen(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-crit-rate" className="text-xs font-semibold text-[var(--text-soft)] block">
            CRIT Rate (%)
          </label>
          <input
            id="wuwa-crit-rate"
            aria-label="CRIT Rate percentage"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={critRate}
            onChange={(e) => setCritRate(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-crit-dmg" className="text-xs font-semibold text-[var(--text-soft)] block">
            CRIT DMG (%)
          </label>
          <input
            id="wuwa-crit-dmg"
            aria-label="CRIT DMG percentage"
            type="number"
            min="100"
            step="0.1"
            value={critDmg}
            onChange={(e) => setCritDmg(Math.max(100, parseFloat(e.target.value) || 100))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-attacker-level" className="text-xs font-semibold text-[var(--text-soft)] block">
            Attacker Level
          </label>
          <input
            id="wuwa-attacker-level"
            aria-label="Attacker level"
            type="number"
            min="1"
            step="1"
            value={attackerLevel}
            onChange={(e) => setAttackerLevel(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-enemy-level" className="text-xs font-semibold text-[var(--text-soft)] block">
            Enemy Level
          </label>
          <input
            id="wuwa-enemy-level"
            aria-label="Enemy level"
            type="number"
            min="1"
            step="1"
            value={enemyLevel}
            onChange={(e) => setEnemyLevel(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-def-ignore" className="text-xs font-semibold text-[var(--text-soft)] block">
            DEF Ignore (%)
          </label>
          <input
            id="wuwa-def-ignore"
            aria-label="DEF Ignore percentage"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={defIgnore}
            onChange={(e) => setDefIgnore(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-enemy-res" className="text-xs font-semibold text-[var(--text-soft)] block">
            Enemy RES (%)
          </label>
          <input
            id="wuwa-enemy-res"
            aria-label="Enemy resistance percentage"
            type="number"
            step="0.1"
            value={enemyRes}
            onChange={(e) => setEnemyRes(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-res-shred" className="text-xs font-semibold text-[var(--text-soft)] block">
            RES Shred (%)
          </label>
          <input
            id="wuwa-res-shred"
            aria-label="Resistance shred percentage"
            type="number"
            step="0.1"
            value={resShred}
            onChange={(e) => setResShred(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label htmlFor="wuwa-def-override" className="text-xs font-semibold text-[var(--text-soft)] block">
            Manual DEF Modifier Override
          </label>
          <input
            id="wuwa-def-override"
            aria-label="Manual DEF modifier override"
            type="number"
            min="0"
            max="1"
            step="0.001"
            placeholder="Auto (e.g. 0.52)"
            value={manualDefOverride}
            onChange={(e) => setManualDefOverride(e.target.value)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
        </div>
      </div>

      {/* Mandatory Community Estimate Banner Above Result */}
      <div
        role="status"
        className="bg-amber-500/10 border border-amber-500/40 rounded-xl p-4 flex items-center gap-3 text-xs sm:text-sm text-amber-200 font-medium"
      >
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          Community estimate — Kuro Games has not published an official damage formula. Results are approximations.
        </span>
      </div>

      {/* Three Damage Outputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--muted)] block">Non-Crit Hit</span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {formatDamage(result.nonCritDamage)}
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            CRIT factor: 1.00×
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-cyan-500/40 rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-cyan-400 block">Crit Hit</span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-400 tabular-nums">
            {formatDamage(result.critHitDamage)}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
            CRIT factor: {result.critFactorCrit.toFixed(2)}×
          </span>
        </div>

        <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--primary-light)] block">Expected Average</span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {formatDamage(result.expectedAverageDamage)}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
            CRIT factor: {result.critFactorExpected.toFixed(4)}×
          </span>
        </div>
      </div>

      {/* Intermediate Modifiers Breakdown */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-[var(--muted)] block">Enemy DEF</span>
          <span className="font-mono font-bold text-[var(--text)] text-sm tabular-nums">
            {result.enemyDef.toLocaleString()}
          </span>
        </div>

        <div>
          <span className="text-[var(--muted)] block">
            DEF Modifier {result.isDefOverrideActive ? '(Override)' : '(Formula)'}
          </span>
          <span className="font-mono font-bold text-[var(--primary-light)] text-sm tabular-nums">
            {result.defModifierUsed.toFixed(6)}
          </span>
        </div>

        <div>
          <span className="text-[var(--muted)] block">Net RES (RES% − Shred%)</span>
          <span className="font-mono font-bold text-[var(--text)] text-sm tabular-nums">
            {(result.resTotal * 100).toFixed(1)}%
          </span>
        </div>

        <div>
          <span className="text-[var(--muted)] block">RES Modifier</span>
          <span className="font-mono font-bold text-cyan-400 text-sm tabular-nums">
            {result.resModifier.toFixed(4)}×
          </span>
        </div>
      </div>
    </div>
  );
}
