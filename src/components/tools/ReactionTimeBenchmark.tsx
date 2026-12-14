/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Award, Info, RotateCcw, Timer, Trophy, Zap } from 'lucide-react';

export type BenchmarkPhase = 'idle' | 'waiting' | 'ready' | 'result' | 'too-soon';

export interface FunReactionRank {
  label: string;
  range: string;
  badgeClass: string;
}

export interface BenchmarkAttempt {
  id: number;
  timeMs: number;
}

export interface BenchmarkState {
  phase: BenchmarkPhase;
  greenTimestampMs: number;
  attempts: BenchmarkAttempt[];
  nextId: number;
}

export interface BenchmarkStats {
  lastMs: number | null;
  bestMs: number | null;
  last5AvgMs: number | null;
  last5Count: number;
  totalAttempts: number;
}

export function createInitialBenchmarkState(): BenchmarkState {
  return {
    phase: 'idle',
    greenTimestampMs: 0,
    attempts: [],
    nextId: 1,
  };
}

export function transitionStartRound(state: BenchmarkState): BenchmarkState {
  return {
    ...state,
    phase: 'waiting',
    greenTimestampMs: 0,
  };
}

export function transitionFlipGreen(state: BenchmarkState, nowMs: number): BenchmarkState {
  if (state.phase !== 'waiting') {
    return state;
  }
  return {
    ...state,
    phase: 'ready',
    greenTimestampMs: nowMs,
  };
}

export function transitionRespond(state: BenchmarkState, nowMs: number): BenchmarkState {
  if (state.phase === 'idle' || state.phase === 'result' || state.phase === 'too-soon') {
    return transitionStartRound(state);
  }

  if (state.phase === 'waiting') {
    return {
      ...state,
      phase: 'too-soon',
      greenTimestampMs: 0,
    };
  }

  // state.phase === 'ready'
  const timeMs = Math.max(0, Math.round(nowMs - state.greenTimestampMs));
  const nextAttempt: BenchmarkAttempt = {
    id: state.nextId,
    timeMs,
  };

  return {
    phase: 'result',
    greenTimestampMs: state.greenTimestampMs,
    attempts: [...state.attempts, nextAttempt],
    nextId: state.nextId + 1,
  };
}

export function shouldHandleReactionSpacebar(event: {
  code?: string;
  key: string;
  repeat: boolean;
}): boolean {
  if (event.repeat) return false;
  return event.code === 'Space' || event.key === ' ';
}

export function getFunReactionRank(ms: number): FunReactionRank {
  if (ms < 180) {
    return {
      label: 'Pro gamer',
      range: '<180 ms',
      badgeClass: 'bg-[var(--accent)]/15 border-[var(--accent)]/50 text-[var(--accent)]',
    };
  }
  if (ms < 230) {
    return {
      label: 'Fast',
      range: '180–230 ms',
      badgeClass: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
    };
  }
  if (ms < 280) {
    return {
      label: 'Average',
      range: '230–280 ms',
      badgeClass: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
    };
  }
  return {
    label: 'Keep practicing',
    range: '280+ ms',
    badgeClass: 'bg-zinc-800 border-zinc-700 text-[var(--text-soft)]',
  };
}

export function computeBenchmarkStats(attempts: BenchmarkAttempt[]): BenchmarkStats {
  if (attempts.length === 0) {
    return {
      lastMs: null,
      bestMs: null,
      last5AvgMs: null,
      last5Count: 0,
      totalAttempts: 0,
    };
  }

  const lastMs = attempts[attempts.length - 1].timeMs;
  const bestMs = attempts.reduce((min, item) => Math.min(min, item.timeMs), Infinity);
  const last5 = attempts.slice(-5);
  const last5AvgMs = Math.round(
    last5.reduce((sum, item) => sum + item.timeMs, 0) / last5.length
  );

  return {
    lastMs,
    bestMs,
    last5AvgMs,
    last5Count: last5.length,
    totalAttempts: attempts.length,
  };
}

export default function ReactionTimeBenchmark() {
  const [state, setState] = useState<BenchmarkState>(() => createInitialBenchmarkState());

  const stateRef = useRef<BenchmarkState>(createInitialBenchmarkState());
  const waitTimeoutRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const roundTokenRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);

  const clearScheduled = useCallback(() => {
    if (waitTimeoutRef.current !== null) {
      window.clearTimeout(waitTimeoutRef.current);
      waitTimeoutRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      roundTokenRef.current += 1;
      clearScheduled();
    };
  }, [clearScheduled]);

  const scheduleGreenTransition = useCallback(() => {
    clearScheduled();
    roundTokenRef.current += 1;
    const token = roundTokenRef.current;

    // Random delay between 1.5s and 5.0s (1,500–5,000 ms)
    const delayMs = 1500 + Math.random() * 3500;
    waitTimeoutRef.current = window.setTimeout(() => {
      waitTimeoutRef.current = null;
      if (!isMountedRef.current || roundTokenRef.current !== token) return;

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (!isMountedRef.current || roundTokenRef.current !== token) return;
        const flipped = transitionFlipGreen(stateRef.current, performance.now());
        if (flipped !== stateRef.current) {
          stateRef.current = flipped;
          setState(flipped);
        }
      });
    }, delayMs);
  }, [clearScheduled]);

  const triggerPadAction = useCallback(() => {
    const prev = stateRef.current;
    const now = performance.now();

    if (prev.phase === 'waiting') {
      roundTokenRef.current += 1;
      clearScheduled();
    }

    const next = transitionRespond(prev, now);
    stateRef.current = next;
    setState(next);

    if (next.phase === 'waiting') {
      scheduleGreenTransition();
    }
  }, [clearScheduled, scheduleGreenTransition]);

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    triggerPadAction();
  };

  useEffect(() => {
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea' || tagName === 'select' || tagName === 'button') {
        return;
      }
      e.preventDefault();
      if (!shouldHandleReactionSpacebar(e)) return;
      triggerPadAction();
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => window.removeEventListener('keydown', handleWindowKeyDown);
  }, [triggerPadAction]);

  const resetSession = useCallback(() => {
    roundTokenRef.current += 1;
    clearScheduled();
    const initial = createInitialBenchmarkState();
    stateRef.current = initial;
    setState(initial);
  }, [clearScheduled]);

  const { phase, attempts } = state;
  const stats = useMemo(() => computeBenchmarkStats(attempts), [attempts]);
  const lastRank = useMemo(
    () => (stats.lastMs !== null ? getFunReactionRank(stats.lastMs) : null),
    [stats.lastMs]
  );
  const avgRank = useMemo(
    () => (stats.last5AvgMs !== null ? getFunReactionRank(stats.last5AvgMs) : null),
    [stats.last5AvgMs]
  );

  const padAppearance =
    phase === 'waiting'
      ? 'bg-red-600/85 border-red-400 hover:border-red-300 cursor-pointer'
      : phase === 'ready'
      ? 'bg-emerald-600/90 border-emerald-400 cursor-pointer'
      : phase === 'too-soon'
      ? 'bg-amber-950/60 border-amber-500/80 hover:border-amber-400 cursor-pointer'
      : 'bg-[var(--bg)] border-dashed border-[var(--border)] hover:border-[var(--primary)]/70 hover:bg-[var(--surface-raised)]/40 cursor-pointer';

  const historyNewestFirst = [...attempts].reverse();

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Reaction Time Benchmark (ms)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Mouse, touch &amp; Spacebar supported · Key-repeat filtered · Timed via performance.now()
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetSession}
          className="px-4 py-2.5 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 transition-colors w-full sm:w-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Session</span>
        </button>
      </div>

      {/* Live Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center space-y-1">
          <span className="text-xs text-[var(--muted)] block">Last Result</span>
          <span
            data-testid="rtb-last-ms"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)] block"
          >
            {stats.lastMs !== null ? `${stats.lastMs} ms` : '—'}
          </span>
          {lastRank && (
            <span className="text-[11px] font-medium text-[var(--text-soft)] block">
              Fun rank: {lastRank.label}
            </span>
          )}
        </div>

        <div className="bg-[var(--bg)] border border-[var(--primary)]/50 rounded-xl p-4 text-center space-y-1">
          <span className="text-xs text-[var(--muted)] block">
            Last 5 Average ({stats.last5Count}/5)
          </span>
          <span
            data-testid="rtb-avg-ms"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)] block"
          >
            {stats.last5AvgMs !== null ? `${stats.last5AvgMs} ms` : '—'}
          </span>
          {avgRank && (
            <span className="text-[11px] font-medium text-[var(--primary-light)] block">
              Fun rank: {avgRank.label}
            </span>
          )}
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center space-y-1">
          <span className="text-xs text-[var(--muted)] flex items-center justify-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Session Best</span>
          </span>
          <span
            data-testid="rtb-best-ms"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--accent)] block"
          >
            {stats.bestMs !== null ? `${stats.bestMs} ms` : '—'}
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)] block">
            {stats.totalAttempts} {stats.totalAttempts === 1 ? 'attempt' : 'attempts'}
          </span>
        </div>
      </div>

      {/* Main Mobile-Friendly Large Tap & Click Target Area */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Reaction time test pad. Click, tap, or press Spacebar to start and react."
        data-testid="rtb-pad"
        onPointerDown={handlePadPointerDown}
        onMouseDown={(e) => e.preventDefault()}
        onDoubleClick={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        className={`w-full min-h-[280px] sm:min-h-[320px] rounded-2xl border-2 transition-colors select-none touch-manipulation flex flex-col items-center justify-center p-6 sm:p-8 text-center ${padAppearance}`}
      >
        {phase === 'idle' && (
          <div className="space-y-3 pointer-events-none max-w-md select-none">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
              <Timer className="w-7 h-7 text-[var(--primary-light)]" />
            </div>
            <div className="space-y-1">
              <p className="text-lg sm:text-2xl font-bold text-[var(--text)]">
                Click, Tap, or Press Spacebar to Start
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                The area turns red while waiting (1.5–5s random delay), then flips green. React as fast as possible when green appears.
              </p>
            </div>
          </div>
        )}

        {phase === 'waiting' && (
          <div className="space-y-2 pointer-events-none select-none">
            <span className="text-xs font-mono uppercase tracking-wider text-red-100 block">
              Stay Ready
            </span>
            <p className="text-3xl sm:text-4xl font-extrabold text-white">
              Wait for green…
            </p>
            <p className="text-xs text-red-100/90">
              Do not click, tap, or press Spacebar until the screen turns green.
            </p>
          </div>
        )}

        {phase === 'ready' && (
          <div className="space-y-2 pointer-events-none select-none">
            <p className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              CLICK!
            </p>
            <p className="text-xs font-mono text-emerald-100">
              Click, tap, or press Spacebar now!
            </p>
          </div>
        )}

        {phase === 'too-soon' && (
          <div className="space-y-2 pointer-events-none max-w-md select-none">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-300" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-200">
              Too soon — try again
            </p>
            <p className="text-xs sm:text-sm text-amber-100/85">
              False start — no time recorded. Click, tap, or press Spacebar anywhere here to restart.
            </p>
          </div>
        )}

        {phase === 'result' && stats.lastMs !== null && lastRank && (
          <div className="space-y-3 pointer-events-none max-w-md select-none">
            <span className="text-xs font-mono text-[var(--muted)] block">
              Attempt #{stats.totalAttempts}
            </span>
            <div className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
              {stats.lastMs} ms
            </div>
            <div className="flex items-center justify-center">
              <span
                data-testid="rtb-fun-rank"
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold ${lastRank.badgeClass}`}
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>Fun Rank (Not Official): {lastRank.label} ({lastRank.range})</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-soft)]">
              Click, tap, or press Spacebar to start the next attempt.
            </p>
          </div>
        )}
      </div>

      {/* Attempt History List + Fun Rank Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Attempt History ({attempts.length})
            </h3>
            <span className="text-[11px] font-mono text-[var(--muted)]">
              Latest 5 in Avg
            </span>
          </div>

          {historyNewestFirst.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">
              Complete an attempt to record your reaction time in milliseconds.
            </p>
          ) : (
            <div
              data-testid="rtb-history-list"
              className="max-h-60 overflow-y-auto space-y-2 pr-1"
            >
              {historyNewestFirst.map((item, index) => {
                const rank = getFunReactionRank(item.timeMs);
                const attemptNumber = attempts.length - index;
                const inLast5 = index < 5;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[var(--muted)]">#{attemptNumber}</span>
                      {inLast5 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary-light)] font-medium">
                          In Avg
                        </span>
                      )}
                    </div>
                    <span className="font-mono font-bold tabular-nums text-[var(--text)]">
                      {item.timeMs} ms
                    </span>
                    <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${rank.badgeClass}`}>
                      {rank.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span>Fun Rank Tiers (Not Official)</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="font-semibold text-[var(--accent)] block">Pro gamer</span>
              <span className="font-mono text-[var(--muted)]">&lt;180 ms</span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="font-semibold text-emerald-300 block">Fast</span>
              <span className="font-mono text-[var(--muted)]">180–230 ms</span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="font-semibold text-sky-300 block">Average</span>
              <span className="font-mono text-[var(--muted)]">230–280 ms</span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="font-semibold text-[var(--text-soft)] block">Keep practicing</span>
              <span className="font-mono text-[var(--muted)]">280+ ms</span>
            </div>
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            Display refresh rate, mouse/touch latency, and browser frame timing naturally add ~15–50 ms compared to lab hardware.
          </p>
        </div>
      </div>
    </div>
  );
}
