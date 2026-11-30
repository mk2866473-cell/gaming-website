/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { RotateCcw, Swords, Shield, Zap } from 'lucide-react';
import {
  DEFAULT_DAMAGE_INPUT,
  DamageCalculatorInput,
  DamageWeather,
  EffectivenessMultiplier,
  MoveCategory,
  POKEMON_TYPES,
  PokemonType,
  StabMultiplier,
  calculatePokemonDamage,
  clampDamageInt
} from '../../data/pokemonDamageData';

const EFFECTIVENESS_OPTIONS: { value: EffectivenessMultiplier; label: string }[] = [
  { value: 0, label: '0×' },
  { value: 0.25, label: '0.25×' },
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
  { value: 4, label: '4×' }
];

const STAB_OPTIONS: { value: StabMultiplier; label: string }[] = [
  { value: 1.0, label: 'None (1.0×)' },
  { value: 1.5, label: 'STAB (1.5×)' },
  { value: 2.0, label: 'Adaptability / Tera (2.0×)' }
];

const WEATHER_OPTIONS: { id: DamageWeather; label: string; hint: string }[] = [
  { id: 'none', label: 'None', hint: '1.0×' },
  { id: 'sun', label: 'Sun', hint: 'Fire 1.5× · Water 0.5×' },
  { id: 'rain', label: 'Rain', hint: 'Water 1.5× · Fire 0.5×' }
];

export default function PokemonDamageCalculator() {
  const [input, setInput] = useState<DamageCalculatorInput>(DEFAULT_DAMAGE_INPUT);

  const result = useMemo(() => calculatePokemonDamage(input), [input]);

  const atkLabel = input.category === 'physical' ? 'Attacker Attack' : 'Attacker Sp. Atk';
  const defLabel = input.category === 'physical' ? 'Defender Defense' : 'Defender Sp. Def';

  const handleReset = () => {
    setInput(DEFAULT_DAMAGE_INPUT);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Gen 5–9 Damage &amp; 16-Roll Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Manual battle damage calculator following exact Smogon modifier order: Spread, Weather, Critical, 16 Random Rolls (0.85–1.00), STAB, Type Effectiveness, and Burn.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Primary Outputs Banner */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[var(--surface)] border border-[var(--primary)]/40 rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--primary-light)] block">
              Damage Range (16 Rolls)
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
              {result.minDamage} – {result.maxDamage}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block">
              Base damage: {result.baseDamage} HP
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)] block">
              % of Defender Max HP
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
              {result.minPercentHp.toFixed(1)}% – {result.maxPercentHp.toFixed(1)}%
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block">
              Target HP: {result.defenderMaxHp.toLocaleString()}
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-soft)] block">
              KO Verdict
            </span>
            <div className="text-lg sm:text-xl font-bold text-[var(--primary-light)] leading-snug">
              {result.koSummary}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block">
              {result.ohkoCount}/16 rolls ≥ {result.defenderMaxHp} HP
            </span>
          </div>
        </div>

        {/* Active Modifier Chain Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-3 border-t border-[var(--border)] text-xs">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 flex items-center justify-between">
            <span className="text-[var(--muted)]">1. Spread</span>
            <span className="font-mono font-bold text-[var(--text)]">{result.spreadMultiplier}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 flex items-center justify-between">
            <span className="text-[var(--muted)]">2. Weather</span>
            <span className="font-mono font-bold text-[var(--text)]">{result.weatherMultiplier}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 flex items-center justify-between">
            <span className="text-[var(--muted)]">3. Critical</span>
            <span className="font-mono font-bold text-[var(--text)]">{result.critMultiplier}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 flex items-center justify-between">
            <span className="text-[var(--muted)]">5. STAB</span>
            <span className="font-mono font-bold text-[var(--primary-light)]">{result.stabMultiplier}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 flex items-center justify-between">
            <span className="text-[var(--muted)]">6. Type</span>
            <span className="font-mono font-bold text-[var(--accent)]">{result.effectivenessMultiplier}×</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 flex items-center justify-between">
            <span className="text-[var(--muted)]">7. Burn</span>
            <span className="font-mono font-bold text-[var(--text)]">{result.burnMultiplier}×</span>
          </div>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Attacker & Move */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Swords className="w-4 h-4 text-[var(--primary-light)]" />
            <span>Attacker &amp; Move Parameters</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="dmg-level" className="text-xs font-semibold text-[var(--text-soft)]">
                  Attacker Level (1–100)
                </label>
                <div className="flex gap-1">
                  {[50, 100].map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setInput((prev) => ({ ...prev, level: lv }))}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                        input.level === lv
                          ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      Lv{lv}
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="dmg-level"
                type="number"
                min={1}
                max={100}
                value={input.level}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    level: clampDamageInt(Number(e.target.value) || 1, 1, 100)
                  }))
                }
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dmg-power" className="text-xs font-semibold text-[var(--text-soft)] block">
                Move Power (≥ 1)
              </label>
              <input
                id="dmg-power"
                type="number"
                min={1}
                value={input.power}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    power: Math.max(1, Math.round(Number(e.target.value) || 1))
                  }))
                }
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-soft)] block">
                Move Category
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['physical', 'special'] as MoveCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setInput((prev) => ({ ...prev, category: cat }))}
                    className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border cursor-pointer transition-colors ${
                      input.category === cat
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dmg-move-type" className="text-xs font-semibold text-[var(--text-soft)] block">
                Move Type
              </label>
              <select
                id="dmg-move-type"
                value={input.moveType}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, moveType: e.target.value as PokemonType }))
                }
                className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)]"
              >
                {POKEMON_TYPES.map((typeName) => (
                  <option key={typeName} value={typeName}>
                    {typeName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="dmg-attacker-stat" className="text-xs font-semibold text-[var(--text-soft)] block">
              {atkLabel} (Final Stat ≥ 1)
            </label>
            <input
              id="dmg-attacker-stat"
              type="number"
              min={1}
              value={input.attackerStat}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  attackerStat: Math.max(1, Math.round(Number(e.target.value) || 1))
                }))
              }
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              STAB Bonus
            </span>
            <div className="grid grid-cols-3 gap-2">
              {STAB_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, stabMultiplier: opt.value }))}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-semibold border cursor-pointer transition-colors ${
                    input.stabMultiplier === opt.value
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Defender & Field Modifiers */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
            <span>Defender &amp; Battlefield Modifiers</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="dmg-defender-stat" className="text-xs font-semibold text-[var(--text-soft)] block">
                {defLabel} (Final Stat ≥ 1)
              </label>
              <input
                id="dmg-defender-stat"
                type="number"
                min={1}
                value={input.defenderStat}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    defenderStat: Math.max(1, Math.round(Number(e.target.value) || 1))
                  }))
                }
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dmg-defender-hp" className="text-xs font-semibold text-[var(--text-soft)] block">
                Defender Max HP (≥ 1)
              </label>
              <input
                id="dmg-defender-hp"
                type="number"
                min={1}
                value={input.defenderMaxHp}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    defenderMaxHp: Math.max(1, Math.round(Number(e.target.value) || 1))
                  }))
                }
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Type Effectiveness
            </span>
            <div className="grid grid-cols-6 gap-2">
              {EFFECTIVENESS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, effectiveness: opt.value }))}
                  className={`py-2 px-2 rounded-xl text-xs font-mono font-bold border cursor-pointer transition-colors ${
                    input.effectiveness === opt.value
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Weather
            </span>
            <div className="grid grid-cols-3 gap-2">
              {WEATHER_OPTIONS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, weather: w.id }))}
                  className={`p-2 rounded-xl text-left border cursor-pointer transition-colors ${
                    input.weather === w.id
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  <div className="text-xs font-bold">{w.label}</div>
                  <div className="text-[10px] opacity-80">{w.hint}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Condition Checkboxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer">
              <input
                type="checkbox"
                checked={input.isCrit}
                onChange={(e) => setInput((prev) => ({ ...prev, isCrit: e.target.checked }))}
                className="accent-violet-500 cursor-pointer"
              />
              <span>Critical Hit (1.5×)</span>
            </label>

            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer">
              <input
                type="checkbox"
                checked={input.isSpread}
                onChange={(e) => setInput((prev) => ({ ...prev, isSpread: e.target.checked }))}
                className="accent-violet-500 cursor-pointer"
              />
              <span>Spread Move (0.75×)</span>
            </label>

            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer">
              <input
                type="checkbox"
                checked={input.isBurned}
                onChange={(e) => setInput((prev) => ({ ...prev, isBurned: e.target.checked }))}
                className="accent-violet-500 cursor-pointer"
              />
              <span>Attacker Burned (0.5× Physical)</span>
            </label>

            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer">
              <input
                type="checkbox"
                checked={input.hasGutsOrFacade}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, hasGutsOrFacade: e.target.checked }))
                }
                className="accent-violet-500 cursor-pointer"
              />
              <span>Guts / Facade (Ignores Burn)</span>
            </label>
          </div>
        </div>
      </div>

      {/* All 16 Rolls Inspection Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[var(--accent)]" />
            <span>All 16 Random Damage Rolls (0.85 – 1.00)</span>
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            Roll list: {result.rolls.map((r) => r.damage).join(', ')}
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {result.rolls.map((roll) => (
            <div
              key={roll.rollPercentLabel}
              className={`rounded-xl p-2.5 border text-center space-y-0.5 ${
                roll.isOhko
                  ? 'bg-[rgba(139,92,246,0.16)] border-[var(--primary)]'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              <div className="text-[10px] font-mono text-[var(--muted)]">{roll.rollFactor.toFixed(2)}</div>
              <div className="text-sm font-bold font-mono tabular-nums text-[var(--text)]">
                {roll.damage}
              </div>
              <div className="text-[10px] font-mono tabular-nums text-[var(--accent)]">
                {roll.percentOfMaxHp.toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
