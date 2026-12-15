/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Heart, Info, RotateCcw, Shield, ShieldCheck, Sparkles, Swords } from 'lucide-react';

export interface ArmorSetPreset {
  id: string;
  label: string;
  shortName: string;
  armorPoints: number;
  toughness: number;
}

export const ARMOR_SET_PRESETS: ArmorSetPreset[] = [
  { id: 'none', label: 'No Armor (0 / 0)', shortName: 'No Armor', armorPoints: 0, toughness: 0 },
  { id: 'leather', label: 'Leather (7 / 0)', shortName: 'Leather', armorPoints: 7, toughness: 0 },
  { id: 'gold', label: 'Gold (11 / 0)', shortName: 'Gold', armorPoints: 11, toughness: 0 },
  { id: 'chainmail', label: 'Chainmail (12 / 0)', shortName: 'Chainmail', armorPoints: 12, toughness: 0 },
  { id: 'iron', label: 'Iron (15 / 0)', shortName: 'Iron', armorPoints: 15, toughness: 0 },
  { id: 'diamond', label: 'Diamond (20 / 8)', shortName: 'Diamond', armorPoints: 20, toughness: 8 },
  { id: 'netherite', label: 'Netherite (20 / 12)', shortName: 'Netherite', armorPoints: 20, toughness: 12 },
];

export interface MinecraftArmorInput {
  armorPoints: number;
  toughness: number;
  incomingDamage: number;
  protectionLevels: number;
}

export interface MinecraftArmorResult {
  armorPointsUsed: number;
  toughnessUsed: number;
  incomingDamageUsed: number;
  protectionLevelsUsed: number;
  effectiveDefensePoints: number;
  armorReduction: number;
  armorReductionPct: number;
  epf: number;
  enchantmentReduction: number;
  enchantmentReductionPct: number;
  combinedReductionPct: number;
  damageAfterArmor: number;
  finalDamage: number;
  finalDamageHearts: number;
  hitsToDieFrom20Hp: number | null;
}

function sanitizeNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function calculateMinecraftArmorReduction(
  input: MinecraftArmorInput
): MinecraftArmorResult {
  const armorPointsUsed = sanitizeNumber(input.armorPoints, 0, 30, 0);
  const toughnessUsed = sanitizeNumber(input.toughness, 0, 30, 0);
  const incomingDamageUsed = sanitizeNumber(input.incomingDamage, 0, 1000, 0);
  const protectionLevelsUsed = Math.round(sanitizeNumber(input.protectionLevels, 0, 16, 0));

  const minFloorPoints = armorPointsUsed / 5;
  const piercedPoints = armorPointsUsed - incomingDamageUsed / (2 + toughnessUsed / 4);
  const effectiveDefensePoints = Math.min(20, Math.max(minFloorPoints, piercedPoints));
  const armorReduction = effectiveDefensePoints / 25;

  const epf = Math.min(20, Math.max(0, protectionLevelsUsed));
  const enchantmentReduction = epf * 0.04;

  const damageAfterArmor = incomingDamageUsed * (1 - armorReduction);
  const finalDamage = damageAfterArmor * (1 - enchantmentReduction);
  const finalDamageHearts = finalDamage / 2;

  const combinedReductionPct =
    (1 - (1 - armorReduction) * (1 - enchantmentReduction)) * 100;

  const hitsToDieFrom20Hp =
    finalDamage > 0 ? Math.max(1, Math.ceil((20 - 1e-9) / finalDamage)) : null;

  return {
    armorPointsUsed,
    toughnessUsed,
    incomingDamageUsed,
    protectionLevelsUsed,
    effectiveDefensePoints,
    armorReduction,
    armorReductionPct: armorReduction * 100,
    epf,
    enchantmentReduction,
    enchantmentReductionPct: enchantmentReduction * 100,
    combinedReductionPct,
    damageAfterArmor,
    finalDamage,
    finalDamageHearts,
    hitsToDieFrom20Hp,
  };
}

export default function MinecraftArmorCalculator() {
  const [armorPoints, setArmorPoints] = useState<number>(20);
  const [toughness, setToughness] = useState<number>(8);
  const [incomingDamage, setIncomingDamage] = useState<number>(10);
  const [protectionLevels, setProtectionLevels] = useState<number>(0);

  const result = useMemo(
    () =>
      calculateMinecraftArmorReduction({
        armorPoints,
        toughness,
        incomingDamage,
        protectionLevels,
      }),
    [armorPoints, toughness, incomingDamage, protectionLevels]
  );

  const activePresetId =
    ARMOR_SET_PRESETS.find(
      (p) => p.armorPoints === armorPoints && p.toughness === toughness
    )?.id ?? null;

  const comparisonRows = useMemo(
    () =>
      ARMOR_SET_PRESETS.map((preset) => ({
        preset,
        isSelected: preset.id === activePresetId,
        calc: calculateMinecraftArmorReduction({
          armorPoints: preset.armorPoints,
          toughness: preset.toughness,
          incomingDamage,
          protectionLevels,
        }),
      })),
    [activePresetId, incomingDamage, protectionLevels]
  );

  const handleSelectPreset = (preset: ArmorSetPreset) => {
    setArmorPoints(preset.armorPoints);
    setToughness(preset.toughness);
  };

  const handleReset = () => {
    setArmorPoints(20);
    setToughness(8);
    setIncomingDamage(10);
    setProtectionLevels(0);
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Minecraft Java Armor &amp; Protection Damage Reduction
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Computes true Java Edition armor defense, armor toughness penetration resistance, Protection enchantment EPF, final damage in points/hearts, and hits to die from 20 HP.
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

      {/* Armor Presets */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span>Full Armor Set Presets (Armor Points / Toughness)</span>
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Or customize values below
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ARMOR_SET_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--primary-light)] font-semibold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Armor Points & Toughness */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Shield className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span>Armor Defense &amp; Toughness</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="mc-armor-pts"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Armor Points</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–30</span>
              </label>
              <input
                id="mc-armor-pts"
                type="number"
                inputMode="decimal"
                min={0}
                max={30}
                step={1}
                value={armorPoints}
                onChange={(e) => setArmorPoints(sanitizeNumber(parseFloat(e.target.value), 0, 30, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="mc-toughness"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Armor Toughness</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">0–30</span>
              </label>
              <input
                id="mc-toughness"
                type="number"
                inputMode="decimal"
                min={0}
                max={30}
                step={1}
                value={toughness}
                onChange={(e) => setToughness(sanitizeNumber(parseFloat(e.target.value), 0, 30, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Incoming Damage & Protection Levels */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Swords className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>Incoming Attack &amp; Protection Enchantment</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="mc-incoming-dmg"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Incoming Damage (HP)</span>
                <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                  {(result.incomingDamageUsed / 2).toFixed(1)} ♥
                </span>
              </label>
              <input
                id="mc-incoming-dmg"
                type="number"
                inputMode="decimal"
                min={0}
                max={1000}
                step={0.5}
                value={incomingDamage}
                onChange={(e) => setIncomingDamage(sanitizeNumber(parseFloat(e.target.value), 0, 1000, 0))}
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="mc-prot-levels"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
              >
                <span>Total Protection Levels</span>
                <span className="text-[11px] font-mono text-[var(--primary-light)] tabular-nums">
                  0–16 (EPF {result.epf})
                </span>
              </label>
              <input
                id="mc-prot-levels"
                type="number"
                inputMode="numeric"
                min={0}
                max={16}
                step={1}
                value={protectionLevels}
                onChange={(e) =>
                  setProtectionLevels(Math.round(sanitizeNumber(parseFloat(e.target.value), 0, 16, 0)))
                }
                className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Armor Reduction
          </span>
          <div
            data-testid="mc-armor-red"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]"
          >
            {result.armorReductionPct.toFixed(1)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Effective pts: {result.effectiveDefensePoints.toFixed(1)} / 25
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Enchantment Reduction
          </span>
          <div
            data-testid="mc-enchant-red"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]"
          >
            {result.enchantmentReductionPct.toFixed(1)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            EPF {result.epf} × 4%
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--accent)]/60 rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Final Damage Taken
          </span>
          <div
            data-testid="mc-final-dmg"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--accent)]"
          >
            {result.finalDamage.toFixed(2)}
          </div>
          <div
            data-testid="mc-final-hearts"
            className="text-[11px] font-mono tabular-nums text-[var(--text-soft)] inline-flex items-center gap-1"
          >
            <Heart className="w-3 h-3 text-rose-400" />
            <span>{result.finalDamageHearts.toFixed(2)} hearts</span>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--primary)]/60 rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Hits to Die (20 HP)
          </span>
          <div
            data-testid="mc-hits-to-die"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]"
          >
            {result.hitsToDieFrom20Hp !== null ? `${result.hitsToDieFrom20Hp}` : '∞'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.hitsToDieFrom20Hp !== null
              ? `${result.combinedReductionPct.toFixed(1)}% total reduction`
              : 'No damage taken'}
          </div>
        </div>
      </div>

      {/* Step-by-Step Breakdown */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
          <Sparkles className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
          <span>Step-by-Step Calculation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1">
            <div className="font-semibold text-[var(--text-soft)]">1. Armor Reduction</div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              min(20, max({result.armorPointsUsed} ÷ 5, {result.armorPointsUsed} − {result.incomingDamageUsed} ÷ (2 + {result.toughnessUsed} ÷ 4))) ÷ 25 = {result.armorReductionPct.toFixed(2)}%
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1">
            <div className="font-semibold text-[var(--text-soft)]">2. Protection EPF</div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              min(20, {result.protectionLevelsUsed}) = {result.epf} EPF → {result.epf} × 4% = {result.enchantmentReductionPct.toFixed(1)}%
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1">
            <div className="font-semibold text-[var(--text-soft)]">3. Final Damage &amp; Hits</div>
            <p className="font-mono text-[11px] text-[var(--muted)] break-words tabular-nums">
              {result.incomingDamageUsed} × (1 − {result.armorReduction.toFixed(4)}) × (1 − {result.enchantmentReduction.toFixed(2)}) = {result.finalDamage.toFixed(2)} HP ({result.finalDamageHearts.toFixed(2)} ♥)
            </p>
          </div>
        </div>
      </div>

      {/* Plain-English Toughness & Armor Penetration Explanation */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <div className="space-y-1 min-w-0">
          <p>
            <strong className="text-[var(--text)]">Why Big Hits Punch Through Armor More:</strong>{' '}
            In Minecraft Java 1.9+, armor does not block a flat percentage on every hit. The incoming damage subtracts{' '}
            <span className="font-mono text-[var(--text)]">Damage ÷ (2 + Toughness ÷ 4)</span> from your defense points before computing reduction, so heavy bursts like Creeper blasts or axe crits pierce further through un-toughened Iron/Gold armor.
          </p>
          <p className="text-[var(--muted)]">
            <strong className="text-[var(--text-soft)]">What Armor Toughness Does:</strong>{' '}
            Diamond (+8 toughness) and Netherite (+12 toughness) increase that divisor from 2 to 4 and 5, cutting down how much defense is stripped by large single hits.
          </p>
        </div>
      </div>

      {/* All Armor Sets Comparison (Stacked Cards on Mobile, Table on Desktop) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-sm font-bold text-[var(--text)]">
            All Armor Sets vs. {result.incomingDamageUsed} Incoming Damage (Protection {result.protectionLevelsUsed})
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Armor / Toughness comparison
          </span>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:hidden" data-testid="mc-mobile-set-table">
          {comparisonRows.map(({ preset, isSelected, calc }) => (
            <div
              key={`mob-${preset.id}`}
              className={`rounded-lg border p-3 space-y-1.5 text-xs ${
                isSelected
                  ? 'bg-[var(--primary)]/10 border-[var(--primary)]'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--text)]">{preset.shortName}</span>
                <span className="font-mono text-[11px] text-[var(--muted)]">
                  {preset.armorPoints} pts / {preset.toughness} tough
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 font-mono tabular-nums text-[11px]">
                <div>
                  <span className="text-[var(--muted)] block font-sans">Armor Red</span>
                  <span className="font-bold text-[var(--text)]">{calc.armorReductionPct.toFixed(1)}%</span>
                </div>
                <div>
                  <span className="text-[var(--muted)] block font-sans">Damage</span>
                  <span className="font-bold text-[var(--accent)]">
                    {calc.finalDamage.toFixed(2)} HP
                  </span>
                </div>
                <div>
                  <span className="text-[var(--muted)] block font-sans">Hits (20)</span>
                  <span className="font-bold text-[var(--primary-light)]">
                    {calc.hitsToDieFrom20Hp ?? '∞'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold">Armor Set</th>
                <th className="py-2 px-3 font-semibold">Points / Toughness</th>
                <th className="py-2 px-3 font-semibold">Armor Reduction</th>
                <th className="py-2 px-3 font-semibold">Final Damage</th>
                <th className="py-2 px-3 font-semibold">Hearts Lost</th>
                <th className="py-2 pl-3 font-semibold">Hits to Die (20 HP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
              {comparisonRows.map(({ preset, isSelected, calc }) => (
                <tr
                  key={preset.id}
                  data-testid={`mc-compare-${preset.id}`}
                  className={
                    isSelected
                      ? 'bg-[var(--primary)]/10 text-[var(--text)] font-semibold'
                      : 'text-[var(--text-soft)]'
                  }
                >
                  <td className="py-2.5 pr-3 font-sans font-semibold text-[var(--text)]">
                    {preset.shortName}
                  </td>
                  <td className="py-2.5 px-3">
                    {preset.armorPoints} / {preset.toughness}
                  </td>
                  <td className="py-2.5 px-3">{calc.armorReductionPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-[var(--accent)] font-bold">
                    {calc.finalDamage.toFixed(2)} HP
                  </td>
                  <td className="py-2.5 px-3">{calc.finalDamageHearts.toFixed(2)} ♥</td>
                  <td className="py-2.5 pl-3 text-[var(--primary-light)] font-bold">
                    {calc.hitsToDieFrom20Hp ?? '∞'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Exact Formula Reference */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed min-w-0">
          <p>
            <strong className="text-[var(--text)]">Minecraft Java Armor Formula:</strong>{' '}
            <span className="font-mono break-words">
              ArmorReduction = min(20, max(Armor ÷ 5, Armor − Damage ÷ (2 + Toughness ÷ 4))) ÷ 25
            </span>
          </p>
          <p className="text-[11px] font-mono text-[var(--muted)] break-words">
            EnchantReduction = min(20, ProtectionLevels) × 4% • FinalDamage = Incoming × (1 − ArmorReduction) × (1 − EnchantReduction)
          </p>
        </div>
      </div>
    </div>
  );
}
