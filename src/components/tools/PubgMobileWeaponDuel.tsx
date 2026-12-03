/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Info,
  Swords,
  Trophy,
} from 'lucide-react';
import {
  PUBG_ARMOR_TIERS,
  PUBG_BALLISTICS_META,
  PUBG_VERIFIED_WEAPONS,
  PubgArmorLevel,
  PubgHitZone,
  compareWeaponsDuel,
  formatDamageValue,
  getWeaponById,
} from '../../data/pubgMobileBallisticsData';

export default function PubgMobileWeaponDuel() {
  const [leftWeaponId, setLeftWeaponId] = useState<string>('beryl-m762');
  const [rightWeaponId, setRightWeaponId] = useState<string>('m416');
  const [armorLevel, setArmorLevel] = useState<PubgArmorLevel>(2);
  const [hitZone, setHitZone] = useState<PubgHitZone>('chest');

  const leftWeapon = useMemo(() => getWeaponById(leftWeaponId), [leftWeaponId]);
  const rightWeapon = useMemo(
    () => getWeaponById(rightWeaponId),
    [rightWeaponId]
  );

  const duel = useMemo(
    () =>
      compareWeaponsDuel({
        leftWeapon,
        rightWeapon,
        armorLevel,
        hitZone,
      }),
    [leftWeapon, rightWeapon, armorLevel, hitZone]
  );

  const allArmorComparisons = useMemo(
    () =>
      PUBG_ARMOR_TIERS.map((tier) =>
        compareWeaponsDuel({
          leftWeapon,
          rightWeapon,
          armorLevel: tier.level,
          hitZone,
        })
      ),
    [leftWeapon, rightWeapon, hitZone]
  );

  const handleSwap = () => {
    setLeftWeaponId(rightWeaponId);
    setRightWeaponId(leftWeaponId);
  };

  const applyDuelPreset = (leftId: string, rightId: string, lv: PubgArmorLevel) => {
    setLeftWeaponId(leftId);
    setRightWeaponId(rightId);
    setArmorLevel(lv);
    setHitZone('chest');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Swords className="w-4 h-4" />
            <span>
              Patch {PUBG_BALLISTICS_META.patchLabel} · Verified Chest Core · 100
              HP No Healing
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Head-to-Head Weapon TTK &amp; DPS Duel
          </h2>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>Swap Weapons</span>
        </button>
      </div>

      {/* Presets & Shared Armor/Zone Controls */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { l: 'beryl-m762', r: 'm416', lv: 2 as const, label: 'Beryl vs M416 (Lv2)' },
              { l: 'groza', r: 'akm', lv: 2 as const, label: 'Groza vs AKM (Lv2)' },
              { l: 'vector', r: 'micro-uzi', lv: 2 as const, label: 'Vector vs Micro UZI (Lv2)' },
              { l: 'slr', r: 'sks', lv: 3 as const, label: 'SLR vs SKS (Lv3)' },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyDuelPreset(p.l, p.r, p.lv)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  leftWeaponId === p.l &&
                  rightWeaponId === p.r &&
                  armorLevel === p.lv
                    ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-white'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center p-1 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl">
              {PUBG_ARMOR_TIERS.map((tier) => (
                <button
                  key={tier.level}
                  type="button"
                  onClick={() => setArmorLevel(tier.level)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    armorLevel === tier.level
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  Lv{tier.level}
                </button>
              ))}
            </div>

            <div className="flex items-center p-1 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl">
              {[
                { id: 'chest' as const, label: 'Chest' },
                { id: 'head' as const, label: 'Head*' },
                { id: 'limbs' as const, label: 'Limbs*' },
              ].map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setHitZone(z.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    hitZone === z.id
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Weapon Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="duel-weapon-a"
              className="block text-xs font-bold text-[var(--text-soft)]"
            >
              Weapon A
            </label>
            <select
              id="duel-weapon-a"
              value={leftWeaponId}
              onChange={(e) => setLeftWeaponId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
            >
              {PUBG_VERIFIED_WEAPONS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.weaponClass} · {w.ammo}) —{' '}
                  {w.pelletDamage && w.pelletCount
                    ? `${w.pelletDamage}×${w.pelletCount}`
                    : w.baseDamage}{' '}
                  dmg · {w.fireRateLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="duel-weapon-b"
              className="block text-xs font-bold text-[var(--text-soft)]"
            >
              Weapon B
            </label>
            <select
              id="duel-weapon-b"
              value={rightWeaponId}
              onChange={(e) => setRightWeaponId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
            >
              {PUBG_VERIFIED_WEAPONS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.weaponClass} · {w.ammo}) —{' '}
                  {w.pelletDamage && w.pelletCount
                    ? `${w.pelletDamage}×${w.pelletCount}`
                    : w.baseDamage}{' '}
                  dmg · {w.fireRateLabel}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Winner Banner */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Trophy className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-mono text-[var(--text-soft)]">
              Lv{armorLevel} {hitZone === 'head' ? 'Helmet' : 'Vest'} ·{' '}
              {hitZone === 'chest'
                ? 'Chest Core'
                : hitZone === 'head'
                  ? 'Head (217G Model)'
                  : 'Limbs (217G Model)'}
            </div>
            <div className="text-base sm:text-lg font-extrabold text-[var(--text)] mt-0.5">
              {duel.winner === 'left'
                ? `${duel.left.weapon.name} wins by ${duel.ttkMarginFormatted}`
                : duel.winner === 'right'
                  ? `${duel.right.weapon.name} wins by ${duel.ttkMarginFormatted}`
                  : duel.winner === 'tie'
                    ? `Exact TTK Tie (${duel.left.ttkFormatted})`
                    : 'TTK Margin N/A — at least one selected weapon lacks a fixed fire interval'}
            </div>
          </div>
        </div>

        <div className="text-xs font-mono tabular-nums text-[var(--text-soft)]">
          {duel.left.ttkFormatted} vs {duel.right.ttkFormatted}
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {[
          { side: 'A', metrics: duel.left, isWinner: duel.winner === 'left' },
          { side: 'B', metrics: duel.right, isWinner: duel.winner === 'right' },
        ].map(({ side, metrics, isWinner }) => (
          <div
            key={`${side}-${metrics.weapon.id}`}
            className={`bg-[var(--bg)] border rounded-xl p-4 sm:p-5 space-y-4 ${
              isWinner
                ? 'border-[var(--primary)]'
                : 'border-[var(--border)]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-mono text-[var(--text-soft)]">
                  Weapon {side} · {metrics.weapon.weaponClass} ·{' '}
                  {metrics.weapon.ammo}
                </div>
                <h3 className="text-lg font-bold text-[var(--text)] mt-0.5">
                  {metrics.weapon.name}
                </h3>
              </div>
              {isWinner && (
                <span className="text-xs font-mono font-bold text-[var(--accent)] whitespace-nowrap">
                  Faster TTK
                </span>
              )}
            </div>

            {metrics.usedFallbackChest && (
              <p className="text-xs text-amber-200">
                Using Chest Core (1.0×) — 217G {hitZone} multiplier not
                specified for {metrics.weapon.weaponClass}.
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-[11px] text-[var(--text-soft)]">
                  Damage / Hit
                </div>
                <div className="text-xl font-extrabold font-mono tabular-nums text-[var(--accent)] mt-0.5">
                  {metrics.damagePerHitDisplay}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-[11px] text-[var(--text-soft)]">
                  Shots to Kill
                </div>
                <div className="text-xl font-extrabold font-mono tabular-nums text-[var(--text)] mt-0.5">
                  {metrics.shotsToKill}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-[11px] text-[var(--text-soft)]">TTK</div>
                <div className="text-xl font-extrabold font-mono tabular-nums text-[var(--primary-light)] mt-0.5">
                  {metrics.ttkFormatted}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-[11px] text-[var(--text-soft)]">DPS</div>
                <div className="text-xl font-extrabold font-mono tabular-nums text-[var(--text)] mt-0.5">
                  {metrics.dps !== null ? formatDamageValue(metrics.dps) : 'N/A'}
                </div>
              </div>
            </div>

            <div className="text-xs text-[var(--text-soft)] space-y-1 font-mono">
              <div>Fire Rate: {metrics.weapon.fireRateLabel}</div>
              {metrics.weapon.singleSourceRpm && (
                <div className="text-amber-300">
                  † RPM from single source (217G)
                </div>
              )}
              {metrics.weapon.conflictNote && (
                <div className="text-amber-300">
                  {metrics.weapon.conflictNote}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Across All Armor Levels Summary */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">
          TTK Winner Across Armor Tiers ({leftWeapon.name} vs {rightWeapon.name})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-soft)] uppercase text-[11px]">
                <th className="py-2 pr-3">Armor</th>
                <th className="py-2 px-3 text-right">{leftWeapon.name} TTK</th>
                <th className="py-2 px-3 text-right">{rightWeapon.name} TTK</th>
                <th className="py-2 pl-3 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {allArmorComparisons.map((row) => (
                <tr
                  key={row.armorLevel}
                  className={
                    row.armorLevel === armorLevel
                      ? 'bg-[var(--primary)]/10 font-semibold'
                      : ''
                  }
                >
                  <td className="py-2 pr-3 text-[var(--text)]">
                    Lv{row.armorLevel}
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-[var(--primary-light)]">
                    {row.left.ttkFormatted} ({row.left.shotsToKill} shots)
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-[var(--primary-light)]">
                    {row.right.ttkFormatted} ({row.right.shotsToKill} shots)
                  </td>
                  <td className="py-2 pl-3 text-right font-mono text-xs text-[var(--accent)]">
                    {row.winner === 'left'
                      ? `${row.left.weapon.name} (-${row.ttkMarginFormatted})`
                      : row.winner === 'right'
                        ? `${row.right.weapon.name} (-${row.ttkMarginFormatted})`
                        : row.winner === 'tie'
                          ? 'Tie'
                          : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disclosures */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <span>* {PUBG_BALLISTICS_META.hitZoneDisclaimer}</span>
        </div>
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Patch {PUBG_BALLISTICS_META.patchLabel}:{' '}
            {PUBG_BALLISTICS_META.officialTableDisclaimer}
          </span>
        </div>
      </div>
    </div>
  );
}
