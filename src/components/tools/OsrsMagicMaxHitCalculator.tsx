/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  OSRS_MAGIC_POTIONS,
  OSRS_MAGIC_PRAYERS,
  OSRS_MAGIC_SPELLS,
  OSRS_POWERED_STAVES,
  OsrsMagicPotionId,
  OsrsMagicPrayerId,
  OsrsPoweredStaffId,
  calculateOsrsMagicCombat,
  computeOsrsHitChance
} from '../../data/osrsRangedMagicData';
import { OSRS_MAX_LEVEL, OSRS_MIN_LEVEL } from '../../data/osrsXpData';

export default function OsrsMagicMaxHitCalculator() {
  const [magicLevelRaw, setMagicLevelRaw] = useState<string>('99');
  const [potion, setPotion] = useState<OsrsMagicPotionId>('none');
  const [prayer, setPrayer] = useState<OsrsMagicPrayerId>('augury');
  const [poweredStaff, setPoweredStaff] = useState<OsrsPoweredStaffId>('none_spell');
  const [poweredStance, setPoweredStance] = useState<'accurate' | 'longrange'>('accurate');
  const [spellId, setSpellId] = useState<string>('fire_surge');
  const [applySpellTierCap, setApplySpellTierCap] = useState<boolean>(false);
  const [tomeOfFire, setTomeOfFire] = useState<boolean>(false);
  const [harmonisedStaff, setHarmonisedStaff] = useState<boolean>(false);
  const [smokeBattlestaff, setSmokeBattlestaff] = useState<boolean>(false);
  const [tormentedBracelet, setTormentedBracelet] = useState<boolean>(false);
  const [imbuedGodCape, setImbuedGodCape] = useState<boolean>(false);
  const [ancestralPieces, setAncestralPieces] = useState<0 | 1 | 2 | 3>(0);
  const [nightmareOrSotdOrKodai, setNightmareOrSotdOrKodai] = useState<boolean>(false);
  const [customDmgPctRaw, setCustomDmgPctRaw] = useState<string>('19');
  const [equipMagicAtkRaw, setEquipMagicAtkRaw] = useState<string>('50');
  const [voidMage, setVoidMage] = useState<boolean>(false);
  const [slayerHelmOnTask, setSlayerHelmOnTask] = useState<boolean>(false);
  const [shadowInToa, setShadowInToa] = useState<boolean>(false);
  const [targetMagicLevelRaw, setTargetMagicLevelRaw] = useState<string>('150');
  const [targetMagicDefRaw, setTargetMagicDefRaw] = useState<string>('100');

  const parsedMagicLevel =
    magicLevelRaw.trim() === '' ? OSRS_MIN_LEVEL : Number(magicLevelRaw);
  const magicOutOfRange =
    !Number.isFinite(parsedMagicLevel) ||
    parsedMagicLevel < OSRS_MIN_LEVEL ||
    parsedMagicLevel > OSRS_MAX_LEVEL;

  const parsedCustomDmgPct = customDmgPctRaw.trim() === '' ? 0 : Number(customDmgPctRaw);
  const parsedEquipMagicAtk =
    equipMagicAtkRaw.trim() === '' ? 0 : Number(equipMagicAtkRaw);
  const parsedTargetMagicLvl =
    targetMagicLevelRaw.trim() === '' ? 0 : Number(targetMagicLevelRaw);
  const parsedTargetMagicDef =
    targetMagicDefRaw.trim() === '' ? 0 : Number(targetMagicDefRaw);

  const selectedSpell = useMemo(
    () =>
      OSRS_MAGIC_SPELLS.find((s) => s.id === spellId) ??
      OSRS_MAGIC_SPELLS.find((s) => s.id === 'fire_surge')!,
    [spellId]
  );

  const isPowered = poweredStaff !== 'none_spell';

  const combat = useMemo(
    () =>
      calculateOsrsMagicCombat({
        magicLevel: Number.isFinite(parsedMagicLevel)
          ? parsedMagicLevel
          : OSRS_MIN_LEVEL,
        potion,
        prayer,
        poweredStaff,
        poweredStance,
        spellId,
        applySpellTierCap,
        tomeOfFire,
        harmonisedStaff,
        smokeBattlestaff,
        tormentedBracelet,
        imbuedGodCape,
        ancestralPieces,
        nightmareOrSotdOrKodai,
        customEquipMagicDamagePct: Number.isFinite(parsedCustomDmgPct)
          ? Math.max(0, parsedCustomDmgPct)
          : 0,
        equipMagicAttackBonus: Number.isFinite(parsedEquipMagicAtk)
          ? parsedEquipMagicAtk
          : 0,
        voidMage,
        slayerHelmOnTask,
        shadowInToa
      }),
    [
      parsedMagicLevel,
      potion,
      prayer,
      poweredStaff,
      poweredStance,
      spellId,
      applySpellTierCap,
      tomeOfFire,
      harmonisedStaff,
      smokeBattlestaff,
      tormentedBracelet,
      imbuedGodCape,
      ancestralPieces,
      nightmareOrSotdOrKodai,
      parsedCustomDmgPct,
      parsedEquipMagicAtk,
      voidMage,
      slayerHelmOnTask,
      shadowInToa
    ]
  );

  const safeTargetMagic = Number.isFinite(parsedTargetMagicLvl)
    ? Math.max(0, Math.floor(parsedTargetMagicLvl))
    : 0;
  const safeTargetMagicDef = Number.isFinite(parsedTargetMagicDef)
    ? Math.max(-64, Math.floor(parsedTargetMagicDef))
    : 0;
  const targetDefenceRoll = (safeTargetMagic + 9) * (safeTargetMagicDef + 64);
  const hitChance = computeOsrsHitChance(combat.attackRoll, targetDefenceRoll);

  const loadPresetFireSurge = () => {
    setMagicLevelRaw('99');
    setPotion('none');
    setPrayer('augury');
    setPoweredStaff('none_spell');
    setSpellId('fire_surge');
    setApplySpellTierCap(false);
    setTomeOfFire(false);
    setHarmonisedStaff(false);
    setSmokeBattlestaff(false);
    setTormentedBracelet(false);
    setImbuedGodCape(false);
    setAncestralPieces(0);
    setNightmareOrSotdOrKodai(false);
    setCustomDmgPctRaw('19'); // +19% custom gear + 4% Augury = +23% total -> floor(24 * 1.23) = 29
    setEquipMagicAtkRaw('50');
    setVoidMage(false);
    setSlayerHelmOnTask(false);
    setShadowInToa(false);
    setTargetMagicLevelRaw('150');
    setTargetMagicDefRaw('100');
  };

  const loadPresetSwampTrident = () => {
    setMagicLevelRaw('99');
    setPotion('none');
    setPrayer('none');
    setPoweredStaff('trident_swamp');
    setPoweredStance('accurate');
    setTomeOfFire(false);
    setHarmonisedStaff(false);
    setSmokeBattlestaff(false);
    setTormentedBracelet(true); // +5%
    setImbuedGodCape(true); // +2%
    setAncestralPieces(1); // +2%
    setNightmareOrSotdOrKodai(false);
    setCustomDmgPctRaw('1'); // total +10% -> floor(31 * 1.10) = 34
    setEquipMagicAtkRaw('85');
    setVoidMage(false);
    setSlayerHelmOnTask(false);
    setShadowInToa(false);
    setTargetMagicLevelRaw('150');
    setTargetMagicDefRaw('100');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Magic Max Hit &amp; PvM Accuracy Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Evaluates Standard/Ancient spells, visible-level Powered Staves (Seas, Swamp,
            Sanguinesti, Tumeken&apos;s Shadow), Magic Damage % stacking, and PvM Attack
            vs NPC Magic Defence rolls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={loadPresetFireSurge}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            Preset: Fire Surge +23% (29)
          </button>
          <button
            type="button"
            onClick={loadPresetSwampTrident}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            Preset: Swamp Trident +10% (34)
          </button>
          <button
            type="button"
            onClick={loadPresetFireSurge}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer inline-flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Formula Convention */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 text-xs text-[var(--text-soft)]">
        <div className="font-semibold text-[var(--text)]">
          Explicit OSRS Magic Formula Convention (PvM Only for Accuracy)
        </div>
        <div className="font-mono text-[11px] text-[var(--primary-light)] space-y-0.5">
          <div>MaxHit = floor(BaseMaxHit × (1 + TotalMagicDamagePct / 100))</div>
          <div>
            EffMagic = floor((Magic + Boost) × Prayer) [×1.45 Void Mage] + Stance (+3/+1
            powered, +0 spellbook) + 8
          </div>
          <div>
            A = EffMagic × (MagicAtk + 64) [×1.15 Slayer] · D = (NPC_Magic + 9) ×
            (NPC_MagicDef + 64)
          </div>
        </div>
        <p className="text-[11px] text-[var(--muted)] leading-relaxed">
          <strong>PvM Only:</strong> An NPC&apos;s Defence level is irrelevant against
          Magic attacks — Magic Defence Roll D uses the target&apos;s Magic level and Magic
          Defence bonus. Powered staves scale base max hit directly from your visible Magic
          level (base level + potion/heart boost).
        </p>
      </div>

      {/* Unverified / Conflicting Items Exclusion Notice */}
      <div className="bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.3)] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          <strong>Source-Conflict Exclusions:</strong> To prevent unverified damage or
          accuracy assumptions, <strong>Occult necklace</strong> (5% vs 10% conflict),{' '}
          <strong>Elite Void Mage damage</strong> (2.5% vs 5% conflict), and{' '}
          <strong>Salve amulet (ei) Magic accuracy</strong> (×1.15 vs ×1.20 conflict) are
          excluded as fixed presets. Enter any verified equipment Magic Damage % in the{' '}
          <em>Custom / Other Verified Gear Magic Damage %</em> field below.
        </p>
      </div>

      {/* Setup Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Magic Level, Boosts, Prayer, Cast Type */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
            Magic Level, Boosts, Prayer &amp; Spell / Staff
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="osrs-magic-level"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Magic Level (1–99)
              </label>
              <input
                id="osrs-magic-level"
                type="number"
                min={OSRS_MIN_LEVEL}
                max={OSRS_MAX_LEVEL}
                step={1}
                value={magicLevelRaw}
                onChange={(e) => setMagicLevelRaw(e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
              {magicOutOfRange && (
                <p className="text-[11px] text-amber-400">Clamped to OSRS range 1–99.</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-magic-potion"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Magic Boost / Heart
              </label>
              <select
                id="osrs-magic-potion"
                value={potion}
                onChange={(e) => setPotion(e.target.value as OsrsMagicPotionId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_MAGIC_POTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} ({opt.formulaLabel})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-magic-prayer"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Magic Prayer
              </label>
              <select
                id="osrs-magic-prayer"
                value={prayer}
                onChange={(e) => setPrayer(e.target.value as OsrsMagicPrayerId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_MAGIC_PRAYERS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="osrs-magic-powered"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Cast Source (Spellbook vs Powered Staff)
              </label>
              <select
                id="osrs-magic-powered"
                value={poweredStaff}
                onChange={(e) => setPoweredStaff(e.target.value as OsrsPoweredStaffId)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_POWERED_STAVES.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!isPowered ? (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-magic-spell"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Spell Selection ({selectedSpell.tier} tier · cap{' '}
                  {selectedSpell.tierCapMaxHit})
                </label>
                <select
                  id="osrs-magic-spell"
                  value={spellId}
                  onChange={(e) => setSpellId(e.target.value)}
                  className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                >
                  {OSRS_MAGIC_SPELLS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Lv {s.requiredLevel} · Base {s.baseMaxHit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2 text-xs text-[var(--text-soft)]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applySpellTierCap}
                    onChange={(e) => setApplySpellTierCap(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>
                    Use Spell Tier Cap ({selectedSpell.tierCapMaxHit}) for Elemental
                    weakness scaling
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tomeOfFire}
                    disabled={!selectedSpell.isFireSpell}
                    onChange={(e) => setTomeOfFire(e.target.checked)}
                    className="accent-[var(--primary)] disabled:opacity-40"
                  />
                  <span className={!selectedSpell.isFireSpell ? 'opacity-50' : ''}>
                    Tome of fire (+50% on Fire spells; applied as pre-multiplier step —
                    verify multiplier ordering on live Wiki)
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={harmonisedStaff}
                    onChange={(e) => setHarmonisedStaff(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>
                    Harmonised nightmare staff (+15% Magic Dmg; casts standard spells in 4
                    ticks)
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={smokeBattlestaff}
                    disabled={!selectedSpell.isStandardSpellbook}
                    onChange={(e) => setSmokeBattlestaff(e.target.checked)}
                    className="accent-[var(--primary)] disabled:opacity-40"
                  />
                  <span className={!selectedSpell.isStandardSpellbook ? 'opacity-50' : ''}>
                    Smoke battlestaff (+10% invisible Dmg &amp; +10% Acc, Standard
                    spellbook only)
                  </span>
                </label>
              </div>
            </div>
          ) : (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Powered Staff Stance (+3 Accurate / +1 Longrange)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPoweredStance('accurate')}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      poweredStance === 'accurate'
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                    }`}
                  >
                    Accurate (+3)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPoweredStance('longrange')}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      poweredStance === 'longrange'
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                    }`}
                  >
                    Longrange (+1)
                  </button>
                </div>
              </div>

              {poweredStaff === 'tumekens_shadow' && (
                <label className="inline-flex items-start gap-2 cursor-pointer text-xs text-[var(--text-soft)]">
                  <input
                    type="checkbox"
                    checked={shadowInToa}
                    onChange={(e) => setShadowInToa(e.target.checked)}
                    className="accent-[var(--primary)] mt-0.5"
                  />
                  <span>
                    Inside Tombs of Amascut (×4 worn equipment Magic Atk &amp; Dmg%
                    instead of ×3; Dmg% capped at 100%; never multiplies Void/Slayer/Prayer)
                  </span>
                </label>
              )}

              {poweredStaff === 'sanguinesti' && (
                <p className="text-[11px] text-[var(--muted)]">
                  Sanguinesti staff special heal &amp; 1-in-5 +8 bonus damage affects DPS
                  only and is excluded from Max Hit.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right: Magic Damage %, Attack Bonus & Target NPC */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
            Verified Magic Gear &amp; PvM Target Stats
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[var(--text-soft)]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={tormentedBracelet}
                onChange={(e) => setTormentedBracelet(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              <span>Tormented bracelet (+5%)</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={imbuedGodCape}
                onChange={(e) => setImbuedGodCape(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              <span>Imbued god cape (+2%)</span>
            </label>

            {!isPowered && (
              <label className="inline-flex items-center gap-2 cursor-pointer sm:col-span-2">
                <input
                  type="checkbox"
                  checked={nightmareOrSotdOrKodai}
                  onChange={(e) => setNightmareOrSotdOrKodai(e.target.checked)}
                  className="accent-[var(--primary)]"
                />
                <span>Staff of the dead / Nightmare staff / Kodai wand (+15%)</span>
              </label>
            )}

            <div className="space-y-1">
              <label
                htmlFor="osrs-magic-ancestral"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Ancestral Armour (+2% / piece)
              </label>
              <select
                id="osrs-magic-ancestral"
                value={ancestralPieces}
                onChange={(e) =>
                  setAncestralPieces(Number(e.target.value) as 0 | 1 | 2 | 3)
                }
                className="field w-full px-3 py-1.5 text-xs font-semibold text-[var(--text)]"
              >
                <option value={0}>0 pieces (+0%)</option>
                <option value={1}>1 piece (+2%)</option>
                <option value={2}>2 pieces (+4%)</option>
                <option value={3}>3 pieces (+6%)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="osrs-magic-custom-dmg"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Custom Verified Equipment Dmg %
              </label>
              <input
                id="osrs-magic-custom-dmg"
                type="number"
                min={0}
                max={200}
                step="any"
                value={customDmgPctRaw}
                onChange={(e) => setCustomDmgPctRaw(e.target.value)}
                className="field w-full px-3 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="osrs-magic-atk-bonus"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Worn Magic Attack Bonus
              </label>
              <input
                id="osrs-magic-atk-bonus"
                type="number"
                min={-64}
                max={500}
                step={1}
                value={equipMagicAtkRaw}
                onChange={(e) => setEquipMagicAtkRaw(e.target.value)}
                className="field w-full px-3 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="flex flex-col justify-center gap-1.5 pt-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={voidMage}
                  onChange={(e) => setVoidMage(e.target.checked)}
                  className="accent-[var(--primary)]"
                />
                <span>Void Mage (×1.45 EffMagic Acc)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={slayerHelmOnTask}
                  onChange={(e) => setSlayerHelmOnTask(e.target.checked)}
                  className="accent-[var(--primary)]"
                />
                <span>Slayer helm (i) on task (×1.15 Acc)</span>
              </label>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="osrs-magic-target-lvl"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Target NPC Magic Level (PvM)
              </label>
              <input
                id="osrs-magic-target-lvl"
                type="number"
                min={0}
                max={2000}
                step={1}
                value={targetMagicLevelRaw}
                onChange={(e) => setTargetMagicLevelRaw(e.target.value)}
                className="field w-full px-3 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="osrs-magic-target-def"
                className="text-xs font-semibold text-[var(--text-soft)] block"
              >
                Target NPC Magic Defence Bonus
              </label>
              <input
                id="osrs-magic-target-def"
                type="number"
                min={-64}
                max={2000}
                step={1}
                value={targetMagicDefRaw}
                onChange={(e) => setTargetMagicDefRaw(e.target.value)}
                className="field w-full px-3 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Magic Max Hit
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {combat.finalMaxHit}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Base {combat.baseMaxHitAfterTome} × {(1 + combat.totalMagicDamagePct / 100).toFixed(2)}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Magic Damage %
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            +{combat.totalMagicDamagePct}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Equip {combat.equipmentMagicDamagePctAfterShadow}% · Prayer{' '}
            {combat.prayerDamagePctBonus}%
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            PvM Magic Attack Roll (A)
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {combat.attackRoll.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            EffMagic = {combat.effectiveMagicAttack}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            PvM Hit Chance vs D
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {(hitChance * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            D = {targetDefenceRoll.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Step-by-Step Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">
          Step-by-Step Magic Calculation Breakdown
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
                <td className="px-3 py-2 font-sans font-semibold">
                  1. Visible Magic Level
                </td>
                <td className="px-3 py-2">
                  {combat.baseMagicLevel} + {combat.potionBoost}
                </td>
                <td className="px-3 py-2 text-right font-bold">
                  {combat.visibleMagicLevel}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">2. Base Max Hit</td>
                <td className="px-3 py-2">
                  {isPowered
                    ? `Powered staff at visible Magic ${combat.visibleMagicLevel}`
                    : `${selectedSpell.name}${
                        combat.baseMaxHitAfterTome !== combat.baseMaxHitBeforeTome
                          ? ` → Tome +50% (${combat.baseMaxHitAfterTome})`
                          : ''
                      }`}
                </td>
                <td className="px-3 py-2 text-right font-bold">
                  {combat.baseMaxHitAfterTome}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  3. Total Magic Damage %
                </td>
                <td className="px-3 py-2">
                  Equip ({combat.equipmentMagicDamagePctAfterShadow}%) + Prayer (
                  {combat.prayerDamagePctBonus}%){' '}
                  {combat.smokeAccApplied ? '+ Smoke (+10%)' : ''}
                </td>
                <td className="px-3 py-2 text-right font-bold text-[var(--accent)]">
                  +{combat.totalMagicDamagePct}%
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text)] bg-[rgba(139,92,246,0.12)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  4. Final Magic Max Hit
                </td>
                <td className="px-3 py-2">
                  floor({combat.baseMaxHitAfterTome} ×{' '}
                  {(1 + combat.totalMagicDamagePct / 100).toFixed(2)})
                </td>
                <td className="px-3 py-2 text-right font-bold text-[var(--primary-light)]">
                  {combat.finalMaxHit}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  5. Effective Magic Attack (PvM)
                </td>
                <td className="px-3 py-2">
                  floor({combat.visibleMagicLevel} ×{' '}
                  {(combat.prayerAttPercent / 100).toFixed(2)}){' '}
                  {voidMage ? '× 1.45 Void' : ''} + {combat.stanceBonus} stance + 8
                </td>
                <td className="px-3 py-2 text-right font-bold">
                  {combat.effectiveMagicAttack}
                </td>
              </tr>
              <tr className="text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  6. PvM Attack vs Defence Roll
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
          <strong className="text-[var(--text-soft)]">Casting Speeds:</strong> Standard &amp;
          Ancient spells cast at 5 ticks (Harmonised nightmare staff casts standard spells
          at 4 ticks); Tridents &amp; Sanguinesti staff cast at 4 ticks; Tumeken&apos;s
          shadow casts at 5 ticks. Current setup speed:{' '}
          <strong className="text-[var(--text)]">{combat.defaultSpeedTicks} ticks</strong>{' '}
          ({(combat.defaultSpeedTicks * 0.6).toFixed(1)}s per cast).
        </p>
      </div>
    </div>
  );
}
