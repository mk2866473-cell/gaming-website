/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Skull,
  Zap,
  Shield,
  Layers,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  ShoppingBag,
  Coins,
  Wrench,
  HelpCircle,
  Package,
} from 'lucide-react';
import {
  PAP_TIER_COSTS,
  RARITY_STEP_COSTS,
  AMMO_MOD_SALVAGE_COST,
  MYSTERY_BOX_ESSENCE_COST,
  TOTAL_BO7_PERKS,
  ALL_13_PERKS_TOTAL_ESSENCE,
  calculateZombiesUpgradeTotals,
  WeaponUpgradeConfig,
  getPerkCost,
  calculatePerksEssence,
} from '../../data/codZombiesData';

const initialWeaponConfig: WeaponUpgradeConfig = {
  hasPap1: false,
  hasPap2: false,
  hasPap3: false,
  hasUncommonRarity: false,
  hasRareRarity: false,
  hasEpicRarity: false,
  hasLegendaryRarity: false,
  hasAmmoMod: false,
};

export default function CodZombiesUpgradePlanner() {
  const [weapon1, setWeapon1] = useState<WeaponUpgradeConfig>({
    ...initialWeaponConfig,
    hasPap1: true,
    hasPap2: true,
  });
  const [weapon2, setWeapon2] = useState<WeaponUpgradeConfig>({
    ...initialWeaponConfig,
  });
  const [perksCount, setPerksCount] = useState<number>(3);
  const [mysteryBoxRolls, setMysteryBoxRolls] = useState<number>(2);
  const [copied, setCopied] = useState<boolean>(false);

  const upgradeTotals = useMemo(() => {
    return calculateZombiesUpgradeTotals({
      weapon1,
      weapon2,
      perksCount,
      mysteryBoxRolls,
    });
  }, [weapon1, weapon2, perksCount, mysteryBoxRolls]);

  // Handler for PaP toggling to enforce cumulative tiers
  const handleTogglePap = (
    weaponNum: 1 | 2,
    tier: 1 | 2 | 3
  ) => {
    const updateFn = weaponNum === 1 ? setWeapon1 : setWeapon2;
    updateFn((prev) => {
      if (tier === 1) {
        const nextVal = !prev.hasPap1;
        return {
          ...prev,
          hasPap1: nextVal,
          hasPap2: nextVal ? prev.hasPap2 : false,
          hasPap3: nextVal ? prev.hasPap3 : false,
        };
      }
      if (tier === 2) {
        const nextVal = !prev.hasPap2;
        return {
          ...prev,
          hasPap1: nextVal ? true : prev.hasPap1,
          hasPap2: nextVal,
          hasPap3: nextVal ? prev.hasPap3 : false,
        };
      }
      // tier 3
      const nextVal = !prev.hasPap3;
      return {
        ...prev,
        hasPap1: nextVal ? true : prev.hasPap1,
        hasPap2: nextVal ? true : prev.hasPap2,
        hasPap3: nextVal,
      };
    });
  };

  // Handler for Rarity toggling to enforce sequential ladder
  const handleToggleRarity = (
    weaponNum: 1 | 2,
    step: 'uncommon' | 'rare' | 'epic' | 'legendary'
  ) => {
    const updateFn = weaponNum === 1 ? setWeapon1 : setWeapon2;
    updateFn((prev) => {
      if (step === 'uncommon') {
        const next = !prev.hasUncommonRarity;
        return {
          ...prev,
          hasUncommonRarity: next,
          hasRareRarity: next ? prev.hasRareRarity : false,
          hasEpicRarity: next ? prev.hasEpicRarity : false,
          hasLegendaryRarity: next ? prev.hasLegendaryRarity : false,
        };
      }
      if (step === 'rare') {
        const next = !prev.hasRareRarity;
        return {
          ...prev,
          hasUncommonRarity: next ? true : prev.hasUncommonRarity,
          hasRareRarity: next,
          hasEpicRarity: next ? prev.hasEpicRarity : false,
          hasLegendaryRarity: next ? prev.hasLegendaryRarity : false,
        };
      }
      if (step === 'epic') {
        const next = !prev.hasEpicRarity;
        return {
          ...prev,
          hasUncommonRarity: next ? true : prev.hasUncommonRarity,
          hasRareRarity: next ? true : prev.hasRareRarity,
          hasEpicRarity: next,
          hasLegendaryRarity: next ? prev.hasLegendaryRarity : false,
        };
      }
      // legendary
      const next = !prev.hasLegendaryRarity;
      return {
        ...prev,
        hasUncommonRarity: next ? true : prev.hasUncommonRarity,
        hasRareRarity: next ? true : prev.hasRareRarity,
        hasEpicRarity: next ? true : prev.hasEpicRarity,
        hasLegendaryRarity: next,
      };
    });
  };

  const handleApplyFullSetup = () => {
    const fullWeapon: WeaponUpgradeConfig = {
      hasPap1: true,
      hasPap2: true,
      hasPap3: true,
      hasUncommonRarity: true,
      hasRareRarity: true,
      hasEpicRarity: true,
      hasLegendaryRarity: true,
      hasAmmoMod: true,
    };
    setWeapon1({ ...fullWeapon });
    setWeapon2({ ...fullWeapon });
    setPerksCount(6);
    setMysteryBoxRolls(0);
  };

  const handleReset = () => {
    setWeapon1({ ...initialWeaponConfig });
    setWeapon2({ ...initialWeaponConfig });
    setPerksCount(0);
    setMysteryBoxRolls(0);
  };

  const handleCopy = () => {
    const lines = [
      `[Black Ops 7 Zombies Upgrade Shopping List (Standard Mode)]`,
      `Total Essence: ${upgradeTotals.totalEssence.toLocaleString()} Essence`,
      `Total Salvage: ${upgradeTotals.totalSalvage.toLocaleString()} Salvage`,
      `----------------------------------------`,
      ...upgradeTotals.items.map(
        (it) =>
          `• [${it.category}] ${it.item} → ${it.essence > 0 ? `${it.essence.toLocaleString()} Essence` : ''}${
            it.essence > 0 && it.salvage > 0 ? ' + ' : ''
          }${it.salvage > 0 ? `${it.salvage.toLocaleString()} Salvage` : ''}`
      ),
      `----------------------------------------`,
      `Calculated on GamingToolsHub.com/tools/cod-zombies-upgrade-planner`,
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderWeaponCard = (
    title: string,
    config: WeaponUpgradeConfig,
    weaponNum: 1 | 2
  ) => {
    const papCost =
      (config.hasPap1 ? PAP_TIER_COSTS.tier1 : 0) +
      (config.hasPap2 ? PAP_TIER_COSTS.tier2 : 0) +
      (config.hasPap3 ? PAP_TIER_COSTS.tier3 : 0);

    const rarityCost =
      (config.hasUncommonRarity ? RARITY_STEP_COSTS.uncommon : 0) +
      (config.hasRareRarity ? RARITY_STEP_COSTS.rare : 0) +
      (config.hasEpicRarity ? RARITY_STEP_COSTS.epic : 0) +
      (config.hasLegendaryRarity ? RARITY_STEP_COSTS.legendary : 0);

    const ammoCost = config.hasAmmoMod ? AMMO_MOD_SALVAGE_COST : 0;

    return (
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-violet-400" />
            <h4 className="font-semibold text-white text-sm">{title}</h4>
          </div>
          <div className="text-right text-xs">
            <span className="text-violet-300 font-bold font-mono mr-2">
              {papCost.toLocaleString()} Essence
            </span>
            <span className="text-amber-300 font-bold font-mono">
              {(rarityCost + ammoCost).toLocaleString()} Salvage
            </span>
          </div>
        </div>

        {/* Pack-a-Punch Tiers */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Pack-a-Punch Tiers (Essence)
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleTogglePap(weaponNum, 1)}
              className={`p-2.5 rounded-xl border text-left transition ${
                config.hasPap1
                  ? 'bg-violet-600/30 border-violet-500 text-white shadow-sm'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold">PaP Tier I</div>
              <div className="text-[11px] text-violet-300 font-mono mt-0.5">5,000 Essence</div>
            </button>

            <button
              type="button"
              onClick={() => handleTogglePap(weaponNum, 2)}
              className={`p-2.5 rounded-xl border text-left transition ${
                config.hasPap2
                  ? 'bg-violet-600/30 border-violet-500 text-white shadow-sm'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold">PaP Tier II</div>
              <div className="text-[11px] text-violet-300 font-mono mt-0.5">+15,000 Essence</div>
            </button>

            <button
              type="button"
              onClick={() => handleTogglePap(weaponNum, 3)}
              className={`p-2.5 rounded-xl border text-left transition ${
                config.hasPap3
                  ? 'bg-violet-600/30 border-violet-500 text-white shadow-sm'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold">PaP Tier III</div>
              <div className="text-[11px] text-violet-300 font-mono mt-0.5">+30,000 Essence</div>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Cumulative PaP I + II + III = 50,000 Essence per weapon.
          </p>
        </div>

        {/* Arsenal Weapon Rarity */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Arsenal Rarity Upgrades (Salvage)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleToggleRarity(weaponNum, 'uncommon')}
              className={`p-2 rounded-xl border text-left transition ${
                config.hasUncommonRarity
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-emerald-400">Uncommon</div>
              <div className="text-[11px] font-mono mt-0.5">750 Salvage</div>
            </button>

            <button
              type="button"
              onClick={() => handleToggleRarity(weaponNum, 'rare')}
              className={`p-2 rounded-xl border text-left transition ${
                config.hasRareRarity
                  ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-blue-400">Rare</div>
              <div className="text-[11px] font-mono mt-0.5">+2,000 Salvage</div>
            </button>

            <button
              type="button"
              onClick={() => handleToggleRarity(weaponNum, 'epic')}
              className={`p-2 rounded-xl border text-left transition ${
                config.hasEpicRarity
                  ? 'bg-purple-600/20 border-purple-500 text-purple-200'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-purple-400">Epic</div>
              <div className="text-[11px] font-mono mt-0.5">+4,500 Salvage</div>
            </button>

            <button
              type="button"
              onClick={() => handleToggleRarity(weaponNum, 'legendary')}
              className={`p-2 rounded-xl border text-left transition ${
                config.hasLegendaryRarity
                  ? 'bg-amber-600/20 border-amber-500 text-amber-200'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-amber-400">Legendary</div>
              <div className="text-[11px] font-mono mt-0.5">+9,500 Salvage</div>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Cumulative Common → Legendary = 16,750 Salvage per weapon.
          </p>
        </div>

        {/* Ammo Mod Toggle */}
        <div className="pt-2 border-t border-slate-800">
          <label className="flex items-center justify-between cursor-pointer p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/70 transition">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold text-white">Equip Ammo Mod</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-amber-300 font-bold">+500 Salvage</span>
              <input
                type="checkbox"
                checked={config.hasAmmoMod}
                onChange={(e) => {
                  const updateFn = weaponNum === 1 ? setWeapon1 : setWeapon2;
                  updateFn((prev) => ({ ...prev, hasAmmoMod: e.target.checked }));
                }}
                className="w-4 h-4 accent-violet-600 rounded"
              />
            </div>
          </label>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                <Skull className="w-3.5 h-3.5" />
                Black Ops 7 round-based Zombies, standard mode
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Zombies Upgrade Cost Planner</h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Plan Pack-a-Punch tiers, Arsenal weapon rarities, scaling Perk-a-Cola ladders, Ammo Mods, and Mystery Box
              rolls with exact Essence and Salvage totals.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplyFullSetup}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/30 transition"
              title="Both weapons PaP III + Legendary + Ammo Mod + 6 Perks"
            >
              <Sparkles className="w-4 h-4" />
              Full Setup Preset
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
              title="Reset all selections"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Verified Dataset Notice */}
        <div className="mt-4 p-3.5 rounded-xl bg-violet-950/30 border border-violet-800/40 text-xs text-violet-200/90 flex items-start gap-3">
          <Shield className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-white">Black Ops 7 Zombies — standard mode costs, Dec 2026:</span>{' '}
            Pack-a-Punch Tier I (5,000), Tier II (15,000), Tier III (30,000). Arsenal Rarity steps: 750 / 2,000 / 4,500
            / 9,500 Salvage. Ammo Mods: 500 Salvage. Perk ladder starts at 2,500 Essence with +500 per additional perk
            (all 13 perks = 71,500 Essence). Mystery Box: 950 Essence per roll.
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Weapons & Perks Controls (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Primary Weapon */}
          {renderWeaponCard('Primary Weapon Upgrades', weapon1, 1)}

          {/* Secondary Weapon */}
          {renderWeaponCard('Secondary Weapon Upgrades', weapon2, 2)}

          {/* Perks & Mystery Box Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-violet-400" />
                <h4 className="font-semibold text-white text-sm">Perk-a-Colas & Mystery Box</h4>
              </div>
              <span className="text-xs font-mono text-violet-300 font-bold">
                {(upgradeTotals.perksEssence + upgradeTotals.mysteryBoxEssence).toLocaleString()} Essence
              </span>
            </div>

            {/* Perks Scaling Ladder */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Number of Perks Owned (0 to 13)
                </label>
                <span className="text-sm font-bold text-violet-400 font-mono">
                  {perksCount} {perksCount === 1 ? 'Perk' : 'Perks'} ={' '}
                  {calculatePerksEssence(perksCount).toLocaleString()} Essence
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={TOTAL_BO7_PERKS}
                value={perksCount}
                onChange={(e) => setPerksCount(Number(e.target.value))}
                className="w-full accent-violet-600 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-xs text-slate-400 mr-1">Quick select:</span>
                {[0, 1, 3, 4, 6, 9, 13].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPerksCount(num)}
                    className={`px-2 py-0.5 text-xs rounded border transition ${
                      perksCount === num
                        ? 'bg-violet-600 text-white border-violet-500 font-semibold'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                    }`}
                  >
                    {num === 13 ? 'All 13' : `${num} Perks`}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Scaling cost: Perk #1 costs 2,500 Essence; each subsequent perk costs +500 more (2,500, 3,000, 3,500, 4,000…).
                All 13 in one game = 71,500 Essence.
              </p>
            </div>

            {/* Mystery Box Rolls */}
            <div className="pt-3 border-t border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Mystery Box Rolls (950 Essence each)
                </label>
                <span className="text-sm font-bold text-violet-400 font-mono">
                  {(mysteryBoxRolls * MYSTERY_BOX_ESSENCE_COST).toLocaleString()} Essence
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={mysteryBoxRolls}
                  onChange={(e) => setMysteryBoxRolls(Math.max(0, Number(e.target.value)))}
                  className="w-32 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <div className="flex items-center gap-1.5">
                  {[0, 2, 5, 10].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setMysteryBoxRolls(r)}
                      className={`px-2.5 py-1 text-xs rounded border transition ${
                        mysteryBoxRolls === r
                          ? 'bg-violet-600 text-white border-violet-500'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                      }`}
                    >
                      {r} rolls
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Totals & Shopping List (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Main Totals Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/40 border border-violet-500/30 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5" />
                Required Shopping Totals
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {upgradeTotals.items.length} {upgradeTotals.items.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {/* Big Currency Totals */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-violet-400" />
                  Total Essence
                </div>
                <div className="text-3xl font-extrabold text-violet-300 tracking-tight mt-1 font-mono">
                  {upgradeTotals.totalEssence.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Pack-a-Punch, Perks & Box</div>
              </div>

              <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-amber-400" />
                  Total Salvage
                </div>
                <div className="text-3xl font-extrabold text-amber-400 tracking-tight mt-1 font-mono">
                  {upgradeTotals.totalSalvage.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Arsenal Rarity & Ammo Mods</div>
              </div>
            </div>

            {/* Itemized Shopping Breakdown Table */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-violet-400" />
                Itemized Upgrade Breakdown
              </div>

              {upgradeTotals.items.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 bg-slate-800/40 rounded-xl border border-slate-800">
                  Select upgrades on the left to build your shopping list.
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                  {upgradeTotals.items.map((it, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-2.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                          {it.category}
                        </span>
                        <span className="text-white font-medium">{it.item}</span>
                      </div>
                      <div className="text-right font-mono">
                        {it.essence > 0 && (
                          <span className="text-violet-300 font-semibold block">
                            +{it.essence.toLocaleString()} Essence
                          </span>
                        )}
                        {it.salvage > 0 && (
                          <span className="text-amber-300 font-semibold block">
                            +{it.salvage.toLocaleString()} Salvage
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition shadow-lg shadow-violet-600/30"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  Copied Shopping List to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Shopping List
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
