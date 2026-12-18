/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Timer, RotateCcw, AlertTriangle, CheckCircle2, Info, Trash2 } from 'lucide-react';
import {
  HUMAN_BENCHMARK_MEAN_MS,
  HUMAN_BENCHMARK_MEDIAN_MS,
  REACTION_ANTICIPATION_FLOOR_MS,
  ReactionRoundRecord,
  computeReactionStats
} from '../../data/pcAndDeviceToolsData';

type PadPhase = 'idle' | 'waiting' | 'ready' | 'result' | 'too-soon';

export default function ReactionTimeTest() {
  const [phase, setPhase] = useState<PadPhase>('idle');
  const [lastRoundMs, setLastRoundMs] = useState<number | null>(null);
  const [lastWasAnticipation, setLastWasAnticipation] = useState<boolean>(false);
  const [rounds, setRounds] = useState<ReactionRoundRecord[]>([]);

  const phaseRef = useRef<PadPhase>('idle');
  const waitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);
  const greenTimestampRef = useRef<number>(0);
  const nextIdRef = useRef<number>(1);

  const clearScheduled = useCallback(() => {
    if (waitTimeoutRef.current !== null) {
      clearTimeout(waitTimeoutRef.current);
      waitTimeoutRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (raf2Ref.current !== null) {
      cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearScheduled();
  }, [clearScheduled]);

  useLayoutEffect(() => {
    if (phase !== 'ready') return;
    phaseRef.current = 'ready';
    greenTimestampRef.current = performance.now();

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      raf2Ref.current = requestAnimationFrame(() => {
        raf2Ref.current = null;
        if (phaseRef.current !== 'ready') return;
        greenTimestampRef.current = performance.now();
      });
    });

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (raf2Ref.current !== null) {
        cancelAnimationFrame(raf2Ref.current);
        raf2Ref.current = null;
      }
    };
  }, [phase]);

  const startWaitingRound = useCallback(() => {
    clearScheduled();
    phaseRef.current = 'waiting';
    setPhase('waiting');
    setLastRoundMs(null);
    setLastWasAnticipation(false);

    // Random 1 to 5 second wait (1,000–5,000 ms)
    const delayMs = 1000 + Math.random() * 4000;
    waitTimeoutRef.current = setTimeout(() => {
      waitTimeoutRef.current = null;
      if (phaseRef.current !== 'waiting') return;
      setPhase('ready');
    }, delayMs);
  }, [clearScheduled]);

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const current = phaseRef.current;

    if (current === 'idle' || current === 'result' || current === 'too-soon') {
      startWaitingRound();
      return;
    }

    if (current === 'waiting') {
      clearScheduled();
      phaseRef.current = 'too-soon';
      setPhase('too-soon');
      return;
    }

    if (current === 'ready') {
      const clickTimestamp = performance.now();
      clearScheduled();
      const reactionMs = Math.max(0, Math.round(clickTimestamp - greenTimestampRef.current));
      const isAnticipation = reactionMs < REACTION_ANTICIPATION_FLOOR_MS;

      const record: ReactionRoundRecord = {
        id: nextIdRef.current++,
        timeMs: reactionMs,
        isAnticipation
      };

      phaseRef.current = 'result';
      setPhase('result');
      setLastRoundMs(reactionMs);
      setLastWasAnticipation(isAnticipation);
      setRounds((prev) => [...prev, record]);
    }
  };

  const resetSession = useCallback(() => {
    clearScheduled();
    phaseRef.current = 'idle';
    setPhase('idle');
    setLastRoundMs(null);
    setLastWasAnticipation(false);
    setRounds([]);
    nextIdRef.current = 1;
  }, [clearScheduled]);

  const stats = useMemo(() => {
    return computeReactionStats(rounds.map((r) => r.timeMs));
  }, [rounds]);

  const padAppearance =
    phase === 'waiting'
      ? 'bg-rose-950/60 border-rose-500/80 hover:border-rose-400 cursor-pointer'
      : phase === 'ready'
      ? 'bg-emerald-600/90 border-emerald-400 cursor-pointer'
      : phase === 'too-soon'
      ? 'bg-amber-950/50 border-amber-500/70 hover:border-amber-400 cursor-pointer'
      : 'bg-[var(--bg)] border-dashed border-[var(--border)] hover:border-[var(--primary)]/70 hover:bg-[var(--surface-raised)]/40 cursor-pointer';

  return (
    <div className="space-y-6">
      {/* Header & Session Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Timer className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Visual Reaction Time Test (ms)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Measured with performance.now() from the green frame to pointerdown click
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetSession}
          className="px-4 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear Session</span>
        </button>
      </div>

      {/* Main Interactive Reaction Pad */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Visual reaction time click pad"
        onPointerDown={handlePadPointerDown}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
          }
        }}
        className={`w-full min-h-[260px] sm:min-h-[300px] rounded-2xl border-2 transition-colors select-none touch-manipulation flex flex-col items-center justify-center p-6 text-center ${padAppearance}`}
      >
        {phase === 'idle' && (
          <div className="space-y-3 pointer-events-none max-w-md">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
              <Timer className="w-7 h-7 text-[var(--primary-light)]" />
            </div>
            <div className="space-y-1">
              <p className="text-lg sm:text-2xl font-bold text-[var(--text)]">
                Click Anywhere Inside Pad to Start
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                The pad turns red with a random 1–5 second delay, then flashes green. Click as fast as possible once green appears.
              </p>
            </div>
          </div>
        )}

        {phase === 'waiting' && (
          <div className="space-y-2 pointer-events-none">
            <span className="text-xs font-mono uppercase tracking-wider text-rose-200 block">
              Hold Steady
            </span>
            <p className="text-3xl sm:text-4xl font-extrabold text-white">
              Wait for green...
            </p>
            <p className="text-xs text-rose-200/80">
              Clicking before green appears discards the round as &quot;Too soon&quot;.
            </p>
          </div>
        )}

        {phase === 'ready' && (
          <div className="space-y-2 pointer-events-none">
            <p className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              CLICK NOW!
            </p>
            <p className="text-xs font-mono text-emerald-100">
              Green signal active
            </p>
          </div>
        )}

        {phase === 'too-soon' && (
          <div className="space-y-2 pointer-events-none max-w-md">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-300" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-200">
              Too soon
            </p>
            <p className="text-xs sm:text-sm text-amber-100/80">
              False start — round discarded without affecting your stats. Click anywhere inside the pad to try again.
            </p>
          </div>
        )}

        {phase === 'result' && lastRoundMs !== null && (
          <div className="space-y-2 pointer-events-none max-w-md">
            <span className="text-xs font-mono text-[var(--muted)] block">
              Round #{rounds.length} Result
            </span>
            <div
              className={`text-4xl sm:text-5xl font-extrabold font-mono tabular-nums ${
                lastWasAnticipation ? 'text-amber-400' : 'text-[var(--primary-light)]'
              }`}
            >
              {lastRoundMs} ms
            </div>
            {lastWasAnticipation ? (
              <p className="text-xs sm:text-sm text-amber-300 font-medium">
                Flagged as anticipation (&lt; {REACTION_ANTICIPATION_FLOOR_MS} ms) — excluded from average, median, and best.
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-[var(--text-soft)]">
                Valid reaction recorded. Click anywhere inside the pad for the next round.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Session Stats + Verified Reference Panel Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Session Summary (Left 7 cols) */}
        <div className="lg:col-span-7 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                Session Statistics
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Valid rounds ({stats.validCount})
                {stats.anticipationCount > 0
                  ? ` · ${stats.anticipationCount} anticipation round${stats.anticipationCount > 1 ? 's' : ''} excluded`
                  : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 text-center">
              <span className="text-xs text-[var(--muted)] block mb-1">Average</span>
              <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {stats.averageMs !== null ? `${stats.averageMs} ms` : '—'}
              </span>
            </div>

            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 text-center">
              <span className="text-xs text-[var(--muted)] block mb-1">Median</span>
              <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {stats.medianMs !== null ? `${stats.medianMs} ms` : '—'}
              </span>
            </div>

            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 text-center">
              <span className="text-xs text-[var(--muted)] block mb-1">Best</span>
              <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-emerald-400">
                {stats.bestMs !== null ? `${stats.bestMs} ms` : '—'}
              </span>
            </div>
          </div>

          {stats.comparisonText ? (
            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
              <CheckCircle2 className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
              <span>{stats.comparisonText}</span>
            </div>
          ) : (
            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3.5 text-xs text-[var(--muted)]">
              Complete a valid round (≥ {REACTION_ANTICIPATION_FLOOR_MS} ms) to compare your session median with the {HUMAN_BENCHMARK_MEDIAN_MS} ms online median.
            </div>
          )}

          {/* Session Table of Rounds */}
          {rounds.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Recorded Rounds
                </h4>
                <button
                  type="button"
                  onClick={resetSession}
                  className="text-xs text-[var(--muted)] hover:text-rose-400 inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
              <div className="max-h-56 overflow-y-auto rounded-xl border border-[var(--border)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--surface)] border-b border-[var(--border)] text-[var(--muted)] font-mono">
                    <tr>
                      <th className="py-2 px-3 font-medium">Round</th>
                      <th className="py-2 px-3 font-medium">Time</th>
                      <th className="py-2 px-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {[...rounds].reverse().map((round, idx) => {
                      const roundNumber = rounds.length - idx;
                      return (
                        <tr key={round.id} className="bg-[var(--bg)]">
                          <td className="py-2 px-3 font-mono tabular-nums text-[var(--text-soft)]">
                            #{roundNumber}
                          </td>
                          <td
                            className={`py-2 px-3 font-mono font-semibold tabular-nums ${
                              round.isAnticipation ? 'text-amber-400' : 'text-[var(--text)]'
                            }`}
                          >
                            {round.timeMs} ms
                          </td>
                          <td className="py-2 px-3">
                            {round.isAnticipation ? (
                              <span className="text-amber-400 font-medium">
                                Anticipation (excluded)
                              </span>
                            ) : (
                              <span className="text-emerald-400 font-medium">
                                Valid
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Verified Reference Panel Beside Stats (Right 5 cols) */}
        <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                Human Benchmark — online test statistics
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Measured online across 81M+ recorded clicks
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
              <span className="text-[11px] text-[var(--muted)] block">Online Median</span>
              <span className="text-lg font-bold font-mono tabular-nums text-[var(--text)]">
                {HUMAN_BENCHMARK_MEDIAN_MS} ms
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
              <span className="text-[11px] text-[var(--muted)] block">Online Mean</span>
              <span className="text-lg font-bold font-mono tabular-nums text-[var(--text)]">
                {HUMAN_BENCHMARK_MEAN_MS} ms
              </span>
            </div>
          </div>

          <div className="space-y-3 text-xs text-[var(--muted)] leading-relaxed">
            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
              <span className="font-semibold text-[var(--text-soft)] block mb-1">
                Device-Lag Note
              </span>
              <p>
                An online test measures the person plus their device: a computer typically adds <strong>10–50 ms</strong> of input and display lag (about <strong>30 ms</strong> typical for a desktop or laptop; phone taps run slower than mouse clicks). Compare your score only with web medians measured the same way.
              </p>
            </div>

            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
              <span className="font-semibold text-[var(--text-soft)] block mb-1">
                Lab Context (Calibrated Equipment)
              </span>
              <p>
                <strong>Woods et al. (2015)</strong> tested <strong>1,469 adults</strong> on calibrated lab equipment: <strong>231 ms</strong> raw average, <strong>213 ms</strong> after removing equipment delay.
              </p>
            </div>

            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
              <span className="font-semibold text-[var(--text-soft)] block mb-1">
                Anticipation Floor
              </span>
              <p>
                Genuine simple visual reaction bottoms out around <strong>100–120 ms</strong>; responses under <strong>~100 ms</strong> reflect anticipation rather than visual reaction and are automatically excluded from session stats.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
