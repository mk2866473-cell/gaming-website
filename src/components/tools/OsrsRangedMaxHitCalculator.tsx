/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  OSRS_RANGED_POTIONS,
  OSRS_RANGED_PRAYERS,
  OSRS_RANGED_STANCES,
  OSRS_RANGED_TASK_NECK,
  OSRS_RANGED_VOID,
  OsrsRangedPotionId,
  OsrsRangedPrayerId,
  OsrsRangedSpecialGearId,
  OsrsRangedStanceId,
  OsrsRangedTaskNeckId,
  OsrsRangedVoidId,
  calculateOsrsRangedCombat,
  computeOsrsHitChance
} from '../../data/osrsRangedMagicData';
import { OSRS_MAX_LEVEL, OSRS_MIN_LEVEL } from '../../data/osrsXpData';

export default function OsrsRangedMaxHitCalculator() {
  const [rangedLevelRaw, setRangedLevelRaw] = useState<string>('99');
  const [potion, setPotion] = useState<OsrsRangedPotionId>('ranging');
  const [prayer, setPrayer] = useState<OsrsRangedPrayerId>('rigour');
  const [stance, setStance] = useState<OsrsRangedStanceId>('accurate');
  const [voidType, setVoidType] = useState<OsrsRangedVoidId>('none');
  const [equipRangedStrengthRaw, setEquipRangedStrengthRaw] = useState<string>('49');
  const [rangedAttackBonusRaw, setRangedAttackBonusRaw] = useState<string>('100');
  const [taskNeck, setTaskNeck] = useState<OsrsRangedTaskNeckId>('none');
  const [specialGear, setSpecialGear] = useState<OsrsRangedSpecialGearId>('none');
  const [crystalHelm, setCrystalHelm] = useState<boolean>(true);
  const [crystalBody, setCrystalBody] = useState<boolean>(true);
  const [crystalLegs, setCrystalLegs] = useState<boolean>(true);
  const [tbowTargetMagicRaw, setTbowTargetMagicRaw] = useState<string>('250');
  const [tbowTargetMagicAtkRaw, setTbowTargetMagicAtkRaw] = useState<string>('0');
  const [tbowInCox, setTbowInCox] = useState<boolean>(false);
  const [targetDefLevelRaw, setTargetDefLevelRaw] = useState<string>('100');
  const [targetRangedDefRaw, setTargetRangedDefRaw] = useState<string>('50');

  const parsedRangedLevel =
    rangedLevelRaw.trim() === '' ? OSRS_MIN_LEVEL : Number(rangedLevelRaw);
  const rangedOutOfRange =
    !Number.isFinite(parsedRangedLevel) ||
    parsedRangedLevel < OSRS_MIN_LEVEL ||
    parsedRangedLevel > OSRS_MAX_LEVEL;

  const parsedEquipStr =
    equipRangedStrengthRaw.trim() === '' ? 0 : Number(equipRangedStrengthRaw);
  const parsedAtkBonus =
    rangedAttackBonusRaw.trim() === '' ? 0 : Number(rangedAttackBonusRaw);
  const parsedTbowMagic =
    tbowTargetMagicRaw.trim() === '' ? 0 : Number(tbowTargetMagicRaw);
  const parsedTbowMagicAtk =
    tbowTargetMagicAtkRaw.trim() === '' ? 0 : Number(tbowTargetMagicAtkRaw);
  const parsedTargetDef =
    targetDefLevelRaw.trim() === '' ? 0 : Number(targetDefLevelRaw);
  const parsedTargetRangedDef =
    targetRangedDefRaw.trim() === '' ? 0 : Number(targetRangedDefRaw);

  const combat = useMemo(
    () =>
      calculateOsrsRangedCombat({
        rangedLevel: Number.isFinite(parsedRangedLevel)
          ? parsedRangedLevel
          : OSRS_MIN_LEVEL,
        potion,
        prayer,
        stance,
        voidType,
        equipRangedStrength: Number.isFinite(parsedEquipStr) ? parsedEquipStr : 0,
        rangedAttackBonus: Number.isFinite(parsedAtkBonus) ? parsedAtkBonus : 0,
        taskNeck,
        specialGear,
        crystalHelm,
        crystalBody,
        crystalLegs,
        tbowTargetMagicLevel: Number.isFinite(parsedTbowMagic) ? parsedTbowMagic : 0,
        tbowTargetMagicAttack: Number.isFinite(parsedTbowMagicAtk)
          ? parsedTbowMagicAtk
          : 0,
        tbowInCox
      }),
    [
      parsedRangedLevel,
      potion,
      prayer,
      stance,
      voidType,
      parsedEquipStr,
      parsedAtkBonus,
      taskNeck,
      specialGear,
      crystalHelm,
      crystalBody,
      crystalLegs,
      parsedTbowMagic,
      parsedTbowMagicAtk,
      tbowInCox
    ]
  );

  const safeTargetDef = Number.isFinite(parsedTargetDef)
    ? Math.max(0, Math.floor(parsedTargetDef))
    : 0;
  const safeTargetRangedDef = Number.isFinite(parsedTargetRangedDef)
    ? Math.max(-64, Math.floor(parsedTargetRangedDef))
    : 0;
  const targetDefenceRoll = (safeTargetDef + 9) * (safeTargetRangedDef + 64);
  const hitChance = computeOsrsHitChance(combat.attackRoll, targetDefenceRoll);

  const handleReset = () => {
    setRangedLevelRaw('99');
    setPotion('ranging');
    setPrayer('rigour');
    setStance('accurate');
    setVoidType('none');
    setEquipRangedStrengthRaw('49');
    setRangedAttackBonusRaw('100');
    setTaskNeck('none');
    setSpecialGear('none');
    setCrystalHelm(true);
    setCrystalBody(true);
    setCrystalLegs(true);
    setTbowTargetMagicRaw('250');
    setTbowTargetMagicAtkRaw('0');
    setTbowInCox(false);
    setTargetDefLevelRaw('100');
    setTargetRangedDefRaw('50');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Ranged Max Hit &amp; Attack Roll Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Computes Effective Ranged Strength, Ranged Max Hit, and Attack/Defence Rolls
            with Rigour split multipliers, Void effective-level scaling, Slayer/Salve
            bonuses, DHCB, Crystal armour, and Twisted bow scaling.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset (Worked Check)</span>
        </button>
      </div>

      {/* Formula Convention Box */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 text-xs text-[var(--text-soft)]">
        <div className="font-semibold text-[var(--text)]">
          Explicit OSRS Ranged Formula Convention
        </div>
        <div className="font-mono text-[11px] text-[var(--primary-light)] space-y-0.5">
          <div>
            EffStr = floor((floor((Ranged + Boost) × PrayerStr) + Style + 8) × VoidMod)
          </div>
          <div>
            MaxHit = floor(floor(0.5 + EffStr × (EquipRangedStr + 64) / 640) × GearBonus)
          </div>
          <div>
            A = EffAtt × (RangedAtk + 64) × GearAcc · D = (TargetDef + 9) ×
            (TargetRangedDef + 64)
          </div>
        </div>
        <p className="text-[11px] text-[var(--muted)] leading-relaxed">
          Rigour uses split multipliers (×1.23 Ranged Strength, ×1.20 Ranged Attack). Void
          (×1.10 regular, ×1.125 elite) multiplies effective level inside{' '}
          <code className="text-[var(--accent)]">floor(...)</code> and is never
          double-counted on final Max Hit. Forgotten brew is Magic-only and is not offered for
          Ranged.
        </p>
      </div>

      {/* Primary Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
            Levels, Potions, Prayer, Stance &amp; Void
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="osrs-ranged-level"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Ranged Level (1–99)
              </label>
              <input
                id="osrs-ranged-level"
                type="number"
                min={OSRS_MIN_LEVEL}
                max={OSRS_MAX_LEVEL}
                step={1}
                value={rangedLevelRaw}
                onChange={(e) => setRangedLevelRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
              {rangedOutOfRange && (
                <p className="text-[11px] text-amber-400">Clamped to OSRS range 1–99.</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-ranged-potion"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Ranged Potion Boost
              </label>
              <select
                id="osrs-ranged-potion"
                value={potion}
                onChange={(e) => setPotion(e.target.value as OsrsRangedPotionId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_RANGED_POTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} ({opt.formulaLabel})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-ranged-prayer"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Ranged Prayer
              </label>
              <select
                id="osrs-ranged-prayer"
                value={prayer}
                onChange={(e) => setPrayer(e.target.value as OsrsRangedPrayerId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_RANGED_PRAYERS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-ranged-void"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Void Ranged Armour
              </label>
              <select
                id="osrs-ranged-void"
                value={voidType}
                onChange={(e) => setVoidType(e.target.value as OsrsRangedVoidId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_RANGED_VOID.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Attack Stance */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Attack Stance
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {OSRS_RANGED_STANCES.map((opt) => {
                const isActive = stance === opt.id;
                const shortLabel =
                  opt.id === 'accurate'
                    ? 'Accurate (+3)'
                    : opt.id === 'rapid'
                      ? 'Rapid (+0)'
                      : 'Longrange (+0)';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStance(opt.id)}
                    title={opt.label}
                    className={`px-2 py-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors truncate ${
                      isActive
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-sm'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Rapid subtracts 1 tick on bows/darts/blowpipe-class weapons (and crossbows in
              weapon-specific cases) without adding Ranged levels.
            </p>
          </div>
        </div>

        {/* Gear Strength, Attack Bonus & Multipliers */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
            Equipment Bonuses &amp; Multiplicative Gear
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="osrs-ranged-equip-str"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Equipment Ranged Strength (User-Entered)
              </label>
              <input
                id="osrs-ranged-equip-str"
                type="number"
                min={-64}
                max={500}
                step={1}
                value={equipRangedStrengthRaw}
                onChange={(e) => setEquipRangedStrengthRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-ranged-atk-bonus"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Ranged Attack Bonus (User-Entered)
              </label>
              <input
                id="osrs-ranged-atk-bonus"
                type="number"
                min={-64}
                max={500}
                step={1}
                value={rangedAttackBonusRaw}
                onChange={(e) => setRangedAttackBonusRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-ranged-task-neck"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Slayer / Salve (Mutually Exclusive)
              </label>
              <select
                id="osrs-ranged-task-neck"
                value={taskNeck}
                onChange={(e) => setTaskNeck(e.target.value as OsrsRangedTaskNeckId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_RANGED_TASK_NECK.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-ranged-special-gear"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Weapon / Set Modifier (Stacks Multiplicatively)
              </label>
              <select
                id="osrs-ranged-special-gear"
                value={specialGear}
                onChange={(e) =>
                  setSpecialGear(e.target.value as OsrsRangedSpecialGearId)
                }
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                <option value="none">None (×1.00)</option>
                <option value="dhcb">
                  Dragon hunter crossbow (×1.30 Atk / ×1.25 Max vs dragons)
                </option>
                <option value="crystal">Crystal armour (Helm / Body / Legs)</option>
                <option value="tbow">Twisted bow scaling (target Magic capped)</option>
              </select>
            </div>
          </div>

          {specialGear === 'crystal' && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 space-y-2">
              <div className="text-[11px] font-semibold text-[var(--text-soft)]">
                Crystal Armour Pieces Equipped (Full set = +15% Dmg / +30% Acc):
              </div>
              <div className="flex flex-wrap gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-soft)]">
                  <input
                    type="checkbox"
                    checked={crystalHelm}
                    onChange={(e) => setCrystalHelm(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>Helm (+2.5% Dmg / +5% Acc)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-soft)]">
                  <input
                    type="checkbox"
                    checked={crystalLegs}
                    onChange={(e) => setCrystalLegs(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>Legs (+5% Dmg / +10% Acc)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-soft)]">
                  <input
                    type="checkbox"
                    checked={crystalBody}
                    onChange={(e) => setCrystalBody(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>Body (+7.5% Dmg / +15% Acc)</span>
                </label>
              </div>
            </div>
          )}

          {specialGear === 'tbow' && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div className="space-y-1">
                  <label
                    htmlFor="osrs-tbow-magic"
                    className="text-[11px] font-semibold text-[var(--text-soft)] block"
                  >
                    Target Magic Level
                  </label>
                  <input
                    id="osrs-tbow-magic"
                    type="number"
                    min={0}
                    max={500}
                    step={1}
                    value={tbowTargetMagicRaw}
                    onChange={(e) => setTbowTargetMagicRaw(e.target.value)}
                    className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="osrs-tbow-mag-atk"
                    className="text-[11px] font-semibold text-[var(--text-soft)] block"
                  >
                    Target Magic Attack
                  </label>
                  <input
                    id="osrs-tbow-mag-atk"
                    type="number"
                    min={0}
                    max={500}
                    step={1}
                    value={tbowTargetMagicAtkRaw}
                    onChange={(e) => setTbowTargetMagicAtkRaw(e.target.value)}
                    className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-[var(--text-soft)] pb-1.5">
                  <input
                    type="checkbox"
                    checked={tbowInCox}
                    onChange={(e) => setTbowInCox(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>Inside CoX (350 cap)</span>
                </label>
              </div>
              {combat.tbowM !== null && (
                <div className="text-[11px] font-mono tabular-nums text-[var(--primary-light)]">
                  M = {combat.tbowM} ({tbowInCox ? 'CoX cap 350' : 'Standard cap 250'}) ·
                  Acc: {combat.tbowAccuracyPct?.toFixed(2)}% (cap 140%) · Dmg:{' '}
                  {combat.tbowDamagePct?.toFixed(2)}% (cap 250%)
                </div>
              )}
            </div>
          )}

          {/* Ammo / Blowpipe Note */}
          <div className="bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.3)] rounded-xl p-3 flex items-start gap-2 text-[11px] text-[var(--text-soft)]">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Ammo &amp; Blowpipe Caution:</strong> Do <em>not</em> add an extra
              ammo-slot Ranged Strength bonus for thrown weapons (knives/darts),
              chinchompas, or loaded Toxic blowpipe darts — enter only your combined equipped
              Ranged Strength once. Toxic blowpipe runs at 3 ticks in PvM (4 ticks in PvP),
              and its Toxic Siphon special attack grants +100% accuracy and +50% damage
              (base blowpipe stats are not hardcoded).
            </p>
          </div>
        </div>
      </div>

      {/* Optional Target Defence Roll */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
            Target Ranged Defence Roll (Optional Accuracy Preview)
          </h3>
          <span className="text-[11px] text-[var(--muted)]">
            User-entered target stats only (no monster database)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-ranged-target-def"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Target Defence Level
            </label>
            <input
              id="osrs-ranged-target-def"
              type="number"
              min={0}
              max={2000}
              step={1}
              value={targetDefLevelRaw}
              onChange={(e) => setTargetDefLevelRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-ranged-target-ranged-def"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Target Ranged Defence Bonus
            </label>
            <input
              id="osrs-ranged-target-ranged-def"
              type="number"
              min={-64}
              max={2000}
              step={1}
              value={targetRangedDefRaw}
              onChange={(e) => setTargetRangedDefRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
        </div>
      </div>

      {/* Primary Output KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Effective Ranged Str (EffStr)
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {combat.effectiveStrength}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            EffAtt = {combat.effectiveAttack}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Ranged Max Hit
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {combat.finalMaxHit}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Base: {combat.baseMaxHit} × {combat.gearDamageMultiplier.toFixed(4)}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Ranged Attack Roll (A)
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {combat.attackRoll.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {combat.effectiveAttack} × ({combat.rangedAttackBonus} + 64) ×{' '}
            {combat.gearAccuracyMultiplier.toFixed(3)}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Hit Chance vs Target D
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {(hitChance * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            D = {targetDefenceRoll.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Step-by-Step Breakdown Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">
          Step-by-Step Ranged Calculation Breakdown
        </h3>

        <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[var(--surface)] text-[var(--muted)]">
              <tr>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                  Step
                </th>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                  Expression
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Value
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">1. Boosted Ranged</td>
                <td className="px-3 py-2">
                  {combat.baseRangedLevel} + {combat.potionBoost}
                </td>
                <td className="px-3 py-2 text-right font-bold">{combat.boostedLevel}</td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  2. Effective Strength (EffStr)
                </td>
                <td className="px-3 py-2">
                  floor((floor({combat.boostedLevel} × {(combat.prayerStrPercent / 100).toFixed(2)}) +{' '}
                  {combat.stanceBonus} + 8) × {combat.voidMultiplier})
                </td>
                <td className="px-3 py-2 text-right font-bold text-[var(--accent)]">
                  {combat.effectiveStrength}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  3. Base Ranged Max Hit
                </td>
                <td className="px-3 py-2">
                  floor(0.5 + {combat.effectiveStrength} × ({combat.equipRangedStrength} +
                  64) / 640)
                </td>
                <td className="px-3 py-2 text-right font-bold">{combat.baseMaxHit}</td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text)] bg-[rgba(139,92,246,0.12)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  4. Final Ranged Max Hit
                </td>
                <td className="px-3 py-2">
                  floor({combat.baseMaxHit} × {combat.gearDamageMultiplier.toFixed(4)})
                </td>
                <td className="px-3 py-2 text-right font-bold text-[var(--primary-light)]">
                  {combat.finalMaxHit}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  5. Effective Attack (EffAtt)
                </td>
                <td className="px-3 py-2">
                  floor((floor({combat.boostedLevel} × {(combat.prayerAttPercent / 100).toFixed(2)}) +{' '}
                  {combat.stanceBonus} + 8) × {combat.voidMultiplier})
                </td>
                <td className="px-3 py-2 text-right font-bold">{combat.effectiveAttack}</td>
              </tr>
              <tr className="text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  6. Attack Roll A vs Defence Roll D
                </td>
                <td className="px-3 py-2">
                  A = {combat.attackRoll.toLocaleString()} · D ={' '}
                  {targetDefenceRoll.toLocaleString()}
                </td>
                <td className="px-3 py-2 text-right font-bold text-[var(--accent)]">
                  {(hitChance * 100).toFixed(2)}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Verified OSRS Ranged Rules:</strong>{' '}
          Slayer helm (i) and Salve amulet (i)/(ei) do not stack together; choosing one
          replaces the other, while DHCB, Crystal armour, and Twisted bow stack
          multiplicatively with your selected Slayer/Salve multiplier.
        </p>
      </div>
    </div>
  );
}
