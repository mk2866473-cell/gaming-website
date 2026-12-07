/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Copy,
  Info,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {
  calculateSbcSquadRating,
  clampCardRating,
  MAX_CARD_RATING,
  MIN_CARD_RATING,
  SBC_WORKED_PRESETS,
  solveEleventhSbcRating,
} from '../../data/eafcSbcRatingData';

type SbcCalculatorMode = 'rating' | 'gap-solver';

export default function EafcSbcSquadRatingCalculator() {
  const [mode, setMode] = useState<SbcCalculatorMode>('rating');

  // Mode 1 state: 11 rating inputs (45–99)
  const [ratings, setRatings] = useState<number[]>(() => [...SBC_WORKED_PRESETS.mixed83]);
  const [fillRating, setFillRating] = useState<number>(84);

  // Mode 2 state: 10 rating inputs + target squad rating
  const [tenRatings, setTenRatings] = useState<number[]>(() => [
    ...SBC_WORKED_PRESETS.gapTen84Plus86,
  ]);
  const [targetRating, setTargetRating] = useState<number>(85);
  const [gapFillRating, setGapFillRating] = useState<number>(84);

  const [copiedSummary, setCopiedSummary] = useState(false);

  const ratingResult = useMemo(() => calculateSbcSquadRating(ratings), [ratings]);
  const gapResult = useMemo(
    () => solveEleventhSbcRating(tenRatings, targetRating),
    [tenRatings, targetRating]
  );

  const updateSlotRating = (index: number, raw: string) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    setRatings((prev) => prev.map((val, i) => (i === index ? clampCardRating(parsed) : val)));
  };

  const updateGapSlotRating = (index: number, raw: string) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    setTenRatings((prev) => prev.map((val, i) => (i === index ? clampCardRating(parsed) : val)));
  };

  const handleCopyBreakdown = () => {
    const lines =
      mode === 'rating'
        ? [
            `EA FC SBC Squad Rating: ${ratingResult.squadRating}`,
            `11 Ratings: ${ratingResult.ratings.join(', ')}`,
            `Step 1 SUM: ${ratingResult.sum}`,
            `Step 2 Average (SUM / 11): ${ratingResult.average.toFixed(2)}`,
            `Step 3 Correction Factor (CF): ${ratingResult.correctionFactor.toFixed(2)}`,
            `Step 4 floor((${ratingResult.sum} + ${ratingResult.correctionFactor.toFixed(2)}) / 11) = floor(${ratingResult.adjustedAverage.toFixed(4)}) = ${ratingResult.squadRating}`,
          ]
        : [
            `EA FC SBC 11th-Slot Gap Solver (Target ${gapResult.targetRating})`,
            `10 Ratings: ${gapResult.knownRatings.join(', ')}`,
            gapResult.feasible
              ? `Minimum 11th Rating: ${gapResult.minimumEleventhRating} or higher`
              : `Not reachable: even a 99-rated 11th player gives ${gapResult.ratingAtMax99.squadRating}`,
          ];

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[11px] font-mono font-bold text-violet-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>EA FC SBC Formula — Unchanged Since FIFA 21</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              SBC Squad Rating Calculator &amp; 11th-Slot Gap Solver
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
              Compute the exact in-game SBC &ldquo;Min. Team Rating&rdquo; from 11 card ratings
              (45–99), or enter 10 ratings to solve for the minimum 11th card needed. Chemistry
              does not affect squad rating.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMode('rating')}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'rating'
                  ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>11-Slot Calculator</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('gap-solver')}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'gap-solver'
                  ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>10+1 Gap Solver</span>
            </button>
          </div>
        </div>

        {/* Mode 1: Rating Calculator */}
        {mode === 'rating' ? (
          <div className="space-y-5 pt-3 border-t border-[var(--border)]">
            {/* Presets & Bulk Fill */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Presets:
                </span>
                <button
                  type="button"
                  onClick={() => setRatings([...SBC_WORKED_PRESETS.mixed83])}
                  className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
                >
                  Mixed 911 SUM (83)
                </button>
                <button
                  type="button"
                  onClick={() => setRatings([...SBC_WORKED_PRESETS.flat84])}
                  className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
                >
                  11 × 84 (CF 0 → 84)
                </button>
                <button
                  type="button"
                  onClick={() => setRatings([...SBC_WORKED_PRESETS.topHeavy85])}
                  className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
                >
                  3×88 + 8×83 (85)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-[11px] text-[var(--muted)]" htmlFor="sbc-bulk-fill">
                  Set all 11:
                </label>
                <input
                  id="sbc-bulk-fill"
                  type="number"
                  min={MIN_CARD_RATING}
                  max={MAX_CARD_RATING}
                  value={fillRating}
                  onChange={(e) => setFillRating(clampCardRating(Number(e.target.value)))}
                  className="w-16 bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2 py-1 text-xs font-mono text-[var(--text)] focus:outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setRatings(Array(11).fill(fillRating))}
                  className="px-3 py-1 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-xs font-semibold text-violet-200 transition-colors cursor-pointer"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={handleCopyBreakdown}
                  className="px-3 py-1 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-violet-300 inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedSummary ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 11 Rating Slots */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2.5">
              {ratings.map((val, idx) => {
                const excess = ratingResult.contributions[idx]?.excessOverAverage || 0;
                return (
                  <div
                    key={idx}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-2.5 space-y-1.5 text-center"
                  >
                    <label
                      htmlFor={`sbc-slot-${idx + 1}`}
                      className="text-[10px] font-mono font-bold uppercase text-[var(--muted)] block"
                    >
                      Slot {idx + 1}
                    </label>
                    <input
                      id={`sbc-slot-${idx + 1}`}
                      type="number"
                      min={MIN_CARD_RATING}
                      max={MAX_CARD_RATING}
                      value={val}
                      onChange={(e) => updateSlotRating(idx, e.target.value)}
                      className="w-full text-center bg-[var(--bg)] border border-[var(--border)] rounded-lg py-1.5 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                    />
                    <span
                      className={`text-[10px] font-mono block tabular-nums ${
                        excess > 0 ? 'text-emerald-400 font-semibold' : 'text-[var(--muted)]'
                      }`}
                    >
                      {excess > 0 ? `+${excess.toFixed(2)} CF` : '+0.00 CF'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Step-by-Step Result Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                  1. SUM (11 Ratings)
                </span>
                <span className="text-2xl font-extrabold font-mono text-[var(--text)] tabular-nums mt-1 block">
                  {ratingResult.sum}
                </span>
                <span className="text-[11px] text-[var(--muted)]">Total raw rating sum</span>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                  2. Average (SUM ÷ 11)
                </span>
                <span className="text-2xl font-extrabold font-mono text-violet-300 tabular-nums mt-1 block">
                  {ratingResult.average.toFixed(2)}
                </span>
                <span className="text-[11px] text-[var(--muted)]">Never rounded in math</span>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                  3. Correction Factor (CF)
                </span>
                <span className="text-2xl font-extrabold font-mono text-emerald-400 tabular-nums mt-1 block">
                  {ratingResult.correctionFactor.toFixed(2)}
                </span>
                <span className="text-[11px] text-[var(--muted)]">
                  Sum of max(0, r − Avg)
                </span>
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-xl p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                  4. Squad Rating
                </span>
                <span className="text-3xl font-extrabold font-mono text-emerald-400 tabular-nums mt-0.5 block">
                  {ratingResult.squadRating}
                </span>
                <span className="text-[11px] text-emerald-200/80 font-mono">
                  floor({ratingResult.adjustedAverage.toFixed(3)})
                </span>
              </div>
            </div>

            {/* Step-by-Step Equation Breakdown */}
            <div className="bg-[var(--surface)]/70 border border-[var(--border)] rounded-xl p-4 text-xs font-mono text-[var(--text-soft)] space-y-1">
              <div>
                <strong className="text-violet-300">Exact Calculation:</strong> ({ratingResult.sum}{' '}
                + {ratingResult.correctionFactor.toFixed(2)}) ÷ 11 ={' '}
                {ratingResult.adjustedSum.toFixed(2)} ÷ 11 ={' '}
                {ratingResult.adjustedAverage.toFixed(4)} →{' '}
                <strong className="text-emerald-400">
                  floor = {ratingResult.squadRating}
                </strong>
              </div>
            </div>
          </div>
        ) : (
          /* Mode 2: 10 + 1 Gap Solver */
          <div className="space-y-5 pt-3 border-t border-[var(--border)]">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Preset:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setTenRatings([...SBC_WORKED_PRESETS.gapTen84Plus86]);
                    setTargetRating(85);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
                >
                  9×84 + 1×86 (Target 85 → 89+)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="text-[11px] text-[var(--muted)]" htmlFor="gap-bulk-fill">
                  Set 10 slots:
                </label>
                <input
                  id="gap-bulk-fill"
                  type="number"
                  min={MIN_CARD_RATING}
                  max={MAX_CARD_RATING}
                  value={gapFillRating}
                  onChange={(e) => setGapFillRating(clampCardRating(Number(e.target.value)))}
                  className="w-16 bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2 py-1 text-xs font-mono text-[var(--text)] focus:outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setTenRatings(Array(10).fill(gapFillRating))}
                  className="px-3 py-1 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-xs font-semibold text-violet-200 transition-colors cursor-pointer"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={handleCopyBreakdown}
                  className="px-3 py-1 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-violet-300 inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedSummary ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 10 Known Ratings + Target Rating */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2.5">
              {tenRatings.map((val, idx) => (
                <div
                  key={idx}
                  className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-2.5 space-y-1.5 text-center"
                >
                  <label
                    htmlFor={`gap-slot-${idx + 1}`}
                    className="text-[10px] font-mono font-bold uppercase text-[var(--muted)] block"
                  >
                    Slot {idx + 1}
                  </label>
                  <input
                    id={`gap-slot-${idx + 1}`}
                    type="number"
                    min={MIN_CARD_RATING}
                    max={MAX_CARD_RATING}
                    value={val}
                    onChange={(e) => updateGapSlotRating(idx, e.target.value)}
                    className="w-full text-center bg-[var(--bg)] border border-[var(--border)] rounded-lg py-1.5 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                  />
                </div>
              ))}

              {/* Target Rating Input */}
              <div className="bg-violet-500/10 border border-violet-500/40 rounded-xl p-2.5 space-y-1.5 text-center">
                <label
                  htmlFor="gap-target-rating"
                  className="text-[10px] font-mono font-bold uppercase text-violet-300 block"
                >
                  Target
                </label>
                <input
                  id="gap-target-rating"
                  type="number"
                  min={MIN_CARD_RATING}
                  max={MAX_CARD_RATING}
                  value={targetRating}
                  onChange={(e) => setTargetRating(clampCardRating(Number(e.target.value)))}
                  className="w-full text-center bg-[var(--bg)] border border-violet-500/50 rounded-lg py-1.5 text-sm font-mono font-extrabold text-violet-200 focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>

            {/* Solver Verdict */}
            {gapResult.feasible && gapResult.ratingAtMin !== null ? (
              <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-2xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-bold text-[var(--text)]">
                        Minimum 11th Player Rating:{' '}
                        <span className="text-emerald-400 font-mono">
                          {gapResult.minimumEleventhRating} or higher
                        </span>
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--text-soft)]">
                        Tested every integer rating from 45 to 99. A{' '}
                        <strong className="text-[var(--text)] font-mono">
                          {gapResult.minimumEleventhRating}
                        </strong>
                        -rated 11th card yields{' '}
                        <strong className="text-emerald-300 font-mono">
                          {gapResult.ratingAtMin.squadRating}
                        </strong>{' '}
                        squad rating (SUM {gapResult.ratingAtMin.sum}, Avg{' '}
                        {gapResult.ratingAtMin.average.toFixed(2)}, CF{' '}
                        {gapResult.ratingAtMin.correctionFactor.toFixed(2)}).
                        {gapResult.ratingOneBelow && (
                          <>
                            {' '}
                            One rating lower (
                            <span className="font-mono">
                              {(gapResult.minimumEleventhRating || 46) - 1}
                            </span>
                            ) gives{' '}
                            <span className="font-mono font-semibold">
                              {gapResult.ratingOneBelow.squadRating}
                            </span>
                            .
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-rose-500/10 border border-rose-500/40 rounded-2xl p-5 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-rose-200">
                    Target {gapResult.targetRating} Cannot Be Reached With Any 11th Player (45–99)
                  </h3>
                  <p className="text-xs sm:text-sm text-rose-100/80">
                    Even placing a <strong className="font-mono">99</strong>-rated 11th player only
                    reaches squad rating{' '}
                    <strong className="font-mono">
                      {gapResult.ratingAtMax99.squadRating}
                    </strong>{' '}
                    (SUM {gapResult.ratingAtMax99.sum}, Avg{' '}
                    {gapResult.ratingAtMax99.average.toFixed(2)}, CF{' '}
                    {gapResult.ratingAtMax99.correctionFactor.toFixed(2)}). Upgrade one or more of
                    the first 10 ratings.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Formula & Mechanics Explanation */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-400">
          <Info className="w-4 h-4" />
          <span>Why Top-Heavy Squads Rate Higher &amp; SBC Chemistry Rules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[var(--muted)] leading-relaxed">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1.5">
            <div className="font-bold text-[var(--text)]">
              Checks &ldquo;Min. Team Rating&rdquo; — Chemistry Never Affects Rating
            </div>
            <p>
              This floored value is the exact number checked by SBC{' '}
              <strong className="text-[var(--text-soft)]">Min. Team Rating</strong> requirements.
              Squad chemistry is checked separately by SBCs and{' '}
              <strong className="text-[var(--text-soft)]">
                never changes the team rating calculation
              </strong>
              .
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1.5">
            <div className="font-bold text-[var(--text)]">
              Why Top-Heavy Squads Outscore Flat Averages
            </div>
            <p>
              Because the Correction Factor sums{' '}
              <code className="text-violet-300">max(0, rating − Average)</code> across all 11
              slots, cards below the average contribute <strong className="text-[var(--text-soft)]">0</strong>{' '}
              penalty while high-rated cards above the average add positive excess. A flat squad of
              eleven 84s has <strong className="text-[var(--text-soft)]">CF = 0</strong> (rating
              84), whereas three 88s + eight 83s (SUM 928, Avg 84.36) generate{' '}
              <strong className="text-[var(--text-soft)]">CF = 10.91</strong> to reach{' '}
              <strong className="text-emerald-400">85</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
