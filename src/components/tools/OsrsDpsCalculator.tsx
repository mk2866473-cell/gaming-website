/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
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
  OsrsRangedVoidId,
  calculateOsrsMagicCombat,
  calculateOsrsRangedCombat,
  computeOsrsDps,
  computeOsrsHitChance
} from '../../data/osrsRangedMagicData';
import { OSRS_MAX_LEVEL, OSRS_MIN_LEVEL } from '../../data/osrsXpData';

type OsrsCombatStyleTab = 'melee' | 'ranged' | 'magic';
type OsrsRangedWeaponClass = 'bow_dart_blowpipe' | 'crossbow';

export default function OsrsDpsCalculator() {
  const [styleTab, setStyleTab] = useState<OsrsCombatStyleTab>('melee');

  // ==================== MELEE STATE ====================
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

  // ==================== RANGED STATE (D1 Default) ====================
  const [rangedLevelRaw, setRangedLevelRaw] = useState<string>('99');
  const [rangedPotion, setRangedPotion] = useState<OsrsRangedPotionId>('ranging');
  const [rangedPrayer, setRangedPrayer] = useState<OsrsRangedPrayerId>('rigour');
  const [rangedStance, setRangedStance] = useState<OsrsRangedStanceId>('accurate');
  const [rangedVoid, setRangedVoid] = useState<OsrsRangedVoidId>('none');
  const [rangedEquipStrRaw, setRangedEquipStrRaw] = useState<string>('49');
  const [rangedAtkBonusRaw, setRangedAtkBonusRaw] = useState<string>('100');
  const [rangedTaskNeck, setRangedTaskNeck] = useState<OsrsRangedTaskNeckId>('none');
  const [rangedSpecialGear, setRangedSpecialGear] =
    useState<OsrsRangedSpecialGearId>('none');
  const [crystalHelm, setCrystalHelm] = useState<boolean>(true);
  const [crystalBody, setCrystalBody] = useState<boolean>(true);
  const [crystalLegs, setCrystalLegs] = useState<boolean>(true);
  const [tbowMagicRaw, setTbowMagicRaw] = useState<string>('250');
  const [tbowMagicAtkRaw, setTbowMagicAtkRaw] = useState<string>('0');
  const [tbowInCox, setTbowInCox] = useState<boolean>(false);
  const [rangedWeaponClass, setRangedWeaponClass] =
    useState<OsrsRangedWeaponClass>('bow_dart_blowpipe');
  const [allowCrossbowRapid, setAllowCrossbowRapid] = useState<boolean>(false);
  const [rangedBaseTicksRaw, setRangedBaseTicksRaw] = useState<string>('4');
  const [rangedTargetDefRaw, setRangedTargetDefRaw] = useState<string>('100');
  const [rangedTargetBonusRaw, setRangedTargetBonusRaw] = useState<string>('50');
  const [rangedMonsterHpRaw, setRangedMonsterHpRaw] = useState<string>('250');

  // ==================== MAGIC STATE (D2 Default) ====================
  const [magicLevelRaw, setMagicLevelRaw] = useState<string>('99');
  const [magicPotion, setMagicPotion] = useState<OsrsMagicPotionId>('none');
  const [magicPrayer, setMagicPrayer] = useState<OsrsMagicPrayerId>('augury');
  const [poweredStaff, setPoweredStaff] = useState<OsrsPoweredStaffId>('none_spell');
  const [poweredStance, setPoweredStance] = useState<'accurate' | 'longrange'>(
    'accurate'
  );
  const [spellId, setSpellId] = useState<string>('fire_surge');
  const [applySpellTierCap, setApplySpellTierCap] = useState<boolean>(false);
  const [tomeOfFire, setTomeOfFire] = useState<boolean>(false);
  const [harmonisedStaff, setHarmonisedStaff] = useState<boolean>(false);
  const [smokeBattlestaff, setSmokeBattlestaff] = useState<boolean>(false);
  const [tormentedBracelet, setTormentedBracelet] = useState<boolean>(false);
  const [imbuedGodCape, setImbuedGodCape] = useState<boolean>(false);
  const [ancestralPieces, setAncestralPieces] = useState<0 | 1 | 2 | 3>(0);
  const [nightmareOrSotdOrKodai, setNightmareOrSotdOrKodai] = useState<boolean>(false);
  const [magicCustomDmgRaw, setMagicCustomDmgRaw] = useState<string>('19');
  const [magicAtkBonusRaw, setMagicAtkBonusRaw] = useState<string>('50');
  const [magicVoid, setMagicVoid] = useState<boolean>(false);
  const [magicSlayer, setMagicSlayer] = useState<boolean>(false);
  const [shadowInToa, setShadowInToa] = useState<boolean>(false);
  const [magicTargetMagicLvlRaw, setMagicTargetMagicLvlRaw] = useState<string>('150');
  const [magicTargetMagicDefRaw, setMagicTargetMagicDefRaw] = useState<string>('100');
  const [magicMonsterHpRaw, setMagicMonsterHpRaw] = useState<string>('250');

  // ==================== MELEE COMPUTATION ====================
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

  const meleeResult = useMemo(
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

  // ==================== RANGED COMPUTATION ====================
  const parsedRangedLevel =
    rangedLevelRaw.trim() === '' ? OSRS_MIN_LEVEL : Number(rangedLevelRaw);
  const parsedRangedEquipStr =
    rangedEquipStrRaw.trim() === '' ? 0 : Number(rangedEquipStrRaw);
  const parsedRangedAtkBonus =
    rangedAtkBonusRaw.trim() === '' ? 0 : Number(rangedAtkBonusRaw);
  const parsedTbowMagic = tbowMagicRaw.trim() === '' ? 0 : Number(tbowMagicRaw);
  const parsedTbowMagicAtk =
    tbowMagicAtkRaw.trim() === '' ? 0 : Number(tbowMagicAtkRaw);
  const parsedRangedBaseTicks =
    rangedBaseTicksRaw.trim() === '' ? 4 : Number(rangedBaseTicksRaw);
  const parsedRangedTargetDef =
    rangedTargetDefRaw.trim() === '' ? 0 : Number(rangedTargetDefRaw);
  const parsedRangedTargetBonus =
    rangedTargetBonusRaw.trim() === '' ? 0 : Number(rangedTargetBonusRaw);
  const parsedRangedMonsterHp =
    rangedMonsterHpRaw.trim() === '' ? 100 : Number(rangedMonsterHpRaw);

  const rangedCombat = useMemo(
    () =>
      calculateOsrsRangedCombat({
        rangedLevel: Number.isFinite(parsedRangedLevel)
          ? parsedRangedLevel
          : OSRS_MIN_LEVEL,
        potion: rangedPotion,
        prayer: rangedPrayer,
        stance: rangedStance,
        voidType: rangedVoid,
        equipRangedStrength: Number.isFinite(parsedRangedEquipStr)
          ? parsedRangedEquipStr
          : 0,
        rangedAttackBonus: Number.isFinite(parsedRangedAtkBonus)
          ? parsedRangedAtkBonus
          : 0,
        taskNeck: rangedTaskNeck,
        specialGear: rangedSpecialGear,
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
      rangedPotion,
      rangedPrayer,
      rangedStance,
      rangedVoid,
      parsedRangedEquipStr,
      parsedRangedAtkBonus,
      rangedTaskNeck,
      rangedSpecialGear,
      crystalHelm,
      crystalBody,
      crystalLegs,
      parsedTbowMagic,
      parsedTbowMagicAtk,
      tbowInCox
    ]
  );

  const safeRangedBaseTicks =
    Number.isFinite(parsedRangedBaseTicks) && parsedRangedBaseTicks >= 1
      ? Math.floor(parsedRangedBaseTicks)
      : 4;
  const rapidApplies =
    rangedStance === 'rapid' &&
    (rangedWeaponClass === 'bow_dart_blowpipe' || allowCrossbowRapid);
  const effectiveRangedTicks = rapidApplies
    ? Math.max(1, safeRangedBaseTicks - 1)
    : safeRangedBaseTicks;

  const rangedTargetDefLevel = Number.isFinite(parsedRangedTargetDef)
    ? Math.max(0, Math.floor(parsedRangedTargetDef))
    : 0;
  const rangedTargetDefBonus = Number.isFinite(parsedRangedTargetBonus)
    ? Math.max(-64, Math.floor(parsedRangedTargetBonus))
    : 0;
  const rangedMonsterHp =
    Number.isFinite(parsedRangedMonsterHp) && parsedRangedMonsterHp >= 1
      ? parsedRangedMonsterHp
      : 100;

  const rangedDefenceRoll =
    (rangedTargetDefLevel + 9) * (rangedTargetDefBonus + 64);
  const rangedHitChance = computeOsrsHitChance(
    rangedCombat.attackRoll,
    rangedDefenceRoll
  );
  const rangedDps = computeOsrsDps(
    rangedHitChance,
    rangedCombat.finalMaxHit,
    effectiveRangedTicks
  );
  const rangedAvgPerHit = rangedCombat.finalMaxHit / 2;
  const rangedExpectedPerShot = rangedHitChance * rangedAvgPerHit;
  const rangedTtkSeconds = rangedDps > 0 ? rangedMonsterHp / rangedDps : null;
  const rangedTtkTicks = rangedTtkSeconds !== null ? rangedTtkSeconds / 0.6 : null;

  // ==================== MAGIC COMPUTATION ====================
  const parsedMagicLevel =
    magicLevelRaw.trim() === '' ? OSRS_MIN_LEVEL : Number(magicLevelRaw);
  const parsedMagicCustomDmg =
    magicCustomDmgRaw.trim() === '' ? 0 : Number(magicCustomDmgRaw);
  const parsedMagicAtkBonus =
    magicAtkBonusRaw.trim() === '' ? 0 : Number(magicAtkBonusRaw);
  const parsedMagicTargetLvl =
    magicTargetMagicLvlRaw.trim() === '' ? 0 : Number(magicTargetMagicLvlRaw);
  const parsedMagicTargetDef =
    magicTargetMagicDefRaw.trim() === '' ? 0 : Number(magicTargetMagicDefRaw);
  const parsedMagicMonsterHp =
    magicMonsterHpRaw.trim() === '' ? 100 : Number(magicMonsterHpRaw);

  const selectedSpell = useMemo(
    () =>
      OSRS_MAGIC_SPELLS.find((s) => s.id === spellId) ??
      OSRS_MAGIC_SPELLS.find((s) => s.id === 'fire_surge')!,
    [spellId]
  );

  const magicCombat = useMemo(
    () =>
      calculateOsrsMagicCombat({
        magicLevel: Number.isFinite(parsedMagicLevel)
          ? parsedMagicLevel
          : OSRS_MIN_LEVEL,
        potion: magicPotion,
        prayer: magicPrayer,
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
        customEquipMagicDamagePct: Number.isFinite(parsedMagicCustomDmg)
          ? Math.max(0, parsedMagicCustomDmg)
          : 0,
        equipMagicAttackBonus: Number.isFinite(parsedMagicAtkBonus)
          ? parsedMagicAtkBonus
          : 0,
        voidMage: magicVoid,
        slayerHelmOnTask: magicSlayer,
        shadowInToa
      }),
    [
      parsedMagicLevel,
      magicPotion,
      magicPrayer,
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
      parsedMagicCustomDmg,
      parsedMagicAtkBonus,
      magicVoid,
      magicSlayer,
      shadowInToa
    ]
  );

  const magicTargetMagicLvl = Number.isFinite(parsedMagicTargetLvl)
    ? Math.max(0, Math.floor(parsedMagicTargetLvl))
    : 0;
  const magicTargetMagicDef = Number.isFinite(parsedMagicTargetDef)
    ? Math.max(-64, Math.floor(parsedMagicTargetDef))
    : 0;
  const magicMonsterHp =
    Number.isFinite(parsedMagicMonsterHp) && parsedMagicMonsterHp >= 1
      ? parsedMagicMonsterHp
      : 100;

  const magicDefenceRoll = (magicTargetMagicLvl + 9) * (magicTargetMagicDef + 64);
  const magicHitChance = computeOsrsHitChance(
    magicCombat.attackRoll,
    magicDefenceRoll
  );
  const magicDps = computeOsrsDps(
    magicHitChance,
    magicCombat.finalMaxHit,
    magicCombat.defaultSpeedTicks
  );
  const magicAvgPerHit = magicCombat.finalMaxHit / 2;
  const magicExpectedPerCast = magicHitChance * magicAvgPerHit;
  const magicTtkSeconds = magicDps > 0 ? magicMonsterHp / magicDps : null;
  const magicTtkTicks = magicTtkSeconds !== null ? magicTtkSeconds / 0.6 : null;

  // ==================== HANDLERS ====================
  const handlePotionChange = (nextPotion: OsrsMeleePotionId) => {
    setStrengthPotion(nextPotion);
    if (nextPotion === 'super_combat') {
      setAttackBoost('super');
    }
  };

  const handleResetActiveTab = () => {
    if (styleTab === 'melee') {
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
    } else if (styleTab === 'ranged') {
      setRangedLevelRaw('99');
      setRangedPotion('ranging');
      setRangedPrayer('rigour');
      setRangedStance('accurate');
      setRangedVoid('none');
      setRangedEquipStrRaw('49');
      setRangedAtkBonusRaw('100');
      setRangedTaskNeck('none');
      setRangedSpecialGear('none');
      setCrystalHelm(true);
      setCrystalBody(true);
      setCrystalLegs(true);
      setTbowMagicRaw('250');
      setTbowMagicAtkRaw('0');
      setTbowInCox(false);
      setRangedWeaponClass('bow_dart_blowpipe');
      setAllowCrossbowRapid(false);
      setRangedBaseTicksRaw('4');
      setRangedTargetDefRaw('100');
      setRangedTargetBonusRaw('50');
      setRangedMonsterHpRaw('250');
    } else {
      setMagicLevelRaw('99');
      setMagicPotion('none');
      setMagicPrayer('augury');
      setPoweredStaff('none_spell');
      setPoweredStance('accurate');
      setSpellId('fire_surge');
      setApplySpellTierCap(false);
      setTomeOfFire(false);
      setHarmonisedStaff(false);
      setSmokeBattlestaff(false);
      setTormentedBracelet(false);
      setImbuedGodCape(false);
      setAncestralPieces(0);
      setNightmareOrSotdOrKodai(false);
      setMagicCustomDmgRaw('19');
      setMagicAtkBonusRaw('50');
      setMagicVoid(false);
      setMagicSlayer(false);
      setShadowInToa(false);
      setMagicTargetMagicLvlRaw('150');
      setMagicTargetMagicDefRaw('100');
      setMagicMonsterHpRaw('250');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Style Tabs */}
      <div className="flex flex-col gap-4 pb-4 border-b border-[var(--border)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
              OSRS Combat DPS &amp; Time-to-Kill Calculator (Melee · Ranged · Magic)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Unified Batch-1 Hit Chance and 0.6s-tick DPS calculator across Melee, Ranged,
              and PvM Magic using user-entered gear bonuses and target NPC stats (zero
              weapon or monster databases).
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetActiveTab}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Active Style</span>
          </button>
        </div>

        {/* Combat Style Switcher */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'melee', label: 'Melee DPS (Worked: 7.630)' },
              { id: 'ranged', label: 'Ranged DPS (Worked: 4.00)' },
              { id: 'magic', label: 'Magic DPS (Worked: 1.38)' }
            ] as const
          ).map((tab) => {
            const active = styleTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStyleTab(tab.id)}
                className={`px-3 py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-sm'
                    : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Explicit Shared Convention Statement */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 text-xs text-[var(--text-soft)]">
        <div className="font-semibold text-[var(--text)]">
          Shared Batch-1 Hit Chance &amp; DPS Equations Used Across All 3 Styles
        </div>
        <div className="font-mono text-[11px] text-[var(--primary-light)] space-y-0.5">
          <div>HitChance = A &gt; D ? 1 − (D+2)/(2×(A+1)) : A/(2×(D+1))</div>
          <div>
            DPS = (HitChance × MaxHit) / (2 × 0.6 × SpeedTicks) · Avg Hit = MaxHit / 2 ·
            TTK = HP / DPS
          </div>
        </div>
        <p className="text-[11px] text-[var(--muted)] leading-relaxed">
          {styleTab === 'melee' &&
            'Melee uses E = floor(boosted × prayer) + stance + 8 and MaxHit = floor((E_str × (StrBonus + 64) + 320) / 640).'}
          {styleTab === 'ranged' &&
            'Ranged uses EffStr/EffAtt with Rigour split multipliers (1.23 Str / 1.20 Atk), Void effective-level floor, and Rapid −1t only when weapon class permits.'}
          {styleTab === 'magic' &&
            'Magic uses PvM-only NPC Magic level + Magic Defence bonus (NPC Defence level is irrelevant vs Magic), visible-level powered staves, and 5t spellbook / 4t Harmonised or Trident / 5t Shadow speeds.'}
        </p>
      </div>

      {/* ==================== TAB 1: MELEE ==================== */}
      {styleTab === 'melee' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                Player Melee Levels, Gear &amp; Buffs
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

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs font-mono tabular-nums">
                <div className="font-sans font-semibold text-[var(--text)]">
                  Melee Accuracy Roll Comparison
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">Effective Attack (E_att):</span>
                  <span className="font-bold text-[var(--text)]">
                    {meleeResult.effectiveAttack}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">
                    Attack Roll A = {meleeResult.effectiveAttack} × (
                    {meleeResult.attackBonus} + 64):
                  </span>
                  <span className="font-bold text-[var(--primary-light)]">
                    {meleeResult.attackRoll.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">
                    Defence Roll D = ({meleeResult.targetDefenceLevel} + 9) × (
                    {meleeResult.targetDefenceBonus} + 64):
                  </span>
                  <span className="font-bold text-[var(--accent)]">
                    {meleeResult.defenceRoll.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                DPS (Damage / Sec)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {meleeResult.dps.toFixed(3)}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {meleeResult.attackSpeedTicks} ticks (
                {meleeResult.attackIntervalSeconds.toFixed(1)}s/hit)
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Hit Chance
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {(meleeResult.hitChance * 100).toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {meleeResult.attackRoll > meleeResult.defenceRoll
                  ? 'A > D branch'
                  : 'A ≤ D branch'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Melee Max Hit
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {meleeResult.maxHit}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                E_str = {meleeResult.maxHitResult.effectiveStrength}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Avg Damage / Hit
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {meleeResult.averageDamagePerHit.toFixed(2)}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                Expected/swing: {meleeResult.expectedDamagePerSwing.toFixed(2)}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 col-span-2 lg:col-span-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Time-to-Kill ({meleeResult.monsterHp} HP)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {meleeResult.ttkSeconds !== null
                  ? `${meleeResult.ttkSeconds.toFixed(2)}s`
                  : '—'}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {meleeResult.ttkTicks !== null
                  ? `≈ ${meleeResult.ttkTicks.toFixed(1)} ticks`
                  : '0 DPS'}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ==================== TAB 2: RANGED ==================== */}
      {styleTab === 'ranged' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                Player Ranged Setup, Gear &amp; Tick Speed
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-lvl"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Ranged Level (1–99)
                  </label>
                  <input
                    id="osrs-rdps-lvl"
                    type="number"
                    min={OSRS_MIN_LEVEL}
                    max={OSRS_MAX_LEVEL}
                    step={1}
                    value={rangedLevelRaw}
                    onChange={(e) => setRangedLevelRaw(e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-potion"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Ranged Potion
                  </label>
                  <select
                    id="osrs-rdps-potion"
                    value={rangedPotion}
                    onChange={(e) =>
                      setRangedPotion(e.target.value as OsrsRangedPotionId)
                    }
                    className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                  >
                    {OSRS_RANGED_POTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-prayer"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Ranged Prayer
                  </label>
                  <select
                    id="osrs-rdps-prayer"
                    value={rangedPrayer}
                    onChange={(e) =>
                      setRangedPrayer(e.target.value as OsrsRangedPrayerId)
                    }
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
                    htmlFor="osrs-rdps-stance"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Attack Stance
                  </label>
                  <select
                    id="osrs-rdps-stance"
                    value={rangedStance}
                    onChange={(e) =>
                      setRangedStance(e.target.value as OsrsRangedStanceId)
                    }
                    className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                  >
                    {OSRS_RANGED_STANCES.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-void"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Void Ranged
                  </label>
                  <select
                    id="osrs-rdps-void"
                    value={rangedVoid}
                    onChange={(e) => setRangedVoid(e.target.value as OsrsRangedVoidId)}
                    className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                  >
                    {OSRS_RANGED_VOID.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-task-neck"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Slayer / Salve
                  </label>
                  <select
                    id="osrs-rdps-task-neck"
                    value={rangedTaskNeck}
                    onChange={(e) =>
                      setRangedTaskNeck(e.target.value as OsrsRangedTaskNeckId)
                    }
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
                    htmlFor="osrs-rdps-atk-bonus"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Ranged Attack Bonus
                  </label>
                  <input
                    id="osrs-rdps-atk-bonus"
                    type="number"
                    min={-64}
                    max={500}
                    step={1}
                    value={rangedAtkBonusRaw}
                    onChange={(e) => setRangedAtkBonusRaw(e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-str-bonus"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Equip Ranged Strength
                  </label>
                  <input
                    id="osrs-rdps-str-bonus"
                    type="number"
                    min={-64}
                    max={500}
                    step={1}
                    value={rangedEquipStrRaw}
                    onChange={(e) => setRangedEquipStrRaw(e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-weapon-class"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Weapon Class (Rapid Rule)
                  </label>
                  <select
                    id="osrs-rdps-weapon-class"
                    value={rangedWeaponClass}
                    onChange={(e) =>
                      setRangedWeaponClass(e.target.value as OsrsRangedWeaponClass)
                    }
                    className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                  >
                    <option value="bow_dart_blowpipe">
                      Bow / Dart / Blowpipe (−1t on Rapid)
                    </option>
                    <option value="crossbow">
                      Crossbow (base speed by default)
                    </option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-base-ticks"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Base Weapon Speed (Ticks)
                  </label>
                  <input
                    id="osrs-rdps-base-ticks"
                    type="number"
                    min={1}
                    max={20}
                    step={1}
                    value={rangedBaseTicksRaw}
                    onChange={(e) => setRangedBaseTicksRaw(e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>

                <div className="col-span-2 space-y-1.5">
                  <label
                    htmlFor="osrs-rdps-special-gear"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Weapon / Set Multiplier (Optional)
                  </label>
                  <select
                    id="osrs-rdps-special-gear"
                    value={rangedSpecialGear}
                    onChange={(e) =>
                      setRangedSpecialGear(e.target.value as OsrsRangedSpecialGearId)
                    }
                    className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                  >
                    <option value="none">None (×1.00)</option>
                    <option value="dhcb">
                      Dragon hunter crossbow (×1.30 Atk / ×1.25 Max)
                    </option>
                    <option value="crystal">Crystal armour pieces</option>
                    <option value="tbow">Twisted bow scaling</option>
                  </select>
                </div>
              </div>

              {rangedWeaponClass === 'crossbow' && (
                <label className="inline-flex items-start gap-2 cursor-pointer text-[11px] text-[var(--text-soft)]">
                  <input
                    type="checkbox"
                    checked={allowCrossbowRapid}
                    onChange={(e) => setAllowCrossbowRapid(e.target.checked)}
                    className="accent-[var(--primary)] mt-0.5"
                  />
                  <span>
                    Apply verified crossbow Rapid exception (−1 tick). Unchecked by
                    default so crossbows stay at base speed on Rapid unless confirmed.
                  </span>
                </label>
              )}

              {rangedSpecialGear === 'crystal' && (
                <div className="flex flex-wrap gap-3 text-xs text-[var(--text-soft)]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={crystalHelm}
                      onChange={(e) => setCrystalHelm(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    <span>Helm</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={crystalLegs}
                      onChange={(e) => setCrystalLegs(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    <span>Legs</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={crystalBody}
                      onChange={(e) => setCrystalBody(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    <span>Body</span>
                  </label>
                </div>
              )}

              {rangedSpecialGear === 'tbow' && (
                <div className="grid grid-cols-3 gap-2 items-end">
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={tbowMagicRaw}
                    onChange={(e) => setTbowMagicRaw(e.target.value)}
                    aria-label="Target Magic Level"
                    placeholder="Target Magic"
                    className="field px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
                  />
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={tbowMagicAtkRaw}
                    onChange={(e) => setTbowMagicAtkRaw(e.target.value)}
                    aria-label="Target Magic Attack"
                    placeholder="Magic Atk"
                    className="field px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--text)]"
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-soft)] cursor-pointer pb-1.5">
                    <input
                      type="checkbox"
                      checked={tbowInCox}
                      onChange={(e) => setTbowInCox(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    <span>CoX 350</span>
                  </label>
                </div>
              )}

              <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                Blowpipe runs at 3 ticks in PvM (2t Rapid) and 4 ticks in PvP. Do not
                double-count ammo-slot Ranged Strength for thrown weapons, chinchompas, or
                loaded blowpipe darts.
              </p>
            </div>

            {/* Ranged Target Stats & Roll Box */}
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                  Target Ranged Defence Stats (User-Entered)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="osrs-rdps-target-def"
                      className="text-xs font-semibold text-[var(--text-soft)] block"
                    >
                      Target Defence Level
                    </label>
                    <input
                      id="osrs-rdps-target-def"
                      type="number"
                      min={0}
                      max={2000}
                      step={1}
                      value={rangedTargetDefRaw}
                      onChange={(e) => setRangedTargetDefRaw(e.target.value)}
                      className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="osrs-rdps-target-bonus"
                      className="text-xs font-semibold text-[var(--text-soft)] block"
                    >
                      Ranged Defence Bonus
                    </label>
                    <input
                      id="osrs-rdps-target-bonus"
                      type="number"
                      min={-64}
                      max={2000}
                      step={1}
                      value={rangedTargetBonusRaw}
                      onChange={(e) => setRangedTargetBonusRaw(e.target.value)}
                      className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="osrs-rdps-hp"
                      className="text-xs font-semibold text-[var(--text-soft)] block"
                    >
                      Monster HP
                    </label>
                    <input
                      id="osrs-rdps-hp"
                      type="number"
                      min={1}
                      max={1000000}
                      step={1}
                      value={rangedMonsterHpRaw}
                      onChange={(e) => setRangedMonsterHpRaw(e.target.value)}
                      className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs font-mono tabular-nums">
                <div className="font-sans font-semibold text-[var(--text)]">
                  Ranged Accuracy Roll Comparison
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">Effective Attack (EffAtt):</span>
                  <span className="font-bold text-[var(--text)]">
                    {rangedCombat.effectiveAttack}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">Ranged Attack Roll A:</span>
                  <span className="font-bold text-[var(--primary-light)]">
                    {rangedCombat.attackRoll.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">
                    Ranged Defence Roll D = ({rangedTargetDefLevel} + 9) × (
                    {rangedTargetDefBonus} + 64):
                  </span>
                  <span className="font-bold text-[var(--accent)]">
                    {rangedDefenceRoll.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/60">
                  <span className="text-[var(--muted)]">Effective Speed:</span>
                  <span className="font-bold text-[var(--text)]">
                    {effectiveRangedTicks} ticks ({(effectiveRangedTicks * 0.6).toFixed(1)}
                    s) {rapidApplies ? '(Rapid −1t)' : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Ranged DPS
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {rangedDps.toFixed(3)}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {effectiveRangedTicks} ticks ({(effectiveRangedTicks * 0.6).toFixed(1)}s)
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Hit Chance
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {(rangedHitChance * 100).toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {rangedCombat.attackRoll > rangedDefenceRoll
                  ? 'A > D branch'
                  : 'A ≤ D branch'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Ranged Max Hit
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {rangedCombat.finalMaxHit}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                EffStr = {rangedCombat.effectiveStrength}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Avg Damage / Hit
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {rangedAvgPerHit.toFixed(2)}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                Expected/shot: {rangedExpectedPerShot.toFixed(2)}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 col-span-2 lg:col-span-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Time-to-Kill ({rangedMonsterHp} HP)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {rangedTtkSeconds !== null ? `${rangedTtkSeconds.toFixed(2)}s` : '—'}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {rangedTtkTicks !== null ? `≈ ${rangedTtkTicks.toFixed(1)} ticks` : '0 DPS'}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ==================== TAB 3: MAGIC ==================== */}
      {styleTab === 'magic' && (
        <>
          <div className="bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.3)] rounded-xl p-3 flex items-start gap-2 text-[11px] text-[var(--text-soft)]">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>PvM Magic &amp; Source-Conflict Notes:</strong> Target Defence level
              is irrelevant vs Magic in PvM (only target Magic level &amp; Magic Defence
              bonus apply). Occult necklace, Elite Void Mage %, and Salve (ei) magic
              accuracy are excluded as presets due to source conflicts — use Custom Verified
              Equipment Dmg % below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                Player Magic Setup, Spell / Staff &amp; Gear
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-mdps-lvl"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Magic Level (1–99)
                  </label>
                  <input
                    id="osrs-mdps-lvl"
                    type="number"
                    min={OSRS_MIN_LEVEL}
                    max={OSRS_MAX_LEVEL}
                    step={1}
                    value={magicLevelRaw}
                    onChange={(e) => setMagicLevelRaw(e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-mdps-potion"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Magic Boost / Heart
                  </label>
                  <select
                    id="osrs-mdps-potion"
                    value={magicPotion}
                    onChange={(e) => setMagicPotion(e.target.value as OsrsMagicPotionId)}
                    className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                  >
                    {OSRS_MAGIC_POTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-mdps-prayer"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Magic Prayer
                  </label>
                  <select
                    id="osrs-mdps-prayer"
                    value={magicPrayer}
                    onChange={(e) => setMagicPrayer(e.target.value as OsrsMagicPrayerId)}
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
                    htmlFor="osrs-mdps-staff"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Spellbook vs Powered Staff
                  </label>
                  <select
                    id="osrs-mdps-staff"
                    value={poweredStaff}
                    onChange={(e) =>
                      setPoweredStaff(e.target.value as OsrsPoweredStaffId)
                    }
                    className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                  >
                    {OSRS_POWERED_STAVES.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {poweredStaff === 'none_spell' ? (
                  <div className="col-span-2 space-y-1.5">
                    <label
                      htmlFor="osrs-mdps-spell"
                      className="text-xs font-semibold text-[var(--text-soft)] block"
                    >
                      Spell
                    </label>
                    <select
                      id="osrs-mdps-spell"
                      value={spellId}
                      onChange={(e) => setSpellId(e.target.value)}
                      className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
                    >
                      {OSRS_MAGIC_SPELLS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} (Base {s.baseMaxHit})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-2.5 text-xs">
                    <span className="font-semibold text-[var(--text-soft)]">
                      Powered Staff Stance:
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPoweredStance('accurate')}
                        className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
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
                        className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                          poweredStance === 'longrange'
                            ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                            : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                        }`}
                      >
                        Longrange (+1)
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-mdps-atk"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Worn Magic Attack Bonus
                  </label>
                  <input
                    id="osrs-mdps-atk"
                    type="number"
                    min={-64}
                    max={500}
                    step={1}
                    value={magicAtkBonusRaw}
                    onChange={(e) => setMagicAtkBonusRaw(e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="osrs-mdps-custom-dmg"
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Custom Verified Gear Dmg %
                  </label>
                  <input
                    id="osrs-mdps-custom-dmg"
                    type="number"
                    min={0}
                    max={200}
                    step="any"
                    value={magicCustomDmgRaw}
                    onChange={(e) => setMagicCustomDmgRaw(e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[var(--text-soft)]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tormentedBracelet}
                    onChange={(e) => setTormentedBracelet(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>Tormented (+5%)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={imbuedGodCape}
                    onChange={(e) => setImbuedGodCape(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>God cape (+2%)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <span>Ancestral:</span>
                  <select
                    value={ancestralPieces}
                    onChange={(e) =>
                      setAncestralPieces(Number(e.target.value) as 0 | 1 | 2 | 3)
                    }
                    className="bg-[var(--surface)] border border-[var(--border)] rounded px-1.5 py-0.5 text-[11px]"
                  >
                    <option value={0}>0</option>
                    <option value={1}>1 (+2%)</option>
                    <option value={2}>2 (+4%)</option>
                    <option value={3}>3 (+6%)</option>
                  </select>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={magicVoid}
                    onChange={(e) => setMagicVoid(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>Void Mage (×1.45 Acc)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={magicSlayer}
                    onChange={(e) => setMagicSlayer(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  <span>Slayer (i) (×1.15 Acc)</span>
                </label>
                {poweredStaff === 'none_spell' && (
                  <>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={harmonisedStaff}
                        onChange={(e) => setHarmonisedStaff(e.target.checked)}
                        className="accent-[var(--primary)]"
                      />
                      <span>Harmonised (+15%, 4t Std)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={nightmareOrSotdOrKodai}
                        onChange={(e) => setNightmareOrSotdOrKodai(e.target.checked)}
                        className="accent-[var(--primary)]"
                      />
                      <span>SotD/Kodai (+15%)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tomeOfFire}
                        disabled={!selectedSpell.isFireSpell}
                        onChange={(e) => setTomeOfFire(e.target.checked)}
                        className="accent-[var(--primary)] disabled:opacity-40"
                      />
                      <span>Tome of fire (+50% Fire)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={smokeBattlestaff}
                        disabled={!selectedSpell.isStandardSpellbook}
                        onChange={(e) => setSmokeBattlestaff(e.target.checked)}
                        className="accent-[var(--primary)] disabled:opacity-40"
                      />
                      <span>Smoke staff (+10%/+10%)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={applySpellTierCap}
                        onChange={(e) => setApplySpellTierCap(e.target.checked)}
                        className="accent-[var(--primary)]"
                      />
                      <span>Tier cap</span>
                    </label>
                  </>
                )}
                {poweredStaff === 'tumekens_shadow' && (
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shadowInToa}
                      onChange={(e) => setShadowInToa(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    <span>Shadow inside ToA (×4)</span>
                  </label>
                )}
              </div>

              {poweredStaff === 'sanguinesti' && (
                <p className="text-[11px] text-amber-300">
                  Note: Sanguinesti staff 1-in-5 +8 bonus heal/damage adds average DPS in
                  combat and is excluded from the single-hit Max Hit below.
                </p>
              )}
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                  Target NPC Magic Defence Stats (PvM Only)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="osrs-mdps-target-lvl"
                      className="text-xs font-semibold text-[var(--text-soft)] block"
                    >
                      Target Magic Level
                    </label>
                    <input
                      id="osrs-mdps-target-lvl"
                      type="number"
                      min={0}
                      max={2000}
                      step={1}
                      value={magicTargetMagicLvlRaw}
                      onChange={(e) => setMagicTargetMagicLvlRaw(e.target.value)}
                      className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="osrs-mdps-target-def"
                      className="text-xs font-semibold text-[var(--text-soft)] block"
                    >
                      Magic Defence Bonus
                    </label>
                    <input
                      id="osrs-mdps-target-def"
                      type="number"
                      min={-64}
                      max={2000}
                      step={1}
                      value={magicTargetMagicDefRaw}
                      onChange={(e) => setMagicTargetMagicDefRaw(e.target.value)}
                      className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="osrs-mdps-hp"
                      className="text-xs font-semibold text-[var(--text-soft)] block"
                    >
                      Monster HP
                    </label>
                    <input
                      id="osrs-mdps-hp"
                      type="number"
                      min={1}
                      max={1000000}
                      step={1}
                      value={magicMonsterHpRaw}
                      onChange={(e) => setMagicMonsterHpRaw(e.target.value)}
                      className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs font-mono tabular-nums">
                <div className="font-sans font-semibold text-[var(--text)]">
                  PvM Magic Accuracy Roll Comparison
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">Effective Magic (EffMagic):</span>
                  <span className="font-bold text-[var(--text)]">
                    {magicCombat.effectiveMagicAttack}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">PvM Attack Roll A:</span>
                  <span className="font-bold text-[var(--primary-light)]">
                    {magicCombat.attackRoll.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">
                    Defence Roll D = ({magicTargetMagicLvl} + 9) × (
                    {magicTargetMagicDef} + 64):
                  </span>
                  <span className="font-bold text-[var(--accent)]">
                    {magicDefenceRoll.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/60">
                  <span className="text-[var(--muted)]">Cast Speed:</span>
                  <span className="font-bold text-[var(--text)]">
                    {magicCombat.defaultSpeedTicks} ticks (
                    {(magicCombat.defaultSpeedTicks * 0.6).toFixed(1)}s/cast)
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Magic DPS
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {magicDps.toFixed(3)}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {magicCombat.defaultSpeedTicks} ticks (
                {(magicCombat.defaultSpeedTicks * 0.6).toFixed(1)}s)
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                PvM Hit Chance
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {(magicHitChance * 100).toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {magicCombat.attackRoll > magicDefenceRoll
                  ? 'A > D branch'
                  : 'A ≤ D branch'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Magic Max Hit
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {magicCombat.finalMaxHit}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                +{magicCombat.totalMagicDamagePct}% dmg
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Avg Damage / Hit
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {magicAvgPerHit.toFixed(2)}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                Expected/cast: {magicExpectedPerCast.toFixed(2)}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 col-span-2 lg:col-span-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Time-to-Kill ({magicMonsterHp} HP)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {magicTtkSeconds !== null ? `${magicTtkSeconds.toFixed(2)}s` : '—'}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {magicTtkTicks !== null ? `≈ ${magicTtkTicks.toFixed(1)} ticks` : '0 DPS'}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Formula Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Unified Combat Engine:</strong>{' '}
          Melee delegates directly to the shared Prompt 2 melee max-hit module, while
          Ranged and Magic delegate directly to the shared Batch 2 Ranged &amp; Magic max
          hit / accuracy roll module. All equipment bonuses, tick speeds, and target stats
          are strictly user-entered with zero monster or GE price databases.
        </p>
      </div>
    </div>
  );
}
