/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { RotateCcw, Sparkles, ShieldCheck, Info } from 'lucide-react';
import {
  CATCH_RATE_PRESETS,
  DEFAULT_CATCH_INPUT,
  POKE_BALL_OPTIONS,
  POKEDEX_CRIT_TIERS,
  POKEMON_STATUS_OPTIONS,
  CatchCalculatorInput,
  LevelBallRatio,
  PokeBallId,
  PokemonStatusId,
  calculateCatchOdds,
  clampInt
} from '../../data/pokemonCatchData';

const LEVEL_BALL_RATIOS: { value: LevelBallRatio; label: string; desc: string }[] = [
  { value: 1, label: '1×', desc: 'Your level ≤ target level' },
  { value: 2, label: '2×', desc: 'Your level > target (< 2×)' },
  { value: 4, label: '4×', desc: 'Your level ≥ 2× target (< 4×)' },
  { value: 8, label: '8×', desc: 'Your level ≥ 4× target' }
];

export default function PokemonCatchRateCalculator() {
  const [input, setInput] = useState<CatchCalculatorInput>(DEFAULT_CATCH_INPUT);
  const [catchRateDraft, setCatchRateDraft] = useState<string>(String(DEFAULT_CATCH_INPUT.catchRate));
  const [weightDraft, setWeightDraft] = useState<string>(String(DEFAULT_CATCH_INPUT.targetWeightKg));

  const result = useMemo(() => calculateCatchOdds(input), [input]);
  const selectedBall = useMemo(
    () => POKE_BALL_OPTIONS.find((b) => b.id === input.ballId) ?? POKE_BALL_OPTIONS[0],
    [input.ballId]
  );

  const parsedCatchRateDraft = Number(catchRateDraft);
  const catchRateValidationError =
    catchRateDraft.trim() === '' ||
    !Number.isFinite(parsedCatchRateDraft) ||
    !Number.isInteger(parsedCatchRateDraft) ||
    parsedCatchRateDraft < 3 ||
    parsedCatchRateDraft > 255;

  const hpBarColor =
    input.hpPercent > 50
      ? 'bg-emerald-500'
      : input.hpPercent > 20
        ? 'bg-amber-400'
        : 'bg-rose-500';

  const handleCatchRateSelect = (rate: number) => {
    setCatchRateDraft(String(rate));
    setInput((prev) => ({ ...prev, catchRate: rate }));
  };

  const handleCatchRateInputChange = (raw: string) => {
    setCatchRateDraft(raw);
    const num = Number(raw);
    if (Number.isFinite(num) && raw.trim() !== '') {
      setInput((prev) => ({ ...prev, catchRate: clampInt(num, 3, 255) }));
    }
  };

  const handleCatchRateBlur = () => {
    const clamped = clampInt(Number(catchRateDraft), 3, 255);
    setCatchRateDraft(String(clamped));
    setInput((prev) => ({ ...prev, catchRate: clamped }));
  };

  const handleWeightChange = (raw: string) => {
    setWeightDraft(raw);
    const num = Number(raw);
    if (Number.isFinite(num) && raw.trim() !== '') {
      setInput((prev) => ({ ...prev, targetWeightKg: Math.max(0, num) }));
    }
  };

  const handleWeightBlur = () => {
    const num = Number(weightDraft);
    const safe = Number.isFinite(num) && num >= 0 ? Math.round(num * 10) / 10 : 0;
    setWeightDraft(String(safe));
    setInput((prev) => ({ ...prev, targetWeightKg: safe }));
  };

  const handleReset = () => {
    setInput(DEFAULT_CATCH_INPUT);
    setCatchRateDraft(String(DEFAULT_CATCH_INPUT.catchRate));
    setWeightDraft(String(DEFAULT_CATCH_INPUT.targetWeightKg));
  };

  const formattedExpectedBalls = result.isGuaranteed
    ? '1.0'
    : result.expectedBalls !== null
      ? result.expectedBalls >= 100
        ? result.expectedBalls.toFixed(0)
        : result.expectedBalls.toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Gen 5–9 Catch Probability Engine
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Manual &amp; preset species catch rate inputs with full Gen 9 Poké Ball multipliers, Heavy Ball weight tiers, low-level bonus, and critical capture odds.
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

      {/* Primary Outputs Summary Panel */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[var(--surface)] border border-[var(--primary)]/40 rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--primary-light)] block">
              Catch Chance / Throw
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
              {result.isGuaranteed
                ? '100.00%'
                : `${result.catchPercentPerThrow < 1 ? result.catchPercentPerThrow.toFixed(3) : result.catchPercentPerThrow.toFixed(2)}%`}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block">
              {result.isGuaranteed ? 'Guaranteed (no fail)' : '4 shake checks'}
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)] block">
              Within {clampInt(input.throwsCount, 1, 50)} {clampInt(input.throwsCount, 1, 50) === 1 ? 'Throw' : 'Throws'}
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
              {result.withinXThrowsPercent >= 99.995
                ? '100.00%'
                : `${result.withinXThrowsPercent.toFixed(2)}%`}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block">
              Cumulative capture odds
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-soft)] block">
              Expected Balls
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
              {formattedExpectedBalls}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block">
              Average (1 / p) throws
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-soft)] block">
              90% / 95% Confidence
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
              {result.ballsFor90Confidence.toLocaleString()} / {result.ballsFor95Confidence.toLocaleString()}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block">
              Balls for 90% · 95% odds
            </span>
          </div>
        </div>

        {/* Secondary Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--border)] text-xs">
          <div className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5">
            <span className="text-[var(--muted)]">Critical Capture</span>
            <span className="font-mono font-bold tabular-nums text-[var(--accent)]">
              {input.ballId === 'master-ball'
                ? '100%'
                : `${result.criticalCapturePercent.toFixed(2)}%`}
            </span>
          </div>

          <div className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5">
            <span className="text-[var(--muted)]">Shake Value (b)</span>
            <span className="font-mono font-bold tabular-nums text-[var(--text)]">
              {result.isGuaranteed ? '65,536' : Math.round(result.bValue).toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5">
            <span className="text-[var(--muted)]">Modified Rate (a)</span>
            <span className="font-mono font-bold tabular-nums text-[var(--text)]">
              {input.ballId === 'master-ball' ? '≥ 255' : result.aValue.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5">
            <span className="text-[var(--muted)]">Active Ball Mult</span>
            <span className="font-mono font-bold tabular-nums text-[var(--primary-light)]">
              {input.ballId === 'master-ball'
                ? 'Guaranteed'
                : input.ballId === 'heavy-ball'
                  ? `1× (CR ${result.heavyBallDelta !== null && result.heavyBallDelta >= 0 ? `+${result.heavyBallDelta}` : result.heavyBallDelta})`
                  : `${Number(result.ballBonus.toFixed(2))}×`}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Inputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Species Catch Rate, HP%, Status, Target Level */}
        <div className="lg:col-span-6 space-y-5">
          {/* Species Catch Rate */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="pokemon-catch-rate-input" className="text-sm font-bold text-[var(--text)]">
                Species Base Catch Rate (3–255)
              </label>
              <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
                {input.ballId === 'heavy-ball'
                  ? `Adjusted: ${result.effectiveCatchRate}`
                  : `Active: ${result.clampedCatchRate}`}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {CATCH_RATE_PRESETS.map((preset) => {
                const isSelected = input.catchRate === preset && !catchRateValidationError;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleCatchRateSelect(preset)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-mono font-bold tabular-nums border cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-sm'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--primary)]/50 hover:text-[var(--text)]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <input
                  id="pokemon-catch-rate-input"
                  type="number"
                  min={3}
                  max={255}
                  step={1}
                  value={catchRateDraft}
                  onChange={(e) => handleCatchRateInputChange(e.target.value)}
                  onBlur={handleCatchRateBlur}
                  className="field w-32 px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
                <span className="text-xs text-[var(--muted)]">
                  3 = hardest (rare/legendary tier) · 255 = easiest
                </span>
              </div>
              {catchRateValidationError && (
                <p className="text-xs text-rose-400">
                  Enter an integer catch rate from 3 to 255 (clamped automatically on blur).
                </p>
              )}
            </div>
          </div>

          {/* HP % Slider */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="pokemon-hp-slider" className="text-sm font-bold text-[var(--text)]">
                Target Remaining HP
              </label>
              <span className="text-sm font-mono font-bold tabular-nums text-[var(--text)]">
                {input.hpPercent}%
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-[var(--surface-raised)] overflow-hidden border border-[var(--border)]">
              <div
                className={`h-full transition-all duration-150 ${hpBarColor}`}
                style={{ width: `${input.hpPercent}%` }}
              />
            </div>

            <input
              id="pokemon-hp-slider"
              type="range"
              min={1}
              max={100}
              step={1}
              value={input.hpPercent}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, hpPercent: clampInt(Number(e.target.value), 1, 100) }))
              }
              className="w-full accent-violet-500 cursor-pointer"
            />

            <div className="grid grid-cols-4 gap-2">
              {[
                { pct: 100, label: '100% Full' },
                { pct: 50, label: '50% Yellow' },
                { pct: 20, label: '20% Red' },
                { pct: 1, label: '1% False Swipe' }
              ].map((preset) => (
                <button
                  key={preset.pct}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, hpPercent: preset.pct }))}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                    input.hpPercent === preset.pct
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status Condition & Target Level */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
            <div className="space-y-2.5">
              <span className="text-sm font-bold text-[var(--text)] block">
                Status Condition
              </span>
              <div className="grid grid-cols-3 gap-2">
                {POKEMON_STATUS_OPTIONS.map((opt) => {
                  const isSelected = input.status === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setInput((prev) => ({ ...prev, status: opt.id as PokemonStatusId }))
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors flex items-center justify-between gap-1 ${
                        isSelected
                          ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono text-[11px] opacity-85">{opt.multiplier}×</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="pokemon-target-level" className="text-sm font-bold text-[var(--text)]">
                  Target Pokémon Level (1–100)
                </label>
                <input
                  id="pokemon-target-level"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={input.targetLevel}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      targetLevel: clampInt(Number(e.target.value) || 1, 1, 100)
                    }))
                  }
                  className="field w-24 px-3 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)] text-center"
                />
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.applyLowLevelBonus}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, applyLowLevelBonus: e.target.checked }))
                  }
                  className="mt-0.5 accent-violet-500 cursor-pointer"
                />
                <div className="space-y-0.5 text-xs">
                  <span className="font-semibold text-[var(--text)] block">
                    Apply Gen 9 Low-Level Bonus (Lv ≤ 13)
                  </span>
                  <span className="text-[var(--muted)] block">
                    Multiplies catch rate value by (36 − 2 × Level) / 10 when Level ≤ 13 (
                    {input.targetLevel <= 13
                      ? `active: ${((36 - 2 * input.targetLevel) / 10).toFixed(1)}× at Lv ${input.targetLevel}`
                      : `1.0× above Lv 13`}
                    ).
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Poké Ball Selector, Contextual Conditions, Throws & Crit Capture */}
        <div className="lg:col-span-6 space-y-5">
          {/* Poké Ball Selector */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="pokemon-ball-select" className="text-sm font-bold text-[var(--text)]">
                Poké Ball (Gen 9 Rules)
              </label>
              <span className="text-xs font-mono text-[var(--accent)]">
                {selectedBall.baseRateSummary}
              </span>
            </div>

            <select
              id="pokemon-ball-select"
              value={input.ballId}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, ballId: e.target.value as PokeBallId }))
              }
              className="field w-full px-3.5 py-2.5 text-sm font-semibold text-[var(--text)]"
            >
              {POKE_BALL_OPTIONS.map((ball) => (
                <option key={ball.id} value={ball.id}>
                  {ball.name} ({ball.baseRateSummary})
                </option>
              ))}
            </select>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  'poke-ball',
                  'great-ball',
                  'ultra-ball',
                  'quick-ball',
                  'dusk-ball',
                  'timer-ball',
                  'net-ball',
                  'heavy-ball',
                  'beast-ball',
                  'master-ball'
                ] as PokeBallId[]
              ).map((ballKey) => {
                const meta = POKE_BALL_OPTIONS.find((b) => b.id === ballKey);
                if (!meta) return null;
                const active = input.ballId === ballKey;
                return (
                  <button
                    key={ballKey}
                    type="button"
                    onClick={() => setInput((prev) => ({ ...prev, ballId: ballKey }))}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    {meta.name}
                  </button>
                );
              })}
            </div>

            {/* Contextual Ball Condition Control */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3">
              <div className="flex items-start gap-2 text-xs text-[var(--text-soft)]">
                <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--text)]">{selectedBall.name}:</strong>{' '}
                  {selectedBall.conditionSummary}.
                </span>
              </div>

              {input.ballId === 'quick-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isFirstTurn}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isFirstTurn: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>First turn of battle (5× when checked, 1× after Turn 1)</span>
                </label>
              )}

              {input.ballId === 'dusk-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isNightOrCave}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isNightOrCave: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>At night or inside a cave (3× when checked, 1× otherwise)</span>
                </label>
              )}

              {input.ballId === 'net-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isWaterOrBug}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isWaterOrBug: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>Target is Water or Bug type (3.5× when checked, 1× otherwise)</span>
                </label>
              )}

              {input.ballId === 'repeat-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isAlreadyCaught}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isAlreadyCaught: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>Species already registered in Pokédex (3.5× vs 1×)</span>
                </label>
              )}

              {input.ballId === 'timer-ball' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="timer-ball-turns" className="font-semibold text-[var(--text)]">
                      Turns Passed (0 = Turn 1)
                    </label>
                    <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                      {result.ballBonus.toFixed(1)}× (cap 4.0× at 10+ turns)
                    </span>
                  </div>
                  <input
                    id="timer-ball-turns"
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={input.turnsPassed}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        turnsPassed: clampInt(Number(e.target.value) || 0, 0, 100)
                      }))
                    }
                    className="field w-28 px-3 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                </div>
              )}

              {input.ballId === 'nest-ball' && (
                <p className="text-xs text-[var(--muted)] font-mono">
                  Nest Ball multiplier at Lv {input.targetLevel}:{' '}
                  <strong className="text-[var(--accent)]">{result.ballBonus.toFixed(1)}×</strong>
                  {' '}(uses Target Level control on the left).
                </p>
              )}

              {input.ballId === 'dive-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isInWater}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isInWater: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>Encountering on or in water (3.5× when checked, 1× otherwise)</span>
                </label>
              )}

              {input.ballId === 'level-ball' && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[var(--text)] block">
                    Player vs Target Level Multiplier
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {LEVEL_BALL_RATIOS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setInput((prev) => ({ ...prev, levelBallMultiplier: opt.value }))
                        }
                        title={opt.desc}
                        className={`p-2 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-colors ${
                          input.levelBallMultiplier === opt.value
                            ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                            : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {input.ballId === 'love-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isOppositeGenderSameSpecies}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        isOppositeGenderSameSpecies: e.target.checked
                      }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>Opposite gender &amp; same species line (8× when checked, 1× otherwise)</span>
                </label>
              )}

              {input.ballId === 'moon-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isMoonStoneFamily}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isMoonStoneFamily: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>Target is in a Moon Stone evolution family (4× vs 1×)</span>
                </label>
              )}

              {input.ballId === 'fast-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isBaseSpeed100Plus}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isBaseSpeed100Plus: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>Target base Speed ≥ 100 (4× when checked, 1× otherwise)</span>
                </label>
              )}

              {input.ballId === 'heavy-ball' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="heavy-ball-weight" className="text-xs font-semibold text-[var(--text)]">
                      Target Weight (kg)
                    </label>
                    <span className="text-xs font-mono font-bold text-[var(--accent)] tabular-nums">
                      Delta: {result.heavyBallDelta !== null && result.heavyBallDelta >= 0 ? `+${result.heavyBallDelta}` : result.heavyBallDelta} → Catch Rate {result.effectiveCatchRate}
                    </span>
                  </div>
                  <input
                    id="heavy-ball-weight"
                    type="number"
                    min={0}
                    step={0.1}
                    value={weightDraft}
                    onChange={(e) => handleWeightChange(e.target.value)}
                    onBlur={handleWeightBlur}
                    className="field w-32 px-3 py-1.5 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                  <p className="text-[11px] text-[var(--muted)]">
                    &lt; 100 kg: −20 · 100.0–199.9 kg: +0 · 200.0–299.9 kg: +20 · ≥ 300.0 kg: +30 (clamped min 1).
                  </p>
                </div>
              )}

              {input.ballId === 'dream-ball' && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--muted)]">
                    Status = Sleep grants <strong className="text-[var(--accent)]">4×</strong> Dream Ball multiplier (currently{' '}
                    <strong className="text-[var(--text)]">{input.status === 'sleep' ? '4× active' : '1× inactive'}</strong>).
                  </span>
                  {input.status !== 'sleep' && (
                    <button
                      type="button"
                      onClick={() => setInput((prev) => ({ ...prev, status: 'sleep' }))}
                      className="px-2.5 py-1 rounded-lg bg-[var(--primary)] text-white font-semibold cursor-pointer"
                    >
                      Set Status: Sleep
                    </button>
                  )}
                </div>
              )}

              {input.ballId === 'beast-ball' && (
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isUltraBeast}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isUltraBeast: e.target.checked }))
                    }
                    className="accent-violet-500 cursor-pointer"
                  />
                  <span>Target is an Ultra Beast (5× when checked, 0.1× otherwise)</span>
                </label>
              )}
            </div>
          </div>

          {/* Throws Horizon & Critical Capture */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="throws-count-slider" className="text-sm font-bold text-[var(--text)]">
                  Throws Budget (1–50 Balls)
                </label>
                <span className="text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]">
                  {input.throwsCount} {input.throwsCount === 1 ? 'throw' : 'throws'}
                </span>
              </div>

              <input
                id="throws-count-slider"
                type="range"
                min={1}
                max={50}
                step={1}
                value={input.throwsCount}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    throwsCount: clampInt(Number(e.target.value), 1, 50)
                  }))
                }
                className="w-full accent-violet-500 cursor-pointer"
              />
            </div>

            <div className="pt-4 border-t border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="pokedex-tier-select" className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                  <span>Critical Capture (Pokédex Caught)</span>
                </label>
                <span className="text-xs font-mono text-[var(--accent)]">
                  {result.pokedexCritMultiplier}×
                </span>
              </div>

              <select
                id="pokedex-tier-select"
                value={input.pokedexTierId}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, pokedexTierId: e.target.value }))
                }
                className="field w-full px-3.5 py-2 text-xs sm:text-sm font-medium text-[var(--text)]"
              >
                {POKEDEX_CRIT_TIERS.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.label}
                  </option>
                ))}
              </select>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.hasCatchingCharm}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, hasCatchingCharm: e.target.checked }))
                  }
                  className="mt-0.5 accent-violet-500 cursor-pointer"
                />
                <div className="space-y-0.5 text-xs">
                  <span className="font-semibold text-[var(--text)] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                    Catching Charm Active (≈ 1.5× Crit Frequency)
                  </span>
                  <span className="text-[var(--muted)] block">
                    Critical captures perform 1 shake check instead of 4 and occur at floor(min(255, a) × mult / 6) / 256.
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
