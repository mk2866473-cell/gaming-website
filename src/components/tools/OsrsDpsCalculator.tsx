/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import {
  OSRS_ATTACK_BOOSTS,
  OSRS_DPS_STANCES,
  OSRS_MELEE_POTIONS,
  OSRS_MELEE_PRAYERS,
  OsrsAttackBoostId,
  OsrsDpsStanceId,
  OsrsMeleePotionId,
  OsrsMeleePrayerId,
  calculateOsrsMeleeDps
} from '../../data/osrsCombatData';
import { OSRS_MAX_LEVEL, OSRS_MIN_LEVEL } from '../../data/osrsXpData';

export default function OsrsDpsCalculator() {
  const [attackLevelRaw, setAttackLevelRaw] = useState<string>('99');
  const [strengthLevelRaw, setStrengthLevelRaw] = useState<string>('99');
  const [strengthPotion, setStrengthPotion] =
    useState<OsrsMeleePotionId>('super_combat');
  const [attackBoost, setAttackBoost] = useState<OsrsAttackBoostId>('super');
  const [prayer, setPrayer] = useState<OsrsMeleePrayerId>('piety');
  const [stance, setStance] = useState<OsrsDpsStanceId>('aggressive');
  const [attackBonusRaw, setAttackBonusRaw] = useState<string>('120');
  const [strengthBonusRaw, setStrengthBonusRaw] = useState<string>('128');
  const [specialMultiplierRaw, setSpecialMultiplierRaw] = useState<string>('');
  const [attackSpeedTicksRaw, setAttackSpeedTicksRaw] = useState<string>('4');
  const [targetDefenceLevelRaw, setTargetDefenceLevelRaw] = useState<string>('100');
  const [targetDefenceBonusRaw, setTargetDefenceBonusRaw] = useState<string>('50');
  const [monsterHpRaw, setMonsterHpRaw] = useState<string>('250');

  const parsedAttackLevel =
    attackLevelRaw.trim() === '' ? OSRS_MIN_LEVEL : Number(attackLevelRaw);
  const parsedStrengthLevel =
    strengthLevelRaw.trim() === '' ? OSRS_MIN_LEVEL : Number(strengthLevelRaw);
  const parsedAttackBonus =
    attackBonusRaw.trim() === '' ? 0 : Number(attackBonusRaw);
  const parsedStrengthBonus =
    strengthBonusRaw.trim() === '' ? 0 : Number(strengthBonusRaw);
  const parsedSpecMult =
    specialMultiplierRaw.trim() === '' ? null : Number(specialMultiplierRaw);
  const parsedSpeedTicks =
    attackSpeedTicksRaw.trim() === '' ? 4 : Number(attackSpeedTicksRaw);
  const parsedTargetDefLevel =
    targetDefenceLevelRaw.trim() === '' ? 1 : Number(targetDefenceLevelRaw);
  const parsedTargetDefBonus =
    targetDefenceBonusRaw.trim() === '' ? 0 : Number(targetDefenceBonusRaw);
  const parsedMonsterHp =
    monsterHpRaw.trim() === '' ? 100 : Number(monsterHpRaw);

  const isSuperCombat = strengthPotion === 'super_combat';

  const result = useMemo(
    () =>
      calculateOsrsMeleeDps({
        attackLevel: Number.isFinite(parsedAttackLevel)
          ? parsedAttackLevel
          : OSRS_MIN_LEVEL,
        strengthLevel: Number.isFinite(parsedStrengthLevel)
          ? parsedStrengthLevel
          : OSRS_MIN_LEVEL,
        attackBoost: isSuperCombat ? 'super' : attackBoost,
        strengthPotion,
        prayer,
        stance,
        attackBonus: Number.isFinite(parsedAttackBonus) ? parsedAttackBonus : 0,
        strengthBonus: Number.isFinite(parsedStrengthBonus)
          ? parsedStrengthBonus
          : 0,
        specialMultiplier:
          parsedSpecMult !== null &&
          Number.isFinite(parsedSpecMult) &&
          parsedSpecMult > 0
            ? parsedSpecMult
            : null,
        attackSpeedTicks:
          Number.isFinite(parsedSpeedTicks) && parsedSpeedTicks >= 1
            ? parsedSpeedTicks
            : 4,
        targetDefenceLevel: Number.isFinite(parsedTargetDefLevel)
          ? parsedTargetDefLevel
          : 1,
        targetDefenceBonus: Number.isFinite(parsedTargetDefBonus)
          ? parsedTargetDefBonus
          : 0,
        monsterHp:
          Number.isFinite(parsedMonsterHp) && parsedMonsterHp >= 1
            ? parsedMonsterHp
            : 100
      }),
    [
      parsedAttackLevel,
      parsedStrengthLevel,
      isSuperCombat,
      attackBoost,
      strengthPotion,
      prayer,
      stance,
      parsedAttackBonus,
      parsedStrengthBonus,
      parsedSpecMult,
      parsedSpeedTicks,
      parsedTargetDefLevel,
      parsedTargetDefBonus,
      parsedMonsterHp
    ]
  );

  const handlePotionChange = (nextPotion: OsrsMeleePotionId) => {
    setStrengthPotion(nextPotion);
    if (nextPotion === 'super_combat') {
      setAttackBoost('super');
    }
  };

  const handleReset = () => {
    setAttackLevelRaw('99');
    setStrengthLevelRaw('99');
    setStrengthPotion('super_combat');
    setAttackBoost('super');
    setPrayer('piety');
    setStance('aggressive');
    setAttackBonusRaw('120');
    setStrengthBonusRaw('128');
    setSpecialMultiplierRaw('');
    setAttackSpeedTicksRaw('4');
    setTargetDefenceLevelRaw('100');
    setTargetDefenceBonusRaw('50');
    setMonsterHpRaw('250');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Melee DPS &amp; Time-to-Kill Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Reuses the exact +8 Effective Level and Melee Max Hit math with user-entered
            gear bonuses, weapon tick speed, and target Defence stats (no monster or weapon
            database).
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Explicit Convention Statement */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 text-xs text-[var(--text-soft)]">
        <div className="font-semibold text-[var(--text)]">
          Explicit Convention &amp; DPS Equations Used on This Page (Melee Only)
        </div>
        <div className="font-mono text-[11px] text-[var(--primary-light)] space-y-0.5">
          <div>E = floor(boosted level × prayer multiplier) + stance bonus + 8</div>
          <div>
            A = E_att × (AttackBonus + 64) · D = (Defence + 9) × (DefenceBonus + 64)
          </div>
          <div>
            HitChance = A &gt; D ? 1 − (D+2)/(2×(A+1)) : A/(2×(D+1)) · DPS = (HitChance ×
            MaxHit) / (2 × 0.6 × SpeedTicks)
          </div>
        </div>
        <p className="text-[11px] text-[var(--muted)] leading-relaxed">
          Shared Prompt 2 max-hit module: Aggressive (+3 Str), Controlled (+1 Atk/+1 Str),
          Accurate (+3 Atk/+0 Str), Defensive (+0/+0). Prayers: Burst 1.05, Superhuman 1.10,
          Ultimate 1.15, Chivalry 1.18, Piety 1.23. Avg Damage per Hit = MaxHit / 2 (1 tick =
          0.6s).
        </p>
      </div>

      {/* Player & Target Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Player Setup */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
            Player Levels, Gear &amp; Buffs
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-atk-lvl"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Attack Level (1–99)
              </label>
              <input
                id="osrs-dps-atk-lvl"
                type="number"
                min={OSRS_MIN_LEVEL}
                max={OSRS_MAX_LEVEL}
                step={1}
                value={attackLevelRaw}
                onChange={(e) => setAttackLevelRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-str-lvl"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Strength Level (1–99)
              </label>
              <input
                id="osrs-dps-str-lvl"
                type="number"
                min={OSRS_MIN_LEVEL}
                max={OSRS_MAX_LEVEL}
                step={1}
                value={strengthLevelRaw}
                onChange={(e) => setStrengthLevelRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-str-potion"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Potion / Strength Boost
              </label>
              <select
                id="osrs-dps-str-potion"
                value={strengthPotion}
                onChange={(e) =>
                  handlePotionChange(e.target.value as OsrsMeleePotionId)
                }
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_MELEE_POTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} ({opt.formulaLabel})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-atk-potion"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Attack Boost
              </label>
              <select
                id="osrs-dps-atk-potion"
                value={isSuperCombat ? 'super' : attackBoost}
                disabled={isSuperCombat}
                onChange={(e) => setAttackBoost(e.target.value as OsrsAttackBoostId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)] disabled:opacity-70"
              >
                {OSRS_ATTACK_BOOSTS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-prayer"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Prayer
              </label>
              <select
                id="osrs-dps-prayer"
                value={prayer}
                onChange={(e) => setPrayer(e.target.value as OsrsMeleePrayerId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_MELEE_PRAYERS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-stance"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Attack Stance
              </label>
              <select
                id="osrs-dps-stance"
                value={stance}
                onChange={(e) => setStance(e.target.value as OsrsDpsStanceId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_DPS_STANCES.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-atk-bonus"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Gear Attack Bonus
              </label>
              <input
                id="osrs-dps-atk-bonus"
                type="number"
                min={-64}
                max={500}
                step={1}
                value={attackBonusRaw}
                onChange={(e) => setAttackBonusRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-str-bonus"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Gear Strength Bonus
              </label>
              <input
                id="osrs-dps-str-bonus"
                type="number"
                min={-64}
                max={500}
                step={1}
                value={strengthBonusRaw}
                onChange={(e) => setStrengthBonusRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-speed-ticks"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Weapon Speed (Ticks, 1 tick = 0.6s)
              </label>
              <input
                id="osrs-dps-speed-ticks"
                type="number"
                min={1}
                max={20}
                step={1}
                value={attackSpeedTicksRaw}
                onChange={(e) => setAttackSpeedTicksRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-dps-spec-mult"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Special Multiplier (Optional)
              </label>
              <input
                id="osrs-dps-spec-mult"
                type="number"
                min={0.01}
                step="any"
                placeholder="Optional (e.g. 1.375)"
                value={specialMultiplierRaw}
                onChange={(e) => setSpecialMultiplierRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
              />
            </div>
          </div>
        </div>

        {/* User-Entered Target Stats */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
              Target Stats (User-Entered Only)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-dps-target-def-lvl"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Target Defence Level
                </label>
                <input
                  id="osrs-dps-target-def-lvl"
                  type="number"
                  min={0}
                  max={2000}
                  step={1}
                  value={targetDefenceLevelRaw}
                  onChange={(e) => setTargetDefenceLevelRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-dps-target-def-bonus"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Target Defence Bonus
                </label>
                <input
                  id="osrs-dps-target-def-bonus"
                  type="number"
                  min={-64}
                  max={2000}
                  step={1}
                  value={targetDefenceBonusRaw}
                  onChange={(e) => setTargetDefenceBonusRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-dps-monster-hp"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Monster HP
                </label>
                <input
                  id="osrs-dps-monster-hp"
                  type="number"
                  min={1}
                  max={1000000}
                  step={1}
                  value={monsterHpRaw}
                  onChange={(e) => setMonsterHpRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
            </div>
          </div>

          {/* Attack vs Defence Roll Summary */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs font-mono tabular-nums">
            <div className="font-sans font-semibold text-[var(--text)]">
              Accuracy Roll Comparison
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">
                Effective Attack (E_att):
              </span>
              <span className="font-bold text-[var(--text)]">
                {result.effectiveAttack}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">
                Attack Roll A = {result.effectiveAttack} × ({result.attackBonus} + 64):
              </span>
              <span className="font-bold text-[var(--primary-light)]">
                {result.attackRoll.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">
                Defence Roll D = ({result.targetDefenceLevel} + 9) × (
                {result.targetDefenceBonus} + 64):
              </span>
              <span className="font-bold text-[var(--accent)]">
                {result.defenceRoll.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            DPS (Damage / Sec)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.dps.toFixed(3)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.attackSpeedTicks} ticks ({result.attackIntervalSeconds.toFixed(1)}s/hit)
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Hit Chance
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {(result.hitChance * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.attackRoll > result.defenceRoll ? 'A > D branch' : 'A ≤ D branch'}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Max Hit
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.maxHit}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            E_str = {result.maxHitResult.effectiveStrength}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Avg Damage / Hit
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.averageDamagePerHit.toFixed(2)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Expected/swing: {result.expectedDamagePerSwing.toFixed(2)}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 col-span-2 lg:col-span-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Time-to-Kill ({result.monsterHp} HP)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.ttkSeconds !== null ? `${result.ttkSeconds.toFixed(2)}s` : '—'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.ttkTicks !== null
              ? `≈ ${result.ttkTicks.toFixed(1)} ticks`
              : '0 DPS'}
          </div>
        </div>
      </div>

      {/* Formula Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Single Shared Combat Module:</strong>{' '}
          Max Hit and Effective Strength are evaluated directly by the shared Prompt 2
          melee max-hit module, and all target Defence stats, HP, and weapon tick speeds are
          strictly user-entered with zero monster or weapon databases.
        </p>
      </div>
    </div>
  );
}
