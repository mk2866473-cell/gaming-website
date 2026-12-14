/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Award, CircleDot, Info, RotateCcw, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { CP_MULTIPLIERS } from '../../data/pokemonGoData';

export type PokeballType = 'poke' | 'great' | 'ultra' | 'premier';
export type BerryType = 'none' | 'razz' | 'silver_pinap' | 'golden_razz';
export type MedalTier = 'none' | 'bronze' | 'silver' | 'gold' | 'platinum';

export interface PokemonGoCatchInput {
  bcrPct: number;
  pokemonLevel: number;
  ball: PokeballType;
  berry: BerryType;
  throwBonus: number;
  isCurveball: boolean;
  medal: MedalTier;
}

export interface PokemonGoCatchResult {
  bcrPctUsed: number;
  bcrDecimal: number;
  levelUsed: number;
  cpm: number;
  ballMult: number;
  berryMult: number;
  throwMult: number;
  curveMult: number;
  medalMult: number;
  totalMultiplier: number;
  baseCatchTerm: number;
  perThrowChancePct: number;
  chance5ThrowsPct: number;
  chance10ThrowsPct: number;
  chance20ThrowsPct: number;
}

const BALL_OPTIONS: { id: PokeballType; label: string; shortLabel: string; mult: number }[] = [
  { id: 'poke', label: 'Poké Ball (1.0×)', shortLabel: 'Poké Ball', mult: 1.0 },
  { id: 'great', label: 'Great Ball (1.5×)', shortLabel: 'Great Ball', mult: 1.5 },
  { id: 'ultra', label: 'Ultra Ball (2.0×)', shortLabel: 'Ultra Ball', mult: 2.0 },
  { id: 'premier', label: 'Premier Ball (1.0×)', shortLabel: 'Premier Ball', mult: 1.0 },
];

const BERRY_OPTIONS: { id: BerryType; label: string; mult: number }[] = [
  { id: 'none', label: 'No Berry (1.0×)', mult: 1.0 },
  { id: 'razz', label: 'Razz Berry (1.5×)', mult: 1.5 },
  { id: 'silver_pinap', label: 'Silver Pinap Berry (1.8×)', mult: 1.8 },
  { id: 'golden_razz', label: 'Golden Razz Berry (2.5×)', mult: 2.5 },
];

const MEDAL_OPTIONS: { id: MedalTier; label: string; mult: number }[] = [
  { id: 'none', label: 'None (1.0×)', mult: 1.0 },
  { id: 'bronze', label: 'Bronze (1.1×)', mult: 1.1 },
  { id: 'silver', label: 'Silver (1.2×)', mult: 1.2 },
  { id: 'gold', label: 'Gold (1.3×)', mult: 1.3 },
  { id: 'platinum', label: 'Platinum (1.4×)', mult: 1.4 },
];

const BCR_EXAMPLE_PRESETS: { label: string; bcrPct: number }[] = [
  { label: 'Example: Common Spawn (~50%)', bcrPct: 50 },
  { label: 'Example: Starter (~20%)', bcrPct: 20 },
  { label: 'Example: Legendary (~2%)', bcrPct: 2 },
];

const LEVEL_PRESETS: { label: string; level: number }[] = [
  { label: 'Lv 20 (Raid)', level: 20 },
  { label: 'Lv 25 (Weather)', level: 25 },
  { label: 'Lv 30 (Wild Cap)', level: 30 },
  { label: 'Lv 40', level: 40 },
  { label: 'Lv 50', level: 50 },
];

function sanitizeNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function getCpmForLevel(level: number): { levelUsed: number; cpm: number } {
  const clamped = sanitizeNumber(level, 1, 50, 20);
  const snapped = Math.round(clamped * 2) / 2;
  const cpm = CP_MULTIPLIERS[snapped] ?? CP_MULTIPLIERS[Math.round(snapped)] ?? 0.59740001;
  return { levelUsed: snapped, cpm };
}

function getThrowTierLabel(mult: number): string {
  if (mult >= 1.7) return 'Excellent Throw';
  if (mult >= 1.3) return 'Great Throw';
  if (mult > 1.0) return 'Nice Throw';
  return 'Standard Throw';
}

export function calculatePokemonGoCatchRate(input: PokemonGoCatchInput): PokemonGoCatchResult {
  const bcrPctUsed = sanitizeNumber(input.bcrPct, 0.1, 100, 2);
  const bcrDecimal = bcrPctUsed / 100;
  const { levelUsed, cpm } = getCpmForLevel(input.pokemonLevel);

  const ballMult = BALL_OPTIONS.find((b) => b.id === input.ball)?.mult ?? 1.0;
  const berryMult = BERRY_OPTIONS.find((b) => b.id === input.berry)?.mult ?? 1.0;
  const throwMult = sanitizeNumber(input.throwBonus, 1.0, 2.0, 1.0);
  const curveMult = input.isCurveball ? 1.7 : 1.0;
  const medalMult = MEDAL_OPTIONS.find((m) => m.id === input.medal)?.mult ?? 1.0;

  const totalMultiplier = ballMult * berryMult * throwMult * curveMult * medalMult;
  const baseCatchTerm = Math.min(1, Math.max(0, bcrDecimal / (2 * cpm)));

  const p =
    baseCatchTerm >= 1
      ? 1
      : Math.min(1, Math.max(0, 1 - Math.pow(1 - baseCatchTerm, totalMultiplier)));

  const cumulative = (throws: number) => Math.min(1, Math.max(0, 1 - Math.pow(1 - p, throws))) * 100;

  return {
    bcrPctUsed,
    bcrDecimal,
    levelUsed,
    cpm,
    ballMult,
    berryMult,
    throwMult,
    curveMult,
    medalMult,
    totalMultiplier,
    baseCatchTerm,
    perThrowChancePct: p * 100,
    chance5ThrowsPct: cumulative(5),
    chance10ThrowsPct: cumulative(10),
    chance20ThrowsPct: cumulative(20),
  };
}

function formatPct(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return `${safe.toFixed(1)}%`;
}

export default function PokemonGoCatchRateCalculator() {
  const [bcrPct, setBcrPct] = useState<number>(2);
  const [pokemonLevel, setPokemonLevel] = useState<number>(20);
  const [ball, setBall] = useState<PokeballType>('ultra');
  const [berry, setBerry] = useState<BerryType>('golden_razz');
  const [throwBonus, setThrowBonus] = useState<number>(1.5);
  const [isCurveball, setIsCurveball] = useState<boolean>(true);
  const [medal, setMedal] = useState<MedalTier>('gold');

  const handleReset = () => {
    setBcrPct(2);
    setPokemonLevel(20);
    setBall('ultra');
    setBerry('golden_razz');
    setThrowBonus(1.5);
    setIsCurveball(true);
    setMedal('gold');
  };

  const result = useMemo(
    () =>
      calculatePokemonGoCatchRate({
        bcrPct,
        pokemonLevel,
        ball,
        berry,
        throwBonus,
        isCurveball,
        medal,
      }),
    [bcrPct, pokemonLevel, ball, berry, throwBonus, isCurveball, medal]
  );

  const ballComparisonRows = useMemo(() => {
    const compareBalls: PokeballType[] = ['poke', 'great', 'ultra'];
    return compareBalls.map((ballId) => {
      const meta = BALL_OPTIONS.find((b) => b.id === ballId)!;
      const calc = calculatePokemonGoCatchRate({
        bcrPct,
        pokemonLevel,
        ball: ballId,
        berry,
        throwBonus,
        isCurveball,
        medal,
      });
      const isSelected = ball === ballId || (ball === 'premier' && ballId === 'poke');
      return {
        id: ballId,
        name: ball === 'premier' && ballId === 'poke' ? 'Poké / Premier Ball' : meta.shortLabel,
        isSelected,
        ...calc,
      };
    });
  }, [bcrPct, pokemonLevel, ball, berry, throwBonus, isCurveball, medal]);

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Pokémon GO Catch Probability Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Computes single-throw and cumulative capture odds using Base Capture Rate (BCR 0.1–100%), Level 1–50 CPM, Poké Ball, Berry, Throw Ring, Curveball, and Type Medal multipliers.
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

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Species BCR & Pokémon Level */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Target className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span>Base Capture Rate &amp; Pokémon Level (CPM)</span>
          </div>

          <div className="space-y-2 min-w-0">
            <label
              htmlFor="pogo-bcr"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Base Capture Rate (0.1–100%)</span>
              <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                BCR = {result.bcrDecimal.toFixed(3)}
              </span>
            </label>
            <input
              id="pogo-bcr"
              type="number"
              inputMode="decimal"
              min={0.1}
              max={100}
              step={0.1}
              value={bcrPct}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setBcrPct(sanitizeNumber(v, 0.1, 100, 0.1));
              }}
              className="field w-full px-3.5 py-2.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {BCR_EXAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.bcrPct}
                  type="button"
                  onClick={() => setBcrPct(preset.bcrPct)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer ${
                    bcrPct === preset.bcrPct
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--primary-light)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 min-w-0 pt-1">
            <label
              htmlFor="pogo-level"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Pokémon Level (1–50)</span>
              <span
                data-testid="pogo-cpm-display"
                className="text-[11px] font-mono text-[var(--accent)] tabular-nums"
              >
                CPM: {result.cpm.toFixed(4)}
              </span>
            </label>
            <div className="flex items-center gap-3">
              <input
                id="pogo-level"
                type="range"
                min={1}
                max={50}
                step={0.5}
                value={pokemonLevel}
                onChange={(e) => setPokemonLevel(sanitizeNumber(parseFloat(e.target.value), 1, 50, 20))}
                className="w-full accent-[var(--primary)] cursor-pointer"
              />
              <input
                aria-label="Pokémon Level numeric input"
                type="number"
                inputMode="decimal"
                min={1}
                max={50}
                step={0.5}
                value={pokemonLevel}
                onChange={(e) => setPokemonLevel(sanitizeNumber(parseFloat(e.target.value), 1, 50, 1))}
                className="field w-20 shrink-0 px-2.5 py-2 text-sm font-mono font-bold tabular-nums text-center text-[var(--text)] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {LEVEL_PRESETS.map((preset) => (
                <button
                  key={preset.level}
                  type="button"
                  onClick={() => setPokemonLevel(preset.level)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-lg border font-mono transition-colors cursor-pointer ${
                    result.levelUsed === preset.level
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--primary-light)] font-semibold'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Throw, Ball, Berry & Medal Multipliers */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <CircleDot className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>Ball, Berry, Throw &amp; Type Medal Multipliers</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 min-w-0">
              <label htmlFor="pogo-ball" className="text-xs font-semibold text-[var(--text-soft)] block">
                Poké Ball Type
              </label>
              <select
                id="pogo-ball"
                value={ball}
                onChange={(e) => setBall(e.target.value as PokeballType)}
                className="field w-full px-3.5 py-2.5 text-sm font-semibold text-[var(--text)] focus:outline-none cursor-pointer"
              >
                {BALL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label htmlFor="pogo-berry" className="text-xs font-semibold text-[var(--text-soft)] block">
                Berry Used
              </label>
              <select
                id="pogo-berry"
                value={berry}
                onChange={(e) => setBerry(e.target.value as BerryType)}
                className="field w-full px-3.5 py-2.5 text-sm font-semibold text-[var(--text)] focus:outline-none cursor-pointer"
              >
                {BERRY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <label
              htmlFor="pogo-throw"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Throw Bonus ({getThrowTierLabel(result.throwMult)})</span>
              <span className="text-[11px] font-mono text-[var(--primary-light)] tabular-nums">
                {result.throwMult.toFixed(2)}×
              </span>
            </label>
            <input
              id="pogo-throw"
              type="range"
              min={1.0}
              max={2.0}
              step={0.05}
              value={throwBonus}
              onChange={(e) => setThrowBonus(sanitizeNumber(parseFloat(e.target.value), 1.0, 2.0, 1.0))}
              className="w-full accent-[var(--primary)] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] sm:text-[11px] font-mono text-[var(--muted)]">
              <span>1.0× Normal</span>
              <span>1.3× Nice</span>
              <span>1.6× Great</span>
              <span>2.0× Excellent</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="pogo-medal"
                className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5"
              >
                <Award className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span>Catch Type Medal</span>
              </label>
              <select
                id="pogo-medal"
                value={medal}
                onChange={(e) => setMedal(e.target.value as MedalTier)}
                className="field w-full px-3.5 py-2.5 text-sm font-semibold text-[var(--text)] focus:outline-none cursor-pointer"
              >
                {MEDAL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer transition-colors">
              <div className="text-xs">
                <span className="font-semibold text-[var(--text)] block">Curveball</span>
                <span className="text-[11px] font-mono text-[var(--muted)]">
                  {isCurveball ? '1.7× active' : '1.0× (Straight)'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={isCurveball}
                onChange={(e) => setIsCurveball(e.target.checked)}
                className="w-4 h-4 rounded border-[var(--border)] text-[var(--primary)] bg-[var(--bg)] cursor-pointer shrink-0"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--primary)]/70 rounded-xl p-4 space-y-1 min-w-0 col-span-2 sm:col-span-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Per-Throw Catch Chance
          </span>
          <div
            data-testid="pogo-per-throw"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]"
          >
            {formatPct(result.perThrowChancePct)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            Total Mult: {result.totalMultiplier.toFixed(3)}×
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            After 5 Throws
          </span>
          <div
            data-testid="pogo-5-throws"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]"
          >
            {formatPct(result.chance5ThrowsPct)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            1 − (1 − p)⁵
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            After 10 Throws
          </span>
          <div
            data-testid="pogo-10-throws"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]"
          >
            {formatPct(result.chance10ThrowsPct)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            1 − (1 − p)¹⁰
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--accent)]/60 rounded-xl p-4 space-y-1 min-w-0">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            After 20 Throws
          </span>
          <div
            data-testid="pogo-20-throws"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--accent)]"
          >
            {formatPct(result.chance20ThrowsPct)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            1 − (1 − p)²⁰
          </div>
        </div>
      </div>

      {/* Plain-Language Multiplier Breakdown */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Sparkles className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span>How Each Multiplier Affects Your Odds</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--primary-light)] font-semibold">
            {result.ballMult.toFixed(1)} × {result.berryMult.toFixed(1)} × {result.throwMult.toFixed(2)} × {result.curveMult.toFixed(1)} × {result.medalMult.toFixed(1)} = {result.totalMultiplier.toFixed(3)}×
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text)]">Ball Multiplier</span>
              <span className="font-mono font-bold text-[var(--primary-light)] tabular-nums">
                {result.ballMult.toFixed(1)}×
              </span>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              Higher-tier balls increase catch power directly: Poké &amp; Premier Balls use 1.0×, Great Balls 1.5×, and Ultra Balls 2.0×.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text)]">Berry Multiplier</span>
              <span className="font-mono font-bold text-[var(--primary-light)] tabular-nums">
                {result.berryMult.toFixed(1)}×
              </span>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              Feeding a berry softens the catch ring: Razz gives 1.5×, Silver Pinap gives 1.8× plus extra candy, and Golden Razz gives the top 2.5× boost.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text)]">Throw Ring Bonus</span>
              <span className="font-mono font-bold text-[var(--primary-light)] tabular-nums">
                {result.throwMult.toFixed(2)}×
              </span>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              Hitting inside a smaller shrinking circle adds up to 2.0×: roughly 1.0–1.3× for Nice, 1.3–1.7× for Great, and 1.7–2.0× for Excellent throws.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text)]">Curveball Bonus</span>
              <span className="font-mono font-bold text-[var(--primary-light)] tabular-nums">
                {result.curveMult.toFixed(1)}×
              </span>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              Spinning the ball into a curveball applies a flat 1.7× multiplier on every landed throw, even without spending rare berries.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text)]">Type Medal Bonus</span>
              <span className="font-mono font-bold text-[var(--primary-light)] tabular-nums">
                {result.medalMult.toFixed(1)}×
              </span>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              Catching more Pokémon of a type upgrades your medal from Bronze (1.1×) and Silver (1.2×) to Gold (1.3×) and Platinum (1.4×).
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text)]">Level &amp; CPM</span>
              <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                {result.cpm.toFixed(4)}
              </span>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              Level {result.levelUsed} uses CPM {result.cpm.toFixed(4)}. Higher-level Pokémon have higher CPM, which lowers single-throw odds.
            </p>
          </div>
        </div>
      </div>

      {/* Ball Comparison Table (Poké / Great / Ultra) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>Ball Comparison (Same Level, BCR, Berry, Throw &amp; Medal)</span>
          </div>
          <span className="text-[11px] text-[var(--muted)] font-mono">
            {result.bcrPctUsed}% BCR • Lv {result.levelUsed}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold whitespace-nowrap">Ball</th>
                <th className="py-2 px-3 font-semibold whitespace-nowrap">Total Mult</th>
                <th className="py-2 px-3 font-semibold whitespace-nowrap">Per Throw</th>
                <th className="py-2 px-3 font-semibold whitespace-nowrap">5 Throws</th>
                <th className="py-2 px-3 font-semibold whitespace-nowrap">10 Throws</th>
                <th className="py-2 pl-3 font-semibold whitespace-nowrap">20 Throws</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
              {ballComparisonRows.map((row) => (
                <tr
                  key={row.id}
                  data-testid={`pogo-compare-${row.id}`}
                  className={
                    row.isSelected
                      ? 'bg-[var(--primary)]/10 text-[var(--text)] font-semibold'
                      : 'text-[var(--text-soft)]'
                  }
                >
                  <td className="py-2.5 pr-3 font-sans whitespace-nowrap">
                    {row.name} ({row.ballMult.toFixed(1)}×)
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{row.totalMultiplier.toFixed(3)}×</td>
                  <td className="py-2.5 px-3 text-[var(--primary-light)] font-bold whitespace-nowrap">
                    {formatPct(row.perThrowChancePct)}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{formatPct(row.chance5ThrowsPct)}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{formatPct(row.chance10ThrowsPct)}</td>
                  <td className="py-2.5 pl-3 whitespace-nowrap">{formatPct(row.chance20ThrowsPct)}</td>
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
            <strong className="text-[var(--text)]">Pokémon GO Capture Formula:</strong>{' '}
            <span className="font-mono break-words">
              p = 1 − (1 − BCR / (2 × CPM))^(Ball × Berry × Throw × Curve × Medal)
            </span>
          </p>
          <p className="text-[11px] font-mono text-[var(--muted)] break-words tabular-nums">
            Live Substitution: 1 − (1 − {result.bcrDecimal.toFixed(3)} / (2 × {result.cpm.toFixed(4)}))^{result.totalMultiplier.toFixed(3)} = {formatPct(result.perThrowChancePct)} per throw
          </p>
        </div>
      </div>
    </div>
  );
}
