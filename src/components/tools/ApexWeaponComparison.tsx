/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Crosshair, Shield, Trophy, Zap } from 'lucide-react';

type WeaponClass = 'AR' | 'SMG' | 'LMG' | 'Marksman' | 'Shotgun' | 'Pistol' | 'Sniper';
type ShieldId = 'none' | 'white' | 'blue' | 'purple' | 'red';

interface ApexCompareWeapon {
  id: string;
  name: string;
  weaponClass: WeaponClass;
  ammo: string;
  bodyDmg: number;
  headMult: number;
  rpm: number;
  baseMag: number;
  purpleMag: number;
  tacReloadSec: number;
  emptyReloadSec: number;
  adsMovePct: number;
  recoilProfile: string;
}

const WEAPONS: ApexCompareWeapon[] = [
  { id: 'r301', name: 'R-301 Carbine', weaponClass: 'AR', ammo: 'Light', bodyDmg: 14, headMult: 1.3, rpm: 810, baseMag: 18, purpleMag: 28, tacReloadSec: 2.4, emptyReloadSec: 3.2, adsMovePct: 50, recoilProfile: 'Low / Smooth Up-Right' },
  { id: 'flatline', name: 'VK-47 Flatline', weaponClass: 'AR', ammo: 'Heavy', bodyDmg: 19, headMult: 1.32, rpm: 600, baseMag: 20, purpleMag: 30, tacReloadSec: 2.4, emptyReloadSec: 3.1, adsMovePct: 50, recoilProfile: 'Medium / Horizontal Kick' },
  { id: 'nemesis', name: 'Nemesis Burst AR', weaponClass: 'AR', ammo: 'Energy', bodyDmg: 17, headMult: 1.3, rpm: 667, baseMag: 20, purpleMag: 32, tacReloadSec: 2.6, emptyReloadSec: 3.3, adsMovePct: 50, recoilProfile: 'Low / Ramped Burst Climb' },
  { id: 'hemlok', name: 'Hemlok Burst AR', weaponClass: 'AR', ammo: 'Heavy', bodyDmg: 20, headMult: 1.3, rpm: 490, baseMag: 18, purpleMag: 30, tacReloadSec: 2.4, emptyReloadSec: 2.85, adsMovePct: 50, recoilProfile: 'Low Burst Kick' },
  { id: 'havoc', name: 'HAVOC Rifle', weaponClass: 'AR', ammo: 'Energy', bodyDmg: 19, headMult: 1.32, rpm: 672, baseMag: 24, purpleMag: 36, tacReloadSec: 3.2, emptyReloadSec: 3.2, adsMovePct: 50, recoilProfile: 'Initial Spin-Up / Strong Vertical' },

  { id: 'r99', name: 'R-99 SMG', weaponClass: 'SMG', ammo: 'Light', bodyDmg: 13, headMult: 1.25, rpm: 1080, baseMag: 19, purpleMag: 26, tacReloadSec: 1.8, emptyReloadSec: 2.45, adsMovePct: 85, recoilProfile: 'Fast Vertical / Close-Range' },
  { id: 'car', name: 'C.A.R. SMG', weaponClass: 'SMG', ammo: 'Light / Heavy', bodyDmg: 14, headMult: 1.22, rpm: 930, baseMag: 19, purpleMag: 27, tacReloadSec: 1.7, emptyReloadSec: 2.13, adsMovePct: 85, recoilProfile: 'Medium S-Curve' },
  { id: 'volt', name: 'Volt SMG', weaponClass: 'SMG', ammo: 'Energy', bodyDmg: 16, headMult: 1.2, rpm: 720, baseMag: 19, purpleMag: 26, tacReloadSec: 1.6, emptyReloadSec: 2.25, adsMovePct: 85, recoilProfile: 'Very Low / Straight Up' },
  { id: 'alternator', name: 'Alternator SMG', weaponClass: 'SMG', ammo: 'Light', bodyDmg: 18, headMult: 1.22, rpm: 600, baseMag: 19, purpleMag: 27, tacReloadSec: 1.9, emptyReloadSec: 2.23, adsMovePct: 85, recoilProfile: 'Ultra-Low / Easy Control' },
  { id: 'prowler', name: 'Prowler Burst PDW', weaponClass: 'SMG', ammo: 'Heavy', bodyDmg: 16, headMult: 1.2, rpm: 790, baseMag: 20, purpleMag: 35, tacReloadSec: 2.0, emptyReloadSec: 2.6, adsMovePct: 85, recoilProfile: '5-Round Tight Burst' },

  { id: 'spitfire', name: 'M600 Spitfire', weaponClass: 'LMG', ammo: 'Light', bodyDmg: 21, headMult: 1.25, rpm: 540, baseMag: 35, purpleMag: 50, tacReloadSec: 2.8, emptyReloadSec: 3.33, adsMovePct: 40, recoilProfile: 'Low / Long Sustained Spray' },
  { id: 'rampage', name: 'Rampage LMG', weaponClass: 'LMG', ammo: 'Heavy', bodyDmg: 30, headMult: 1.25, rpm: 300, baseMag: 28, purpleMag: 40, tacReloadSec: 2.9, emptyReloadSec: 3.7, adsMovePct: 40, recoilProfile: 'Slow Steady / Revs w/ Thermite' },
  { id: 'devotion', name: 'Devotion LMG', weaponClass: 'LMG', ammo: 'Energy', bodyDmg: 16, headMult: 1.25, rpm: 900, baseMag: 36, purpleMag: 52, tacReloadSec: 2.8, emptyReloadSec: 3.63, adsMovePct: 40, recoilProfile: 'Heavy Ramp-Up Kick (All-Purple Turbo)' },
  { id: 'lstar', name: 'L-STAR EMG', weaponClass: 'LMG', ammo: 'Energy', bodyDmg: 20, headMult: 1.25, rpm: 600, baseMag: 22, purpleMag: 26, tacReloadSec: 2.45, emptyReloadSec: 2.45, adsMovePct: 40, recoilProfile: 'Cooldown Plasma Stream' },

  { id: 'g7', name: 'G7 Scout', weaponClass: 'Marksman', ammo: 'Light', bodyDmg: 35, headMult: 1.75, rpm: 240, baseMag: 10, purpleMag: 20, tacReloadSec: 2.4, emptyReloadSec: 3.0, adsMovePct: 50, recoilProfile: 'Quick Semi-Auto Reset' },
  { id: 'repeater', name: '30-30 Repeater', weaponClass: 'Marksman', ammo: 'Heavy', bodyDmg: 43, headMult: 1.75, rpm: 139, baseMag: 6, purpleMag: 12, tacReloadSec: 0.43, emptyReloadSec: 2.3, adsMovePct: 50, recoilProfile: 'Single-Round Top-Off (Charged = 58)' },
  { id: 'tripletake', name: 'Triple Take', weaponClass: 'Marksman', ammo: 'Energy', bodyDmg: 69, headMult: 1.75, rpm: 78, baseMag: 6, purpleMag: 9, tacReloadSec: 2.6, emptyReloadSec: 3.4, adsMovePct: 50, recoilProfile: '3-Pellet Precision Choke (23×3)' },
  { id: 'bocek', name: 'Bocek Compound Bow', weaponClass: 'Marksman', ammo: 'Mythic', bodyDmg: 65, headMult: 1.7, rpm: 100, baseMag: 16, purpleMag: 16, tacReloadSec: 0.6, emptyReloadSec: 0.6, adsMovePct: 75, recoilProfile: 'Full-Draw Silent Bow (S25 Explosive Arrows)' },

  { id: 'peacekeeper', name: 'Peacekeeper', weaponClass: 'Shotgun', ammo: 'Shotgun', bodyDmg: 108, headMult: 1.25, rpm: 58, baseMag: 5, purpleMag: 5, tacReloadSec: 2.5, emptyReloadSec: 3.5, adsMovePct: 85, recoilProfile: 'Care Package 9-Pellet Star / Choke' },
  { id: 'mastiff', name: 'Mastiff Shotgun', weaponClass: 'Shotgun', ammo: 'Shotgun', bodyDmg: 96, headMult: 1.0, rpm: 75, baseMag: 5, purpleMag: 5, tacReloadSec: 1.03, emptyReloadSec: 1.7, adsMovePct: 85, recoilProfile: '6×16 Horizontal Spread (1.0× Floor HS)' },
  { id: 'eva8', name: 'EVA-8 Auto', weaponClass: 'Shotgun', ammo: 'Shotgun', bodyDmg: 64, headMult: 1.0, rpm: 138, baseMag: 8, purpleMag: 8, tacReloadSec: 2.75, emptyReloadSec: 3.0, adsMovePct: 85, recoilProfile: '8×8 Full-Auto (1.0× Floor HS)' },
  { id: 'mozambique', name: 'Mozambique Shotgun', weaponClass: 'Shotgun', ammo: 'Shotgun', bodyDmg: 48, headMult: 1.25, rpm: 180, baseMag: 6, purpleMag: 6, tacReloadSec: 2.1, emptyReloadSec: 2.6, adsMovePct: 100, recoilProfile: 'Tight 3×16 Triangle (Akimbo-Ready)' },

  { id: 'wingman', name: 'Wingman', weaponClass: 'Pistol', ammo: 'Sniper', bodyDmg: 48, headMult: 1.5, rpm: 150, baseMag: 5, purpleMag: 8, tacReloadSec: 2.1, emptyReloadSec: 2.1, adsMovePct: 100, recoilProfile: '100% ADS Strafe Speed' },
  { id: 're45', name: 'RE-45 Auto', weaponClass: 'Pistol', ammo: 'Light', bodyDmg: 14, headMult: 1.3, rpm: 780, baseMag: 16, purpleMag: 25, tacReloadSec: 1.74, emptyReloadSec: 2.12, adsMovePct: 95, recoilProfile: 'Low Diagonal / Fast Draw' },
  { id: 'p2020', name: 'P2020', weaponClass: 'Pistol', ammo: 'Light', bodyDmg: 24, headMult: 1.25, rpm: 420, baseMag: 12, purpleMag: 18, tacReloadSec: 1.25, emptyReloadSec: 1.25, adsMovePct: 100, recoilProfile: 'Zero Recoil Sidearm (Akimbo-Ready)' },

  { id: 'sentinel', name: 'Sentinel', weaponClass: 'Sniper', ammo: 'Sniper', bodyDmg: 70, headMult: 1.8, rpm: 38, baseMag: 4, purpleMag: 7, tacReloadSec: 2.5, emptyReloadSec: 3.6, adsMovePct: 35, recoilProfile: 'Bolt-Action (Amped = 88 Body)' },
  { id: 'longbow', name: 'Longbow DMR', weaponClass: 'Sniper', ammo: 'Sniper', bodyDmg: 60, headMult: 1.85, rpm: 78, baseMag: 6, purpleMag: 12, tacReloadSec: 2.66, emptyReloadSec: 3.66, adsMovePct: 35, recoilProfile: 'Semi-Auto Heavy Sniper' },
  { id: 'charge_rifle', name: 'Charge Rifle', weaponClass: 'Sniper', ammo: 'Sniper', bodyDmg: 75, headMult: 1.8, rpm: 38, baseMag: 4, purpleMag: 8, tacReloadSec: 3.1, emptyReloadSec: 3.9, adsMovePct: 35, recoilProfile: 'Pre-Fire Charge (Scales 75→110 w/ Distance)' },
  { id: 'kraber', name: 'Kraber .50-Cal', weaponClass: 'Sniper', ammo: 'Mythic', bodyDmg: 150, headMult: 1.4, rpm: 25, baseMag: 4, purpleMag: 4, tacReloadSec: 3.2, emptyReloadSec: 4.3, adsMovePct: 35, recoilProfile: 'Care Package Anti-Materiel (210+ HS)' },
];

const SHIELD_TIERS: { id: ShieldId; label: string; hp: number }[] = [
  { id: 'none', label: 'No Shield (100)', hp: 100 },
  { id: 'white', label: 'White (150)', hp: 150 },
  { id: 'blue', label: 'Blue (175)', hp: 175 },
  { id: 'purple', label: 'Purple (200)', hp: 200 },
  { id: 'red', label: 'Red Evo (225)', hp: 225 },
];

const QUICK_MATCHUPS: { label: string; a: string; b: string }[] = [
  { label: 'R-301 vs Flatline', a: 'r301', b: 'flatline' },
  { label: 'R-99 vs C.A.R.', a: 'r99', b: 'car' },
  { label: 'Volt vs Alternator', a: 'volt', b: 'alternator' },
  { label: 'Peacekeeper vs Mastiff', a: 'peacekeeper', b: 'mastiff' },
  { label: 'G7 Scout vs 30-30', a: 'g7', b: 'repeater' },
];

function summarize(w: ApexCompareWeapon, targetHp: number) {
  const headDmg = Math.round(w.bodyDmg * w.headMult * 10) / 10;
  const dpsBody = Math.round((w.bodyDmg * w.rpm) / 60);
  const dpsHead = Math.round((headDmg * w.rpm) / 60);
  const stkBody = Math.ceil(targetHp / w.bodyDmg);
  const stkHead = Math.ceil(targetHp / headDmg);
  const ttkBodyMs = Math.round(Math.max(0, (stkBody - 1) * (60 / w.rpm)) * 1000);
  const ttkHeadMs = Math.round(Math.max(0, (stkHead - 1) * (60 / w.rpm)) * 1000);
  const baseMagDmg = w.bodyDmg * w.baseMag;
  const purpleMagDmg = w.bodyDmg * w.purpleMag;
  return { headDmg, dpsBody, dpsHead, stkBody, stkHead, ttkBodyMs, ttkHeadMs, baseMagDmg, purpleMagDmg };
}

export default function ApexWeaponComparison() {
  const [weaponAId, setWeaponAId] = useState<string>('r301');
  const [weaponBId, setWeaponBId] = useState<string>('flatline');
  const [shieldId, setShieldId] = useState<ShieldId>('purple');

  const shield = useMemo(() => SHIELD_TIERS.find((s) => s.id === shieldId) ?? SHIELD_TIERS[3], [shieldId]);
  const weaponA = useMemo(() => WEAPONS.find((w) => w.id === weaponAId) ?? WEAPONS[0], [weaponAId]);
  const weaponB = useMemo(() => WEAPONS.find((w) => w.id === weaponBId) ?? WEAPONS[1], [weaponBId]);

  const statsA = useMemo(() => summarize(weaponA, shield.hp), [weaponA, shield.hp]);
  const statsB = useMemo(() => summarize(weaponB, shield.hp), [weaponB, shield.hp]);

  const swapWeapons = () => {
    setWeaponAId(weaponBId);
    setWeaponBId(weaponAId);
  };

  type RowSpec = {
    label: string;
    valA: string;
    valB: string;
    numA: number;
    numB: number;
    higherIsBetter: boolean;
  };

  const statRows: RowSpec[] = [
    { label: 'Body Damage / Shot', valA: `${weaponA.bodyDmg}`, valB: `${weaponB.bodyDmg}`, numA: weaponA.bodyDmg, numB: weaponB.bodyDmg, higherIsBetter: true },
    { label: 'Headshot Damage', valA: `${statsA.headDmg} (${weaponA.headMult}×)`, valB: `${statsB.headDmg} (${weaponB.headMult}×)`, numA: statsA.headDmg, numB: statsB.headDmg, higherIsBetter: true },
    { label: 'Fire Rate (RPM)', valA: `${weaponA.rpm} RPM`, valB: `${weaponB.rpm} RPM`, numA: weaponA.rpm, numB: weaponB.rpm, higherIsBetter: true },
    { label: 'Sustained Body DPS', valA: `${statsA.dpsBody} DPS`, valB: `${statsB.dpsBody} DPS`, numA: statsA.dpsBody, numB: statsB.dpsBody, higherIsBetter: true },
    { label: 'Headshot DPS', valA: `${statsA.dpsHead} DPS`, valB: `${statsB.dpsHead} DPS`, numA: statsA.dpsHead, numB: statsB.dpsHead, higherIsBetter: true },
    { label: `Body TTK vs ${shield.hp} HP`, valA: `${statsA.ttkBodyMs} ms (${statsA.stkBody} STK)`, valB: `${statsB.ttkBodyMs} ms (${statsB.stkBody} STK)`, numA: statsA.ttkBodyMs, numB: statsB.ttkBodyMs, higherIsBetter: false },
    { label: `Head TTK vs ${shield.hp} HP`, valA: `${statsA.ttkHeadMs} ms (${statsA.stkHead} STK)`, valB: `${statsB.ttkHeadMs} ms (${statsB.stkHead} STK)`, numA: statsA.ttkHeadMs, numB: statsB.ttkHeadMs, higherIsBetter: false },
    { label: 'Base Mag Damage', valA: `${statsA.baseMagDmg} (${weaponA.baseMag} rd)`, valB: `${statsB.baseMagDmg} (${weaponB.baseMag} rd)`, numA: statsA.baseMagDmg, numB: statsB.baseMagDmg, higherIsBetter: true },
    { label: 'Purple Mag Damage', valA: `${statsA.purpleMagDmg} (${weaponA.purpleMag} rd)`, valB: `${statsB.purpleMagDmg} (${weaponB.purpleMag} rd)`, numA: statsA.purpleMagDmg, numB: statsB.purpleMagDmg, higherIsBetter: true },
    { label: 'Tactical Reload', valA: `${weaponA.tacReloadSec}s`, valB: `${weaponB.tacReloadSec}s`, numA: weaponA.tacReloadSec, numB: weaponB.tacReloadSec, higherIsBetter: false },
    { label: 'Empty Reload', valA: `${weaponA.emptyReloadSec}s`, valB: `${weaponB.emptyReloadSec}s`, numA: weaponA.emptyReloadSec, numB: weaponB.emptyReloadSec, higherIsBetter: false },
    { label: 'ADS Move Speed', valA: `${weaponA.adsMovePct}%`, valB: `${weaponB.adsMovePct}%`, numA: weaponA.adsMovePct, numB: weaponB.adsMovePct, higherIsBetter: true },
  ];

  const winsA = statRows.filter((r) => (r.higherIsBetter ? r.numA > r.numB : r.numA < r.numB)).length;
  const winsB = statRows.filter((r) => (r.higherIsBetter ? r.numB > r.numA : r.numB < r.numA)).length;

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Controls */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {QUICK_MATCHUPS.map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => {
                  setWeaponAId(m.a);
                  setWeaponBId(m.b);
                }}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-rose-500 hover:text-white transition"
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={swapWeapons}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:border-rose-500 transition"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-rose-400" /> Swap Weapons
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-rose-500/30 bg-zinc-950/80 p-4">
            <label htmlFor="apex-cmp-a" className="block text-xs font-semibold uppercase tracking-wider text-rose-300 mb-2">
              Weapon A
            </label>
            <select
              id="apex-cmp-a"
              value={weaponAId}
              onChange={(e) => setWeaponAId(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-rose-500 focus:outline-none"
            >
              {WEAPONS.map((w) => (
                <option key={`a-${w.id}`} value={w.id}>
                  {w.name} ({w.weaponClass} · {w.ammo})
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-zinc-400">{weaponA.recoilProfile}</p>
          </div>

          <div className="rounded-xl border border-sky-500/30 bg-zinc-950/80 p-4">
            <label htmlFor="apex-cmp-b" className="block text-xs font-semibold uppercase tracking-wider text-sky-300 mb-2">
              Weapon B
            </label>
            <select
              id="apex-cmp-b"
              value={weaponBId}
              onChange={(e) => setWeaponBId(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-sky-500 focus:outline-none"
            >
              {WEAPONS.map((w) => (
                <option key={`b-${w.id}`} value={w.id}>
                  {w.name} ({w.weaponClass} · {w.ammo})
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-zinc-400">{weaponB.recoilProfile}</p>
          </div>
        </div>

        {/* Shield selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-rose-400" /> Target Armor for TTK &amp; STK
            </span>
            <span className="rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-200">
              Season 25 (Prodigy) Stats
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SHIELD_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setShieldId(tier.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  tier.id === shieldId
                    ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Matchup Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-rose-500/35 bg-gradient-to-br from-rose-950/40 to-zinc-950 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-rose-300">{weaponA.weaponClass} · {weaponA.ammo}</div>
            <div className="text-xl font-extrabold text-white mt-0.5">{weaponA.name}</div>
            <div className="text-xs text-zinc-400 mt-1 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-rose-400" /> {statsA.ttkBodyMs} ms TTK · {statsA.dpsBody} DPS
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-zinc-400 uppercase font-semibold flex items-center justify-end gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-400" /> Stat Edges
            </div>
            <div className="text-3xl font-extrabold font-mono text-rose-300">{winsA}</div>
          </div>
        </div>

        <div className="rounded-2xl border border-sky-500/35 bg-gradient-to-br from-sky-950/40 to-zinc-950 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-300">{weaponB.weaponClass} · {weaponB.ammo}</div>
            <div className="text-xl font-extrabold text-white mt-0.5">{weaponB.name}</div>
            <div className="text-xs text-zinc-400 mt-1 flex items-center gap-2">
              <Crosshair className="w-3.5 h-3.5 text-sky-400" /> {statsB.ttkBodyMs} ms TTK · {statsB.dpsBody} DPS
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-zinc-400 uppercase font-semibold flex items-center justify-end gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-400" /> Stat Edges
            </div>
            <div className="text-3xl font-extrabold font-mono text-sky-300">{winsB}</div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Table */}
      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/60">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 uppercase text-[11px] tracking-wider">
              <th className="py-3.5 px-4">Statistic</th>
              <th className="py-3.5 px-4 text-right text-rose-300">{weaponA.name}</th>
              <th className="py-3.5 px-4 text-right text-sky-300">{weaponB.name}</th>
              <th className="py-3.5 px-4 text-right">Advantage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {statRows.map((row) => {
              const aWins = row.higherIsBetter ? row.numA > row.numB : row.numA < row.numB;
              const bWins = row.higherIsBetter ? row.numB > row.numA : row.numB < row.numA;
              const tie = row.numA === row.numB;
              return (
                <tr key={row.label} className="hover:bg-zinc-800/35">
                  <td className="py-3 px-4 font-semibold text-zinc-200">{row.label}</td>
                  <td className={`py-3 px-4 text-right font-mono ${aWins ? 'text-emerald-300 font-bold' : 'text-zinc-300'}`}>
                    {row.valA}
                  </td>
                  <td className={`py-3 px-4 text-right font-mono ${bWins ? 'text-emerald-300 font-bold' : 'text-zinc-300'}`}>
                    {row.valB}
                  </td>
                  <td className="py-3 px-4 text-right text-xs font-semibold">
                    {tie ? (
                      <span className="text-zinc-500">Even</span>
                    ) : aWins ? (
                      <span className="text-rose-300">{weaponA.name}</span>
                    ) : (
                      <span className="text-sky-300">{weaponB.name}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-zinc-400 leading-relaxed px-1">
        <strong className="text-zinc-300">Season 25 Burst, Ramp-Up &amp; Charge TTK Note:</strong> Sustained TTK/DPS assumes steady-state firing without initial spin-up, burst pause, or bow/charge draw latency (e.g., <span className="text-zinc-300">Nemesis</span>, <span className="text-zinc-300">Devotion</span>, <span className="text-zinc-300">HAVOC</span>, <span className="text-zinc-300">Bocek</span>, and <span className="text-zinc-300">Charge Rifle</span>, which scales 75→110 body dmg with distance). Shotguns reflect unmitigated pellet totals; floor <span className="text-zinc-300">Mastiff</span> &amp; <span className="text-zinc-300">EVA-8</span> carry a 1.0× headshot multiplier.
      </p>
    </div>
  );
}
