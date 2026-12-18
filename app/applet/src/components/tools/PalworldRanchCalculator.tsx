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
  { id: 'chikipi', palName: 'Chikipi', itemProduced: 'Eggs', lowPerHour: 12, highPerHour: 30, unitLabel: 'Eggs', note: 'Core ingredient for Cake and Omelet.' },
  { id: 'mozzarina', palName: 'Mozzarina', itemProduced: 'Milk', lowPerHour: 10, highPerHour: 25, unitLabel: 'Milk', note: 'Used for Cake, Pizza, and Jam-filled Buns.' },
  { id: 'beegarde', palName: 'Beegarde', itemProduced: 'Honey', lowPerHour: 5, highPerHour: 14, unitLabel: 'Honey', note: 'Essential for Cake.' },
  { id: 'woolipop', palName: 'Woolipop', itemProduced: 'Cotton Candy', lowPerHour: 10, highPerHour: 24, unitLabel: 'Cotton Candy', note: 'Non-perishing snack restoring small SAN.' },
  { id: 'caprity', palName: 'Caprity', itemProduced: 'Red Berries', lowPerHour: 12, highPerHour: 28, unitLabel: 'Red Berries', note: 'Zero-watering berry source.' },
  { id: 'lamball', palName: 'Lamball', itemProduced: 'Wool', lowPerHour: 14, highPerHour: 34, unitLabel: 'Wool', note: 'Steady wool supply for cloth.' },
  { id: 'mau', palName: 'Mau', itemProduced: 'Gold Coins', lowPerHour: 120, highPerHour: 350, unitLabel: 'Gold Coins', note: 'Drops coin piles.' },
  { id: 'vixy', palName: 'Vixy', itemProduced: 'Arrows / Pal Spheres (Approx)', lowPerHour: 8, highPerHour: 22, unitLabel: 'Mixed Items', note: 'Mixed drop pool: Arrows, Spheres, Coins.', isApproximatePool: true },
  { id: 'sibelyx', palName: 'Sibelyx', itemProduced: 'High Quality Cloth', lowPerHour: 4, highPerHour: 11, unitLabel: 'HQ Cloth', note: 'Produces High Quality Cloth directly.' },
  { id: 'cremis', palName: 'Cremis', itemProduced: 'Wool', lowPerHour: 12, highPerHour: 30, unitLabel: 'Wool', note: 'Produces wool.' },
  { id: 'melpaca', palName: 'Melpaca', itemProduced: 'Wool', lowPerHour: 10, highPerHour: 25, unitLabel: 'Wool', note: 'Produces wool.' },
  { id: 'direhowl', palName: 'Direhowl', itemProduced: 'Ruby / Sapphire (Rare)', lowPerHour: 1, highPerHour: 4, unitLabel: 'Gems', note: 'Rare gem drops.' },
  { id: 'tocotoco', palName: 'Tocotoco', itemProduced: 'Gunpowder', lowPerHour: 6, highPerHour: 15, unitLabel: 'Gunpowder', note: 'Produces gunpowder.' },
  { id: 'flopie', palName: 'Flopie', itemProduced: 'Low Quality Medical Supplies', lowPerHour: 5, highPerHour: 12, unitLabel: 'Medical Supplies', note: 'Produces medical supplies.' },
  { id: 'bristla', palName: 'Bristla', itemProduced: 'Wheat Seeds', lowPerHour: 8, highPerHour: 20, unitLabel: 'Wheat Seeds', note: 'Produces wheat seeds.' },
  { id: 'gobfin', palName: 'Gobfin', itemProduced: 'Raw Palworld Meat', lowPerHour: 6, highPerHour: 16, unitLabel: 'Meat', note: 'Produces raw meat.' },
  { id: 'hangyu', palName: 'Hangyu', itemProduced: 'Fiber', lowPerHour: 15, highPerHour: 35, unitLabel: 'Fiber', note: 'Produces fiber.' },
  { id: 'killamari', palName: 'Killamari', itemProduced: 'Venom Gland', lowPerHour: 4, highPerHour: 10, unitLabel: 'Venom Gland', note: 'Produces venom glands.' },
  { id: 'jolthog', palName: 'Jolthog', itemProduced: 'Lightning Organ', lowPerHour: 4, highPerHour: 10, unitLabel: 'Lightning Organ', note: 'Produces lightning organs.' },
  { id: 'pengullet', palName: 'Pengullet', itemProduced: 'Ice Organ', lowPerHour: 4, highPerHour: 10, unitLabel: 'Ice Organ', note: 'Produces ice organs.' },
  { id: 'fuack', palName: 'Fuack', itemProduced: 'Leather', lowPerHour: 5, highPerHour: 12, unitLabel: 'Leather', note: 'Produces leather.' },
  { id: 'sparkit', palName: 'Sparkit', itemProduced: 'Lightning Organ', lowPerHour: 4, highPerHour: 10, unitLabel: 'Lightning Organ', note: 'Produces lightning organs.' },
  { id: 'ribbuny', palName: 'Ribbuny', itemProduced: 'Quality Pal Oil', lowPerHour: 3, highPerHour: 8, unitLabel: 'Pal Oil', note: 'Produces quality pal oil.' },
  { id: 'depresso', name: 'Depresso', itemProduced: 'Venom Gland', lowPerHour: 4, highPerHour: 10, unitLabel: 'Venom Gland', note: 'Produces venom glands.' },
  { id: 'daedream', name: 'Daedream', itemProduced: 'Small Pal Soul', lowPerHour: 2, highPerHour: 6, unitLabel: 'Small Soul', note: 'Rare soul drop.' },
  { id: 'nox', name: 'Nox', itemProduced: 'Small Pal Soul', lowPerHour: 2, highPerHour: 6, unitLabel: 'Small Soul', note: 'Rare soul drop.' },
  { id: 'tanzee', name: 'Tanzee', itemProduced: 'Mushroom', lowPerHour: 10, highPerHour: 25, unitLabel: 'Mushrooms', note: 'Produces mushrooms.' },
  { id: 'kitsun', name: 'Kitsun', itemProduced: 'Flame Organ', lowPerHour: 4, highPerHour: 12, unitLabel: 'Flame Organ', note: 'Produces flame organs.' },
  { id: 'kelpsea', name: 'Kelpsea', itemProduced: 'Pal Fluids', lowPerHour: 6, highPerHour: 15, unitLabel: 'Pal Fluids', note: 'Produces pal fluids.' }
];

export interface RanchDropInput {
  palId: string;
  palCount: number; // 1..4 (Max 4 per ranch)
  hours: number;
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
      error: 'Number of Pals on ranch must be a whole number from 1 to 4 (Max 4 Pals per ranch).',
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
          <strong>Rough estimate (low–high range, max 4 Pals per ranch):</strong> Ranch drop rates
          vary by Partner Skill level, Work Speed passives, feeding &amp; Hot Spring breaks. Over ~29 ranch Pals are cataloged below.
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
                Pick a Ranch Pal from the ~29 catalog, worker count (1-4), and duration.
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

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-soft)] mb-1">
                Select Ranch Pal (~29 Catalog)
              </label>
              <select
                value={palId}
                onChange={(e) => setPalId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-[var(--text)]"
              >
                {RANCH_PAL_EXAMPLES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.palName} — Produces {p.itemProduced}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-soft)] mb-1">
                Pals Assigned in Ranch (Max 4)
              </label>
              <input
                type="number"
                min="1"
                max="4"
                value={palCountText}
                onChange={(e) => setPalCountText(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-[var(--text)] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-soft)] mb-1">
                Duration (Hours)
              </label>
              <input
                type="number"
                min="0"
                max="168"
                value={hoursText}
                onChange={(e) => setHoursText(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-[var(--text)] font-mono"
              />
            </div>
          </div>
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-400" />
            Estimated Ranch Production Output
          </h2>

          {!result.valid ? (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
                <div className="text-xs uppercase tracking-wider text-amber-300 font-semibold">Total Estimated Output ({hours} Hours, {palCount} Pals)</div>
                <div className="text-4xl font-black text-amber-400 font-mono my-2">
                  {result.totalMin.toLocaleString()} – {result.totalMax.toLocaleString()} <span className="text-sm font-normal text-zinc-400">{result.palInfo.unitLabel}</span>
                </div>
                <div className="text-xs text-zinc-400">
                  Rate: ~{result.perHourMin} to {result.perHourMax} {result.palInfo.unitLabel} per hour
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 space-y-1.5">
                <div className="font-bold text-amber-400">Ranch Note:</div>
                <p className="text-zinc-400 leading-relaxed">{result.palInfo.note}</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
