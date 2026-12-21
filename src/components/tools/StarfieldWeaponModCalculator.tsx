/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Crosshair, Flame, ShieldAlert, Award, Sliders
} from 'lucide-react';

interface WeaponBase {
  id: string;
  name: string;
  type: 'Rifle' | 'Sniper' | 'Shotgun' | 'Pistol';
  damageType: 'Physical' | 'Particle';
  baseDamage: number;
  fireRate: number; // rounds per minute
  magSize: number;
  ammo: string;
}

const WEAPON_BASES: WeaponBase[] = [
  { id: 'hard_target', name: 'Hard Target (.50 Cal Sniper)', type: 'Sniper', damageType: 'Physical', baseDamage: 116, fireRate: 25, magSize: 5, ammo: '.50 Caliber' },
  { id: 'varuun_inflictor', name: 'Va\'ruun Inflictor (Particle Beam Rifle)', type: 'Rifle', damageType: 'Particle', baseDamage: 151, fireRate: 50, magSize: 20, ammo: 'Heavy Particle Fuse' },
  { id: 'beowulf', name: 'Beowulf (7.77mm Precision Rifle)', type: 'Rifle', damageType: 'Physical', baseDamage: 36, fireRate: 90, magSize: 30, ammo: '7.77mm' },
  { id: 'big_bang', name: 'Big Bang (Particle Beam Shotgun)', type: 'Shotgun', damageType: 'Particle', baseDamage: 126, fireRate: 60, magSize: 8, ammo: 'Heavy Particle Fuse' },
  { id: 'magpulse', name: 'Magpulse (Magnetic Rifle)', type: 'Rifle', damageType: 'Physical', baseDamage: 88, fireRate: 45, magSize: 25, ammo: '6.5mm MI Array' },
  { id: 'urban_eagle', name: 'Urban Eagle (.43 Ultramag Pistol)', type: 'Pistol', damageType: 'Physical', baseDamage: 43, fireRate: 60, magSize: 7, ammo: '.43 Ultramag' }
];

export const StarfieldWeaponModCalculator: React.FC = () => {
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('varuun_inflictor');
  // Starfield weapons scale up to Advanced (Superior only exists for armor/spacesuits)
  const [tierMultiplier, setTierMultiplier] = useState<number>(2.2);

  // Weapon Mods
  const [receiverMod, setReceiverMod] = useState<'semi' | 'auto' | 'burst'>('semi');
  const [internalMod, setInternalMod] = useState<'high_powered' | 'hair_trigger' | 'standard'>('high_powered');
  const [barrelMod, setBarrelMod] = useState<'long' | 'standard'>('long');
  const [ammoMod, setAmmoMod] = useState<'armor_piercing' | 'depleted_uranium' | 'standard'>('armor_piercing');
  const [hasSuppressor, setHasSuppressor] = useState<boolean>(true);

  // Player Skills
  const [weaponTypeSkillRank, setWeaponTypeSkillRank] = useState<number>(4); // Rifle/Pistol/Shotgun cert (0..30%)
  const [damageTypeSkillRank, setDamageTypeSkillRank] = useState<number>(4); // Ballistics/Particle (0..30%)
  const [stealthRank, setStealthRank] = useState<number>(4); // +5%, +10%, +15%, +20% suppressed sneak DMG
  const [concealmentRank, setConcealmentRank] = useState<number>(4); // Ranged: 2.5x, 3.0x, 3.5x, 4.0x (10x is melee only)
  const [armorPenetrationRank, setArmorPenetrationRank] = useState<number>(4); // 15%, 30%, 30%, 50%

  // Target Simulation
  const [targetArmor, setTargetArmor] = useState<number>(250);

  const weapon = useMemo(() => {
    return WEAPON_BASES.find(w => w.id === selectedWeaponId) || WEAPON_BASES[0];
  }, [selectedWeaponId]);

  const stats = useMemo(() => {
    // Approximate weapon tier archetype scaling
    let damage = weapon.baseDamage * tierMultiplier;

    let fireRate = weapon.fireRate;
    if (receiverMod === 'semi') {
      damage *= 1.20;
    } else if (receiverMod === 'auto') {
      damage *= 0.65;
      fireRate *= 2.8;
    } else if (receiverMod === 'burst') {
      damage *= 0.90;
      fireRate *= 1.8;
    }

    if (internalMod === 'high_powered') {
      damage *= 1.15;
    } else if (internalMod === 'hair_trigger') {
      fireRate *= 1.20;
    }

    if (barrelMod === 'long') {
      damage *= 1.05;
    }

    // Combat skill bonuses (additive damage pool)
    const typeBonus = [0, 0.10, 0.20, 0.30, 0.30][weaponTypeSkillRank] || 0;
    const elemBonus = [0, 0.10, 0.20, 0.30, 0.30][damageTypeSkillRank] || 0;
    damage *= (1 + typeBonus + elemBonus);

    // Verified Starfield Armor DR Formula: DR = min(0.85, EffectiveArmor / 1000)
    // Armor Penetration stacks multiplicatively with AP ammo modifiers
    const apSkillPct = [0, 0.15, 0.30, 0.30, 0.50][armorPenetrationRank] || 0;
    const apAmmoPct = ammoMod === 'depleted_uranium' ? 0.25 : ammoMod === 'armor_piercing' ? 0.15 : 0;
    const effectiveArmor = targetArmor * (1 - apSkillPct) * (1 - apAmmoPct);
    const damageReduction = Math.min(0.85, effectiveArmor / 1000);
    const armorMitigationMult = 1 - damageReduction;

    const singleShotNominal = Math.round(damage);
    const singleShotMitigated = Math.round(damage * armorMitigationMult);

    // Verified Starfield Ranged Sneak Attack Formula:
    // Base sneak = 2.0x; Concealment ranged = 2.5x / 3.0x / 3.5x / 4.0x (10x is melee only!)
    // Stealth rank adds +5% / +10% / +15% / +20% to suppressed sneak attacks -> max ~4.8x ranged
    const concealmentRangedBase = [2.0, 2.5, 3.0, 3.5, 4.0][concealmentRank] || 2.0;
    const suppressedStealthBonus = hasSuppressor ? ([0, 0.05, 0.10, 0.15, 0.20][stealthRank] || 0) : 0;
    const sneakMult = Number((concealmentRangedBase * (1 + suppressedStealthBonus)).toFixed(2));

    const sneakAttackDamage = Math.round(singleShotMitigated * sneakMult);
    const critDamage = Math.round(singleShotMitigated * 2.0);

    const shotsPerSec = fireRate / 60;
    const burstDps = Math.round(singleShotMitigated * shotsPerSec);

    return {
      singleShotNominal,
      singleShotMitigated,
      effectiveArmor: Math.round(effectiveArmor),
      armorMitigationPercent: Math.round(damageReduction * 100),
      sneakMult,
      sneakAttackDamage,
      critDamage,
      burstDps,
      effectiveFireRate: Math.round(fireRate)
    };
  }, [
    weapon, tierMultiplier, receiverMod, internalMod, barrelMod,
    ammoMod, hasSuppressor, weaponTypeSkillRank, damageTypeSkillRank,
    stealthRank, concealmentRank, armorPenetrationRank, targetArmor
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold rounded-full uppercase tracking-wider flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5" /> Weapon Engineering Bench
              </span>
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold rounded-full">
                Max Weapon Tier: Advanced
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif">
              Weapon Modding Damage Multiplier
            </h2>
            <p className="text-slate-400 text-sm max-w-2xl mt-1">
              Model single-shot damage, Starfield&apos;s 10-to-1 armor mitigation curve (<code className="text-cyan-300">min(85%, Armor / 1000)</code>), and up to 4.8× ranged suppressed sneak attacks.
            </p>
          </div>

          {/* Big Sneak Attack Badge */}
          <div className="flex items-center gap-4 bg-slate-950 border border-slate-800 p-4 rounded-xl shrink-0">
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Ranged Sneak Burst</div>
              <div className="text-2xl sm:text-3xl font-black text-amber-400 flex items-baseline gap-1">
                {stats.sneakAttackDamage.toLocaleString()} <span className="text-xs font-semibold text-slate-400">DMG</span>
              </div>
              <div className="text-[11px] text-emerald-400 font-medium">
                {stats.sneakMult}× Multiplier • Normal: {stats.singleShotMitigated} DMG
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-950/60 border border-amber-500/40 flex items-center justify-center">
              <Flame className="w-6 h-6 text-amber-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Weapon Selection & Mods */}
        <div className="lg:col-span-6 space-y-4">
          {/* Base Weapon Select */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-cyan-400" /> Base Weapon & Quality Tier
            </h3>

            <select
              value={selectedWeaponId}
              onChange={(e) => setSelectedWeaponId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-500"
            >
              {WEAPON_BASES.map(w => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.type} - {w.baseDamage} Base {w.damageType})
                </option>
              ))}
            </select>

            <div className="pt-2 border-t border-slate-800">
              <div className="text-xs text-slate-400 mb-1.5 flex justify-between">
                <span>Weapon Quality Tier (Approx. Scaling):</span>
                <span className="font-bold text-cyan-400">
                  {tierMultiplier === 1.0 ? 'Base (1.0x)' : tierMultiplier === 1.3 ? 'Calibrated (~1.3x)' : tierMultiplier === 1.7 ? 'Refined (~1.7x)' : 'Advanced (~2.2x)'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { mult: 1.0, label: 'Base' },
                  { mult: 1.3, label: 'Calibrated' },
                  { mult: 1.7, label: 'Refined' },
                  { mult: 2.2, label: 'Advanced' }
                ].map(t => (
                  <button
                    key={t.mult}
                    onClick={() => setTierMultiplier(t.mult)}
                    className={`py-1.5 rounded text-xs font-semibold transition-all ${
                      tierMultiplier === t.mult ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Note: Weapons top out at Advanced in base game data; Superior tier only spawns on spacesuits, helmets, and packs.
              </p>
            </div>
          </div>

          {/* Workbench Weapon Mods */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" /> Workbench Attachments & Skills
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 mb-1 block">Receiver Mod</span>
                <select
                  value={receiverMod}
                  onChange={(e) => setReceiverMod(e.target.value as 'semi' | 'auto' | 'burst')}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded p-2"
                >
                  <option value="semi">Semi-Automatic (+20% Dmg est.)</option>
                  <option value="auto">Full-Auto (-35% Dmg, ~2.8x ROF)</option>
                  <option value="burst">Burst Fire (3-Round)</option>
                </select>
              </div>

              <div>
                <span className="text-slate-400 mb-1 block">Internal Mod</span>
                <select
                  value={internalMod}
                  onChange={(e) => setInternalMod(e.target.value as 'high_powered' | 'hair_trigger' | 'standard')}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded p-2"
                >
                  <option value="high_powered">High Powered (+15% Dmg)</option>
                  <option value="hair_trigger">Hair Trigger (+20% ROF)</option>
                  <option value="standard">Standard Internal</option>
                </select>
              </div>

              <div>
                <span className="text-slate-400 mb-1 block">Barrel Mod</span>
                <select
                  value={barrelMod}
                  onChange={(e) => setBarrelMod(e.target.value as 'long' | 'standard')}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded p-2"
                >
                  <option value="long">Long Barrel (+Range / ~+5% Dmg)</option>
                  <option value="standard">Standard Barrel</option>
                </select>
              </div>

              <div>
                <span className="text-slate-400 mb-1 block">Ammo / Magazine Mod</span>
                <select
                  value={ammoMod}
                  onChange={(e) => setAmmoMod(e.target.value as 'armor_piercing' | 'depleted_uranium' | 'standard')}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded p-2"
                >
                  <option value="armor_piercing">Armor-Piercing (~15% Pen)</option>
                  <option value="depleted_uranium">Depleted Uranium (~25% Pen)</option>
                  <option value="standard">Standard Magazine</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-xs">
              <div>
                <div className="text-[11px] text-slate-400 mb-1">Weapon Cert: R{weaponTypeSkillRank}</div>
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={weaponTypeSkillRank}
                  onChange={(e) => setWeaponTypeSkillRank(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 mb-1">Element/Ballistic: R{damageTypeSkillRank}</div>
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={damageTypeSkillRank}
                  onChange={(e) => setDamageTypeSkillRank(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 mb-1">Armor Pen Perk: R{armorPenetrationRank}</div>
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={armorPenetrationRank}
                  onChange={(e) => setArmorPenetrationRank(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs items-center">
              <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-700 rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasSuppressor}
                  onChange={(e) => setHasSuppressor(e.target.checked)}
                  className="rounded text-cyan-500 focus:ring-0"
                />
                <span className="text-slate-200">Suppressor</span>
              </label>
              <div>
                <div className="text-[11px] text-slate-400 mb-1">Stealth Perk: R{stealthRank} (+{[0, 5, 10, 15, 20][stealthRank]}%)</div>
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={stealthRank}
                  onChange={(e) => setStealthRank(parseInt(e.target.value))}
                  className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 mb-1">Concealment: R{concealmentRank} ({[2.0, 2.5, 3.0, 3.5, 4.0][concealmentRank]}×)</div>
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={concealmentRank}
                  onChange={(e) => setConcealmentRank(parseInt(e.target.value))}
                  className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Perks, Armor Piercing & Output */}
        <div className="lg:col-span-6 space-y-4">
          {/* Target Armor & Simulation */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-400" /> Target Armor Penetration (10-to-1 Curve)
            </h3>

            <div>
              <div className="text-xs text-slate-400 mb-1 flex justify-between">
                <span>Target Armor Rating (Pirate Boss DR)</span>
                <span className="font-bold text-amber-400">{targetArmor} Armor</span>
              </div>
              <input
                type="range"
                min="50"
                max="1000"
                step="10"
                value={targetArmor}
                onChange={(e) => setTargetArmor(parseInt(e.target.value))}
                className="w-full accent-emerald-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
              <div className="text-[11px] text-slate-400 mt-1 flex justify-between">
                <span>Effective Armor (multiplicative AP): <strong className="text-cyan-400">{stats.effectiveArmor}</strong></span>
                <span>Mitigates (cap 85%): <strong className="text-red-400">{stats.armorMitigationPercent}%</strong></span>
              </div>
            </div>
          </div>

          {/* Damage Output Display */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Single Shot</div>
              <div className="text-2xl font-black text-white mt-1">{stats.singleShotMitigated}</div>
              <div className="text-[10px] text-slate-500">Nominal: {stats.singleShotNominal}</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Crit / Headshot</div>
              <div className="text-2xl font-black text-red-400 mt-1">{stats.critDamage}</div>
              <div className="text-[10px] text-slate-500">2× Multiplier</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Burst DPS</div>
              <div className="text-2xl font-black text-cyan-400 mt-1">{stats.burstDps}</div>
              <div className="text-[10px] text-slate-500">{stats.effectiveFireRate} RPM</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Ranged Sneak</div>
              <div className="text-2xl font-black text-amber-400 mt-1">{stats.sneakMult}×</div>
              <div className="text-[10px] text-slate-500">10× is Melee Only</div>
            </div>
          </div>

          {/* Tactical Modding Tips */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-2">
            <div className="font-semibold text-amber-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" /> Starfield Weapon Damage Rules
            </div>
            <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
              <li><strong className="text-slate-200">Va&apos;ruun Inflictor:</strong> Particle Beam rifles deal split Physical + Energy damage and benefit from <strong className="text-slate-200">Particle Beams</strong>, <strong className="text-slate-200">Lasers</strong>, and Rifle Certification skills.</li>
              <li><strong className="text-slate-200">Sneak Multipliers:</strong> Rank 4 Concealment caps ranged sneak attacks at <strong>4.0×</strong> (up to <strong>4.8×</strong> with Stealth Rank 4 + Suppressor); <strong>10.0×</strong> applies exclusively to melee weapons.</li>
              <li><strong className="text-slate-200">Armor Mitigation:</strong> Damage Reduction equals <code className="text-cyan-300">min(0.85, EffectiveArmor / 1000)</code> (every 100 armor = 10% DR up to 85% cap).</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default StarfieldWeaponModCalculator;
