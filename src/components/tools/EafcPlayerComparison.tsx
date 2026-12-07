/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Info, RotateCcw, Star } from 'lucide-react';
import {
  COMPARISON_FIELDS,
  FACE_STAT_KEYS,
  PlayerCardStats,
  comparePlayerCards,
} from '../../data/eafcComparisonAndWinRateData';

const INITIAL_CARD_A: PlayerCardStats = {
  label: 'Player A',
  ovr: 88,
  pac: 91,
  sho: 88,
  pas: 82,
  dri: 89,
  def: 42,
  phy: 76,
  skillMoves: 4,
  weakFoot: 4,
};

const INITIAL_CARD_B: PlayerCardStats = {
  label: 'Player B',
  ovr: 88,
  pac: 87,
  sho: 90,
  pas: 84,
  dri: 88,
  def: 45,
  phy: 78,
  skillMoves: 4,
  weakFoot: 3,
};

const EQUAL_CARD_TEMPLATE: Omit<PlayerCardStats, 'label'> = {
  ovr: 85,
  pac: 85,
  sho: 85,
  pas: 85,
  dri: 85,
  def: 85,
  phy: 85,
  skillMoves: 4,
  weakFoot: 4,
};

export default function EafcPlayerComparison() {
  const [cardA, setCardA] = useState<PlayerCardStats>(INITIAL_CARD_A);
  const [cardB, setCardB] = useState<PlayerCardStats>(INITIAL_CARD_B);

  const comparison = useMemo(() => comparePlayerCards(cardA, cardB), [cardA, cardB]);

  const updateCardField = (
    side: 'A' | 'B',
    key: keyof PlayerCardStats,
    value: string | number
  ) => {
    const setter = side === 'A' ? setCardA : setCardB;
    setter((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSwap = () => {
    setCardA(cardB);
    setCardB(cardA);
  };

  const handleResetEqual = () => {
    setCardA({ label: 'Player A', ...EQUAL_CARD_TEMPLATE });
    setCardB({ label: 'Player B', ...EQUAL_CARD_TEMPLATE });
  };

  const handleLoadSample = () => {
    setCardA(INITIAL_CARD_A);
    setCardB(INITIAL_CARD_B);
  };

  const renderCardEditor = (side: 'A' | 'B', card: PlayerCardStats) => {
    const isA = side === 'A';
    const accentBorder = isA ? 'border-violet-500/40' : 'border-emerald-500/40';
    const accentText = isA ? 'text-violet-300' : 'text-emerald-300';
    const accentBadgeBg = isA
      ? 'bg-violet-500/20 border-violet-400 text-violet-200'
      : 'bg-emerald-500/20 border-emerald-400 text-emerald-200';

    return (
      <div className={`bg-[var(--bg)] border ${accentBorder} rounded-2xl p-4 sm:p-5 space-y-4`}>
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${accentBadgeBg}`}>
            {isA ? 'Card A' : 'Card B'}
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            All stats user-entered
          </span>
        </div>

        {/* Custom Card Label */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block mb-1">
            Card Label (Editable)
          </label>
          <input
            type="text"
            maxLength={32}
            value={card.label}
            onChange={(e) => updateCardField(side, 'label', e.target.value)}
            placeholder={isA ? 'Player A' : 'Player B'}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-violet-500"
          />
        </div>

        {/* OVR + 6 Face Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="col-span-2 sm:col-span-1">
            <label className={`text-[11px] font-bold uppercase block mb-1 ${accentText}`}>
              OVR (1–99)
            </label>
            <input
              type="number"
              min={1}
              max={99}
              value={card.ovr}
              onChange={(e) =>
                updateCardField(
                  side,
                  'ovr',
                  Math.max(1, Math.min(99, Math.floor(Number(e.target.value) || 1)))
                )
              }
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-2.5 py-2 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
            />
          </div>

          {FACE_STAT_KEYS.map((statKey) => (
            <div key={statKey}>
              <label className="text-[11px] font-bold uppercase text-[var(--muted)] block mb-1">
                {statKey.toUpperCase()}
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={card[statKey]}
                onChange={(e) =>
                  updateCardField(
                    side,
                    statKey,
                    Math.max(1, Math.min(99, Math.floor(Number(e.target.value) || 1)))
                  )
                }
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-2.5 py-2 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
              />
            </div>
          ))}
        </div>

        {/* Skill Moves & Weak Foot (1-5 Stars) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {(['skillMoves', 'weakFoot'] as const).map((starKey) => {
            const label = starKey === 'skillMoves' ? 'Skill Moves (1–5★)' : 'Weak Foot (1–5★)';
            return (
              <div key={starKey} className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-[var(--muted)] block">
                  {label}
                </span>
                <div className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const selected = card[starKey] === starVal;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => updateCardField(side, starKey, starVal)}
                        className={`py-1.5 rounded-lg border text-xs font-mono font-bold inline-flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                          selected
                            ? accentBadgeBg
                            : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                        }`}
                      >
                        {starVal}
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              EA FC Player Card Comparison
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Enter custom ratings, six face stats, Skill Moves, and Weak Foot stars for Player A and Player B to compare pure stat deltas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-violet-300 transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" /> Swap A ↔ B
          </button>
          <button
            type="button"
            onClick={handleResetEqual}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] transition-colors cursor-pointer"
          >
            Set Equal (85)
          </button>
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Sample
          </button>
        </div>
      </div>

      {/* Side-by-Side Card Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderCardEditor('A', cardA)}
        {renderCardEditor('B', cardB)}
      </div>

      {/* Summary Metrics: Category Wins Tally (9 fields) + 6 Face-Stat Sum & Average */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Category Wins Tally */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400 block">
            Category Wins Tally ({comparison.tally.totalFields} Fields)
          </span>
          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="bg-violet-500/10 border border-violet-500/30 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-violet-300 block truncate">
                {comparison.labelA}
              </span>
              <span className="text-2xl font-extrabold font-mono text-violet-300 tabular-nums">
                {comparison.tally.aWins}
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-[var(--muted)] block">
                Ties
              </span>
              <span className="text-2xl font-extrabold font-mono text-[var(--text)] tabular-nums">
                {comparison.tally.ties}
              </span>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-emerald-300 block truncate">
                {comparison.labelB}
              </span>
              <span className="text-2xl font-extrabold font-mono text-emerald-300 tabular-nums">
                {comparison.tally.bWins}
              </span>
            </div>
          </div>
        </div>

        {/* Sum of 6 Face Stats */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
              6 Face-Stat Sum
            </span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
              {comparison.faceStats.sumDeltaTag}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div
              className={`rounded-xl p-2.5 border text-center ${
                comparison.faceStats.winner === 'A'
                  ? 'bg-violet-500/15 border-violet-400'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              <span className="text-[10px] font-bold text-[var(--muted)] block truncate">
                {comparison.labelA}
              </span>
              <span className="text-2xl font-extrabold font-mono text-[var(--text)] tabular-nums">
                {comparison.faceStats.sumA}
              </span>
            </div>
            <div
              className={`rounded-xl p-2.5 border text-center ${
                comparison.faceStats.winner === 'B'
                  ? 'bg-emerald-500/15 border-emerald-400'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              <span className="text-[10px] font-bold text-[var(--muted)] block truncate">
                {comparison.labelB}
              </span>
              <span className="text-2xl font-extrabold font-mono text-[var(--text)] tabular-nums">
                {comparison.faceStats.sumB}
              </span>
            </div>
          </div>
        </div>

        {/* Average of 6 Face Stats */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
              6 Face-Stat Average
            </span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
              {comparison.faceStats.avgDeltaTag}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div
              className={`rounded-xl p-2.5 border text-center ${
                comparison.faceStats.winner === 'A'
                  ? 'bg-violet-500/15 border-violet-400'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              <span className="text-[10px] font-bold text-[var(--muted)] block truncate">
                {comparison.labelA}
              </span>
              <span className="text-2xl font-extrabold font-mono text-[var(--text)] tabular-nums">
                {comparison.faceStats.avgA.toFixed(1)}
              </span>
            </div>
            <div
              className={`rounded-xl p-2.5 border text-center ${
                comparison.faceStats.winner === 'B'
                  ? 'bg-emerald-500/15 border-emerald-400'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              <span className="text-[10px] font-bold text-[var(--muted)] block truncate">
                {comparison.labelB}
              </span>
              <span className="text-2xl font-extrabold font-mono text-[var(--text)] tabular-nums">
                {comparison.faceStats.avgB.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Per-Stat Delta Breakdown (All 9 Fields) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Side-by-Side Stat Deltas ({COMPARISON_FIELDS.length} Compared Fields)
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            {comparison.labelA} vs {comparison.labelB}
          </span>
        </div>

        <div className="space-y-2">
          {comparison.fields.map((row) => {
            const maxBar = row.isStar ? 5 : 99;
            const pctA = Math.min(100, Math.max(2, (row.valueA / maxBar) * 100));
            const pctB = Math.min(100, Math.max(2, (row.valueB / maxBar) * 100));

            return (
              <div
                key={row.key}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 grid grid-cols-12 items-center gap-2 sm:gap-3"
              >
                {/* Stat Name */}
                <div className="col-span-4 sm:col-span-3">
                  <span className="text-xs font-bold text-[var(--text)] block">
                    {row.shortLabel}
                  </span>
                  <span className="text-[10px] text-[var(--muted)] hidden sm:block">
                    {row.label}
                  </span>
                </div>

                {/* Value A */}
                <div className="col-span-3 sm:col-span-3 space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono font-extrabold tabular-nums">
                    <span
                      className={
                        row.winner === 'A'
                          ? 'text-violet-300'
                          : 'text-[var(--text-soft)]'
                      }
                    >
                      {row.valueA}
                      {row.isStar ? '★' : ''}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg)] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        row.winner === 'A' ? 'bg-violet-400' : 'bg-[var(--muted)]/50'
                      }`}
                      style={{ width: `${pctA}%` }}
                    />
                  </div>
                </div>

                {/* Delta Badge */}
                <div className="col-span-2 text-center">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border tabular-nums ${
                      row.winner === 'A'
                        ? 'bg-violet-500/20 border-violet-400/60 text-violet-200'
                        : row.winner === 'B'
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)]'
                    }`}
                  >
                    {row.deltaTag}
                  </span>
                </div>

                {/* Value B */}
                <div className="col-span-3 sm:col-span-4 space-y-1">
                  <div className="flex items-center justify-end text-xs font-mono font-extrabold tabular-nums">
                    <span
                      className={
                        row.winner === 'B'
                          ? 'text-emerald-300'
                          : 'text-[var(--text-soft)]'
                      }
                    >
                      {row.valueB}
                      {row.isStar ? '★' : ''}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg)] overflow-hidden flex justify-end">
                    <div
                      className={`h-full rounded-full ${
                        row.winner === 'B' ? 'bg-emerald-400' : 'bg-[var(--muted)]/50'
                      }`}
                      style={{ width: `${pctB}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Role-dependent Neutral Notice (Zero overall verdict) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Raw numbers only — no automated overall recommendation is made between {comparison.labelA} and {comparison.labelB}. Which card performs better depends on your formation, tactical instructions, and in-game role.
        </p>
      </div>
    </div>
  );
}
