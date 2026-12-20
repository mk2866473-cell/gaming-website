/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Crosshair, Shield, Zap, ArrowUpDown, Target, CheckCircle2 } from 'lucide-react';

type WeaponClass = 'AR' | 'SMG' | 'LMG' | 'Marksman' | 'Shotgun' | 'Pistol' | 'Sniper';
type AmmoType = 'Light' | 'Heavy' | 'Energy' | 'Shotgun' | 'Sniper' | 'Mythic';
type ShieldId = 'none' | 'white' | 'blue' | 'purple' | 'red';
type HelmetId = 'none' | 'white' | 'blue' | 'purple';
type SortKey = 'ttkBody' | 'dpsBody' | 'stkBody' | 'ttkHead' | 'bodyDmg' | 'rpm' | 'name';

interface ApexWeapon {
  id: string;
  name: string;
  weaponClass: WeaponClass;
  ammo: AmmoType;
  bodyDmg: number;
  headMult: number;
  rpm: number;
  magSize: number;
  notes?: string;
}

const SHIELD_TIERS: { id: ShieldId; label: string; hp: number; badgeClass: string; activeRing: string }[] = [
  { id: 'none', label: 'No Shield', hp: 100, badgeClass: 'text-zinc-300 border-zinc-600/60 bg-zinc-800/70', activeRing: 'border-zinc-400 bg-zinc-800' },
  { id: 'white', label: 'White Evo', hp: 150, badgeClass: 'text-slate-100 border-slate-300/40 bg-slate-500/15', activeRing: 'border-slate-200 bg-slate-500/20' },
  { id: 'blue', label: 'Blue Evo', hp: 175, badgeClass: 'text-sky-300 border-sky-400/40 bg-sky-500/15', activeRing: 'border-sky-400 bg-sky-500/20' },
  { id: 'purple', label: 'Purple / Gold', hp: 200, badgeClass: 'text-purple-300 border-purple-400/40 bg-purple-500/15', activeRing: 'border-purple-400 bg-purple-500/20' },
  { id: 'red', label: 'Red Evo', hp: 225, badgeClass: 'text-rose-300 border-rose-500/50 bg-rose-500/15', activeRing: 'border-rose-400 bg-rose-500/20' },
];

const HELMET_TIERS: { id: HelmetId; label: string; reduction: number }[] = [
  { id: 'none', label: 'No Helmet (S24+ Floor Standard · 0%)', reduction: 0 },
  { id: 'white', label: 'White Helmet [Legacy / Mixtape] (20% HS Cut)', reduction: 0.2 },
  { id: 'blue', label: 'Blue Helmet [Legacy / Mixtape] (50% HS Cut)', reduction: 0.5 },
  { id: 'purple', label: 'Purple / Gold [Mythic / Legacy] (65% HS Cut)', reduction: 0.65 },
];

const APEX_WEAPONS: ApexWeapon[] = [
  // Assault Rifles (Season 25 Prodigy baseline)
  { id: 'r301', name: 'R-301 Carbine', weaponClass: 'AR', ammo: 'Light', bodyDmg: 14, headMult: 1.3, rpm: 810, magSize: 28, notes: 'Laser recoil & reliable mid-range tracking' },
  { id: 'flatline', name: 'VK-47 Flatline', weaponClass: 'AR', ammo: 'Heavy', bodyDmg: 19, headMult: 1.32, rpm: 600, magSize: 30, notes: 'High damage-per-mag AR (25 HS)' },
  { id: 'nemesis', name: 'Nemesis Burst AR', weaponClass: 'AR', ammo: 'Energy', bodyDmg: 17, headMult: 1.3, rpm: 667, magSize: 32, notes: 'Peak-ramped effective RPM; initial uncharged bursts fire slower' },
  { id: 'hemlok', name: 'Hemlok Burst AR', weaponClass: 'AR', ammo: 'Heavy', bodyDmg: 20, headMult: 1.3, rpm: 490, magSize: 30, notes: '3-round heavy burst; TTK averages inter-burst delay' },
  { id: 'havoc', name: 'HAVOC Rifle', weaponClass: 'AR', ammo: 'Energy', bodyDmg: 19, headMult: 1.32, rpm: 672, magSize: 36, notes: 'S25 floor return; spin-up delay applies before firing unless Turbocharged' },
  // SMGs
  { id: 'r99', name: 'R-99 SMG', weaponClass: 'SMG', ammo: 'Light', bodyDmg: 13, headMult: 1.25, rpm: 1080, magSize: 26, notes: 'Fastest firing Light SMG' },
  { id: 'car', name: 'C.A.R. SMG', weaponClass: 'SMG', ammo: 'Heavy', bodyDmg: 14, headMult: 1.22, rpm: 930, magSize: 27, notes: 'Dual Light/Heavy ammo flexibility' },
  { id: 'volt', name: 'Volt SMG', weaponClass: 'SMG', ammo: 'Energy', bodyDmg: 16, headMult: 1.2, rpm: 720, magSize: 26, notes: 'Low-recoil energy SMG' },
  { id: 'alternator', name: 'Alternator SMG', weaponClass: 'SMG', ammo: 'Light', bodyDmg: 18, headMult: 1.22, rpm: 600, magSize: 27, notes: 'High damage per bullet, easy control' },
  { id: 'prowler', name: 'Prowler Burst PDW', weaponClass: 'SMG', ammo: 'Heavy', bodyDmg: 16, headMult: 1.2, rpm: 790, magSize: 35, notes: '5-round burst; sustained TTK includes inter-burst pause' },
  // LMGs
  { id: 'spitfire', name: 'M600 Spitfire', weaponClass: 'LMG', ammo: 'Light', bodyDmg: 21, headMult: 1.25, rpm: 540, magSize: 50, notes: 'Sustained Light LMG pressure' },
  { id: 'rampage', name: 'Rampage LMG', weaponClass: 'LMG', ammo: 'Heavy', bodyDmg: 30, headMult: 1.25, rpm: 300, magSize: 40, notes: 'Base fire rate (Thermite-revved hits ~390 RPM)' },
  { id: 'devotion', name: 'Devotion LMG', weaponClass: 'LMG', ammo: 'Energy', bodyDmg: 16, headMult: 1.25, rpm: 900, magSize: 52, notes: 'Peak ramped RPM; ramps from ~300 RPM unless all-purple Turbo is active' },
  { id: 'lstar', name: 'L-STAR EMG', weaponClass: 'LMG', ammo: 'Energy', bodyDmg: 20, headMult: 1.25, rpm: 600, magSize: 26, notes: 'Cooldown-based plasma LMG' },
  // Marksman
  { id: 'g7', name: 'G7 Scout', weaponClass: 'Marksman', ammo: 'Light', bodyDmg: 35, headMult: 1.75, rpm: 240, magSize: 20, notes: 'Rapid mid-range semi-auto poke' },
  { id: 'repeater', name: '30-30 Repeater', weaponClass: 'Marksman', ammo: 'Heavy', bodyDmg: 43, headMult: 1.75, rpm: 139, magSize: 12, notes: 'Uncharged tap rate (ADS full charge = 58 dmg)' },
  { id: 'tripletake', name: 'Triple Take', weaponClass: 'Marksman', ammo: 'Energy', bodyDmg: 69, headMult: 1.75, rpm: 78, magSize: 9, notes: 'All 3 chokes hitting (23 × 3)' },
  { id: 'bocek', name: 'Bocek Compound Bow', weaponClass: 'Marksman', ammo: 'Mythic', bodyDmg: 65, headMult: 1.7, rpm: 100, magSize: 16, notes: 'S25 floor bow (Frag Explosive Arrows); draw time applies between shots' },
  // Shotguns
  { id: 'peacekeeper', name: 'Peacekeeper', weaponClass: 'Shotgun', ammo: 'Shotgun', bodyDmg: 108, headMult: 1.25, rpm: 58, magSize: 5, notes: 'Care Package 9 pellets × 12 dmg' },
  { id: 'mastiff', name: 'Mastiff Shotgun', weaponClass: 'Shotgun', ammo: 'Shotgun', bodyDmg: 96, headMult: 1.0, rpm: 75, magSize: 5, notes: '6 pellets × 16 dmg (S24+ floor Mastiff has 1.0× HS multiplier)' },
  { id: 'eva8', name: 'EVA-8 Auto', weaponClass: 'Shotgun', ammo: 'Shotgun', bodyDmg: 64, headMult: 1.0, rpm: 138, magSize: 8, notes: '8 pellets × 8 dmg (S24+ floor EVA-8 has 1.0× HS multiplier)' },
  { id: 'mozambique', name: 'Mozambique Shotgun', weaponClass: 'Shotgun', ammo: 'Shotgun', bodyDmg: 48, headMult: 1.25, rpm: 180, magSize: 6, notes: '3 pellets × 16 dmg (Akimbo doubles DPS)' },
  // Pistols
  { id: 'wingman', name: 'Wingman', weaponClass: 'Pistol', ammo: 'Sniper', bodyDmg: 48, headMult: 1.5, rpm: 150, magSize: 8, notes: 'Base 5 / purple 8 mag; 100% ADS strafe speed' },
  { id: 're45', name: 'RE-45 Auto', weaponClass: 'Pistol', ammo: 'Light', bodyDmg: 14, headMult: 1.3, rpm: 780, magSize: 25, notes: 'Full-auto Light sidearm' },
  { id: 'p2020', name: 'P2020', weaponClass: 'Pistol', ammo: 'Light', bodyDmg: 24, headMult: 1.25, rpm: 420, magSize: 18, notes: 'Single-hand fast trigger pull (Akimbo doubles burst)' },
  // Snipers
  { id: 'sentinel', name: 'Sentinel', weaponClass: 'Sniper', ammo: 'Sniper', bodyDmg: 70, headMult: 1.8, rpm: 38, magSize: 7, notes: 'Uncharged bolt-action (Amped = 88 dmg)' },
  { id: 'longbow', name: 'Longbow DMR', weaponClass: 'Sniper', ammo: 'Sniper', bodyDmg: 60, headMult: 1.85, rpm: 78, magSize: 12, notes: 'Semi-auto precision sniper' },
  { id: 'charge_rifle', name: 'Charge Rifle', weaponClass: 'Sniper', ammo: 'Sniper', bodyDmg: 75, headMult: 1.8, rpm: 38, magSize: 8, notes: 'Close-range base 75 dmg scaling up to 110 body at long range; pre-fire charge delay applies' },
  { id: 'kraber', name: 'Kraber .50-Cal', weaponClass: 'Sniper', ammo: 'Mythic', bodyDmg: 150, headMult: 1.4, rpm: 25, magSize: 4, notes: 'Care Package anti-materiel rifle (210+ HS downs Red Evo)' },
];

const CLASS_FILTERS: ('All' | WeaponClass)[] = ['All', 'AR', 'SMG', 'LMG', 'Marksman', 'Shotgun', 'Pistol', 'Sniper'];

function computeWeaponMetrics(
  weapon: ApexWeapon,
  targetHp: number,
  helmetReduction: number,
  fortified: boolean
) {
  const fortMult = fortified ? 0.85 : 1.0;
  const effBodyDmg = Math.max(1, Math.round(weapon.bodyDmg * fortMult * 10) / 10);
  // Helmet mitigates only the bonus damage above 1.0x multiplier
  const effHeadMult = 1 + (weapon.headMult - 1) * (1 - helmetReduction);
  const effHeadDmg = Math.max(1, Math.round(weapon.bodyDmg * effHeadMult * fortMult * 10) / 10);

  const stkBody = Math.ceil(targetHp / effBodyDmg);
  const stkHead = Math.ceil(targetHp / effHeadDmg);

  const shotIntervalSec = 60 / weapon.rpm;
  const ttkBodySec = Math.max(0, (stkBody - 1) * shotIntervalSec);
  const ttkHeadSec = Math.max(0, (stkHead - 1) * shotIntervalSec);

  const dpsBody = (effBodyDmg * weapon.rpm) / 60;
  const dpsHead = (effHeadDmg * weapon.rpm) / 60;
  const oneClipDamage = effBodyDmg * weapon.magSize;
  const oneClipKill = stkBody <= weapon.magSize;

  return {
    effBodyDmg,
    effHeadDmg,
    stkBody,
    stkHead,
    ttkBodyMs: Math.round(ttkBodySec * 1000),
    ttkHeadMs: Math.round(ttkHeadSec * 1000),
    ttkBodySec,
    ttkHeadSec,
    dpsBody: Math.round(dpsBody),
    dpsHead: Math.round(dpsHead),
    oneClipDamage: Math.round(oneClipDamage),
    oneClipKill,
  };
}

export default function ApexWeaponTtkCalculator() {
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('r301');
  const [shieldId, setShieldId] = useState<ShieldId>('purple');
  const [helmetId, setHelmetId] = useState<HelmetId>('none');
  const [fortified, setFortified] = useState<boolean>(false);
  const [classFilter, setClassFilter] = useState<'All' | WeaponClass>('All');
  const [sortBy, setSortBy] = useState<SortKey>('ttkBody');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const activeShield = useMemo(
    () => SHIELD_TIERS.find((s) => s.id === shieldId) ?? SHIELD_TIERS[3],
    [shieldId]
  );

  const activeHelmet = useMemo(
    () => HELMET_TIERS.find((h) => h.id === helmetId) ?? HELMET_TIERS[0],
    [helmetId]
  );

  const selectedWeapon = useMemo(
    () => APEX_WEAPONS.find((w) => w.id === selectedWeaponId) ?? APEX_WEAPONS[0],
    [selectedWeaponId]
  );

  const selectedMetrics = useMemo(
    () => computeWeaponMetrics(selectedWeapon, activeShield.hp, activeHelmet.reduction, fortified),
    [selectedWeapon, activeShield.hp, activeHelmet.reduction, fortified]
  );

  const shieldBreakdown = useMemo(
    () =>
      SHIELD_TIERS.map((tier) => ({
        ...tier,
        metrics: computeWeaponMetrics(selectedWeapon, tier.hp, activeHelmet.reduction, fortified),
      })),
    [selectedWeapon, activeHelmet.reduction, fortified]
  );

  const tableRows = useMemo(() => {
    const filtered = APEX_WEAPONS.filter((w) => classFilter === 'All' || w.weaponClass === classFilter);
    const enriched = filtered.map((w) => ({
      weapon: w,
      metrics: computeWeaponMetrics(w, activeShield.hp, activeHelmet.reduction, fortified),
    }));

    enriched.sort((a, b) => {
      let diff = 0;
      switch (sortBy) {
        case 'ttkBody':
          diff = a.metrics.ttkBodyMs - b.metrics.ttkBodyMs;
          break;
        case 'ttkHead':
          diff = a.metrics.ttkHeadMs - b.metrics.ttkHeadMs;
          break;
        case 'dpsBody':
          diff = a.metrics.dpsBody - b.metrics.dpsBody;
          break;
        case 'stkBody':
          diff = a.metrics.stkBody - b.metrics.stkBody;
          break;
        case 'bodyDmg':
          diff = a.metrics.effBodyDmg - b.metrics.effBodyDmg;
          break;
        case 'rpm':
          diff = a.weapon.rpm - b.weapon.rpm;
          break;
        case 'name':
          diff = a.weapon.name.localeCompare(b.weapon.name);
          break;
      }
      if (diff === 0) return a.metrics.ttkBodyMs - b.metrics.ttkBodyMs;
      return sortAsc ? diff : -diff;
    });

    return enriched;
  }, [classFilter, activeShield.hp, activeHelmet.reduction, fortified, sortBy, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(key);
      setSortAsc(key === 'ttkBody' || key === 'ttkHead' || key === 'stkBody' || key === 'name');
    }
  };

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Control Panel */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Weapon Selector */}
          <div>
            <label htmlFor="apex-weapon-select" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              Featured Weapon Inspection
            </label>
            <div className="relative">
              <Crosshair className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="apex-weapon-select"
                value={selectedWeaponId}
                onChange={(e) => setSelectedWeaponId(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 pl-10 pr-4 py-2.5 text-sm font-semibold text-white focus:border-rose-500 focus:outline-none"
              >
                {(['AR', 'SMG', 'LMG', 'Marksman', 'Shotgun', 'Pistol', 'Sniper'] as WeaponClass[]).map((cls) => (
                  <optgroup key={cls} label={`${cls} Class`}>
                    {APEX_WEAPONS.filter((w) => w.weaponClass === cls).map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.ammo} · {w.bodyDmg} dmg · {w.rpm} RPM)
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            {selectedWeapon.notes && (
              <p className="mt-2 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-300">{selectedWeapon.weaponClass}</span> · {selectedWeapon.ammo} Ammo · {selectedWeapon.magSize}-rd purple/standard mag · {selectedWeapon.notes}
              </p>
            )}
          </div>

          {/* Helmet & Fortified Modifiers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="apex-helmet-select" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Target Helmet Tier
              </label>
              <select
                id="apex-helmet-select"
                value={helmetId}
                onChange={(e) => setHelmetId(e.target.value as HelmetId)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm font-medium text-white focus:border-rose-500 focus:outline-none"
              >
                {HELMET_TIERS.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Legend Damage Mitigation
              </span>
              <button
                type="button"
                onClick={() => setFortified((prev) => !prev)}
                className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
                  fortified
                    ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
                }`}
              >
                <span>Fortified (−15% Dmg)</span>
                <span className={`text-xs px-2 py-0.5 rounded-md ${fortified ? 'bg-amber-500/30 text-amber-100' : 'bg-zinc-800 text-zinc-400'}`}>
                  {fortified ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Shield Level Selector */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-rose-400" /> Target Shield Level (100 Base HP + Evo Armor)
            </span>
            <span className="text-xs font-mono text-zinc-300">Target Effective HP: {activeShield.hp}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {SHIELD_TIERS.map((tier) => {
              const isSelected = tier.id === shieldId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setShieldId(tier.id)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    isSelected
                      ? `${tier.activeRing} ring-1 ring-white/20`
                      : 'border-zinc-800 bg-zinc-950/80 hover:border-zinc-600'
                  }`}
                >
                  <div className="text-xs font-semibold text-white">{tier.label}</div>
                  <div className="text-sm font-mono font-bold text-zinc-200 mt-0.5">{tier.hp} HP</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Weapon Key Output Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-rose-950/50 to-zinc-950 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <Zap className="w-3.5 h-3.5" /> Body TTK
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold font-mono text-white">
            {(selectedMetrics.ttkBodyMs / 1000).toFixed(2)}s
          </div>
          <div className="text-xs text-zinc-400 mt-1">{selectedMetrics.ttkBodyMs} ms vs {activeShield.hp} HP</div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Target className="w-3.5 h-3.5 text-emerald-400" /> Shots To Kill
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold font-mono text-emerald-300">
            {selectedMetrics.stkBody} <span className="text-base font-semibold text-zinc-400">body</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {selectedMetrics.stkHead} all-headshot ({selectedMetrics.ttkHeadMs} ms)
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Crosshair className="w-3.5 h-3.5 text-sky-400" /> Sustained DPS
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold font-mono text-sky-300">
            {selectedMetrics.dpsBody}
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            Headshot DPS: <span className="text-zinc-200 font-semibold">{selectedMetrics.dpsHead}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> Mag Capacity
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold font-mono text-white">
            {selectedMetrics.oneClipDamage} <span className="text-base font-semibold text-zinc-400">dmg</span>
          </div>
          <div className={`text-xs mt-1 font-medium ${selectedMetrics.oneClipKill ? 'text-emerald-400' : 'text-rose-400'}`}>
            {selectedMetrics.oneClipKill
              ? `1-Clip Kill (${selectedMetrics.stkBody}/${selectedWeapon.magSize} shots)`
              : `Requires Reload (+${selectedMetrics.stkBody - selectedWeapon.magSize} shots)`}
          </div>
        </div>
      </div>

      {/* Selected Weapon Across All 5 Shield Tiers */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
          {selectedWeapon.name} — Shots to Kill &amp; TTK by Shield Tier
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {shieldBreakdown.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-3 ${
                item.id === shieldId ? 'border-rose-400/60 bg-rose-500/10' : 'border-zinc-800 bg-zinc-950/60'
              }`}
            >
              <div className="text-xs font-semibold text-zinc-300">{item.label} ({item.hp})</div>
              <div className="text-lg font-mono font-bold text-white mt-1">{(item.metrics.ttkBodyMs / 1000).toFixed(2)}s</div>
              <div className="text-xs text-zinc-400 mt-0.5">
                {item.metrics.stkBody} body · {item.metrics.stkHead} head
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All Weapons Comparison Table */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-white">
                All Apex Weapons TTK &amp; DPS Table ({activeShield.label} · {activeShield.hp} HP)
              </h2>
              <span className="rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-200">
                Season 25 (Prodigy) Verified Baseline
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Click any weapon row to inspect it above, or click column headers to sort by TTK, STK, DPS, or RPM.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CLASS_FILTERS.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassFilter(cls)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                  classFilter === cls
                    ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-white'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">
                  <button type="button" onClick={() => handleSort('name')} className="inline-flex items-center gap-1 hover:text-white">
                    Weapon <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3">Class</th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('bodyDmg')} className="inline-flex items-center gap-1 hover:text-white">
                    Body Dmg <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('rpm')} className="inline-flex items-center gap-1 hover:text-white">
                    RPM <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('stkBody')} className="inline-flex items-center gap-1 hover:text-white">
                    STK <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('ttkBody')} className="inline-flex items-center gap-1 hover:text-white font-bold text-rose-300">
                    Body TTK <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('ttkHead')} className="inline-flex items-center gap-1 hover:text-white">
                    Head TTK <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('dpsBody')} className="inline-flex items-center gap-1 hover:text-white">
                    Body DPS <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {tableRows.map(({ weapon, metrics }) => {
                const isSelected = weapon.id === selectedWeaponId;
                return (
                  <tr
                    key={weapon.id}
                    onClick={() => setSelectedWeaponId(weapon.id)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-rose-500/15' : 'hover:bg-zinc-800/40'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-white whitespace-nowrap">
                      {weapon.name}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-400 whitespace-nowrap">
                      {weapon.weaponClass} · {weapon.ammo}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-zinc-200">{metrics.effBodyDmg}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-zinc-300">{weapon.rpm}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-300 font-semibold">{metrics.stkBody}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-300">
                      {metrics.ttkBodyMs} ms
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-amber-300">
                      {metrics.ttkHeadMs} ms ({metrics.stkHead})
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-sky-300 font-semibold">
                      {metrics.dpsBody}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed border-t border-zinc-800/80 pt-3">
          <strong className="text-zinc-300">Burst, Ramp-Up &amp; Charge TTK Note:</strong> Sustained RPM values represent steady-state fire rates once firing. Burst rifles (<span className="text-zinc-300">Hemlok</span>, <span className="text-zinc-300">Prowler</span>) deliver damage in discrete packets with intra-burst/inter-burst cadence; ramp-up &amp; spin-up weapons (<span className="text-zinc-300">Nemesis</span>, <span className="text-zinc-300">Devotion</span>, <span className="text-zinc-300">HAVOC</span>) take longer on the first magazine from cold unless pre-charged/Turbocharged; and charge weapons (<span className="text-zinc-300">30-30</span>, <span className="text-zinc-300">Bocek</span>, <span className="text-zinc-300">Charge Rifle</span>) require draw/charge time (Charge Rifle scales from 75 base close-range up to 110 at long range).
        </p>
      </div>
    </div>
  );
}
