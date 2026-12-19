/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Info,
  Package,
  RotateCcw,
  Users,
} from 'lucide-react';

export interface RanchPalOption {
  id: string;
  palName: string;
  itemProduced: string;
  lowPerHour: number;
  highPerHour: number;
  unitLabel: string;
  note: string;
  isApproximatePool?: boolean;
}

export const RANCH_PAL_EXAMPLES: RanchPalOption[] = [
  {
    id: 'chikipi',
    palName: 'Chikipi',
    itemProduced: 'Eggs',
    lowPerHour: 12,
    highPerHour: 30,
    unitLabel: 'Eggs',
    note: 'Core ingredient for Cake and Omelet.',
  },
  {
    id: 'mozzarina',
    palName: 'Mozzarina',
    itemProduced: 'Milk',
    lowPerHour: 10,
    highPerHour: 25,
    unitLabel: 'Milk',
    note: 'Used for Cake, Pizza, and Jam-filled Buns.',
  },
  {
    id: 'beegarde',
    palName: 'Beegarde',
    itemProduced: 'Honey',
    lowPerHour: 5,
    highPerHour: 14,
    unitLabel: 'Honey',
    note: 'Essential for Cake; Beegarde has many base suitabilities so assign directly to the Ranch.',
  },
  {
    id: 'woolipop',
    palName: 'Woolipop',
    itemProduced: 'Cotton Candy',
    lowPerHour: 10,
    highPerHour: 24,
    unitLabel: 'Cotton Candy',
    note: 'Non-perishing snack that restores small SAN.',
  },
  {
    id: 'caprity',
    palName: 'Caprity',
    itemProduced: 'Red Berries',
    lowPerHour: 12,
    highPerHour: 28,
    unitLabel: 'Red Berries',
    note: 'Zero-watering berry source for early base food.',
  },
  {
    id: 'lamball',
    palName: 'Lamball',
    itemProduced: 'Wool',
    lowPerHour: 14,
    highPerHour: 34,
    unitLabel: 'Wool',
    note: 'Steady Wool supply for Cloth and early armor.',
  },
  {
    id: 'mau',
    palName: 'Mau',
    itemProduced: 'Gold Coins',
    lowPerHour: 120,
    highPerHour: 350,
    unitLabel: 'Gold Coins',
    note: 'Drops coin piles (10+ per dig); Partner Skill upgrades drop size.',
  },
  {
    id: 'vixy',
    palName: 'Vixy',
    itemProduced: 'Arrows / Pal Spheres (Approx.)',
    lowPerHour: 8,
    highPerHour: 22,
    unitLabel: 'Items (Mixed)',
    note: 'Approximate mixed drop pool: Arrows, Pal Spheres, Gold Coins, and Bones (higher Partner Skill can dig Mega/Giga/Hyper Spheres).',
    isApproximatePool: true,
  },
  {
    id: 'sibelyx',
    palName: 'Sibelyx',
    itemProduced: 'High Quality Cloth',
    lowPerHour: 4,
    highPerHour: 11,
    unitLabel: 'High Quality Cloth',
    note: 'Produces High Quality Cloth directly without spending Wool at a loom.',
  },
  {
    id: 'cremis',
    palName: 'Cremis',
    itemProduced: 'Wool',
    lowPerHour: 12,
    highPerHour: 30,
    unitLabel: 'Wool',
    note: 'Early-game Neutral Pal producing Wool in the Ranch.',
  },
  {
    id: 'melpaca',
    palName: 'Melpaca',
    itemProduced: 'Wool',
    lowPerHour: 10,
    highPerHour: 25,
    unitLabel: 'Wool',
    note: 'Produces Wool in the Ranch while doubling as a mount.',
  },
  {
    id: 'direhowl',
    palName: 'Direhowl',
    itemProduced: 'Ruby / Sapphire (Rare)',
    lowPerHour: 1,
    highPerHour: 4,
    unitLabel: 'Gems',
    note: 'Occasional gem drops for vendor Gold Coin sales.',
  },
  {
    id: 'tocotoco',
    palName: 'Tocotoco',
    itemProduced: 'Gunpowder',
    lowPerHour: 6,
    highPerHour: 15,
    unitLabel: 'Gunpowder',
    note: 'Passive Gunpowder production for ammo crafting.',
  },
  {
    id: 'flopie',
    palName: 'Flopie',
    itemProduced: 'Low Grade Medical Supplies',
    lowPerHour: 5,
    highPerHour: 12,
    unitLabel: 'Medical Supplies',
    note: 'Produces basic medical items for Pal ailments.',
  },
  {
    id: 'bristla',
    palName: 'Bristla',
    itemProduced: 'Wheat Seeds',
    lowPerHour: 8,
    highPerHour: 20,
    unitLabel: 'Wheat Seeds',
    note: 'Helps seed early Flour/Cake Wheat Plantations.',
  },
  {
    id: 'gobfin',
    palName: 'Gobfin',
    itemProduced: 'Raw Pal Meat',
    lowPerHour: 6,
    highPerHour: 16,
    unitLabel: 'Meat',
    note: 'Drops meat in the Ranch when assigned.',
  },
  {
    id: 'hangyu',
    palName: 'Hangyu',
    itemProduced: 'Fiber',
    lowPerHour: 15,
    highPerHour: 35,
    unitLabel: 'Fiber',
    note: 'Produces Fiber passively without logging.',
  },
  {
    id: 'killamari',
    palName: 'Killamari',
    itemProduced: 'Venom Gland',
    lowPerHour: 4,
    highPerHour: 10,
    unitLabel: 'Venom Glands',
    note: 'Produces Venom Glands for Poison Arrows.',
  },
  {
    id: 'jolthog',
    palName: 'Jolthog',
    itemProduced: 'Electric Organ',
    lowPerHour: 4,
    highPerHour: 10,
    unitLabel: 'Electric Organs',
    note: 'Produces Electric Organs for power & Shock Arrows.',
  },
  {
    id: 'pengullet',
    palName: 'Pengullet',
    itemProduced: 'Ice Organ',
    lowPerHour: 4,
    highPerHour: 10,
    unitLabel: 'Ice Organs',
    note: 'Produces Ice Organs for coolers and armor.',
  },
  {
    id: 'fuack',
    palName: 'Fuack',
    itemProduced: 'Leather',
    lowPerHour: 5,
    highPerHour: 12,
    unitLabel: 'Leather',
    note: 'Produces Leather passively in the Ranch.',
  },
  {
    id: 'sparkit',
    palName: 'Sparkit',
    itemProduced: 'Electric Organ',
    lowPerHour: 4,
    highPerHour: 10,
    unitLabel: 'Electric Organs',
    note: 'Produces Electric Organs for base electrical stations.',
  },
  {
    id: 'ribbuny',
    palName: 'Ribbuny',
    itemProduced: 'High Quality Pal Oil',
    lowPerHour: 3,
    highPerHour: 8,
    unitLabel: 'HQ Pal Oil',
    note: 'Produces High Quality Pal Oil (also check Dumud for reliable HQ Pal Oil).',
  },
  {
    id: 'depresso',
    palName: 'Depresso',
    itemProduced: 'Venom Gland',
    lowPerHour: 4,
    highPerHour: 10,
    unitLabel: 'Venom Glands',
    note: 'Produces Venom Glands passively in the Ranch.',
  },
  {
    id: 'daedream',
    palName: 'Daedream',
    itemProduced: 'Small Pal Soul',
    lowPerHour: 2,
    highPerHour: 6,
    unitLabel: 'Small Souls',
    note: 'Rare Small Pal Soul drops.',
  },
  {
    id: 'nox',
    palName: 'Nox',
    itemProduced: 'Small Pal Soul',
    lowPerHour: 2,
    highPerHour: 6,
    unitLabel: 'Small Souls',
    note: 'Rare Small Pal Soul drops.',
  },
  {
    id: 'tanzee',
    palName: 'Tanzee',
    itemProduced: 'Mushroom',
    lowPerHour: 10,
    highPerHour: 25,
    unitLabel: 'Mushrooms',
    note: 'Produces Mushrooms for cooking recipes.',
  },
  {
    id: 'kitsun',
    palName: 'Kitsun',
    itemProduced: 'Flame Organ',
    lowPerHour: 4,
    highPerHour: 12,
    unitLabel: 'Flame Organs',
    note: 'Produces Flame Organs for smelting and Carbon Fiber.',
  },
  {
    id: 'kelpsea',
    palName: 'Kelpsea',
    itemProduced: 'Pal Fluids',
    lowPerHour: 6,
    highPerHour: 15,
    unitLabel: 'Pal Fluids',
    note: 'Steady Pal Fluids source for Cement crafting.',
  },
];

export interface RanchDropInput {
  palId: string;
  palCount: number; // 1..4 (Max 4 Pals per Ranch)
  hours: number; // 0..168
}

export interface RanchDropResult {
  valid: boolean;
  error?: string;
  palInfo: RanchPalOption;
  perHourMin: number;
  perHourMax: number;
  totalMin: number;
  totalMax: number;
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function calculateRanchDropRange(input: RanchDropInput): RanchDropResult {
  const { palId, palCount, hours } = input;
  const palInfo =
    RANCH_PAL_EXAMPLES.find((p) => p.id === palId) ?? RANCH_PAL_EXAMPLES[0];

  if (
    !Number.isFinite(palCount) ||
    !Number.isInteger(palCount) ||
    palCount < 1 ||
    palCount > 4
  ) {
    return {
      valid: false,
      error: 'Number of Pals per Ranch must be a whole number from 1 to 4 (max 4 Pals per Ranch).',
      palInfo,
      perHourMin: 0,
      perHourMax: 0,
      totalMin: 0,
      totalMax: 0,
    };
  }

  if (!Number.isFinite(hours) || hours < 0 || hours > 168) {
    return {
      valid: false,
      error: 'Hours must be between 0 and 168 (1 week).',
      palInfo,
      perHourMin: 0,
      perHourMax: 0,
      totalMin: 0,
      totalMax: 0,
    };
  }

  const perHourMin = Math.round(palInfo.lowPerHour * palCount);
  const perHourMax = Math.round(palInfo.highPerHour * palCount);
  const totalMin = Math.round(palInfo.lowPerHour * palCount * hours);
  const totalMax = Math.round(palInfo.highPerHour * palCount * hours);

  return {
    valid: true,
    palInfo,
    perHourMin,
    perHourMax,
    totalMin,
    totalMax,
  };
}

export default function PalworldRanchCalculator() {
  const [palId, setPalId] = useState<string>('mozzarina');
  const [palCountText, setPalCountText] = useState<string>('2');
  const [hoursText, setHoursText] = useState<string>('4');

  const palCount = parseNumStrict(palCountText);
  const hours = parseNumStrict(hoursText);

  const isPalCountValid =
    Number.isFinite(palCount) &&
    Number.isInteger(palCount) &&
    palCount >= 1 &&
    palCount <= 4;
  const isHoursValid =
    Number.isFinite(hours) && hours >= 0 && hours <= 168;

  const result = useMemo(
    () =>
      calculateRanchDropRange({
        palId,
        palCount,
        hours,
      }),
    [palId, palCount, hours]
  );

  const handleReset = () => {
    setPalId('mozzarina');
    setPalCountText('2');
    setHoursText('4');
  };

  return (
    <div className="space-y-6">
      {/* Honest Estimate Banner */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <span>
          <strong>Rough estimate (low–high range, max 4 Pals per Ranch):</strong> Ranch
          drop rates vary widely by Partner Skill level (condensation stars),
          Work Speed passives, feeding &amp; Hot Spring breaks, and Transport Pal
          speed. {RANCH_PAL_EXAMPLES.length} Ranch Pals are cataloged below as
          approximate output ranges.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-400" />
                Ranch Setup Inputs (Max 4 Pals)
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Pick a Ranch Pal ({RANCH_PAL_EXAMPLES.length} cataloged), worker count (1–4), and duration.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-amber-400/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Pal Selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="pal-ranch-select"
              className="block text-sm font-medium text-[var(--text-soft)]"
            >
              Ranch Pal ({RANCH_PAL_EXAMPLES.length} Cataloged Estimates)
            </label>
            <select
              id="pal-ranch-select"
              value={palId}
              onChange={(e) => setPalId(e.target.value)}
              className="field w-full min-h-[44px] text-sm"
            >
              {RANCH_PAL_EXAMPLES.map((pal) => (
                <option key={pal.id} value={pal.id}>
                  {pal.palName} &rarr; {pal.itemProduced}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[var(--muted)] leading-snug">
              {result.palInfo.note}
            </p>
          </div>

          {/* Number of Pals on Ranch */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="pal-ranch-count"
                className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5 text-amber-400" />
                Pals Assigned per Ranch (1–4 Max)
              </label>
              <input
                id="pal-ranch-count"
                type="number"
                inputMode="numeric"
                min={1}
                max={4}
                step={1}
                value={palCountText}
                onChange={(e) => setPalCountText(e.target.value)}
                aria-invalid={!isPalCountValid}
                className={`field w-20 min-h-[40px] text-center font-mono text-sm tabular-nums ${
                  !isPalCountValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                }`}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((countPreset) => (
                <button
                  key={countPreset}
                  type="button"
                  onClick={() => setPalCountText(String(countPreset))}
                  className={`rounded-lg border py-1.5 text-xs font-mono font-semibold min-h-[40px] transition-all ${
                    isPalCountValid && palCount === countPreset
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/40'
                  }`}
                >
                  {countPreset} {countPreset === 1 ? 'Pal' : 'Pals'}
                </button>
              ))}
            </div>
            {!isPalCountValid && (
              <p className="text-[11px] text-rose-400">
                Each Ranch holds 1 to 4 Pals max. Build additional Ranches for more workers.
              </p>
            )}
          </div>

          {/* Farming Hours */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="pal-ranch-hours"
                className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                Farming Hours (0–168)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="pal-ranch-hours"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={168}
                  step="any"
                  value={hoursText}
                  onChange={(e) => setHoursText(e.target.value)}
                  aria-invalid={!isHoursValid}
                  className={`field w-20 min-h-[40px] text-center font-mono text-sm tabular-nums ${
                    !isHoursValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                  }`}
                />
                <span className="text-[11px] font-mono text-[var(--muted)]">
                  hrs
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[1, 4, 8, 24].map((hrPreset) => (
                <button
                  key={hrPreset}
                  type="button"
                  onClick={() => setHoursText(String(hrPreset))}
                  className={`rounded-lg border py-1.5 text-xs font-mono font-semibold min-h-[40px] transition-all ${
                    isHoursValid && hours === hrPreset
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-sky-400/40'
                  }`}
                >
                  {hrPreset}h
                </button>
              ))}
            </div>
            {!isHoursValid && (
              <p className="text-[11px] text-rose-400">
                Enter between 0 and 168 hours.
              </p>
            )}
          </div>
        </section>

        {/* Right: Outputs & Ranch Pairings Reference */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)]">
              Estimated Ranch Production Range (Estimate)
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Rough estimate affected by Partner Skill level, Work Speed
              passives, and base downtime.
            </p>
          </div>

          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              {/* Item Produced Banner */}
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] text-amber-200/80">
                    Item Produced ({result.palInfo.palName})
                  </div>
                  <div
                    data-testid="pal-ranch-item"
                    className="text-xl font-bold text-amber-100 mt-0.5"
                  >
                    {result.palInfo.itemProduced}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-amber-200 border border-amber-400/30 bg-[var(--bg)] px-2.5 py-1 rounded-lg">
                  {palCount} {palCount === 1 ? 'Pal' : 'Pals'} &times; {hours}{' '}
                  hr{hours === 1 ? '' : 's'}
                </span>
              </div>

              {/* Low-High Estimated Yield Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-1">
                  <div className="text-xs font-medium text-[var(--text-soft)]">
                    Estimated Items / Hour (Rough Range)
                  </div>
                  <div
                    data-testid="pal-ranch-hourly"
                    className="text-2xl sm:text-3xl font-bold font-mono text-amber-300 tabular-nums"
                  >
                    {result.perHourMin.toLocaleString()}&ndash;
                    {result.perHourMax.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">
                    {result.palInfo.unitLabel}/hr rough estimate (depends on
                    Partner Skill &amp; Work Speed)
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-1">
                  <div className="text-xs font-medium text-emerald-100">
                    Estimated Total Over {hours} Hr{hours === 1 ? '' : 's'} (Rough Range)
                  </div>
                  <div
                    data-testid="pal-ranch-total"
                    className="text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums"
                  >
                    {result.totalMin === 0 && result.totalMax === 0
                      ? '0'
                      : `${result.totalMin.toLocaleString()}–${result.totalMax.toLocaleString()}`}
                  </div>
                  <div className="text-[11px] text-emerald-100/80">
                    {result.palInfo.unitLabel} rough total (low = 0-star base,
                    high = condensed + Work Speed)
                  </div>
                </div>
              </div>

              {/* Ranch Pairings Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Ranch Pal Catalog ({RANCH_PAL_EXAMPLES.length} Pals — Estimated Outputs)
                  </h3>
                  <span className="text-[11px] text-[var(--muted)]">
                    Single-Pal rough hourly range (click row to select)
                  </span>
                </div>

                <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border)] text-[11px] text-[var(--muted)]">
                        <th className="py-2 pr-3 font-medium">Pal</th>
                        <th className="py-2 px-3 font-medium">Item Produced</th>
                        <th className="py-2 pl-3 font-medium text-right">
                          Rough / Hr (1 Pal)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/60">
                      {RANCH_PAL_EXAMPLES.map((pal) => {
                        const active = pal.id === palId;
                        return (
                          <tr
                            key={pal.id}
                            onClick={() => setPalId(pal.id)}
                            className={`cursor-pointer transition-colors ${
                              active
                                ? 'bg-amber-500/15 text-amber-100'
                                : 'hover:bg-[var(--surface-raised)]/50 text-[var(--text-soft)]'
                            }`}
                          >
                            <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">
                              {pal.palName}
                            </td>
                            <td className="py-2.5 px-3">{pal.itemProduced}</td>
                            <td className="py-2.5 pl-3 text-right font-mono tabular-nums whitespace-nowrap">
                              ~{pal.lowPerHour}&ndash;{pal.highPerHour}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
