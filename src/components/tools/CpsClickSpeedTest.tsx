/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, BarChart3, Info, Keyboard, MousePointerClick, RotateCcw, Timer, Trophy } from 'lucide-react';

export const CLICK_SPEED_DURATIONS = [1, 5, 10, 30, 60] as const;
export type ClickSpeedDuration = (typeof CLICK_SPEED_DURATIONS)[number];
export type InputMode = 'click' | 'spacebar';
export type TestStatus = 'idle' | 'running' | 'finished';

export interface FunRankTier {
  label: string;
  range: string;
  badgeClass: string;
}

export interface CpsEngineState {
  duration: ClickSpeedDuration;
  status: TestStatus;
  clicks: number;
  startTimeMs: number;
  endTimeMs: number;
  elapsedMs: number;
  perSecondCounts: number[];
}

export function createCpsEngineState(duration: ClickSpeedDuration): CpsEngineState {
  return {
    duration,
    status: 'idle',
    clicks: 0,
    startTimeMs: 0,
    endTimeMs: 0,
    elapsedMs: 0,
    perSecondCounts: Array(duration).fill(0),
  };
}

export function registerInputEvent(state: CpsEngineState, nowMs: number): CpsEngineState {
  if (state.status === 'finished') {
    return state;
  }

  const durationMs = state.duration * 1000;

  if (state.status === 'idle') {
    const perSecondCounts = Array(state.duration).fill(0);
    perSecondCounts[0] = 1;
    return {
      duration: state.duration,
      status: 'running',
      clicks: 1,
      startTimeMs: nowMs,
      endTimeMs: nowMs + durationMs,
      elapsedMs: 0,
      perSecondCounts,
    };
  }

  if (nowMs >= state.endTimeMs) {
    return {
      ...state,
      status: 'finished',
      elapsedMs: durationMs,
    };
  }

  const offsetMs = Math.max(0, nowMs - state.startTimeMs);
  const secIndex = Math.min(state.duration - 1, Math.floor(offsetMs / 1000));
  const nextBuckets = [...state.perSecondCounts];
  nextBuckets[secIndex] += 1;

  return {
    ...state,
    clicks: state.clicks + 1,
    elapsedMs: offsetMs,
    perSecondCounts: nextBuckets,
  };
}

export function tickCpsEngine(state: CpsEngineState, nowMs: number): CpsEngineState {
  if (state.status !== 'running') {
    return state;
  }
  const durationMs = state.duration * 1000;
  if (nowMs >= state.endTimeMs) {
    return {
      ...state,
      status: 'finished',
      elapsedMs: durationMs,
    };
  }
  return {
    ...state,
    elapsedMs: Math.max(0, nowMs - state.startTimeMs),
  };
}

export function shouldCountSpacebarEvent(
  event: { code?: string; key: string; repeat: boolean },
  inputMode: InputMode
): boolean {
  if (inputMode !== 'spacebar') return false;
  if (event.repeat) return false;
  return event.code === 'Space' || event.key === ' ';
}

export function getFunCpsRank(cps: number): FunRankTier {
  if (cps >= 11) {
    return {
      label: 'Godlike',
      range: '11+ CPS',
      badgeClass: 'bg-[var(--accent)]/15 border-[var(--accent)]/50 text-[var(--accent)]',
    };
  }
  if (cps >= 9) {
    return {
      label: 'Pro',
      range: '9–11 CPS',
      badgeClass: 'bg-[var(--primary)]/20 border-[var(--primary)]/50 text-[var(--primary-light)]',
    };
  }
  if (cps >= 7) {
    return {
      label: 'Fast',
      range: '7–9 CPS',
      badgeClass: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
    };
  }
  if (cps >= 5) {
    return {
      label: 'Average',
      range: '5–7 CPS',
      badgeClass: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
    };
  }
  return {
    label: 'Turtle',
    range: '<5 CPS',
    badgeClass: 'bg-zinc-800 border-zinc-700 text-[var(--text-soft)]',
  };
}

interface SessionBest {
  cps: number;
  clicks: number;
  duration: ClickSpeedDuration;
  mode: InputMode;
}

export default function CpsClickSpeedTest() {
  const [duration, setDuration] = useState<ClickSpeedDuration>(5);
  const [inputMode, setInputMode] = useState<InputMode>('click');
  const [engineState, setEngineState] = useState<CpsEngineState>(() => createCpsEngineState(5));
  const [sessionBest, setSessionBest] = useState<SessionBest | null>(null);
  const [beatSessionBest, setBeatSessionBest] = useState<boolean>(false);

  const engineRef = useRef<CpsEngineState>(createCpsEngineState(5));
  const inputModeRef = useRef<InputMode>('click');
  const rafRef = useRef<number | null>(null);
  const expiryTimeoutRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (expiryTimeoutRef.current !== null) {
      window.clearTimeout(expiryTimeoutRef.current);
      expiryTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const recordCompletedRun = (completed: CpsEngineState) => {
    const finalScore = completed.clicks / completed.duration;
    setSessionBest((prev) => {
      if (!prev || finalScore > prev.cps) {
        setBeatSessionBest(true);
        return {
          cps: finalScore,
          clicks: completed.clicks,
          duration: completed.duration,
          mode: inputModeRef.current,
        };
      }
      setBeatSessionBest(false);
      return prev;
    });
  };

  const resetTest = (nextDuration: ClickSpeedDuration = engineRef.current.duration) => {
    clearTimers();
    const fresh = createCpsEngineState(nextDuration);
    engineRef.current = fresh;
    setEngineState(fresh);
    setBeatSessionBest(false);
  };

  const handleSelectDuration = (nextDuration: ClickSpeedDuration) => {
    setDuration(nextDuration);
    resetTest(nextDuration);
  };

  const handleSelectInputMode = (nextMode: InputMode) => {
    inputModeRef.current = nextMode;
    setInputMode(nextMode);
    resetTest(engineRef.current.duration);
  };

  const startTimingLoops = (targetDuration: ClickSpeedDuration) => {
    const durationMs = targetDuration * 1000;

    expiryTimeoutRef.current = window.setTimeout(() => {
      const current = engineRef.current;
      if (current.status !== 'running') return;
      const finished = tickCpsEngine(current, current.endTimeMs);
      engineRef.current = finished;
      setEngineState(finished);
      clearTimers();
      recordCompletedRun(finished);
    }, durationMs + 5);

    const tick = () => {
      const current = engineRef.current;
      if (current.status !== 'running') return;
      const now = performance.now();
      const next = tickCpsEngine(current, now);
      engineRef.current = next;
      setEngineState(next);
      if (next.status === 'finished') {
        clearTimers();
        recordCompletedRun(next);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const processValidAction = () => {
    const now = performance.now();
    const prev = engineRef.current;
    if (prev.status === 'finished') return;

    const next = registerInputEvent(prev, now);
    engineRef.current = next;
    setEngineState(next);

    if (prev.status === 'idle' && next.status === 'running') {
      setBeatSessionBest(false);
      startTimingLoops(next.duration);
    } else if (prev.status === 'running' && next.status === 'finished') {
      clearTimers();
      recordCompletedRun(next);
    }
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (inputModeRef.current !== 'click') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    processValidAction();
  };

  useEffect(() => {
    if (inputMode !== 'spacebar') return;

    const handleWindowKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        return;
      }
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
      }
      if (!shouldCountSpacebarEvent(e, inputModeRef.current)) {
        return;
      }
      processValidAction();
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => window.removeEventListener('keydown', handleWindowKeyDown);
  }, [inputMode]);

  const { status, clicks, elapsedMs, perSecondCounts } = engineState;
  const elapsedSeconds = elapsedMs / 1000;
  const remainingSeconds = Math.max(0, duration - elapsedSeconds);
  const finalCpsValue = clicks / duration;
  const liveCpsValue =
    status === 'idle' || clicks === 0
      ? 0
      : status === 'finished'
      ? finalCpsValue
      : clicks / Math.max(elapsedSeconds, 0.25);

  const funRank = useMemo(() => getFunCpsRank(finalCpsValue), [finalCpsValue]);

  const splitStats = useMemo(() => {
    const half = Math.floor(perSecondCounts.length / 2);
    const firstHalf = perSecondCounts.slice(0, half).reduce((sum, v) => sum + v, 0);
    const secondHalf = perSecondCounts.slice(half).reduce((sum, v) => sum + v, 0);
    const peakSecond = Math.max(0, ...perSecondCounts);
    return {
      peakSecond,
      firstHalfCps: half > 0 ? firstHalf / half : 0,
      secondHalfCps: perSecondCounts.length - half > 0 ? secondHalf / (perSecondCounts.length - half) : 0,
    };
  }, [perSecondCounts]);

  const maxChartValue = Math.max(1, ...perSecondCounts);

  return (
    <div className="space-y-6">
      {/* Header, Input Mode & Duration Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 flex items-center justify-center shrink-0">
            {inputMode === 'spacebar' ? (
              <Keyboard className="w-5 h-5 text-[var(--primary-light)]" />
            ) : (
              <MousePointerClick className="w-5 h-5 text-[var(--primary-light)]" />
            )}
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Click Speed Test (CPS)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              {inputMode === 'spacebar'
                ? 'Spacebar Mode · Key-repeat filtered · Timestamp-locked'
                : 'Mouse / Touch Mode · Timer starts on first click · Timestamp-locked'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Input Mode Toggle */}
          <div
            role="group"
            aria-label="Input mode selector"
            className="flex items-center gap-1 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl"
          >
            <button
              type="button"
              onClick={() => handleSelectInputMode('click')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                inputMode === 'click'
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)] hover:bg-[var(--surface-raised)]'
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>Click / Tap</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectInputMode('spacebar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                inputMode === 'spacebar'
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)] hover:bg-[var(--surface-raised)]'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Spacebar</span>
            </button>
          </div>

          {/* Duration Selector: 1s / 5s / 10s / 30s / 60s */}
          <div
            role="group"
            aria-label="Test duration selector"
            className="flex flex-wrap items-center gap-1 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl"
          >
            {CLICK_SPEED_DURATIONS.map((sec) => {
              const active = duration === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => handleSelectDuration(sec)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--primary)] text-white shadow-sm'
                      : 'text-[var(--text-soft)] hover:text-[var(--text)] hover:bg-[var(--surface-raised)]'
                  }`}
                >
                  {sec}s
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Scoreboard Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            {inputMode === 'spacebar' ? 'Space Presses' : 'Clicks'}
          </span>
          <span
            data-testid="cps-click-count"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]"
          >
            {clicks}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Time Remaining</span>
          <span
            data-testid="cps-time-remaining"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]"
          >
            {remainingSeconds.toFixed(1)}s
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--primary)]/50 rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            {status === 'finished' ? 'Final CPS' : 'Live CPS'}
          </span>
          <span
            data-testid="cps-rate-value"
            className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]"
          >
            {(status === 'finished' ? finalCpsValue : liveCpsValue).toFixed(1)}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] flex items-center justify-center gap-1 mb-1">
            <Trophy className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Session Best</span>
          </span>
          <span
            data-testid="cps-session-best"
            className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[var(--accent)] block"
          >
            {sessionBest ? `${sessionBest.cps.toFixed(1)} CPS` : '—'}
          </span>
          {sessionBest && (
            <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5">
              {sessionBest.clicks} in {sessionBest.duration}s ({sessionBest.mode})
            </span>
          )}
        </div>
      </div>

      {/* Large Interactive Click / Spacebar Pad */}
      <div
        role="button"
        tabIndex={0}
        aria-label={
          inputMode === 'spacebar'
            ? `Spacebar speed test area for ${duration} seconds`
            : `Click speed test target pad for ${duration} seconds`
        }
        data-testid="cps-click-pad"
        onPointerDown={handlePadPointerDown}
        onMouseDown={(e) => e.preventDefault()}
        onDoubleClick={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative w-full min-h-[260px] sm:min-h-[300px] rounded-2xl border-2 transition-colors select-none touch-manipulation flex flex-col items-center justify-center p-6 text-center overflow-hidden ${
          status === 'running'
            ? 'bg-[var(--primary)]/10 border-[var(--primary)] cursor-pointer active:bg-[var(--primary)]/20'
            : status === 'finished'
            ? 'bg-[var(--bg)] border-[var(--border)] cursor-default'
            : 'bg-[var(--bg)] border-dashed border-[var(--border)] hover:border-[var(--primary)]/70 hover:bg-[var(--surface-raised)]/40 cursor-pointer'
        }`}
      >
        <progress
          value={status === 'idle' ? 0 : Math.min(elapsedMs, duration * 1000)}
          max={duration * 1000}
          aria-label="Test time elapsed"
          className="absolute top-0 left-0 w-full h-1.5 accent-[var(--primary)] bg-transparent pointer-events-none"
        />

        {status === 'idle' && (
          <div className="space-y-3 pointer-events-none select-none">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
              {inputMode === 'spacebar' ? (
                <Keyboard className="w-7 h-7 text-[var(--primary-light)]" />
              ) : (
                <MousePointerClick className="w-7 h-7 text-[var(--primary-light)]" />
              )}
            </div>
            <div className="space-y-1">
              <p className="text-lg sm:text-2xl font-bold text-[var(--text)]">
                {inputMode === 'spacebar'
                  ? `Press Spacebar to Start (${duration}s)`
                  : `Click or Tap Here to Start (${duration}s)`}
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] max-w-md mx-auto">
                {inputMode === 'spacebar'
                  ? `Tap your Spacebar rapidly as soon as you're ready. Holding the key down (key repeat) is automatically ignored.`
                  : `The ${duration}-second timer begins on your first click or tap inside this box and stops strictly by timestamp.`}
              </p>
            </div>
          </div>
        )}

        {status === 'running' && (
          <div className="space-y-2 pointer-events-none select-none">
            <span className="text-xs font-mono text-[var(--primary-light)] flex items-center justify-center gap-1.5">
              <Timer className="w-4 h-4" />
              {inputMode === 'spacebar' ? 'Keep pressing Spacebar' : 'Keep clicking'} ·{' '}
              {remainingSeconds.toFixed(1)}s left
            </span>
            <div className="text-5xl sm:text-6xl font-extrabold font-mono tabular-nums text-[var(--text)]">
              {clicks}
            </div>
            <p className="text-xs text-[var(--muted)] font-mono tabular-nums">
              Current pace: {liveCpsValue.toFixed(1)} CPS
            </p>
          </div>
        )}

        {status === 'finished' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="text-xs font-mono text-[var(--muted)]">
                  Test Complete · {duration}s ({inputMode === 'spacebar' ? 'Spacebar' : 'Click / Tap'})
                </span>
                {beatSessionBest && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--accent)]/20 border border-[var(--accent)]/40 text-[var(--accent)]">
                    New Session Best
                  </span>
                )}
              </div>

              <div className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
                {finalCpsValue.toFixed(1)} CPS
              </div>

              <p className="text-sm text-[var(--text-soft)] font-mono tabular-nums">
                {clicks} total {inputMode === 'spacebar' ? 'presses' : 'clicks'} ÷ {duration}s ={' '}
                {finalCpsValue.toFixed(1)} CPS
              </p>

              <div className="pt-1 flex items-center justify-center">
                <span
                  data-testid="cps-fun-rank"
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold ${funRank.badgeClass}`}
                >
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>Fun Rank (Not Official): {funRank.label} ({funRank.range})</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => resetTest(duration)}
              className="btn-primary text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart Test</span>
            </button>
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[var(--muted)] font-mono">
          CPS = Total {inputMode === 'spacebar' ? 'Presses' : 'Clicks'} ÷ {duration}s
        </span>
        <button
          type="button"
          onClick={() => resetTest(duration)}
          className="px-4 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restart</span>
        </button>
      </div>

      {/* Per-Second Click Graph & Split Breakdown (shown for 10s+ tests once started/finished) */}
      {duration >= 10 && (status === 'finished' || clicks > 0) && (
        <div
          data-testid="cps-per-second-graph"
          className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
              <h3 className="text-sm font-bold text-[var(--text)]">
                Per-Second Speed Graph &amp; Split ({duration}s)
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-[var(--muted)]">
              <span>Peak: {splitStats.peakSecond}/s</span>
              <span>First Half: {splitStats.firstHalfCps.toFixed(1)} CPS</span>
              <span>Second Half: {splitStats.secondHalfCps.toFixed(1)} CPS</span>
            </div>
          </div>

          <div className="w-full">
            <svg
              viewBox={`0 0 ${perSecondCounts.length * 16} 100`}
              className="w-full h-32 overflow-visible"
              role="img"
              aria-label={`Per-second ${inputMode} speed bar graph across ${duration} seconds`}
            >
              {perSecondCounts.map((count, idx) => {
                const barHeight = count > 0 ? Math.max(6, Math.round((count / maxChartValue) * 90)) : 2;
                const y = 95 - barHeight;
                const x = idx * 16 + 2;
                return (
                  <g key={idx}>
                    <title>{`Second ${idx + 1}: ${count}`}</title>
                    <rect
                      x={x}
                      y={y}
                      width={12}
                      height={barHeight}
                      rx={2}
                      fill={count > 0 ? 'var(--primary-light)' : 'var(--border)'}
                      opacity={count > 0 ? 0.9 : 0.45}
                    />
                  </g>
                );
              })}
            </svg>
            <div className="flex justify-between text-[10px] font-mono tabular-nums text-[var(--muted)] pt-1 border-t border-[var(--border)]">
              <span>1s</span>
              <span>{Math.ceil(duration / 2)}s</span>
              <span>{duration}s</span>
            </div>
          </div>
        </div>
      )}

      {/* Fun Rank Guide */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
        <div className="flex items-start gap-2.5 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)]">Fun Speed Tiers (Not Official): </span>
            <span>
              &lt;5 CPS = Turtle · 5–7 CPS = Average · 7–9 CPS = Fast · 9–11 CPS = Pro · 11+ CPS = Godlike. Speed depends on mouse switch stiffness, clicking technique, spacebar travel, touch screen polling, and test duration.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
