/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw, Trophy } from 'lucide-react';
import {
  OSRS_ATTACK_BOOSTS,
  OSRS_DPS_STANCES,
  OSRS_MELEE_POTIONS,
  OSRS_MELEE_PRAYERS,
  OsrsAttackBoostId,
  OsrsDpsStanceId,
  OsrsMeleePotionId,
  OsrsMeleePrayerId
} from '../../data/osrsCombatData';
import {
  OSRS_MAGIC_POTIONS,
  OSRS_MAGIC_PRAYERS,
  OSRS_MAGIC_SPELLS,
  OSRS_POWERED_STAVES,
  OSRS_RANGED_POTIONS,
  OSRS_RANGED_PRAYERS,
  OSRS_RANGED_STANCES,
  OSRS_RANGED_TASK_NECK,
  OSRS_RANGED_VOID,
  OsrsMagicPotionId,
  OsrsMagicPrayerId,
  OsrsPoweredStaffId,
  OsrsRangedPotionId,
  OsrsRangedPrayerId,
  OsrsRangedSpecialGearId,
  OsrsRangedStanceId,
  OsrsRangedTaskNeckId,
  OsrsRangedVoidId
} from '../../data/osrsRangedMagicData';
import {
  OsrsComparisonLoadoutConfig,
  OsrsComparisonStyle,
  OsrsComparisonTarget,
  OsrsRangedWeaponClass,
  compareOsrsLoadouts,
  createDefaultComparisonTarget,
  createDefaultLoadoutConfig
} from '../../data/osrsPrompt5Data';
import { OSRS_MAX_LEVEL, OSRS_MIN_LEVEL } from '../../data/osrsXpData';

interface LoadoutEditorProps {
  slotLabel: string;
  config: OsrsComparisonLoadoutConfig;
  target: OsrsComparisonTarget;
  onChange: (next: OsrsComparisonLoadoutConfig) => void;
  isWinner: boolean;
}

function LoadoutEditorCard({
  slotLabel,
  config,
  target,
  onChange,
  isWinner
}: LoadoutEditorProps) {
  const update = (patch: Partial<OsrsComparisonLoadoutConfig>) =>
    onChange({ ...config, ...patch });

  return (
    <div
      className={`bg-[var(--bg)] border rounded-2xl p-5 space-y-4 transition-colors ${
        isWinner
          ? 'border-[var(--primary)] shadow-[0_0_24px_rgba(139,92,246,0.14)]'
          : 'border-[var(--border)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary-light)]">
            {slotLabel}
          </span>
          {isWinner && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[rgba(139,92,246,0.18)] border border-[var(--primary)]/50 text-[10px] font-bold text-[var(--primary-light)]">
              <Trophy className="w-3 h-3" />
              Winner
            </span>
          )}
        </div>

        <input
          type="text"
          value={config.name}
          onChange={(e) => update({ name: e.target.value })}
          aria-label={`${slotLabel} Name`}
          className="field px-2.5 py-1 text-xs font-semibold text-[var(--text)] w-44"
        />
      </div>

      {/* Style Switcher */}
      <div className="grid grid-cols-3 gap-1.5">
        {(['melee', 'ranged', 'magic'] as OsrsComparisonStyle[]).map((style) => {
          const active = config.style === style;
          return (
            <button
              key={style}
              type="button"
              onClick={() => update({ style })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              {style}
            </button>
          );
        })}
      </div>

      {/* MELEE CONTROLS */}
      {config.style === 'melee' && (
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Attack Level
            </label>
            <input
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              value={config.meleeAttackLevel}
              onChange={(e) =>
                update({ meleeAttackLevel: Number(e.target.value) || OSRS_MIN_LEVEL })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Strength Level
            </label>
            <input
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              value={config.meleeStrengthLevel}
              onChange={(e) =>
                update({ meleeStrengthLevel: Number(e.target.value) || OSRS_MIN_LEVEL })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Strength Potion
            </label>
            <select
              value={config.meleeStrengthPotion}
              onChange={(e) => {
                const nextPotion = e.target.value as OsrsMeleePotionId;
                update({
                  meleeStrengthPotion: nextPotion,
                  ...(nextPotion === 'super_combat'
                    ? { meleeAttackBoost: 'super' as OsrsAttackBoostId }
                    : {})
                });
              }}
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_MELEE_POTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Attack Boost
            </label>
            <select
              value={
                config.meleeStrengthPotion === 'super_combat'
                  ? 'super'
                  : config.meleeAttackBoost
              }
              disabled={config.meleeStrengthPotion === 'super_combat'}
              onChange={(e) =>
                update({ meleeAttackBoost: e.target.value as OsrsAttackBoostId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] disabled:opacity-65"
            >
              {OSRS_ATTACK_BOOSTS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Melee Prayer
            </label>
            <select
              value={config.meleePrayer}
              onChange={(e) =>
                update({ meleePrayer: e.target.value as OsrsMeleePrayerId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_MELEE_PRAYERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Stance
            </label>
            <select
              value={config.meleeStance}
              onChange={(e) =>
                update({ meleeStance: e.target.value as OsrsDpsStanceId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_DPS_STANCES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Gear Attack Bonus
            </label>
            <input
              type="number"
              min={-64}
              max={500}
              value={config.meleeAttackBonus}
              onChange={(e) =>
                update({ meleeAttackBonus: Number(e.target.value) || 0 })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Gear Strength Bonus
            </label>
            <input
              type="number"
              min={-64}
              max={500}
              value={config.meleeStrengthBonus}
              onChange={(e) =>
                update({ meleeStrengthBonus: Number(e.target.value) || 0 })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Weapon Speed (Ticks)
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={config.meleeSpeedTicks}
              onChange={(e) =>
                update({ meleeSpeedTicks: Math.max(1, Number(e.target.value) || 4) })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Slayer / Salve Slot
            </label>
            <select
              value={config.meleeTaskNeck}
              onChange={(e) =>
                update({ meleeTaskNeck: e.target.value as OsrsRangedTaskNeckId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_RANGED_TASK_NECK.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* RANGED CONTROLS */}
      {config.style === 'ranged' && (
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Ranged Level
            </label>
            <input
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              value={config.rangedLevel}
              onChange={(e) =>
                update({ rangedLevel: Number(e.target.value) || OSRS_MIN_LEVEL })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Potion
            </label>
            <select
              value={config.rangedPotion}
              onChange={(e) =>
                update({ rangedPotion: e.target.value as OsrsRangedPotionId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_RANGED_POTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Prayer
            </label>
            <select
              value={config.rangedPrayer}
              onChange={(e) =>
                update({ rangedPrayer: e.target.value as OsrsRangedPrayerId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_RANGED_PRAYERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Stance
            </label>
            <select
              value={config.rangedStance}
              onChange={(e) =>
                update({ rangedStance: e.target.value as OsrsRangedStanceId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_RANGED_STANCES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Void Ranged
            </label>
            <select
              value={config.rangedVoid}
              onChange={(e) =>
                update({ rangedVoid: e.target.value as OsrsRangedVoidId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_RANGED_VOID.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Slayer / Salve Slot
            </label>
            <select
              value={config.rangedTaskNeck}
              onChange={(e) =>
                update({ rangedTaskNeck: e.target.value as OsrsRangedTaskNeckId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_RANGED_TASK_NECK.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Ranged Attack Bonus
            </label>
            <input
              type="number"
              min={-64}
              max={500}
              value={config.rangedAttackBonus}
              onChange={(e) =>
                update({ rangedAttackBonus: Number(e.target.value) || 0 })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Equip Ranged Strength
            </label>
            <input
              type="number"
              min={-64}
              max={500}
              value={config.rangedEquipStrength}
              onChange={(e) =>
                update({ rangedEquipStrength: Number(e.target.value) || 0 })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Weapon Class
            </label>
            <select
              value={config.rangedWeaponClass}
              onChange={(e) =>
                update({
                  rangedWeaponClass: e.target.value as OsrsRangedWeaponClass
                })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              <option value="bow_dart_blowpipe">Bow / Dart / Blowpipe (−1t Rapid)</option>
              <option value="crossbow">Crossbow (base speed default)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Base Weapon Ticks
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={config.rangedBaseSpeedTicks}
              onChange={(e) =>
                update({
                  rangedBaseSpeedTicks: Math.max(1, Number(e.target.value) || 4)
                })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="col-span-2 space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Weapon / Armour Branch (Tbow / DHCB / Crystal)
            </label>
            <select
              value={config.rangedSpecialGear}
              onChange={(e) =>
                update({
                  rangedSpecialGear: e.target.value as OsrsRangedSpecialGearId
                })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              <option value="none">None (×1.00)</option>
              <option value="dhcb">DHCB (×1.30 Atk / ×1.25 Max if shared Dragon ON)</option>
              <option value="crystal">Crystal armour pieces</option>
              <option value="tbow">Twisted bow (uses shared Target Magic / CoX)</option>
            </select>
          </div>
          {config.rangedSpecialGear === 'crystal' && (
            <div className="col-span-2 flex flex-wrap gap-3 text-[11px] text-[var(--text-soft)]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.crystalHelm}
                  onChange={(e) => update({ crystalHelm: e.target.checked })}
                  className="accent-[var(--primary)]"
                />
                <span>Helm</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.crystalLegs}
                  onChange={(e) => update({ crystalLegs: e.target.checked })}
                  className="accent-[var(--primary)]"
                />
                <span>Legs</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.crystalBody}
                  onChange={(e) => update({ crystalBody: e.target.checked })}
                  className="accent-[var(--primary)]"
                />
                <span>Body</span>
              </label>
            </div>
          )}
          {config.rangedSpecialGear === 'tbow' && (
            <div className="col-span-2 text-[11px] text-[var(--primary-light)]">
              Twisted bow scales from shared Target Magic ({target.targetMagicLevel}) /
              Magic Atk ({target.targetMagicAttack}) ·{' '}
              {target.inCox ? 'CoX 350 cap' : 'Standard 250 cap'}.
            </div>
          )}
          {config.rangedWeaponClass === 'crossbow' && (
            <label className="col-span-2 inline-flex items-center gap-1.5 text-[11px] text-[var(--text-soft)] cursor-pointer">
              <input
                type="checkbox"
                checked={config.allowCrossbowRapid}
                onChange={(e) => update({ allowCrossbowRapid: e.target.checked })}
                className="accent-[var(--primary)]"
              />
              <span>Apply verified crossbow Rapid exception (−1 tick)</span>
            </label>
          )}
        </div>
      )}

      {/* MAGIC CONTROLS */}
      {config.style === 'magic' && (
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Magic Level
            </label>
            <input
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              value={config.magicLevel}
              onChange={(e) =>
                update({ magicLevel: Number(e.target.value) || OSRS_MIN_LEVEL })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Magic Boost / Heart
            </label>
            <select
              value={config.magicPotion}
              onChange={(e) =>
                update({ magicPotion: e.target.value as OsrsMagicPotionId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_MAGIC_POTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Magic Prayer
            </label>
            <select
              value={config.magicPrayer}
              onChange={(e) =>
                update({ magicPrayer: e.target.value as OsrsMagicPrayerId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_MAGIC_PRAYERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Spellbook vs Powered Staff
            </label>
            <select
              value={config.poweredStaff}
              onChange={(e) =>
                update({ poweredStaff: e.target.value as OsrsPoweredStaffId })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_POWERED_STAVES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {config.poweredStaff === 'none_spell' ? (
            <div className="col-span-2 space-y-1">
              <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
                Spell
              </label>
              <select
                value={config.spellId}
                onChange={(e) => update({ spellId: e.target.value })}
                className="field w-full px-2.5 py-1.5 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_MAGIC_SPELLS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Base {s.baseMaxHit})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="col-span-2 flex items-center justify-between gap-2 bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5">
              <span className="text-[11px] font-semibold text-[var(--text-soft)]">
                Powered Staff Stance
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => update({ poweredStance: 'accurate' })}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold border cursor-pointer ${
                    config.poweredStance === 'accurate'
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  Accurate (+3)
                </button>
                <button
                  type="button"
                  onClick={() => update({ poweredStance: 'longrange' })}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold border cursor-pointer ${
                    config.poweredStance === 'longrange'
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  Longrange (+1)
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Worn Magic Attack Bonus
            </label>
            <input
              type="number"
              min={-64}
              max={500}
              value={config.equipMagicAttackBonus}
              onChange={(e) =>
                update({ equipMagicAttackBonus: Number(e.target.value) || 0 })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Custom Verified Gear Dmg %
            </label>
            <input
              type="number"
              min={0}
              max={200}
              step="any"
              value={config.customEquipMagicDamagePct}
              onChange={(e) =>
                update({
                  customEquipMagicDamagePct: Math.max(0, Number(e.target.value) || 0)
                })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>

          <div className="col-span-2 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-[var(--text-soft)]">
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={config.tormentedBracelet}
                onChange={(e) => update({ tormentedBracelet: e.target.checked })}
                className="accent-[var(--primary)]"
              />
              <span>Tormented (+5%)</span>
            </label>
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={config.imbuedGodCape}
                onChange={(e) => update({ imbuedGodCape: e.target.checked })}
                className="accent-[var(--primary)]"
              />
              <span>God cape (+2%)</span>
            </label>
            <label className="inline-flex items-center gap-1">
              <span>Ancestral:</span>
              <select
                value={config.ancestralPieces}
                onChange={(e) =>
                  update({ ancestralPieces: Number(e.target.value) as 0 | 1 | 2 | 3 })
                }
                className="bg-[var(--surface)] border border-[var(--border)] rounded px-1 py-0.5 text-[11px]"
              >
                <option value={0}>0</option>
                <option value={1}>1 (+2%)</option>
                <option value={2}>2 (+4%)</option>
                <option value={3}>3 (+6%)</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={config.voidMage}
                onChange={(e) => update({ voidMage: e.target.checked })}
                className="accent-[var(--primary)]"
              />
              <span>Void Mage</span>
            </label>
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={config.magicSlayerHelmOnTask}
                onChange={(e) =>
                  update({ magicSlayerHelmOnTask: e.target.checked })
                }
                className="accent-[var(--primary)]"
              />
              <span>Slayer (i)</span>
            </label>
            {config.poweredStaff === 'none_spell' && (
              <>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.harmonisedStaff}
                    onChange={(e) => update({ harmonisedStaff: e.target.checked })}
                    className="accent-[var(--primary)]"
                  />
                  <span>Harmonised (+15%/4t)</span>
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.nightmareOrSotdOrKodai}
                    onChange={(e) =>
                      update({ nightmareOrSotdOrKodai: e.target.checked })
                    }
                    className="accent-[var(--primary)]"
                  />
                  <span>SotD/Kodai (+15%)</span>
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.tomeOfFire}
                    onChange={(e) => update({ tomeOfFire: e.target.checked })}
                    className="accent-[var(--primary)]"
                  />
                  <span>Tome of fire</span>
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.smokeBattlestaff}
                    onChange={(e) => update({ smokeBattlestaff: e.target.checked })}
                    className="accent-[var(--primary)]"
                  />
                  <span>Smoke staff</span>
                </label>
              </>
            )}
          </div>
          {config.poweredStaff === 'tumekens_shadow' && (
            <div className="col-span-2 text-[11px] text-[var(--primary-light)]">
              Shadow multiplier: {target.inToa ? '×4 (Shared ToA ON)' : '×3 (Outside ToA)'}{' '}
              on worn Magic Atk &amp; Dmg% (100% cap).
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function OsrsDpsComparison() {
  const [target, setTarget] = useState<OsrsComparisonTarget>(() =>
    createDefaultComparisonTarget()
  );
  const [loadoutA, setLoadoutA] = useState<OsrsComparisonLoadoutConfig>(() =>
    createDefaultLoadoutConfig('Loadout A (Ranged D1)', 'ranged')
  );
  const [loadoutB, setLoadoutB] = useState<OsrsComparisonLoadoutConfig>(() =>
    createDefaultLoadoutConfig('Loadout B (Magic D2)', 'magic')
  );

  const comparison = useMemo(
    () => compareOsrsLoadouts(loadoutA, loadoutB, target),
    [loadoutA, loadoutB, target]
  );

  const updateTarget = (patch: Partial<OsrsComparisonTarget>) =>
    setTarget((prev) => ({ ...prev, ...patch }));

  const loadPresetRangedVsMagic = () => {
    setTarget(createDefaultComparisonTarget());
    setLoadoutA(createDefaultLoadoutConfig('Loadout A (Ranged D1)', 'ranged'));
    setLoadoutB(createDefaultLoadoutConfig('Loadout B (Magic D2)', 'magic'));
  };

  const loadPresetMeleeVsRanged = () => {
    setTarget({
      ...createDefaultComparisonTarget(),
      targetDefenceLevel: 100,
      targetMeleeDefenceBonus: 50,
      targetRangedDefenceBonus: 50,
      monsterHp: 1000
    });
    setLoadoutA(createDefaultLoadoutConfig('Loadout A (Melee Max)', 'melee'));
    setLoadoutB(createDefaultLoadoutConfig('Loadout B (Ranged D1)', 'ranged'));
  };

  const formatSigned = (val: number, decimals: number, suffix = '') =>
    `${val > 0 ? '+' : ''}${val.toFixed(decimals)}${suffix}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Side-by-Side DPS Loadout Comparison (Melee · Ranged · Magic)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Compare two independent combat setups—including different combat styles—against
            identical shared target Defence/Magic stats, HP, and target-specific conditions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={loadPresetRangedVsMagic}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            Preset: Ranged D1 vs Magic D2
          </button>
          <button
            type="button"
            onClick={loadPresetMeleeVsRanged}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            Preset: Melee vs Ranged
          </button>
          <button
            type="button"
            onClick={loadPresetRangedVsMagic}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer inline-flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Shared Target Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
            Shared Target Stats &amp; Conditions (Applied Identically to Both Loadouts)
          </h3>
          <span className="text-[11px] text-[var(--muted)]">
            Strictly user-entered (no monster database)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Target HP
            </label>
            <input
              type="number"
              min={1}
              max={1000000}
              value={target.monsterHp}
              onChange={(e) =>
                updateTarget({ monsterHp: Math.max(1, Number(e.target.value) || 1) })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--primary-light)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Defence Lvl (M/R)
            </label>
            <input
              type="number"
              min={0}
              max={2000}
              value={target.targetDefenceLevel}
              onChange={(e) =>
                updateTarget({ targetDefenceLevel: Math.max(0, Number(e.target.value) || 0) })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Melee Def Bonus
            </label>
            <input
              type="number"
              min={-64}
              max={2000}
              value={target.targetMeleeDefenceBonus}
              onChange={(e) =>
                updateTarget({ targetMeleeDefenceBonus: Number(e.target.value) || 0 })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Ranged Def Bonus
            </label>
            <input
              type="number"
              min={-64}
              max={2000}
              value={target.targetRangedDefenceBonus}
              onChange={(e) =>
                updateTarget({ targetRangedDefenceBonus: Number(e.target.value) || 0 })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              NPC Magic Lvl
            </label>
            <input
              type="number"
              min={0}
              max={2000}
              value={target.targetMagicLevel}
              onChange={(e) =>
                updateTarget({ targetMagicLevel: Math.max(0, Number(e.target.value) || 0) })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              NPC Magic Atk (Tbow)
            </label>
            <input
              type="number"
              min={0}
              max={2000}
              value={target.targetMagicAttack}
              onChange={(e) =>
                updateTarget({ targetMagicAttack: Math.max(0, Number(e.target.value) || 0) })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Magic Def Bonus
            </label>
            <input
              type="number"
              min={-64}
              max={2000}
              value={target.targetMagicDefenceBonus}
              onChange={(e) =>
                updateTarget({ targetMagicDefenceBonus: Number(e.target.value) || 0 })
              }
              className="field w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 border-t border-[var(--border)] text-xs text-[var(--text-soft)]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={target.onSlayerTask}
              onChange={(e) => updateTarget({ onSlayerTask: e.target.checked })}
              className="accent-[var(--primary)]"
            />
            <span>On Slayer Task (enables Slayer helm (i))</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={target.isUndead}
              onChange={(e) => updateTarget({ isUndead: e.target.checked })}
              className="accent-[var(--primary)]"
            />
            <span>Undead Target (enables Salve Melee/Ranged)</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={target.isDragon}
              onChange={(e) => updateTarget({ isDragon: e.target.checked })}
              className="accent-[var(--primary)]"
            />
            <span>Dragon Target (enables DHCB)</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={target.inCox}
              onChange={(e) => updateTarget({ inCox: e.target.checked })}
              className="accent-[var(--primary)]"
            />
            <span>Inside CoX (Tbow 350 cap)</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={target.inToa}
              onChange={(e) => updateTarget({ inToa: e.target.checked })}
              className="accent-[var(--primary)]"
            />
            <span>Inside ToA (Shadow ×4)</span>
          </label>
        </div>
      </div>

      {/* Comparison Results & Delta Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Head-to-Head DPS &amp; Time-to-Kill Comparison ({target.monsterHp.toLocaleString()} HP)
          </h3>
          <div className="text-xs font-bold text-[var(--accent)]">
            {comparison.winner === 'tie'
              ? 'Exact Tie in DPS'
              : comparison.winner === 'A'
                ? `${loadoutA.name} wins by ${formatSigned(comparison.deltaDps, 2)} DPS (${comparison.deltaDpsPct !== null ? formatSigned(comparison.deltaDpsPct, 1, '%') : '—'})`
                : `${loadoutB.name} wins by ${formatSigned(-comparison.deltaDps, 2)} DPS`}
          </div>
        </div>

        <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[var(--surface)] text-[var(--muted)]">
              <tr>
                <th className="text-left px-3 py-2.5 border-b border-[var(--border)] font-sans">
                  Metric
                </th>
                <th className="text-right px-3 py-2.5 border-b border-[var(--border)] font-sans">
                  {loadoutA.name} ({comparison.slotA.style})
                </th>
                <th className="text-right px-3 py-2.5 border-b border-[var(--border)] font-sans">
                  {loadoutB.name} ({comparison.slotB.style})
                </th>
                <th className="text-right px-3 py-2.5 border-b border-[var(--border)] font-sans">
                  Δ (A vs B)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2.5 font-sans font-semibold">Max Hit</td>
                <td className="px-3 py-2.5 text-right font-bold">{comparison.slotA.maxHit}</td>
                <td className="px-3 py-2.5 text-right font-bold">{comparison.slotB.maxHit}</td>
                <td className="px-3 py-2.5 text-right font-bold text-[var(--text)]">
                  {comparison.deltaMaxHit > 0 ? `+${comparison.deltaMaxHit}` : comparison.deltaMaxHit}{' '}
                  {comparison.deltaMaxHitPct !== null
                    ? `(${formatSigned(comparison.deltaMaxHitPct, 1, '%')})`
                    : ''}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2.5 font-sans font-semibold">Attack Roll (A)</td>
                <td className="px-3 py-2.5 text-right">
                  {comparison.slotA.attackRoll.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 text-right">
                  {comparison.slotB.attackRoll.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 text-right">
                  {formatSigned(
                    comparison.slotA.attackRoll - comparison.slotB.attackRoll,
                    0
                  )}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2.5 font-sans font-semibold">Defence Roll (D)</td>
                <td className="px-3 py-2.5 text-right">
                  {comparison.slotA.defenceRoll.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 text-right">
                  {comparison.slotB.defenceRoll.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 text-right">Style-specific</td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2.5 font-sans font-semibold">Hit Chance %</td>
                <td className="px-3 py-2.5 text-right font-bold text-[var(--accent)]">
                  {(comparison.slotA.hitChance * 100).toFixed(2)}%
                </td>
                <td className="px-3 py-2.5 text-right font-bold text-[var(--accent)]">
                  {(comparison.slotB.hitChance * 100).toFixed(2)}%
                </td>
                <td className="px-3 py-2.5 text-right font-bold text-[var(--text)]">
                  {formatSigned(comparison.deltaHitChance * 100, 2, ' pp')}{' '}
                  {comparison.deltaHitChanceRelPct !== null
                    ? `(${formatSigned(comparison.deltaHitChanceRelPct, 1, '%')})`
                    : ''}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2.5 font-sans font-semibold">Attack Speed</td>
                <td className="px-3 py-2.5 text-right">
                  {comparison.slotA.speedTicks}t ({(comparison.slotA.speedTicks * 0.6).toFixed(1)}s)
                </td>
                <td className="px-3 py-2.5 text-right">
                  {comparison.slotB.speedTicks}t ({(comparison.slotB.speedTicks * 0.6).toFixed(1)}s)
                </td>
                <td className="px-3 py-2.5 text-right">
                  {comparison.slotA.speedTicks - comparison.slotB.speedTicks} ticks
                </td>
              </tr>
              <tr
                className={`border-b border-[var(--border)]/60 ${
                  comparison.winner !== 'tie' ? 'bg-[rgba(139,92,246,0.12)]' : ''
                }`}
              >
                <td className="px-3 py-2.5 font-sans font-bold text-[var(--text)]">
                  DPS (Damage / Sec)
                </td>
                <td
                  className={`px-3 py-2.5 text-right font-bold ${
                    comparison.winner === 'A'
                      ? 'text-[var(--primary-light)]'
                      : 'text-[var(--text)]'
                  }`}
                >
                  {comparison.slotA.dps.toFixed(2)} ({comparison.slotA.dps.toFixed(3)})
                </td>
                <td
                  className={`px-3 py-2.5 text-right font-bold ${
                    comparison.winner === 'B'
                      ? 'text-[var(--primary-light)]'
                      : 'text-[var(--text)]'
                  }`}
                >
                  {comparison.slotB.dps.toFixed(2)} ({comparison.slotB.dps.toFixed(3)})
                </td>
                <td className="px-3 py-2.5 text-right font-bold text-[var(--accent)]">
                  {formatSigned(comparison.deltaDps, 2)}{' '}
                  {comparison.deltaDpsPct !== null
                    ? `(${formatSigned(comparison.deltaDpsPct, 1, '%')})`
                    : ''}
                </td>
              </tr>
              <tr className="text-[var(--text)]">
                <td className="px-3 py-2.5 font-sans font-bold">
                  Time-to-Kill (HP / DPS)
                </td>
                <td className="px-3 py-2.5 text-right font-bold">
                  {comparison.slotA.ttkSeconds !== null
                    ? `${comparison.slotA.ttkSeconds.toFixed(1)}s (${comparison.slotA.ttkTicks?.toFixed(1)}t)`
                    : '—'}
                </td>
                <td className="px-3 py-2.5 text-right font-bold">
                  {comparison.slotB.ttkSeconds !== null
                    ? `${comparison.slotB.ttkSeconds.toFixed(1)}s (${comparison.slotB.ttkTicks?.toFixed(1)}t)`
                    : '—'}
                </td>
                <td className="px-3 py-2.5 text-right font-bold text-[var(--primary-light)]">
                  {comparison.ttkSavedByASeconds !== null
                    ? comparison.ttkSavedByASeconds >= 0
                      ? `A saves ${comparison.ttkSavedByASeconds.toFixed(1)}s`
                      : `B saves ${Math.abs(comparison.ttkSavedByASeconds).toFixed(1)}s`
                    : '—'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {(comparison.slotA.slayerSalveNote || comparison.slotB.slayerSalveNote) && (
          <div className="bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.3)] rounded-xl p-3 flex items-start gap-2 text-[11px] text-[var(--text-soft)]">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              {comparison.slotA.slayerSalveNote && (
                <div>
                  <strong>{loadoutA.name}:</strong> {comparison.slotA.slayerSalveNote}
                </div>
              )}
              {comparison.slotB.slayerSalveNote && (
                <div>
                  <strong>{loadoutB.name}:</strong> {comparison.slotB.slayerSalveNote}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Side-by-Side Loadout Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LoadoutEditorCard
          slotLabel="Loadout A"
          config={loadoutA}
          target={target}
          onChange={setLoadoutA}
          isWinner={comparison.winner === 'A'}
        />
        <LoadoutEditorCard
          slotLabel="Loadout B"
          config={loadoutB}
          target={target}
          onChange={setLoadoutB}
          isWinner={comparison.winner === 'B'}
        />
      </div>

      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Fair Comparison Guarantee:</strong>{' '}
          Each slot runs the verified Melee, Ranged, or PvM Magic pipeline against the exact
          same shared target inputs, ensuring Defence vs Magic defence roll differences and
          target-specific toggles (Slayer, Undead, Dragon, CoX, ToA) never skew one slot
          unfairly.
        </p>
      </div>
    </div>
  );
}
