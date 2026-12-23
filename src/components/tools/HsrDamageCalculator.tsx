/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Calculator, RotateCcw, ShieldCheck, Swords } from 'lucide-react';
import { calculateHsrDamage } from '../../data/hsrCombatData';

function formatDamage(val: number): string {
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
}

export default function HsrDamageCalculator() {
  const [atk, setAtk] = useState<number>(3000);
  const [skillPct, setSkillPct] = useState<number>(200);
  const [dmgBoostPct, setDmgBoostPct] = useState<number>(48.8);
  const [critRatePct, setCritRatePct] = useState<number>(75);
  const [critDmgPct, setCritDmgPct] = useState<number>(160);
  const [attackerLevel, setAttackerLevel] = useState<number>(80);
  const [enemyLevel, setEnemyLevel] = useState<number>(90);
  const [enemyResPct, setEnemyResPct] = useState<number>(20);
  const [defReductionPct, setDefReductionPct] = useState<number>(0);
  const [defIgnorePct, setDefIgnorePct] = useState<number>(0);
  const [weaknessBroken, setWeaknessBroken] = useState<boolean>(false);

  const handleReset = () => {
    setAtk(3000);
    setSkillPct(200);
    setDmgBoostPct(48.8);
    setCritRatePct(75);
    setCritDmgPct(160);
    setAttackerLevel(80);
    setEnemyLevel(90);
    setEnemyResPct(20);
    setDefReductionPct(0);
    setDefIgnorePct(0);
    setWeaknessBroken(false);
  };

  const result = useMemo(
    () =>
      calculateHsrDamage({
        atk,
        skillPct,
        dmgBoostPct,
        critRatePct,
        critDmgPct,
        attackerLevel,
        enemyLevel,
        enemyResPct,
        defReductionPct,
        defIgnorePct,
        weaknessBroken
      }),
    [
      atk,
      skillPct,
      dmgBoostPct,
      critRatePct,
      critDmgPct,
      attackerLevel,
      enemyLevel,
      enemyResPct,
      defReductionPct,
      defIgnorePct,
      weaknessBroken
    ]
  );

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Manual Honkai: Star Rail Combat Damage Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Pure manual stats only — computes Non-Crit, Crit, and Average DMG using exact Base, DMG Boost, DEF, RES, Toughness, and CRIT multipliers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Manual Inputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Attacker Stats */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Swords className="w-4 h-4 text-[var(--primary-light)]" />
            <span>Attacker Stats &amp; Multipliers</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="hsr-dmg-atk" className="text-xs font-semibold text-[var(--text-soft)] block">
                ATK
              </label>
              <input
                id="hsr-dmg-atk"
                type="number"
                min={0}
                step={50}
                value={atk}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setAtk(Number.isNaN(v) ? 0 : Math.max(0, v));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hsr-dmg-skill" className="text-xs font-semibold text-[var(--text-soft)] block">
                Skill Multiplier (%)
              </label>
              <input
                id="hsr-dmg-skill"
                type="number"
                min={0}
                step={10}
                value={skillPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setSkillPct(Number.isNaN(v) ? 0 : Math.max(0, v));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hsr-dmg-boost" className="text-xs font-semibold text-[var(--text-soft)] block">
                DMG Boost (%)
              </label>
              <input
                id="hsr-dmg-boost"
                type="number"
                min={-100}
                step={1}
                value={dmgBoostPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setDmgBoostPct(Number.isNaN(v) ? 0 : Math.max(-100, v));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hsr-dmg-atk-lv" className="text-xs font-semibold text-[var(--text-soft)] block">
                Attacker Level
              </label>
              <input
                id="hsr-dmg-atk-lv"
                type="number"
                min={1}
                max={90}
                step={1}
                value={attackerLevel}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setAttackerLevel(Number.isNaN(v) ? 1 : Math.min(90, Math.max(1, v)));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hsr-dmg-crit-rate"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>CRIT Rate (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–100%</span>
              </label>
              <input
                id="hsr-dmg-crit-rate"
                type="number"
                min={0}
                max={100}
                step={1}
                value={critRatePct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setCritRatePct(Number.isNaN(v) ? 0 : Math.min(100, Math.max(0, v)));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hsr-dmg-crit-dmg"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>CRIT DMG (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">×{result.critMult.toFixed(2)}</span>
              </label>
              <input
                id="hsr-dmg-crit-dmg"
                type="number"
                min={0}
                step={5}
                value={critDmgPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setCritDmgPct(Number.isNaN(v) ? 0 : Math.max(0, v));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Enemy Defenses & Toughness */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Calculator className="w-4 h-4 text-[var(--accent)]" />
            <span>Enemy Defense, Resistance &amp; Toughness</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="hsr-dmg-enemy-lv" className="text-xs font-semibold text-[var(--text-soft)] block">
                Enemy Level
              </label>
              <input
                id="hsr-dmg-enemy-lv"
                type="number"
                min={1}
                max={120}
                step={1}
                value={enemyLevel}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setEnemyLevel(Number.isNaN(v) ? 1 : Math.min(120, Math.max(1, v)));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hsr-dmg-enemy-res"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Enemy RES (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">×{result.resMult.toFixed(2)}</span>
              </label>
              <input
                id="hsr-dmg-enemy-res"
                type="number"
                step={5}
                value={enemyResPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setEnemyResPct(Number.isNaN(v) ? 0 : v);
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hsr-dmg-def-red"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>DEF Reduction (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–100%</span>
              </label>
              <input
                id="hsr-dmg-def-red"
                type="number"
                min={0}
                max={100}
                step={1}
                value={defReductionPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setDefReductionPct(Number.isNaN(v) ? 0 : Math.min(100, Math.max(0, v)));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hsr-dmg-def-ign"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>DEF Ignore (%)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–100%</span>
              </label>
              <input
                id="hsr-dmg-def-ign"
                type="number"
                min={0}
                max={100}
                step={1}
                value={defIgnorePct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setDefIgnorePct(Number.isNaN(v) ? 0 : Math.min(100, Math.max(0, v)));
                }}
                className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer transition-colors">
            <div className="text-xs space-y-0.5">
              <span className="font-semibold text-[var(--text)] block">
                Target is Weakness-Broken
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block">
                {weaknessBroken
                  ? 'Toughness multiplier = 1.0 (Broken)'
                  : 'Toughness multiplier = 0.9 (Unbroken 10% mitigation)'}
              </span>
            </div>
            <input
              type="checkbox"
              checked={weaknessBroken}
              onChange={(e) => setWeaknessBroken(e.target.checked)}
              className="w-4 h-4 rounded border-[var(--border)] text-[var(--primary)] bg-[var(--bg)] cursor-pointer shrink-0"
            />
          </label>
        </div>
      </div>

      {/* Primary Damage Output Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Non-Crit Damage
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {formatDamage(result.nonCritDmg)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            CRIT multiplier: 1.000×
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--accent)]/60 rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Crit Damage
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {formatDamage(result.critDmg)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            CRIT multiplier: {result.critMult.toFixed(3)}×
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--primary)]/70 rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Average Damage ({result.critRateUsed}% CRIT Rate)
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {formatDamage(result.averageDmg)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            Expected CRIT mult: {result.avgCritMult.toFixed(3)}×
          </div>
        </div>
      </div>

      {/* Exact Multiplier Breakdown */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">
          Multiplier Breakdown
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs font-mono tabular-nums">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
            <span className="text-[10px] text-[var(--muted)] block">Base DMG</span>
            <span className="text-sm font-bold text-[var(--text)]">{formatDamage(result.baseDmg)}</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
            <span className="text-[10px] text-[var(--muted)] block">DMG Boost</span>
            <span className="text-sm font-bold text-[var(--primary-light)]">{result.dmgBoostMult.toFixed(4)}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
            <span className="text-[10px] text-[var(--muted)] block">DEF Multiplier</span>
            <span className="text-sm font-bold text-[var(--text)]">{result.defMult.toFixed(4)}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
            <span className="text-[10px] text-[var(--muted)] block">RES Multiplier</span>
            <span className="text-sm font-bold text-[var(--text)]">{result.resMult.toFixed(4)}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
            <span className="text-[10px] text-[var(--muted)] block">Toughness Mult</span>
            <span className="text-sm font-bold text-[var(--accent)]">{result.toughnessMult.toFixed(2)}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
            <span className="text-[10px] text-[var(--muted)] block">Crit / Avg Mult</span>
            <span className="text-sm font-bold text-[var(--accent)]">
              {result.critMult.toFixed(2)}× / {result.avgCritMult.toFixed(2)}×
            </span>
          </div>
        </div>
      </div>

      {/* Exact Formula Reference */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text)]">Exact Formula Used:</strong>{' '}
          <span className="font-mono">
            DMG = Base DMG × DMG Boost × DEF Multiplier × RES Multiplier × Toughness Multiplier × CRIT
          </span>
          , where{' '}
          <span className="font-mono">
            DEF = (Lv_atk + 20) / ((Lv_enemy + 20) × (1 − min(1, DEF Reduction + DEF Ignore)) + Lv_atk + 20)
          </span>
          .
        </p>
      </div>
    </div>
  );
}
