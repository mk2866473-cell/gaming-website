/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Crosshair, Sparkles, Target, Award, AlertCircle, Lock, Info
} from 'lucide-react';

type WeaponType =
  | 'Assault Rifle'
  | 'LMG'
  | 'Sniper Rifle'
  | 'SMG'
  | 'Shotgun'
  | 'Pistol'
  | 'Crossbow';

interface CalibrationWeapon {
  id: string;
  name: string;
  type: WeaponType;
  baseAtk: number;
  fireRate: number; // rounds per minute
  magSize: number;
  critRate: number; // base %
  critDmg: number; // base %
  weakspotDmg: number; // base %
  element: string;
}

const WEAPONS: CalibrationWeapon[] = [
  { id: 'socr-outsider', name: 'SOCR - Outsider', type: 'Assault Rifle', baseAtk: 68, fireRate: 600, magSize: 30, critRate: 8, critDmg: 30, weakspotDmg: 50, element: 'Power Surge' },
  { id: 'kam-abyss-glance', name: 'KAM - Abyss Glance', type: 'Assault Rifle', baseAtk: 72, fireRate: 580, magSize: 30, critRate: 10, critDmg: 30, weakspotDmg: 55, element: 'Frost Vortex' },
  { id: 'mg4-predator', name: 'MG4 - Predator', type: 'LMG', baseAtk: 54, fireRate: 750, magSize: 100, critRate: 6, critDmg: 25, weakspotDmg: 40, element: 'Fast Gunner' },
  { id: 'kvd-boom-boom', name: 'KVD - Boom! Boom!', type: 'LMG', baseAtk: 58, fireRate: 650, magSize: 85, critRate: 7, critDmg: 28, weakspotDmg: 45, element: 'Burn' },
  { id: 'awm-bingo', name: 'AWM - Bingo', type: 'Sniper Rifle', baseAtk: 380, fireRate: 45, magSize: 5, critRate: 15, critDmg: 50, weakspotDmg: 100, element: 'The Bull\'s Eye' },
  { id: 'mp7-outer-space', name: 'MPS7 - Outer Space', type: 'SMG', baseAtk: 42, fireRate: 850, magSize: 35, critRate: 12, critDmg: 35, weakspotDmg: 40, element: 'Power Surge' },
  { id: 'dbg-doomsday', name: 'DBSG - Doombringer', type: 'Shotgun', baseAtk: 180, fireRate: 120, magSize: 8, critRate: 10, critDmg: 30, weakspotDmg: 60, element: 'The Bull\'s Eye' },
  { id: 'jaws-de50', name: 'DE.50 - Jaws', type: 'Pistol', baseAtk: 165, fireRate: 240, magSize: 7, critRate: 12, critDmg: 40, weakspotDmg: 70, element: 'Unstable Bomber' },
  { id: 'recurve-crossbow', name: 'Recurve Crossbow', type: 'Crossbow', baseAtk: 260, fireRate: 55, magSize: 1, critRate: 18, critDmg: 45, weakspotDmg: 85, element: 'The Bull\'s Eye' }
];

interface CalibrationStyle {
  id: string;
  name: string;
  compatibleTypes: WeaponType[];
  perk: string;
  fireRateBonus: number;
  atkBonus: number;
  weakspotBonus: number;
  statusBonus: number;
}

const CALIBRATION_STYLES: CalibrationStyle[] = [
  {
    id: 'rapid',
    name: 'Rapid Shot',
    compatibleTypes: ['Assault Rifle', 'SMG', 'LMG', 'Sniper Rifle', 'Shotgun'],
    perk: '+Fire Rate & Reload Speed (handling tradeoff)',
    fireRateBonus: 12,
    atkBonus: 0,
    weakspotBonus: 0,
    statusBonus: 0
  },
  {
    id: 'heavy',
    name: 'Heavy',
    compatibleTypes: ['Assault Rifle', 'LMG', 'SMG', 'Shotgun'],
    perk: '+Weapon Attack scaling & stagger (higher recoil)',
    fireRateBonus: 0,
    atkBonus: 16,
    weakspotBonus: 0,
    statusBonus: 0
  },
  {
    id: 'precision',
    name: 'Precision',
    compatibleTypes: ['Assault Rifle', 'Sniper Rifle', 'Pistol', 'Crossbow'],
    perk: '+Accuracy, Stability & Weakspot Focus',
    fireRateBonus: 0,
    atkBonus: 4,
    weakspotBonus: 20,
    statusBonus: 0
  },
  {
    id: 'frugal',
    name: 'Frugal',
    compatibleTypes: ['Sniper Rifle', 'Pistol'],
    perk: 'Recovers missed rounds / ammo retention',
    fireRateBonus: 0,
    atkBonus: 8,
    weakspotBonus: 0,
    statusBonus: 0
  },
  {
    id: 'overflow',
    name: 'Overflow',
    compatibleTypes: ['LMG', 'Pistol'],
    perk: 'Expands magazine capacity based on rapid shots fired',
    fireRateBonus: 0,
    atkBonus: 6,
    weakspotBonus: 0,
    statusBonus: 0
  },
  {
    id: 'portable',
    name: 'Portable',
    compatibleTypes: ['Crossbow', 'Sniper Rifle', 'Pistol'],
    perk: 'Faster movement speed while aiming/firing',
    fireRateBonus: 5,
    atkBonus: 5,
    weakspotBonus: 0,
    statusBonus: 0
  }
];

const SUBSTAT_OPTIONS = [
  { id: 'crit_rate', name: 'Crit Rate', values: { rare: 4.5, epic: 6.5, legendary: 8.5 }, unit: '%' },
  { id: 'crit_dmg', name: 'Crit Damage', values: { rare: 10.0, epic: 16.0, legendary: 22.0 }, unit: '%' },
  { id: 'weakspot_dmg', name: 'Weakspot Damage', values: { rare: 10.0, epic: 15.0, legendary: 20.0 }, unit: '%' },
  { id: 'elemental_dmg', name: 'Elemental / Status DMG', values: { rare: 8.0, epic: 12.0, legendary: 16.0 }, unit: '%' },
  { id: 'weapon_atk', name: 'Weapon Attack', values: { rare: 5.0, epic: 8.0, legendary: 11.0 }, unit: '%' },
  { id: 'mag_size', name: 'Magazine Capacity', values: { rare: 8.0, epic: 12.0, legendary: 18.0 }, unit: '%' }
];

export default function OnceHumanWeaponCalibrationTool() {
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('socr-outsider');
  const [calibrationLevel, setCalibrationLevel] = useState<number>(10); // 0 to 10
  const [selectedStyleId, setSelectedStyleId] = useState<string>('rapid');
  const [blueprintRarity, setBlueprintRarity] = useState<'rare' | 'epic' | 'legendary'>('legendary');
  const [substat1Id, setSubstat1Id] = useState<string>('crit_rate');
  const [substat2Id, setSubstat2Id] = useState<string>('crit_dmg');

  const selectedWeapon = useMemo(() => {
    return WEAPONS.find((w) => w.id === selectedWeaponId) || WEAPONS[0];
  }, [selectedWeaponId]);

  const handleSelectWeapon = (weapon: CalibrationWeapon) => {
    setSelectedWeaponId(weapon.id);
    const currentStyleObj = CALIBRATION_STYLES.find((s) => s.id === selectedStyleId);
    if (!currentStyleObj || !currentStyleObj.compatibleTypes.includes(weapon.type)) {
      const firstValid = CALIBRATION_STYLES.find((s) => s.compatibleTypes.includes(weapon.type));
      if (firstValid) setSelectedStyleId(firstValid.id);
    }
  };

  const selectedStyle = useMemo(() => {
    const found = CALIBRATION_STYLES.find((s) => s.id === selectedStyleId);
    if (found && found.compatibleTypes.includes(selectedWeapon.type)) return found;
    return CALIBRATION_STYLES.find((s) => s.compatibleTypes.includes(selectedWeapon.type)) || CALIBRATION_STYLES[0];
  }, [selectedStyleId, selectedWeapon]);

  const substat1 = useMemo(() => {
    const s = SUBSTAT_OPTIONS.find((o) => o.id === substat1Id) || SUBSTAT_OPTIONS[0];
    return { ...s, roll: s.values[blueprintRarity] };
  }, [substat1Id, blueprintRarity]);

  const substat2 = useMemo(() => {
    const s = SUBSTAT_OPTIONS.find((o) => o.id === substat2Id) || SUBSTAT_OPTIONS[1];
    return { ...s, roll: s.values[blueprintRarity] };
  }, [substat2Id, blueprintRarity]);

  const handleSubstat1Change = (newId: string) => {
    setSubstat1Id(newId);
    if (newId === substat2Id) {
      const alt = SUBSTAT_OPTIONS.find((o) => o.id !== newId);
      if (alt) setSubstat2Id(alt.id);
    }
  };

  const calculatedStats = useMemo(() => {
    // Tier V Calibration grants up to +50% Attack at +10 (5% per tier)
    const levelAtkBonusPercent = calibrationLevel * 5;
    const styleAtkBonusPercent = selectedStyle.atkBonus;

    let extraAtkPercent = 0;
    let extraCritRate = 0;
    let extraCritDmg = 0;
    let extraWeakspotDmg = 0;
    let extraStatusDmg = 0;
    let extraMagPercent = 0;

    const applySubstat = (s: typeof substat1) => {
      if (s.id === 'weapon_atk') extraAtkPercent += s.roll;
      if (s.id === 'crit_rate') extraCritRate += s.roll;
      if (s.id === 'crit_dmg') extraCritDmg += s.roll;
      if (s.id === 'weakspot_dmg') extraWeakspotDmg += s.roll;
      if (s.id === 'elemental_dmg') extraStatusDmg += s.roll;
      if (s.id === 'mag_size') extraMagPercent += s.roll;
    };

    applySubstat(substat1);
    if (blueprintRarity !== 'rare' && substat2.id !== substat1.id) {
      applySubstat(substat2);
    }

    const totalAtkPercent = levelAtkBonusPercent + styleAtkBonusPercent + extraAtkPercent;
    const finalAtk = Math.round(selectedWeapon.baseAtk * (1 + totalAtkPercent / 100));

    const finalFireRate = Math.round(selectedWeapon.fireRate * (1 + selectedStyle.fireRateBonus / 100));
    const magMultiplier = 1 + (extraMagPercent + (selectedStyle.id === 'overflow' ? 20 : 0)) / 100;
    const finalMagSize = Math.max(1, Math.round(selectedWeapon.magSize * magMultiplier));

    const finalCritRate = Math.min(100, Math.round((selectedWeapon.critRate + extraCritRate) * 10) / 10);
    const finalCritDmg = Math.round((selectedWeapon.critDmg + extraCritDmg) * 10) / 10;
    const finalWeakspotDmg =
      Math.round((selectedWeapon.weakspotDmg + extraWeakspotDmg + selectedStyle.weakspotBonus) * 10) / 10;
    const finalStatusDmg = Math.round((extraStatusDmg + selectedStyle.statusBonus) * 10) / 10;

    const rawRps = finalFireRate / 60;
    const critMultiplier = 1 + (finalCritRate / 100) * (finalCritDmg / 100);
    const effectiveDps = Math.round(finalAtk * rawRps * critMultiplier);
    const weakspotDps = Math.round(finalAtk * rawRps * (1 + finalWeakspotDmg / 100) * critMultiplier);

    return {
      finalAtk,
      totalAtkPercent,
      finalFireRate,
      finalMagSize,
      finalCritRate,
      finalCritDmg,
      finalWeakspotDmg,
      finalStatusDmg,
      effectiveDps,
      weakspotDps
    };
  }, [selectedWeapon, calibrationLevel, selectedStyle, blueprintRarity, substat1, substat2]);

  return (
    <div className="space-y-8">
      {/* Overview Card */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 border border-purple-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-purple-400 font-mono text-xs uppercase tracking-wider">
              <Crosshair className="w-4 h-4 text-purple-400" />
              <span>Calibration Compatibility & Stat Simulator</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Once Human Weapon Calibration & Blueprint Tool
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
              Test +1 to +10 calibration scaling with authentic weapon-type calibration styles (Rapid Shot, Heavy, Precision, Frugal, Overflow, Portable). Incompatible styles and duplicate substats are automatically blocked.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 bg-slate-950/80 border border-purple-500/40 rounded-xl p-4">
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-2xl font-black text-amber-400">+{calculatedStats.totalAtkPercent}%</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Modeled ATK Bonus</div>
            </div>
            <div className="text-center px-3">
              <div className="text-2xl font-black text-purple-400">{selectedStyle.name}</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">{selectedWeapon.type}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Calibration System Note */}
      <div className="bg-slate-900/70 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-amber-300">Crafting Workbench Rule & Estimate Note:</strong> Calibration blueprints are socketed when crafting a weapon at the Gear Workbench and cannot be swapped onto an already crafted firearm. Exact blueprint roll %s vary by drop tier; DPS outputs below are modeled estimates excluding armor mods/cradle procs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Setup */}
        <div className="lg:col-span-2 space-y-6">
          {/* Weapon Selection */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-purple-400" />
              <span>1. Choose Tier V Weapon Archetype</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {WEAPONS.map((weapon) => (
                <button
                  key={weapon.id}
                  onClick={() => handleSelectWeapon(weapon)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedWeaponId === weapon.id
                      ? 'border-purple-500 bg-purple-950/60 text-white shadow-lg shadow-purple-950/50'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-xs truncate">{weapon.name}</div>
                  <div className="text-[10px] text-purple-400 mt-1">{weapon.type}</div>
                  <div className="text-[10px] text-amber-400">{weapon.element}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Calibration Level & Blueprint Style */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>2. Calibration Level & Compatible Blueprint Style</span>
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-semibold">Calibration Level:</span>
                <span className="text-amber-400 font-black font-mono text-base">+{calibrationLevel}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={calibrationLevel}
                onChange={(e) => setCalibrationLevel(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>+0 (Stock)</span>
                <span>+5 (+25% ATK)</span>
                <span>+10 Tier V Max (+50% ATK)</span>
              </div>
            </div>

            {/* Styles with impossible-combo blocking */}
            <div className="space-y-2 pt-2">
              <span className="text-xs text-slate-400 font-semibold">
                Calibration Style (Incompatible styles for {selectedWeapon.type} are locked):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CALIBRATION_STYLES.map((style) => {
                  const isCompatible = style.compatibleTypes.includes(selectedWeapon.type);
                  const isSelected = selectedStyle.id === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      disabled={!isCompatible}
                      onClick={() => isCompatible && setSelectedStyleId(style.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        !isCompatible
                          ? 'border-slate-900 bg-slate-950/40 text-slate-600 cursor-not-allowed opacity-55'
                          : isSelected
                          ? 'border-amber-500 bg-amber-950/50 text-amber-300 shadow-md'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="font-bold text-xs flex items-center justify-between gap-1">
                        <span>{style.name}</span>
                        {!isCompatible && <Lock className="w-3 h-3 text-rose-400 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {isCompatible ? style.perk : `Not available on ${selectedWeapon.type}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Substats */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" />
                <span>3. Blueprint Substats & Rarity</span>
              </h3>

              <div className="flex gap-1.5">
                {(['rare', 'epic', 'legendary'] as const).map((rarity) => (
                  <button
                    key={rarity}
                    onClick={() => setBlueprintRarity(rarity)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-all ${
                      blueprintRarity === rarity
                        ? rarity === 'legendary'
                          ? 'bg-amber-500 text-slate-950'
                          : rarity === 'epic'
                          ? 'bg-purple-600 text-white'
                          : 'bg-cyan-600 text-white'
                        : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {rarity}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-semibold">Substat Roll 1:</label>
                <select
                  value={substat1Id}
                  onChange={(e) => handleSubstat1Change(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                >
                  {SUBSTAT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name} (+{opt.values[blueprintRarity]}
                      {opt.unit} est.)
                    </option>
                  ))}
                </select>
              </div>

              {blueprintRarity !== 'rare' && (
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-semibold">
                    Substat Roll 2 (Unique stat required):
                  </label>
                  <select
                    value={substat2Id}
                    onChange={(e) => setSubstat2Id(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                  >
                    {SUBSTAT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id} disabled={opt.id === substat1Id}>
                        {opt.name} (+{opt.values[blueprintRarity]}
                        {opt.unit} est.) {opt.id === substat1Id ? '— Already in Slot 1' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Final Weapon Performance */}
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-purple-500/40 rounded-2xl p-5 space-y-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300">
              {selectedWeapon.name} (+{calibrationLevel} • {selectedStyle.name})
            </h4>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Weapon Attack (Est.):</span>
                <span className="text-amber-400 font-bold font-mono text-base">{calculatedStats.finalAtk}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Fire Rate (RPM):</span>
                <span className="text-white font-mono">{calculatedStats.finalFireRate}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Magazine Size:</span>
                <span className="text-white font-mono">{calculatedStats.finalMagSize} rounds</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Crit Rate / Crit DMG:</span>
                <span className="text-cyan-300 font-mono font-semibold">
                  {calculatedStats.finalCritRate}% / +{calculatedStats.finalCritDmg}%
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Weakspot DMG:</span>
                <span className="text-emerald-400 font-mono font-semibold">+{calculatedStats.finalWeakspotDmg}%</span>
              </div>
              {calculatedStats.finalStatusDmg > 0 && (
                <div className="flex justify-between items-center py-1 border-b border-slate-800">
                  <span className="text-slate-400">Status DMG Bonus:</span>
                  <span className="text-purple-400 font-mono font-semibold">+{calculatedStats.finalStatusDmg}%</span>
                </div>
              )}
            </div>

            <div className="pt-2 space-y-2">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Modeled Body DPS (Base Estimate):</div>
                <div className="text-2xl font-black text-amber-400 font-mono">
                  {calculatedStats.effectiveDps.toLocaleString()}
                </div>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Modeled Weakspot DPS (Base Estimate):</div>
                <div className="text-2xl font-black text-emerald-400 font-mono">
                  {calculatedStats.weakspotDps.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
              <span>
                Stardust Source & Energy Link costs scale exponentially from +1 to +10 on Tier V weapons and depend on exact blueprint rarity.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
