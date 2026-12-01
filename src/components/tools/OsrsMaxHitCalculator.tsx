/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import {
  OSRS_MELEE_POTIONS,
  OSRS_MELEE_PRAYERS,
  OSRS_MELEE_STANCES,
  OsrsMeleePotionId,
  OsrsMeleePrayerId,
  OsrsMeleeStanceId,
  calculateOsrsMeleeMaxHit
} from '../../data/osrsCombatData';
import { OSRS_MAX_LEVEL, OSRS_MIN_LEVEL } from '../../data/osrsXpData';

export default function OsrsMaxHitCalculator() {
  const [strengthLevelRaw, setStrengthLevelRaw] = useState<string>('99');
  const [potion, setPotion] = useState<OsrsMeleePotionId>('super_strength');
  const [prayer, setPrayer] = useState<OsrsMeleePrayerId>('piety');
  const [stance, setStance] = useState<OsrsMeleeStanceId>('aggressive');
  const [strengthBonusRaw, setStrengthBonusRaw] = useState<string>('128');
  const [specialMultiplierRaw, setSpecialMultiplierRaw] = useState<string>('');

  const parsedStrength =
    strengthLevelRaw.trim() === '' ? OSRS_MIN_LEVEL : Number(strengthLevelRaw);
  const strengthOutOfRange =
    !Number.isFinite(parsedStrength) ||
    parsedStrength < OSRS_MIN_LEVEL ||
    parsedStrength > OSRS_MAX_LEVEL;

  const parsedStrBonus =
    strengthBonusRaw.trim() === '' ? 0 : Number(strengthBonusRaw);
  const bonusOutOfRange =
    !Number.isFinite(parsedStrBonus) || parsedStrBonus < -64 || parsedStrBonus > 500;

  const parsedSpecMult =
    specialMultiplierRaw.trim() === '' ? null : Number(specialMultiplierRaw);
  const invalidSpecMult =
    parsedSpecMult !== null && (!Number.isFinite(parsedSpecMult) || parsedSpecMult <= 0);

  const result = useMemo(
    () =>
      calculateOsrsMeleeMaxHit({
        strengthLevel: Number.isFinite(parsedStrength) ? parsedStrength : OSRS_MIN_LEVEL,
        potion,
        prayer,
        stance,
        strengthBonus: Number.isFinite(parsedStrBonus) ? parsedStrBonus : 0,
        specialMultiplier:
          parsedSpecMult !== null && Number.isFinite(parsedSpecMult) && parsedSpecMult > 0
            ? parsedSpecMult
            : null
      }),
    [parsedStrength, potion, prayer, stance, parsedStrBonus, parsedSpecMult]
  );

  const handleResetWorkedExample = () => {
    setStrengthLevelRaw('99');
    setPotion('super_strength');
    setPrayer('piety');
    setStance('aggressive');
    setStrengthBonusRaw('128');
    setSpecialMultiplierRaw('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Melee Max Hit Calculator (+8 Effective Level Convention)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Computes Effective Strength Level and Melee Max Hit step-by-step from your
            Strength level, potion, prayer, attack stance, gear Strength bonus, and optional
            special-attack multiplier.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetWorkedExample}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Convention Statement */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 text-xs text-[var(--text-soft)]">
        <div className="font-semibold text-[var(--text)]">
          Explicit Formula Convention Used on This Page (Melee Only)
        </div>
        <div className="font-mono text-[11px] text-[var(--primary-light)] space-y-0.5">
          <div>E = floor(boosted level × prayer multiplier) + stance bonus + 8</div>
          <div>
            MaxHit = floor((E_str × (StrBonus + 64) + 320) / 640) [then × special-attack
            multiplier if entered]
          </div>
        </div>
        <p className="text-[11px] text-[var(--muted)] leading-relaxed">
          Stance bonus: Aggressive +3, Controlled +1, Accurate/Defensive +0. Melee Strength
          prayers: Burst of Strength 1.05, Superhuman Strength 1.10, Ultimate Strength 1.15,
          Chivalry 1.18, Piety 1.23. (Ranged Rigour 1.23 and Magic Augury 1.25 apply to other
          styles and are not used in this melee tool.)
        </p>
      </div>

      {/* Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
          {/* Strength Level */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-maxhit-str-level"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Strength Level (1–99)
            </label>
            <input
              id="osrs-maxhit-str-level"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={strengthLevelRaw}
              onChange={(e) => setStrengthLevelRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
            {strengthOutOfRange && (
              <p className="text-[11px] text-amber-400">Clamped to OSRS range 1–99.</p>
            )}
          </div>

          {/* Potion Boost */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-maxhit-potion"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Potion Boost
            </label>
            <select
              id="osrs-maxhit-potion"
              value={potion}
              onChange={(e) => setPotion(e.target.value as OsrsMeleePotionId)}
              className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)]"
            >
              {OSRS_MELEE_POTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} ({opt.formulaLabel})
                </option>
              ))}
            </select>
          </div>

          {/* Prayer */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-maxhit-prayer"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Strength Prayer
            </label>
            <select
              id="osrs-maxhit-prayer"
              value={prayer}
              onChange={(e) => setPrayer(e.target.value as OsrsMeleePrayerId)}
              className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)]"
            >
              {OSRS_MELEE_PRAYERS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Stance */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Attack Stance
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {OSRS_MELEE_STANCES.map((opt) => {
                const isActive = stance === opt.id;
                const shortLabel =
                  opt.id === 'aggressive'
                    ? 'Aggressive (+3)'
                    : opt.id === 'controlled'
                      ? 'Controlled (+1)'
                      : 'Acc / Def (+0)';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStance(opt.id)}
                    className={`px-2 py-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors truncate ${
                      isActive
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-sm'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                    title={opt.label}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gear Strength Bonus */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-maxhit-str-bonus"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Gear Strength Bonus (User-Entered)
            </label>
            <input
              id="osrs-maxhit-str-bonus"
              type="number"
              min={-64}
              max={500}
              step={1}
              value={strengthBonusRaw}
              onChange={(e) => setStrengthBonusRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
            {bonusOutOfRange && (
              <p className="text-[11px] text-amber-400">Clamped to −64 through 500.</p>
            )}
          </div>

          {/* Optional Special-Attack Multiplier */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-maxhit-spec-mult"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Special-Attack Multiplier (Optional)
            </label>
            <input
              id="osrs-maxhit-spec-mult"
              type="number"
              min={0.01}
              step="any"
              placeholder="Optional (example: 1.375)"
              value={specialMultiplierRaw}
              onChange={(e) => setSpecialMultiplierRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
            />
            {invalidSpecMult ? (
              <p className="text-[11px] text-amber-400">Enter a positive multiplier above 0.</p>
            ) : (
              <p className="text-[10px] text-[var(--muted)]">
                Example only: Armadyl godsword 1.375. Leave blank for standard attacks.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Effective Strength Level (E)
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {result.effectiveStrength}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.afterPrayer} + {result.stanceBonus} + 8
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            {result.specialMultiplier !== null ? 'Base Melee Max Hit' : 'Melee Max Hit'}
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.baseMaxHit}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            floor({result.numerator.toLocaleString()} / 640) = floor(
            {result.rawMaxHit.toFixed(4)})
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            {result.specialMultiplier !== null
              ? `Special-Attack Max Hit (×${result.specialMultiplier})`
              : 'Max Hit With Special Multiplier'}
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.specialMultiplier !== null ? result.finalMaxHit : result.baseMaxHit}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {result.specialMultiplier !== null && result.rawSpecialMaxHit !== null
              ? `floor(${result.baseMaxHit} × ${result.specialMultiplier}) = floor(${result.rawSpecialMaxHit.toFixed(3)})`
              : 'No special multiplier entered (1.00×)'}
          </div>
        </div>
      </div>

      {/* Step-by-Step Intermediate Breakdown */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">
          Step-by-Step Intermediate Calculation
        </h3>

        <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[var(--surface)] text-[var(--muted)]">
              <tr>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                  Step
                </th>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                  Expression
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Value
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">1. Potion Boost</td>
                <td className="px-3 py-2">
                  {result.baseStrengthLevel} ({result.potionLabel}: +{result.potionBoost})
                </td>
                <td className="px-3 py-2 text-right font-bold">{result.boostedLevel}</td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">2. Prayer Floor</td>
                <td className="px-3 py-2">
                  floor({result.boostedLevel} × {result.prayerMultiplier})
                </td>
                <td className="px-3 py-2 text-right font-bold">{result.afterPrayer}</td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text)] bg-[rgba(34,211,238,0.06)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  3. Effective Strength (E)
                </td>
                <td className="px-3 py-2">
                  {result.afterPrayer} + {result.stanceBonus} (stance) + 8
                </td>
                <td className="px-3 py-2 text-right font-bold text-[var(--accent)]">
                  {result.effectiveStrength}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">4. Damage Numerator</td>
                <td className="px-3 py-2">
                  {result.effectiveStrength} × ({result.strengthBonus} + 64) + 320
                </td>
                <td className="px-3 py-2 text-right font-bold">
                  {result.numerator.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b border-[var(--border)]/60 text-[var(--text)] bg-[rgba(139,92,246,0.12)]">
                <td className="px-3 py-2 font-sans font-semibold">5. Base Max Hit</td>
                <td className="px-3 py-2">
                  floor({result.numerator.toLocaleString()} / 640) = floor(
                  {result.rawMaxHit.toFixed(4)})
                </td>
                <td className="px-3 py-2 text-right font-bold text-[var(--primary-light)]">
                  {result.baseMaxHit}
                </td>
              </tr>
              <tr className="text-[var(--text-soft)]">
                <td className="px-3 py-2 font-sans font-semibold">
                  6. Special-Attack Multiplier
                </td>
                <td className="px-3 py-2">
                  {result.specialMultiplier !== null
                    ? `floor(${result.baseMaxHit} × ${result.specialMultiplier})`
                    : 'Not applied (optional user-entered field)'}
                </td>
                <td className="px-3 py-2 text-right font-bold">
                  {result.finalMaxHit}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Formula Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Melee Scope &amp; Convention:</strong>{' '}
          All values are computed live from your inputs using the{' '}
          <code className="text-[var(--primary-light)]">+8</code> Effective Strength convention
          and <code className="text-[var(--accent)]">floor((E × (StrBonus + 64) + 320) / 640)</code>
          . No weapon database or GE prices are embedded.
        </p>
      </div>
    </div>
  );
}
