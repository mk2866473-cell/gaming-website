/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  PUBG_ARMOR_TIERS,
  PUBG_BALLISTICS_META,
  PUBG_VERIFIED_WEAPONS,
  PubgArmorLevel,
  PubgHitZone,
  PubgWeaponClass,
  calculateWeaponBallistics,
  formatDamageValue,
  getWeaponById,
} from '../../data/pubgMobileBallisticsData';

const CLASS_FILTERS: ReadonlyArray<'All' | PubgWeaponClass> = [
  'All',
  'AR',
  'SMG',
  'DMR',
  'SR',
  'LMG',
  'Shotgun',
  'Crossbow',
];

export default function PubgMobileDamageCalculator() {
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('m416');
  const [armorLevel, setArmorLevel] = useState<PubgArmorLevel>(2);
  const [hitZone, setHitZone] = useState<PubgHitZone>('chest');
  const [pelletsHit, setPelletsHit] = useState<number>(9);
  const [classFilter, setClassFilter] =
    useState<'All' | PubgWeaponClass>('All');

  const weapon = useMemo(
    () => getWeaponById(selectedWeaponId),
    [selectedWeaponId]
  );

  const isShotgun = weapon.weaponClass === 'Shotgun';

  const activeMetrics = useMemo(
    () =>
      calculateWeaponBallistics({
        weapon,
        armorLevel,
        hitZone,
        pelletsHit: isShotgun ? pelletsHit : 1,
      }),
    [weapon, armorLevel, hitZone, isShotgun, pelletsHit]
  );

  const allArmorRows = useMemo(
    () =>
      PUBG_ARMOR_TIERS.map((tier) => ({
        tier,
        metrics: calculateWeaponBallistics({
          weapon,
          armorLevel: tier.level,
          hitZone,
          pelletsHit: isShotgun ? pelletsHit : 1,
        }),
      })),
    [weapon, hitZone, isShotgun, pelletsHit]
  );

  const filteredTableRows = useMemo(() => {
    const list =
      classFilter === 'All'
        ? PUBG_VERIFIED_WEAPONS
        : PUBG_VERIFIED_WEAPONS.filter((w) => w.weaponClass === classFilter);
    return list.map((w) =>
      calculateWeaponBallistics({
        weapon: w,
        armorLevel,
        hitZone,
        pelletsHit: w.weaponClass === 'Shotgun' ? 9 : 1,
      })
    );
  }, [classFilter, armorLevel, hitZone]);

  const handleReset = () => {
    setSelectedWeaponId('m416');
    setArmorLevel(2);
    setHitZone('chest');
    setPelletsHit(9);
    setClassFilter('All');
  };

  return (
    <div className="space-y-6">
      {/* Header & Patch Disclosure */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Crosshair className="w-4 h-4" />
            <span>
              Patch {PUBG_BALLISTICS_META.patchLabel} · Verified{' '}
              {PUBG_BALLISTICS_META.verifiedDate} · 100 HP Target (No Healing)
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            PUBG Mobile &amp; BGMI Damage, Shots-to-Kill, TTK &amp; DPS
            Calculator
          </h2>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Controls & Hero Result */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Controls */}
        <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-5">
          {/* Quick Weapon Presets */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text-soft)]">
              Quick Weapon Picks
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'm416', label: 'M416' },
                { id: 'akm', label: 'AKM' },
                { id: 'beryl-m762', label: 'Beryl M762' },
                { id: 'groza', label: 'Groza' },
                { id: 'vector', label: 'Vector' },
                { id: 'kar98k', label: 'Kar98k' },
                { id: 's12k', label: 'S12K' },
              ].map((pick) => (
                <button
                  key={pick.id}
                  type="button"
                  onClick={() => setSelectedWeaponId(pick.id)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedWeaponId === pick.id
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-white'
                      : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  {pick.label}
                </button>
              ))}
            </div>
          </div>

          {/* Weapon Dropdown */}
          <div className="space-y-1.5">
            <label
              htmlFor="dmg-weapon-select"
              className="block text-xs font-bold text-[var(--text-soft)]"
            >
              Select Weapon (24 Cross-Verified Entries)
            </label>
            <select
              id="dmg-weapon-select"
              value={selectedWeaponId}
              onChange={(e) => setSelectedWeaponId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
            >
              {PUBG_VERIFIED_WEAPONS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.weaponClass} · {w.ammo}) —{' '}
                  {w.pelletDamage && w.pelletCount
                    ? `${w.pelletDamage}×${w.pelletCount} dmg`
                    : `${w.baseDamage} dmg`}{' '}
                  · {w.fireRateLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Armor Tier Selector */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text-soft)]">
              Target Armor Level ({hitZone === 'head' ? 'Helmet' : 'Vest'})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PUBG_ARMOR_TIERS.map((tier) => (
                <button
                  key={tier.level}
                  type="button"
                  onClick={() => setArmorLevel(tier.level)}
                  className={`px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer text-center ${
                    armorLevel === tier.level
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                      : 'bg-[var(--surface-raised)] text-[var(--text-soft)] border-[var(--border)] hover:text-white'
                  }`}
                >
                  <div>Lv{tier.level}</div>
                  <div className="text-[11px] font-mono opacity-85 tabular-nums">
                    -{Math.round(tier.reduction * 100)}%
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Hit Zone Mode */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-soft)]">
                Hit Zone
              </span>
              <span className="text-[11px] font-mono text-[var(--text-soft)]">
                {hitZone === 'chest'
                  ? 'Verified Core (1.0×)'
                  : '217G Model Assumption'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl">
              {[
                { id: 'chest' as const, label: 'Chest (Core)' },
                { id: 'head' as const, label: 'Head (Model)' },
                { id: 'limbs' as const, label: 'Limbs (Model)' },
              ].map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setHitZone(zone.id)}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    hitZone === zone.id
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  {zone.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shotgun Per-Pellet Selector */}
          {isShotgun && weapon.pelletDamage && weapon.pelletCount && (
            <div className="pt-2 border-t border-[var(--border)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="dmg-pellets-range"
                  className="font-bold text-[var(--text-soft)]"
                >
                  Shotgun Pellets Landed ({weapon.pelletDamage} base dmg /
                  pellet)
                </label>
                <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                  {pelletsHit} / {weapon.pelletCount} pellets
                </span>
              </div>
              <input
                id="dmg-pellets-range"
                type="range"
                min={1}
                max={weapon.pelletCount}
                value={pelletsHit}
                onChange={(e) => setPelletsHit(parseInt(e.target.value, 10))}
                className="w-full accent-[var(--primary)] cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Right: Primary Metrics & Lv0-Lv3 Table */}
        <div className="lg:col-span-7 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono text-[var(--text-soft)]">
                  {weapon.weaponClass} · {weapon.ammo} · {weapon.fireRateLabel}
                </div>
                <h3 className="text-lg font-bold text-[var(--text)] mt-0.5">
                  {weapon.name} vs.{' '}
                  {hitZone === 'head'
                    ? activeMetrics.usedFallbackChest
                      ? `${PUBG_ARMOR_TIERS[armorLevel].vestLabel} (Chest Fallback)`
                      : PUBG_ARMOR_TIERS[armorLevel].helmetLabel
                    : hitZone === 'limbs'
                      ? activeMetrics.usedFallbackChest
                        ? `${PUBG_ARMOR_TIERS[armorLevel].vestLabel} (Chest Fallback)`
                        : 'Limbs (No Vest Mitigation)'
                      : PUBG_ARMOR_TIERS[armorLevel].vestLabel}
                </h3>
              </div>
              <div className="text-right text-xs font-mono text-[var(--text-soft)] tabular-nums">
                Base:{' '}
                {isShotgun && weapon.pelletDamage && weapon.pelletCount
                  ? `${weapon.pelletDamage}×${weapon.pelletCount} (${weapon.baseDamage})`
                  : weapon.baseDamage}
              </div>
            </div>

            {activeMetrics.usedFallbackChest && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  217G model-assumption {hitZone} multiplier is not published for{' '}
                  {weapon.weaponClass} weapons; displaying verified Chest Core (1.0×)
                  numbers instead.
                </span>
              </div>
            )}

            {/* 4 Key KPI Readouts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-[11px] font-semibold text-[var(--text-soft)]">
                  Damage / Hit
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[var(--accent)] mt-1">
                  {activeMetrics.damagePerHitDisplay}
                </div>
                {isShotgun && weapon.pelletDamage && (
                  <div className="text-[11px] font-mono text-[var(--text-soft)] tabular-nums mt-0.5">
                    {formatDamageValue(
                      weapon.pelletDamage *
                        activeMetrics.appliedMultiplier *
                        (1 - activeMetrics.armorReduction)
                    )}{' '}
                    / pellet
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-[11px] font-semibold text-[var(--text-soft)]">
                  Shots to Kill
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[var(--text)] mt-1">
                  {activeMetrics.shotsToKill}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-0.5">
                  vs 100 HP
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-[11px] font-semibold text-[var(--text-soft)]">
                  Time to Kill (TTK)
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[var(--primary-light)] mt-1">
                  {activeMetrics.ttkFormatted}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] tabular-nums mt-0.5">
                  {activeMetrics.shotsToKill === 1
                    ? '1-shot kill (0 ms)'
                    : activeMetrics.fireIntervalMs !== null
                      ? `${activeMetrics.shotsToKill - 1} × ${activeMetrics.fireIntervalMs.toFixed(1)}ms`
                      : 'No interval'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-[11px] font-semibold text-[var(--text-soft)]">
                  Body / Zone DPS
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[var(--text)] mt-1">
                  {activeMetrics.dps !== null
                    ? formatDamageValue(activeMetrics.dps)
                    : 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] tabular-nums mt-0.5">
                  {weapon.rpm !== null
                    ? `${Math.round(weapon.rpm)} RPM${weapon.singleSourceRpm ? '†' : ''}`
                    : weapon.fireRateLabel}
                </div>
              </div>
            </div>

            {/* Conflict or Single-Source Notes */}
            {(weapon.singleSourceRpm || weapon.conflictNote) && (
              <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs text-[var(--text-soft)] space-y-1">
                {weapon.singleSourceRpm && (
                  <p>
                    <span className="font-mono font-bold text-amber-300">
                      † Single-source RPM (217G):
                    </span>{' '}
                    Fire rate for {weapon.name} comes from a single source
                    (217G).
                  </p>
                )}
                {weapon.conflictNote && (
                  <p>
                    <span className="font-bold text-amber-300">
                      Conflicting source note:
                    </span>{' '}
                    {weapon.conflictNote}
                  </p>
                )}
              </div>
            )}

            {/* Selected Weapon Across Lv0-Lv3 */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--text-soft)] uppercase text-[11px]">
                    <th className="py-2 pr-3">Armor Tier</th>
                    <th className="py-2 px-3 text-right">Reduction</th>
                    <th className="py-2 px-3 text-right">Dmg / Hit</th>
                    <th className="py-2 px-3 text-right">Shots</th>
                    <th className="py-2 px-3 text-right">TTK</th>
                    <th className="py-2 pl-3 text-right">DPS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60">
                  {allArmorRows.map(({ tier, metrics }) => (
                    <tr
                      key={tier.level}
                      className={
                        tier.level === armorLevel
                          ? 'bg-[var(--primary)]/10 font-semibold'
                          : ''
                      }
                    >
                      <td className="py-2 pr-3 text-[var(--text)]">
                        Lv{tier.level}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[var(--text-soft)]">
                        {hitZone === 'limbs' && !metrics.usedFallbackChest
                          ? '0%'
                          : `${Math.round(tier.reduction * 100)}%`}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[var(--accent)]">
                        {metrics.damagePerHitDisplay}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[var(--text)]">
                        {metrics.shotsToKill}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[var(--primary-light)]">
                        {metrics.ttkFormatted}
                      </td>
                      <td className="py-2 pl-3 text-right font-mono tabular-nums text-[var(--text)]">
                        {metrics.dps !== null
                          ? formatDamageValue(metrics.dps)
                          : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)] leading-relaxed">
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
            <span>{PUBG_BALLISTICS_META.hitZoneDisclaimer}</span>
          </div>
        </div>
      </div>

      {/* Full Verified Weapon Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Verified Weapon Matrix (Lv{armorLevel} ·{' '}
              {hitZone === 'chest'
                ? 'Chest Core'
                : hitZone === 'head'
                  ? 'Head (Model)'
                  : 'Limbs (Model)'}
              )
            </h3>
            <p className="text-xs text-[var(--text-soft)] mt-0.5">
              24 cross-verified weapons only. Excluded single-source/conflicting
              weapons and range falloff curves are omitted.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CLASS_FILTERS.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassFilter(cls)}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  classFilter === cls
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                    : 'bg-[var(--surface-raised)] text-[var(--text-soft)] border-[var(--border)] hover:text-white'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-soft)] uppercase text-[11px]">
                <th className="py-2.5 pr-3">Weapon</th>
                <th className="py-2.5 px-3">Class · Ammo</th>
                <th className="py-2.5 px-3 text-right">Base Dmg</th>
                <th className="py-2.5 px-3">Fire Rate</th>
                <th className="py-2.5 px-3 text-right">Dmg / Hit</th>
                <th className="py-2.5 px-3 text-right">Shots</th>
                <th className="py-2.5 px-3 text-right">TTK</th>
                <th className="py-2.5 pl-3 text-right">DPS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {filteredTableRows.map((m) => {
                const isSelected = m.weapon.id === weapon.id;
                return (
                  <tr
                    key={m.weapon.id}
                    onClick={() => setSelectedWeaponId(m.weapon.id)}
                    className={`cursor-pointer transition-colors hover:bg-[var(--surface-raised)]/70 ${
                      isSelected ? 'bg-[var(--primary)]/10' : ''
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text)]">
                      <div>{m.weapon.name}</div>
                      {m.usedFallbackChest && (
                        <div className="text-[11px] font-normal text-amber-300">
                          Chest Core fallback (1.0×) — {hitZone} multiplier not specified for {m.weapon.weaponClass}
                        </div>
                      )}
                      {m.weapon.conflictNote && (
                        <div className="text-[11px] font-normal text-amber-300">
                          {m.weapon.conflictNote}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-soft)] whitespace-nowrap">
                      {m.weapon.weaponClass} · {m.weapon.ammo}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-soft)]">
                      {m.weapon.pelletDamage && m.weapon.pelletCount
                        ? `${m.weapon.pelletDamage}×${m.weapon.pelletCount}`
                        : m.weapon.baseDamage}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-[var(--text-soft)] whitespace-nowrap">
                      {m.weapon.fireRateLabel}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-[var(--accent)]">
                      {m.damagePerHitDisplay}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text)]">
                      {m.shotsToKill}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[var(--primary-light)]">
                      {m.ttkFormatted}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[var(--text)]">
                      {m.dps !== null ? formatDamageValue(m.dps) : 'N/A'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Table Disclaimer */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold text-[var(--text)]">
            Patch &amp; Source Notice ({PUBG_BALLISTICS_META.patchLabel}):
          </span>{' '}
          {PUBG_BALLISTICS_META.officialTableDisclaimer} † denotes single-source
          RPM (217G).
        </p>
      </div>
    </div>
  );
}
