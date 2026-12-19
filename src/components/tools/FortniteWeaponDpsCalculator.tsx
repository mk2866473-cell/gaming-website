/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Crosshair, Info, RotateCcw, ShieldCheck, Swords } from 'lucide-react';

export interface WeaponStatsInput {
  name: string;
  damage: number;
  fireRate: number;
  magSize: number;
  reloadTime: number;
  headshotMult: number;
}

export interface TargetHpMetrics {
  hp: number;
  bodyShots: number | null;
  bodyTtkSec: number | null;
  headShots: number | null;
  headTtkSec: number | null;
}

export interface WeaponDpsResult {
  damageUsed: number;
  fireRateUsed: number;
  magSizeUsed: number;
  reloadTimeUsed: number;
  headshotMultUsed: number;
  headshotDamage: number;
  magEmptySec: number;
  dps: number;
  headshotDps: number;
  sustainedDpsWithReload: number;
  damagePerMag: number;
  targets: TargetHpMetrics[];
}

export const EXAMPLE_WEAPON_PRESETS: WeaponStatsInput[] = [
  {
    name: 'Example Assault Rifle',
    damage: 35,
    fireRate: 5.5,
    magSize: 30,
    reloadTime: 2.0,
    headshotMult: 1.5,
  },
  {
    name: 'Example Rapid SMG',
    damage: 19,
    fireRate: 10.0,
    magSize: 30,
    reloadTime: 1.9,
    headshotMult: 1.5,
  },
  {
    name: 'Example Pump Shotgun',
    damage: 105,
    fireRate: 0.8,
    magSize: 5,
    reloadTime: 4.2,
    headshotMult: 1.75,
  },
  {
    name: 'Example Marksman Rifle',
    damage: 55,
    fireRate: 2.6,
    magSize: 12,
    reloadTime: 2.4,
    headshotMult: 1.75,
  },
];

const DEFAULT_WEAPON_A: WeaponStatsInput = { ...EXAMPLE_WEAPON_PRESETS[0] };
const DEFAULT_WEAPON_B: WeaponStatsInput = { ...EXAMPLE_WEAPON_PRESETS[1] };

function sanitizeNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function calculateWeaponDps(input: WeaponStatsInput): WeaponDpsResult {
  const damageUsed = sanitizeNumber(input.damage, 0, 10000, 0);
  const fireRateUsed = sanitizeNumber(input.fireRate, 0.1, 100, 0.1);
  const magSizeUsed = Math.round(sanitizeNumber(input.magSize, 1, 1000, 1));
  const reloadTimeUsed = sanitizeNumber(input.reloadTime, 0, 60, 0);
  const headshotMultUsed = sanitizeNumber(input.headshotMult, 1, 10, 1);

  const headshotDamage = damageUsed * headshotMultUsed;
  const dps = damageUsed * fireRateUsed;
  const headshotDps = headshotDamage * fireRateUsed;
  const damagePerMag = damageUsed * magSizeUsed;
  const magEmptySec = Math.max(0, magSizeUsed - 1) / fireRateUsed;
  const magCycleSec = magEmptySec + reloadTimeUsed;
  const sustainedDpsWithReload = magCycleSec > 0 ? damagePerMag / magCycleSec : 0;

  const targets: TargetHpMetrics[] = [100, 150, 200, 250].map((hp) => {
    const bodyShots = damageUsed > 0 ? Math.ceil(hp / damageUsed) : null;
    const bodyTtkSec = bodyShots !== null ? (bodyShots - 1) / fireRateUsed : null;

    const headShots = headshotDamage > 0 ? Math.ceil(hp / headshotDamage) : null;
    const headTtkSec = headShots !== null ? (headShots - 1) / fireRateUsed : null;

    return {
      hp,
      bodyShots,
      bodyTtkSec,
      headShots,
      headTtkSec,
    };
  });

  return {
    damageUsed,
    fireRateUsed,
    magSizeUsed,
    reloadTimeUsed,
    headshotMultUsed,
    headshotDamage,
    magEmptySec,
    dps,
    headshotDps,
    sustainedDpsWithReload,
    damagePerMag,
    targets,
  };
}

function compareWinner(
  valA: number | null,
  valB: number | null,
  direction: 'higher' | 'lower'
): 'A' | 'B' | 'tie' {
  if (valA === null && valB === null) return 'tie';
  if (valA === null) return 'B';
  if (valB === null) return 'A';
  if (Math.abs(valA - valB) < 1e-6) return 'tie';
  if (direction === 'higher') return valA > valB ? 'A' : 'B';
  return valA < valB ? 'A' : 'B';
}

function formatNum(val: number, decimals = 1): string {
  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatTtk(sec: number | null): string {
  if (sec === null) return '—';
  return `${sec.toFixed(2)}s`;
}

export default function FortniteWeaponDpsCalculator() {
  const [weaponA, setWeaponA] = useState<WeaponStatsInput>(DEFAULT_WEAPON_A);
  const [weaponB, setWeaponB] = useState<WeaponStatsInput>(DEFAULT_WEAPON_B);

  const resultA = useMemo(() => calculateWeaponDps(weaponA), [weaponA]);
  const resultB = useMemo(() => calculateWeaponDps(weaponB), [weaponB]);

  const handleReset = () => {
    setWeaponA({ ...DEFAULT_WEAPON_A });
    setWeaponB({ ...DEFAULT_WEAPON_B });
  };

  const updateWeaponField = (
    side: 'A' | 'B',
    field: keyof WeaponStatsInput,
    value: string
  ) => {
    const setter = side === 'A' ? setWeaponA : setWeaponB;
    if (field === 'name') {
      setter((prev) => ({ ...prev, name: value }));
      return;
    }
    const parsed = parseFloat(value);
    const bounds: Record<Exclude<keyof WeaponStatsInput, 'name'>, [number, number, number]> = {
      damage: [0, 10000, 0],
      fireRate: [0.1, 100, 0.1],
      magSize: [1, 1000, 1],
      reloadTime: [0, 60, 0],
      headshotMult: [1, 10, 1],
    };
    const [min, max, fallback] = bounds[field];
    const clean =
      field === 'magSize'
        ? Math.round(sanitizeNumber(parsed, min, max, fallback))
        : sanitizeNumber(parsed, min, max, fallback);
    setter((prev) => ({ ...prev, [field]: clean }));
  };

  const coreComparisons = useMemo(
    () => [
      {
        id: 'dps',
        label: 'Raw DPS',
        winner: compareWinner(resultA.dps, resultB.dps, 'higher'),
        valA: formatNum(resultA.dps),
        formulaA: `${resultA.damageUsed} × ${resultA.fireRateUsed} = ${formatNum(resultA.dps)}`,
        valB: formatNum(resultB.dps),
        formulaB: `${resultB.damageUsed} × ${resultB.fireRateUsed} = ${formatNum(resultB.dps)}`,
        testIdA: 'fn-a-dps',
        testIdB: 'fn-b-dps',
      },
      {
        id: 'reload-dps',
        label: 'Burst DPS (incl. Reload)',
        winner: compareWinner(
          resultA.sustainedDpsWithReload,
          resultB.sustainedDpsWithReload,
          'higher'
        ),
        valA: formatNum(resultA.sustainedDpsWithReload),
        formulaA: `${formatNum(resultA.damagePerMag, 0)} ÷ (${resultA.magEmptySec.toFixed(2)}s + ${resultA.reloadTimeUsed}s) = ${formatNum(resultA.sustainedDpsWithReload)}`,
        valB: formatNum(resultB.sustainedDpsWithReload),
        formulaB: `${formatNum(resultB.damagePerMag, 0)} ÷ (${resultB.magEmptySec.toFixed(2)}s + ${resultB.reloadTimeUsed}s) = ${formatNum(resultB.sustainedDpsWithReload)}`,
        testIdA: 'fn-a-reload-dps',
        testIdB: 'fn-b-reload-dps',
      },
      {
        id: 'head-dps',
        label: 'Headshot DPS',
        winner: compareWinner(resultA.headshotDps, resultB.headshotDps, 'higher'),
        valA: formatNum(resultA.headshotDps),
        formulaA: `(${resultA.damageUsed} × ${resultA.headshotMultUsed}) × ${resultA.fireRateUsed} = ${formatNum(resultA.headshotDps)}`,
        valB: formatNum(resultB.headshotDps),
        formulaB: `(${resultB.damageUsed} × ${resultB.headshotMultUsed}) × ${resultB.fireRateUsed} = ${formatNum(resultB.headshotDps)}`,
        testIdA: 'fn-a-head-dps',
        testIdB: 'fn-b-head-dps',
      },
      {
        id: 'mag-dmg',
        label: 'Damage per Magazine',
        winner: compareWinner(resultA.damagePerMag, resultB.damagePerMag, 'higher'),
        valA: formatNum(resultA.damagePerMag, 0),
        formulaA: `${resultA.damageUsed} × ${resultA.magSizeUsed} = ${formatNum(resultA.damagePerMag, 0)}`,
        valB: formatNum(resultB.damagePerMag, 0),
        formulaB: `${resultB.damageUsed} × ${resultB.magSizeUsed} = ${formatNum(resultB.damagePerMag, 0)}`,
        testIdA: 'fn-a-mag-dmg',
        testIdB: 'fn-b-mag-dmg',
      },
    ],
    [resultA, resultB]
  );

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Fortnite Weapon DPS &amp; TTK Comparison
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Compare two custom weapon loadouts side by side on desktop or stacked on mobile across raw DPS, reload-adjusted DPS, magazine damage, and shots / time to eliminate 100, 150, 200, and 250 (Zero Build) effective HP.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 w-full sm:w-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Explicit Example Stats Disclaimer */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[var(--text-soft)]">Preset Note:</strong>{' '}
          Preset buttons load example values — weapon stats change each season, edit to match the current season.
        </span>
      </div>

      {/* Weapon A & Weapon B Input Editors (stack on mobile, 2 cols on lg) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(['A', 'B'] as const).map((side) => {
          const weapon = side === 'A' ? weaponA : weaponB;
          const setWeapon = side === 'A' ? setWeaponA : setWeaponB;
          const accentBorder =
            side === 'A' ? 'border-[var(--primary)]/50' : 'border-[var(--accent)]/50';
          const badgeClass =
            side === 'A'
              ? 'bg-[var(--primary)]/20 text-[var(--primary-light)] border-[var(--primary)]/40'
              : 'bg-[var(--accent)]/20 text-[var(--accent)] border-[var(--accent)]/40';

          return (
            <div
              key={side}
              className={`bg-[var(--bg)] border ${accentBorder} rounded-xl p-4 space-y-4 min-w-0`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${badgeClass}`}>
                    Weapon {side}
                  </span>
                  <Swords className="w-4 h-4 text-[var(--text-soft)]" />
                </div>
                <span className="text-[11px] text-[var(--muted)] font-mono">
                  Example preset or custom
                </span>
              </div>

              {/* Example Preset Selector */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-[var(--muted)] block">
                  Load example values (weapon stats change each season — edit below):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {EXAMPLE_WEAPON_PRESETS.map((preset) => (
                    <button
                      key={`${side}-${preset.name}`}
                      type="button"
                      onClick={() => setWeapon({ ...preset })}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                        weapon.name === preset.name && weapon.damage === preset.damage
                          ? 'bg-[var(--surface-raised)] border-[var(--primary)] text-[var(--text)] font-semibold'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1 sm:col-span-2 min-w-0">
                  <label
                    htmlFor={`fn-name-${side}`}
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Weapon Label
                  </label>
                  <input
                    id={`fn-name-${side}`}
                    type="text"
                    value={weapon.name}
                    onChange={(e) => updateWeaponField(side, 'name', e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1 min-w-0">
                  <label
                    htmlFor={`fn-dmg-${side}`}
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Damage per Shot
                  </label>
                  <input
                    id={`fn-dmg-${side}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={10000}
                    step={1}
                    value={weapon.damage}
                    onChange={(e) => updateWeaponField(side, 'damage', e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1 min-w-0">
                  <label
                    htmlFor={`fn-fr-${side}`}
                    className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
                  >
                    <span>Fire Rate (shots/s)</span>
                    <span className="text-[10px] font-mono text-[var(--muted)]">≥ 0.1</span>
                  </label>
                  <input
                    id={`fn-fr-${side}`}
                    type="number"
                    inputMode="decimal"
                    min={0.1}
                    max={100}
                    step={0.1}
                    value={weapon.fireRate}
                    onChange={(e) => updateWeaponField(side, 'fireRate', e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1 min-w-0">
                  <label
                    htmlFor={`fn-mag-${side}`}
                    className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
                  >
                    <span>Magazine Size</span>
                    <span className="text-[10px] font-mono text-[var(--muted)]">≥ 1</span>
                  </label>
                  <input
                    id={`fn-mag-${side}`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={1000}
                    step={1}
                    value={weapon.magSize}
                    onChange={(e) => updateWeaponField(side, 'magSize', e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1 min-w-0">
                  <label
                    htmlFor={`fn-rel-${side}`}
                    className="text-xs font-semibold text-[var(--text-soft)] block"
                  >
                    Reload Time (s)
                  </label>
                  <input
                    id={`fn-rel-${side}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={60}
                    step={0.1}
                    value={weapon.reloadTime}
                    onChange={(e) => updateWeaponField(side, 'reloadTime', e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2 min-w-0">
                  <label
                    htmlFor={`fn-hs-${side}`}
                    className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
                  >
                    <span>Headshot Multiplier</span>
                    <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                      Headshot = {formatNum(weapon.damage * weapon.headshotMult)} dmg
                    </span>
                  </label>
                  <input
                    id={`fn-hs-${side}`}
                    type="number"
                    inputMode="decimal"
                    min={1}
                    max={10}
                    step={0.05}
                    value={weapon.headshotMult}
                    onChange={(e) => updateWeaponField(side, 'headshotMult', e.target.value)}
                    className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Head-to-Head DPS & Magazine Comparison (Stacked Cards on Mobile, Table on Desktop) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Crosshair className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span>Head-to-Head DPS &amp; Magazine Output</span>
          </div>
          <span className="text-[11px] text-[var(--muted)]">
            Better value highlighted in emerald
          </span>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="space-y-3 md:hidden" data-testid="fn-mobile-dps-stack">
          {coreComparisons.map((row) => (
            <div
              key={`mob-${row.id}`}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 space-y-2.5"
            >
              <div className="text-xs font-bold text-[var(--text)]">{row.label}</div>

              <div className="space-y-2">
                <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--primary-light)] font-semibold truncate">
                      Weapon A ({weaponA.name || 'A'})
                    </span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        row.winner === 'A' ? 'text-emerald-400' : 'text-[var(--text)]'
                      }`}
                    >
                      {row.valA}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums break-words">
                    Formula: {row.formulaA}
                  </div>
                </div>

                <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--accent)] font-semibold truncate">
                      Weapon B ({weaponB.name || 'B'})
                    </span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        row.winner === 'B' ? 'text-emerald-400' : 'text-[var(--text)]'
                      }`}
                    >
                      {row.valB}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums break-words">
                    Formula: {row.formulaB}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Side-by-Side Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold">Metric</th>
                <th className="py-2 px-3 font-semibold text-[var(--primary-light)]">
                  Weapon A ({weaponA.name || 'A'})
                </th>
                <th className="py-2 pl-3 font-semibold text-[var(--accent)]">
                  Weapon B ({weaponB.name || 'B'})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {coreComparisons.map((row) => (
                <tr key={row.id}>
                  <td className="py-3 pr-3 font-medium text-[var(--text-soft)] align-top">
                    {row.label}
                  </td>
                  <td className="py-3 px-3 align-top">
                    <div
                      data-testid={row.testIdA}
                      className={`font-mono font-bold tabular-nums text-sm ${
                        row.winner === 'A' ? 'text-emerald-400' : 'text-[var(--text)]'
                      }`}
                    >
                      {row.valA}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums mt-0.5">
                      {row.formulaA}
                    </div>
                  </td>
                  <td className="py-3 pl-3 align-top">
                    <div
                      data-testid={row.testIdB}
                      className={`font-mono font-bold tabular-nums text-sm ${
                        row.winner === 'B' ? 'text-emerald-400' : 'text-[var(--text)]'
                      }`}
                    >
                      {row.valB}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums mt-0.5">
                      {row.formulaB}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shots & Time to Eliminate (100 / 150 / 200 / 250 EHP) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Shots &amp; Time to Eliminate (100 / 150 / 200 / 250 Zero Build HP)
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            TTK = (Shots − 1) ÷ Fire Rate
          </span>
        </div>

        {/* Mobile Stacked Elimination Cards */}
        <div className="space-y-3 md:hidden" data-testid="fn-mobile-ttk-stack">
          {resultA.targets.map((targetA, idx) => {
            const targetB = resultB.targets[idx];
            const bodyWinner = compareWinner(targetA.bodyTtkSec, targetB.bodyTtkSec, 'lower');
            const headWinner = compareWinner(targetA.headTtkSec, targetB.headTtkSec, 'lower');

            return (
              <div
                key={`mob-hp-${targetA.hp}`}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 space-y-2.5"
              >
                <div className="text-xs font-bold text-[var(--text)]">
                  Target: {targetA.hp} Effective HP
                </div>

                {[
                  {
                    side: 'A',
                    label: `Weapon A (${weaponA.name || 'A'})`,
                    res: resultA,
                    target: targetA,
                    isBodyWin: bodyWinner === 'A',
                    isHeadWin: headWinner === 'A',
                    titleColor: 'text-[var(--primary-light)]',
                  },
                  {
                    side: 'B',
                    label: `Weapon B (${weaponB.name || 'B'})`,
                    res: resultB,
                    target: targetB,
                    isBodyWin: bodyWinner === 'B',
                    isHeadWin: headWinner === 'B',
                    titleColor: 'text-[var(--accent)]',
                  },
                ].map((entry) => (
                  <div
                    key={entry.side}
                    className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-2.5 space-y-1.5 text-xs"
                  >
                    <div className={`font-semibold ${entry.titleColor}`}>{entry.label}</div>

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[var(--muted)]">Body:</span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            entry.isBodyWin ? 'text-emerald-400' : 'text-[var(--text)]'
                          }`}
                        >
                          {entry.target.bodyShots !== null
                            ? `${entry.target.bodyShots} shots · ${formatTtk(entry.target.bodyTtkSec)}`
                            : '—'}
                        </span>
                      </div>
                      {entry.target.bodyShots !== null && (
                        <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                          ceil({targetA.hp} ÷ {entry.res.damageUsed}) = {entry.target.bodyShots}; ({entry.target.bodyShots} − 1) ÷ {entry.res.fireRateUsed} = {formatTtk(entry.target.bodyTtkSec)}
                        </div>
                      )}
                    </div>

                    <div className="space-y-0.5 pt-1 border-t border-[var(--border)]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[var(--muted)]">Headshot:</span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            entry.isHeadWin ? 'text-emerald-400' : 'text-[var(--text)]'
                          }`}
                        >
                          {entry.target.headShots !== null
                            ? `${entry.target.headShots} shots · ${formatTtk(entry.target.headTtkSec)}`
                            : '—'}
                        </span>
                      </div>
                      {entry.target.headShots !== null && (
                        <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                          ceil({targetA.hp} ÷ {formatNum(entry.res.headshotDamage)}) = {entry.target.headShots}; ({entry.target.headShots} − 1) ÷ {entry.res.fireRateUsed} = {formatTtk(entry.target.headTtkSec)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* Desktop Elimination Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold whitespace-nowrap">Effective HP</th>
                <th className="py-2 px-3 font-semibold text-[var(--primary-light)]">
                  Weapon A (Body)
                </th>
                <th className="py-2 px-3 font-semibold text-[var(--accent)]">
                  Weapon B (Body)
                </th>
                <th className="py-2 px-3 font-semibold text-[var(--primary-light)]">
                  Weapon A (Head)
                </th>
                <th className="py-2 pl-3 font-semibold text-[var(--accent)]">
                  Weapon B (Head)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
              {resultA.targets.map((targetA, idx) => {
                const targetB = resultB.targets[idx];
                const bodyWinner = compareWinner(targetA.bodyTtkSec, targetB.bodyTtkSec, 'lower');
                const headWinner = compareWinner(targetA.headTtkSec, targetB.headTtkSec, 'lower');

                return (
                  <tr key={targetA.hp}>
                    <td className="py-3 pr-3 font-sans font-semibold text-[var(--text)] whitespace-nowrap align-top">
                      {targetA.hp} HP
                    </td>

                    <td className="py-3 px-3 align-top">
                      <div
                        className={
                          bodyWinner === 'A' ? 'text-emerald-400 font-bold' : 'text-[var(--text)]'
                        }
                      >
                        {targetA.bodyShots !== null
                          ? `${targetA.bodyShots} shots · ${formatTtk(targetA.bodyTtkSec)}`
                          : '—'}
                      </div>
                      {targetA.bodyShots !== null && (
                        <div className="text-[10px] text-[var(--muted)] mt-0.5">
                          ({targetA.bodyShots}−1) ÷ {resultA.fireRateUsed}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3 align-top">
                      <div
                        className={
                          bodyWinner === 'B' ? 'text-emerald-400 font-bold' : 'text-[var(--text)]'
                        }
                      >
                        {targetB.bodyShots !== null
                          ? `${targetB.bodyShots} shots · ${formatTtk(targetB.bodyTtkSec)}`
                          : '—'}
                      </div>
                      {targetB.bodyShots !== null && (
                        <div className="text-[10px] text-[var(--muted)] mt-0.5">
                          ({targetB.bodyShots}−1) ÷ {resultB.fireRateUsed}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3 align-top">
                      <div
                        className={
                          headWinner === 'A' ? 'text-emerald-400 font-bold' : 'text-[var(--text)]'
                        }
                      >
                        {targetA.headShots !== null
                          ? `${targetA.headShots} shots · ${formatTtk(targetA.headTtkSec)}`
                          : '—'}
                      </div>
                      {targetA.headShots !== null && (
                        <div className="text-[10px] text-[var(--muted)] mt-0.5">
                          ({targetA.headShots}−1) ÷ {resultA.fireRateUsed}
                        </div>
                      )}
                    </td>

                    <td className="py-3 pl-3 align-top">
                      <div
                        className={
                          headWinner === 'B' ? 'text-emerald-400 font-bold' : 'text-[var(--text)]'
                        }
                      >
                        {targetB.headShots !== null
                          ? `${targetB.headShots} shots · ${formatTtk(targetB.headTtkSec)}`
                          : '—'}
                      </div>
                      {targetB.headShots !== null && (
                        <div className="text-[10px] text-[var(--muted)] mt-0.5">
                          ({targetB.headShots}−1) ÷ {resultB.fireRateUsed}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Exact Formula Reference */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed min-w-0">
          <p>
            <strong className="text-[var(--text)]">Formulas Used:</strong>{' '}
            <span className="font-mono break-words">
              DPS = Damage × Fire Rate • Burst DPS incl. Reload = (Damage × Mag) ÷ ((Mag − 1) ÷ Fire Rate + Reload) • Damage/Mag = Damage × Mag
            </span>
          </p>
          <p className="text-[11px] font-mono text-[var(--muted)] break-words">
            Shots to Eliminate = ceil(Target HP ÷ Shot Damage) • TTK = (Shots − 1) ÷ Fire Rate
          </p>
        </div>
      </div>
    </div>
  );
}
